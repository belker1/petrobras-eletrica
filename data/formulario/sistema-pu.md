---
topico: sistema-pu
titulo: Sistema por unidade (pu)
---
Escolhem-se **duas** grandezas de base — normalmente $S_b$ (trifásica, igual em todo o sistema) e $V_b$ (de linha, em uma zona). As demais saem delas:

$$Z_b = \frac{V_b^2}{S_b} \qquad I_b = \frac{S_b}{\sqrt3\,V_b} \qquad x_{pu} = \frac{x_{\text{real}}}{x_{\text{base}}}$$

Ex.: $S_b = 100$ MVA, $V_b = 13{,}8$ kV → $Z_b = 13{,}8^2/100 = 1{,}9044\ \Omega$ e $I_b = \dfrac{100\times10^6}{\sqrt3\cdot 13{,}8\times10^3} \approx 4184$ A.

### Mudança de base
$$Z_{pu,\text{novo}} = Z_{pu,\text{velho}}\left(\frac{V_{b,\text{velho}}}{V_{b,\text{novo}}}\right)^2 \frac{S_{b,\text{novo}}}{S_{b,\text{velho}}}$$
Ex.: gerador com $X = 0{,}2$ pu (13,8 kV; 50 MVA) na base 13,2 kV; 100 MVA: $0{,}2\,(13{,}8/13{,}2)^2(100/50) \approx 0{,}437$ pu.

### Transformadores e zonas
- A tensão de base muda de uma zona para outra **na relação de transformação** do transformador.
- Com essas bases, a impedância do transformador em pu é a **mesma** vista de qualquer lado (e o transformador ideal some do diagrama).
- Dados de placa ($z\%$) estão na base nominal do próprio equipamento → converter para a base do sistema.

### Propriedades úteis
- Em pu, as fórmulas trifásicas ficam iguais às monofásicas: $S_{pu} = V_{pu}\,I_{pu}^*$ (o $\sqrt3$ some).
- Valores típicos em pu ficam numa faixa estreita (ex.: transformadores 0,04–0,12 pu) → ajuda a detectar erros.
- Corrente de curto trifásico com $E = 1$ pu: $I_{cc,pu} = 1/Z_{th,pu}$; potência de curto $S_{cc} = S_b/Z_{th,pu}$.
