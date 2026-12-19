import { useEffect, useMemo, useRef, useState } from 'react';
import { AREAS, LETRAS, ORDEM_AREAS, type Area, type Questao } from '../domain/tipos';
import { registrarTentativa, type ResultadoTentativa } from '../store/db';
import type { Dados } from '../store/useDados';

const DIFICULDADES = { 1: 'Fácil', 2: 'Média', 3: 'Difícil' } as const;

interface Filtros {
  area: Area | '';
  topico: string;
  dificuldade: '' | '1' | '2' | '3';
  origem: '' | 'autoral' | 'prova';
}

function filtrosDaUrl(): Filtros {
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '');
  return { area: '', topico: q.get('topico') ?? '', dificuldade: '', origem: '' };
}

function embaralhar<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface Resposta {
  escolhida: number;
  resultado: ResultadoTentativa;
}

export function Questoes({ dados, recarregar }: { dados: Dados; recarregar: () => void }) {
  const { questoes, topicos, tentativas, db } = dados;
  const [filtros, setFiltros] = useState<Filtros>(filtrosDaUrl);
  const [ordem, setOrdem] = useState<string[] | null>(null); // ids embaralhados; null = ordem do banco
  const [atualId, setAtualId] = useState<string | undefined>();
  const [resposta, setResposta] = useState<Resposta | undefined>();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string>();
  const inicio = useRef(Date.now());

  const topicoPorId = useMemo(() => new Map(topicos.map((t) => [t.id, t])), [topicos]);

  // Ao chegar por link "Treinar →" do Painel, aplica o tópico da URL.
  useEffect(() => {
    const f = () => {
      if (window.location.hash.startsWith('#questoes?')) mudarFiltros(filtrosDaUrl());
    };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  });

  const filtradas = useMemo(() => {
    const lista = questoes
      .filter((q) => {
        const t = topicoPorId.get(q.topicoId);
        if (filtros.area && t?.area !== filtros.area) return false;
        if (filtros.topico && q.topicoId !== filtros.topico) return false;
        if (filtros.dificuldade && q.dificuldade !== Number(filtros.dificuldade)) return false;
        if (filtros.origem && q.origem !== filtros.origem) return false;
        return true;
      })
      .sort((a, b) => a.id.localeCompare(b.id));
    if (!ordem) return lista;
    const pos = new Map(ordem.map((id, i) => [id, i]));
    return [...lista].sort((a, b) => (pos.get(a.id) ?? 0) - (pos.get(b.id) ?? 0));
  }, [questoes, topicoPorId, filtros, ordem]);

  const atual: Questao | undefined = filtradas.find((q) => q.id === atualId) ?? filtradas[0];
  const posicao = atual ? filtradas.indexOf(atual) : -1;
  const topicosDaArea = topicos.filter((t) => !filtros.area || t.area === filtros.area);

  const historico = useMemo(() => {
    if (!atual) return { total: 0, acertos: 0 };
    const ts = tentativas.filter((t) => t.questaoId === atual.id);
    return { total: ts.length, acertos: ts.filter((t) => t.acertou).length };
  }, [tentativas, atual]);

  function irPara(q: Questao | undefined) {
    setAtualId(q?.id);
    setResposta(undefined);
    setErro(undefined);
    inicio.current = Date.now();
  }

  function mudarFiltros(f: Filtros) {
    setFiltros(f);
    setOrdem(null);
    irPara(undefined);
  }

  function proxima() {
    if (filtradas.length === 0) return;
    irPara(filtradas[(posicao + 1) % filtradas.length]);
  }

  async function responder(i: number) {
    if (!atual || resposta || salvando) return;
    setSalvando(true);
    try {
      const tempoSeg = Math.round((Date.now() - inicio.current) / 1000);
      const resultado = await registrarTentativa(db, atual, i === atual.correta, tempoSeg, 'treino');
      setResposta({ escolhida: i, resultado });
      setAtualId(atual.id);
      recarregar();
    } catch (e) {
      setErro(`Não foi possível salvar a resposta: ${(e as Error).message}`);
    } finally {
      setSalvando(false);
    }
  }

  // Atalhos: A–E ou 1–5 respondem; Enter ou N vai para a próxima.
  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      const alvo = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'SELECT', 'TEXTAREA'].includes(alvo.tagName)) return;
      const k = e.key.toUpperCase();
      const idx = LETRAS.indexOf(k as (typeof LETRAS)[number]);
      const num = Number(k) - 1;
      if (!resposta && idx >= 0) responder(idx);
      else if (!resposta && num >= 0 && num <= 4) responder(num);
      else if (resposta && (k === 'N' || (k === 'ENTER' && alvo.tagName !== 'BUTTON' && alvo.tagName !== 'A'))) {
        e.preventDefault();
        proxima();
      }
    }
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  const topicoAtual = atual ? topicoPorId.get(atual.topicoId) : undefined;
  const acertou = resposta && atual && resposta.escolhida === atual.correta;

  return (
    <>
      <h1>Questões · modo treino</h1>

      <section className="cartao secao" aria-label="Filtros">
        <div className="filtros">
          <label>
            Área
            <select
              value={filtros.area}
              onChange={(e) => mudarFiltros({ ...filtros, area: e.target.value as Area | '', topico: '' })}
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
            <select value={filtros.topico} onChange={(e) => mudarFiltros({ ...filtros, topico: e.target.value })}>
              <option value="">Todos</option>
              {topicosDaArea.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nome} ({questoes.filter((q) => q.topicoId === t.id).length})
                </option>
              ))}
            </select>
          </label>
          <label>
            Dificuldade
            <select
              value={filtros.dificuldade}
              onChange={(e) => mudarFiltros({ ...filtros, dificuldade: e.target.value as Filtros['dificuldade'] })}
            >
              <option value="">Todas</option>
              <option value="1">Fácil</option>
              <option value="2">Média</option>
              <option value="3">Difícil</option>
            </select>
          </label>
          <label>
            Origem
            <select
              value={filtros.origem}
              onChange={(e) => mudarFiltros({ ...filtros, origem: e.target.value as Filtros['origem'] })}
            >
              <option value="">Todas</option>
              <option value="autoral">Autoral</option>
              <option value="prova">Prova anterior</option>
            </select>
          </label>
        </div>
        <div className="linha pequeno suave" style={{ marginTop: '0.75rem' }}>
          <span>
            {filtradas.length} {filtradas.length === 1 ? 'questão' : 'questões'} no filtro
          </span>
          <span className="espaco" />
          <button
            disabled={filtradas.length < 2}
            onClick={() => {
              const nova = embaralhar(filtradas.map((q) => q.id));
              setOrdem(nova);
              irPara(questoes.find((q) => q.id === nova[0]));
            }}
          >
            Embaralhar
          </button>
          {(filtros.area || filtros.topico || filtros.dificuldade || filtros.origem) && (
            <button onClick={() => mudarFiltros({ area: '', topico: '', dificuldade: '', origem: '' })}>Limpar filtros</button>
          )}
        </div>
      </section>

      {!atual ? (
        <section className="cartao vazio">
          <p>Nenhuma questão com esses filtros.</p>
          <p className="pequeno">O banco ainda é pequeno: tente limpar os filtros. Novas questões entram por data/questoes-exemplo.json.</p>
        </section>
      ) : (
        <section className="cartao" aria-labelledby="enunciado">
          <div className="linha pequeno suave" style={{ marginBottom: '0.6rem' }}>
            <strong>
              Questão {posicao + 1} de {filtradas.length}
            </strong>
            <span>·</span>
            <span>{topicoAtual?.nome ?? atual.topicoId}</span>
            <span className="selo">{DIFICULDADES[atual.dificuldade]}</span>
            <span className="selo">{atual.origem === 'autoral' ? 'Autoral' : `Prova: ${atual.fonte ?? 'fonte não informada'}`}</span>
            <span className="espaco" />
            {historico.total > 0 && (
              <span>
                Já respondida {historico.total}× ({historico.acertos} {historico.acertos === 1 ? 'acerto' : 'acertos'})
              </span>
            )}
          </div>

          <p className="enunciado" id="enunciado">
            {atual.enunciado}
          </p>

          <ol className="alternativas" aria-label="Alternativas">
            {atual.alternativas.map((alt, i) => {
              let classe = '';
              if (resposta) {
                if (i === atual.correta) classe = 'certa';
                else if (i === resposta.escolhida) classe = 'errada';
              }
              return (
                <li key={i}>
                  <button
                    className={`alternativa ${classe}`}
                    onClick={() => responder(i)}
                    disabled={!!resposta || salvando}
                    aria-label={`Alternativa ${LETRAS[i]}: ${alt}${classe === 'certa' ? ' (correta)' : classe === 'errada' ? ' (sua resposta, incorreta)' : ''}`}
                  >
                    <span className="letra">{LETRAS[i]}</span>
                    <span>{alt}</span>
                  </button>
                </li>
              );
            })}
          </ol>

          {erro && <p className="aviso-msg erro" role="alert">{erro}</p>}

          {resposta && (
            <div className={`feedback ${acertou ? 'ok' : 'nok'}`} role="status">
              {acertou ? (
                <strong className="ok">Correto!</strong>
              ) : (
                <>
                  <strong className="nok">
                    Incorreto. A resposta é {LETRAS[atual.correta]}.
                  </strong>{' '}
                  <span className="pequeno suave">
                    Questão adicionada ao caderno de erros, com revisão marcada para amanhã.
                  </span>
                </>
              )}
              <p className="pequeno suave" style={{ margin: '0.3rem 0 0' }}>
                Domínio em {resposta.resultado.topico.nome}: {resposta.resultado.topico.dominio}%
              </p>
              <h3 style={{ marginTop: '0.8rem', marginBottom: 0 }}>Resolução</h3>
              <p className="resolucao">{atual.resolucao}</p>
            </div>
          )}

          <div className="linha">
            {resposta ? (
              <button className="primario" onClick={proxima} autoFocus>
                Próxima questão →
              </button>
            ) : (
              <button onClick={proxima} disabled={filtradas.length < 2}>
                Pular
              </button>
            )}
            <span className="espaco" />
            <span className="atalhos">
              Atalhos: <kbd>A</kbd>–<kbd>E</kbd> respondem · <kbd>N</kbd> próxima
            </span>
          </div>
        </section>
      )}
    </>
  );
}
