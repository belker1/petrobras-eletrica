const MS_DIA = 86_400_000;

/** Data local no formato AAAA-MM-DD. */
export function dataLocalISO(d: Date): string {
  const a = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${a}-${m}-${dia}`;
}

/** Interpreta AAAA-MM-DD como meia-noite local. */
export function parseDataLocal(s: string): Date {
  const [a, m, d] = s.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function somarDias(dataISO: string, dias: number): string {
  const d = parseDataLocal(dataISO);
  d.setDate(d.getDate() + dias);
  return dataLocalISO(d);
}

/** Dias decorridos (fracionários) entre um instante ISO e agora. */
export function diasDesde(isoInstante: string, agora: Date): number {
  return (agora.getTime() - new Date(isoInstante).getTime()) / MS_DIA;
}

/** Diferença em dias de calendário entre duas datas AAAA-MM-DD (b − a). */
export function diferencaDias(a: string, b: string): number {
  return Math.round((parseDataLocal(b).getTime() - parseDataLocal(a).getTime()) / MS_DIA);
}
