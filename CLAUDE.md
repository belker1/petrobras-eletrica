# Petrobras — Engenharia Elétrica (app de preparação)

## O que é este projeto
App web pessoal de estudo para o concurso da Petrobras (nível superior, ênfase Engenharia Elétrica).
Banca esperada: **Cesgranrio** (múltipla escolha, 5 alternativas A–E). Usuário único, roda localmente no Windows.

## Regras de trabalho
- Responda e escreva a interface sempre em **português do Brasil**.
- Antes de mudanças grandes, apresente um plano curto e espere o OK.
- Trabalhe em passos pequenos; ao fim de cada passo rode `npm run build` e os testes.
- Não apague dados do usuário (`localStorage`/IndexedDB) sem perguntar. Mudou o formato? Escreva migração.
- **Questões:** nunca atribua uma questão a uma prova oficial ("Cesgranrio 2018", etc.) sem fonte real.
  Questões criadas por você têm `origem: "autoral"`. Toda questão de cálculo deve ter a conta conferida
  (rode o cálculo, não estime) e resolução comentada passo a passo.
- Normas citadas (NBR 5410, NBR 14039, NR-10, IEC 60079) devem ser referidas pelo número e item quando possível;
  se não tiver certeza do item, diga isso na resolução.

## Stack
- Vite + React + TypeScript, CSS simples (sem framework pesado).
- Persistência local: IndexedDB (via `idb`) com export/import em JSON para backup.
- Testes: Vitest para a lógica (repetição espaçada, cálculo de domínio, priorização).
- Sem backend, sem login.

## Estrutura de pastas
```
data/        sementes: topicos.json, questoes/, provas/ (só gabarito + tópico, sem enunciado)
docs/        topicos-edital.md (conteúdo-base), decisões de design
src/
  domain/    tipos, regras de domínio, repetição espaçada, priorização (puro, testável)
  store/     persistência IndexedDB + export/import
  pages/     Painel, Plano, Questoes, Simulado, Erros, Formulario
  components/
```

## Modelo de dados (resumo)
- `Topico { id, area, nome, peso (1–3), dominio (0–100), ultimoEstudo? }`
- `Questao { id, topicoId, enunciado, alternativas[5], correta (0–4), resolucao, dificuldade (1–3), origem ("autoral"|"prova"), fonte? }`
- `Tentativa { questaoId, data, acertou, tempoSeg, modo ("treino"|"simulado") }`
- `Card { id, questaoId?, frente, verso, intervaloDias, proximaRevisao }`

## Lógica central (o que liga o app)
1. **Domínio do tópico** = média ponderada das últimas 20 tentativas do tópico (mais recentes pesam mais).
2. **Prioridade** = `peso × (100 − dominio)`, com bônus para tópicos sem estudo há mais de 7 dias.
   O Painel mostra os 3 tópicos de maior prioridade; o Plano monta o ciclo a partir dela.
3. **Errou uma questão** → vai para o Caderno de Erros e gera um card de revisão.
4. **Repetição espaçada**: intervalos 1 → 3 → 7 → 21 → 45 dias; errou na revisão, volta para 1.

## Abas
1. Painel — domínio por tópico/área, top 3 prioridades, streak, contagem regressiva (data da prova editável).
2. Plano — ciclo de estudos (não calendário rígido), blocos de 50 min, reordenado pela prioridade.
3. Questões — banco com filtros (área, tópico, dificuldade, origem); modo treino com resolução imediata.
4. Simulado — N questões cronometradas, correção só no fim, relatório por tópico.
5. Provas anteriores — cartão-resposta: resolve pelo PDF, o app corrige pelo gabarito oficial e lança por tópico.
6. Erros & Flashcards — revisões do dia.
7. Formulário — fórmulas e tabelas de consulta rápida (markdown + KaTeX).
