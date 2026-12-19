Leia o CLAUDE.md, docs/topicos-edital.md e os arquivos em data/. Eles descrevem o app de preparação para o concurso da Petrobras (Engenharia Elétrica) que vamos construir juntos.

Objetivo desta primeira sessão: entregar a v0.1 funcionando localmente.

1. Primeiro me mostre um plano curto (pastas, dependências, ordem de implementação) e espere meu OK.
2. Crie o projeto Vite + React + TypeScript nesta pasta, sem apagar CLAUDE.md, docs/ e data/.
3. Implemente em src/domain/ a lógica pura com testes Vitest:
   - cálculo de domínio por tópico (últimas 20 tentativas, recentes pesam mais);
   - prioridade = peso × (100 − domínio) + bônus para tópico parado há mais de 7 dias;
   - repetição espaçada 1 → 3 → 7 → 21 → 45 dias (errou, volta para 1).
4. Persistência em IndexedDB carregando data/topicos.json e data/questoes-exemplo.json na primeira execução, com botões de exportar e importar backup em JSON.
5. Telas da v0.1: Painel (domínio por área + top 3 prioridades + contagem regressiva com data editável) e Questões (modo treino com filtros, resolução após responder, erro vai para o caderno de erros). Deixe as outras abas como esqueleto navegável.
6. Rode `npm run build` e `npm test`, corrija o que falhar e me diga como abrir (`npm run dev`).

Interface e textos em português do Brasil. Visual limpo, legível, com modo escuro. Ao final, liste o que ficou para a v0.2 (Simulado, Plano, Flashcards, Formulário).
