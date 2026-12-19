import { describe, expect, it } from 'vitest';
import { cardDeErro, cardsParaHoje, proximoIntervalo, revisarCard } from './revisao';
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
