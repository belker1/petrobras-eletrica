import { Alternativas } from '../../components/QuestaoInterativa';
import { OrigemSelo } from '../../components/OrigemSelo';
import { fmtDuracao, relatorioPorTopico, type SimuladoConcluido } from '../../domain/simulado';
import { LETRAS } from '../../domain/tipos';
import type { Dados } from '../../store/useDados';

const fmtDataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export function RelatorioSimulado({ sim, dados, aoVoltar }: { sim: SimuladoConcluido; dados: Dados; aoVoltar: () => void }) {
  const nomeTopico = new Map(dados.topicos.map((t) => [t.id, t.nome]));
  const linhas = relatorioPorTopico(sim);
  const emBranco = sim.itens.filter((x) => x.resposta === null).length;
  const pct = sim.total ? Math.round((sim.acertos / sim.total) * 100) : 0;
  const erros = sim.total - sim.acertos;

  return (
    <>
      <div className="linha" style={{ marginBottom: '0.75rem' }}>
        <button onClick={aoVoltar}>← Voltar</button>
        <span className="suave pequeno">Simulado de {fmtDataHora.format(new Date(sim.entregueEm))}</span>
      </div>

      <div className="grade">
        <section className="cartao">
          <div className="rotulo">Nota</div>
          <div className="numero">
            {sim.acertos}/{sim.total}
          </div>
          <p className="suave pequeno">{pct}% de acerto</p>
        </section>
        <section className="cartao">
          <div className="rotulo">Tempo usado</div>
          <div className="numero">{fmtDuracao(sim.tempoUsadoSeg)}</div>
          <p className="suave pequeno">
            de {fmtDuracao(sim.duracaoSeg)} · média {fmtDuracao(sim.total ? sim.tempoUsadoSeg / sim.total : 0)} por questão
          </p>
        </section>
        <section className="cartao">
          <div className="rotulo">Erros</div>
          <div className="numero">{erros}</div>
          <p className="suave pequeno">{emBranco > 0 ? `incluindo ${emBranco} em branco` : 'nenhuma em branco'}</p>
        </section>
      </div>

      {sim.tempoEsgotado && <p className="aviso-msg">⏱ Tempo esgotado: o simulado foi entregue automaticamente.</p>}
      <p className="suave pequeno">
        As respostas já contam no domínio dos tópicos.
        {erros > 0 && ` ${erros === 1 ? 'A questão errada foi' : `As ${erros} questões erradas foram`} para o caderno de erros.`}
      </p>

      <section className="cartao secao" aria-labelledby="t-topicos">
        <h2 id="t-topicos">Desempenho por tópico</h2>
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
                <th scope="col" className="num">
                  Em branco
                </th>
                <th scope="col" className="num">
                  Tempo médio
                </th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.topicoId}>
                  <td>
                    {nomeTopico.get(l.topicoId) ?? l.topicoId}{' '}
                    {l.pct < 50 && (
                      <a className="pequeno" href={`#questoes?topico=${encodeURIComponent(l.topicoId)}`}>
                        treinar →
                      </a>
                    )}
                  </td>
                  <td className="num">
                    {l.acertos}/{l.total}
                  </td>
                  <td className={`num ${l.pct < 50 ? 'ruim' : l.pct >= 80 ? 'bom' : ''}`}>{l.pct}%</td>
                  <td className="num">{l.emBranco}</td>
                  <td className="num">{fmtDuracao(l.tempoMedioSeg)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="cartao secao" aria-labelledby="t-questoes">
        <h2 id="t-questoes">Questões</h2>
        <ol className="lista-cards">
          {sim.itens.map((it, i) => {
            const q = dados.questoes.find((x) => x.id === it.questaoId);
            const status = it.resposta === null ? 'Em branco' : it.acertou ? 'Certa' : 'Errada';
            return (
              <li key={it.questaoId}>
                <div className="linha pequeno">
                  <strong>{i + 1}.</strong>
                  <span className={`selo ${it.acertou ? 'ok' : 'alerta'}`}>{status}</span>
                  <span className="suave">{nomeTopico.get(it.topicoId) ?? it.topicoId}</span>
                  {q && <OrigemSelo questao={q} />}
                  <span className="suave">
                    · sua: {it.resposta === null ? '—' : LETRAS[it.resposta]} · correta: {LETRAS[it.correta]} · {fmtDuracao(it.tempoSeg)}
                  </span>
                </div>
                {q ? (
                  <details>
                    <summary className="pequeno">Ver questão e resolução</summary>
                    <p className="enunciado" style={{ marginTop: '0.6rem' }}>
                      {q.enunciado}
                    </p>
                    <Alternativas questao={q} escolhida={it.resposta ?? undefined} revelar desabilitado aoEscolher={() => undefined} />
                    <h3 style={{ marginBottom: 0 }}>Resolução</h3>
                    <p className="resolucao">{q.resolucao}</p>
                  </details>
                ) : (
                  <p className="suave pequeno">Questão removida do banco.</p>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <button onClick={aoVoltar}>← Voltar</button>
    </>
  );
}
