import { useState } from 'react';
import {
  filtrarParaSimulado,
  iniciarSimulado,
  MINUTOS_POR_QUESTAO_PADRAO,
  sortearQuestoes,
  type SimuladoEmAndamento,
} from '../../domain/simulado';
import { AREAS, ORDEM_AREAS, type Area } from '../../domain/tipos';
import type { Dados } from '../../store/useDados';

const ATALHOS_N = [5, 10, 20];

export function ConfigSimulado({ dados, aoIniciar }: { dados: Dados; aoIniciar: (s: SimuladoEmAndamento) => void }) {
  const { topicos } = dados;
  // registros de provas anteriores (sem enunciado) não entram em simulado
  const questoes = dados.questoes.filter((q) => !q.caderno);
  const [area, setArea] = useState<Area | ''>('');
  const [topicoId, setTopicoId] = useState('');
  const [n, setN] = useState(10);
  const [minutos, setMinutos] = useState(MINUTOS_POR_QUESTAO_PADRAO);

  const disponiveis = filtrarParaSimulado(questoes, topicos, { area, topicoId });
  const k = disponiveis.length;
  const nValido = Number.isFinite(n) && n >= 1;
  const nFinal = Math.min(nValido ? Math.floor(n) : 0, k);
  const minutosValido = Number.isFinite(minutos) && minutos >= 0.5 && minutos <= 10;
  const duracaoMin = nFinal * (minutosValido ? minutos : 0);
  const pode = nFinal > 0 && minutosValido;

  function iniciar() {
    if (!pode) return;
    const ids = sortearQuestoes(disponiveis, nFinal).map((q) => q.id);
    aoIniciar(iniciarSimulado(ids, minutos, new Date()));
  }

  const topicosDaArea = topicos.filter((t) => !area || t.area === area);

  return (
    <section className="cartao secao" aria-labelledby="t-novo">
      <h2 id="t-novo">Novo simulado</h2>
      <div className="filtros">
        <label>
          Área
          <select
            value={area}
            onChange={(e) => {
              setArea(e.target.value as Area | '');
              setTopicoId('');
            }}
          >
            <option value="">Todas</option>
            {ORDEM_AREAS.map((a) => (
              <option key={a} value={a}>
                {AREAS[a]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tópico
          <select value={topicoId} onChange={(e) => setTopicoId(e.target.value)}>
            <option value="">Todos</option>
            {topicosDaArea.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nome} ({questoes.filter((q) => q.topicoId === t.id).length})
              </option>
            ))}
          </select>
        </label>
        <label>
          Número de questões
          <input
            type="number"
            min={1}
            max={Math.max(1, k)}
            value={Number.isFinite(n) ? n : ''}
            aria-invalid={!nValido}
            onChange={(e) => setN(e.target.valueAsNumber)}
          />
        </label>
        <label>
          Minutos por questão
          <input
            type="number"
            min={0.5}
            max={10}
            step={0.5}
            value={Number.isFinite(minutos) ? minutos : ''}
            aria-invalid={!minutosValido}
            onChange={(e) => setMinutos(e.target.valueAsNumber)}
          />
        </label>
      </div>
      <div className="linha pequeno" style={{ marginTop: '0.6rem' }}>
        <span className="suave">Atalhos:</span>
        {ATALHOS_N.map((x) => (
          <button key={x} className="mini" onClick={() => setN(x)} aria-pressed={n === x}>
            {x}
          </button>
        ))}
        <button className="mini" onClick={() => setN(k)} disabled={k === 0} aria-pressed={n === k && k > 0}>
          Todas ({k})
        </button>
      </div>

      <div style={{ marginTop: '1rem' }}>
        {!minutosValido && <p className="erro-campo">Minutos por questão: use um valor entre 0,5 e 10.</p>}
        {!nValido && <p className="erro-campo">Informe quantas questões (no mínimo 1).</p>}
        {k === 0 ? (
          <p className="aviso-msg">Nenhuma questão com esses filtros. Escolha outra área ou tópico.</p>
        ) : (
          <p>
            <strong>
              {nFinal} {nFinal === 1 ? 'questão' : 'questões'}
            </strong>
            {minutosValido && nFinal > 0 && <> · duração {duracaoMin.toLocaleString('pt-BR')} min</>}
            {nValido && n > k && (
              <span className="suave pequeno">
                {' '}
                (o filtro só tem {k} {k === 1 ? 'questão' : 'questões'})
              </span>
            )}
          </p>
        )}
        <p className="suave pequeno">
          A correção só aparece no fim. Em branco conta como erro. Os erros vão para o caderno e todas as respostas contam para o domínio.
        </p>
        <button className="primario" onClick={iniciar} disabled={!pode}>
          Iniciar simulado
        </button>
      </div>
    </section>
  );
}
