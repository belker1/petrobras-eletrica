import { useMemo } from 'react';
import { BackupBotoes } from '../components/BackupBotoes';
import { BarraDominio, Peso } from '../components/BarraDominio';
import { dataLocalISO, diferencaDias, parseDataLocal } from '../domain/datas';
import { calcularStreak, dominioPorArea } from '../domain/dominio';
import { topPrioridades } from '../domain/prioridade';
import { cardsParaHoje } from '../domain/revisao';
import { AREAS } from '../domain/tipos';
import { salvarDataProva } from '../store/db';
import type { Dados } from '../store/useDados';

const fmtData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

export function Painel({ dados, recarregar }: { dados: Dados; recarregar: () => void }) {
  const agora = new Date();
  const hoje = dataLocalISO(agora);
  const { topicos, tentativas, cards, config, db } = dados;

  const areas = useMemo(() => dominioPorArea(topicos), [topicos]);
  const top = topPrioridades(topicos, agora, 3);
  const acertos = tentativas.filter((t) => t.acertou).length;
  // Sequência: dias com questão respondida ou bloco de estudo concluído
  const streak = calcularStreak(
    [...tentativas.map((t) => dataLocalISO(new Date(t.data))), ...(config.diasComBloco ?? [])],
    hoje,
  );
  const revisoesHoje = cardsParaHoje(cards, hoje).length;
  const diasProva = config.dataProva ? diferencaDias(hoje, config.dataProva) : undefined;

  async function mudarDataProva(valor: string) {
    await salvarDataProva(db, valor || undefined);
    recarregar();
  }

  return (
    <>
      <h1>Painel</h1>

      <div className="grade">
        <section className="cartao" aria-labelledby="t-prova">
          <div className="rotulo" id="t-prova">Contagem regressiva</div>
          {diasProva === undefined ? (
            <p className="suave" style={{ margin: '0.2rem 0 0.6rem' }}>Defina a data da prova:</p>
          ) : (
            <>
              <div className="numero">
                {diasProva > 0 ? diasProva : diasProva === 0 ? 'Hoje!' : '—'}
              </div>
              <p className="suave pequeno">
                {diasProva > 1 && `dias até ${fmtData.format(parseDataLocal(config.dataProva!))}`}
                {diasProva === 1 && 'dia — a prova é amanhã'}
                {diasProva === 0 && 'Boa prova!'}
                {diasProva < 0 && 'A data da prova já passou. Atualize abaixo.'}
              </p>
            </>
          )}
          <label className="pequeno suave">
            Data da prova{' '}
            <input type="date" value={config.dataProva ?? ''} onChange={(e) => mudarDataProva(e.target.value)} />
          </label>
        </section>

        <section className="cartao">
          <div className="rotulo">Questões respondidas</div>
          <div className="numero">{tentativas.length}</div>
          <p className="suave pequeno">
            {tentativas.length === 0
              ? 'Comece pela aba Questões.'
              : `${Math.round((acertos / tentativas.length) * 100)}% de acerto geral`}
          </p>
        </section>

        <section className="cartao">
          <div className="rotulo">Sequência de estudo</div>
          <div className="numero">
            {streak} <span className="pequeno suave">{streak === 1 ? 'dia' : 'dias'}</span>
          </div>
          <p className="suave pequeno">
            {revisoesHoje > 0 ? (
              <a href="#erros">
                {revisoesHoje} {revisoesHoje === 1 ? 'revisão pendente' : 'revisões pendentes'} hoje →
              </a>
            ) : (
              'Nenhuma revisão pendente hoje'
            )}
          </p>
        </section>
      </div>

      <section className="cartao secao" aria-labelledby="t-prior">
        <h2 id="t-prior">Estude agora: top 3 prioridades</h2>
        <p className="suave pequeno">Prioridade = peso × (100 − domínio), com bônus para tópico parado há mais de 7 dias.</p>
        <ol className="prioridades">
          {top.map(({ topico, prioridade, parado }, i) => (
            <li key={topico.id}>
              <span className="pos">{i + 1}</span>
              <div>
                <div>
                  <strong>{topico.nome}</strong>
                </div>
                <div className="linha pequeno suave">
                  <span>{AREAS[topico.area]}</span>
                  <Peso peso={topico.peso} />
                  <span>domínio {topico.dominio}%</span>
                  <span>prioridade {prioridade}</span>
                  {parado && <span className="selo alerta">{topico.ultimoEstudo ? 'parado há +7 dias' : 'nunca estudado'}</span>}
                </div>
              </div>
              <a className="selo" href={`#questoes?topico=${encodeURIComponent(topico.id)}`}>
                Treinar →
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="cartao secao" aria-labelledby="t-dom">
        <h2 id="t-dom">Domínio por área</h2>
        <p className="suave pequeno">
          Domínio = acertos das últimas 20 tentativas do tópico, com as mais recentes pesando mais. A média da área é ponderada pelo peso dos tópicos. Clique numa área para ver os tópicos.
        </p>
        {areas.map((a) => (
          <details className="area" key={a.area}>
            <summary className="area-cab">
              <h3>
                {AREAS[a.area]} <span className="suave pequeno">({a.topicos.length})</span>
              </h3>
              <BarraDominio valor={a.dominio} rotulo={`Domínio em ${AREAS[a.area]}`} />
              <span className="pct">{a.dominio}%</span>
            </summary>
            {a.topicos.map((t) => (
              <div className="topico-linha" key={t.id}>
                <span>
                  {t.nome} <Peso peso={t.peso} />
                </span>
                <BarraDominio valor={t.dominio} rotulo={`Domínio em ${t.nome}`} />
                <span className="pct">{t.dominio}%</span>
              </div>
            ))}
          </details>
        ))}
      </section>

      <section className="cartao secao" aria-labelledby="t-backup">
        <h2 id="t-backup">Backup</h2>
        <p className="suave pequeno">
          Seus dados ficam só neste navegador (IndexedDB). Exporte um backup de vez em quando. Importar substitui todos os dados atuais.
        </p>
        <BackupBotoes db={db} aoImportar={recarregar} />
      </section>
    </>
  );
}
