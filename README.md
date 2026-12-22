# Petrobras — Engenharia Elétrica

App pessoal de preparação para o concurso da Petrobras (Cesgranrio), ênfase Engenharia Elétrica.

## Como começar
1. Abra um terminal nesta pasta e rode `claude`.
2. Cole o conteúdo de `PROMPT_INICIAL.md`.

## Arquivos
- `CLAUDE.md`: contexto e regras que o Claude Code lê em toda sessão.
- `docs/topicos-edital.md`: conteúdo-base com pesos estimados (ajustar quando sair o edital).
- `data/topicos.json`: os 30 tópicos usados pelo app.
- `data/questoes-exemplo.json` e `data/questoes/*.json`: banco de questões autorais, com resolução.
- `data/provas/*.json`: gabaritos oficiais de provas anteriores e o tópico de cada questão (sem enunciados).
- `docs/mapa-provas-anteriores.md`: o que as provas anteriores cobraram, por tópico.

## Acesso online (servidor pessoal)
O app roda no servidor pessoal `web`, só na tailnet: `https://web.<tailnet>.ts.net:8446/`. Funciona no navegador do PC, do tablet e do celular.
A instalação e o comando de atualização estão em `SERVIDOR.md`. O app não é publicado no GitHub Pages.

**Seus dados ficam em cada navegador** (IndexedDB), não no GitHub: o progresso do PC não aparece sozinho no tablet.
Para levar o progresso de um aparelho para outro, use **Exportar backup** num e **Importar backup** no outro (Painel).
Limpar os dados do navegador apaga o progresso — exporte backups de vez em quando.

## Rodar localmente
- `npm install` e depois `npm run dev` → http://localhost:5180
- `npm test` (testes) · `npm run build` (gera `dist/`)
