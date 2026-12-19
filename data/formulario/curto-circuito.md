---
topico: curto-circuito
titulo: Componentes simétricas e curto-circuito
---
### Operador $a$
$$a = 1\angle120° = -\tfrac12 + j\tfrac{\sqrt3}{2} \qquad a^2 = 1\angle240° \qquad 1 + a + a^2 = 0 \qquad a^3 = 1$$

### Transformação (fase $a$ como referência)
$$V_0 = \tfrac13(V_a + V_b + V_c) \qquad V_1 = \tfrac13(V_a + aV_b + a^2V_c) \qquad V_2 = \tfrac13(V_a + a^2V_b + aV_c)$$
$$V_a = V_0 + V_1 + V_2 \qquad V_b = V_0 + a^2V_1 + aV_2 \qquad V_c = V_0 + aV_1 + a^2V_2$$
Corrente de neutro: $I_N = 3I_0$. Sistema equilibrado só tem sequência positiva.

### Faltas (pré-falta $E = 1$ pu, impedância de falta $Z_f$)
| Falta | Componentes | Corrente de falta |
|---|---|---|
| Trifásica | só sequência positiva | $I_f = \dfrac{E}{Z_1 + Z_f}$ |
| Fase–terra (fase $a$) | $I_1 = I_2 = I_0 = \dfrac{E}{Z_1 + Z_2 + Z_0 + 3Z_f}$ | $I_f = 3I_0$ |
| Fase–fase ($b$–$c$) | $I_1 = -I_2 = \dfrac{E}{Z_1 + Z_2 + Z_f}$, $I_0 = 0$ | $\lvert I_f\rvert = \sqrt3\,\lvert I_1\rvert$ |
| Fase–fase–terra ($b$–$c$–terra) | $I_1 = \dfrac{E}{Z_1 + Z_2\parallel(Z_0 + 3Z_f)}$ | terra: $3I_0$ |

Na falta fase–fase–terra: $I_2 = -I_1\dfrac{Z_0 + 3Z_f}{Z_2 + Z_0 + 3Z_f}$ e $I_0 = -I_1\dfrac{Z_2}{Z_2 + Z_0 + 3Z_f}$.

### Redes de sequência
- Linhas: $Z_1 = Z_2$; $Z_0$ maior (tipicamente 2 a 4 × $Z_1$).
- Geradores: $Z_1$ = reatância subtransitória $X''_d$ (para o primeiro ciclo); $Z_2 \approx X''_d$; neutro aterrado por $Z_n$ → aparece $3Z_n$ na sequência zero.
- Transformadores na **sequência zero**:

| Ligação | Sequência zero |
|---|---|
| Yn – Yn | passa de um lado ao outro |
| Yn – Δ | lado Yn ligado à referência (terra); lado Δ isolado |
| Y (isolado) – Δ ou Y – Y | não passa (circuito aberto) |
| Δ – Δ | não passa |

Δ–Y desloca de ±30° as sequências positiva e negativa (sentidos opostos).

### Potência de curto-circuito
$$S_{cc} = \sqrt3\,V_n\,I_{cc} \qquad Z_{\text{rede}} = \frac{V_n^2}{S_{cc}} \qquad I_{cc,\text{trafo}} \approx \frac{I_n}{z_{pu}}$$
Ex.: transformador 1000 kVA, 380 V, $z = 5\%$: $I_n \approx 1519$ A e $I_{cc} \approx 30{,}4$ kA (desprezando a impedância da rede).

A corrente de curto real é **assimétrica** (componente CC que decai com $X/R$) — importa para a capacidade de interrupção dos disjuntores.
