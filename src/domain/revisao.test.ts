import { describe, expect, it } from 'vitest';
import { cardDeErro, cardsParaHoje, novoCardManual, proximoIntervalo, revisarCard, situacaoCard, validarCardManual } from './revisao';
import type { Card, Questao } from './tipos';

const questao: Questao = {
  id: 'q1',
  topicoId: 't',
  enunciado: 'Pergunta?',
  alternativas: ['a', 'b', 'c', 'd', 'e'],
  correta: 2,
  resolucao: 'Porque sim.',
  dificuldade: 1,
  origem: 'autoral',
};

describe('proximoIntervalo', () => {
  it('segue 1 → 3 → 7 → 21 → 45 e fica em 45', () => {
    const seq = [1];
    for (let i = 0; i < 5; i++) seq.push(proximoIntervalo(seq[seq.length - 1]));
    expect(seq).toEqual([1, 3, 7, 21, 45, 45]);
  });
});

describe('revisarCard', () => {
  const card: Card = { id: 'c', frente: 'f', verso: 'v', intervaloDias: 7, proximaRevisao: '2026-12-19' };

  it('acertou: avança e agenda a partir de hoje', () => {
    expect(revisarCard(card, true, '2026-12-19')).toMatchObject({ intervaloDias: 21, proximaRevisao: '2027-01-09' });
  });

  it('errou: volta para 1 dia', () => {
    expect(revisarCard(card, false, '2026-12-19')).toMatchObject({ intervaloDias: 1, proximaRevisao: '2026-12-20' });
  });
});

describe('cardDeErro', () => {
  it('cria card para amanhã com resposta e resolução no verso', () => {
    const c = cardDeErro(questao, '2026-12-31');
    expect(c).toMatchObject({ id: 'erro-q1', questaoId: 'q1', intervaloDias: 1, proximaRevisao: '2027-01-01' });
    expect(c.verso).toContain('C) c');
    expect(c.verso).toContain('Porque sim.');
  });

  it('reaproveita card existente e reinicia o intervalo', () => {
    const existente: Card = { ...cardDeErro(questao, '2026-12-01'), intervaloDias: 21, proximaRevisao: '2027-01-05' };
    const c = cardDeErro(questao, '2026-12-19', existente);
    expect(c).toMatchObject({ id: 'erro-q1', intervaloDias: 1, proximaRevisao: '2026-12-20' });
  });
});

describe('cardsParaHoje', () => {
  it('inclui atrasados e os de hoje, exclui futuros', () => {
    const mk = (id: string, d: string): Card => ({ id, frente: '', verso: '', intervaloDias: 1, proximaRevisao: d });
    const r = cardsParaHoje([mk('fut', '2026-12-20'), mk('hoje', '2026-12-19'), mk('atr', '2026-12-10')], '2026-12-19');
    expect(r.map((c) => c.id)).toEqual(['atr', 'hoje']);
  });
});

describe('revisões contadas e card manual', () => {
  it('revisarCard incrementa o contador de revisões (inclusive em cards antigos sem o campo)', () => {
    const antigo: Card = { id: 'c', frente: 'f', verso: 'v', intervaloDias: 1, proximaRevisao: '2026-12-19' };
    const r1 = revisarCard(antigo, true, '2026-12-19');
    expect(r1.revisoes).toBe(1);
    expect(revisarCard(r1, false, '2026-12-22').revisoes).toBe(2);
  });

  it('novoCardManual: texto aparado, revisão amanhã, sem questão', () => {
    const c = novoCardManual({ frente: '  Zbase? ', verso: ' V²/S ', topicoId: 'sistema-pu' }, '2026-12-19');
    expect(c).toMatchObject({ frente: 'Zbase?', verso: 'V²/S', topicoId: 'sistema-pu', intervaloDias: 1, proximaRevisao: '2026-12-20', revisoes: 0 });
    expect(c.questaoId).toBeUndefined();
    expect(c.id).toMatch(/^manual-/);
    expect(novoCardManual({ frente: 'a', verso: 'b', topicoId: '' }, '2026-12-19').topicoId).toBeUndefined();
  });

  it('validarCardManual exige frente e verso', () => {
    expect(validarCardManual({ frente: ' ', verso: '' })).toEqual({
      frente: expect.any(String),
      verso: expect.any(String),
    });
    expect(validarCardManual({ frente: 'a', verso: 'b' })).toEqual({});
  });

  it('situacaoCard', () => {
    const mk = (d: string): Card => ({ id: 'x', frente: '', verso: '', intervaloDias: 1, proximaRevisao: d });
    expect(situacaoCard(mk('2026-12-18'), '2026-12-19')).toBe('atrasado');
    expect(situacaoCard(mk('2026-12-19'), '2026-12-19')).toBe('hoje');
    expect(situacaoCard(mk('2026-12-20'), '2026-12-19')).toBe('futuro');
  });

  it('cardDeErro guarda tópico e data de criação', () => {
    const c = cardDeErro(questao, '2026-12-19', undefined, new Date('2026-12-19T10:00:00Z'));
    expect(c).toMatchObject({ topicoId: 't', criadoEm: '2026-12-19T10:00:00.000Z', revisoes: 0 });
  });
});
