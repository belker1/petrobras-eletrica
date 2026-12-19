import type { Questao } from '../domain/tipos';

/** Mostra sempre de onde vem a questão: criada para o app (autoral) ou de prova (com a fonte). */
export function OrigemSelo({ questao }: { questao: Pick<Questao, 'origem' | 'fonte'> }) {
  if (questao.origem === 'prova') {
    return (
      <span className="selo origem-prova" title="Questão de prova anterior">
        Prova: {questao.fonte?.trim() || 'fonte não informada'}
      </span>
    );
  }
  return (
    <span className="selo" title="Questão criada para este app; não é de prova oficial">
      Autoral (criada para o app)
    </span>
  );
}
