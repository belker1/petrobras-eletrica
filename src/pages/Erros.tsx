import { useMemo, useState } from 'react';
import { FormCard } from '../components/FormCard';
import { OrigemSelo } from '../components/OrigemSelo';
import { dataLocalISO } from '../domain/datas';
import { cardsParaHoje, novoCardManual, situacaoCard } from '../domain/revisao';
import type { Card } from '../domain/tipos';
import { excluirCard, salvarCard } from '../store/db';
import type { Dados } from '../store/useDados';
import { fmtQuando, RevisaoSessao } from './Revisao';

type FiltroSituacao = '' | 'pendentes' | 'futuros';

export function Erros({ dados, recarregar }: { dados: Dados; recarregar: () => void }) {
  const hoje = dataLocalISO(new Date());
  const [fila, setFila] = useState<Card[] | null>(null);
  const [criando, setCriando] = useState(false);
  const [editandoId, setEditandoId] = useState<string>();
  const [filtroTopico, setFiltroTopico] = useState('');
  const [filtroSituacao, setFiltroSituacao] = useState<FiltroSituacao>('');
  const [aviso, setAviso] = useState<string>();

  const { cards, topicos, questoes, db } = dados;
  const pendentes = cardsParaHoje(cards, hoje);
  const atrasados = pendentes.filter((c) => situacaoCard(c, hoje) === 'atrasado').length;
  const nomeTopico = useMemo(() => new Map(topicos.map((t) => [t.id, t.nome])), [topicos]);
  const questaoDoCard = (c: Card) => (c.questaoId ? questoes.find((q) => q.id === c.questaoId) : undefined);
  const topicoDoCard = (c: Card) => c.topicoId ?? questoes.find((q) => q.id === c.questaoId)?.topicoId;

  const lista = cards
    .filter((c) => {
      if (filtroTopico === '-') return !topicoDoCard(c);
      if (filtroTopico && topicoDoCard(c) !== filtroTopico) return false;
      if (filtroSituacao === 'pendentes' && c.proximaRevisao > hoje) return false;
      if (filtroSituacao === 'futuros' && c.proximaRevisao <= hoje) return false;
      return true;
    })
    .sort((a, b) => a.proximaRevisao.localeCompare(b.proximaRevisao) || a.frente.localeCompare(b.frente, 'pt-BR'));

  const topicosComCards = topicos.filter((t) => cards.some((c) => topicoDoCard(c) === t.id));

  async function excluir(c: Card) {
    const trecho = c.frente.length > 90 ? `${c.frente.slice(0, 90)}…` : c.frente;
    const extra = c.questaoId
      ? 'A questão e o histórico de respostas continuam no banco. Se você errar a questão de novo, um novo card é criado.'
      : 'Essa ação não pode ser desfeita.';
    if (!window.confirm(`Excluir este card?\n\n"${trecho}"\n\n${extra}`)) return;
    await excluirCard(db, c.id);
    setAviso('Card excluído.');
    recarregar();
  }

  if (fila) {
    return (
      <>
        <h1>Erros & Flashcards</h1>
        <RevisaoSessao dados={dados} recarregar={recarregar} fila={fila} aoSair={() => setFila(null)} />
      </>
    );
  }

  return (
    <>
      <h1>Erros & Flashcards</h1>

      <section className="cartao secao" aria-labelledby="t-hoje">
        <h2 id="t-hoje">Revisão do dia</h2>
        {pendentes.length > 0 ? (
          <>
            <p>
              <strong>
                {pendentes.length} {pendentes.length === 1 ? 'card para revisar' : 'cards para revisar'}
              </strong>
              {atrasados > 0 && <span className="suave"> (incluindo {atrasados} {atrasados === 1 ? 'atrasado' : 'atrasados'})</span>}
            </p>
            <button className="primario" onClick={() => setFila(pendentes)}>
              Começar revisão
            </button>
          </>
        ) : (
          <p className="suave">
            {cards.length === 0
              ? 'Nada para revisar. Cada questão errada no treino vira um card aqui, e você também pode criar cards à mão.'
              : `Tudo em dia! Próxima revisão ${fmtQuando(cards.map((c) => c.proximaRevisao).sort()[0], hoje)}.`}
          </p>
        )}
        <p className="suave pequeno" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
          Intervalos: 1 → 3 → 7 → 21 → 45 dias. Errou, volta para 1 dia. Respostas a cards de questão contam para o domínio do tópico.
        </p>
      </section>

      <section className="cartao secao" aria-labelledby="t-caderno">
        <div className="linha" style={{ marginBottom: '0.75rem' }}>
          <h2 id="t-caderno" style={{ margin: 0 }}>
            Caderno <span className="suave pequeno">({cards.length})</span>
          </h2>
          <span className="espaco" />
          {!criando && (
            <button
              onClick={() => {
                setCriando(true);
                setEditandoId(undefined);
                setAviso(undefined);
              }}
            >
              + Novo card
            </button>
          )}
        </div>

        {criando && (
          <FormCard
            titulo="Novo card"
            inicial={{ frente: '', verso: '', topicoId: filtroTopico && filtroTopico !== '-' ? filtroTopico : '' }}
            topicos={topicos}
            aoCancelar={() => setCriando(false)}
            aoSalvar={async (d) => {
              const c = novoCardManual(d, hoje);
              await salvarCard(db, c);
              setCriando(false);
              setAviso(`Card criado. Primeira revisão ${fmtQuando(c.proximaRevisao, hoje)}.`);
              recarregar();
            }}
          />
        )}

        {aviso && (
          <p className="pequeno suave" role="status">
            {aviso}
          </p>
        )}

        {cards.length > 0 && (
          <div className="filtros" style={{ marginBottom: '0.75rem' }}>
            <label>
              Tópico
              <select value={filtroTopico} onChange={(e) => setFiltroTopico(e.target.value)}>
                <option value="">Todos</option>
                {topicosComCards.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nome}
                  </option>
                ))}
                <option value="-">Sem tópico</option>
              </select>
            </label>
            <label>
              Situação
              <select value={filtroSituacao} onChange={(e) => setFiltroSituacao(e.target.value as FiltroSituacao)}>
                <option value="">Todos</option>
                <option value="pendentes">Para revisar hoje</option>
                <option value="futuros">Agendados</option>
              </select>
            </label>
          </div>
        )}

        {cards.length > 0 && lista.length === 0 && <p className="vazio">Nenhum card com esses filtros.</p>}

        <ul className="lista-cards">
          {lista.map((c) => {
            const sit = situacaoCard(c, hoje);
            const tId = topicoDoCard(c);
            if (editandoId === c.id) {
              return (
                <li key={c.id}>
                  <FormCard
                    titulo="Editar card"
                    inicial={{ frente: c.frente, verso: c.verso, topicoId: c.topicoId ?? '' }}
                    topicos={topicos}
                    aoCancelar={() => setEditandoId(undefined)}
                    aoSalvar={async (d) => {
                      await salvarCard(db, { ...c, frente: d.frente.trim(), verso: d.verso.trim(), topicoId: d.topicoId || undefined });
                      setEditandoId(undefined);
                      setAviso('Card atualizado.');
                      recarregar();
                    }}
                  />
                </li>
              );
            }
            return (
              <li key={c.id}>
                <div className="linha pequeno suave">
                  <span className={sit === 'futuro' ? 'selo' : 'selo alerta'}>
                    {sit === 'futuro' ? `Revisão ${fmtQuando(c.proximaRevisao, hoje)}` : sit === 'hoje' ? 'Revisar hoje' : `Revisar (${fmtQuando(c.proximaRevisao, hoje)})`}
                  </span>
                  <span className="selo">{c.questaoId ? 'Questão' : 'Card'}</span>
                  {questaoDoCard(c) && <OrigemSelo questao={questaoDoCard(c)!} />}
                  {tId && <span>{nomeTopico.get(tId) ?? tId}</span>}
                  <span>
                    · intervalo {c.intervaloDias} {c.intervaloDias === 1 ? 'dia' : 'dias'} · {c.revisoes ?? 0}{' '}
                    {(c.revisoes ?? 0) === 1 ? 'revisão' : 'revisões'}
                  </span>
                  <span className="espaco" />
                  {!c.questaoId && (
                    <button
                      className="mini"
                      onClick={() => {
                        setEditandoId(c.id);
                        setCriando(false);
                        setAviso(undefined);
                      }}
                    >
                      Editar
                    </button>
                  )}
                  <button className="mini perigo" onClick={() => excluir(c)}>
                    Excluir
                  </button>
                </div>
                <p className="frente-card">{c.frente}</p>
                <details>
                  <summary className="pequeno">Ver resposta</summary>
                  <p className="resolucao pequeno">{c.verso}</p>
                </details>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
