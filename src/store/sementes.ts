import topicosJson from '../../data/topicos.json';
import questoesJson from '../../data/questoes-exemplo.json';
import type { Questao, Topico } from '../domain/tipos';
import { aplicarSementes, type Db } from './db';

export const TOPICOS_SEMENTE = topicosJson as Topico[];
export const QUESTOES_SEMENTE = questoesJson as Questao[];

/** Carrega data/*.json no banco (só o que ainda não existe). */
export function carregarSementes(db: Db): Promise<number> {
  return aplicarSementes(db, TOPICOS_SEMENTE, QUESTOES_SEMENTE);
}
