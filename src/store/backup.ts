import type { SimuladoConcluido } from '../domain/simulado';
import type { Card, Questao, Tentativa, Topico } from '../domain/tipos';
import { CHAVES_CONFIG_BACKUP, lerConfig, type Config, type Db } from './db';

/** v1: dados da v0.1 · v2: + simulados */
export const FORMATO_BACKUP = 2;
export const APP_BACKUP = 'petrobras-eletrica';

export interface Backup {
  app: typeof APP_BACKUP;
  formato: number;
  exportadoEm: string;
  topicos: Topico[];
  questoes: Questao[];
  tentativas: Tentativa[];
  cards: Card[];
  simulados: SimuladoConcluido[];
  config: Config;
}

export async function exportarBackup(db: Db, agora = new Date()): Promise<Backup> {
  const [topicos, questoes, tentativas, cards, simulados, config] = await Promise.all([
    db.getAll('topicos'),
    db.getAll('questoes'),
    db.getAll('tentativas'),
    db.getAll('cards'),
    db.getAll('simulados'),
    lerConfig(db),
  ]);
  return {
    app: APP_BACKUP,
    formato: FORMATO_BACKUP,
    exportadoEm: agora.toISOString(),
    topicos,
    questoes,
    tentativas,
    cards,
    simulados,
    config,
  };
}

const ehObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/**
 * Valida um backup lido de arquivo. Lança Error com mensagem em português se for inválido.
 * Backups de formatos antigos devem ser migrados aqui quando FORMATO_BACKUP subir.
 */
export function validarBackup(dados: unknown): Backup {
  if (!ehObj(dados) || dados.app !== APP_BACKUP) throw new Error('Arquivo não é um backup deste app.');
  if (typeof dados.formato !== 'number' || dados.formato > FORMATO_BACKUP)
    throw new Error(`Formato de backup não suportado (${String(dados.formato)}). Atualize o app.`);
  for (const k of ['topicos', 'questoes', 'tentativas', 'cards'] as const) {
    if (!Array.isArray(dados[k])) throw new Error(`Backup incompleto: falta a lista "${k}".`);
  }
  const topicos = dados.topicos as unknown[];
  const questoes = dados.questoes as unknown[];
  const tentativas = dados.tentativas as unknown[];
  const cards = dados.cards as unknown[];
  topicos.forEach((t, i) => {
    if (!ehObj(t) || typeof t.id !== 'string' || typeof t.nome !== 'string' || typeof t.dominio !== 'number')
      throw new Error(`Tópico inválido na posição ${i + 1}.`);
  });
  questoes.forEach((q, i) => {
    if (
      !ehObj(q) ||
      typeof q.id !== 'string' ||
      typeof q.topicoId !== 'string' ||
      !Array.isArray(q.alternativas) ||
      q.alternativas.length !== 5 ||
      typeof q.correta !== 'number' ||
      q.correta < 0 ||
      q.correta > 4
    )
      throw new Error(`Questão inválida na posição ${i + 1}.`);
  });
  tentativas.forEach((t, i) => {
    if (!ehObj(t) || typeof t.questaoId !== 'string' || typeof t.data !== 'string' || typeof t.acertou !== 'boolean')
      throw new Error(`Tentativa inválida na posição ${i + 1}.`);
  });
  // Formato 1 não tinha simulados: migra como lista vazia.
  if (dados.formato >= 2 && !Array.isArray(dados.simulados)) throw new Error('Backup incompleto: falta a lista "simulados".');
  const simulados = (dados.formato >= 2 ? dados.simulados : []) as unknown[];
  simulados.forEach((s, i) => {
    if (!ehObj(s) || typeof s.id !== 'string' || !Array.isArray(s.itens)) throw new Error(`Simulado inválido na posição ${i + 1}.`);
  });
  cards.forEach((c, i) => {
    if (!ehObj(c) || typeof c.id !== 'string' || typeof c.proximaRevisao !== 'string')
      throw new Error(`Card inválido na posição ${i + 1}.`);
  });
  return {
    app: APP_BACKUP,
    formato: FORMATO_BACKUP,
    exportadoEm: typeof dados.exportadoEm === 'string' ? dados.exportadoEm : '',
    topicos: topicos as Topico[],
    questoes: questoes as Questao[],
    tentativas: tentativas as Tentativa[],
    cards: cards as Card[],
    simulados: simulados as SimuladoConcluido[],
    config: limparConfig(dados.config),
  };
}

/** Substitui TODOS os dados atuais pelos do backup (numa única transação). */
export async function importarBackup(db: Db, backup: Backup): Promise<void> {
  const nomes = ['topicos', 'questoes', 'tentativas', 'cards', 'simulados', 'config'] as const;
  const tx = db.transaction([...nomes], 'readwrite');
  await Promise.all(nomes.map((n) => tx.objectStore(n).clear()));
  for (const t of backup.topicos) await tx.objectStore('topicos').put(t);
  for (const q of backup.questoes) await tx.objectStore('questoes').put(q);
  for (const t of backup.tentativas) await tx.objectStore('tentativas').put(t);
  for (const c of backup.cards) await tx.objectStore('cards').put(c);
  for (const s of backup.simulados) await tx.objectStore('simulados').put(s);
  for (const k of CHAVES_CONFIG_BACKUP) {
    const v = backup.config[k];
    if (v !== undefined) await tx.objectStore('config').put(v, k);
  }
  await tx.done;
}

/** Mantém só os campos de config conhecidos e com o tipo certo; o resto é descartado. */
function limparConfig(c: unknown): Config {
  if (!ehObj(c)) return {};
  const r: Config = {};
  if (typeof c.dataProva === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.dataProva)) r.dataProva = c.dataProva;
  if (typeof c.horasSemana === 'number' && c.horasSemana > 0 && c.horasSemana <= 100) r.horasSemana = c.horasSemana;
  if (ehObj(c.ciclo) && typeof c.ciclo.id === 'string' && Array.isArray(c.ciclo.blocos)) r.ciclo = c.ciclo as unknown as Config['ciclo'];
  if (Array.isArray(c.diasComBloco) && c.diasComBloco.every((d) => typeof d === 'string')) r.diasComBloco = c.diasComBloco as string[];
  if (Array.isArray(c.provasFeitas) && c.provasFeitas.every((p) => ehObj(p) && typeof p.provaId === 'string' && Array.isArray(p.itens)))
    r.provasFeitas = c.provasFeitas as unknown as Config['provasFeitas'];
  return r;
}
