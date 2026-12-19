import { useEffect, useRef, useState } from 'react';
import { Alternativas, atalhoPermitido, indiceDaTeclaNaQuestao } from '../components/QuestaoInterativa';
import { OrigemSelo } from '../components/OrigemSelo';
import { dataLocalISO, diferencaDias } from '../domain/datas';
import { LETRAS, type Card, type Topico } from '../domain/tipos';
import { revisarCardNoBanco } from '../store/db';
import type { Dados } from '../store/useDados';

interface Resultado {
  card: Card;
  acertou: boolean;
  novoIntervalo: number;
}

type Fase = 'pergunta' | 'verso' | 'respondida';

export function fmtQuando(data: string, hoje: string): string {
  const d = diferencaDias(hoje, data);
  if (d < 0) return `atrasado ${-d} ${d === -1 ? 'dia' : 'dias'}`;
  if (d === 0) return 'hoje';
  if (d === 1) return 'amanhã';
  return `em ${d} dias (${data.split('-').reverse().join('/')})`;
}

/** Sessão de revisão: percorre a fila (instantâneo dos cards vencidos ao começar). */
export function RevisaoSessao({
  dados,
  recarregar,
  fila,
  aoSair,
}: {
  dados: Dados;
  recarregar: () => void;
  fila: Card[];
  aoSair: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [fase, setFase] = useState<Fase>('pergunta');
  const [escolhida, setEscolhida] = useState<number>();
  const [topicoAtualizado, setTopicoAtualizado] = useState<Topico>();
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string>();
  const inicio = useRef(Date.now());

  const card = fila[idx] as Card | undefined;
  const questao = card?.questaoId ? dados.questoes.find((q) => q.id === card.questaoId) : undefined;
  const topico = dados.topicos.find((t) => t.id === (questao?.topicoId ?? card?.topicoId));

  function avancar() {
    setIdx((i) => i + 1);
    setFase('pergunta');
    setEscolhida(undefined);
    setTopicoAtualizado(undefined);
    setErro(undefined);
    inicio.current = Date.now();
  }

  async function registrar(acertou: boolean): Promise<boolean> {
    if (!card || salvando) return false;
    setSalvando(true);
    try {
      const tempo = Math.round((Date.now() - inicio.current) / 1000);
      const r = await revisarCardNoBanco(dados.db, card.id, acertou, tempo);
      setResultados((rs) => [...rs, { card, acertou, novoIntervalo: r.card.intervaloDias }]);
      setTopicoAtualizado(r.topico);
      recarregar();
      return true;
    } catch (e) {
      setErro(`Não foi possível salvar a revisão: ${(e as Error).message}`);
      return false;
    } finally {
      setSalvando(false);
    }
  }

  async function responderQuestao(i: number) {
    if (!questao || fase !== 'pergunta') return;
    setEscolhida(i);
    if (await registrar(i === questao.correta)) setFase('respondida');
    else setEscolhida(undefined);
  }

  async function autoavaliar(acertou: boolean) {
    if (fase !== 'verso') return;
    if (await registrar(acertou)) avancar();
  }

  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (!atalhoPermitido(e) || !card) return;
      const naBotao = (e.target as HTMLElement).tagName === 'BUTTON';
      const k = e.key.toUpperCase();
      if (questao) {
        const i = indiceDaTeclaNaQuestao(questao, e.key);
        if (fase === 'pergunta' && i >= 0) responderQuestao(i);
        else if (fase === 'respondida' && (k === 'N' || (k === 'ENTER' && !naBotao))) {
          e.preventDefault();
          avancar();
        }
      } else {
        if (fase === 'pergunta' && e.key === ' ' && !naBotao) {
          e.preventDefault();
          setFase('verso');
        } else if (fase === 'verso' && (k === '1' || k === '2')) autoavaliar(k === '2');
      }
    }
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  const hoje = dataLocalISO(new Date());

  if (!card) {
    const acertos = resultados.filter((r) => r.acertou).length;
    const futuros = dados.cards.filter((c) => c.proximaRevisao > hoje).map((c) => c.proximaRevisao).sort();
    const proxima = futuros[0];
    const naProxima = futuros.filter((d) => d === proxima).length;
    return (
      <section className="cartao secao" aria-labelledby="t-fim">
        <h2 id="t-fim">Revisão concluída</h2>
        <div className="grade" style={{ marginBottom: '0.75rem' }}>
          <div>
            <div className="rotulo">Revisados</div>
            <div className="numero">{resultados.length}</div>
          </div>
          <div>
            <div className="rotulo">Acertos</div>
            <div className="numero">{acertos}</div>
          </div>
          <div>
            <div className="rotulo">Voltaram para 1 dia</div>
            <div className="numero">{resultados.length - acertos}</div>
          </div>
        </div>
        <p className="suave">
          {proxima
            ? `Próxima revisão ${fmtQuando(proxima, hoje)}: ${naProxima} ${naProxima === 1 ? 'card' : 'cards'}.`
            : 'Nenhuma revisão agendada.'}
        </p>
        <button className="primario" onClick={aoSair} autoFocus>
          Voltar ao caderno
        </button>
      </section>
    );
  }

  const acertou = questao && escolhida !== undefined && escolhida === questao.correta;

  return (
    <section className="cartao secao" aria-labelledby="t-rev">
      <div className="linha pequeno suave" style={{ marginBottom: '0.6rem' }}>
        <strong id="t-rev">
          Revisão · card {idx + 1} de {fila.length}
        </strong>
        {topico && <span>· {topico.nome}</span>}
        <span className="selo">{questao ? 'Questão' : 'Card'}</span>
        {questao && <OrigemSelo questao={questao} />}
        <span className="selo">intervalo atual: {card.intervaloDias} {card.intervaloDias === 1 ? 'dia' : 'dias'}</span>
        <span className="espaco" />
        <button onClick={aoSair}>Encerrar revisão</button>
      </div>
      <div className="barra" style={{ marginBottom: '1rem' }} aria-hidden="true">
        <span style={{ width: `${(idx / fila.length) * 100}%` }} />
      </div>

      {questao ? (
        <>
          <p className="enunciado">{questao.enunciado}</p>
          <Alternativas questao={questao} escolhida={escolhida} desabilitado={salvando} aoEscolher={responderQuestao} />
          {fase === 'respondida' && (
            <div className={`feedback ${acertou ? 'ok' : 'nok'}`} role="status">
              {acertou ? (
                <strong className="ok">Correto! Próxima revisão em {resultados.at(-1)?.novoIntervalo} dias.</strong>
              ) : (
                <strong className="nok">Incorreto. A resposta é {LETRAS[questao.correta]}. O card volta para 1 dia.</strong>
              )}
              {topicoAtualizado && (
                <p className="pequeno suave" style={{ margin: '0.3rem 0 0' }}>
                  Domínio em {topicoAtualizado.nome}: {topicoAtualizado.dominio}%
                </p>
              )}
              <h3 style={{ marginTop: '0.8rem', marginBottom: 0 }}>Resolução</h3>
              <p className="resolucao">{questao.resolucao}</p>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="enunciado resolucao">{card.frente}</p>
          {fase === 'verso' && (
            <div className="feedback" style={{ borderColor: 'var(--borda)' }}>
              <h3 style={{ marginBottom: 0 }}>Resposta</h3>
              <p className="resolucao">{card.verso}</p>
            </div>
          )}
        </>
      )}

      {erro && (
        <p className="aviso-msg erro" role="alert">
          {erro}
        </p>
      )}

      <div className="linha">
        {questao && fase === 'respondida' && (
          <button className="primario" onClick={avancar} autoFocus>
            Próximo card →
          </button>
        )}
        {!questao && fase === 'pergunta' && (
          <button className="primario" onClick={() => setFase('verso')} autoFocus>
            Mostrar resposta
          </button>
        )}
        {!questao && fase === 'verso' && (
          <>
            <button onClick={() => autoavaliar(false)} disabled={salvando}>
              Errei · volta para 1 dia
            </button>
            <button className="primario" onClick={() => autoavaliar(true)} disabled={salvando} autoFocus>
              Acertei
            </button>
          </>
        )}
        <span className="espaco" />
        <span className="atalhos">
          {questao ? (
            <>
              {questao.caderno?.formato === 'ce' ? (
                <>
                  <kbd>C</kbd> certo · <kbd>E</kbd> errado
                </>
              ) : (
                <>
                  <kbd>A</kbd>–<kbd>E</kbd> respondem
                </>
              )}{' '}
              · <kbd>N</kbd> próximo
            </>
          ) : (
            <>
              <kbd>Espaço</kbd> mostra · <kbd>1</kbd> errei · <kbd>2</kbd> acertei
            </>
          )}
        </span>
      </div>
    </section>
  );
}
