/**
 * Primeiro número de um texto no formato brasileiro: "1.800 rpm" → 1800; "45,5 A" → 45.5; "−0,25 pu" → -0.25.
 * Devolve undefined se não houver número.
 */
export function parseNumeroBR(texto: string): number | undefined {
  const m = texto.replace(/\u2212/g, '-').match(/-?\d{1,3}(?:\.\d{3})+(?:,\d+)?|-?\d+(?:,\d+)?/);
  if (!m) return undefined;
  return Number(m[0].replace(/\./g, '').replace(',', '.'));
}

/** Alternativa "numérica" = começa com número (depois de espaços/sinal). */
export function ehNumerica(texto: string): boolean {
  return /^\s*[-\u2212]?\d/.test(texto);
}
