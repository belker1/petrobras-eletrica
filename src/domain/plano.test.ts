import { describe, expect, it } from 'vitest';
import {
  blocosPorCiclo,
  distribuirBlocos,
  gerarCiclo,
  intercalar,
  pendentesOrdenados,
  progressoCiclo,
  resolverBloco,
} from './plano';
import { calcularPrioridade } from './prioridade';
import type { Topico } from './tipos';

const agora = new Date('2026-12-19T12:00:00Z');
const recente = new Date('2026-12-18T12:00:00Z').toISOString();
const t = (id: string, peso: 1 | 2 | 3, dominio: number): Topico => ({ id, area: 'fundamentos', nome: id.toUpperCase(), peso, dominio, ultimoEstudo: recente });

describe('blocosPorCiclo', () => {
  it('horas × 60 / 50, arredondado, mínimo 1', () => {
    expect(blocosPorCiclo(15)).toBe(18);
    expect(blocosPorCiclo(10)).toBe(12);
    expect(blocosPorCiclo(0.1)).toBe(1);
  });
});

describe('distribuirBlocos', () => {
  it('proporcional à prioridade, soma exata, por maiores restos', () => {
    // estudados ontem (sem bônus): A = 3·(100−0) = 300, B = 2·(100−50) = 100, C = 1·(100−0) = 100
    const ts = [t('a', 3, 0), t('b', 2, 50), t('c', 1, 0)];
    expect(ts.map((x) => calcularPrioridade(x, agora))).toEqual([300, 100, 100]);
    // total 10: exatas 6, 2, 2 → sem restos
    expect(distribuirBlocos(ts, agora, 10)).toEqual([['a', 6], ['b', 2], ['c', 2]]);
    // total 7: exatas 4,2 / 1,4 / 1,4 → pisos 4+1+1 = 6; falta 1 → maior resto (empate em 0,4: B vem antes por ter peso maior)
    const r = distribuirBlocos(ts, agora, 7);
    expect(r.reduce((s, [, n]) => s + n, 0)).toBe(7);
    expect(r).toEqual([['a', 4], ['b', 2], ['c', 1]]);
  });

  it('tópico com prioridade 0 (domínio 100 e estudado recentemente) não recebe bloco', () => {
    expect(distribuirBlocos([t('a', 3, 100), t('b', 1, 0)], agora, 5)).toEqual([['b', 5]]);
  });

  it('nada a distribuir', () => {
    expect(distribuirBlocos([t('a', 3, 100)], agora, 5)).toEqual([]);
  });
});

describe('intercalar', () => {
  it('rodadas em ordem de prioridade', () => {
    expect(intercalar([['a', 3], ['b', 2], ['c', 1]])).toEqual(['a', 'b', 'c', 'a', 'b', 'a']);
  });
});

describe('gerarCiclo e pendentes', () => {
  const ts = [t('a', 3, 0), t('b', 2, 50), t('c', 1, 0)];

  it('gera ciclo com o nº de blocos das horas e ids únicos', () => {
    const c = gerarCiclo(ts, 10 * 50 / 60, agora); // 10 blocos
    expect(c.blocos).toHaveLength(10);
    expect(new Set(c.blocos.map((b) => b.id)).size).toBe(10);
    expect(c.blocos.slice(0, 3).map((b) => b.topicoId)).toEqual(['a', 'b', 'c']);
  });

  it('reordena pendentes pela prioridade atual', () => {
    const c = gerarCiclo(ts, 10 * 50 / 60, agora);
    // A ficou forte (domínio 95 → prioridade 15): deve ir para o fim da fila
    const depois = [t('a', 3, 95), t('b', 2, 50), t('c', 1, 0)];
    const ordem = pendentesOrdenados(c, depois, agora).map((b) => b.topicoId);
    expect(ordem[0]).not.toBe('a');
    expect(ordem.filter((x) => x === 'a')).toHaveLength(6);
    expect(new Set(pendentesOrdenados(c, depois, agora).map((b) => b.id)).size).toBe(10);
  });

  it('concluir e pular saem dos pendentes; progresso confere', () => {
    let c = gerarCiclo(ts, 10 * 50 / 60, agora);
    const [b1, b2] = c.blocos;
    c = resolverBloco(c, b1.id, 'concluido', agora);
    c = resolverBloco(c, b2.id, 'pulado', agora);
    expect(c.blocos[0].concluidoEm).toBe(agora.toISOString());
    expect(progressoCiclo(c)).toEqual({ feitos: 1, pulados: 1, pendentes: 8, total: 10 });
    expect(pendentesOrdenados(c, ts, agora).map((b) => b.id)).not.toContain(b1.id);
    expect(() => resolverBloco(c, b1.id, 'concluido', agora)).toThrow(/já foi/);
    expect(() => resolverBloco(c, 'x', 'concluido', agora)).toThrow(/não encontrado/);
  });
});
