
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

export function Formulario() {
  return (
    <EmBreve titulo="Formulário">
      <p>Fórmulas e tabelas para consulta rápida (markdown + KaTeX): pu, trifásico, máquinas, curto-circuito, NBR 5410…</p>
    </EmBreve>
  );
}
