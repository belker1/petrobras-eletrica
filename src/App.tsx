import { lazy, Suspense, useEffect, useState } from 'react';
import { Painel } from './pages/Painel';
import { Questoes } from './pages/Questoes';
import { Plano } from './pages/Plano';
import { Simulado } from './pages/Simulado';
import { Erros } from './pages/Erros';
import { Provas } from './pages/Provas';
import { useDados } from './store/useDados';

// KaTeX + marked só são baixados ao abrir o Formulário
const Formulario = lazy(() => import('./pages/Formulario').then((m) => ({ default: m.Formulario })));

const ABAS = [
  { id: 'painel', nome: 'Painel' },
  { id: 'plano', nome: 'Plano' },
  { id: 'questoes', nome: 'Questões' },
  { id: 'simulado', nome: 'Simulado' },
  { id: 'provas', nome: 'Provas anteriores' },
  { id: 'erros', nome: 'Erros & Flashcards' },
  { id: 'formulario', nome: 'Formulário' },
] as const;

type AbaId = (typeof ABAS)[number]['id'];
type Tema = 'auto' | 'claro' | 'escuro';
const TEMAS: Record<Tema, { proximo: Tema; rotulo: string }> = {
  auto: { proximo: 'escuro', rotulo: '◐ Automático' },
  escuro: { proximo: 'claro', rotulo: '☾ Escuro' },
  claro: { proximo: 'auto', rotulo: '☀ Claro' },
};

function lerAba(): AbaId {
  const h = window.location.hash.replace(/^#/, '').split('?')[0];
  return (ABAS.find((a) => a.id === h)?.id ?? 'painel') as AbaId;
}

function useTema() {
  const [tema, setTema] = useState<Tema>(() => (localStorage.getItem('tema') as Tema) || 'auto');
  useEffect(() => {
    if (tema === 'auto') document.documentElement.removeAttribute('data-tema');
    else document.documentElement.setAttribute('data-tema', tema);
    localStorage.setItem('tema', tema);
  }, [tema]);
  return [tema, setTema] as const;
}

export default function App() {
  const [aba, setAba] = useState<AbaId>(lerAba);
  const [tema, setTema] = useTema();
  const { estado, recarregar } = useDados();

  useEffect(() => {
    const f = () => {
      setAba(lerAba());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);

  useEffect(() => {
    document.title = `${ABAS.find((a) => a.id === aba)!.nome} · Petrobras Elétrica`;
  }, [aba]);

  return (
    <div className="app">
      <header className="topo">
        <span className="marca">⚡ Petrobras · Elétrica</span>
        <nav className="abas" aria-label="Abas">
          {ABAS.map((a) => (
            <a key={a.id} href={`#${a.id}`} aria-current={a.id === aba ? 'page' : undefined}>
              {a.nome}
            </a>
          ))}
        </nav>
        <button className="tema" onClick={() => setTema(TEMAS[tema].proximo)} title="Alternar tema">
          {TEMAS[tema].rotulo}
        </button>
      </header>
      <main className="conteudo">
        {estado.status === 'carregando' && <p className="suave">Carregando…</p>}
        {estado.status === 'erro' && (
          <p className="aviso-msg erro" role="alert">
            Erro ao abrir o banco local: {estado.mensagem}
          </p>
        )}
        {estado.status === 'pronto' && (
          <>
            {aba === 'painel' && <Painel dados={estado.dados} recarregar={recarregar} />}
            {aba === 'questoes' && <Questoes dados={estado.dados} recarregar={recarregar} />}
            {aba === 'plano' && <Plano dados={estado.dados} recarregar={recarregar} />}
            {aba === 'simulado' && <Simulado dados={estado.dados} recarregar={recarregar} />}
            {aba === 'provas' && <Provas dados={estado.dados} recarregar={recarregar} />}
            {aba === 'erros' && <Erros dados={estado.dados} recarregar={recarregar} />}
            {aba === 'formulario' && (
              <Suspense fallback={<p className="suave">Carregando formulário…</p>}>
                <Formulario dados={estado.dados} />
              </Suspense>
            )}
          </>
        )}
      </main>
    </div>
  );
}
