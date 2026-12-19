import { useEffect, useRef, useState } from 'react';
import { atalhoPermitido, indiceDaTecla } from '../../components/QuestaoInterativa';
import { OrigemSelo } from '../../components/OrigemSelo';
import { fmtDuracao, tempoRestanteSeg, type SimuladoConcluido, type SimuladoEmAndamento } from '../../domain/simulado';
import { LETRAS } from '../../domain/tipos';
import { descartarSimuladoEmAndamento, entregarSimulado, salvarSimuladoEmAndamento } from '../../store/db';
import type { Dados } from '../../store/useDados';

const SALVAR_TEMPO_A_CADA_SEG = 15;

export function ProvaSimulado({
  dados,
  inicial,
  aoEntregar,
  aoDescartar,
}: {
  dados: Dados;
  inicial: SimuladoEmAndamento;
  aoEntregar: (r: SimuladoConcluido) => void;
  aoDescartar: () => void;
}) {
  const { db } = dados;
  const [s, setS] = useState(inicial);
  const [agora, setAgora] = useState(() => new Date());
  const [erro, setErro] = useState<string>();
  const [entregando, setEntregando] = useState(false);
  const marco = useRef(Date.now()); // início da contagem de tempo na questão atual
  const sRef = useRef(s);
  sRef.current = s;
  const travado = useRef(false);

  const questao = dados.questoes.find((q) => q.id === s.questaoIds[s.atual]);
  const restante = tempoRestanteSeg(s, agora);
  const total = s.questaoIds.length;
  const respondidas = s.respostas.filter((r) => r !== null).length;

  /** Soma ao tempo da questão atual o tempo desde o último marco. */
  function comTempo(x: SimuladoEmAndamento): SimuladoEmAndamento {
    const agoraMs = Date.now();
    const t = [...x.tempoPorQuestao];
    t[x.atual] += (agoraMs - marco.current) / 1000;
    marco.current = agoraMs;
    return { ...x, tempoPorQuestao: t };
  }

  function aplicar(novo: SimuladoEmAndamento) {
    setS(novo);
    salvarSimuladoEmAndamento(db, novo).catch((e) => setErro(`Falha ao salvar o andamento: ${(e as Error).message}`));
  }

  function irPara(i: number) {
    if (i < 0 || i >= total || i === s.atual) return;
    aplicar({ ...comTempo(s), atual: i });
  }

  function escolher(alt: number | null) {
    const respostas = [...s.respostas];
    respostas[s.atual] = alt;
    aplicar({ ...s, respostas });
  }

  function alternarMarcada() {
    const marcadas = [...s.marcadas];
    marcadas[s.atual] = !marcadas[s.atual];
    aplicar({ ...s, marcadas });
  }

  async function entregar(tempoEsgotado: boolean) {
    if (travado.current) return;
    travado.current = true;
    setEntregando(true);
    try {
      const final = comTempo(sRef.current);
      aoEntregar(await entregarSimulado(db, final, tempoEsgotado));
    } catch (e) {
      setErro(`Não foi possível entregar: ${(e as Error).message}. Tente de novo.`);
      travado.current = false;
      setEntregando(false);
    }
  }

  function confirmarEntrega() {
    const emBranco = total - respondidas;
    const marcadas = s.marcadas.filter(Boolean).length;
    const linhas = [`Respondidas: ${respondidas} de ${total}.`];
    if (emBranco > 0) linhas.push(`Em branco: ${emBranco} (contam como erro).`);
    if (marcadas > 0) linhas.push(`Marcadas para revisar: ${marcadas}.`);
    if (window.confirm(`Entregar o simulado?\n\n${linhas.join('\n')}\n\nDepois de entregar não dá para mudar as respostas.`)) entregar(false);
  }

  async function descartar() {
    if (!window.confirm('Descartar este simulado?\n\nNenhuma resposta será gravada e o simulado não poderá ser recuperado.')) return;
    travado.current = true;
    await descartarSimuladoEmAndamento(db);
    aoDescartar();
  }

  // Relógio: atualiza a cada segundo e salva o tempo por questão periodicamente.
  useEffect(() => {
    let ticks = 0;
    const id = window.setInterval(() => {
      setAgora(new Date());
      if (++ticks % SALVAR_TEMPO_A_CADA_SEG === 0 && !travado.current) {
        const novo = comTempo(sRef.current);
        sRef.current = novo;
        setS(novo);
        salvarSimuladoEmAndamento(db, novo).catch(() => undefined);
      }
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);

  // Ao esconder/fechar a aba, salva o tempo acumulado na questão atual (senão perderia até 15 s).
  useEffect(() => {
    function salvarAgora() {
      if (travado.current) return;
      const novo = comTempo(sRef.current);
      sRef.current = novo;
      setS(novo);
      salvarSimuladoEmAndamento(db, novo).catch(() => undefined);
    }
    const aoMudarVisibilidade = () => document.visibilityState === 'hidden' && salvarAgora();
    document.addEventListener('visibilitychange', aoMudarVisibilidade);
    window.addEventListener('pagehide', salvarAgora);
    return () => {
      document.removeEventListener('visibilitychange', aoMudarVisibilidade);
      window.removeEventListener('pagehide', salvarAgora);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);

  // Tempo esgotado: entrega automática.
  useEffect(() => {
    if (restante === 0) entregar(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restante]);

  // Atalhos: A–E marcam, ←/→ navegam, M marca para revisar.
  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (!atalhoPermitido(e) || entregando) return;
      const i = indiceDaTecla(e.key);
      if (i >= 0) escolher(i);
      else if (e.key === 'ArrowRight') irPara(s.atual + 1);
      else if (e.key === 'ArrowLeft') irPara(s.atual - 1);
      else if (e.key.toUpperCase() === 'M') alternarMarcada();
    }
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  const classeRelogio = restante <= 60 ? 'relogio critico' : restante <= 300 ? 'relogio alerta' : 'relogio';
  const escolhida = s.respostas[s.atual];

  return (
    <>
      <div className="barra-prova cartao">
        <strong>
          Questão {s.atual + 1} de {total}
        </strong>
        <span className="suave pequeno">
          {respondidas}/{total} respondidas
        </span>
        <span className="espaco" />
        <span className={classeRelogio} role="timer" aria-label={`Tempo restante ${fmtDuracao(restante)}`}>
          ⏱ {fmtDuracao(restante)}
        </span>
        <button className="primario" onClick={confirmarEntrega} disabled={entregando}>
          {entregando ? 'Entregando…' : 'Entregar'}
        </button>
      </div>

      {erro && (
        <p className="aviso-msg erro" role="alert">
          {erro}
        </p>
      )}

      <section className="cartao secao" aria-label={`Questão ${s.atual + 1}`}>
        {questao ? (
          <>
            <div className="linha pequeno" style={{ marginBottom: '0.5rem' }}>
              <OrigemSelo questao={questao} />
            </div>
            <p className="enunciado">{questao.enunciado}</p>
            <ol className="alternativas" aria-label="Alternativas">
              {questao.alternativas.map((alt, i) => (
                <li key={i}>
                  <button
                    className={`alternativa ${escolhida === i ? 'selecionada' : ''}`}
                    aria-pressed={escolhida === i}
                    onClick={() => escolher(escolhida === i ? null : i)}
                    disabled={entregando}
                  >
                    <span className="letra">{LETRAS[i]}</span>
                    <span>{alt}</span>
                  </button>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="aviso-msg">Esta questão não existe mais no banco e será ignorada na correção.</p>
        )}

        <div className="linha">
          <button onClick={() => irPara(s.atual - 1)} disabled={s.atual === 0}>
            ← Anterior
          </button>
          <button onClick={alternarMarcada} aria-pressed={s.marcadas[s.atual]}>
            {s.marcadas[s.atual] ? '★ Marcada para revisar' : '☆ Marcar para revisar'}
          </button>
          {escolhida !== null && <button onClick={() => escolher(null)}>Deixar em branco</button>}
          <span className="espaco" />
          <button className={s.atual < total - 1 ? 'primario' : ''} onClick={() => irPara(s.atual + 1)} disabled={s.atual === total - 1}>
            Próxima →
          </button>
        </div>
        <p className="atalhos" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
          Atalhos: <kbd>A</kbd>–<kbd>E</kbd> marcam · <kbd>←</kbd> <kbd>→</kbd> navegam · <kbd>M</kbd> marca para revisar.
          Clicar na alternativa escolhida desmarca.
        </p>
      </section>

      <section className="cartao secao" aria-labelledby="t-mapa">
        <h3 id="t-mapa">Mapa da prova</h3>
        <div className="mapa-questoes">
          {s.questaoIds.map((id, i) => {
            const classes = [s.respostas[i] !== null ? 'respondida' : '', s.marcadas[i] ? 'marcada' : '', i === s.atual ? 'atual' : '']
              .filter(Boolean)
              .join(' ');
            const estado = `${s.respostas[i] !== null ? `respondida (${LETRAS[s.respostas[i]!]})` : 'em branco'}${s.marcadas[i] ? ', marcada' : ''}`;
            return (
              <button key={id} className={classes} onClick={() => irPara(i)} aria-label={`Questão ${i + 1}: ${estado}`} aria-current={i === s.atual}>
                {i + 1}
                {s.marcadas[i] && <span aria-hidden="true">★</span>}
              </button>
            );
          })}
        </div>
        <p className="suave pequeno" style={{ marginTop: '0.6rem', marginBottom: 0 }}>
          Verde = respondida · ★ = marcada para revisar · borda = questão atual
        </p>
      </section>

      <button className="mini perigo" onClick={descartar} disabled={entregando}>
        Descartar simulado
      </button>
    </>
  );
}
