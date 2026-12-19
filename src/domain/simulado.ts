import type { Area, Questao, Topico } from './tipos';

export const MINUTOS_POR_QUESTAO_PADRAO = 3;

export interface FiltroSimulado {
  area?: Area | '';
  topicoId?: string;
}

/** Estado de um simulado em andamento (salvo a cada mudança para sobreviver a recarregar a página). */
export interface SimuladoEmAndamento {
  id: string;
  /** ISO 8601 — o cronômetro é calculado a partir daqui (continua correndo mesmo com a aba fechada) */
  iniciadoEm: string;
  duracaoSeg: number;
  questaoIds: string[];
  /** índice 0–4 ou null (em branco) */
  respostas: (number | null)[];
  marcadas: boolean[];
  /** segundos gastos em cada questão */
  tempoPorQuestao: number[];
  atual: number;
}

export interface ItemSimulado {
  questaoId: string;
  topicoId: string;
  resposta: number | null;
  correta: number;
  acertou: boolean;
  tempoSeg: number;
}

export interface SimuladoConcluido {
  id: string;
  iniciadoEm: string;
  entregueEm: string;
  duracaoSeg: number;
  tempoUsadoSeg: number;
  /** true se foi entregue automaticamente porque o tempo acabou */
  tempoEsgotado: boolean;
  itens: ItemSimulado[];
  acertos: number;
  total: number;
}

export function filtrarParaSimulado(questoes: Questao[], topicos: Topico[], f: FiltroSimulado): Questao[] {
  const areaDe = new Map(topicos.map((t) => [t.id, t.area]));
  return questoes.filter(
    (q) => (!f.area || areaDe.get(q.topicoId) === f.area) && (!f.topicoId || q.topicoId === f.topicoId),
  );
}

/** Sorteia até n questões distintas (Fisher–Yates parcial). */
export function sortearQuestoes(questoes: Questao[], n: number, rng: () => number = Math.random): Questao[] {
  const a = [...questoes];
  const k = Math.max(0, Math.min(n, a.length));
  for (let i = 0; i < k; i++) {
    const j = i + Math.floor(rng() * (a.length - i));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, k);
}

export function iniciarSimulado(questaoIds: string[], minutosPorQuestao: number, agora: Date): SimuladoEmAndamento {
  if (questaoIds.length === 0) throw new Error('Nenhuma questão para o simulado.');
  return {
    id: `sim-${agora.getTime().toString(36)}`,
    iniciadoEm: agora.toISOString(),
    duracaoSeg: Math.round(questaoIds.length * minutosPorQuestao * 60),
    questaoIds,
    respostas: questaoIds.map(() => null),
    marcadas: questaoIds.map(() => false),
    tempoPorQuestao: questaoIds.map(() => 0),
    atual: 0,
  };
}

export function tempoDecorridoSeg(s: SimuladoEmAndamento, agora: Date): number {
  return Math.max(0, Math.floor((agora.getTime() - new Date(s.iniciadoEm).getTime()) / 1000));
}

export function tempoRestanteSeg(s: SimuladoEmAndamento, agora: Date): number {
  return Math.max(0, s.duracaoSeg - tempoDecorridoSeg(s, agora));
}

/**
 * Corrige o simulado. Questão em branco conta como erro (acertou = false).
 * Questões que não existem mais no banco são ignoradas.
 */
export function corrigirSimulado(
  s: SimuladoEmAndamento,
  questoesPorId: Map<string, Questao>,
  agora: Date,
  tempoEsgotado: boolean,
): SimuladoConcluido {
  const itens: ItemSimulado[] = [];
  s.questaoIds.forEach((id, i) => {
    const q = questoesPorId.get(id);
    if (!q) return;
    const resposta = s.respostas[i];
    itens.push({
      questaoId: id,
      topicoId: q.topicoId,
      resposta,
      correta: q.correta,
      acertou: resposta === q.correta,
      tempoSeg: Math.round(s.tempoPorQuestao[i] ?? 0),
    });
  });
  return {
    id: s.id,
    iniciadoEm: s.iniciadoEm,
    entregueEm: agora.toISOString(),
    duracaoSeg: s.duracaoSeg,
    tempoUsadoSeg: Math.min(s.duracaoSeg, tempoDecorridoSeg(s, agora)),
    tempoEsgotado,
    itens,
    acertos: itens.filter((x) => x.acertou).length,
    total: itens.length,
  };
}

export interface LinhaRelatorio {
  topicoId: string;
  total: number;
  acertos: number;
  emBranco: number;
  /** 0–100, arredondado */
  pct: number;
  tempoMedioSeg: number;
}

/** Desempenho por tópico, piores primeiro (menor %; empate: mais questões). */
export function relatorioPorTopico(sim: SimuladoConcluido): LinhaRelatorio[] {
  const grupos = new Map<string, ItemSimulado[]>();
  for (const it of sim.itens) grupos.set(it.topicoId, [...(grupos.get(it.topicoId) ?? []), it]);
  return [...grupos.entries()]
    .map(([topicoId, its]) => {
      const acertos = its.filter((x) => x.acertou).length;
      return {
        topicoId,
        total: its.length,
        acertos,
        emBranco: its.filter((x) => x.resposta === null).length,
        pct: Math.round((acertos / its.length) * 100),
        tempoMedioSeg: Math.round(its.reduce((s, x) => s + x.tempoSeg, 0) / its.length),
      };
    })
    .sort((a, b) => a.pct - b.pct || b.total - a.total || a.topicoId.localeCompare(b.topicoId));
}

/** 75 → "1:15"; 3725 → "1:02:05" */
export function fmtDuracao(seg: number): string {
  const s = Math.max(0, Math.round(seg));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
