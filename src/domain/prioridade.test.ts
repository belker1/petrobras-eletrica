import { describe, expect, it } from 'vitest';
import { BONUS_POR_PESO, calcularPrioridade, estaParado, topPrioridades } from './prioridade';
import type { Topico } from './tipos';

const agora = new Date('2026-12-19T12:00:00Z');
const diasAtras = (d: number) => new Date(agora.getTime() - d * 86_400_000).toISOString();

function topico(p: Partial<Topico>): Topico {
  return { id: 'x', area: 'fundamentos', nome: 'X', peso: 2, dominio: 0, ...p };
}

describe('calcularPrioridade', () => {
  it('peso × (100 − domínio) quando estudado recentemente', () => {
    expect(calcularPrioridade(topico({ peso: 3, dominio: 40, ultimoEstudo: diasAtras(1) }), agora)).toBe(180);
  });

  it('nunca estudado recebe bônus', () => {
    expect(calcularPrioridade(topico({ peso: 2, dominio: 0 }), agora)).toBe(200 + 2 * BONUS_POR_PESO);
  });

  it('bônus só com MAIS de 7 dias parado', () => {
    expect(estaParado(topico({ ultimoEstudo: diasAtras(7) }), agora)).toBe(false);
    expect(estaParado(topico({ ultimoEstudo: diasAtras(7.01) }), agora)).toBe(true);
    expect(calcularPrioridade(topico({ peso: 1, dominio: 90, ultimoEstudo: diasAtras(10) }), agora)).toBe(10 + 15);
  });
});

describe('topPrioridades', () => {
  it('retorna os 3 de maior prioridade, com desempate por peso', () => {
    const recente = diasAtras(1);
    const ts = [
      topico({ id: 'a', nome: 'A', peso: 3, dominio: 90, ultimoEstudo: recente }), // 30
      topico({ id: 'b', nome: 'B', peso: 1, dominio: 0, ultimoEstudo: recente }), // 100
      topico({ id: 'c', nome: 'C', peso: 2, dominio: 50, ultimoEstudo: recente }), // 100 (peso maior)
      topico({ id: 'd', nome: 'D', peso: 3, dominio: 20, ultimoEstudo: recente }), // 240
      topico({ id: 'e', nome: 'E', peso: 1, dominio: 95, ultimoEstudo: recente }), // 5
    ];
    expect(topPrioridades(ts, agora).map((t) => t.topico.id)).toEqual(['d', 'c', 'b']);
  });
});
