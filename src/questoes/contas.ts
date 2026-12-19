/**
 * Conferência das questões de cálculo: para cada id, a conta é refeita aqui (mesmo raciocínio da resolução).
 * O teste banco.test.ts verifica que a alternativa marcada como correta é a mais próxima deste valor
 * (dentro da tolerância) e que nenhuma outra alternativa também bate.
 *
 * Regra do projeto (CLAUDE.md): toda questão de cálculo tem a conta conferida rodando o cálculo.
 */
const r3 = Math.sqrt(3);
const r2 = Math.SQRT2;
const PI = Math.PI;
const w60 = 2 * PI * 60;
const paralelo = (...rs: number[]) => 1 / rs.reduce((s, r) => s + 1 / r, 0);
const tanAcos = (fp: number) => Math.tan(Math.acos(fp));

export const CONTAS: Record<string, number> = {
  // questões de exemplo (data/questoes-exemplo.json)
  q001: 10_000 / 220,
  q002: ((120 * 60) / 4) * (1 - 0.04),
  q003: 380 ** 2 / 10 / 1000,
  q004: 13.8 ** 2 / 100,

  // ---------- Fundamentos ----------
  'circuitos-cc-01': paralelo(10, 20, 30),
  'circuitos-cc-02': (24 * 12 / 18) ** 2 / (4 * paralelo(6, 12)),
  'circuitos-cc-03': (30 * 3) / (2 + 3),
  'circuitos-cc-04': (10 - 0) / (5 + 5) + 2 / 2, // superposição: 1 A (fonte V) + 1 A (fonte I)
  'circuitos-ca-01': w60 * 0.1,
  'circuitos-ca-02': (100 / Math.hypot(8, 6)) ** 2 * 8,
  'circuitos-ca-03': 10 * (tanAcos(0.6) - tanAcos(0.9)),
  'circuitos-ca-04': 1 / (2 * PI * Math.sqrt(10e-3 * 10e-6)),
  'circuitos-trifasicos-01': (r3 * 380 * 10 * 0.8) / 1000,
  'circuitos-trifasicos-02': r3 * (220 / Math.hypot(30, 40)),
  'circuitos-trifasicos-03': Math.cos(Math.atan((r3 * (4 - 2)) / (4 + 2))),
  'circuitos-trifasicos-04': (30_000 / 3 / (w60 * 380 ** 2)) * 1e6,
  'transitorios-01': 12 * (1 - Math.exp(-2 / (10e3 * 100e-6))),
  'transitorios-02': (20 / 10) * (1 - Math.exp(-0.05 / (0.5 / 10))),
  'transitorios-04': (10 * (0 + 2)) / (0 + 5),
  'eletromagnetismo-01': (200 * (0.05 - 0.01)) / 0.1,
  'eletromagnetismo-02': (500 ** 2 / (1e-3 / (4 * PI * 1e-7 * 10e-4))) * 1000,
  'eletromagnetismo-03': 0.5 * 20 * 0.3,
  'eletromagnetismo-04': 4 + 9 + 2 * 0.5 * Math.sqrt(4 * 9),
  'medidas-01': ((50 * 0.002) / (10 - 0.002)) * 1000,
  'medidas-02': (10 / 0.001 - 1000) / 1000,
  'medidas-03': ((0.015 * 300) / 100) * 100,
  'medidas-04': (200 * 150) / 100,

  // ---------- Máquinas ----------
  'transformadores-01': 250 / (10_000 / 2200) ** 2,
  'transformadores-02': Math.sqrt(200 / 800) * 100,
  'transformadores-03': (80 / (80 + 1.0 + 1.5)) * 100,
  'transformadores-04': 500e3 / (r3 * 380) / 0.05 / 1000,
  'motores-inducao-01': ((1200 - 1170) / 1200) * 100,
  'motores-inducao-02': 300 / 3,
  'motores-inducao-03': 10_000 / ((2 * PI * ((120 * 60) / 4)) / 60),
  'motores-inducao-04': 0.9 ** 2 * 100,
  'maquinas-sincronas-01': (120 * 60) / 200,
  'maquinas-sincronas-02': (3 * (13_800 / r3) * 9000 * Math.sin((20 * PI) / 180)) / 5 / 1e6,
  'maquinas-sincronas-04': 200 / 160,
  'maquinas-cc-01': 230 - 0.5 * 20,
  'maquinas-cc-02': (1500 * (180 - 0.5 * 20)) / (220 - 0.5 * 20),
  'maquinas-cc-03': (210 * 20) / ((2 * PI * 1500) / 60),
  'maquinas-cc-05': 220 / 40 - 0.5,

  // ---------- Eletrônica ----------
  'eletronica-analogica-01': -(100 / 10) * 0.2,
  'eletronica-analogica-02': (1 + 47 / 4.7) * 0.5,
  'eletronica-analogica-03': (100 + 1) * 20e-3,
  'eletronica-analogica-04': ((20 - 12) / 200 - 12 / 1000) * 1000,
  'eletronica-analogica-05': 1 / (2 * PI * 1600 * 100e-9),
  'eletronica-digital-02': parseInt('10110101', 2),
  'eletronica-digital-03': parseInt('11110110', 2) - 256,
  'eletronica-digital-04': (5.12 / 2 ** 10) * 1000,
  'eletronica-digital-05': Math.ceil(Math.log2(12)),
  'eletronica-potencia-01': (2 * r2 * 220) / PI,
  'eletronica-potencia-02': ((3 * r2) / PI) * 380,
  'eletronica-potencia-03': ((3 * r2) / PI) * 380 * Math.cos(PI / 6),
  'eletronica-potencia-04': 12 / (1 - 0.6),

  // ---------- Sistemas de potência ----------
  'sistema-pu-01': 38 / (138 ** 2 / 100),
  'sistema-pu-02': 0.08 * (13.2 / 13.8) ** 2 * (100 / 50),
  'sistema-pu-03': 100e6 / (r3 * 69e3),
  'curto-circuito-01': ((1 / 0.1) * 100e6) / (r3 * 13.8e3) / 1000,
  'curto-circuito-02': 3 / (0.2 + 0.2 + 0.1),
  'curto-circuito-03': 138 ** 2 / 500,
  'fluxo-carga-02': ((1 * 1) / 0.5) * Math.sin(PI / 6) * 100,
  'protecao-01': (1.5 * 300) / (400 / 5),
  'protecao-03': 87, // não é cálculo: alternativas são códigos ANSI (87 = diferencial)
  'protecao-02': (0.2 * 0.14) / (10 ** 0.02 - 1),
  'qualidade-energia-01': (Math.hypot(20, 14) / 100) * 100,
  'qualidade-energia-02': Math.hypot(100, 20, 14),
  'qualidade-energia-03': 3 * 30,
  'qualidade-energia-04': Math.sqrt(20 / 0.8),
  'gtd-01': (1 / 2) ** 2 * 100,
  'gtd-02': 500 ** 2 / 400,
  'gtd-03': (0.9 * 1000 * 9.81 * 100 * 50) / 1e6,
  'gtd-05': Math.sqrt(1e-3 / 10e-9),

  // ---------- Industrial ----------
  'nbr5410-01': (r3 * (1 / 56) * 50 * 30) / 10,
  'nbr5410-03': 32, // único valor padronizado oferecido com 28 ≤ In ≤ 34
  'nbr5410-05': (0.6 * 50e3) / (r3 * 380 * 0.92),
  'nbr14039-02': 750e3 / (r3 * 13.8e3),
  'nbr14039-04': 250e6 / (r3 * 13.8e3) / 1000,
  'aterramento-spda-01': 2 * PI * 4 * 10,
  'aterramento-spda-02': (100 / (2 * PI * 2.4)) * Math.log((4 * 2.4) / 0.016),
  'aterramento-spda-04': 45, // não é cálculo: raio tabelado da esfera rolante (classe III)
  'nr10-04': 75, // não é cálculo: limite do item 10.2.4 da NR-10
  'automacao-01': ((14 - 4) / 16) * 10,
  'luminotecnica-01': Math.ceil((300 * 10 * 8) / (0.6 * 0.8) / 6500),
  'luminotecnica-02': 1000 / 2 ** 2,
  'luminotecnica-03': 4000 / 40,

  // ---------- Rodada de questões difíceis (peso 3) ----------
  'circuitos-cc-06': ((12 * 8) / 12 - (12 * 6) / 12) / (paralelo(4, 8) + paralelo(6, 6) + 10) * 1000,
  'circuitos-cc-07': 100 / 11, // nodal: 5V1 − 2V2 = 20; −2V1 + 3V2 = 12
  'circuitos-cc-08': 3 / (12 / 6), // Vth/Isc
  'circuitos-ca-06': Math.hypot(25 * 0.8, 25 * 0.6 - 220 * w60 * 100e-6),
  'circuitos-ca-07': Math.hypot(8 + 5, 6 - 5 * tanAcos(0.6)),
  'circuitos-ca-08': 10e-3 / (5 * 1e-6),
  'circuitos-trifasicos-05': Math.hypot(
    10 + 10 * Math.cos((-2 * PI) / 3) + 20 * Math.cos((2 * PI) / 3),
    10 * Math.sin((-2 * PI) / 3) + 20 * Math.sin((2 * PI) / 3),
  ),
  'circuitos-trifasicos-06': (380 ** 2 / 38 + 380 ** 2 / 76) / 1000,
  'circuitos-trifasicos-07': 100 * (tanAcos(0.75) - tanAcos(0.92)),
  'transformadores-05': 1 * 0.8 + 5 * 0.6,
  'transformadores-06': (10 * 330) / (330 - 220),
  'transformadores-07': (900 * 6) / (4 + 6),
  'motores-inducao-05': (1 - 0.03) * 20 - 0.4,
  'motores-inducao-06': 1800 * (1 - (1800 - 1746) / 1800 / 2),
  'sistema-pu-05': 0.08 * (132 / 138) ** 2 * (100 / 50) + 50 / (138 ** 2 / 100),
  'sistema-pu-06': 138 ** 2 / 50 / (138 ** 2 / 100),
  'sistema-pu-07': (1 / (0.2 + 0.1)) * (100e6 / (r3 * 138e3)) / 1000,
  'curto-circuito-06': r3 / (0.2 + 0.2),
  'curto-circuito-07': 3 * (1 / (0.2 + (0.2 * 0.1) / 0.3)) * (0.2 / 0.3),
  'curto-circuito-08': 3 / (0.2 + 0.2 + 0.1 + 3 * 0.1),
  'protecao-06': ((8000 * 5) / 400) * (100 / (56 * 2.5) + 0.05 + 0.2),
  'protecao-07': (0.25 + 0.3) / (0.14 / (5 ** 0.02 - 1)),
  'protecao-08': ((5 - 4) / ((5 + 4) / 2)) * 100,
  'nbr5410-06': ((115 * 4) / 3000) ** 2 * 1000,
  'nbr5410-07': 32 * 0.87 * 0.7,
  'nbr5410-08': (0.8 * 127) / ((0.0225 * (40 + 40)) / 2.5),

  // ---------- Rodada de questões difíceis (peso 2) ----------
  'transitorios-06': 5 + (20 - 5) * Math.exp(-0.01 / (1e3 * 10e-6)),
  'transitorios-07': (0.2 / 100) * Math.log(2 / 0.5) * 1000,
  'transitorios-08': 2 * Math.sqrt(0.1 / 10e-6),
  'eletromagnetismo-06': (1 / (4 * PI * 1e-7) * 1e-3 + (1 / (4 * PI * 1e-7 * 2000)) * 0.4) / 200,
  'eletromagnetismo-07': (1 / (2 * 4 * PI * 1e-7)) * 10e-4 * 1e-3,
  'eletromagnetismo-08': (100 * 0.5 * 0.02 * ((2 * PI * 1800) / 60)) / r2,
  'medidas-06': (10 * ((100 * 200) / 300)) / (100 + (100 * 200) / 300),
  'medidas-07': Math.cos(Math.atan((r3 * (5 - -1)) / (5 + -1))),
  'medidas-08': (1.8 * 30 * (3600 / 60)) / 1000,
  'maquinas-sincronas-06': Math.hypot(1 + 0.6, 0.8),
  'maquinas-sincronas-07': (Math.asin(0.8 / 1.6) * 180) / PI,
  'maquinas-sincronas-08': Math.hypot(300, 1000 * tanAcos(0.7)),
  'eletronica-analogica-06': 12 - 3 * ((2.4 - 0.7) / 1) - (2.4 - 0.7),
  'eletronica-analogica-07': -((100 / 20) * 0.5 + (100 / 50) * 1.0),
  'eletronica-analogica-08': -(1 / (10e3 * 1e-6)) * 1 * 0.005,
  'eletronica-potencia-06': ((48 - 12) * 0.25) / (100e-6 * 50e3),
  'eletronica-potencia-07': ((r2 * 220) / (2 * PI)) * (1 + Math.cos(PI / 3)),
  'eletronica-potencia-08': (r3 / (2 * r2)) * 0.8 * 600,
  'fluxo-carga-07': (-Math.atan(0.05) * 180) / PI,
  'fluxo-carga-08': ((0 - -0.1) / 0.05) * 100,
  'qualidade-energia-06': 5 * 0.1 * 50,
  'qualidade-energia-07': 0.95 / Math.sqrt(1 + 0.5 ** 2),
  'qualidade-energia-08': 1 / Math.sqrt(0.07),
  'nbr14039-06': 1000e3 / (r3 * 380) / (1 / 250 + 0.05) / 1000,
  'aterramento-spda-06': ((1000 + 1.5 * 1 * 3000) * 0.116) / Math.sqrt(0.5),
  'aterramento-spda-07': ((100 * 100) / (2 * PI)) * (1 / 1 - 1 / 2),
  'aterramento-spda-08': (127 / (20 + 5)) * 20,
  'automacao-06': 100 / (1 + 4 * 2),
  'automacao-07': Math.exp((-PI * 0.5) / Math.sqrt(1 - 0.5 ** 2)) * 100,
  'automacao-08': ((12e-3 * 250) / 5) * 4095,

  // ---------- Tópicos criados a partir das provas anteriores (matemática e controle) ----------
  'matematica-01': 2 * (3 * 2 - 1 * 1) - 1 * (1 * 2 - 1 * 0),
  'matematica-03': 2 ** 4, // (1 + j)⁸ = (√2)⁸ ∠360°
  'matematica-04': 1 - Math.exp(-5 * 0.2),
  'matematica-05': 12 / 6,
  'matematica-06': 14 / 7, // Cramer: Dy / D
  'matematica-07': (1 * 2 + 2 * -1 + 2 * 2) / (3 * 3),
  'matematica-08': 5 * Math.exp(-PI / 4) * Math.sin(2 * (PI / 4)),
  'controle-01': 2 / (2 * Math.sqrt(10)),
  'controle-02': Math.exp((-PI * 0.6) / Math.sqrt(1 - 0.6 ** 2)) * 100,
  'controle-03': 1 / (1 + 20 / (1 * 4)),
  'controle-04': 5 * 4, // Routh: linha s¹ = (5·4 − K)/5 > 0
  'controle-05': 4 / (4 / 2),
  'controle-06': 0.5 ** 3,
  'controle-08': 20 * Math.log10(100 / Math.hypot(10, 10)),
};
