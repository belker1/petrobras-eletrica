---
topico: eletronica-potencia
titulo: Eletrônica de potência e acionamentos
---
### Retificadores não controlados (diodos ideais, carga resistiva)
| Retificador | Tensão média na carga |
|---|---|
| Monofásico meia onda | $V_{dc} = \dfrac{V_m}{\pi} \approx 0{,}45\,V_{ef}$ |
| Monofásico onda completa (ponte ou center-tap) | $V_{dc} = \dfrac{2V_m}{\pi} \approx 0{,}9\,V_{ef}$ |
| Trifásico meia onda (3 pulsos) | $V_{dc} = \dfrac{3\sqrt3}{2\pi}\,V_{m,fase} \approx 1{,}17\,V_{f,ef}$ |
| Trifásico em ponte (6 pulsos) | $V_{dc} = \dfrac{3\sqrt2}{\pi}\,V_{L,ef} \approx 1{,}35\,V_{L,ef}$ |

### Retificadores controlados (tiristores, ângulo de disparo $\alpha$, corrente contínua na carga)
| Retificador | Tensão média |
|---|---|
| Ponte monofásica totalmente controlada | $V_{dc} = \dfrac{2V_m}{\pi}\cos\alpha \approx 0{,}9\,V_{ef}\cos\alpha$ |
| Ponte trifásica totalmente controlada | $V_{dc} \approx 1{,}35\,V_{L,ef}\cos\alpha$ |
| Meia onda monofásico, carga **resistiva** | $V_{dc} = \dfrac{V_m}{2\pi}(1 + \cos\alpha)$ |
| Ponte monofásica semicontrolada | $V_{dc} = \dfrac{V_m}{\pi}(1 + \cos\alpha)$ |

Ponte totalmente controlada com $\alpha > 90°$: $V_{dc} < 0$ → opera como **inversor** (devolve energia à rede).

### Conversores CC–CC (modo contínuo, ideais, razão cíclica $D$)
$$\text{Buck: } V_o = D\,V_i \qquad \text{Boost: } V_o = \frac{V_i}{1 - D} \qquad \text{Buck-boost: } V_o = -\frac{D}{1 - D}\,V_i$$

### Harmônicos de conversores
Retificador de $p$ pulsos: harmônicos de corrente no lado CA de ordem $h = kp \pm 1$ (6 pulsos: 5ª, 7ª, 11ª, 13ª…); ondulação no lado CC com frequência $p\,f$.

### Inversores e acionamentos
- PWM senoidal: índice de modulação $m_a = V_{ref}/V_{tri}$; região linear $m_a \le 1$; pico da fundamental de fase $= m_a\,V_{dc}/2$.
- Inversor de frequência: $V/f$ constante até a frequência nominal; acima, enfraquecimento de campo.
- Dispositivos: diodo; SCR (liga pelo gatilho, desliga quando a corrente cai abaixo da de manutenção); GTO; IGBT (média/alta potência); MOSFET (alta frequência).
