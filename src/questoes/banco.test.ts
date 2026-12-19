import { describe, expect, it } from 'vitest';
import { QUESTOES_SEMENTE, TOPICOS_SEMENTE } from '../store/sementes';
import { CONTAS } from './contas';
import { ehNumerica, parseNumeroBR } from './numeros';

const MIN_POR_TOPICO = 5;
const TOLERANCIA = 0.008; // 0,8% (enunciados pedem "aproximadamente"; distratores devem ficar mais longe que isso)

describe('parseNumeroBR', () => {
  it('lê formatos brasileiros', () => {
    expect(parseNumeroBR('1.800 rpm')).toBe(1800);
    expect(parseNumeroBR('45,5 A')).toBe(45.5);
    expect(parseNumeroBR('−0,25 pu')).toBe(-0.25);
    expect(parseNumeroBR('12.000,5 W')).toBe(12000.5);
    expect(parseNumeroBR('0,8 indutivo')).toBe(0.8);
    expect(parseNumeroBR('sem número')).toBeUndefined();
  });
});

describe('estrutura do banco', () => {
  const idsTopicos = new Set(TOPICOS_SEMENTE.map((t) => t.id));

  it('ids únicos', () => {
    const ids = QUESTOES_SEMENTE.map((q) => q.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it.each(QUESTOES_SEMENTE.map((q) => [q.id, q] as const))('%s bem formada', (_, q) => {
    expect(idsTopicos.has(q.topicoId)).toBe(true);
    expect(q.enunciado.trim().length).toBeGreaterThan(20);
    expect(q.alternativas).toHaveLength(5);
    expect(new Set(q.alternativas.map((a) => a.trim().toLowerCase())).size).toBe(5);
    expect(Number.isInteger(q.correta) && q.correta >= 0 && q.correta <= 4).toBe(true);
    expect(q.resolucao.trim().length).toBeGreaterThan(20);
    expect([1, 2, 3]).toContain(q.dificuldade);
    // origem sempre declarada; questão de prova exige fonte (nunca atribuir sem fonte real)
    expect(['autoral', 'prova']).toContain(q.origem);
    if (q.origem === 'prova') expect(q.fonte?.trim()).toBeTruthy();
    if (q.origem === 'autoral') expect(q.fonte).toBeUndefined();
  });

  it(`todo tópico tem ao menos ${MIN_POR_TOPICO} questões`, () => {
    const faltando = TOPICOS_SEMENTE.map((t) => [t.id, QUESTOES_SEMENTE.filter((q) => q.topicoId === t.id).length] as const).filter(
      ([, n]) => n < MIN_POR_TOPICO,
    );
    expect(faltando).toEqual([]);
  });

  it('gabarito equilibrado entre A–E (cada letra entre 12% e 28%)', () => {
    const n = QUESTOES_SEMENTE.length;
    const porLetra = [0, 1, 2, 3, 4].map((i) => QUESTOES_SEMENTE.filter((q) => q.correta === i).length / n);
    for (const p of porLetra) {
      expect(p).toBeGreaterThanOrEqual(0.12);
      expect(p).toBeLessThanOrEqual(0.28);
    }
  });

  it('cada tópico tem questões de mais de um nível de dificuldade', () => {
    for (const t of TOPICOS_SEMENTE) {
      const niveis = new Set(QUESTOES_SEMENTE.filter((q) => q.topicoId === t.id).map((q) => q.dificuldade));
      expect(niveis.size, t.id).toBeGreaterThan(1);
    }
  });
});

describe('conferência das contas', () => {
  const porId = new Map(QUESTOES_SEMENTE.map((q) => [q.id, q]));

  it('toda questão com alternativas numéricas tem a conta registrada em contas.ts', () => {
    const semConta = QUESTOES_SEMENTE.filter((q) => q.alternativas.every(ehNumerica) && !(q.id in CONTAS)).map((q) => q.id);
    expect(semConta).toEqual([]);
  });

  it.each(Object.entries(CONTAS))('%s: a alternativa correta bate com a conta', (id, valor) => {
    const q = porId.get(id);
    expect(q, `questão ${id} não existe`).toBeDefined();
    const numeros = q!.alternativas.map(parseNumeroBR);
    const erro = (x: number | undefined) => (x === undefined ? Infinity : Math.abs(x - valor) / Math.max(Math.abs(valor), 1e-9));
    expect(erro(numeros[q!.correta]), `correta "${q!.alternativas[q!.correta]}" vs conta ${valor}`).toBeLessThanOrEqual(TOLERANCIA);
    numeros.forEach((x, i) => {
      if (i !== q!.correta) expect(erro(x), `distrator "${q!.alternativas[i]}" também bate com ${valor}`).toBeGreaterThan(TOLERANCIA);
    });
  });
});
