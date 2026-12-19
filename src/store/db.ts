import { openDB, type DBSchema, type IDBPDatabase, type IDBPTransaction, type StoreNames } from 'idb';
import { calcularDominio } from '../domain/dominio';
import { dataLocalISO } from '../domain/datas';
import { cardDeErro, cardId, revisarCard } from '../domain/revisao';
import { resolverBloco, type BlocoEmAndamento, type Ciclo } from '../domain/plano';
import { corrigirSimulado, type SimuladoConcluido, type SimuladoEmAndamento } from '../domain/simulado';
import type { Card, Modo, Questao, Tentativa, Topico } from '../domain/tipos';
import {
  corrigirProva,
  itensParaDominio,
  questaoDoCaderno,
  type ProvaAnterior,
  type ProvaCorrigida,
  type ProvaEmAndamento,
} from '../domain/provas';

export const NOME_DB = 'petrobras-eletrica';
/** Versão do schema do IndexedDB. Subiu? Escreva a migração em `upgrade`. */
export const VERSAO_DB = 2;

export interface Config {
  /** data da prova, AAAA-MM-DD */
  dataProva?: string;
  /** Plano: horas de estudo por semana */
  horasSemana?: number;
  /** Plano: ciclo atual */
  ciclo?: Ciclo;
  /** dias (AAAA-MM-DD) com bloco de estudo concluído — entram na sequência do Painel */
  diasComBloco?: string[];
  /** Provas anteriores entregues (modo cartão-resposta) */
  provasFeitas?: ProvaCorrigida[];
}

/** Chaves de config que vão para o backup (andamentos em curso ficam de fora). */
export const CHAVES_CONFIG_BACKUP = ['dataProva', 'horasSemana', 'ciclo', 'diasComBloco', 'provasFeitas'] as const;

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
 * Adiciona tópicos e questões das sementes que ainda não existem no banco e atualiza peso/nome/área
 * dos tópicos existentes. Domínio, último estudo, tentativas e questões existentes são preservados.
 * Retorna quantos itens foram adicionados.
 */
export async function aplicarSementes(db: Db, topicos: Topico[], questoes: Questao[]): Promise<number> {
  const tx = db.transaction(['topicos', 'questoes'], 'readwrite');
  const ts = tx.objectStore('topicos');
  const qs = tx.objectStore('questoes');
  let adicionados = 0;
  for (const t of topicos) {
    const atual = await ts.get(t.id);
    if (atual === undefined) {
      await ts.add(t);
      adicionados++;
    } else if (atual.peso !== t.peso || atual.nome !== t.nome || atual.area !== t.area) {
      // peso, nome e área vêm da semente (revisados a partir das provas anteriores);
      // domínio e último estudo são do usuário e ficam como estão
      await ts.put({ ...atual, peso: t.peso, nome: t.nome, area: t.area });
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
  const config: Record<string, unknown> = {};
  for (const k of CHAVES_CONFIG_BACKUP) {
    const v = await db.get('config', k);
    if (v !== undefined) config[k] = v;
  }
  return config as Config;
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

// ---------- Plano (ciclo de estudos) ----------

const CHAVE_BLOCO = 'blocoEmAndamento';

export async function salvarHorasSemana(db: Db, horas: number): Promise<void> {
  await db.put('config', horas, 'horasSemana');
}

export async function salvarCiclo(db: Db, ciclo: Ciclo): Promise<void> {
  const tx = db.transaction('config', 'readwrite');
  await tx.store.put(ciclo, 'ciclo');
  await tx.store.delete(CHAVE_BLOCO); // um bloco em andamento de outro ciclo não faz mais sentido
  await tx.done;
}

export async function lerBlocoEmAndamento(db: Db): Promise<BlocoEmAndamento | undefined> {
  return (await db.get('config', CHAVE_BLOCO)) as BlocoEmAndamento | undefined;
}

export async function iniciarBloco(db: Db, blocoId: string, agora = new Date()): Promise<BlocoEmAndamento> {
  const b: BlocoEmAndamento = { blocoId, iniciadoEm: agora.toISOString() };
  await db.put('config', b, CHAVE_BLOCO);
  return b;
}

export async function cancelarBlocoEmAndamento(db: Db): Promise<void> {
  await db.delete('config', CHAVE_BLOCO);
}

/**
 * Conclui ou pula um bloco do ciclo atual (numa transação).
 * Concluir conta como estudo: atualiza o último estudo do tópico e registra o dia para a sequência.
 */
export async function resolverBlocoNoBanco(
  db: Db,
  blocoId: string,
  como: 'concluido' | 'pulado',
  agora = new Date(),
): Promise<Ciclo> {
  const tx = db.transaction(['config', 'topicos'], 'readwrite');
  const config = tx.objectStore('config');
  const atual = (await config.get('ciclo')) as Ciclo | undefined;
  if (!atual) throw new Error('Nenhum ciclo de estudos ativo.');
  const ciclo = resolverBloco(atual, blocoId, como, agora);
  await config.put(ciclo, 'ciclo');

  if (como === 'concluido') {
    const topicoId = ciclo.blocos.find((b) => b.id === blocoId)!.topicoId;
    const topico = await tx.objectStore('topicos').get(topicoId);
    const iso = agora.toISOString();
    if (topico && (!topico.ultimoEstudo || topico.ultimoEstudo < iso)) {
      await tx.objectStore('topicos').put({ ...topico, ultimoEstudo: iso });
    }
    const dias = ((await config.get('diasComBloco')) as string[] | undefined) ?? [];
    const hoje = dataLocalISO(agora);
    if (!dias.includes(hoje)) await config.put([...dias, hoje], 'diasComBloco');
  }

  const emAndamento = (await config.get(CHAVE_BLOCO)) as BlocoEmAndamento | undefined;
  if (emAndamento?.blocoId === blocoId) await config.delete(CHAVE_BLOCO);
  await tx.done;
  return ciclo;
}

// ---------- Provas anteriores (cartão-resposta) ----------

const CHAVE_PROVA = 'provaEmAndamento';

export async function lerProvaEmAndamento(db: Db): Promise<ProvaEmAndamento | undefined> {
  return (await db.get('config', CHAVE_PROVA)) as ProvaEmAndamento | undefined;
}

export async function salvarProvaEmAndamento(db: Db, a: ProvaEmAndamento): Promise<void> {
  await db.put('config', a, CHAVE_PROVA);
}

export async function descartarProvaEmAndamento(db: Db): Promise<void> {
  await db.delete('config', CHAVE_PROVA);
}

/**
 * Entrega a prova numa transação: corrige pelo gabarito oficial, grava uma tentativa (modo "prova")
 * por questão classificada num tópico do app, manda as erradas (não as em branco) para o caderno de erros,
 * guarda o resultado no histórico e apaga o andamento.
 */
export async function entregarProva(
  db: Db,
  prova: ProvaAnterior,
  a: ProvaEmAndamento,
  tempoEsgotado: boolean,
  agora = new Date(),
): Promise<ProvaCorrigida> {
  const stores: StoreNames<Schema>[] = [...STORES_TENTATIVA, 'config'];
  const tx = db.transaction(stores, 'readwrite');
  const corrigida = corrigirProva(prova, a, agora, tempoEsgotado);
  const porNumero = new Map(prova.questoes.map((q) => [q.n, q]));
  for (const [i, item] of itensParaDominio(prova, corrigida).entries()) {
    const q = questaoDoCaderno(prova, { ...porNumero.get(item.n)!, topicoId: item.topicoId! });
    if ((await tx.objectStore('questoes').getKey(q.id)) === undefined) await tx.objectStore('questoes').add(q);
    const acertou = item.situacao === 'certa';
    await gravarTentativa(tx, q, acertou, 0, 'prova', new Date(agora.getTime() + i));
    // card só para a errada: em branco conta no domínio, mas não lota o caderno numa prova feita pela metade
    if (item.situacao === 'errada') await gravarCardDeErro(tx, q, agora);
  }
  const config = tx.objectStore('config');
  const feitas = ((await config.get('provasFeitas')) as ProvaCorrigida[] | undefined) ?? [];
  await config.put([...feitas, corrigida], 'provasFeitas');
  await config.delete(CHAVE_PROVA);
  await tx.done;
  return corrigida;
}
