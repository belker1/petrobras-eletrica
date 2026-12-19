import { dataLocalISO } from '../domain/datas';
import { cardsParaHoje } from '../domain/revisao';
import type { Dados } from '../store/useDados';

function EmBreve({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <>
      <h1>{titulo}</h1>
      <section className="cartao">
        <span className="selo">Chega na v0.2</span>
        <div style={{ marginTop: '0.75rem' }}>{children}</div>
      </section>
    </>
  );
}

export function Plano() {
  return (
    <EmBreve titulo="Plano de estudos">
      <p>Ciclo de estudos em blocos de 50 minutos, reordenado automaticamente pela prioridade dos tópicos.</p>
      <p className="suave pequeno">
        Por enquanto, use o top 3 do Painel. É a mesma fórmula de prioridade que o Plano vai usar.
      </p>
    </EmBreve>
  );
}

export function Simulado() {
  return (
    <EmBreve titulo="Simulado">
      <p>N questões cronometradas, correção só no fim e relatório por tópico.</p>
    </EmBreve>
  );
}

export function Formulario() {
  return (
    <EmBreve titulo="Formulário">
      <p>Fórmulas e tabelas para consulta rápida (markdown + KaTeX): pu, trifásico, máquinas, curto-circuito, NBR 5410…</p>
    </EmBreve>
  );
}

export function Erros({ dados }: { dados: Dados }) {
  const hoje = dataLocalISO(new Date());
  const pendentes = cardsParaHoje(dados.cards, hoje).length;
  const cards = [...dados.cards].sort((a, b) => a.proximaRevisao.localeCompare(b.proximaRevisao));
  const fmt = (d: string) => d.split('-').reverse().join('/');
  return (
    <>
      <h1>Erros & Flashcards</h1>
      <section className="cartao secao">
        <span className="selo">Revisão interativa chega na v0.2</span>
        <p style={{ marginTop: '0.75rem' }}>
          {cards.length === 0
            ? 'Caderno vazio. Cada questão errada no treino aparece aqui como card de revisão.'
            : `${cards.length} ${cards.length === 1 ? 'card' : 'cards'} no caderno, ${pendentes} para revisar hoje.`}
        </p>
        <p className="suave pequeno">Intervalos de revisão: 1 → 3 → 7 → 21 → 45 dias. Se errar na revisão, volta para 1 dia.</p>
      </section>
      {cards.length > 0 && (
        <ul className="lista-cards">
          {cards.map((c) => (
            <li key={c.id}>
              <div className="linha pequeno suave">
                <span className={c.proximaRevisao <= hoje ? 'selo alerta' : 'selo'}>
                  {c.proximaRevisao <= hoje ? 'Revisar hoje' : `Revisão em ${fmt(c.proximaRevisao)}`}
                </span>
                <span>intervalo {c.intervaloDias} {c.intervaloDias === 1 ? 'dia' : 'dias'}</span>
              </div>
              <p style={{ margin: '0.4rem 0 0' }}>{c.frente}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
