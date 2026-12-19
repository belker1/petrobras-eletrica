---
topico: qualidade-energia
titulo: Qualidade de energia
---
### Distorção harmônica
$$THD_V = \frac{\sqrt{\sum_{h\ge2} V_h^2}}{V_1} \qquad V_{ef} = V_1\sqrt{1 + THD_V^2}$$
**Fator de potência** com corrente distorcida (tensão senoidal):
$$FP = \frac{P}{S} = \frac{I_1}{I_{ef}}\cos\varphi_1 = \frac{\cos\varphi_1}{\sqrt{1 + THD_I^2}}$$
$\cos\varphi_1$ = fator de deslocamento. Capacitor corrige o deslocamento, **não** a distorção.

### Sequência dos harmônicos (sistema equilibrado)
| Ordem | Sequência | Efeito |
|---|---|---|
| 1, 4, 7, 10… ($3k+1$) | positiva | — |
| 2, 5, 8, 11… ($3k+2$) | negativa | conjugado contrário em motores |
| 3, 6, 9… ($3k$, "triplens") | zero | **somam no neutro**: $I_N = 3I_3$ (cargas iguais); circulam no Δ |

### Ressonância com banco de capacitores
$$h_r \approx \sqrt{\frac{S_{cc}}{Q_C}}$$
Se $h_r$ cair perto de um harmônico presente (5ª, 7ª…), há amplificação → usar reator de dessintonia (filtro).

### Variações de tensão
| Fenômeno | Característica (IEEE 1159, referência) |
|---|---|
| Afundamento (*sag*) | 0,1 a 0,9 pu, de 0,5 ciclo a 1 min |
| Elevação (*swell*) | > 1,1 pu, curta duração |
| Interrupção | < 0,1 pu |
| Flutuação (*flicker*) | variações repetitivas; índices $P_{st}$ e $P_{lt}$ |

Desequilíbrio de tensão: $FD\% = \dfrac{V_2}{V_1}\times100$.

> ⚠ No Brasil os limites e definições oficiais estão no **PRODIST – Módulo 8 (ANEEL)**. Não reproduzi os valores aqui: confira na revisão vigente do módulo.
