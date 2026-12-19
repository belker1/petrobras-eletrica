---
topico: circuitos-ca
titulo: Circuitos CA monofásicos
---
### Senoides e fasores
$$v(t) = V_m \cos(\omega t + \theta) \;\leftrightarrow\; \mathbf{V} = V_{ef}\angle\theta \qquad V_{ef} = \frac{V_m}{\sqrt{2}} \qquad \omega = 2\pi f$$

| Elemento | Impedância | Defasagem |
|---|---|---|
| Resistor | $Z = R$ | $V$ e $I$ em fase |
| Indutor | $Z = j\omega L = jX_L$ | $I$ atrasada 90° de $V$ |
| Capacitor | $Z = \dfrac{1}{j\omega C} = -jX_C$ | $I$ adiantada 90° de $V$ |

$Z = R + jX$, admitância $Y = 1/Z = G + jB$.

### Potências
$$\mathbf{S} = \mathbf{V}\,\mathbf{I}^* = P + jQ \qquad |S| = V I \qquad P = V I\cos\varphi \qquad Q = V I \sin\varphi$$
- $\varphi = \theta_V - \theta_I$ (ângulo da impedância). Indutivo: $Q > 0$, corrente atrasada. Capacitivo: $Q < 0$.
- Fator de potência: $FP = \cos\varphi = P/|S|$.
- $P = R I^2$ e $Q = X I^2$ (num elemento).

### Correção do fator de potência
$$Q_C = P\,(\tan\varphi_1 - \tan\varphi_2) \qquad C = \frac{Q_C}{\omega V^2} \;\;(\text{monofásico})$$
A potência ativa $P$ não muda; a corrente da fonte diminui.

### Ressonância
$$\omega_0 = \frac{1}{\sqrt{LC}} \qquad f_0 = \frac{1}{2\pi\sqrt{LC}}$$
- **Série:** $Z$ mínima ($= R$), corrente máxima. $Q = \dfrac{\omega_0 L}{R}$; banda $B = \omega_0/Q = R/L$.
- **Paralelo:** $Z$ máxima, corrente da fonte mínima. $Q = \dfrac{R}{\omega_0 L}$.

### Máxima transferência (CA)
$Z_L = Z_{th}^*$ (conjugado) → $P_{max} = \dfrac{V_{th,ef}^2}{4 R_{th}}$.
