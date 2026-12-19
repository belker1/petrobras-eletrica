---
topico: transitorios
titulo: Transitórios e Laplace
---
### Circuitos de 1ª ordem (RC, RL)
$$x(t) = x(\infty) + \left[x(0^+) - x(\infty)\right]e^{-t/\tau} \qquad \tau_{RC} = R_{th}C \qquad \tau_{RL} = \frac{L}{R_{th}}$$
- Não variam instantaneamente: **tensão no capacitor** e **corrente no indutor**.
- Em regime CC: capacitor = circuito aberto; indutor = curto-circuito.
- Após $1\tau$: 63,2% da variação; após $5\tau$: ≈ 99,3% (regime, na prática).
- Energia: $W_C = \tfrac12 C V^2$, $W_L = \tfrac12 L I^2$.

### Circuitos de 2ª ordem (RLC)
$$s^2 + 2\alpha s + \omega_0^2 = 0 \qquad \omega_0 = \frac{1}{\sqrt{LC}} \qquad \alpha_{\text{série}} = \frac{R}{2L} \qquad \alpha_{\text{paralelo}} = \frac{1}{2RC}$$

| Caso | Condição | Resposta natural |
|---|---|---|
| Superamortecido | $\alpha > \omega_0$ | $A_1 e^{s_1 t} + A_2 e^{s_2 t}$ |
| Criticamente amortecido | $\alpha = \omega_0$ | $(A_1 + A_2 t)\,e^{-\alpha t}$ |
| Subamortecido | $\alpha < \omega_0$ | $e^{-\alpha t}(B_1\cos\omega_d t + B_2 \sin\omega_d t)$, $\omega_d = \sqrt{\omega_0^2 - \alpha^2}$ |

### Laplace
| $f(t)$, $t \ge 0$ | $F(s)$ |
|---|---|
| $\delta(t)$ | $1$ |
| $u(t)$ | $1/s$ |
| $t$ | $1/s^2$ |
| $e^{-at}$ | $\dfrac{1}{s + a}$ |
| $\sin\omega t$ | $\dfrac{\omega}{s^2 + \omega^2}$ |
| $\cos\omega t$ | $\dfrac{s}{s^2 + \omega^2}$ |
| $e^{-at}\cos\omega t$ | $\dfrac{s + a}{(s + a)^2 + \omega^2}$ |

- Derivada: $\mathcal{L}\{f'\} = sF(s) - f(0^-)$. Integral: $\mathcal{L}\{\int_0^t f\} = F(s)/s$.
- Valor inicial: $f(0^+) = \lim_{s\to\infty} sF(s)$. Valor final: $f(\infty) = \lim_{s\to 0} sF(s)$ (só se os polos de $sF(s)$ estiverem no semiplano esquerdo).
- Impedâncias em $s$: $R$, $sL$, $\dfrac{1}{sC}$. Condições iniciais: indutor = $sL$ em série com fonte $L\,i(0)$; capacitor = $\dfrac{1}{sC}$ em série com fonte $\dfrac{v(0)}{s}$.
