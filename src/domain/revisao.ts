import { somarDias } from './datas';
import { LETRAS, type Card, type Questao } from './tipos';

export const INTERVALOS = [1, 3, 7, 21, 45] as const;

/** Próximo intervalo da sequência; depois de 45 permanece em 45. */
export function proximoIntervalo(atual: number): number {
  const proximo = INTERVALOS.find((i) => i > atual);
  return proximo ?? INTERVALOS[INTERVALOS.length - 1];
}

/** Aplica o resultado de uma revisão: acertou avança, errou volta para 1 dia. */
export function revisarCard(card: Card, acertou: boolean, hoje: string): Card {
  const intervaloDias = acertou ? proximoIntervalo(card.intervaloDias) : INTERVALOS[0];
  return { ...card, intervaloDias, proximaRevisao: somarDias(hoje, intervaloDias), revisoes: (card.revisoes ?? 0) + 1 };
}

export function cardId(questaoId: string): string {
  return `erro-${questaoId}`;
}

/**
 * Erro em questão: cria o card de revisão (para amanhã) ou, se já existir,
 * reinicia o intervalo para 1 dia.
 */
export function cardDeErro(questao: Questao, hoje: string, existente?: Card, agora = new Date()): Card {
  const base: Card = existente ?? {
    id: cardId(questao.id),
    questaoId: questao.id,
    frente: questao.enunciado,
    verso: questao.caderno
      ? questao.resolucao
      : `Resposta: ${LETRAS[questao.correta]}) ${questao.alternativas[questao.correta]}\n\n${questao.resolucao}`,
    intervaloDias: INTERVALOS[0],
    proximaRevisao: hoje,
    criadoEm: agora.toISOString(),
    topicoId: questao.topicoId,
    revisoes: 0,
  };
  return { ...base, intervaloDias: INTERVALOS[0], proximaRevisao: somarDias(hoje, INTERVALOS[0]) };
}

export function cardsParaHoje(cards: Card[], hoje: string): Card[] {
  return cards.filter((c) => c.proximaRevisao <= hoje).sort((a, b) => a.proximaRevisao.localeCompare(b.proximaRevisao));
}

export interface DadosCardManual {
  frente: string;
  verso: string;
  topicoId?: string;
}

/** Card criado à mão (fórmula, item de norma, tabela…). Primeira revisão amanhã. */
export function novoCardManual(d: DadosCardManual, hoje: string, agora = new Date()): Card {
  return {
    id: `manual-${agora.getTime().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    frente: d.frente.trim(),
    verso: d.verso.trim(),
    topicoId: d.topicoId || undefined,
    intervaloDias: INTERVALOS[0],
    proximaRevisao: somarDias(hoje, INTERVALOS[0]),
    criadoEm: agora.toISOString(),
    revisoes: 0,
  };
}

/** Mensagens de erro por campo; objeto vazio = válido. */
export function validarCardManual(d: DadosCardManual): Partial<Record<'frente' | 'verso', string>> {
  const erros: Partial<Record<'frente' | 'verso', string>> = {};
  if (!d.frente.trim()) erros.frente = 'Escreva a pergunta (frente do card).';
  if (!d.verso.trim()) erros.verso = 'Escreva a resposta (verso do card).';
  return erros;
}

export type SituacaoCard = 'atrasado' | 'hoje' | 'futuro';

export function situacaoCard(card: Card, hoje: string): SituacaoCard {
  return card.proximaRevisao < hoje ? 'atrasado' : card.proximaRevisao === hoje ? 'hoje' : 'futuro';
}

/** É card de questão? (o card de questão é revisado respondendo a questão) */
export function ehCardDeQuestao(card: Card): boolean {
  return !!card.questaoId;
}
