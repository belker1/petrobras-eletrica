# Provas anteriores (gabarito + tópico)

Cada arquivo descreve **uma prova real**: banca, órgão, ano, cargo, caderno, tempo oficial e, para cada questão:

```json
{ "n": 51, "gabarito": "B", "topicoId": "maquinas-sincronas" }
```

- `gabarito`: letra do gabarito oficial. Pode ser `A`–`E` (Cesgranrio), `C`/`E` (Cebraspe) ou `X` (anulada).
- `topicoId`: tópico do app, conforme `data/topicos.json`. Use `null` quando o assunto está fora dos tópicos do app: a questão conta na nota, mas não no domínio.
- `especificosDe`: número da primeira questão de Conhecimentos Específicos.

**Nunca copie o enunciado nem as alternativas para cá.** O repositório é público e os cadernos são da banca.
O usuário resolve pelo PDF, e o app só confere a letra.

Para incluir uma prova nova:

1. Confira a letra de cada questão no gabarito **oficial** da banca. Prefira o definitivo, que já considera os recursos.
2. Classifique cada questão num tópico.
3. Rode `npm test`: o teste confere numeração, letras válidas e tópicos existentes.
4. Atualize `docs/mapa-provas-anteriores.md`.
