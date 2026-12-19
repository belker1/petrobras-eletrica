---
topico: protecao
titulo: Proteção (relés, coordenação, TCs/TPs)
---
### Funções ANSI mais cobradas
| Código | Função |
|---|---|
| 21 | distância |
| 25 | verificação de sincronismo |
| 27 / 59 | subtensão / sobretensão |
| 32 | direcional de potência (ex.: potência reversa) |
| 46 | sequência negativa (desequilíbrio de corrente) |
| 49 | sobrecarga térmica |
| 50 / 51 | sobrecorrente instantânea / temporizada (fase) |
| 50N / 51N | sobrecorrente de neutro (residual) |
| 52 | disjuntor de corrente alternada |
| 63 | relé de pressão de gás (ex.: Buchholz do transformador) |
| 67 / 67N | sobrecorrente direcional (fase / neutro) |
| 79 | religamento |
| 81 | frequência |
| 86 | bloqueio (auxiliar de bloqueio) |
| 87 | diferencial |

### Curvas de tempo inverso (IEC 60255)
$$t = TMS\cdot\frac{k}{(I/I_s)^{\alpha} - 1}$$
| Curva | $k$ | $\alpha$ |
|---|---|---|
| Normalmente inversa (NI) | 0,14 | 0,02 |
| Muito inversa (MI) | 13,5 | 1 |
| Extremamente inversa (EI) | 80 | 2 |
| Inversa longa | 120 | 1 |

Ex.: $I/I_s = 5$ e $TMS = 0{,}1$: NI ≈ 0,43 s; MI ≈ 0,34 s; EI ≈ 0,33 s.

### Critérios de ajuste (sobrecorrente)
- **51 (pickup):** acima da maior corrente de carga (margem típica 1,2–1,5 ×) e abaixo do menor curto no fim da zona protegida.
- **50:** acima do curto no fim do trecho (para não "invadir" o próximo) e acima do inrush de transformadores.
- **Coordenação:** o relé a montante atua depois do de jusante com intervalo de coordenação típico de **0,2 a 0,4 s** (tempo do disjuntor + erros + margem).

### Diferencial (87) e distância (21)
- 87 percentual: opera quando $\lvert I_1 - I_2\rvert > k\cdot\dfrac{\lvert I_1\rvert + \lvert I_2\rvert}{2}$ (inclinação compensa erros de TC e tapes). Em transformadores: compensar relação e defasagem; bloquear por 2ª harmônica (inrush).
- 21: zona 1 ≈ 80–85% da linha (instantânea); zona 2 ≈ 120% (temporizada); zona 3 como retaguarda.

### Transformadores de instrumento
- TC de proteção (IEC): ex. **10P20** → erro composto ≤ 10% até 20 × $I_n$. A saturação do TC compromete a proteção em curtos elevados.
- Polaridade importa para 67, 87 e 32.
