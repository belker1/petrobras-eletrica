---
topico: automacao
titulo: Controle e automação
---
### Malha fechada
$$T(s) = \frac{G(s)}{1 + G(s)H(s)}$$
Erro em regime (realimentação unitária): degrau $e_{ss} = \dfrac{1}{1 + K_p}$, $K_p = \lim_{s\to0}G(s)$; rampa $e_{ss} = \dfrac{1}{K_v}$, $K_v = \lim_{s\to0}sG(s)$.

### Respostas típicas
- 1ª ordem $\dfrac{K}{\tau s + 1}$: 63,2% em $\tau$; acomodação (2%) ≈ $4\tau$.
- 2ª ordem $\dfrac{\omega_n^2}{s^2 + 2\zeta\omega_n s + \omega_n^2}$:

$$M_p = e^{-\zeta\pi/\sqrt{1 - \zeta^2}} \qquad t_p = \frac{\pi}{\omega_n\sqrt{1 - \zeta^2}} \qquad t_s(2\%) \approx \frac{4}{\zeta\,\omega_n}$$
Estabilidade: todos os polos no semiplano esquerdo; critério de Routh–Hurwitz → nenhuma troca de sinal na 1ª coluna.

### PID
$$u(t) = K_p\,e(t) + K_i\int e\,dt + K_d\,\frac{de}{dt}$$
P sozinho deixa erro em regime (degrau, planta tipo 0); **I** elimina esse erro; **D** antecipa e amortece, mas amplifica ruído.

Ziegler–Nichols (malha fechada, ganho crítico $K_u$ e período $P_u$):

| Controlador | $K_p$ | $T_i$ | $T_d$ |
|---|---|---|---|
| P | $0{,}5\,K_u$ | — | — |
| PI | $0{,}45\,K_u$ | $P_u/1{,}2$ | — |
| PID | $0{,}6\,K_u$ | $P_u/2$ | $P_u/8$ |

### Instrumentação
- Sinal 4–20 mA (zero vivo detecta rompimento do laço): $I = 4 + 16\,\dfrac{x - x_{min}}{x_{max} - x_{min}}$ mA. Pneumático: 3–15 psi.
- HART: comunicação digital sobreposta ao 4–20 mA. Redes: Foundation Fieldbus, Profibus, Modbus.
- Pt100: 100 Ω a 0 °C ($\alpha = 0{,}00385$/°C). Termopar: efeito Seebeck (precisa compensação de junta fria).
- Válvula ar-para-abrir: falha **fechada**; ar-para-fechar: falha **aberta** (escolha pela segurança do processo).

Identificação (ISA 5.1): 1ª letra = variável (F vazão, L nível, P pressão, T temperatura, A análise); seguintes = função (I indicador, C controlador, T transmissor, E elemento primário, V válvula, S chave, A alarme). Ex.: **LIC** = controlador indicador de nível.

### CLP
Ciclo de varredura: lê entradas → executa o programa → atualiza saídas. Linguagens IEC 61131-3: Ladder (LD), Diagrama de blocos (FBD), Texto estruturado (ST), Lista de instruções (IL) e SFC (Grafcet).
