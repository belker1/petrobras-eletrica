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
  return { ...card, intervaloDias, proximaRevisao: somarDias(hoje, intervaloDias) };
}

export function cardId(questaoId: string): string {
  return `erro-${questaoId}`;
}

/**
 * Erro em questão: cria o card de revisão (para amanhã) ou, se já existir,
 * reinicia o intervalo para 1 dia.
 */
export function cardDeErro(questao: Questao, hoje: string, existente?: Card): Card {
  const base: Card = existente ?? {
    id: cardId(questao.id),
    questaoId: questao.id,
    frente: questao.enunciado,
    verso: `Resposta: ${LETRAS[questao.correta]}) ${questao.alternativas[questao.correta]}\n\n${questao.resolucao}`,
    intervaloDias: INTERVALOS[0],
    proximaRevisao: hoje,
  };
  return { ...base, intervaloDias: INTERVALOS[0], proximaRevisao: somarDias(hoje, INTERVALOS[0]) };
}

export function cardsParaHoje(cards: Card[], hoje: string): Card[] {
  return cards.filter((c) => c.proximaRevisao <= hoje).sort((a, b) => a.proximaRevisao.localeCompare(b.proximaRevisao));
}
