import { LETRAS, type Questao } from '../domain/tipos';

/** Lista de alternativas A–E. Depois de responder, marca a certa e a escolhida errada. */
export function Alternativas({
  questao,
  escolhida,
  desabilitado,
  revelar,
  aoEscolher,
}: {
  questao: Questao;
  escolhida?: number;
  desabilitado?: boolean;
  /** mostra a correta mesmo sem resposta (ex.: questão em branco no relatório) */
  revelar?: boolean;
  aoEscolher: (i: number) => void;
}) {
  const respondida = escolhida !== undefined || !!revelar;
  return (
    <ol className="alternativas" aria-label="Alternativas">
      {questao.alternativas.map((alt, i) => {
        let classe = '';
        if (respondida) {
          if (i === questao.correta) classe = 'certa';
          else if (i === escolhida) classe = 'errada';
        }
        return (
          <li key={i}>
            <button
              className={`alternativa ${classe}`}
              onClick={() => aoEscolher(i)}
              disabled={respondida || desabilitado}
              aria-label={`Alternativa ${LETRAS[i]}: ${alt}${classe === 'certa' ? ' (correta)' : classe === 'errada' ? ' (sua resposta, incorreta)' : ''}`}
            >
              <span className="letra">{LETRAS[i]}</span>
              <span>{alt}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** Converte tecla A–E ou 1–5 no índice da alternativa; -1 se não for. */
export function indiceDaTecla(key: string): number {
  const k = key.toUpperCase();
  const letra = LETRAS.indexOf(k as (typeof LETRAS)[number]);
  if (letra >= 0) return letra;
  const n = Number(k);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n - 1 : -1;
}

/** Ignora atalhos quando o foco está num campo de texto/seleção ou com modificadores. */
export function atalhoPermitido(e: KeyboardEvent): boolean {
  const alvo = e.target as HTMLElement;
  return !(e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'SELECT', 'TEXTAREA'].includes(alvo.tagName) || alvo.isContentEditable);
}
