---
topico: eletronica-digital
titulo: Eletrônica digital
---
### Álgebra booleana
| Lei | Forma |
|---|---|
| De Morgan | $\overline{A\cdot B} = \overline{A} + \overline{B}$ · $\overline{A + B} = \overline{A}\cdot\overline{B}$ |
| Absorção | $A + AB = A$ · $A(A + B) = A$ |
| Redundância | $A + \overline{A}B = A + B$ |
| XOR | $A \oplus B = A\overline{B} + \overline{A}B$ |

NAND e NOR são portas **universais** (montam qualquer função). Simplificação: mapa de Karnaugh (agrupar 1, 2, 4, 8… células adjacentes).

### Sistemas de numeração
- Binário ↔ hexadecimal: grupos de 4 bits. Octal: grupos de 3.
- Complemento de 2 com $n$ bits: faixa de $-2^{n-1}$ a $2^{n-1} - 1$. Negativo = inverter os bits e somar 1.

### Sequenciais
| Flip-flop | Comportamento |
|---|---|
| D | $Q^+ = D$ |
| T | $T = 1$ inverte; $T = 0$ mantém |
| JK | 00 mantém · 01 reset · 10 set · 11 inverte (toggle) |

Contador módulo $N$: precisa de $\lceil\log_2 N\rceil$ flip-flops. Multiplexador com $2^n$ entradas: $n$ linhas de seleção.

### Conversores
- Resolução de um D/A ou A/D de $n$ bits: $\dfrac{V_{FS}}{2^n}$ (algumas bibliografias usam $2^n - 1$; confira no enunciado).
- Erro de quantização: $\pm\tfrac12$ LSB.
- Nyquist: amostrar com $f_s \ge 2\,f_{max}$ do sinal.
