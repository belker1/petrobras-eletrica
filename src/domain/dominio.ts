import { somarDias } from './datas';
import { ORDEM_AREAS, type Area, type Tentativa, type Topico } from './tipos';

/** Quantas tentativas recentes entram no cálculo. */
export const JANELA_DOMINIO = 20;

/**
 * Domínio (0–100) = percentual de acertos ponderado das últimas 20 tentativas.
 * Peso linear: a mais antiga da janela pesa 1, a mais recente pesa N (N ≤ 20).
 * Sem tentativas, o domínio é 0.
 */
export function calcularDominio(tentativas: Tentativa[]): number {
  if (tentativas.length === 0) return 0;
  const janela = [...tentativas]
    .sort((a, b) => a.data.localeCompare(b.data))
    .slice(-JANELA_DOMINIO);
  let soma = 0;
  let somaPesos = 0;
  janela.forEach((t, i) => {
    const peso = i + 1;
    somaPesos += peso;
    if (t.acertou) soma += peso;
  });
  return Math.round((soma / somaPesos) * 100);
}

export interface ResumoArea {
  area: Area;
  /** média dos domínios dos tópicos, ponderada pelo peso de cada tópico */
  dominio: number;
  topicos: Topico[];
}

export function dominioPorArea(topicos: Topico[]): ResumoArea[] {
  return ORDEM_AREAS.map((area) => {
    const ts = topicos.filter((t) => t.area === area);
    const somaPesos = ts.reduce((s, t) => s + t.peso, 0);
    const dominio = somaPesos === 0 ? 0 : Math.round(ts.reduce((s, t) => s + t.peso * t.dominio, 0) / somaPesos);
    return { area, dominio, topicos: ts };
  }).filter((r) => r.topicos.length > 0);
}

/** Dias seguidos com ao menos uma tentativa, terminando hoje (ou ontem, se hoje ainda não estudou). */
export function calcularStreak(datasEstudo: string[], hoje: string): number {
  const dias = new Set(datasEstudo);
  const ontem = (d: string) => somarDias(d, -1);
  let cursor = dias.has(hoje) ? hoje : ontem(hoje);
  let streak = 0;
  while (dias.has(cursor)) {
    streak++;
    cursor = ontem(cursor);
  }
  return streak;
}
