import { useEffect, useState } from 'react';
import { fmtDuracao, type SimuladoConcluido, type SimuladoEmAndamento } from '../domain/simulado';
import { lerSimuladoEmAndamento, salvarSimuladoEmAndamento } from '../store/db';
import type { Dados } from '../store/useDados';
import { ConfigSimulado } from './simulado/ConfigSimulado';
import { ProvaSimulado } from './simulado/ProvaSimulado';
import { RelatorioSimulado } from './simulado/RelatorioSimulado';

const fmtDataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

type Tela = { tipo: 'carregando' } | { tipo: 'inicio' } | { tipo: 'prova'; s: SimuladoEmAndamento } | { tipo: 'relatorio'; sim: SimuladoConcluido };

export function Simulado({ dados, recarregar }: { dados: Dados; recarregar: () => void }) {
  const { db } = dados;
  const [tela, setTela] = useState<Tela>({ tipo: 'carregando' });
  const [historico, setHistorico] = useState<SimuladoConcluido[]>([]);
  const [erro, setErro] = useState<string>();

  async function carregarHistorico() {
    const todos = await db.getAll('simulados');
    setHistorico(todos.sort((a, b) => b.entregueEm.localeCompare(a.entregueEm)));
  }

  useEffect(() => {
    (async () => {
      try {
        await carregarHistorico();
        const andamento = await lerSimuladoEmAndamento(db);
        setTela(andamento ? { tipo: 'prova', s: andamento } : { tipo: 'inicio' });
      } catch (e) {
        setErro((e as Error).message);
        setTela({ tipo: 'inicio' });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);

  async function iniciar(s: SimuladoEmAndamento) {
    try {
      await salvarSimuladoEmAndamento(db, s);
      setTela({ tipo: 'prova', s });
    } catch (e) {
      setErro(`Não foi possível iniciar: ${(e as Error).message}`);
    }
  }

  if (tela.tipo === 'carregando') return <p className="suave">Carregando…</p>;

  if (tela.tipo === 'prova') {
    return (
      <>
        <h1>Simulado</h1>
        <ProvaSimulado
          dados={dados}
          inicial={tela.s}
          aoDescartar={() => setTela({ tipo: 'inicio' })}
          aoEntregar={(sim) => {
            recarregar();
            carregarHistorico();
            setTela({ tipo: 'relatorio', sim });
            window.scrollTo(0, 0);
          }}
        />
      </>
    );
  }

  if (tela.tipo === 'relatorio') {
    return (
      <>
        <h1>Simulado · relatório</h1>
        <RelatorioSimulado sim={tela.sim} dados={dados} aoVoltar={() => setTela({ tipo: 'inicio' })} />
      </>
    );
  }

  return (
    <>
      <h1>Simulado</h1>
      {erro && (
        <p className="aviso-msg erro" role="alert">
          {erro}
        </p>
      )}
      <ConfigSimulado dados={dados} aoIniciar={iniciar} />

      <section className="cartao secao" aria-labelledby="t-hist">
        <h2 id="t-hist">Histórico</h2>
        {historico.length === 0 ? (
          <p className="suave">Nenhum simulado feito ainda. Os relatórios aparecem aqui depois de entregar.</p>
        ) : (
          <div className="tabela-rolagem">
            <table>
              <thead>
                <tr>
                  <th scope="col">Data</th>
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
                {historico.map((h) => {
                  const pct = h.total ? Math.round((h.acertos / h.total) * 100) : 0;
                  return (
                    <tr key={h.id}>
                      <td>
                        {fmtDataHora.format(new Date(h.entregueEm))}
                        {h.tempoEsgotado && <span className="selo alerta" style={{ marginLeft: '0.4rem' }}>tempo esgotado</span>}
                      </td>
                      <td className="num">
                        {h.acertos}/{h.total}
                      </td>
                      <td className={`num ${pct < 50 ? 'ruim' : pct >= 80 ? 'bom' : ''}`}>{pct}%</td>
                      <td className="num">{fmtDuracao(h.tempoUsadoSeg)}</td>
                      <td className="num">
                        <button className="mini" onClick={() => setTela({ tipo: 'relatorio', sim: h })}>
                          Ver relatório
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
    </>
  );
}
