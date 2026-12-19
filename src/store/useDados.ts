import { useCallback, useEffect, useState } from 'react';
import type { Card, Questao, Tentativa, Topico } from '../domain/tipos';
import { getDb, lerConfig, type Config, type Db } from './db';
import { carregarSementes } from './sementes';

export interface Dados {
  db: Db;
  topicos: Topico[];
  questoes: Questao[];
  tentativas: Tentativa[];
  cards: Card[];
  config: Config;
}

export type EstadoDados =
  | { status: 'carregando' }
  | { status: 'erro'; mensagem: string }
  | { status: 'pronto'; dados: Dados };

async function carregarTudo(): Promise<Dados> {
  const db = await getDb();
  const [topicos, questoes, tentativas, cards, config] = await Promise.all([
    db.getAll('topicos'),
    db.getAll('questoes'),
    db.getAll('tentativas'),
    db.getAll('cards'),
    lerConfig(db),
  ]);
  return { db, topicos, questoes, tentativas, cards, config };
}

let sementesAplicadas: Promise<number> | undefined;

export function useDados() {
  const [estado, setEstado] = useState<EstadoDados>({ status: 'carregando' });

  const recarregar = useCallback(async () => {
    try {
      setEstado({ status: 'pronto', dados: await carregarTudo() });
    } catch (e) {
      setEstado({ status: 'erro', mensagem: e instanceof Error ? e.message : String(e) });
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const db = await getDb();
        await (sementesAplicadas ??= carregarSementes(db));
        await recarregar();
      } catch (e) {
        setEstado({ status: 'erro', mensagem: e instanceof Error ? e.message : String(e) });
      }
    })();
  }, [recarregar]);

  return { estado, recarregar };
}
