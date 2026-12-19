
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
