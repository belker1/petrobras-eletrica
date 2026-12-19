---
topico: maquinas-sincronas
titulo: Máquinas síncronas
---
### Equações (por fase, $R_a$ desprezada)
$$n_s = \frac{120\,f}{p} \qquad \text{gerador: } \mathbf{E}_f = \mathbf{V} + jX_s\mathbf{I}_a \qquad \text{motor: } \mathbf{V} = \mathbf{E}_f + jX_s\mathbf{I}_a$$
$$P = \frac{3\,V_f\,E_f}{X_s}\sin\delta \qquad P_{max} = \frac{3\,V_f E_f}{X_s}\;(\delta = 90°)$$
$\delta$ = ângulo de carga (entre $E_f$ e $V$). Passar de $\delta = 90°$ → perda de sincronismo (rotor liso, regime).

### Excitação e potência reativa (curva V)
| Excitação | Gerador | Motor |
|---|---|---|
| Sobreexcitado ($E_f\cos\delta > V$) | fornece reativo (FP indutivo, "atrasado") | absorve corrente adiantada, **fornece** reativo (capacitivo) |
| Subexcitado | absorve reativo | absorve reativo (indutivo) |

Motor síncrono a vazio sobreexcitado = **compensador síncrono** (correção de FP).

### Ensaios
- Vazio: curva $E_f \times I_f$ (característica de circuito aberto).
- Curto: curva $I_a \times I_f$ (linear).
- $X_s = \dfrac{E_f(\text{vazio})}{I_a(\text{curto})}$ para a mesma $I_f$. Relação de curto-circuito: $RCC = \dfrac{I_f(V_n \text{ a vazio})}{I_f(I_n \text{ em curto})} \approx \dfrac{1}{x_s\,(\text{pu})}$.

### Polos salientes
$$P = \frac{3\,V E_f}{X_d}\sin\delta + \frac{3\,V^2}{2}\left(\frac{1}{X_q} - \frac{1}{X_d}\right)\sin 2\delta$$
A segunda parcela é o conjugado de relutância (existe mesmo sem excitação).

### Reatâncias no curto
$X''_d < X'_d < X_d$ (subtransitória, transitória, síncrona). A corrente de curto começa alta ($E/X''_d$) e decai até $E/X_d$.

### Paralelismo com a rede (sincronização)
Mesma tensão, mesma frequência, mesma sequência de fases e mesmo ângulo de fase no instante do fechamento (relé 25).
