import { LETRAS, type Questao } from './tipos';

/**
 * Provas anteriores em modo cartão-resposta: o usuário resolve pelo caderno (PDF) e marca as letras no app.
 * O app guarda só o gabarito oficial e a classificação de cada questão por tópico — nunca o enunciado.
 */

export type FormatoProva = 'abcde' | 'ce';

export interface ItemGabarito {
  n: number;
  /** A–E (Cesgranrio), C/E (Cebraspe) ou X = anulada */
  gabarito: string;
  /** tópico do app; null = assunto fora do edital do app (conta na nota, não no domínio) */
  topicoId: string | null;
}

export interface ProvaAnterior {
  id: string;
  banca: string;
  ano: number;
  orgao: string;
  formato: FormatoProva;
  /** tempo oficial da prova completa; null = não informado no caderno */
  duracaoMin: number | null;
  cargo: string;
  caderno: string;
  fonte: string;
  /** número da primeira questão de Conhecimentos Específicos */
  especificosDe: number;
  questoes: ItemGabarito[];
}

export type Trecho = 'completa' | 'especificos';

export interface ProvaEmAndamento {
  provaId: string;
  trecho: Trecho;
  /** ISO 8601 */
  iniciadoEm: string;
  duracaoSeg: number;
  /** número da questão → letra marcada */
  respostas: Record<string, string>;
}

export type Situacao = 'certa' | 'errada' | 'branco' | 'anulada';

export interface ItemCorrigido {
  n: number;
  resposta: string | null;
  gabarito: string;
  topicoId: string | null;
  situacao: Situacao;
}

export interface ProvaCorrigida {
  id: string;
  provaId: string;
  trecho: Trecho;
  iniciadoEm: string;
  entregueEm: string;
  tempoUsadoSeg: number;
  tempoEsgotado: boolean;
  itens: ItemCorrigido[];
  acertos: number;
  erros: number;
  brancos: number;
  anuladas: number;
}

export function opcoesDaProva(formato: FormatoProva): string[] {
  return formato === 'ce' ? ['C', 'E'] : [...LETRAS];
}

export function questoesDoTrecho(prova: ProvaAnterior, trecho: Trecho): ItemGabarito[] {
  return trecho === 'completa' ? prova.questoes : prova.questoes.filter((q) => q.n >= prova.especificosDe);
}

/**
 * Tempo sugerido em minutos: o oficial (proporcional ao trecho, arredondado a 5 min);
 * sem tempo oficial, 2 min por item.
 */
export function duracaoSugeridaMin(prova: ProvaAnterior, trecho: Trecho): number {
  const n = questoesDoTrecho(prova, trecho).length;
  if (prova.duracaoMin === null) return n * 2;
  const prop = (prova.duracaoMin * n) / prova.questoes.length;
  return Math.max(5, Math.round(prop / 5) * 5);
}

export function novaProvaEmAndamento(prova: ProvaAnterior, trecho: Trecho, duracaoMin: number, agora = new Date()): ProvaEmAndamento {
  return { provaId: prova.id, trecho, iniciadoEm: agora.toISOString(), duracaoSeg: Math.round(duracaoMin * 60), respostas: {} };
}

export function tempoRestanteProvaSeg(a: ProvaEmAndamento, agora: Date): number {
  const fim = new Date(a.iniciadoEm).getTime() + a.duracaoSeg * 1000;
  return Math.max(0, Math.round((fim - agora.getTime()) / 1000));
}

/**
 * Corrige pelo gabarito oficial. Anulada não entra na nota. Em branco: na Cesgranrio conta como erro
 * (como no simulado); no certo/errado da Cebraspe, deixar em branco é estratégia, então fica só como branco.
 */
export function corrigirProva(prova: ProvaAnterior, a: ProvaEmAndamento, agora: Date, tempoEsgotado: boolean): ProvaCorrigida {
  const itens: ItemCorrigido[] = questoesDoTrecho(prova, a.trecho).map((q) => {
    const resposta = a.respostas[String(q.n)] ?? null;
    const situacao: Situacao =
      q.gabarito === 'X' ? 'anulada' : resposta === null ? 'branco' : resposta === q.gabarito ? 'certa' : 'errada';
    return { n: q.n, resposta, gabarito: q.gabarito, topicoId: q.topicoId, situacao };
  });
  const conta = (s: Situacao) => itens.filter((i) => i.situacao === s).length;
  const usado = Math.round((agora.getTime() - new Date(a.iniciadoEm).getTime()) / 1000);
  return {
    id: `${a.provaId}-${agora.getTime().toString(36)}`,
    provaId: a.provaId,
    trecho: a.trecho,
    iniciadoEm: a.iniciadoEm,
    entregueEm: agora.toISOString(),
    tempoUsadoSeg: Math.max(0, Math.min(usado, a.duracaoSeg)),
    tempoEsgotado,
    itens,
    acertos: conta('certa'),
    erros: conta('errada'),
    brancos: conta('branco'),
    anuladas: conta('anulada'),
  };
}

/** Questões que valem nota (sem as anuladas). */
export function totalValido(c: ProvaCorrigida): number {
  return c.itens.length - c.anuladas;
}

/** Itens que viram tentativa (entram no domínio do tópico). */
export function itensParaDominio(prova: ProvaAnterior, c: ProvaCorrigida): ItemCorrigido[] {
  return c.itens.filter(
    (i) => i.topicoId !== null && i.situacao !== 'anulada' && !(prova.formato === 'ce' && i.situacao === 'branco'),
  );
}

export interface ResumoTopicoProva {
  topicoId: string | null;
  acertos: number;
  total: number;
}

/** Acertos por tópico (anuladas fora), do pior para o melhor aproveitamento. */
export function resumoPorTopico(c: ProvaCorrigida): ResumoTopicoProva[] {
  const m = new Map<string | null, ResumoTopicoProva>();
  for (const i of c.itens) {
    if (i.situacao === 'anulada') continue;
    const r = m.get(i.topicoId) ?? { topicoId: i.topicoId, acertos: 0, total: 0 };
    r.total++;
    if (i.situacao === 'certa') r.acertos++;
    m.set(i.topicoId, r);
  }
  return [...m.values()].sort((a, b) => a.acertos / a.total - b.acertos / b.total || b.total - a.total);
}

export function idQuestaoDoCaderno(provaId: string, n: number): string {
  return `prova-${provaId}-${String(n).padStart(3, '0')}`;
}

/**
 * Registro mínimo da questão do caderno no banco local (para tentativas, domínio e caderno de erros).
 * Não tem enunciado: aponta para o número da questão no PDF.
 */
export function questaoDoCaderno(prova: ProvaAnterior, item: ItemGabarito & { topicoId: string }): Questao {
  const ce = prova.formato === 'ce';
  const fonte = `${prova.fonte} · ${ce ? 'Item' : 'Questão'} ${item.n}`;
  return {
    id: idQuestaoDoCaderno(prova.id, item.n),
    topicoId: item.topicoId,
    enunciado: `${ce ? 'Item' : 'Questão'} ${item.n} — ${prova.orgao} ${prova.ano}, ${prova.caderno}.\nAbra o PDF da prova, resolva e marque a resposta.`,
    alternativas: ce ? ['Certo', 'Errado', '—', '—', '—'] : ['A', 'B', 'C', 'D', 'E'],
    correta: opcoesDaProva(prova.formato).indexOf(item.gabarito),
    resolucao: `Gabarito oficial: ${ce ? (item.gabarito === 'C' ? 'Certo' : 'Errado') : item.gabarito}.\nO app não guarda o enunciado nem a resolução de questões de prova: confira no PDF.`,
    dificuldade: 2,
    origem: 'prova',
    fonte,
    caderno: { provaId: prova.id, numero: item.n, formato: prova.formato },
  };
}

export function ehQuestaoDoCaderno(q: Questao): boolean {
  return !!q.caderno;
}
