import { useEffect, useRef, useState } from 'react';
import {
  duracaoSugeridaMin,
  novaProvaEmAndamento,
  opcoesDaProva,
  questoesDoTrecho,
  resumoPorTopico,
  tempoRestanteProvaSeg,
  totalValido,
  type ProvaAnterior,
  type ProvaCorrigida,
  type ProvaEmAndamento,
  type Situacao,
  type Trecho,
} from '../domain/provas';
import { fmtDuracao } from '../domain/simulado';
import { descartarProvaEmAndamento, entregarProva, lerProvaEmAndamento, salvarProvaEmAndamento } from '../store/db';
import { PROVAS_ANTERIORES } from '../store/sementes';
import type { Dados } from '../store/useDados';

const fmtDataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const provaPorId = (id: string) => PROVAS_ANTERIORES.find((p) => p.id === id);
const pct = (a: number, t: number) => (t ? Math.round((a / t) * 100) : 0);
const ROTULO_TRECHO: Record<Trecho, string> = { completa: 'Prova completa', especificos: 'Só Conhecimentos Específicos' };
const rotuloCE = (l: string) => (l === 'C' ? 'Certo' : l === 'E' ? 'Errado' : l);

type Tela =
  | { tipo: 'carregando' }
  | { tipo: 'lista' }
  | { tipo: 'prova'; prova: ProvaAnterior; a: ProvaEmAndamento }
  | { tipo: 'resultado'; prova: ProvaAnterior; c: ProvaCorrigida };

export function Provas({ dados, recarregar }: { dados: Dados; recarregar: () => void }) {
  const { db } = dados;
  const [tela, setTela] = useState<Tela>({ tipo: 'carregando' });
  const [erro, setErro] = useState<string>();

  useEffect(() => {
    lerProvaEmAndamento(db)
      .then((a) => {
        const prova = a && provaPorId(a.provaId);
        setTela(a && prova ? { tipo: 'prova', prova, a } : { tipo: 'lista' });
      })
      .catch((e) => {
        setErro((e as Error).message);
        setTela({ tipo: 'lista' });
      });
  }, [db]);

  async function iniciar(prova: ProvaAnterior, trecho: Trecho, minutos: number) {
    const a = novaProvaEmAndamento(prova, trecho, minutos);
    try {
      await salvarProvaEmAndamento(db, a);
      setTela({ tipo: 'prova', prova, a });
      window.scrollTo(0, 0);
    } catch (e) {
      setErro(`Não foi possível iniciar: ${(e as Error).message}`);
    }
  }

  if (tela.tipo === 'carregando') return <p className="suave">Carregando…</p>;

  if (tela.tipo === 'prova')
    return (
      <>
        <h1>Prova anterior · cartão-resposta</h1>
        <CartaoResposta
          dados={dados}
          prova={tela.prova}
          inicial={tela.a}
          aoDescartar={() => setTela({ tipo: 'lista' })}
          aoEntregar={(c) => {
            recarregar();
            setTela({ tipo: 'resultado', prova: tela.prova, c });
            window.scrollTo(0, 0);
          }}
        />
      </>
    );

  if (tela.tipo === 'resultado')
    return (
      <>
        <h1>Prova anterior · resultado</h1>
        <Resultado dados={dados} prova={tela.prova} c={tela.c} aoVoltar={() => setTela({ tipo: 'lista' })} />
      </>
    );

  const feitas = [...(dados.config.provasFeitas ?? [])].sort((a, b) => b.entregueEm.localeCompare(a.entregueEm));
  return (
    <>
      <h1>Provas anteriores</h1>
      {erro && (
        <p className="aviso-msg erro" role="alert">
          {erro}
        </p>
      )}
      <section className="cartao secao">
        <p style={{ marginTop: 0 }}>
          Resolva a prova pelo <strong>caderno em PDF</strong> e marque as respostas aqui, no cartão-resposta. O app corrige pelo
          gabarito oficial e lança cada questão no tópico correspondente: o resultado entra no domínio, nas prioridades e no
          plano, e as erradas vão para o caderno de erros.
        </p>
        <p className="suave pequeno" style={{ marginBottom: 0 }}>
          O app guarda só o gabarito e a classificação por tópico, nunca o texto das questões. Tenha o PDF aberto em outra janela
          ou imprima o caderno.
        </p>
      </section>

      {PROVAS_ANTERIORES.map((p) => (
        <CartaoProva key={p.id} prova={p} feitas={feitas.filter((f) => f.provaId === p.id)} aoIniciar={iniciar} aoVer={(c) => setTela({ tipo: 'resultado', prova: p, c })} />
      ))}
    </>
  );
}

function CartaoProva({
  prova,
  feitas,
  aoIniciar,
  aoVer,
}: {
  prova: ProvaAnterior;
  feitas: ProvaCorrigida[];
  aoIniciar: (p: ProvaAnterior, t: Trecho, min: number) => void;
  aoVer: (c: ProvaCorrigida) => void;
}) {
  const [trecho, setTrecho] = useState<Trecho>('especificos');
  const [minutos, setMinutos] = useState(() => duracaoSugeridaMin(prova, 'especificos'));
  const nEsp = questoesDoTrecho(prova, 'especificos').length;
  const minValido = Number.isFinite(minutos) && minutos >= 5 && minutos <= 600;
  const titulo = `${prova.orgao} ${prova.ano}`;
  const idT = `t-prova-${prova.id}`;

  return (
    <section className="cartao secao" aria-labelledby={idT}>
      <div className="linha" style={{ alignItems: 'baseline' }}>
        <h2 id={idT} style={{ margin: 0 }}>
          {titulo}
        </h2>
        <span className={`selo ${prova.banca === 'Cesgranrio' ? 'origem-prova' : 'alerta'}`}>{prova.banca}</span>
        {prova.formato === 'ce' && <span className="selo">certo/errado</span>}
      </div>
      <p className="pequeno" style={{ margin: '0.35rem 0 0.75rem' }}>
        {prova.cargo} · {prova.caderno}
        {prova.banca !== 'Cesgranrio' && <span className="suave"> · outra banca: serve como treino de conteúdo, não de estilo.</span>}
      </p>

      <div className="filtros">
        {prova.questoes.length !== nEsp && (
          <label>
            O que resolver
            <select
              value={trecho}
              onChange={(e) => {
                const t = e.target.value as Trecho;
                setTrecho(t);
                setMinutos(duracaoSugeridaMin(prova, t));
              }}
            >
              <option value="especificos">Só Conhecimentos Específicos ({nEsp} questões)</option>
              <option value="completa">Prova completa ({prova.questoes.length} questões)</option>
            </select>
          </label>
        )}
        <label>
          Tempo (min)
          <input
            type="number"
            min={5}
            max={600}
            step={5}
            value={Number.isFinite(minutos) ? minutos : ''}
            aria-invalid={!minValido}
            onChange={(e) => setMinutos(e.target.valueAsNumber)}
          />
        </label>
        <button className="primario" disabled={!minValido} onClick={() => aoIniciar(prova, trecho, minutos)} style={{ alignSelf: 'end' }}>
          Começar
        </button>
      </div>
      <p className="suave pequeno" style={{ marginBottom: 0 }}>
        {prova.duracaoMin
          ? `Tempo oficial da prova completa: ${fmtDuracao(prova.duracaoMin * 60)}. Para um trecho, o tempo sugerido é proporcional.`
          : 'O caderno não informa o tempo de prova: sugestão de 2 min por item.'}
      </p>
      {!minValido && <p className="erro-campo">Tempo: use entre 5 e 600 minutos.</p>}

      {feitas.length > 0 && (
        <div className="tabela-rolagem" style={{ marginTop: '0.75rem' }}>
          <table>
            <thead>
              <tr>
                <th scope="col">Feita em</th>
                <th scope="col">Trecho</th>
                <th scope="col" className="num">
                  Nota
                </th>
                <th scope="col" className="num">
                  %
                </th>
                <th scope="col" className="num">
                  Tempo
                </th>
                <th scope="col">
                  <span className="visualmente-oculto">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {feitas.map((f) => {
                const p = pct(f.acertos, totalValido(f));
                return (
                  <tr key={f.id}>
                    <td>{fmtDataHora.format(new Date(f.entregueEm))}</td>
                    <td>{ROTULO_TRECHO[f.trecho]}</td>
                    <td className="num">
                      {f.acertos}/{totalValido(f)}
                    </td>
                    <td className={`num ${p < 50 ? 'ruim' : p >= 80 ? 'bom' : ''}`}>{p}%</td>
                    <td className="num">{fmtDuracao(f.tempoUsadoSeg)}</td>
                    <td className="num">
                      <button className="mini" onClick={() => aoVer(f)}>
                        Ver resultado
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function CartaoResposta({
  dados,
  prova,
  inicial,
  aoEntregar,
  aoDescartar,
}: {
  dados: Dados;
  prova: ProvaAnterior;
  inicial: ProvaEmAndamento;
  aoEntregar: (c: ProvaCorrigida) => void;
  aoDescartar: () => void;
}) {
  const { db } = dados;
  const [a, setA] = useState(inicial);
  const [agora, setAgora] = useState(() => new Date());
  const [erro, setErro] = useState<string>();
  const [entregando, setEntregando] = useState(false);
  const aRef = useRef(a);
  aRef.current = a;
  const travado = useRef(false);

  const itens = questoesDoTrecho(prova, a.trecho);
  const opcoes = opcoesDaProva(prova.formato);
  const ce = prova.formato === 'ce';
  const restante = tempoRestanteProvaSeg(a, agora);
  const respondidas = itens.filter((q) => a.respostas[String(q.n)]).length;

  function marcar(n: number, letra: string) {
    const respostas = { ...a.respostas };
    if (respostas[String(n)] === letra) delete respostas[String(n)];
    else respostas[String(n)] = letra;
    const novo = { ...a, respostas };
    setA(novo);
    salvarProvaEmAndamento(db, novo).catch((e) => setErro(`Falha ao salvar o cartão: ${(e as Error).message}`));
  }

  async function entregar(tempoEsgotado: boolean) {
    if (travado.current) return;
    travado.current = true;
    setEntregando(true);
    try {
      aoEntregar(await entregarProva(db, prova, aRef.current, tempoEsgotado));
    } catch (e) {
      setErro(`Não foi possível entregar: ${(e as Error).message}. Tente de novo.`);
      travado.current = false;
      setEntregando(false);
    }
  }

  function confirmarEntrega() {
    const emBranco = itens.length - respondidas;
    const linhas = [`Marcadas: ${respondidas} de ${itens.length}.`];
    if (emBranco > 0) linhas.push(`Em branco: ${emBranco}${ce ? ' (não contam como erro).' : ' (contam como erro).'}`);
    if (window.confirm(`Entregar a prova?\n\n${linhas.join('\n')}\n\nDepois de entregar não dá para mudar as respostas.`)) entregar(false);
  }

  async function descartar() {
    if (!window.confirm('Descartar esta prova?\n\nAs marcações serão perdidas e nada entra no seu histórico.')) return;
    travado.current = true;
    await descartarProvaEmAndamento(db);
    aoDescartar();
  }

  useEffect(() => {
    const id = window.setInterval(() => setAgora(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (restante === 0) entregar(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restante]);

  const classeRelogio = restante <= 60 ? 'relogio critico' : restante <= 300 ? 'relogio alerta' : 'relogio';
  const blocos = [
    { titulo: 'Conhecimentos Básicos', itens: itens.filter((q) => q.n < prova.especificosDe) },
    { titulo: 'Conhecimentos Específicos', itens: itens.filter((q) => q.n >= prova.especificosDe) },
  ].filter((b) => b.itens.length > 0);

  return (
    <>
      <div className="barra-prova cartao">
        <strong>
          {prova.orgao} {prova.ano}
        </strong>
        <span className="suave pequeno">
          {respondidas}/{itens.length} marcadas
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

      <p className="suave pequeno">
        {prova.cargo} · {prova.caderno}. Resolva no PDF e marque aqui. Clicar de novo na letra marcada desmarca. O cartão é salvo a
        cada marcação: pode fechar a aba e voltar depois (o cronômetro continua correndo).
      </p>

      {blocos.map((b) => (
        <section key={b.titulo} className="cartao secao" aria-label={b.titulo}>
          <h2>{b.titulo}</h2>
          <div className="cartao-resposta">
            {b.itens.map((q) => {
              const marcada = a.respostas[String(q.n)];
              return (
                <div key={q.n} className={`linha-resposta ${marcada ? 'marcada' : ''}`} role="group" aria-label={`Questão ${q.n}`}>
                  <span className="num-questao">{q.n}</span>
                  {opcoes.map((l) => (
                    <button
                      key={l}
                      className="bolha"
                      aria-pressed={marcada === l}
                      aria-label={`Questão ${q.n}: ${ce ? rotuloCE(l) : l}`}
                      onClick={() => marcar(q.n, l)}
                      disabled={entregando}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <button className="mini perigo" onClick={descartar} disabled={entregando}>
        Descartar prova
      </button>
    </>
  );
}

const ROTULO_SITUACAO: Record<Situacao, string> = { certa: 'certa', errada: 'errada', branco: 'em branco', anulada: 'anulada' };

function Resultado({ dados, prova, c, aoVoltar }: { dados: Dados; prova: ProvaAnterior; c: ProvaCorrigida; aoVoltar: () => void }) {
  const nomeTopico = (id: string | null) => (id === null ? 'Fora dos tópicos do app' : (dados.topicos.find((t) => t.id === id)?.nome ?? id));
  const ce = prova.formato === 'ce';
  const total = totalValido(c);
  const p = pct(c.acertos, total);
  const esp = c.itens.filter((i) => i.n >= prova.especificosDe && i.situacao !== 'anulada');
  const bas = c.itens.filter((i) => i.n < prova.especificosDe && i.situacao !== 'anulada');
  const acertosDe = (xs: typeof esp) => xs.filter((i) => i.situacao === 'certa').length;

  return (
    <>
      <section className="cartao secao">
        <p style={{ marginTop: 0 }}>
          <strong>
            {prova.orgao} {prova.ano}
          </strong>{' '}
          · {ROTULO_TRECHO[c.trecho]} · entregue em {fmtDataHora.format(new Date(c.entregueEm))}
          {c.tempoEsgotado && <span className="selo alerta" style={{ marginLeft: '0.4rem' }}>tempo esgotado</span>}
        </p>
        <div className="grade">
          <div>
            <div className="rotulo">Acertos</div>
            <div className="numero">
              {c.acertos}/{total} ({p}%)
            </div>
          </div>
          {bas.length > 0 && (
            <div>
              <div className="rotulo">Básicos</div>
              <div className="numero">
                {acertosDe(bas)}/{bas.length}
              </div>
            </div>
          )}
          <div>
            <div className="rotulo">Específicos</div>
            <div className="numero">
              {acertosDe(esp)}/{esp.length}
            </div>
          </div>
          <div>
            <div className="rotulo">Tempo</div>
            <div className="numero">{fmtDuracao(c.tempoUsadoSeg)}</div>
          </div>
        </div>
        <p className="suave pequeno" style={{ marginBottom: 0 }}>
          {c.erros} {c.erros === 1 ? 'errada' : 'erradas'} · {c.brancos} em branco{ce ? ' (não contam como erro no certo/errado)' : ' (contam como erro)'}
          {c.anuladas > 0 && ` · ${c.anuladas} ${c.anuladas === 1 ? 'anulada' : 'anuladas'} pela banca (fora da nota)`}.
          {ce && ` Saldo certo − errado: ${c.acertos - c.erros}.`}
        </p>
        <div className="linha" style={{ marginTop: '0.75rem' }}>
          <button onClick={aoVoltar}>← Provas anteriores</button>
          {c.erros > 0 && <a href="#erros">Revisar as erradas no caderno de erros →</a>}
        </div>
      </section>

      <section className="cartao secao" aria-labelledby="t-por-topico">
        <h2 id="t-por-topico">Por tópico</h2>
        <p className="suave pequeno">Do pior para o melhor aproveitamento. As questões classificadas num tópico do app já entraram no domínio dele.</p>
        <div className="tabela-rolagem">
          <table>
            <thead>
              <tr>
                <th scope="col">Tópico</th>
                <th scope="col" className="num">
                  Acertos
                </th>
                <th scope="col" className="num">
                  %
                </th>
                <th scope="col">
                  <span className="visualmente-oculto">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {resumoPorTopico(c).map((r) => {
                const pr = pct(r.acertos, r.total);
                return (
                  <tr key={r.topicoId ?? 'fora'}>
                    <td>{nomeTopico(r.topicoId)}</td>
                    <td className="num">
                      {r.acertos}/{r.total}
                    </td>
                    <td className={`num ${pr < 50 ? 'ruim' : pr >= 80 ? 'bom' : ''}`}>{pr}%</td>
                    <td className="num">
                      {r.topicoId && (
                        <a className="pequeno" href={`#questoes?topico=${encodeURIComponent(r.topicoId)}`}>
                          Treinar →
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="cartao secao" aria-labelledby="t-gabarito">
        <h2 id="t-gabarito">Gabarito</h2>
        <p className="suave pequeno">Sua resposta → gabarito oficial. Confira as erradas no PDF.</p>
        <div className="gabarito-grade">
          {c.itens.map((i) => (
            <div key={i.n} className={`item-gabarito ${i.situacao}`} title={`Questão ${i.n}: ${ROTULO_SITUACAO[i.situacao]}`}>
              <span className="num-questao">{i.n}</span>
              <span>
                {i.resposta ?? '–'}
                {i.situacao !== 'certa' && <> → {i.gabarito === 'X' ? 'anulada' : i.gabarito}</>}
              </span>
              <span className="visualmente-oculto">{ROTULO_SITUACAO[i.situacao]}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
