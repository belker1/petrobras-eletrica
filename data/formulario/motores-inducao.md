---
topico: motores-inducao
titulo: Motores de indução
---
### Velocidade e escorregamento
$$n_s = \frac{120\,f}{p}\;(\text{rpm, } p = \text{nº de polos}) \qquad s = \frac{n_s - n}{n_s} \qquad f_{\text{rotor}} = s\,f$$
Velocidades síncronas em 60 Hz: 2 polos 3600; 4 polos 1800; 6 polos 1200; 8 polos 900 rpm. Escorregamento nominal típico: 1% a 5%.

### Fluxo de potência
$$P_{ag} = P_{in} - P_{cu1} - P_{fe} \qquad P_{cu2} = s\,P_{ag} \qquad P_{mec} = (1 - s)\,P_{ag} \qquad P_{eixo} = P_{mec} - P_{\text{atrito+vent}}$$
$$T_{ind} = \frac{P_{ag}}{\omega_s} = \frac{P_{mec}}{\omega_m} \qquad \omega = \frac{2\pi n}{60} \qquad T = \frac{P}{\omega}$$
No circuito equivalente: $\dfrac{R'_2}{s} = R'_2 + R'_2\,\dfrac{1 - s}{s}$ (a 2ª parcela representa a carga mecânica).

### Conjugado
- $T \propto V^2$ (tensão a 80% → conjugado a 64%).
- Conjugado máximo **não depende** de $R_2$; o escorregamento em que ocorre sim: $s_{T_{max}} \approx \dfrac{R'_2}{X_{th} + X'_2}$. Aumentar $R_2$ (rotor bobinado) aumenta o conjugado de partida.

### Métodos de partida
| Método | Tensão no motor | Corrente de linha | Conjugado |
|---|---|---|---|
| Direta | $V$ | $I_p$ (≈ 5 a 8 × $I_n$) | $T_p$ |
| Estrela–triângulo | $V/\sqrt3$ por enrolamento | $I_p/3$ | $T_p/3$ |
| Chave compensadora (tap $k$) | $kV$ | $k^2 I_p$ | $k^2 T_p$ |
| Soft-starter | rampa de tensão | reduzida | reduzido ($\propto V^2$) |
| Inversor de frequência | $V/f$ constante | ≈ nominal | até o nominal |

Estrela–triângulo exige 6 terminais e motor ligado em Δ na tensão da rede.

### Outros
- Potência elétrica absorvida: $P = \sqrt3\,V_L I_L \cos\varphi$; no eixo: $P_{eixo} = \eta\,P$.
- 1 cv = 735,5 W · 1 hp = 745,7 W.
- Inverter o sentido de giro: trocar **duas** fases.
- Controle por inversor: abaixo da frequência nominal, $V/f$ constante (conjugado constante); acima, tensão limitada (enfraquecimento de campo, potência constante).
