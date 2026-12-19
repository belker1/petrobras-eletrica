import { openDB, type DBSchema, type IDBPDatabase, type IDBPTransaction, type StoreNames } from 'idb';
import { calcularDominio } from '../domain/dominio';
import { dataLocalISO } from '../domain/datas';
import { cardDeErro, cardId, revisarCard } from '../domain/revisao';
import { corrigirSimulado, type SimuladoConcluido, type SimuladoEmAndamento } from '../domain/simulado';
import type { Card, Modo, Questao, Tentativa, Topico } from '../domain/tipos';

export const NOME_DB = 'petrobras-eletrica';
/** Versão do schema do IndexedDB. Subiu? Escreva a migração em `upgrade`. */
export const VERSAO_DB = 2;

export interface Config {
  /** data da prova, AAAA-MM-DD */
  dataProva?: string;
}

export interface Schema extends DBSchema {
  topicos: { key: string; value: Topico };
  questoes: { key: string; value: Questao; indexes: { topicoId: string } };
  tentativas: { key: number; value: Tentativa; indexes: { questaoId: string } };
  cards: { key: string; value: Card };
  config: { key: string; value: unknown };
  /** v2 */
  simulados: { key: string; value: SimuladoConcluido };
}

export type Db = IDBPDatabase<Schema>;

export function abrirDb(nome = NOME_DB): Promise<Db> {
  return openDB<Schema>(nome, VERSAO_DB, {
    upgrade(db, versaoAntiga) {
      if (versaoAntiga < 1) {
        db.createObjectStore('topicos', { keyPath: 'id' });
        db.createObjectStore('questoes', { keyPath: 'id' }).createIndex('topicoId', 'topicoId');
        db.createObjectStore('tentativas', { keyPath: 'id', autoIncrement: true }).createIndex('questaoId', 'questaoId');
        db.createObjectStore('cards', { keyPath: 'id' });
        db.createObjectStore('config');
      }
      // v1 → v2: histórico de simulados (nada a converter nos dados existentes)
      if (versaoAntiga < 2) {
        db.createObjectStore('simulados', { keyPath: 'id' });
      }
    },
  });
}

let dbApp: Promise<Db> | undefined;
/** Conexão única usada pelo app. */
export function getDb(): Promise<Db> {
  return (dbApp ??= abrirDb());
}

/**
 * Adiciona tópicos e questões das sementes que ainda não existem no banco.
 * Nunca sobrescreve dados existentes (o domínio e o histórico do usuário são preservados).
 * Retorna quantos itens foram adicionados.
 */
export async function aplicarSementes(db: Db, topicos: Topico[], questoes: Questao[]): Promise<number> {
  const tx = db.transaction(['topicos', 'questoes'], 'readwrite');
  const ts = tx.objectStore('topicos');
  const qs = tx.objectStore('questoes');
  let adicionados = 0;
  for (const t of topicos) {
    if ((await ts.getKey(t.id)) === undefined) {
      await ts.add(t);
      adicionados++;
    }
  }
  for (const q of questoes) {
    if ((await qs.getKey(q.id)) === undefined) {
      await qs.add(q);
      adicionados++;
    }
  }
  await tx.done;
  return adicionados;
}

export interface ResultadoTentativa {
  topico: Topico;
  card?: Card;
}

/**
 * Registra uma resposta: grava a tentativa, recalcula o domínio do tópico,
 * atualiza o último estudo e, se errou, cria/reinicia o card no caderno de erros.
 * Tudo numa única transação.
 */
export async function registrarTentativa(
  db: Db,
  questao: Questao,
  acertou: boolean,
  tempoSeg: number,
  modo: Modo,
  agora = new Date(),
): Promise<ResultadoTentativa> {
  const tx = db.transaction(STORES_TENTATIVA, 'readwrite');
  const topico = await gravarTentativa(tx, questao, acertou, tempoSeg, modo, agora);
  const card = acertou ? undefined : await gravarCardDeErro(tx, questao, agora);
  await tx.done;
  return { topico, card };
}

const STORES_TENTATIVA: StoreNames<Schema>[] = ['questoes', 'tentativas', 'topicos', 'cards'];
type TxEscrita = IDBPTransaction<Schema, StoreNames<Schema>[], 'readwrite'>;

/** Cria o card de erro ou reinicia o existente para 1 dia (dentro de uma transação existente). */
async function gravarCardDeErro(tx: TxEscrita, questao: Questao, agora: Date): Promise<Card> {
  const cards = tx.objectStore('cards');
  const card = cardDeErro(questao, dataLocalISO(agora), await cards.get(cardId(questao.id)), agora);
  await cards.put(card);
  return card;
}

/** Grava a tentativa e recalcula domínio e último estudo do tópico (dentro de uma transação existente). */
async function gravarTentativa(
  tx: TxEscrita,
  questao: Questao,
  acertou: boolean,
  tempoSeg: number,
  modo: Modo,
  agora: Date,
): Promise<Topico> {
  const tentativa: Tentativa = { questaoId: questao.id, data: agora.toISOString(), acertou, tempoSeg, modo };
  await tx.objectStore('tentativas').add(tentativa);

  const idsQuestoes = await tx.objectStore('questoes').index('topicoId').getAllKeys(questao.topicoId);
  const idxTent = tx.objectStore('tentativas').index('questaoId');
  const doTopico: Tentativa[] = [];
  for (const id of idsQuestoes) doTopico.push(...(await idxTent.getAll(id)));

  const topicoAtual = await tx.objectStore('topicos').get(questao.topicoId);
  if (!topicoAtual) throw new Error(`Tópico não encontrado: ${questao.topicoId}`);
  const topico: Topico = { ...topicoAtual, dominio: calcularDominio(doTopico), ultimoEstudo: tentativa.data };
  await tx.objectStore('topicos').put(topico);
  return topico;
}

export interface ResultadoRevisao {
  card: Card;
  /** presente quando o card é de questão (a resposta conta para o domínio) */
  topico?: Topico;
}

/**
 * Registra a revisão de um card: avança ou volta o intervalo e, se o card for de questão,
 * grava a tentativa (modo "revisao"), que entra no cálculo de domínio. Tudo numa transação.
 */
export async function revisarCardNoBanco(
  db: Db,
  id: string,
  acertou: boolean,
  tempoSeg = 0,
  agora = new Date(),
): Promise<ResultadoRevisao> {
  const tx = db.transaction(STORES_TENTATIVA, 'readwrite');
  const atual = await tx.objectStore('cards').get(id);
  if (!atual) throw new Error('Card não encontrado (pode ter sido excluído).');
  let topico: Topico | undefined;
  if (atual.questaoId) {
    const questao = await tx.objectStore('questoes').get(atual.questaoId);
    if (questao) topico = await gravarTentativa(tx, questao, acertou, tempoSeg, 'revisao', agora);
  }
  const card = revisarCard(atual, acertou, dataLocalISO(agora));
  await tx.objectStore('cards').put(card);
  await tx.done;
  return { card, topico };
}

export async function salvarCard(db: Db, card: Card): Promise<void> {
  await db.put('cards', card);
}

export async function excluirCard(db: Db, id: string): Promise<void> {
  await db.delete('cards', id);
}

export async function lerConfig(db: Db): Promise<Config> {
  return { dataProva: (await db.get('config', 'dataProva')) as string | undefined };
}

export async function salvarDataProva(db: Db, data: string | undefined): Promise<void> {
  if (data) await db.put('config', data, 'dataProva');
  else await db.delete('config', 'dataProva');
}

// ---------- Simulado ----------

const CHAVE_ANDAMENTO = 'simuladoEmAndamento';

export async function lerSimuladoEmAndamento(db: Db): Promise<SimuladoEmAndamento | undefined> {
  return (await db.get('config', CHAVE_ANDAMENTO)) as SimuladoEmAndamento | undefined;
}

export async function salvarSimuladoEmAndamento(db: Db, s: SimuladoEmAndamento): Promise<void> {
  await db.put('config', s, CHAVE_ANDAMENTO);
}

/** Descarta o simulado em andamento sem gravar nenhuma resposta. */
export async function descartarSimuladoEmAndamento(db: Db): Promise<void> {
  await db.delete('config', CHAVE_ANDAMENTO);
}

/**
 * Entrega o simulado numa única transação: corrige, grava uma tentativa (modo "simulado") por questão —
 * em branco conta como erro —, recalcula domínios, manda os erros para o caderno, salva no histórico
 * e apaga o andamento.
 */
export async function entregarSimulado(
  db: Db,
  s: SimuladoEmAndamento,
  tempoEsgotado: boolean,
  agora = new Date(),
): Promise<SimuladoConcluido> {
  const stores: StoreNames<Schema>[] = [...STORES_TENTATIVA, 'simulados', 'config'];
  const tx = db.transaction(stores, 'readwrite');
  const questoes = new Map<string, Questao>();
  for (const id of s.questaoIds) {
    const q = await tx.objectStore('questoes').get(id);
    if (q) questoes.set(id, q);
  }
  const concluido = corrigirSimulado(s, questoes, agora, tempoEsgotado);
  for (const [i, item] of concluido.itens.entries()) {
    const q = questoes.get(item.questaoId)!;
    // +i ms: mantém a ordem das tentativas estável no cálculo de domínio
    const instante = new Date(agora.getTime() + i);
    await gravarTentativa(tx, q, item.acertou, item.tempoSeg, 'simulado', instante);
    if (!item.acertou) await gravarCardDeErro(tx, q, agora);
  }
  await tx.objectStore('simulados').put(concluido);
  await tx.objectStore('config').delete(CHAVE_ANDAMENTO);
  await tx.done;
  return concluido;
}
