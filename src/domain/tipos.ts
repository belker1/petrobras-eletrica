export type Area = 'basicos' | 'fundamentos' | 'maquinas' | 'eletronica' | 'potencia' | 'industrial';

export const AREAS: Record<Area, string> = {
  basicos: 'Básicos',
  fundamentos: 'Fundamentos',
  maquinas: 'Máquinas',
  eletronica: 'Eletrônica',
  potencia: 'Sistemas de potência',
  industrial: 'Industrial / Petrobras',
};

export const ORDEM_AREAS: Area[] = ['basicos', 'fundamentos', 'maquinas', 'eletronica', 'potencia', 'industrial'];

export interface Topico {
  id: string;
  area: Area;
  nome: string;
  /** 1 = cai pouco, 3 = cai muito */
  peso: 1 | 2 | 3;
  /** 0–100 */
  dominio: number;
  /** ISO 8601 (data e hora) */
  ultimoEstudo?: string;
}

export type Origem = 'autoral' | 'prova';

export interface Questao {
  id: string;
  topicoId: string;
  enunciado: string;
  alternativas: [string, string, string, string, string];
  /** índice 0–4 (A–E) */
  correta: number;
  resolucao: string;
  dificuldade: 1 | 2 | 3;
  origem: Origem;
  /** obrigatória quando origem = "prova" */
  fonte?: string;
  /** questão de prova anterior resolvida pelo caderno (PDF): o app não guarda o enunciado */
  caderno?: { provaId: string; numero: number; formato: 'abcde' | 'ce' };
}

export type Modo = 'treino' | 'simulado' | 'revisao' | 'prova';

export interface Tentativa {
  /** chave auto-incremento do IndexedDB */
  id?: number;
  questaoId: string;
  /** ISO 8601 (data e hora) */
  data: string;
  acertou: boolean;
  tempoSeg: number;
  modo: Modo;
}

export interface Card {
  id: string;
  questaoId?: string;
  frente: string;
  verso: string;
  intervaloDias: number;
  /** data local AAAA-MM-DD */
  proximaRevisao: string;
  /** ISO 8601 — opcional: cards da v0.1 não têm */
  criadoEm?: string;
  /** tópico do card (cards de questão herdam o da questão) */
  topicoId?: string;
  /** quantas revisões já foram feitas */
  revisoes?: number;
}

export const LETRAS = ['A', 'B', 'C', 'D', 'E'] as const;
