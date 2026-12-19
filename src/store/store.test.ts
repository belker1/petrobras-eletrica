import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openDB } from 'idb';
import {
  abrirDb,
  descartarSimuladoEmAndamento,
  entregarSimulado,
  excluirCard,
  lerConfig,
  lerSimuladoEmAndamento,
  registrarTentativa,
  revisarCardNoBanco,
  salvarCard,
  salvarDataProva,
  salvarSimuladoEmAndamento,
} from './db';
import { iniciarSimulado } from '../domain/simulado';
import { novoCardManual } from '../domain/revisao';
import { exportarBackup, importarBackup, validarBackup } from './backup';
import { carregarSementes, QUESTOES_SEMENTE, TOPICOS_SEMENTE } from './sementes';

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
