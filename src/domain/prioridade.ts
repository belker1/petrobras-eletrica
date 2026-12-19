import { diasDesde } from './datas';
import type { Topico } from './tipos';

/** Tópico sem estudo há mais deste número de dias recebe bônus. */
export const DIAS_PARADO = 7;
/** Bônus = peso × este valor (equivale a +15 pontos de "falta de domínio"). */
export const BONUS_POR_PESO = 15;

export function estaParado(t: Topico, agora: Date): boolean {
  return !t.ultimoEstudo || diasDesde(t.ultimoEstudo, agora) > DIAS_PARADO;
}

/** prioridade = peso × (100 − domínio) + bônus (peso × 15) se parado há mais de 7 dias ou nunca estudado. */
export function calcularPrioridade(t: Topico, agora: Date): number {
  const base = t.peso * (100 - t.dominio);
  return base + (estaParado(t, agora) ? t.peso * BONUS_POR_PESO : 0);
}

export interface TopicoPriorizado {
  topico: Topico;
  prioridade: number;
  parado: boolean;
}

/** Ordena por prioridade (desc); empate: maior peso, depois nome. */
export function ordenarPorPrioridade(topicos: Topico[], agora: Date): TopicoPriorizado[] {
  return topicos
    .map((topico) => ({ topico, prioridade: calcularPrioridade(topico, agora), parado: estaParado(topico, agora) }))
    .sort(
      (a, b) =>
        b.prioridade - a.prioridade ||
        b.topico.peso - a.topico.peso ||
        a.topico.nome.localeCompare(b.topico.nome, 'pt-BR'),
    );
}

export function topPrioridades(topicos: Topico[], agora: Date, n = 3): TopicoPriorizado[] {
  return ordenarPorPrioridade(topicos, agora).slice(0, n);
}
