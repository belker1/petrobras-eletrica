import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openDB } from 'idb';
import {
  abrirDb,
  descartarSimuladoEmAndamento,
  entregarSimulado,
  iniciarBloco,
  lerBlocoEmAndamento,
  resolverBlocoNoBanco,
  salvarCiclo,
  salvarHorasSemana,
  excluirCard,
  lerConfig,
  lerSimuladoEmAndamento,
  registrarTentativa,
  revisarCardNoBanco,
  salvarCard,
  salvarDataProva,
  salvarSimuladoEmAndamento,
  descartarProvaEmAndamento,
  entregarProva,
  lerProvaEmAndamento,
  salvarProvaEmAndamento,
} from './db';
import { novaProvaEmAndamento } from '../domain/provas';
import { iniciarSimulado } from '../domain/simulado';
import { gerarCiclo } from '../domain/plano';
import { novoCardManual } from '../domain/revisao';
import { exportarBackup, importarBackup, validarBackup } from './backup';
import { carregarSementes, PROVAS_ANTERIORES, QUESTOES_SEMENTE, TOPICOS_SEMENTE } from './sementes';

let n = 0;
const novoDb = () => abrirDb(`teste-${++n}`);

describe('sementes', () => {
  it('carrega data/*.json na primeira execução e não duplica nem sobrescreve depois', async () => {
    const db = await novoDb();
    expect(await carregarSementes(db)).toBe(TOPICOS_SEMENTE.length + QUESTOES_SEMENTE.length);
    await db.put('topicos', { ...TOPICOS_SEMENTE[0], dominio: 77 });
    expect(await carregarSementes(db)).toBe(0);
    expect((await db.get('topicos', TOPICOS_SEMENTE[0].id))?.dominio).toBe(77);
    expect(await db.count('questoes')).toBe(QUESTOES_SEMENTE.length);
  });

  it('peso, nome e área do tópico seguem a semente; domínio e último estudo ficam', async () => {
    const db = await novoDb();
    await carregarSementes(db);
    const t = TOPICOS_SEMENTE[2];
    await db.put('topicos', { ...t, peso: 1, nome: 'antigo', dominio: 55, ultimoEstudo: '2026-01-01T00:00:00Z' });
    await carregarSementes(db);
    const depois = await db.get('topicos', t.id);
    expect(depois).toMatchObject({ peso: t.peso, nome: t.nome, dominio: 55, ultimoEstudo: '2026-01-01T00:00:00Z' });
  });

  it('as sementes são consistentes (5 alternativas, tópico existe, autorais)', () => {
    const ids = new Set(TOPICOS_SEMENTE.map((t) => t.id));
    for (const q of QUESTOES_SEMENTE) {
      expect(q.alternativas).toHaveLength(5);
      expect(ids.has(q.topicoId)).toBe(true);
      expect(q.origem === 'autoral' || (q.origem === 'prova' && !!q.fonte)).toBe(true);
    }
  });
});

describe('registrarTentativa', () => {
  it('atualiza domínio, último estudo e cria card quando erra', async () => {
    const db = await novoDb();
    await carregarSementes(db);
    const q = QUESTOES_SEMENTE[0];
    const agora = new Date(2026, 11, 19, 10, 0);

    const r1 = await registrarTentativa(db, q, false, 40, 'treino', agora);
    expect(r1.topico.dominio).toBe(0);
    expect(r1.topico.ultimoEstudo).toBe(agora.toISOString());
    expect(r1.card).toMatchObject({ questaoId: q.id, intervaloDias: 1, proximaRevisao: '2026-12-20' });

    const r2 = await registrarTentativa(db, q, true, 20, 'treino', new Date(2026, 11, 19, 10, 5));
    expect(r2.topico.dominio).toBe(67); // pesos 1 (errou) e 2 (acertou)
    expect(r2.card).toBeUndefined();
    expect(await db.count('cards')).toBe(1);
    expect(await db.count('tentativas')).toBe(2);
  });
});

describe('backup', () => {
  it('exporta e importa (ida e volta) substituindo os dados', async () => {
    const origem = await novoDb();
    await carregarSementes(origem);
    await salvarDataProva(origem, '2027-03-15');
    await registrarTentativa(origem, QUESTOES_SEMENTE[1], false, 30, 'treino');
    const json = JSON.parse(JSON.stringify(await exportarBackup(origem)));

    const destino = await novoDb();
    await destino.put('cards', { id: 'lixo', frente: '', verso: '', intervaloDias: 1, proximaRevisao: '2000-01-01' });
    await importarBackup(destino, validarBackup(json));

    expect(await destino.count('topicos')).toBe(TOPICOS_SEMENTE.length);
    expect(await destino.count('tentativas')).toBe(1);
    expect(await destino.get('cards', 'lixo')).toBeUndefined();
    expect(await destino.count('cards')).toBe(1);
    expect((await lerConfig(destino)).dataProva).toBe('2027-03-15');
  });

  it('rejeita arquivos que não são backup ou estão corrompidos', () => {
    expect(() => validarBackup({ foo: 1 })).toThrow(/não é um backup/);
    expect(() => validarBackup({ app: 'petrobras-eletrica', formato: 99 })).toThrow(/não suportado/);
    expect(() =>
      validarBackup({
        app: 'petrobras-eletrica',
        formato: 1,
        topicos: [],
        questoes: [{ id: 'q', topicoId: 't', alternativas: ['a'], correta: 0 }],
        tentativas: [],
        cards: [],
      }),
    ).toThrow(/Questão inválida/);
  });
});

describe('revisarCardNoBanco', () => {
  it('card de questão: acertou avança o intervalo e a tentativa (modo revisao) conta no domínio', async () => {
    const db = await novoDb();
    await carregarSementes(db);
    const q = QUESTOES_SEMENTE[0];
    const { card } = await registrarTentativa(db, q, false, 30, 'treino', new Date(2026, 11, 18, 9));

    const r = await revisarCardNoBanco(db, card!.id, true, 25, new Date(2026, 11, 19, 9));
    expect(r.card).toMatchObject({ intervaloDias: 3, proximaRevisao: '2026-12-22', revisoes: 1 });
    expect(r.topico?.dominio).toBe(67); // errou (peso 1), acertou na revisão (peso 2)
    const tentativas = await db.getAll('tentativas');
    expect(tentativas.map((t) => t.modo)).toEqual(['treino', 'revisao']);
  });

  it('card de questão: errou na revisão volta para 1 dia', async () => {
    const db = await novoDb();
    await carregarSementes(db);
    const { card } = await registrarTentativa(db, QUESTOES_SEMENTE[1], false, 30, 'treino', new Date(2026, 11, 18, 9));
    await salvarCard(db, { ...card!, intervaloDias: 7 });
    const r = await revisarCardNoBanco(db, card!.id, false, 10, new Date(2026, 11, 19, 9));
    expect(r.card).toMatchObject({ intervaloDias: 1, proximaRevisao: '2026-12-20' });
  });

  it('card manual: atualiza o card sem gravar tentativa nem mexer no domínio', async () => {
    const db = await novoDb();
    await carregarSementes(db);
    const c = novoCardManual({ frente: 'f', verso: 'v', topicoId: 'sistema-pu' }, '2026-12-18');
    await salvarCard(db, c);
    const r = await revisarCardNoBanco(db, c.id, true, 5, new Date(2026, 11, 19, 9));
    expect(r.topico).toBeUndefined();
    expect(r.card.intervaloDias).toBe(3);
    expect(await db.count('tentativas')).toBe(0);
    expect((await db.get('topicos', 'sistema-pu'))?.ultimoEstudo).toBeUndefined();
  });

  it('excluirCard remove só o card pedido; card inexistente dá erro claro', async () => {
    const db = await novoDb();
    const a = novoCardManual({ frente: 'a', verso: 'a' }, '2026-12-19');
    const b = novoCardManual({ frente: 'b', verso: 'b' }, '2026-12-19');
    await salvarCard(db, a);
    await salvarCard(db, b);
    await excluirCard(db, a.id);
    expect((await db.getAll('cards')).map((c) => c.id)).toEqual([b.id]);
    await expect(revisarCardNoBanco(db, a.id, true)).rejects.toThrow(/não encontrado/);
  });
});

describe('migração v1 → v2', () => {
  it('banco v1 com dados abre na v2 sem perder nada e ganha a tabela de simulados', async () => {
    const nome = `teste-migracao-${++n}`;
    const v1 = await openDB(nome, 1, {
      upgrade(db) {
        db.createObjectStore('topicos', { keyPath: 'id' });
        db.createObjectStore('questoes', { keyPath: 'id' }).createIndex('topicoId', 'topicoId');
        db.createObjectStore('tentativas', { keyPath: 'id', autoIncrement: true }).createIndex('questaoId', 'questaoId');
        db.createObjectStore('cards', { keyPath: 'id' });
        db.createObjectStore('config');
      },
    });
    await v1.put('topicos', { ...TOPICOS_SEMENTE[0], dominio: 42 });
    await v1.add('tentativas', { questaoId: 'q001', data: '2026-12-01T10:00:00.000Z', acertou: true, tempoSeg: 9, modo: 'treino' });
    await v1.put('config', '2027-03-15', 'dataProva');
    v1.close();

    const db = await abrirDb(nome);
    expect(db.version).toBe(2);
    expect(db.objectStoreNames.contains('simulados')).toBe(true);
    expect((await db.get('topicos', TOPICOS_SEMENTE[0].id))?.dominio).toBe(42);
    expect(await db.count('tentativas')).toBe(1);
    expect((await lerConfig(db)).dataProva).toBe('2027-03-15');
  });
});

describe('simulado no banco', () => {
  it('andamento é salvo, lido e descartado', async () => {
    const db = await novoDb();
    const s = iniciarSimulado(['q001'], 3, new Date());
    await salvarSimuladoEmAndamento(db, s);
    expect(await lerSimuladoEmAndamento(db)).toEqual(s);
    await descartarSimuladoEmAndamento(db);
    expect(await lerSimuladoEmAndamento(db)).toBeUndefined();
  });

  it('entregar: tentativas (em branco = erro), domínio, caderno, histórico e limpa o andamento', async () => {
    const db = await novoDb();
    await carregarSementes(db);
    const [q1, q2, q3] = QUESTOES_SEMENTE; // transformadores, motores-inducao, circuitos-trifasicos
    const t0 = new Date(2026, 11, 19, 10, 0);
    const s = {
      ...iniciarSimulado([q1.id, q2.id, q3.id], 3, t0),
      respostas: [q1.correta, (q2.correta + 1) % 5, null],
      tempoPorQuestao: [60, 90, 30],
    };
    await salvarSimuladoEmAndamento(db, s);

    const r = await entregarSimulado(db, s, false, new Date(2026, 11, 19, 10, 3));
    expect(r).toMatchObject({ acertos: 1, total: 3, tempoUsadoSeg: 180, tempoEsgotado: false });

    const tentativas = await db.getAll('tentativas');
    expect(tentativas.map((t) => [t.questaoId, t.acertou, t.modo, t.tempoSeg])).toEqual([
      [q1.id, true, 'simulado', 60],
      [q2.id, false, 'simulado', 90],
      [q3.id, false, 'simulado', 30],
    ]);
    expect((await db.get('topicos', q1.topicoId))?.dominio).toBe(100);
    expect((await db.get('topicos', q3.topicoId))?.dominio).toBe(0);
    expect((await db.getAll('cards')).map((c) => c.questaoId).sort()).toEqual([q2.id, q3.id].sort());
    expect(await db.get('simulados', s.id)).toEqual(r);
    expect(await lerSimuladoEmAndamento(db)).toBeUndefined();
  });
});

describe('backup v2', () => {
  it('inclui simulados e aceita backup do formato 1 (sem simulados)', async () => {
    const db = await novoDb();
    await carregarSementes(db);
    const s = iniciarSimulado([QUESTOES_SEMENTE[0].id], 3, new Date());
    await entregarSimulado(db, s, false);
    const b = JSON.parse(JSON.stringify(await exportarBackup(db)));
    expect(b.formato).toBe(2);
    expect(b.simulados).toHaveLength(1);

    const destino = await novoDb();
    await importarBackup(destino, validarBackup(b));
    expect(await destino.count('simulados')).toBe(1);

    const v1 = { ...b, formato: 1 };
    delete v1.simulados;
    const migrado = validarBackup(v1);
    expect(migrado.simulados).toEqual([]);
    expect(() => validarBackup({ ...b, simulados: undefined })).toThrow(/simulados/);
  });
});

describe('plano no banco', () => {
  it('concluir bloco: marca no ciclo, atualiza último estudo, registra o dia e limpa o bloco em andamento', async () => {
    const db = await novoDb();
    await carregarSementes(db);
    const topicos = await db.getAll('topicos');
    const ciclo = gerarCiclo(topicos, 5, new Date(2026, 11, 19, 8));
    await salvarCiclo(db, ciclo);
    const [b1, b2] = ciclo.blocos;
    await iniciarBloco(db, b1.id, new Date(2026, 11, 19, 9));
    expect((await lerBlocoEmAndamento(db))?.blocoId).toBe(b1.id);

    const agora = new Date(2026, 11, 19, 9, 50);
    const c = await resolverBlocoNoBanco(db, b1.id, 'concluido', agora);
    expect(c.blocos[0].concluidoEm).toBe(agora.toISOString());
    expect((await db.get('topicos', b1.topicoId))?.ultimoEstudo).toBe(agora.toISOString());
    expect(await lerBlocoEmAndamento(db)).toBeUndefined();
    expect((await lerConfig(db)).diasComBloco).toEqual(['2026-12-19']);

    // pular não conta como estudo
    const antes = (await db.get('topicos', b2.topicoId))?.ultimoEstudo;
    await resolverBlocoNoBanco(db, b2.id, 'pulado', new Date(2026, 11, 20, 9));
    expect((await db.get('topicos', b2.topicoId))?.ultimoEstudo).toBe(antes);
    expect((await lerConfig(db)).diasComBloco).toEqual(['2026-12-19']);
    expect((await lerConfig(db)).ciclo?.blocos[1].pulado).toBe(true);
  });

  it('não regride o último estudo e não duplica o dia', async () => {
    const db = await novoDb();
    await carregarSementes(db);
    const topicos = await db.getAll('topicos');
    const ciclo = gerarCiclo(topicos, 50, new Date(2026, 11, 19, 8));
    await salvarCiclo(db, ciclo);
    const mesmoTopico = ciclo.blocos.filter((b) => b.topicoId === ciclo.blocos[0].topicoId);
    await resolverBlocoNoBanco(db, mesmoTopico[0].id, 'concluido', new Date(2026, 11, 19, 10));
    await resolverBlocoNoBanco(db, mesmoTopico[1].id, 'concluido', new Date(2026, 11, 19, 9)); // relógio "atrás"
    expect((await db.get('topicos', mesmoTopico[0].topicoId))?.ultimoEstudo).toBe(new Date(2026, 11, 19, 10).toISOString());
    expect((await lerConfig(db)).diasComBloco).toEqual(['2026-12-19']);
  });

  it('novo ciclo descarta o bloco em andamento; sem ciclo dá erro claro', async () => {
    const db = await novoDb();
    await iniciarBloco(db, 'qualquer');
    await salvarCiclo(db, gerarCiclo(TOPICOS_SEMENTE, 1, new Date()));
    expect(await lerBlocoEmAndamento(db)).toBeUndefined();
    await expect(resolverBlocoNoBanco(await novoDb(), 'x', 'concluido')).rejects.toThrow(/Nenhum ciclo/);
  });

  it('backup leva ciclo, horas e dias de estudo (sem o bloco em andamento)', async () => {
    const db = await novoDb();
    await carregarSementes(db);
    await salvarHorasSemana(db, 12);
    const ciclo = gerarCiclo(await db.getAll('topicos'), 12, new Date());
    await salvarCiclo(db, ciclo);
    await resolverBlocoNoBanco(db, ciclo.blocos[0].id, 'concluido');
    await iniciarBloco(db, ciclo.blocos[1].id);

    const b = JSON.parse(JSON.stringify(await exportarBackup(db)));
    expect(b.config.horasSemana).toBe(12);
    expect(b.config.ciclo.blocos).toHaveLength(ciclo.blocos.length);
    expect(b.config.diasComBloco).toHaveLength(1);
    expect(b.config.blocoEmAndamento).toBeUndefined();

    const destino = await novoDb();
    await importarBackup(destino, validarBackup(b));
    const cfg = await lerConfig(destino);
    expect(cfg.horasSemana).toBe(12);
    expect(cfg.ciclo?.blocos[0].concluidoEm).toBeDefined();
  });
});

describe('validarBackup: config', () => {
  it('descarta campos de config inválidos sem rejeitar o backup', () => {
    const b = validarBackup({
      app: 'petrobras-eletrica',
      formato: 2,
      topicos: [],
      questoes: [],
      tentativas: [],
      cards: [],
      simulados: [],
      config: { dataProva: '15/03/2027', horasSemana: 'muitas', ciclo: { id: 'c', blocos: [] }, diasComBloco: ['2026-12-19'], lixo: 1 },
    });
    expect(b.config).toEqual({ ciclo: { id: 'c', blocos: [] }, diasComBloco: ['2026-12-19'] });
  });
});

describe('provas anteriores no banco', () => {
  const prova = PROVAS_ANTERIORES.find((p) => p.id === 'transpetro-2026')!;

  it('andamento é salvo, lido e descartado', async () => {
    const db = await novoDb();
    const a = novaProvaEmAndamento(prova, 'especificos', 180);
    await salvarProvaEmAndamento(db, a);
    expect(await lerProvaEmAndamento(db)).toEqual(a);
    await descartarProvaEmAndamento(db);
    expect(await lerProvaEmAndamento(db)).toBeUndefined();
  });

  it('entregar: tentativas por tópico, caderno de erros, histórico no backup e limpa o andamento', async () => {
    const db = await novoDb();
    await carregarSementes(db);
    const t0 = new Date('2026-12-19T10:00:00Z');
    const q21 = prova.questoes.find((q) => q.n === 21)!; // matemática
    const q51 = prova.questoes.find((q) => q.n === 51)!; // máquinas síncronas
    const errada = ['A', 'B', 'C', 'D', 'E'].find((l) => l !== q51.gabarito)!;
    const a = { ...novaProvaEmAndamento(prova, 'especificos', 180, t0), respostas: { '21': q21.gabarito, '51': errada } };
    await salvarProvaEmAndamento(db, a);
    const c = await entregarProva(db, prova, a, false, new Date(t0.getTime() + 3_600_000));

    expect(c.acertos).toBe(1);
    expect(c.itens).toHaveLength(50);
    // 50 específicas, todas classificadas num tópico do app → 50 tentativas (em branco = erro)
    const tent = await db.getAll('tentativas');
    expect(tent).toHaveLength(50);
    expect(tent.every((t) => t.modo === 'prova')).toBe(true);
    // 1 acerto entre as questões de matemática (as demais em branco contam como erro)
    const dm = (await db.get('topicos', q21.topicoId!))!.dominio;
    expect(dm).toBeGreaterThan(0);
    expect(dm).toBeLessThan(50);
    expect(await db.get('cards', 'erro-prova-transpetro-2026-051')).toBeDefined();
    expect(await db.get('cards', 'erro-prova-transpetro-2026-021')).toBeUndefined();
    expect(await db.get('cards', 'erro-prova-transpetro-2026-022')).toBeUndefined(); // em branco
    expect(await db.count('cards')).toBe(1);
    const q = await db.get('questoes', 'prova-transpetro-2026-051');
    expect(q?.origem).toBe('prova');
    expect(q?.caderno).toEqual({ provaId: 'transpetro-2026', numero: 51, formato: 'abcde' });
    expect(await lerProvaEmAndamento(db)).toBeUndefined();

    const backup = await exportarBackup(db);
    expect(validarBackup(JSON.parse(JSON.stringify(backup))).config.provasFeitas).toHaveLength(1);
  });
});
