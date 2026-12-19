import { describe, expect, it } from 'vitest';
import topicos from '../../data/topicos.json';
import {
  corrigirProva,
  duracaoSugeridaMin,
  itensParaDominio,
  novaProvaEmAndamento,
  opcoesDaProva,
  questaoDoCaderno,
  questoesDoTrecho,
  resumoPorTopico,
  tempoRestanteProvaSeg,
  totalValido,
  type ProvaAnterior,
} from './provas';
import { PROVAS_ANTERIORES } from '../store/sementes';

const prova: ProvaAnterior = {
  id: 'teste',
  banca: 'Cesgranrio',
  ano: 2026,
  orgao: 'Transpetro',
  formato: 'abcde',
  duracaoMin: 60,
  cargo: 'Eng. Elétrica',
  caderno: 'Prova 1',
  fonte: 'Cesgranrio · Transpetro 2026 · Eng. Elétrica',
  especificosDe: 3,
  questoes: [
    { n: 1, gabarito: 'A', topicoId: 'portugues' },
    { n: 2, gabarito: 'B', topicoId: 'ingles' },
    { n: 3, gabarito: 'C', topicoId: 'curto-circuito' },
    { n: 4, gabarito: 'X', topicoId: 'curto-circuito' },
    { n: 5, gabarito: 'D', topicoId: null },
    { n: 6, gabarito: 'E', topicoId: 'protecao' },
  ],
};
const ce: ProvaAnterior = {
  ...prova,
  id: 'ce',
  banca: 'Cebraspe',
  formato: 'ce',
  duracaoMin: null,
  especificosDe: 1,
  questoes: [
    { n: 1, gabarito: 'C', topicoId: 'protecao' },
    { n: 2, gabarito: 'E', topicoId: 'protecao' },
    { n: 3, gabarito: 'E', topicoId: 'protecao' },
  ],
};
const t0 = new Date('2026-12-19T10:00:00Z');

describe('provas anteriores', () => {
  it('trecho e tempo sugerido', () => {
    expect(questoesDoTrecho(prova, 'especificos').map((q) => q.n)).toEqual([3, 4, 5, 6]);
    expect(duracaoSugeridaMin(prova, 'completa')).toBe(60);
    expect(duracaoSugeridaMin(prova, 'especificos')).toBe(40); // 60 × 4/6
    expect(duracaoSugeridaMin(ce, 'completa')).toBe(6); // sem tempo oficial: 2 min/item
  });

  it('cronômetro conta a partir do início', () => {
    const a = novaProvaEmAndamento(prova, 'completa', 60, t0);
    expect(tempoRestanteProvaSeg(a, new Date(t0.getTime() + 90_000))).toBe(3600 - 90);
    expect(tempoRestanteProvaSeg(a, new Date(t0.getTime() + 7_200_000))).toBe(0);
  });

  it('corrige: anulada fora da nota, em branco separado, certas e erradas', () => {
    const a = { ...novaProvaEmAndamento(prova, 'completa', 60, t0), respostas: { '1': 'A', '2': 'C', '4': 'A', '6': 'E' } };
    const c = corrigirProva(prova, a, new Date(t0.getTime() + 600_000), false);
    expect(c.itens.map((i) => i.situacao)).toEqual(['certa', 'errada', 'branco', 'anulada', 'branco', 'certa']);
    expect([c.acertos, c.erros, c.brancos, c.anuladas]).toEqual([2, 1, 2, 1]);
    expect(totalValido(c)).toBe(5);
    expect(c.tempoUsadoSeg).toBe(600);
    // domínio: só tópicos do app, sem anulada; em branco na Cesgranrio conta (como erro)
    expect(itensParaDominio(prova, c).map((i) => i.n)).toEqual([1, 2, 3, 6]);
    const r = resumoPorTopico(c);
    expect(r[0]).toEqual({ topicoId: 'ingles', acertos: 0, total: 1 });
    expect(r.find((x) => x.topicoId === 'curto-circuito')).toEqual({ topicoId: 'curto-circuito', acertos: 0, total: 1 });
  });

  it('Cebraspe: em branco não vira tentativa', () => {
    const a = { ...novaProvaEmAndamento(ce, 'completa', 6, t0), respostas: { '1': 'C', '2': 'C' } };
    const c = corrigirProva(ce, a, t0, false);
    expect([c.acertos, c.erros, c.brancos]).toEqual([1, 1, 1]);
    expect(itensParaDominio(ce, c).map((i) => i.n)).toEqual([1, 2]);
  });

  it('registro da questão do caderno: sem enunciado, com fonte e gabarito', () => {
    const q = questaoDoCaderno(prova, { n: 6, gabarito: 'E', topicoId: 'protecao' });
    expect(q.id).toBe('prova-teste-006');
    expect(q.correta).toBe(4);
    expect(q.origem).toBe('prova');
    expect(q.fonte).toBe('Cesgranrio · Transpetro 2026 · Eng. Elétrica · Questão 6');
    expect(q.enunciado.startsWith('Questão 6 — Transpetro 2026, Prova 1.')).toBe(true);
    expect(q.resolucao).toContain('Gabarito oficial: E');
    const q2 = questaoDoCaderno(ce, { n: 2, gabarito: 'E', topicoId: 'protecao' });
    expect(q2.correta).toBe(1);
    expect(q2.resolucao).toContain('Errado');
  });
});

describe('arquivos data/provas', () => {
  const idsTopicos = new Set(topicos.map((t) => t.id));

  it('há as cinco provas enviadas', () => {
    expect(PROVAS_ANTERIORES.map((p) => p.id).sort()).toEqual([
      'br-2010',
      'br-2014',
      'petrobras-2021',
      'transpetro-2023',
      'transpetro-2026',
    ]);
  });

  for (const p of PROVAS_ANTERIORES) {
    it(`${p.id}: numeração contínua, gabarito válido e tópicos existentes`, () => {
      const ns = p.questoes.map((q) => q.n);
      expect(ns).toEqual(Array.from({ length: ns.length }, (_, i) => ns[0] + i));
      expect(ns).toContain(p.especificosDe);
      const validas = [...opcoesDaProva(p.formato), 'X'];
      for (const q of p.questoes) {
        expect(validas).toContain(q.gabarito);
        if (q.topicoId !== null) expect(idsTopicos.has(q.topicoId)).toBe(true);
      }
      expect(p.fonte.startsWith(p.banca)).toBe(true);
      expect(p.questoes.length).toBe(70);
    });
  }

  it('não há enunciado nos arquivos de prova (só n, gabarito e tópico)', () => {
    for (const p of PROVAS_ANTERIORES)
      for (const q of p.questoes) expect(Object.keys(q).sort()).toEqual(['gabarito', 'n', 'topicoId']);
  });
});
