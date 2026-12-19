---
topico: fluxo-carga
titulo: Fluxo de carga
---
### Tipos de barra
| Tipo | Conhecidos | Calculados | Exemplo |
|---|---|---|---|
| PQ | $P$, $Q$ | $V$, $\theta$ | barra de carga |
| PV | $P$, $\lvert V\rvert$ | $Q$, $\theta$ | barra de geração |
| Vθ (referência, *slack*) | $\lvert V\rvert$, $\theta$ | $P$, $Q$ | fecha o balanço e as perdas |

Se uma barra PV atinge o limite de reativo, passa a ser tratada como PQ.

### Matriz admitância
$Y_{ii}$ = soma das admitâncias ligadas à barra $i$ (incluindo *shunts* e metade da capacitância das linhas, modelo π). $Y_{ik} = -y_{ik}$ (admitância série entre $i$ e $k$).

### Equações de potência
$$P_i = \lvert V_i\rvert\sum_k \lvert V_k\rvert\,(G_{ik}\cos\theta_{ik} + B_{ik}\sin\theta_{ik}) \qquad Q_i = \lvert V_i\rvert\sum_k \lvert V_k\rvert\,(G_{ik}\sin\theta_{ik} - B_{ik}\cos\theta_{ik})$$

### Métodos
- **Gauss–Seidel:** simples, convergência lenta.
- **Newton–Raphson:** usa o Jacobiano; convergência quadrática (poucas iterações).
- **Desacoplado rápido:** explora o acoplamento forte P–θ e Q–V.
- **Fluxo CC (linearizado):** $\lvert V\rvert = 1$ pu, sem perdas, $R \ll X$: $P_{ik} = \dfrac{\theta_i - \theta_k}{x_{ik}}$.

### Transmissão entre duas barras (linha sem perdas, reatância $X$)
$$P = \frac{V_1 V_2}{X}\sin\delta \qquad Q_{12} = \frac{V_1^2 - V_1 V_2\cos\delta}{X}$$
Potência ativa flui no sentido do **ângulo** maior; reativa, aproximadamente no sentido da **tensão** maior.
