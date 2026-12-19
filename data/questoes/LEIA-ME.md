# Banco de questões

Um arquivo JSON por tópico (`<id-do-topico>.json`), com uma lista de questões. O app adiciona as questões
novas na próxima abertura, sem mexer no histórico.

## Origem (obrigatória)

- `"origem": "autoral"` — questão criada para este app. **Sem** campo `fonte`.
- `"origem": "prova"` — questão de prova anterior. **Exige** `fonte`, no formato:
  `"Banca · Órgão Ano · Cargo · Questão N"`, por exemplo
  `"Cesgranrio · Petrobras 2014 · Engenheiro(a) de Equipamentos Júnior – Elétrica · Questão 41"`.

Nunca marque uma questão como de prova sem ter a fonte real em mãos.

## Questões de cálculo

Toda questão cujas 5 alternativas são números precisa ter a conta refeita em `src/questoes/contas.ts`.
O teste (`npm test`) confere se a alternativa marcada como correta bate com a conta (tolerância 0,8%)
e se nenhum distrator também bate.
