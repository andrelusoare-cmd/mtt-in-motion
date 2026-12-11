/**
 * ITA 2026, 1ª fase: questões de matemática (1 a 12).
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app, sem copiar resoluções de cursinhos; respostas
 * conferidas com o gabarito oficial. A questão 6 foi anulada pelo ITA e ficou
 * de fora.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2026-1", exam: "ITA", year: 2026, phase: "1ª fase",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2026/1fase/ita2026_1fase_prova.pdf",
  answers: "oficial",
};

const q = (number: number) => ({ id: `ita-2026-1-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Complexos com diferença real e argumento dado", difficulty: 2, tools: [],
    statement: [
      "Sejam $z, w \\in \\mathbb{C}$ tais que $z - w = -2\\sqrt3$ e $w \\ne 0$. Se $z$ tem módulo $2\\sqrt3$, e $w$ tem argumento $\\pi/6$, então a parte real de $z$ é igual a",
    ],
    options: ["$-2\\sqrt3$.", "$-\\sqrt3$.", "$0$.", "$\\sqrt3$.", "$2\\sqrt3$."],
    correct: 3,
    hint: "Escreva $w = \\rho\\left(\\frac{\\sqrt3}{2} + \\frac{i}{2}\\right)$ e $z = w - 2\\sqrt3$.",
    solution: [
      "$z = \\left(\\frac{\\rho\\sqrt3}{2} - 2\\sqrt3\\right) + \\frac{\\rho}{2}i$ e $|z|^2 = 12$: $\\frac{3\\rho^2}{4} - 6\\rho + 12 + \\frac{\\rho^2}{4} = 12 \\Rightarrow \\rho(\\rho - 6) = 0$, logo $\\rho = 6$.",
      "Parte real: $3\\sqrt3 - 2\\sqrt3 = \\sqrt3$.",
    ],
  },
  {
    ...q(2), theme: "funcoes", topic: "Sistema com logaritmos aproximados", difficulty: 2, tools: [],
    statement: [
      "Usando os valores aproximados $\\log_{45} 13{,}72 = 0{,}6880$ e $\\log_{45} 6125 = 2{,}2908$, a alternativa que mais aproxima a representação decimal de $\\log_{45} 7$ é",
    ],
    options: ["$0{,}4886$.", "$0{,}5112$.", "$0{,}5193$.", "$0{,}5224$.", "$0{,}5385$."],
    correct: 1,
    hint: "Fatore: $13{,}72 = \\frac{7^3}{25}$ e $6125 = 5^3 \\cdot 7^2$.",
    solution: [
      "Com $a = \\log_{45} 7$ e $b = \\log_{45} 5$: $3a - 2b = 0{,}6880$ e $2a + 3b = 2{,}2908$.",
      "Multiplicando a 1ª por 3, a 2ª por 2 e somando: $13a = 6{,}6456$, então $a \\approx 0{,}5112$.",
    ],
  },
  {
    ...q(3), theme: "algebra", topic: "Matriz 100×100 dada por fórmula", difficulty: 3, tools: [],
    statement: [
      "Seja $A$ a matriz de ordem $100 \\times 100$, cujos elementos são descritos pela equação $a_{ij} = 1 + (1 - i)(1 - j)$.",
      "Considere as seguintes afirmações:",
      "**I.** $A$ é uma matriz simétrica.",
      "**II.** Cada linha da matriz $A$ forma uma progressão aritmética.",
      "**III.** $A$ é uma matriz singular.",
      "É (São) VERDADEIRA(S):",
    ],
    options: ["Apenas **I**.", "Apenas **II**.", "Apenas **I** e **II**.", "Apenas **I** e **III**.", "**I**, **II** e **III**."],
    correct: 4,
    hint: "Para a III, veja que cada linha é combinação de duas linhas fixas.",
    solution: [
      "I: a fórmula não muda trocando $i$ e $j$. II: fixado $i$, $a_{ij}$ é uma função afim de $j$. Ambas verdadeiras.",
      "III: a linha $i$ é $(1, 1, \\dots, 1) + (1 - i)(0, -1, -2, \\dots, -99)$. Todas as linhas estão no espaço gerado por dois vetores, então o posto é no máximo $2 < 100$: $\\det A = 0$. Verdadeira.",
    ],
  },
  {
    ...q(4), theme: "algebra", topic: "Equação com conjugado e polígono no plano complexo", difficulty: 2, tools: [],
    statement: [
      "Os vértices de um polígono são todos os números complexos não nulos que satisfazem a equação $iz^2 = 2\\bar z$. A área desse polígono é",
    ],
    options: ["$\\sqrt3$.", "$2\\sqrt3$.", "$3\\sqrt3$.", "$4\\sqrt3$.", "$5\\sqrt3$."],
    correct: 2,
    hint: "Tome o módulo dos dois lados primeiro.",
    solution: [
      "Módulos: $|z|^2 = 2|z| \\Rightarrow |z| = 2$. Com $z = 2\\,\\mathrm{cis}\\,\\theta$: $4\\,\\mathrm{cis}(2\\theta + \\tfrac{\\pi}{2}) = 4\\,\\mathrm{cis}(-\\theta)$, então $3\\theta = -\\tfrac{\\pi}{2} + 2k\\pi$.",
      "São 3 pontos igualmente espaçados no círculo de raio 2: triângulo equilátero de área $\\frac{3\\sqrt3}{4} \\cdot 2^2 = 3\\sqrt3$.",
    ],
  },
  {
    ...q(5), theme: "plana", topic: "Hexagrama inscrito e quadrado inscrito", difficulty: 2, tools: [],
    statement: [
      "Uma circunferência é dividida em seis partes iguais pelos pontos $A$, $B$, $C$, $D$, $E$, $F$, designados nessa ordem. Os pontos $A$, $C$, $E$ são vértices de um triângulo equilátero, os pontos $B$, $D$, $F$ são vértices de um segundo triângulo equilátero. A sobreposição desses dois triângulos define uma estrela de seis pontas denominada hexagrama. Se a área desse hexagrama é $25\\sqrt3\\ cm^2$, então a área do quadrado inscrito na circunferência mede",
    ],
    options: ["$10\\ cm^2$.", "$25\\ cm^2$.", "$40\\ cm^2$.", "$50\\ cm^2$.", "$75\\ cm^2$."],
    correct: 3,
    hint: "Cada ponta da estrela é um triângulo equilátero de lado igual a $\\frac13$ do lado do triângulo grande.",
    solution: [
      "O hexagrama é um triângulo grande mais 3 pontas, cada uma com $\\frac19$ da área dele: $\\frac{12}{9} \\cdot \\frac{3\\sqrt3}{4}R^2 = \\sqrt3 R^2$.",
      "$\\sqrt3 R^2 = 25\\sqrt3 \\Rightarrow R^2 = 25$. O quadrado inscrito tem diagonal $2R$ e área $2R^2 = 50$.",
    ],
  },
  {
    ...q(7), theme: "trigonometria", topic: "Potência de matriz de rotação", difficulty: 2, tools: [],
    statement: [
      "Considere as matrizes $A = \\begin{bmatrix} \\sqrt3/2 & -1/2 \\\\ 1/2 & \\sqrt3/2 \\end{bmatrix}$, $B = \\begin{bmatrix} \\sqrt2/2 \\\\ \\sqrt2/2 \\end{bmatrix}$.",
      "A matriz $A^{31} \\times B$ é igual a",
    ],
    options: [
      "$\\begin{bmatrix} -\\dfrac{\\sqrt2}{4}(\\sqrt3 - 1) \\\\ -\\dfrac{\\sqrt2}{4}(1 + \\sqrt3) \\end{bmatrix}$.",
      "$\\begin{bmatrix} -\\dfrac{\\sqrt2}{4}(1 - \\sqrt3) \\\\ -\\dfrac{\\sqrt2}{4}(1 + \\sqrt3) \\end{bmatrix}$.",
      "$\\begin{bmatrix} \\dfrac{1 - \\sqrt6}{2\\sqrt2} \\\\ \\dfrac{1 + \\sqrt6}{2\\sqrt2} \\end{bmatrix}$.",
      "$\\begin{bmatrix} \\dfrac{\\sqrt6 - 1}{2\\sqrt2} \\\\ \\dfrac{1 + \\sqrt6}{2\\sqrt2} \\end{bmatrix}$.",
      "nenhuma das alternativas anteriores.",
    ],
    correct: 0,
    hint: "$A$ é a rotação de $30°$ e $B$ é o vetor unitário a $45°$.",
    solution: [
      "$A^{31}$ gira $31 \\cdot 30° = 930° \\equiv 210°$. Aplicado a $B$ (ângulo $45°$), dá o vetor unitário de ângulo $255°$.",
      "$\\cos 255° = -\\frac{\\sqrt2}{4}(\\sqrt3 - 1)$ e $\\mathrm{sen}\\,255° = -\\frac{\\sqrt2}{4}(\\sqrt3 + 1)$: alternativa A.",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Cúbica com simetria central", difficulty: 3, tools: ["functions"],
    statement: [
      "Seja $p(x) = x^3 + bx^2 + cx + d$ um polinômio com coeficientes reais. Se todas as raízes de $p(x)$ são reais e, para todo $x \\in \\mathbb{R}$, $p(2 + x) = -p(2 - x)$, então o menor valor possível para $p(0)$ é",
    ],
    options: ["$-10$.", "$-8$.", "$-6$.", "$-4$.", "$-2$."],
    correct: 1,
    hint: "A condição diz que o gráfico é simétrico em relação ao ponto $(2, 0)$: $2$ é raiz e as outras são $2 \\pm s$.",
    solution: [
      "$p(2) = -p(2)$ dá $p(2) = 0$, e as raízes ficam simétricas: $p(x) = (x - 2)\\left((x - 2)^2 - s^2\\right)$ com $s$ real.",
      "$p(0) = -2(4 - s^2) = 2s^2 - 8 \\ge -8$, com mínimo em $s = 0$.",
    ],
    solutionScene: fn(["y = (x - 2)^3", "y = (x - 2)((x - 2)^2 - 1)"], 2, -2, 50),
  },
  {
    ...q(9), theme: "analitica", topic: "Tangente à parábola a 45° de uma reta", difficulty: 3, tools: ["functions"],
    statement: [
      "Considere a reta $r: 3x + 4y = -15$ e a parábola $P: y = x^2 + x + 6$ com vértice $V$. Seja $t$ a reta tangente a $P$, que tem coeficiente angular negativo e forma um ângulo de $45°$ com $r$. Sendo $A$ o ponto de tangência de $t$ a $P$ e $B$ o ponto de interseção de $r$ e $t$, a área do triângulo $ABV$ é",
    ],
    options: ["$\\frac{13}{500}$.", "$\\frac{25}{4}$.", "$\\frac{105}{8}$.", "$\\frac{147}{8}$.", "$\\frac{126}{5}$."],
    correct: 3,
    hint: "Use $\\tan 45° = \\left|\\frac{m - m_r}{1 + m\\,m_r}\\right|$ com $m_r = -\\frac34$.",
    solution: [
      "$\\left|\\frac{m + 3/4}{1 - 3m/4}\\right| = 1$ dá $m = \\frac17$ ou $m = -7$; fica $m = -7$. Tangência: $2x + 1 = -7 \\Rightarrow A = (-4, 18)$ e $t: y = -7x - 10$.",
      "$B = r \\cap t = (-1, -3)$ e $V = \\left(-\\frac12, \\frac{23}{4}\\right)$. Área $= \\frac12\\left|3 \\cdot (-\\tfrac{49}{4}) - (-21) \\cdot \\tfrac72\\right| = \\frac{147}{8}$.",
    ],
    solutionScene: fn(["y = x² + x + 6", "y = -7x - 10", "y = (-15 - 3x)/4"], -2, 8, 22),
  },
  {
    ...q(10), theme: "trigonometria", topic: "Sistema trigonométrico em duas variáveis", difficulty: 3, tools: [],
    statement: [
      "Sejam $x, y \\in \\,]0, \\pi/2[$, satisfazendo o sistema de equações $\\begin{cases} \\tan(y)\\tan\\left(\\frac{y}{2}\\right) = \\cos(2x)\\sec(y), \\\\ \\dfrac{\\mathrm{sen}(y)}{\\cos(x)} + \\dfrac{\\cos(x)}{\\mathrm{sen}(y)} = 2. \\end{cases}$",
      "O produto de todos os valores de $x$ e $y$ que resolvem esse sistema é",
    ],
    options: ["$\\frac{\\pi^2}{24}$.", "$\\frac{\\pi^4}{324}$.", "$\\frac{\\pi^2}{50}$.", "$\\frac{\\pi^2}{16}$.", "$\\frac{\\pi^2}{18}$."],
    correct: 4,
    hint: "Na 2ª equação, $t + \\frac1t = 2$ só para $t = 1$. Na 1ª, use $\\tan\\frac{y}{2} = \\frac{1 - \\cos y}{\\mathrm{sen}\\,y}$.",
    solution: [
      "2ª equação: $\\mathrm{sen}\\,y = \\cos x$, ou seja, $y = \\frac{\\pi}{2} - x$. 1ª: $\\frac{1 - \\cos y}{\\cos y} = \\frac{\\cos 2x}{\\cos y} \\Rightarrow 1 - \\cos y = \\cos 2x = -\\cos 2y$.",
      "$2\\cos^2 y - \\cos y = 0 \\Rightarrow \\cos y = \\frac12$: $y = \\frac{\\pi}{3}$ e $x = \\frac{\\pi}{6}$. Produto: $\\frac{\\pi^2}{18}$.",
    ],
  },
  {
    ...q(11), theme: "combinatoria", topic: "Bijeções com restrições de ordem", difficulty: 2, tools: [],
    statement: [
      "Seja $A = \\{1, 2, 3, 4, 5, 6, 7, 8\\}$. A quantidade de bijeções $F: A \\to A$ que satisfazem $F(1) < F(5) < F(3)$ e $F(7) < F(2)$ é",
    ],
    options: ["$3360$.", "$4200$.", "$5040$.", "$5880$.", "$6720$."],
    correct: 0,
    hint: "Das $3!$ ordens possíveis de $F(1), F(5), F(3)$, só uma serve; das $2!$ de $F(7), F(2)$, só uma.",
    solution: [
      "Por simetria, das $8!$ bijeções, $\\frac16$ têm $F(1) < F(5) < F(3)$, e dessas, metade tem $F(7) < F(2)$ (as duas condições usam posições diferentes).",
      "$\\frac{8!}{6 \\cdot 2} = \\frac{40320}{12} = 3360$.",
    ],
  },
  {
    ...q(12), theme: "analitica", topic: "Circunferências tangentes com raios em PG", difficulty: 3, tools: [],
    statement: [
      "Considere $m \\in \\mathbb{R}$ positivo. A sequência $r_k$ é uma progressão geométrica crescente de termos positivos de razão $q$ e termo inicial $r_1 = q$. As circunferências $C_k: (x - r_k)^2 + (y - mr_k)^2 = r_k^2$ são duas a duas tangentes externamente, nessa ordem. A expressão de $q$ em função de $m$ é",
    ],
    options: [
      "$\\frac{\\sqrt{m^2 + 1} + 1}{m}$.",
      "$\\left(\\frac{\\sqrt{m^2 + 1} + 1}{m}\\right)^2$.",
      "$\\frac{\\sqrt{m^2 + 1} - 1}{m}$.",
      "$\\left(\\frac{\\sqrt{m^2 + 1} - 1}{m}\\right)^2$.",
      "$\\frac{m^2 + 1}{m}$.",
    ],
    correct: 1,
    hint: "Os centros $(r_k, mr_k)$ estão na reta $y = mx$. Tangência externa: distância entre centros = soma dos raios.",
    solution: [
      "Distância entre centros consecutivos: $(r_{k+1} - r_k)\\sqrt{1 + m^2} = r_k + r_{k+1}$. Com $r_{k+1} = q r_k$: $(q - 1)\\sqrt{1 + m^2} = q + 1$.",
      "$q = \\frac{\\sqrt{m^2 + 1} + 1}{\\sqrt{m^2 + 1} - 1} = \\frac{(\\sqrt{m^2 + 1} + 1)^2}{m^2}$: alternativa B.",
    ],
  },
];
