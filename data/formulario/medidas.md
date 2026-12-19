---
topico: medidas
titulo: Medidas elétricas e instrumentação
---
### Erros
$$\text{erro absoluto} = x_{\text{medido}} - x_{\text{verdadeiro}} \qquad \text{erro relativo} = \frac{x_{\text{medido}} - x_{\text{verdadeiro}}}{x_{\text{verdadeiro}}}$$
Classe de exatidão de instrumento analógico: erro máximo em % do **fundo de escala** → medir perto do fim da escala reduz o erro relativo.

### Ampliação de escala (galvanômetro: $R_m$, $I_m$ de fundo de escala)
$$R_{\text{shunt}} = \frac{R_m I_m}{I - I_m} \;(\text{amperímetro, em paralelo}) \qquad R_{\text{série}} = \frac{V}{I_m} - R_m \;(\text{voltímetro})$$
Amperímetro ideal: resistência nula, em série. Voltímetro ideal: resistência infinita, em paralelo. Sensibilidade do voltímetro: $1/I_m$ (Ω/V).

### Ponte de Wheatstone
No equilíbrio (galvanômetro sem corrente), produtos dos braços opostos são iguais: $R_1 R_x = R_2 R_3$ → $R_x = \dfrac{R_2 R_3}{R_1}$ (conforme a disposição dos braços no desenho).

### Valores de formas de onda
| Grandeza | Senoide | Definição |
|---|---|---|
| Valor eficaz | $V_m/\sqrt{2}$ | $\sqrt{\tfrac1T\int v^2\,dt}$ |
| Valor médio (retificado) | $2V_m/\pi$ | $\tfrac1T\int \lvert v\rvert\,dt$ |
| Fator de forma | $\approx 1{,}11$ | $V_{ef}/V_{med}$ |
| Fator de crista | $\sqrt{2}$ | $V_p/V_{ef}$ |

Sinal com harmônicos: $V_{ef} = \sqrt{V_0^2 + V_1^2 + V_2^2 + \dots}$. Instrumento "de média calibrado em eficaz" erra fora da senoide → use **true RMS**.

### Transformadores de instrumento
- **TC:** secundário nominal 5 A (ou 1 A). **Nunca abrir o secundário com o primário energizado** (sobretensão perigosa); curto-circuitar antes de retirar o instrumento.
- **TP:** secundário tipicamente 115 V ou $115/\sqrt3$ V. **Nunca curto-circuitar o secundário.**
- Carga (burden) do secundário em VA; respeitar a classe de exatidão para a carga ligada.

### Potência e energia
Trifásico com dois wattímetros: ver *Circuitos trifásicos*. Megômetro: resistência de isolamento (aplica tensão CC elevada).
