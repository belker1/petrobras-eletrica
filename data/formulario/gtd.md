---
topico: gtd
titulo: Geração, transmissão e distribuição
---
### Linhas de transmissão
| Modelo | Comprimento aproximado | Representação |
|---|---|---|
| Curta | < 80 km | só impedância série |
| Média | ≈ 80 a 240 km | π nominal (capacitância metade em cada extremo) |
| Longa | > 240 km | parâmetros distribuídos |

$$Z_c = \sqrt{\frac{z}{y}} \qquad \gamma = \sqrt{z\,y} \qquad SIL = \frac{V_L^2}{Z_c}$$
- Carregada no SIL: perfil de tensão plano. Acima: tensão cai; abaixo: sobe.
- **Efeito Ferranti:** linha longa a vazio → tensão no receptor maior que no emissor.
- Perdas: $P_{\text{perdas}} = \dfrac{R\,P^2}{V^2\cos^2\varphi}$ → elevar a tensão reduz perdas com $1/V^2$.
- Transposição equilibra as reatâncias das fases; condutores múltiplos (feixe) reduzem reatância e efeito corona.

### Geração
- Hidráulica: $P = \rho\,g\,Q\,H\,\eta \approx 9{,}81\,Q\,H\,\eta$ (kW, com $Q$ em m³/s e $H$ em m).
- Eólica: $P = \tfrac12\,\rho\,A\,v^3\,C_p$, com $C_p \le 16/27 \approx 0{,}593$ (limite de Betz).

### Fatores de carga e demanda
| Fator | Definição |
|---|---|
| Demanda | $\dfrac{\text{demanda máxima}}{\text{potência instalada}} \le 1$ |
| Carga | $\dfrac{\text{demanda média}}{\text{demanda máxima}} \le 1$ |
| Diversidade | $\dfrac{\sum \text{demandas máximas individuais}}{\text{demanda máxima do conjunto}} \ge 1$ |
| Simultaneidade (coincidência) | inverso da diversidade |

### Distribuição
Tensões usuais no Brasil: primária 13,8 kV e 34,5 kV; secundária 380/220 V e 220/127 V (varia por concessionária).
