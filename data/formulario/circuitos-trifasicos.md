---
topico: circuitos-trifasicos
titulo: Circuitos trifásicos
---
Sistema equilibrado, sequência positiva (ABC). $V_L$ e $I_L$ = valores de linha; $V_f$ e $I_f$ = de fase.

| Ligação | Tensões | Correntes |
|---|---|---|
| Estrela (Y) | $V_L = \sqrt{3}\,V_f$ ($V_L$ adiantada 30°) | $I_L = I_f$ |
| Triângulo (Δ) | $V_L = V_f$ | $I_L = \sqrt{3}\,I_f$ ($I_L$ atrasada 30°) |

### Potência (qualquer ligação equilibrada)
$$P = \sqrt{3}\,V_L I_L \cos\varphi = 3\,V_f I_f \cos\varphi \qquad Q = \sqrt{3}\,V_L I_L \sin\varphi \qquad S = \sqrt{3}\,V_L I_L$$
$\varphi$ é o ângulo da impedância de **fase** (não o ângulo entre $V_L$ e $I_L$).

### Equivalência Y ↔ Δ
$$Z_Y = \frac{Z_\Delta}{3}$$
Mesmas resistências $R$ e mesma $V_L$: $P_\Delta = 3\,P_Y$ (em Δ cada $R$ recebe $V_L$; em Y recebe $V_L/\sqrt{3}$).

### Método dos dois wattímetros (Aron)
$$P = W_1 + W_2 \qquad Q = \sqrt{3}\,(W_1 - W_2) \qquad \tan\varphi = \sqrt{3}\,\frac{W_1 - W_2}{W_1 + W_2}$$
Leituras: $V_L I_L\cos(30° - \varphi)$ e $V_L I_L\cos(30° + \varphi)$. O sinal de $Q$ depende de qual wattímetro é chamado $W_1$ e da sequência de fases.
- $FP = 1$: leituras iguais. $\varphi = 60°$: uma leitura é zero. $\varphi > 60°$: uma leitura fica negativa.

### Correção de FP trifásica
$$Q_C = P\,(\tan\varphi_1 - \tan\varphi_2) \qquad C_\Delta = \frac{Q_C}{3\,\omega V_L^2} \qquad C_Y = \frac{Q_C}{\omega V_L^2} = 3\,C_\Delta$$

### Carga desequilibrada em Y com neutro
Cada fase calculada separadamente: $\mathbf{I}_a = \mathbf{V}_{an}/Z_a$ etc., e $\mathbf{I}_N = \mathbf{I}_a + \mathbf{I}_b + \mathbf{I}_c$. Sem neutro, aparece tensão de deslocamento entre os pontos neutros.
