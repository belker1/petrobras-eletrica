import { useEffect, useMemo, useState } from 'react';
import { BarraDominio, Peso } from '../components/BarraDominio';
import {
  blocosPorCiclo,
  gerarCiclo,
  HORAS_SEMANA_PADRAO,
  MINUTOS_BLOCO,
  pendentesOrdenados,
  progressoCiclo,
  type Bloco,
  type BlocoEmAndamento,
} from '../domain/plano';
import { estaParado } from '../domain/prioridade';
import { fmtDuracao } from '../domain/simulado';
import { AREAS } from '../domain/tipos';
import {
  cancelarBlocoEmAndamento,
  iniciarBloco,
  lerBlocoEmAndamento,
  resolverBlocoNoBanco,
  salvarCiclo,
  salvarHorasSemana,
} from '../store/db';
import type { Dados } from '../store/useDados';
import { linkFormulario } from '../formulario/formulario';

const fmtDataHora = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const DURACAO_BLOCO_SEG = MINUTOS_BLOCO * 60;

function fmtHoras(blocos: number): string {
  const min = blocos * MINUTOS_BLOCO;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function Plano({ dados, recarregar }: { dados: Dados; recarregar: () => void }) {
  const { db, topicos, config } = dados;
  const ciclo = config.ciclo;
  const [horasTexto, setHorasTexto] = useState(String(config.horasSemana ?? HORAS_SEMANA_PADRAO));
  const [emAndamento, setEmAndamento] = useState<BlocoEmAndamento | null>(null);
  const [agora, setAgora] = useState(() => new Date());
  const [erro, setErro] = useState<string>();
  const [aviso, setAviso] = useState<string>();
  const [ocupado, setOcupado] = useState(false);

  const horas = Number(horasTexto.replace(',', '.'));
  const horasValidas = Number.isFinite(horas) && horas >= 0.5 && horas <= 100;
  const topicoPorId = useMemo(() => new Map(topicos.map((t) => [t.id, t])), [topicos]);

  useEffect(() => {
    lerBlocoEmAndamento(db).then((b) => setEmAndamento(b ?? null), () => undefined);
  }, [db]);

  // Relógio do bloco
  useEffect(() => {
    if (!emAndamento) return;
    setAgora(new Date());
    const id = window.setInterval(() => setAgora(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [emAndamento]);

  const pendentes = ciclo ? pendentesOrdenados(ciclo, topicos, agora) : [];
  const blocoAtivo = emAndamento && ciclo?.blocos.find((b) => b.id === emAndamento.blocoId && !b.concluidoEm && !b.pulado);
  const restante = emAndamento
    ? DURACAO_BLOCO_SEG - Math.floor((agora.getTime() - new Date(emAndamento.iniciadoEm).getTime()) / 1000)
    : DURACAO_BLOCO_SEG;

  // Mostra o cronômetro no título da aba
  useEffect(() => {
    if (!blocoAtivo) return;
    document.title = restante > 0 ? `⏱ ${fmtDuracao(restante)} · Plano` : '✅ Bloco encerrado · Plano';
    return () => {
      document.title = 'Plano · Petrobras Elétrica';
    };
  }, [blocoAtivo, restante]);

  async function executar(acao: () => Promise<void>) {
    setErro(undefined);
    setAviso(undefined);
    setOcupado(true);
    try {
      await acao();
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  async function salvarHoras() {
    if (!horasValidas || horas === config.horasSemana) return;
    await salvarHorasSemana(db, horas);
    recarregar();
  }

  function montarCiclo() {
    if (!horasValidas) return setErro('Informe as horas por semana (entre 0,5 e 100).');
    const resolvidos = ciclo ? progressoCiclo(ciclo) : undefined;
    if (resolvidos && resolvidos.pendentes > 0) {
      const ok = window.confirm(
        `Montar um novo ciclo?\n\nO ciclo atual ainda tem ${resolvidos.pendentes} ${resolvidos.pendentes === 1 ? 'bloco pendente, que será descartado' : 'blocos pendentes, que serão descartados'}. ` +
          'Os blocos já concluídos continuam contando como estudo.',
      );
      if (!ok) return;
    }
    executar(async () => {
      await salvarHorasSemana(db, horas);
      await salvarCiclo(db, gerarCiclo(topicos, horas, new Date()));
      setEmAndamento(null);
      setAviso('Novo ciclo montado com as prioridades de agora.');
      recarregar();
    });
  }

  function comecar(b: Bloco) {
    executar(async () => setEmAndamento(await iniciarBloco(db, b.id)));
  }

  function resolver(b: Bloco, como: 'concluido' | 'pulado') {
    executar(async () => {
      await resolverBlocoNoBanco(db, b.id, como);
      if (emAndamento?.blocoId === b.id) setEmAndamento(null);
      const nome = topicoPorId.get(b.topicoId)?.nome ?? b.topicoId;
      setAviso(como === 'concluido' ? `Bloco de ${nome} concluído.` : `Bloco de ${nome} pulado.`);
      recarregar();
    });
  }

  function cancelar() {
    executar(async () => {
      await cancelarBlocoEmAndamento(db);
      setEmAndamento(null);
    });
  }

  const prog = ciclo ? progressoCiclo(ciclo) : undefined;
  const proximo = blocoAtivo ?? pendentes[0];
  const topicoProximo = proximo ? topicoPorId.get(proximo.topicoId) : undefined;

  return (
    <>
      <h1>Plano de estudos</h1>

      <section className="cartao secao" aria-labelledby="t-config">
        <h2 id="t-config">Ciclo de estudos</h2>
        <p className="suave pequeno">
          Em vez de um calendário fixo, você segue uma fila de blocos de {MINUTOS_BLOCO} min. Os blocos são divididos entre os tópicos pela
          prioridade (peso × falta de domínio), intercalando os assuntos. Estude quando puder: o próximo bloco é sempre o de cima.
        </p>
        <div className="linha">
          <label className="pequeno suave">
            Horas de estudo por semana{' '}
            <input
              type="text"
              inputMode="decimal"
              style={{ width: '5rem' }}
              value={horasTexto}
              aria-invalid={!horasValidas}
              aria-describedby="horas-ajuda"
              onChange={(e) => setHorasTexto(e.target.value)}
              onBlur={salvarHoras}
            />
          </label>
          <span id="horas-ajuda" className={horasValidas ? 'suave pequeno' : 'erro-campo'}>
            {horasValidas ? `= ${blocosPorCiclo(horas)} blocos por ciclo` : 'Use um valor entre 0,5 e 100.'}
          </span>
          <span className="espaco" />
          <button className={ciclo ? '' : 'primario'} onClick={montarCiclo} disabled={ocupado || !horasValidas}>
            {ciclo ? 'Montar novo ciclo' : 'Montar meu ciclo'}
          </button>
        </div>
        {ciclo && horasValidas && horas !== ciclo.horasSemana && (
          <p className="suave pequeno" style={{ marginTop: '0.5rem', marginBottom: 0 }}>
            O ciclo atual foi montado com {ciclo.horasSemana.toLocaleString('pt-BR')} h. A nova carga vale para o próximo ciclo.
          </p>
        )}
      </section>

      {erro && (
        <p className="aviso-msg erro" role="alert">
          {erro}
        </p>
      )}
      {aviso && (
        <p className="aviso-msg" role="status">
          {aviso}
        </p>
      )}

      {!ciclo && (
        <section className="cartao vazio">
          <p>Você ainda não tem um ciclo. Ajuste as horas por semana e clique em “Montar meu ciclo”.</p>
        </section>
      )}

      {ciclo && prog && (
        <>
          <section className="cartao secao" aria-labelledby="t-prog">
            <div className="linha" style={{ marginBottom: '0.5rem' }}>
              <h2 id="t-prog" style={{ margin: 0 }}>
                Progresso
              </h2>
              <span className="espaco" />
              <span className="suave pequeno">
                {prog.feitos} de {prog.total} blocos · {fmtHoras(prog.feitos)} de {fmtHoras(prog.total)}
                {prog.pulados > 0 && ` · ${prog.pulados} ${prog.pulados === 1 ? 'pulado' : 'pulados'}`}
              </span>
            </div>
            <BarraDominio valor={(prog.feitos / prog.total) * 100} rotulo="Progresso do ciclo" />
          </section>

          {proximo && topicoProximo ? (
            <section className={`cartao secao ${blocoAtivo ? 'bloco-ativo' : ''}`} aria-labelledby="t-prox">
              <div className="rotulo" id="t-prox">
                {blocoAtivo ? 'Bloco em andamento' : 'Próximo bloco'}
              </div>
              <h2 style={{ marginBottom: '0.25rem' }}>{topicoProximo.nome}</h2>
              <div className="linha pequeno suave" style={{ marginBottom: '0.75rem' }}>
                <span>{AREAS[topicoProximo.area]}</span>
                <Peso peso={topicoProximo.peso} />
                <span>domínio {topicoProximo.dominio}%</span>
                {estaParado(topicoProximo, agora) && (
                  <span className="selo alerta">{topicoProximo.ultimoEstudo ? 'parado há +7 dias' : 'nunca estudado'}</span>
                )}
              </div>

              {blocoAtivo ? (
                <>
                  <div className={`relogio-bloco ${restante <= 0 ? 'fim' : ''}`} role="timer" aria-live="off">
                    {restante > 0 ? fmtDuracao(restante) : 'Tempo do bloco encerrado'}
                  </div>
                  <BarraDominio valor={Math.min(100, ((DURACAO_BLOCO_SEG - restante) / DURACAO_BLOCO_SEG) * 100)} rotulo="Tempo do bloco" />
                  <p className="suave pequeno" style={{ marginTop: '0.5rem' }}>
                    {restante > 0
                      ? 'Foco total. Ao terminar, clique em Concluir. O cronômetro continua mesmo se você fechar a aba.'
                      : 'Faça uma pausa de 10 min e conclua o bloco.'}
                  </p>
                  <div className="linha">
                    <button className="primario" onClick={() => resolver(blocoAtivo, 'concluido')} disabled={ocupado}>
                      Concluir bloco
                    </button>
                    <button onClick={cancelar} disabled={ocupado}>
                      Parar cronômetro
                    </button>
                    <span className="espaco" />
                    {linkFormulario(proximo.topicoId) && <a href={linkFormulario(proximo.topicoId)}>Formulário →</a>}
                    <a href={`#questoes?topico=${encodeURIComponent(proximo.topicoId)}`}>Treinar questões →</a>
                  </div>
                </>
              ) : (
                <div className="linha">
                  <button className="primario" onClick={() => comecar(proximo)} disabled={ocupado}>
                    Começar bloco ({MINUTOS_BLOCO} min)
                  </button>
                  <button onClick={() => resolver(proximo, 'concluido')} disabled={ocupado} title="Já estudou este bloco? Marque como feito.">
                    Concluir sem cronômetro
                  </button>
                  <button onClick={() => resolver(proximo, 'pulado')} disabled={ocupado}>
                    Pular
                  </button>
                  <span className="espaco" />
                  {linkFormulario(proximo.topicoId) && <a href={linkFormulario(proximo.topicoId)}>Formulário →</a>}
                  <a href={`#questoes?topico=${encodeURIComponent(proximo.topicoId)}`}>Treinar questões →</a>
                </div>
              )}
            </section>
          ) : (
            <section className="cartao secao">
              <h2>🎉 Ciclo concluído!</h2>
              <p>
                {prog.feitos} {prog.feitos === 1 ? 'bloco feito' : 'blocos feitos'} ({fmtHoras(prog.feitos)} de estudo). Monte o próximo ciclo: ele
                vai usar as prioridades de agora.
              </p>
              <button className="primario" onClick={montarCiclo} disabled={ocupado || !horasValidas}>
                Montar novo ciclo
              </button>
            </section>
          )}

          <div className="grade-2">
            {pendentes.length > (blocoAtivo ? 0 : 1) && (
              <section className="cartao secao" aria-labelledby="t-fila">
                <h2 id="t-fila">Fila</h2>
                <p className="suave pequeno">Reordenada pela prioridade atual cada vez que você abre a aba.</p>
                <ol className="fila">
                  {pendentes
                    .filter((b) => b.id !== proximo?.id)
                    .map((b) => {
                      const t = topicoPorId.get(b.topicoId);
                      return (
                        <li key={b.id}>
                          <span>{t?.nome ?? b.topicoId}</span>
                          <span className="suave pequeno">{t ? AREAS[t.area] : ''}</span>
                        </li>
                      );
                    })}
                </ol>
              </section>
            )}

            <section className="cartao secao" aria-labelledby="t-dist">
              <h2 id="t-dist">Distribuição do ciclo</h2>
              <div className="tabela-rolagem">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Tópico</th>
                      <th scope="col" className="num">
                        Blocos
                      </th>
                      <th scope="col" className="num">
                        Domínio
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...new Set(ciclo.blocos.map((b) => b.topicoId))].map((id) => {
                      const bs = ciclo.blocos.filter((b) => b.topicoId === id);
                      const t = topicoPorId.get(id);
                      return (
                        <tr key={id}>
                          <td>{t?.nome ?? id}</td>
                          <td className="num">
                            {bs.filter((b) => b.concluidoEm).length}/{bs.length}
                          </td>
                          <td className="num">{t ? `${t.dominio}%` : '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {prog.feitos + prog.pulados > 0 && (
            <section className="cartao secao" aria-labelledby="t-feitos">
              <h2 id="t-feitos">Feitos neste ciclo</h2>
              <ul className="fila">
                {ciclo.blocos
                  .filter((b) => b.concluidoEm || b.pulado)
                  .sort((a, b) => (b.concluidoEm ?? '').localeCompare(a.concluidoEm ?? ''))
                  .map((b) => (
                    <li key={b.id}>
                      <span>
                        {b.concluidoEm ? '✓' : '↷'} {topicoPorId.get(b.topicoId)?.nome ?? b.topicoId}
                      </span>
                      <span className="suave pequeno">{b.concluidoEm ? fmtDataHora.format(new Date(b.concluidoEm)) : 'pulado'}</span>
                    </li>
                  ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
