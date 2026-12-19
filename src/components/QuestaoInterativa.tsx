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
  // questão de prova anterior: o texto está no PDF, aqui só as letras (ou Certo/Errado)
  const ce = questao.caderno?.formato === 'ce';
  const alternativas = ce ? questao.alternativas.slice(0, 2) : questao.alternativas;
  return (
    <ol className={`alternativas ${questao.caderno ? 'so-letras' : ''}`} aria-label="Alternativas">
      {alternativas.map((alt, i) => {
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
              <span className="letra">{ce ? alt[0] : LETRAS[i]}</span>
              {!questao.caderno && <span>{alt}</span>}
              {ce && <span>{alt}</span>}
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

/** Tecla → alternativa da questão; em item certo/errado de prova, C = Certo e E = Errado (ou 1/2). */
export function indiceDaTeclaNaQuestao(questao: Questao, key: string): number {
  if (questao.caderno?.formato !== 'ce') return indiceDaTecla(key);
  const k = key.toUpperCase();
  return k === 'C' || k === '1' ? 0 : k === 'E' || k === '2' ? 1 : -1;
}

/** Ignora atalhos quando o foco está num campo de texto/seleção ou com modificadores. */
export function atalhoPermitido(e: KeyboardEvent): boolean {
  const alvo = e.target as HTMLElement;
  return !(e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'SELECT', 'TEXTAREA'].includes(alvo.tagName) || alvo.isContentEditable);
}
