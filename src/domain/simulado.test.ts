import { describe, expect, it } from 'vitest';
import {
  corrigirSimulado,
  filtrarParaSimulado,
  fmtDuracao,
  iniciarSimulado,
  relatorioPorTopico,
  sortearQuestoes,
  tempoRestanteSeg,
} from './simulado';
import type { Questao, Topico } from './tipos';

const q = (id: string, topicoId: string, correta = 0): Questao => ({
  id,
  topicoId,
  enunciado: id,
  alternativas: ['a', 'b', 'c', 'd', 'e'],
  correta,
  resolucao: '',
  dificuldade: 1,
  origem: 'autoral',
});
const topicos: Topico[] = [
  { id: 't1', area: 'potencia', nome: 'T1', peso: 3, dominio: 0 },
  { id: 't2', area: 'maquinas', nome: 'T2', peso: 2, dominio: 0 },
];
const banco = [q('a', 't1'), q('b', 't1', 2), q('c', 't2', 4), q('d', 't2')];
const porId = new Map(banco.map((x) => [x.id, x]));
const t0 = new Date('2026-12-19T10:00:00Z');
const depois = (seg: number) => new Date(t0.getTime() + seg * 1000);

describe('filtrar e sortear', () => {
  it('filtra por área e por tópico', () => {
    expect(filtrarParaSimulado(banco, topicos, { area: 'maquinas' }).map((x) => x.id)).toEqual(['c', 'd']);
    expect(filtrarParaSimulado(banco, topicos, { topicoId: 't1' }).map((x) => x.id)).toEqual(['a', 'b']);
    expect(filtrarParaSimulado(banco, topicos, {})).toHaveLength(4);
  });

  it('sorteia n questões distintas, limitado ao banco', () => {
    let seed = 1;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const s = sortearQuestoes(banco, 3, rng);
    expect(s).toHaveLength(3);
    expect(new Set(s.map((x) => x.id)).size).toBe(3);
    expect(sortearQuestoes(banco, 10)).toHaveLength(4);
    expect(sortearQuestoes(banco, 0)).toHaveLength(0);
  });
});

describe('iniciar e cronômetro', () => {
  it('duração = n × minutos por questão', () => {
    const s = iniciarSimulado(['a', 'b'], 3, t0);
    expect(s.duracaoSeg).toBe(360);
    expect(s.respostas).toEqual([null, null]);
    expect(tempoRestanteSeg(s, depois(100))).toBe(260);
    expect(tempoRestanteSeg(s, depois(1000))).toBe(0);
  });

  it('não inicia sem questões', () => {
    expect(() => iniciarSimulado([], 3, t0)).toThrow();
  });
});

describe('corrigirSimulado', () => {
  it('em branco conta como erro; tempo usado limitado à duração', () => {
    const s = { ...iniciarSimulado(['a', 'b', 'c', 'd'], 1, t0), respostas: [0, 1, null, 0], tempoPorQuestao: [10, 20, 5, 30] };
    const r = corrigirSimulado(s, porId, depois(9999), true);
    expect(r.itens.map((x) => x.acertou)).toEqual([true, false, false, true]);
    expect(r.acertos).toBe(2);
    expect(r.total).toBe(4);
    expect(r.tempoUsadoSeg).toBe(240);
    expect(r.tempoEsgotado).toBe(true);
  });

  it('ignora questão que não existe mais', () => {
    const s = iniciarSimulado(['a', 'sumiu'], 1, t0);
    expect(corrigirSimulado(s, porId, depois(10), false).total).toBe(1);
  });
});

describe('relatorioPorTopico', () => {
  it('agrupa, calcula % e tempo médio, piores primeiro', () => {
    const s = { ...iniciarSimulado(['a', 'b', 'c', 'd'], 1, t0), respostas: [0, 2, null, 1], tempoPorQuestao: [10, 20, 5, 35] };
    const rel = relatorioPorTopico(corrigirSimulado(s, porId, depois(60), false));
    expect(rel).toEqual([
      { topicoId: 't2', total: 2, acertos: 0, emBranco: 1, pct: 0, tempoMedioSeg: 20 },
      { topicoId: 't1', total: 2, acertos: 2, emBranco: 0, pct: 100, tempoMedioSeg: 15 },
    ]);
  });
});

describe('fmtDuracao', () => {
  it('formata m:ss e h:mm:ss', () => {
    expect(fmtDuracao(0)).toBe('0:00');
    expect(fmtDuracao(75)).toBe('1:15');
    expect(fmtDuracao(3725)).toBe('1:02:05');
  });
});
