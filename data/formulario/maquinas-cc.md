---
topico: maquinas-cc
titulo: Máquinas CC
---
### Equações
$$E_a = K\,\phi\,\omega \qquad T = K\,\phi\,I_a \qquad P_{conv} = E_a I_a = T\,\omega \qquad K = \frac{pZ}{2\pi a}$$
- Gerador: $V_t = E_a - R_a I_a$ · Motor: $V_t = E_a + R_a I_a$
- Velocidade do motor: $\omega = \dfrac{V_t - R_a I_a}{K\phi}$

### Tipos de excitação
| Tipo | Característica |
|---|---|
| Independente | campo alimentado por fonte separada; controle fácil |
| Derivação (shunt) | velocidade quase constante com a carga |
| Série | conjugado alto na partida ($T \propto I_a^2$ sem saturação); **dispara a vazio** — nunca operar sem carga |
| Composta | combina shunt e série (aditiva ou diferencial) |

### Controle de velocidade
- **Tensão de armadura** (abaixo da nominal): conjugado constante.
- **Enfraquecimento de campo** (acima da nominal): diminuir $\phi$ aumenta $\omega$; potência constante. Perder o campo em motor shunt é perigoso (disparo).
- Resistência em série com a armadura: simples, mas dissipa energia.

### Partida
Na partida $E_a = 0$: $I_{partida} = V_t / R_a$ (muito alta) → resistor de partida ou tensão reduzida.

### Outros
Reação da armadura desloca a linha neutra e enfraquece o campo → interpolos e enrolamento compensador. Perdas: cobre (armadura e campo), escovas, ferro, mecânicas.
