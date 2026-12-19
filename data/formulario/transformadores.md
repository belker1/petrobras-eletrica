---
topico: transformadores
titulo: Transformadores
---
### Transformador ideal
$$a = \frac{N_1}{N_2} = \frac{V_1}{V_2} = \frac{I_2}{I_1} \qquad Z'_2 = a^2 Z_2 \;\;(\text{impedância do secundário referida ao primário})$$

### Circuito equivalente e ensaios
Ramo série: $R_1 + jX_1$ e $R'_2 + jX'_2$. Ramo paralelo (magnetização): $R_c \parallel jX_m$.

| Ensaio | Como | Mede | Fornece |
|---|---|---|---|
| A vazio (circuito aberto) | lado de **BT**, tensão nominal, AT aberta | $P_0$, $I_0$ | perdas no **ferro**; $R_c$, $X_m$ |
| Curto-circuito | lado de **AT**, corrente nominal, BT em curto, tensão reduzida $V_{cc}$ | $P_{cc}$, $V_{cc}$ | perdas no **cobre** nominais; $R_{eq}$, $X_{eq}$ |

$$Z_{eq} = \frac{V_{cc}}{I_n} \qquad R_{eq} = \frac{P_{cc}}{I_n^2} \qquad X_{eq} = \sqrt{Z_{eq}^2 - R_{eq}^2} \qquad z\% = \frac{V_{cc}}{V_n}\times100$$
Corrente de curto nos terminais (fonte infinita): $I_{cc} = \dfrac{I_n}{z_{pu}}$. Ex.: $z = 5\%$ → $I_{cc} = 20\,I_n$.

### Rendimento
$$\eta = \frac{P_s}{P_s + P_{fe} + x^2 P_{cu,n}} \qquad P_s = x\,S_n \cos\varphi \qquad x = \frac{\text{carga}}{\text{carga nominal}}$$
Rendimento **máximo** quando perdas no cobre = perdas no ferro: $x = \sqrt{P_{fe}/P_{cu,n}}$. Perdas no ferro ≈ constantes; no cobre ∝ $I^2$.

### Regulação
$$R\% = \frac{V_{\text{vazio}} - V_{\text{carga}}}{V_{\text{carga}}}\times100 \;\approx\; (r_{pu}\cos\varphi + x_{pu}\sin\varphi)\times100 \;\;(\text{carga nominal, indutiva})$$
Carga capacitiva pode dar regulação negativa ($\sin\varphi < 0$).

### Trifásicos
- Grupo de ligação (ex.: **Dyn1**, **Dyn11**): letra maiúscula = AT, minúscula = BT, número × 30° = defasagem da BT em relação à AT (relógio).
- Ligação Δ–Y: a relação entre tensões **de linha** é $\sqrt3\,N_2/N_1$, com defasagem de 30°.
- Δ em um dos lados: circula a 3ª harmônica e bloqueia sequência zero entre os lados.
- **Paralelismo:** mesma relação de transformação, mesmo grupo/defasagem (mesma polaridade e sequência) e impedâncias percentuais próximas (divisão de carga ∝ $1/z\%$).

### Outros
- Autotransformador: potência nominal equivalente maior que a de um transformador de dois enrolamentos do mesmo tamanho; sem isolação galvânica.
- Corrente de energização (inrush): transitória, várias vezes $I_n$, rica em 2ª harmônica (usada para bloquear o relé 87).
