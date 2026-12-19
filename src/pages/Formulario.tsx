import { useEffect, useMemo, useState } from 'react';
import { Peso } from '../components/BarraDominio';
import { Markdown } from '../components/Markdown';
import { AREAS, ORDEM_AREAS, type Topico } from '../domain/tipos';
import { buscarSecoes, idSecao, SECOES, type SecaoFormulario } from '../formulario/formulario';
import type { Dados } from '../store/useDados';

const CONSULTA_ESTREITA = '(max-width: 800px)';

/** true em telas estreitas (tablet em pé, celular): o índice vira uma lista recolhível. */
function useTelaEstreita(): boolean {
  const [estreita, setEstreita] = useState(() => window.matchMedia(CONSULTA_ESTREITA).matches);
  useEffect(() => {
    const mq = window.matchMedia(CONSULTA_ESTREITA);
    const mudar = () => setEstreita(mq.matches);
    mq.addEventListener('change', mudar);
    return () => mq.removeEventListener('change', mudar);
  }, []);
  return estreita;
}

function topicoDaUrl(): string | undefined {
  return new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('topico') ?? undefined;
}

export function Formulario({ dados }: { dados: Dados }) {
  const [busca, setBusca] = useState('');
  const estreita = useTelaEstreita();
  const [indiceAberto, setIndiceAberto] = useState(false);
  const topicoPorId = useMemo(() => new Map(dados.topicos.map((t) => [t.id, t])), [dados.topicos]);

  const encontrados = buscarSecoes(SECOES, busca);
  const grupos = ORDEM_AREAS.map((area) => ({
    area,
    secoes: encontrados
      .filter((s) => topicoPorId.get(s.topicoId)?.area === area)
      .sort((a, b) => (topicoPorId.get(b.topicoId)?.peso ?? 0) - (topicoPorId.get(a.topicoId)?.peso ?? 0) || a.titulo.localeCompare(b.titulo, 'pt-BR')),
  })).filter((g) => g.secoes.length > 0);

  // Vindo de um link "Formulário →": rola até a seção do tópico.
  useEffect(() => {
    const irParaTopico = () => {
      const id = topicoDaUrl();
      if (!id) return;
      setBusca('');
      requestAnimationFrame(() => {
        const el = document.getElementById(idSecao(id));
        el?.scrollIntoView({ block: 'start' });
        el?.querySelector('h2')?.focus();
      });
    };
    irParaTopico();
    window.addEventListener('hashchange', irParaTopico);
    return () => window.removeEventListener('hashchange', irParaTopico);
  }, []);

  function irPara(e: React.MouseEvent, s: SecaoFormulario) {
    e.preventDefault();
    // Fecha o índice recolhível ANTES de rolar: senão a página encolhe durante a rolagem e para no lugar errado.
    e.currentTarget.closest('details')?.removeAttribute('open');
    setIndiceAberto(false);
    document.getElementById(idSecao(s.topicoId))?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  const totalSecoes = grupos.reduce((n, g) => n + g.secoes.length, 0);
  const listaIndice = (
    <nav>
      {grupos.map((g) => (
        <div key={g.area}>
          <div className="indice-area">{AREAS[g.area]}</div>
          <ul>
            {g.secoes.map((s) => (
              <li key={s.topicoId}>
                <a href={`#formulario?topico=${s.topicoId}`} onClick={(e) => irPara(e, s)}>
                  {s.titulo}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      <h1>Formulário</h1>
      <div className="formulario">
        <aside className="indice cartao" aria-label="Índice do formulário">
          <label className="pequeno suave">
            Buscar
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="ex.: Zbase, escorregamento"
              style={{ width: '100%', marginTop: '0.25rem' }}
            />
          </label>
          {busca && (
            <p className="pequeno suave" role="status" style={{ margin: '0.5rem 0 0' }}>
              {encontrados.length} {encontrados.length === 1 ? 'seção' : 'seções'}
            </p>
          )}
          {estreita ? (
            <details className="indice-recolhivel" open={indiceAberto} onToggle={(e) => setIndiceAberto(e.currentTarget.open)}>
              <summary>
                Índice ({totalSecoes} {totalSecoes === 1 ? 'tópico' : 'tópicos'})
              </summary>
              {listaIndice}
            </details>
          ) : (
            listaIndice
          )}
        </aside>

        <div className="formulario-conteudo">
          {encontrados.length === 0 && (
            <section className="cartao vazio">
              <p>Nada encontrado para “{busca}”.</p>
              <button onClick={() => setBusca('')}>Limpar busca</button>
            </section>
          )}
          {grupos.map((g) => (
            <div key={g.area}>
              <h2 className="area-titulo">{AREAS[g.area]}</h2>
              {g.secoes.map((s) => (
                <Secao key={s.topicoId} secao={s} topico={topicoPorId.get(s.topicoId)} />
              ))}
            </div>
          ))}
          <p className="suave pequeno">
            Conteúdo editável em <code>data/formulario/*.md</code> (markdown + fórmulas em LaTeX entre <code>$…$</code> ou <code>$$…$$</code>).
            Itens de norma marcados com ⚠ devem ser conferidos no texto oficial.
          </p>
        </div>
      </div>
    </>
  );
}

function Secao({ secao, topico }: { secao: SecaoFormulario; topico?: Topico }) {
  return (
    <section className="cartao secao secao-formulario" id={idSecao(secao.topicoId)} aria-labelledby={`${idSecao(secao.topicoId)}-t`}>
      <div className="linha">
        <h2 id={`${idSecao(secao.topicoId)}-t`} tabIndex={-1} style={{ margin: 0 }}>
          {secao.titulo}
        </h2>
        {topico && <Peso peso={topico.peso} />}
        <span className="espaco" />
        <a className="pequeno" href={`#questoes?topico=${encodeURIComponent(secao.topicoId)}`}>
          Treinar →
        </a>
      </div>
      <Markdown texto={secao.corpo} />
    </section>
  );
}
