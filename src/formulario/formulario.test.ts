import { describe, expect, it } from 'vitest';
import topicosJson from '../../data/topicos.json';
import { buscarSecoes, normalizar, parseSecao, SECOES } from './formulario';
import { renderizarMarkdown } from './renderizar';

describe('parseSecao', () => {
  it('lê cabeçalho e corpo (LF e CRLF)', () => {
    const s = parseSecao('x.md', '---\ntopico: sistema-pu\ntitulo: Sistema pu\n---\n\nCorpo $x$\n');
    expect(s).toEqual({ arquivo: 'x.md', topicoId: 'sistema-pu', titulo: 'Sistema pu', corpo: 'Corpo $x$' });
    expect(parseSecao('y.md', '---\r\ntopico: a\r\ntitulo: B\r\n---\r\nC').corpo).toBe('C');
  });

  it('erro claro sem cabeçalho ou campos', () => {
    expect(() => parseSecao('x.md', 'sem cabeçalho')).toThrow(/x\.md/);
    expect(() => parseSecao('x.md', '---\ntitulo: T\n---\n')).toThrow(/topico/);
  });
});

describe('busca', () => {
  const secoes = [
    { arquivo: 'a.md', topicoId: 'a', titulo: 'Motores de indução', corpo: 'Escorregamento $s$' },
    { arquivo: 'b.md', topicoId: 'b', titulo: 'Sistema pu', corpo: 'Impedância base' },
  ];
  it('ignora acentos e maiúsculas; exige todas as palavras', () => {
    expect(normalizar('Indução')).toBe('inducao');
    expect(buscarSecoes(secoes, 'INDUCAO').map((s) => s.topicoId)).toEqual(['a']);
    expect(buscarSecoes(secoes, 'impedancia base').map((s) => s.topicoId)).toEqual(['b']);
    expect(buscarSecoes(secoes, 'impedancia motor')).toEqual([]);
    expect(buscarSecoes(secoes, '  ')).toHaveLength(2);
  });
});

describe('conteúdo de data/formulario', () => {
  const ids = new Set((topicosJson as { id: string }[]).map((t) => t.id));

  it('existe ao menos uma seção', () => {
    expect(SECOES.length).toBeGreaterThan(0);
  });

  it.each(SECOES.map((s) => [s.arquivo, s] as const))('%s aponta para tópico existente (um arquivo por tópico)', (_, s) => {
    expect(ids.has(s.topicoId)).toBe(true);
    expect(SECOES.filter((x) => x.topicoId === s.topicoId)).toHaveLength(1);
  });

  it.each(SECOES.map((s) => [s.arquivo, s] as const))('%s: todas as fórmulas renderizam no KaTeX', (_, s) => {
    const html = renderizarMarkdown(s.corpo, true);
    expect(html).not.toContain('katex-error');
    // nenhum $ sobrando = nenhuma fórmula deixou de ser reconhecida
    expect(html.replace(/<annotation[\s\S]*?<\/annotation>/g, '')).not.toContain('$');
  });
});

describe('markdown bem formado', () => {
  it.each(SECOES.map((s) => [s.arquivo, s] as const))('%s: nenhuma linha de texto colada logo abaixo de tabela', (_, s) => {
    const linhas = s.corpo.split(/\r?\n/);
    const coladas = linhas.filter((l, i) => i > 0 && linhas[i - 1].startsWith('|') && l.trim() !== '' && !l.startsWith('|'));
    expect(coladas).toEqual([]);
  });
});
