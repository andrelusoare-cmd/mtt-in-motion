/**
 * ITA 2024, 1ª fase: questões de matemática (37 a 48).
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app, sem copiar resoluções de cursinhos; respostas
 * conferidas com o gabarito oficial.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2024-1", exam: "ITA", year: 2024, phase: "1ª fase",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2024/1fase/ita2024_1fase_prova.pdf",
  answers: "oficial",
};

const q = (number: number) => ({ id: `ita-2024-1-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(37), theme: "algebra", topic: "Operações com conjuntos", difficulty: 2, tools: [],
    statement: [
      "Sejam $A, B, C \\subseteq \\mathbb{R}$ tais que $C \\subseteq A$. Considere as afirmações:",
      "**I.** $(A \\cap B) \\cup C = A \\cap (B \\cup C)$.",
      "**II.** $A \\cap B = C \\cup (B \\cap (\\mathbb{R} - C))$.",
      "**III.** $A \\cap (B - C) = (A \\cap B) - C$.",
      "É (São) VERDADEIRA(S):",
    ],
    options: ["apenas **I** e **II**.", "apenas **I** e **III**.", "apenas **II**.", "apenas **III**.", "**I**, **II** e **III**."],
    correct: 1,
    hint: "Distribua a interseção sobre a união e use $C \\subseteq A$, ou seja, $A \\cap C = C$.",
    solution: [
      "I: $A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C) = (A \\cap B) \\cup C$. Verdadeira. III: os dois lados são os elementos de $A$ e de $B$ fora de $C$. Verdadeira.",
      "II: o lado direito é $C \\cup (B - C) = B \\cup C$, que em geral não é $A \\cap B$ (por exemplo, $A = C = \\{1\\}$ e $B = \\{2\\}$). Falsa.",
    ],
  },
  {
    ...q(38), theme: "algebra", topic: "Sistema linear com matrizes como incógnitas", difficulty: 3, tools: [],
    statement: [
      "Sejam $A, B, C, D \\in M_n(\\mathbb{R})$. Considere o sistema linear $\\begin{cases} AX = B \\\\ DX + Y = C \\end{cases}$ nas variáveis $X, Y \\in M_n(\\mathbb{R})$. Considere as afirmações:",
      "**I.** Se $\\det A = 0$ ou $\\det D = 0$, então o sistema é impossível.",
      "**II.** Se $A = B$, então o sistema possui uma única solução.",
      "**III.** O sistema possui uma única solução apenas se $A$ e $D$ são inversíveis.",
      "É (São) VERDADEIRA(S):",
    ],
    options: ["apenas **I**.", "apenas **II**.", "apenas **III**.", "apenas **II** e **III**.", "nenhuma."],
    correct: 4,
    hint: "Dado $X$, a 2ª equação sempre determina $Y = C - DX$. Tudo depende de $AX = B$.",
    solution: [
      "I: com $A = B = 0$ o sistema tem solução ($X = 0$, $Y = C$). Falsa. II: $X = I$ resolve, mas se $A$ é singular, $X = I + K$ com $AK = 0$ e $K \\ne 0$ também resolve. Falsa.",
      "III: como $Y = C - DX$, a unicidade só depende de $A$ ser inversível; com $D = 0$ e $A$ inversível a solução é única. Falsa.",
    ],
  },
  {
    ...q(39), theme: "trigonometria", topic: "Arco duplo do arco-tangente", difficulty: 1, tools: [],
    statement: [
      "Determine o valor de $\\cos\\left(2\\,\\mathrm{arctg}\\left(\\frac43\\right)\\right) + \\mathrm{sen}\\left(2\\,\\mathrm{arctg}\\left(\\frac43\\right)\\right)$.",
    ],
    options: ["$\\frac{17}{25}$.", "$\\frac45$.", "$\\frac{24}{25}$.", "$\\frac{28}{25}$.", "$\\frac{31}{25}$."],
    correct: 0,
    hint: "Se $\\mathrm{tg}\\,\\theta = \\frac43$, monte o triângulo $3$-$4$-$5$.",
    solution: [
      "Com $\\theta = \\mathrm{arctg}\\frac43$: $\\mathrm{sen}\\,\\theta = \\frac45$ e $\\cos\\theta = \\frac35$.",
      "$\\cos 2\\theta = \\frac{9 - 16}{25} = -\\frac{7}{25}$ e $\\mathrm{sen}\\,2\\theta = 2 \\cdot \\frac45 \\cdot \\frac35 = \\frac{24}{25}$. Soma: $\\frac{17}{25}$.",
    ],
  },
  {
    ...q(40), theme: "combinatoria", topic: "Casa dos pombos com potências de 2", difficulty: 2, tools: [],
    statement: [
      "Considere o conjunto: $A = \\{1, 2, 4, 8, 16, 32, 64, 128, 256\\}$.",
      "Qual o menor $n \\in \\mathbb{N}$ tal que todo subconjunto de $A$ com $n$ elementos contenha pelo menos um par cujo produto seja $256$?",
    ],
    options: ["$n = 5$.", "$n = 6$.", "$n = 7$.", "$n = 8$.", "$n = 9$."],
    correct: 1,
    hint: "Escreva os elementos como $2^k$: o produto é $256$ quando os expoentes somam $8$.",
    solution: [
      "Os pares de expoentes com soma 8 são $\\{0, 8\\}$, $\\{1, 7\\}$, $\\{2, 6\\}$, $\\{3, 5\\}$; o $16 = 2^4$ fica sozinho.",
      "Dá para escolher 5 elementos sem par (um de cada dupla e o 16). Com 6, pela casa dos pombos, alguma dupla aparece inteira. Logo $n = 6$.",
    ],
  },
  {
    ...q(41), theme: "algebra", topic: "Soma das raízes de todos os polinômios", difficulty: 4, tools: [],
    statement: [
      "Considere o conjunto $C = \\{1, 2, 3, 4, 5\\}$. Para cada escolha possível de $a_0, a_1, a_2, a_3, a_4 \\in C$, dois a dois distintos, formamos o polinômio $a_0 + a_1x + a_2x^2 + a_3x^3 + a_4x^4$.",
      "A soma das raízes, contadas com multiplicidade, de todos os polinômios formados nesse processo é igual a:",
    ],
    options: ["$-\\frac{17125}{4}$.", "$-1800$.", "$-360$.", "$-\\frac{351}{2}$.", "$-\\frac{101}{4}$."],
    correct: 3,
    hint: "Em cada polinômio a soma das raízes é $-\\frac{a_3}{a_4}$. Cada par ordenado $(a_3, a_4)$ aparece em $3! = 6$ polinômios.",
    solution: [
      "Somando $\\frac{a_3}{a_4}$ sobre os pares ordenados distintos: $\\sum_{a_4} \\frac{15 - a_4}{a_4} = 15\\left(1 + \\frac12 + \\frac13 + \\frac14 + \\frac15\\right) - 5 = \\frac{137}{4} - 5 = \\frac{117}{4}$.",
      "Cada par aparece 6 vezes: soma total $= -6 \\cdot \\frac{117}{4} = -\\frac{351}{2}$.",
    ],
  },
  {
    ...q(42), theme: "algebra", topic: "Raízes de cúbica em progressão geométrica", difficulty: 2, tools: ["functions"],
    statement: [
      "O valor de $k \\in \\mathbb{R}$ de modo que as raízes do polinômio $p(x) = x^3 + 3x^2 - 6x + k$ estejam em progressão geométrica é:",
    ],
    options: ["$-18$.", "$-16$.", "$-8$.", "$-2$.", "$-1$."],
    correct: 2,
    hint: "Escreva as raízes como $\\frac{r}{q}$, $r$, $rq$ e divida duas relações de Girard.",
    solution: [
      "Soma: $r\\left(\\frac1q + 1 + q\\right) = -3$. Soma dos produtos dois a dois: $r^2\\left(\\frac1q + 1 + q\\right) = -6$. Dividindo, $r = 2$.",
      "Produto: $r^3 = -k \\Rightarrow k = -8$. (Confere: $q + \\frac1q = -\\frac52$ dá $q = -2$, raízes $-1$, $2$, $-4$.)",
    ],
    solutionScene: fn(["y = x³ + 3x² - 6x - 8", "y = 0"], -1, 0, 30),
  },
  {
    ...q(43), theme: "espacial", topic: "Cilindro com áreas e volume em PG", difficulty: 2, tools: [],
    statement: [
      "Considere um cilindro circular reto tal que a área da sua base $A_1$, a área da sua superfície lateral $A_2$ e o seu volume $A_3$ formem, nesta ordem, uma progressão geométrica crescente. A medida do raio da base pode estar no intervalo:",
    ],
    options: ["$\\left(1, \\frac54\\right)$.", "$\\left(\\frac54, \\frac32\\right)$.", "$\\left(\\frac32, \\frac74\\right)$.", "$\\left(\\frac74, 2\\right)$.", "$\\left(2, \\frac52\\right)$."],
    correct: 4,
    hint: "PG: $A_2^2 = A_1 A_3$. Depois imponha que a razão seja maior que $1$.",
    solution: [
      "$(2\\pi r h)^2 = \\pi r^2 \\cdot \\pi r^2 h \\Rightarrow 4h = r^2$.",
      "Crescente: $\\frac{A_2}{A_1} = \\frac{2h}{r} = \\frac{r}{2} > 1$, então $r > 2$. Dos intervalos, só $\\left(2, \\frac52\\right)$ serve.",
    ],
  },
  {
    ...q(44), theme: "espacial", topic: "Poliedro com dois tipos de face (Euler)", difficulty: 3, tools: [],
    statement: [
      "Um poliedro convexo tem 24 vértices e 36 arestas. Sabemos que cada vértice une 3 faces e que o número de arestas em cada face só pode assumir um entre dois valores $m$ ou $n$. É CORRETO afirmar que:",
    ],
    options: [
      "é possível que $m = 3$ e $n = 4$.",
      "é possível que $m = 3$ e $n = 5$.",
      "é possível que $m = 3$ e $n = 7$.",
      "é possível que $m = 3$ e $n = 8$.",
      "é possível que $m = 4$ e $n = 5$.",
    ],
    correct: 3,
    hint: "Euler dá o número de faces. Depois, se há $x$ faces com $m$ lados e $y$ com $n$, $mx + ny = 2A$.",
    solution: [
      "$F = 2 - V + A = 14$ e $mx + ny = 72$ com $x + y = 14$. Testando: $(3, 4)$ dá $y = 30$; $(3, 5)$ dá $y = 15$; $(3, 7)$ dá $y = 7{,}5$; $(4, 5)$ dá $y = 16$. Nenhum serve.",
      "$(3, 8)$: $42 + 5y = 72 \\Rightarrow y = 6$, $x = 8$. É o cubo truncado: 8 triângulos e 6 octógonos.",
    ],
  },
  {
    ...q(45), theme: "plana", topic: "Área de quadrilátero por razões de segmentos", difficulty: 4, tools: [],
    statement: [
      "Considere um triângulo $ABC$ e $M$ o ponto médio do lado $\\overline{BC}$. Tome o ponto $R \\ne A$ na reta $AB$ tal que $m(\\overline{AB}) = m(\\overline{BR})$ e o ponto $Q$ na reta $AC$ tal que $m(\\overline{AC}) = 2\\,m(\\overline{CQ})$ e $Q$ não esteja no segmento $\\overline{AC}$. A reta $RM$ corta o lado $\\overline{AC}$ no ponto $S$ e a reta $QM$ corta o lado $\\overline{AB}$ no ponto $P$. Sendo $24$ a área do triângulo $ABC$, o valor da área do quadrilátero $APMS$ vale:",
    ],
    options: ["$15$.", "$16$.", "$17$.", "$18$.", "$19$."],
    correct: 2,
    hint: "Use vetores com origem em $A$: $R = 2\\vec b$, $Q = \\frac32\\vec c$ e $M = \\frac{\\vec b + \\vec c}{2}$.",
    solution: [
      "Intersectando, $S = \\frac23\\vec c$ (na reta $RM$) e $P = \\frac34\\vec b$ (na reta $QM$).",
      "Dividindo $APMS$ pela diagonal $AM$: $[APM] = \\frac34 \\cdot \\frac12 \\cdot 24 = 9$ e $[AMS] = \\frac12 \\cdot \\frac23 \\cdot 24 = 8$. Área: $17$.",
    ],
  },
  {
    ...q(46), theme: "algebra", topic: "Quociente de complexos e raiz da unidade", difficulty: 2, tools: [],
    statement: [
      "Sejam $a = 1 + 3\\sqrt3 i$ e $b = 2\\sqrt3 + 4i$ números complexos. O menor valor $m \\in \\mathbb{N}$ tal que $a^m = b^m$ é:",
    ],
    options: ["$6$.", "$8$.", "$10$.", "$12$.", "não existe $m \\in \\mathbb{N}$ satisfazendo esta igualdade."],
    correct: 3,
    hint: "$a^m = b^m$ equivale a $\\left(\\frac{a}{b}\\right)^m = 1$.",
    solution: [
      "$|a|^2 = |b|^2 = 28$, e $\\frac{a}{b} = \\frac{a\\bar b}{28} = \\frac{14\\sqrt3 + 14i}{28} = \\frac{\\sqrt3}{2} + \\frac{i}{2} = \\mathrm{cis}\\,\\frac{\\pi}{6}$.",
      "$\\left(\\mathrm{cis}\\,\\frac{\\pi}{6}\\right)^m = 1$ pela primeira vez em $m = 12$.",
    ],
  },
  {
    ...q(47), theme: "analitica", topic: "Bissetriz externa de um ângulo", difficulty: 4, tools: [],
    statement: [
      "Considere o triângulo de vértices $A = (0, 0)$, $B = (\\sqrt2, \\sqrt3)$ e $C = \\left(\\frac52\\sqrt2, 0\\right)$. A equação da reta que passa por $B$ e é perpendicular à bissetriz do ângulo $A\\hat{B}C$ é:",
    ],
    options: [
      "$y = (5 - 2\\sqrt6)x + 5\\sqrt3 - 5\\sqrt2$.",
      "$y = (5 + 2\\sqrt6)x - 3\\sqrt3 - 5\\sqrt2$.",
      "$y = (5 - \\sqrt6)x + 3\\sqrt3 - 5\\sqrt2$.",
      "$y = -(5 + 2\\sqrt6)x + 5\\sqrt3 + 5\\sqrt2$.",
      "$y = (-5 + 2\\sqrt6)x - 3\\sqrt3 + 5\\sqrt2$.",
    ],
    correct: 0,
    hint: "A perpendicular à bissetriz interna é a bissetriz externa, com direção $\\hat u_{BA} - \\hat u_{BC}$ (diferença dos unitários).",
    solution: [
      "$\\overrightarrow{BA} = (-\\sqrt2, -\\sqrt3)$, de módulo $\\sqrt5$, e $\\overrightarrow{BC} = \\left(\\frac{3\\sqrt2}{2}, -\\sqrt3\\right)$, de módulo $\\frac{\\sqrt{30}}{2}$. A direção $\\hat u_{BA} - \\hat u_{BC}$, multiplicada por $\\sqrt{30}$, é $(-2\\sqrt3 - 3\\sqrt2,\\ 2\\sqrt3 - 3\\sqrt2)$.",
      "Coeficiente angular: $\\frac{3\\sqrt2 - 2\\sqrt3}{3\\sqrt2 + 2\\sqrt3} = \\frac{30 - 12\\sqrt6}{6} = 5 - 2\\sqrt6$. Passando por $B$: $y = (5 - 2\\sqrt6)x + 5\\sqrt3 - 5\\sqrt2$.",
    ],
  },
  {
    ...q(48), theme: "analitica", topic: "Círculo dentro da elipse e excentricidade máxima", difficulty: 4, tools: ["functions"],
    statement: [
      "Considere a elipse dada pela equação $\\lambda x^2 + (\\lambda + 4)y^2 - 4\\lambda x - (10\\lambda + 40)y + 25(\\lambda + 4) - \\lambda^2 = 0$, e o círculo de equação $x^2 + y^2 - 4x - 12y + 36 = 0$.",
      "Estando o interior do círculo inteiramente contido no interior da elipse, o valor de $\\lambda \\in \\mathbb{R} - \\{-4, 0\\}$ quando a excentricidade da elipse é máxima é igual a:",
    ],
    options: ["$3$.", "$5$.", "$9$.", "$13$.", "$15$."],
    correct: 2,
    hint: "Complete quadrados: a elipse fica com centro $(2, 5)$ e semieixos $\\sqrt{\\lambda + 4}$ e $\\sqrt\\lambda$.",
    solution: [
      "Elipse: $\\frac{(x - 2)^2}{\\lambda + 4} + \\frac{(y - 5)^2}{\\lambda} = 1$ (com $\\lambda > 0$), excentricidade $e^2 = \\frac{4}{\\lambda + 4}$, maior quanto menor $\\lambda$. Círculo: centro $(2, 6)$, raio $2$.",
      "O ponto mais alto do círculo, $(2, 8)$, pede $\\frac{9}{\\lambda} \\le 1$, ou seja, $\\lambda \\ge 9$. Com $\\lambda = 9$, todo ponto do círculo satisfaz a desigualdade (a expressão é convexa em $\\mathrm{sen}\\,t$ e vale no máximo $1$ nas pontas). Resposta: $\\lambda = 9$.",
    ],
    solutionScene: fn(["y = 5 + 3√(1 - (x - 2)²/13)", "y = 5 - 3√(1 - (x - 2)²/13)", "y = 6 + √(4 - (x - 2)²)", "y = 6 - √(4 - (x - 2)²)"], 2, 5, 40),
  },
];
