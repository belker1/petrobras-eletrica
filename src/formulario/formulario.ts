/** Seções do Formulário: arquivos data/formulario/*.md com cabeçalho (front matter) simples. */
export interface SecaoFormulario {
  arquivo: string;
  topicoId: string;
  titulo: string;
  /** corpo em markdown (sem o cabeçalho) */
  corpo: string;
}

/**
 * Lê o cabeçalho:
 * ---
 * topico: sistema-pu
 * titulo: Sistema por unidade (pu)
 * ---
 */
export function parseSecao(arquivo: string, texto: string): SecaoFormulario {
  const m = texto.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`${arquivo}: falta o cabeçalho --- topico/titulo ---`);
  const campos = Object.fromEntries(
    m[1]
      .split(/\r?\n/)
      .map((l) => l.match(/^\s*(\w+)\s*:\s*(.*?)\s*$/))
      .filter((x): x is RegExpMatchArray => !!x)
      .map((x) => [x[1], x[2]]),
  );
  if (!campos.topico) throw new Error(`${arquivo}: cabeçalho sem "topico"`);
  if (!campos.titulo) throw new Error(`${arquivo}: cabeçalho sem "titulo"`);
  return { arquivo, topicoId: campos.topico, titulo: campos.titulo, corpo: m[2].trim() };
}

/** Minúsculas e sem acentos, para busca. */
export function normalizar(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Todas as palavras da busca precisam aparecer no título ou no corpo. */
export function buscarSecoes(secoes: SecaoFormulario[], busca: string): SecaoFormulario[] {
  const termos = normalizar(busca).split(/\s+/).filter(Boolean);
  if (termos.length === 0) return secoes;
  return secoes.filter((s) => {
    const alvo = normalizar(`${s.titulo}\n${s.corpo}`);
    return termos.every((t) => alvo.includes(t));
  });
}

const brutos = import.meta.glob('../../data/formulario/*.md', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

export const SECOES: SecaoFormulario[] = Object.entries(brutos)
  .map(([caminho, texto]) => parseSecao(caminho.split('/').pop()!, texto))
  .sort((a, b) => a.arquivo.localeCompare(b.arquivo));

export function idSecao(topicoId: string): string {
  return `form-${topicoId}`;
}

/** Link para a seção do Formulário do tópico, ou undefined se não houver seção. */
export function linkFormulario(topicoId: string): string | undefined {
  return SECOES.some((s) => s.topicoId === topicoId) ? `#formulario?topico=${encodeURIComponent(topicoId)}` : undefined;
}
