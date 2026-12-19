import { useMemo } from 'react';
import 'katex/dist/katex.min.css';
import { renderizarMarkdown } from '../formulario/renderizar';

/** Renderiza markdown + KaTeX de conteúdo do próprio projeto (data/formulario). */
export function Markdown({ texto }: { texto: string }) {
  const html = useMemo(() => renderizarMarkdown(texto), [texto]);
  return <div className="markdown" dangerouslySetInnerHTML={{ __html: html }} />;
}
