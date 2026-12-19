import { describe, expect, it } from 'vitest';
import { calcularDominio, calcularStreak, dominioPorArea, JANELA_DOMINIO } from './dominio';
import type { Tentativa, Topico } from './tipos';

function tent(dia: number, acertou: boolean): Tentativa {
  const d = new Date(Date.UTC(2026, 0, 1, 12) + dia * 60_000);
  return { questaoId: 'q', data: d.toISOString(), acertou, tempoSeg: 30, modo: 'treino' };
}

describe('calcularDominio', () => {
  it('sem tentativas é 0', () => {
    expect(calcularDominio([])).toBe(0);
  });

  it('tudo certo é 100, tudo errado é 0', () => {
    expect(calcularDominio([tent(1, true), tent(2, true)])).toBe(100);
    expect(calcularDominio([tent(1, false), tent(2, false)])).toBe(0);
  });

  it('acerto recente pesa mais que acerto antigo', () => {
    // pesos 1 e 2: errou antes, acertou depois → 2/3; o contrário → 1/3
    expect(calcularDominio([tent(1, false), tent(2, true)])).toBe(67);
    expect(calcularDominio([tent(1, true), tent(2, false)])).toBe(33);
  });

  it('ordena por data, independente da ordem de entrada', () => {
    expect(calcularDominio([tent(2, true), tent(1, false)])).toBe(67);
  });

  it('considera só as últimas 20 tentativas', () => {
    const antigas = Array.from({ length: 30 }, (_, i) => tent(i, false));
    const recentes = Array.from({ length: JANELA_DOMINIO }, (_, i) => tent(100 + i, true));
    expect(calcularDominio([...antigas, ...recentes])).toBe(100);
  });

  it('confere a conta ponderada: 20 tentativas, acertos nas posições pares', () => {
    // pesos 1..20; acertou nos pesos 2,4,...,20 → soma = 110; total = 210 → 52,38% → 52
    const ts = Array.from({ length: 20 }, (_, i) => tent(i, (i + 1) % 2 === 0));
    expect(calcularDominio(ts)).toBe(52);
  });
});

describe('dominioPorArea', () => {
  it('média ponderada pelo peso do tópico, na ordem das áreas', () => {
    const topicos: Topico[] = [
      { id: 'a', area: 'potencia', nome: 'A', peso: 3, dominio: 80 },
      { id: 'b', area: 'potencia', nome: 'B', peso: 1, dominio: 0 },
      { id: 'c', area: 'basicos', nome: 'C', peso: 2, dominio: 50 },
    ];
    const r = dominioPorArea(topicos);
    expect(r.map((x) => x.area)).toEqual(['basicos', 'potencia']);
    expect(r[1].dominio).toBe(60); // (3·80 + 1·0) / 4
  });
});

describe('calcularStreak', () => {
  it('conta dias seguidos até hoje', () => {
    expect(calcularStreak(['2026-12-17', '2026-12-18', '2026-12-19'], '2026-12-19')).toBe(3);
  });
  it('se hoje ainda não estudou, conta até ontem', () => {
    expect(calcularStreak(['2026-12-17', '2026-12-18'], '2026-12-19')).toBe(2);
  });
  it('quebra com um dia de folga e atravessa virada de mês', () => {
    expect(calcularStreak(['2026-11-29', '2026-11-30', '2026-12-01'], '2026-12-01')).toBe(3);
    expect(calcularStreak(['2026-12-15', '2026-12-17'], '2026-12-19')).toBe(0);
  });
});
