import { Marked } from 'marked';
import markedKatex from 'marked-katex-extension';

function criar(throwOnError: boolean) {
  // nonStandard: aceita $…$ colado em pontuação, ex.: "($Z_b$)"
  return new Marked(markedKatex({ throwOnError, nonStandard: true, output: 'html' }), { gfm: true });
}

const normal = criar(false);
const estrito = criar(true);

/**
 * Markdown + fórmulas ($…$ e $$…$$) → HTML.
 * O conteúdo vem só dos arquivos do próprio projeto (data/formulario), não de terceiros.
 * `estrito` lança erro em fórmula inválida (usado nos testes).
 */
export function renderizarMarkdown(md: string, estritoKatex = false): string {
  return (estritoKatex ? estrito : normal).parse(md, { async: false }) as string;
}
