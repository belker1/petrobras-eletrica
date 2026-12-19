import topicosJson from '../../data/topicos.json';
import questoesExemplo from '../../data/questoes-exemplo.json';
import type { Questao, Topico } from '../domain/tipos';
import type { ProvaAnterior } from '../domain/provas';
import { aplicarSementes, type Db } from './db';

/** Banco de questões: data/questoes-exemplo.json + um arquivo por tópico em data/questoes/*.json */
const porTopico = import.meta.glob('../../data/questoes/*.json', { import: 'default', eager: true }) as Record<string, Questao[]>;

export const TOPICOS_SEMENTE = topicosJson as Topico[];
export const QUESTOES_SEMENTE: Questao[] = [
  ...(questoesExemplo as Questao[]),
  ...Object.keys(porTopico)
    .sort()
    .flatMap((k) => porTopico[k]),
];

/** Carrega data/*.json no banco (só o que ainda não existe — o histórico do usuário é preservado). */
export function carregarSementes(db: Db): Promise<number> {
  return aplicarSementes(db, TOPICOS_SEMENTE, QUESTOES_SEMENTE);
}

/** Provas anteriores: só gabarito oficial e classificação por tópico (data/provas/*.json). Mais recentes primeiro. */
const provas = import.meta.glob('../../data/provas/*.json', { import: 'default', eager: true }) as Record<string, ProvaAnterior>;
export const PROVAS_ANTERIORES: ProvaAnterior[] = Object.values(provas).sort((a, b) => b.ano - a.ano || a.id.localeCompare(b.id));
