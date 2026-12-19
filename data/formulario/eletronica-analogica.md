---
topico: eletronica-analogica
titulo: Eletrônica analógica
---
### Diodo
$$I_D = I_S\left(e^{V_D/(n V_T)} - 1\right) \qquad V_T = \frac{kT}{q} \approx 25{,}9\ \text{mV (300 K)}$$
Modelo prático: $V_D \approx 0{,}7$ V (Si), $0{,}3$ V (Ge). Zener em ruptura reversa: tensão $\approx V_Z$ (regulador).

### Transistor bipolar (BJT)
$$I_C = \beta I_B \qquad I_E = I_C + I_B = (\beta + 1)\,I_B \qquad \alpha = \frac{\beta}{\beta + 1} \qquad g_m = \frac{I_C}{V_T}$$
| Região | Junção BE | Junção BC | Uso |
|---|---|---|---|
| Corte | reversa | reversa | chave aberta |
| Ativa | direta | reversa | amplificador |
| Saturação | direta | direta | chave fechada ($V_{CE,sat}\approx 0{,}2$ V) |

### MOSFET (canal N, enriquecimento)
Saturação ($V_{DS} \ge V_{GS} - V_t$): $I_D = \dfrac{k_n}{2}\,(V_{GS} - V_t)^2$. Corte: $V_{GS} < V_t$.

### Amplificador operacional ideal
Ganho infinito, $I_+ = I_- = 0$ e, com realimentação negativa, $V_+ = V_-$ (curto-circuito virtual).

| Configuração | Saída |
|---|---|
| Inversor | $v_o = -\dfrac{R_f}{R_1}\,v_i$ |
| Não inversor | $v_o = \left(1 + \dfrac{R_f}{R_1}\right) v_i$ |
| Seguidor de tensão | $v_o = v_i$ |
| Somador inversor | $v_o = -R_f\left(\dfrac{v_1}{R_1} + \dfrac{v_2}{R_2} + \dots\right)$ |
| Diferencial (resistores casados) | $v_o = \dfrac{R_f}{R_1}\,(v_2 - v_1)$ |
| Integrador | $v_o = -\dfrac{1}{RC}\displaystyle\int v_i\,dt$ |
| Derivador | $v_o = -RC\,\dfrac{dv_i}{dt}$ |

Real: produto ganho × banda constante; slew rate limita $f_{max} = \dfrac{SR}{2\pi V_p}$.

### Outros
- Filtro RC de 1ª ordem: $f_c = \dfrac{1}{2\pi RC}$ (−3 dB).
- Decibéis: $20\log(V_2/V_1)$, $10\log(P_2/P_1)$.
- Ripple com filtro capacitivo: $V_r \approx \dfrac{I}{fC}$ (meia onda), $\dfrac{I}{2fC}$ (onda completa).
