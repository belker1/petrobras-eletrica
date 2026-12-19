---
topico: circuitos-cc
titulo: Circuitos CC
---
### Leis básicas
$$V = R\,I \qquad P = V I = R I^2 = \frac{V^2}{R} \qquad R = \rho\,\frac{L}{A} \qquad R_T = R_0\,[1 + \alpha\,(T - T_0)]$$

- **LKC (nós):** $\sum I_{\text{entram}} = \sum I_{\text{saem}}$. **LKT (malhas):** $\sum V = 0$ ao longo de uma malha fechada.
- **Série:** $R_{eq} = R_1 + R_2 + \dots$ · **Paralelo:** $\dfrac{1}{R_{eq}} = \dfrac{1}{R_1} + \dfrac{1}{R_2} + \dots$; dois resistores: $R_{eq} = \dfrac{R_1 R_2}{R_1 + R_2}$

### Divisores
$$V_k = V\,\frac{R_k}{R_1 + R_2 + \dots} \qquad I_1 = I\,\frac{R_2}{R_1 + R_2} \;\;(\text{dois ramos em paralelo})$$

### Thévenin, Norton e máxima transferência
- $V_{th} = V_{\text{circuito aberto}}$, $I_N = I_{\text{curto}}$, $R_{th} = R_N = \dfrac{V_{th}}{I_N}$
- Sem fontes dependentes: $R_{th}$ = resistência vista dos terminais com as fontes independentes **anuladas** (fonte de tensão → curto; fonte de corrente → aberto).
- Com fontes dependentes: aplique uma fonte de teste $V_x$ e calcule $R_{th} = V_x / I_x$.
- Máxima potência na carga: $R_L = R_{th}$, com $P_{max} = \dfrac{V_{th}^2}{4\,R_{th}}$ (rendimento de 50%).

### Superposição
Resposta total = soma das respostas a cada fonte **independente** agindo sozinha (as outras anuladas). Vale para tensões e correntes, **não** para potência.

### Transformação Δ ↔ Y
$$R_Y = \frac{R_a R_b}{R_a + R_b + R_c} \qquad R_\Delta = \frac{R_1 R_2 + R_2 R_3 + R_3 R_1}{R_{\text{oposto}}}$$
Resistências iguais: $R_Y = R_\Delta / 3$.

### Fontes reais
Fonte de tensão $V$ com $R_s$ em série ⇔ fonte de corrente $I = V/R_s$ com $R_s$ em paralelo.
