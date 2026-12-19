import { openDB, type DBSchema, type IDBPDatabase, type IDBPTransaction } from 'idb';
import { calcularDominio } from '../domain/dominio';
import { dataLocalISO } from '../domain/datas';
import { cardDeErro, cardId, revisarCard } from '../domain/revisao';
import type { Card, Modo, Questao, Tentativa, Topico } from '../domain/tipos';

export const NOME_DB = 'petrobras-eletrica';
/** Versão do schema do IndexedDB. Subiu? Escreva a migração em `upgrade`. */
export const VERSAO_DB = 1;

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
  const tx = db.transaction([...STORES_TENTATIVA], 'readwrite');
  const topico = await gravarTentativa(tx, questao, acertou, tempoSeg, modo, agora);

  let card: Card | undefined;
  if (!acertou) {
    const cards = tx.objectStore('cards');
    card = cardDeErro(questao, dataLocalISO(agora), await cards.get(cardId(questao.id)), agora);
    await cards.put(card);
  }
  await tx.done;
  return { topico, card };
}

const STORES_TENTATIVA = ['questoes', 'tentativas', 'topicos', 'cards'] as const;
type TxTentativa = IDBPTransaction<Schema, (typeof STORES_TENTATIVA)[number][], 'readwrite'>;

/** Grava a tentativa e recalcula domínio e último estudo do tópico (dentro de uma transação existente). */
async function gravarTentativa(
  tx: TxTentativa,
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
  const tx = db.transaction([...STORES_TENTATIVA], 'readwrite');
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
