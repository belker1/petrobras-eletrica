# Mapa das provas anteriores

Quantas questões de **Conhecimentos Específicos** cada prova anterior dedicou a cada tópico do app.
A contagem sai dos arquivos `data/provas/*.json`: cada questão foi classificada à mão, lendo o caderno, num tópico do app.
Questões fora dos tópicos do app ficam com `topicoId: null` e aparecem em itálico na tabela.

> Os arquivos de prova guardam **só** o número da questão, a letra do gabarito oficial e o tópico.
> Nenhum enunciado é copiado: os cadernos são da banca, e o repositório é público.
> Para resolver, use o PDF do caderno na aba **Provas anteriores** (modo cartão-resposta).

## Provas usadas

| Sigla | Prova | Banca | Caderno / gabarito |
|---|---|---|---|
| TP 2026 | Transpetro – PSP Terra Nível Superior 2026.4 (11/08/2026), Ênfase 23: Engenharia Elétrica | Cesgranrio | Prova 51 |
| TP 2023 | Transpetro – PSP Terra Nível Superior 2023.2, Engenharia Elétrica | Cesgranrio | Prova 22 |
| BR 2014 | Petrobras Distribuidora – PSP 1/2014 (aplicada em 08/03/2015), Profissional Jr. – Eng. Elétrica | Cesgranrio | Prova 13 |
| BR 2010 | Petrobras Distribuidora – 02/05/2010, Profissional Jr. – Eng. Elétrica | Cesgranrio | Caderno 19 (gabarito lido da tabela de nível superior) |
| PB 2021 | Petrobras – Edital nº 1 PSP RH 2021 (aplicada em 20/02/2022), Ênfase 11: Eng. de Equipamentos – Elétrica | **Cebraspe** (certo/errado) | Caderno 658_PETROBRAS_011, gabarito definitivo |

A BR Distribuidora (2010 e 2014) não é a Petrobras, e a prova de 2021 é de outra banca. Por isso a PB 2021 fica numa coluna separada e não entra no total.

## Frequência por tópico (Conhecimentos Específicos)

| Tópico | Peso no app | TP 2026 | TP 2023 | BR 2014 | BR 2010 | Total Cesgranrio | PB 2021 (Cebraspe) |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Matemática para engenharia (álgebra linear, complexos, Laplace) | 3 | 8 | 6 |  |  | **14** (7%) | 11 |
| Controle e sinais (função de transferência, estabilidade, Z) | 3 | 6 | 7 |  |  | **13** (7%) | 3 |
| Componentes simétricas e curto-circuito | 3 | 4 | 5 | 2 | 2 | **13** (7%) | 3 |
| *Gestão, licitações e engenharia econômica* (fora do app) | — |  | 1 | 6 | 6 | **13** (7%) |  |
| *Setor elétrico, planejamento e regulação* (fora do app) | — |  |  | 6 | 6 | **12** (6%) |  |
| Geração, transmissão e distribuição | 2 | 1 | 2 | 3 | 5 | **11** (6%) | 3 |
| Motores de indução | 3 | 2 | 3 | 2 | 3 | **10** (5%) | 4 |
| *Termodinâmica e máquinas térmicas/fluxo* (fora do app) | — |  |  | 5 | 4 | **9** (5%) | 7 |
| Instalações BT (NBR 5410) | 3 | 3 | 3 | 1 | 1 | **8** (4%) | 4 |
| Proteção (relés, coordenação, TCs/TPs) | 3 | 2 | 3 | 2 | 1 | **8** (4%) | 3 |
| Circuitos trifásicos | 3 | 4 | 1 | 2 |  | **7** (4%) | 3 |
| Medidas elétricas e instrumentação | 2 | 3 | 3 |  | 1 | **7** (4%) |  |
| Sistema por unidade (pu) | 3 | 3 | 3 |  | 1 | **7** (4%) | 4 |
| Aterramento e SPDA | 2 |  | 2 | 1 | 3 | **6** (3%) |  |
| Transformadores | 3 | 3 | 2 | 1 |  | **6** (3%) | 3 |
| Circuitos CA monofásicos (fasores, potência, FP) | 3 | 2 | 2 | 1 |  | **5** (3%) | 2 |
| Eletromagnetismo e circuitos magnéticos | 2 | 2 |  | 1 | 2 | **5** (3%) | 3 |
| Eletrônica de potência e acionamentos | 2 |  | 1 | 3 | 1 | **5** (3%) | 3 |
| NR-10 | 2 | 1 | 1 | 1 | 2 | **5** (3%) |  |
| Transitórios e Laplace | 2 | 2 | 2 | 1 |  | **5** (3%) |  |
| Circuitos CC (Thévenin, Norton, superposição) | 3 | 2 | 1 |  | 1 | **4** (2%) | 2 |
| Máquinas síncronas | 2 | 1 | 1 | 1 | 1 | **4** (2%) | 3 |
| Controle e automação | 2 |  |  | 3 |  | **3** (2%) | 4 |
| *Eficiência energética* (fora do app) | — |  |  | 1 | 2 | **3** (2%) |  |
| *Tarifação e demanda* (fora do app) | — |  |  | 1 | 2 | **3** (2%) |  |
| Máquinas CC | 1 |  | 1 |  | 1 | **2** (1%) | 1 |
| Fluxo de carga | 2 |  |  | 1 |  | **1** (1%) |  |
| Qualidade de energia | 2 | 1 |  |  |  | **1** (1%) |  |
| Eletrônica analógica | 2 |  |  |  |  | **0** (0%) | 4 |
| **Total** | | 50 | 50 | 45 | 45 | **190** | 70 |

## O que isso mudou no app

- **Novos tópicos (peso 3):**
  - *Matemática para engenharia*: álgebra linear, números complexos, Laplace, vetores.
  - *Controle e sinais*: função de transferência, estabilidade, espaço de estados, transformada Z, Bode.
  - Somados, são 26–28% das específicas nas duas provas da Transpetro, a banca e o formato mais próximos do concurso atual.
  - Não aparecem nas provas da BR Distribuidora.
- **Pesos revisados:**
  - GTD sobe para 2: cai em todas as provas.
  - NBR 14039 e áreas classificadas descem para 1: não apareceram em nenhuma das 5 provas.
  - Eletrônica digital e luminotécnica já tinham peso 1 e também não apareceram.
  - Os pesos vêm de `data/topicos.json`. Ao abrir o app, o peso dos tópicos já existentes é atualizado; domínio e histórico não mudam.
- **Assuntos fora do app** (setor elétrico, gestão/licitações, termodinâmica, tarifação, eficiência energética):
  - Caíram muito nas provas da BR Distribuidora e quase nada na Transpetro.
  - Ficaram fora até haver sinal de que o edital da Petrobras os cobra.
  - Nas provas anteriores, contam na nota mas não no domínio.

## Critérios e limitações

- A classificação é um julgamento pessoal. Uma questão que mistura assuntos foi para o tópico do **cálculo principal**: por exemplo, a sequência zero de um transformador foi para componentes simétricas.
- *Controle e sinais* (tópico novo) é diferente de *Controle e automação* (CLP, ladder, comandos).
- No PDF do gabarito BR 2010, o texto vem com a fonte embaralhada. A coluna de Engenharia Elétrica foi lida na imagem da página e conferida decodificando a fonte: as 45 letras batem.
- Questão anulada pela banca (gabarito `X`) fica fora da nota e do domínio.
