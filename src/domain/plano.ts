import { ordenarPorPrioridade } from './prioridade';
import type { Topico } from './tipos';

export const MINUTOS_BLOCO = 50;
export const HORAS_SEMANA_PADRAO = 15;

export interface Bloco {
  id: string;
  topicoId: string;
  /** ISO 8601 */
  concluidoEm?: string;
  pulado?: boolean;
}

export interface Ciclo {
  id: string;
  criadoEm: string;
  horasSemana: number;
  blocos: Bloco[];
}

export interface BlocoEmAndamento {
  blocoId: string;
  /** ISO 8601 — o cronômetro é calculado a partir daqui */
  iniciadoEm: string;
}

export function blocosPorCiclo(horasSemana: number): number {
  return Math.max(1, Math.round((horasSemana * 60) / MINUTOS_BLOCO));
}

/**
 * Divide `total` blocos entre os tópicos proporcionalmente à prioridade (maiores restos).
 * Devolve [topicoId, blocos] só dos tópicos com ≥ 1 bloco, em ordem de prioridade (desc).
 */
export function distribuirBlocos(topicos: Topico[], agora: Date, total: number): [string, number][] {
  const ordenados = ordenarPorPrioridade(topicos, agora).filter((p) => p.prioridade > 0);
  const soma = ordenados.reduce((s, p) => s + p.prioridade, 0);
  if (soma === 0 || total <= 0) return [];
  const cotas = ordenados.map((p, ordem) => {
    const exata = (p.prioridade / soma) * total;
    return { id: p.topico.id, n: Math.floor(exata), resto: exata - Math.floor(exata), ordem };
  });
  let faltam = total - cotas.reduce((s, c) => s + c.n, 0);
  // maiores restos primeiro; empate: maior prioridade (menor ordem)
  for (const c of [...cotas].sort((a, b) => b.resto - a.resto || a.ordem - b.ordem)) {
    if (faltam-- <= 0) break;
    c.n++;
  }
  return cotas.filter((c) => c.n > 0).map((c) => [c.id, c.n]);
}

/**
 * Intercala os tópicos em rodadas: em cada rodada, um bloco de cada tópico que ainda tem blocos,
 * na ordem recebida (prioridade). Ex.: A×3, B×2, C×1 → A B C A B A.
 */
export function intercalar(contagens: [string, number][]): string[] {
  const restantes = contagens.map(([id, n]) => ({ id, n }));
  const saida: string[] = [];
  while (restantes.some((r) => r.n > 0)) {
    for (const r of restantes) {
      if (r.n > 0) {
        saida.push(r.id);
        r.n--;
      }
    }
  }
  return saida;
}

export function gerarCiclo(topicos: Topico[], horasSemana: number, agora: Date): Ciclo {
  const id = `ciclo-${agora.getTime().toString(36)}`;
  const ordem = intercalar(distribuirBlocos(topicos, agora, blocosPorCiclo(horasSemana)));
  return {
    id,
    criadoEm: agora.toISOString(),
    horasSemana,
    blocos: ordem.map((topicoId, i) => ({ id: `${id}-${i + 1}`, topicoId })),
  };
}

export function blocoPendente(b: Bloco): boolean {
  return !b.concluidoEm && !b.pulado;
}

/**
 * Pendentes na ordem atual: reintercala os blocos que faltam usando a prioridade de agora.
 * (Se o domínio de um tópico subiu desde que o ciclo foi montado, ele desce na fila.)
 */
export function pendentesOrdenados(ciclo: Ciclo, topicos: Topico[], agora: Date): Bloco[] {
  const pendentes = ciclo.blocos.filter(blocoPendente);
  const porTopico = new Map<string, Bloco[]>();
  for (const b of pendentes) porTopico.set(b.topicoId, [...(porTopico.get(b.topicoId) ?? []), b]);

  const rank = new Map(ordenarPorPrioridade(topicos, agora).map((p, i) => [p.topico.id, i]));
  const contagens: [string, number][] = [...porTopico.entries()]
    .sort(([a], [b]) => (rank.get(a) ?? Infinity) - (rank.get(b) ?? Infinity) || a.localeCompare(b))
    .map(([id, bs]) => [id, bs.length]);

  const usados = new Map<string, number>();
  return intercalar(contagens).map((topicoId) => {
    const i = usados.get(topicoId) ?? 0;
    usados.set(topicoId, i + 1);
    return porTopico.get(topicoId)![i];
  });
}

export function progressoCiclo(ciclo: Ciclo) {
  const feitos = ciclo.blocos.filter((b) => b.concluidoEm).length;
  const pulados = ciclo.blocos.filter((b) => b.pulado).length;
  return { feitos, pulados, pendentes: ciclo.blocos.length - feitos - pulados, total: ciclo.blocos.length };
}

/** Marca um bloco como concluído ou pulado (imutável). Erro se não existir ou já tiver sido resolvido. */
export function resolverBloco(ciclo: Ciclo, blocoId: string, como: 'concluido' | 'pulado', agora: Date): Ciclo {
  const alvo = ciclo.blocos.find((b) => b.id === blocoId);
  if (!alvo) throw new Error('Bloco não encontrado neste ciclo.');
  if (!blocoPendente(alvo)) throw new Error('Este bloco já foi concluído ou pulado.');
  return {
    ...ciclo,
    blocos: ciclo.blocos.map((b) =>
      b.id !== blocoId ? b : como === 'concluido' ? { ...b, concluidoEm: agora.toISOString() } : { ...b, pulado: true },
    ),
  };
}
