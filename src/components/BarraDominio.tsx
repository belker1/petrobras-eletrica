export function BarraDominio({ valor, rotulo }: { valor: number; rotulo: string }) {
  return (
    <div className="barra" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={valor} aria-label={rotulo}>
      <span style={{ width: `${Math.max(0, Math.min(100, valor))}%` }} />
    </div>
  );
}

export function Peso({ peso }: { peso: number }) {
  return (
    <span className="peso" title={`Peso ${peso} de 3 (quanto cai na prova)`}>
      {'●'.repeat(peso)}
      {'○'.repeat(3 - peso)}
    </span>
  );
}
