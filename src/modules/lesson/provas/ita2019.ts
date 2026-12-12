/**
 * ITA 2019, 1ª fase: questões de matemática (37 a 48).
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url, que traz a
 * prova junto com a resolução do Objetivo: daqui só saíram os enunciados).
 * Dicas e resoluções feitas para o app; respostas conferidas com as do arquivo
 * de origem (o gabarito oficial desse ano não estava disponível).
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2019-1", exam: "ITA", year: 2019, phase: "1ª fase",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2019/1fase/ita2019_1fase.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2019-1-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(37), theme: "trigonometria", topic: "Tangente de ângulo no retângulo", difficulty: 2, tools: [],
    statement: [
      "Considere um retângulo $ABCD$ em que o comprimento do lado $\\overline{AB}$ é o dobro do comprimento do lado $\\overline{BC}$. Sejam $M$ o ponto médio de $\\overline{BC}$ e $N$ o ponto médio de $\\overline{CM}$. A tangente do ângulo $M\\hat{A}N$ é igual a",
    ],
    options: ["$\\frac{1}{35}$.", "$\\frac{2}{35}$.", "$\\frac{4}{35}$.", "$\\frac{8}{35}$.", "$\\frac{16}{35}$."],
    correct: 2,
    hint: "Ponha $A$ na origem, $B = (2, 0)$ e $C = (2, 1)$, e use a tangente da diferença.",
    solution: [
      "$M = (2, \\tfrac12)$ e $N = (2, \\tfrac34)$: as retas $AM$ e $AN$ têm tangentes $\\frac14$ e $\\frac38$.",
      "$\\tan(M\\hat{A}N) = \\frac{\\frac38 - \\frac14}{1 + \\frac38 \\cdot \\frac14} = \\frac{1/8}{35/32} = \\frac{4}{35}$.",
    ],
  },
  {
    ...q(38), theme: "algebra", topic: "Raízes em PA com uma raiz nula", difficulty: 2, tools: [],
    statement: [
      "Seja $p(x) = x^3 + ax^2 + bx$ um polinômio cujas raízes são não negativas e estão em progressão aritmética. Sabendo que a soma de seus coeficientes é igual a $10$, podemos afirmar que a soma das raízes de $p(x)$ é igual a",
    ],
    options: ["$9$.", "$8$.", "$3$.", "$\\frac92$.", "$10$."],
    correct: 0,
    hint: "$0$ é raiz e é a menor: as raízes são $0$, $d$ e $2d$. A soma dos coeficientes é $p(1)$.",
    solution: [
      "$p(x) = x(x - d)(x - 2d)$ e $p(1) = (1 - d)(1 - 2d) = 10 \\Rightarrow 2d^2 - 3d - 9 = 0 \\Rightarrow d = 3$ (pois $d \\ge 0$).",
      "Soma das raízes: $0 + 3 + 6 = 9$.",
    ],
  },
  {
    ...q(39), theme: "analitica", topic: "Ângulo entre tangentes por um ponto externo", difficulty: 2, tools: ["functions"],
    statement: [
      "Seja $\\gamma$ a circunferência de equação $x^2 + y^2 = 4$. Se $r$ e $s$ são duas retas que se interceptam no ponto $P = (1, 3)$ e são tangentes a $\\gamma$, então o cosseno do ângulo entre $r$ e $s$ é igual a",
    ],
    options: ["$\\frac15$.", "$\\frac{\\sqrt7}{7}$.", "$\\frac12$.", "$\\frac{\\sqrt2}{2}$.", "$\\frac{2\\sqrt6}{5}$."],
    correct: 0,
    hint: "No triângulo formado por $O$, $P$ e o ponto de tangência, o ângulo reto fica na tangência.",
    solution: [
      "$OP = \\sqrt{10}$ e o raio é 2, então metade do ângulo entre as tangentes tem $\\mathrm{sen}\\,\\alpha = \\frac{2}{\\sqrt{10}}$.",
      "$\\cos 2\\alpha = 1 - 2\\,\\mathrm{sen}^2\\alpha = 1 - \\frac{8}{10} = \\frac15$.",
    ],
    solutionScene: fn(["y = √(4 - x²)", "y = -√(4 - x²)", "y = 3 + ((-3 + 2√6)/3)(x - 1)", "y = 3 + ((-3 - 2√6)/3)(x - 1)"], 0.5, 1, 55),
  },
  {
    ...q(40), theme: "espacial", topic: "Cone a partir do setor planificado", difficulty: 1, tools: [],
    statement: [
      "A superfície lateral de um cone circular reto corresponde a um setor circular de $216°$, quando planificada. Se a geratriz do cone mede $10$ cm, então a medida de sua altura, em cm, é igual a",
    ],
    options: ["$5$.", "$6$.", "$7$.", "$8$.", "$9$."],
    correct: 3,
    hint: "O arco do setor é o comprimento da circunferência da base.",
    solution: [
      "Arco: $2\\pi \\cdot 10 \\cdot \\frac{216}{360} = 12\\pi = 2\\pi R$, então $R = 6$.",
      "Altura: $\\sqrt{10^2 - 6^2} = 8$.",
    ],
  },
  {
    ...q(41), theme: "algebra", topic: "Sistema impossível e lugar geométrico", difficulty: 3, tools: [],
    statement: [
      "Assinale a opção que identifica o lugar geométrico de todos os pares ordenados $(a, b) \\in \\mathbb{R}^2$ que tornam impossível o sistema linear $S \\begin{cases} -x + 5y = 10 \\\\ \\left(\\frac{a^2}{5} + 5b^2\\right)x + 10aby = 1 \\end{cases}$",
    ],
    options: ["Uma elipse", "Uma reta", "Uma parábola", "Uma hipérbole", "Um único ponto"],
    correct: 1,
    hint: "Impossível pede determinante nulo (retas paralelas) e equações não equivalentes.",
    solution: [
      "Determinante: $-10ab - 5\\left(\\frac{a^2}{5} + 5b^2\\right) = -(a + 5b)^2 = 0 \\Rightarrow a = -5b$.",
      "Com $a = -5b$, a 2ª equação vira $-10b^2(-x + 5y) = 1$, que contradiz a 1ª ($-100b^2 = 1$ não tem solução). O lugar é a reta $a = -5b$.",
    ],
  },
  {
    ...q(42), theme: "algebra", topic: "Raízes cúbicas de um complexo", difficulty: 2, tools: [],
    statement: [
      "Sabe-se que $-2 + 2i$ é uma das raízes quartas de um número complexo $z$. Então, no plano de Argand-Gauss, a área do triângulo, cujos vértices são as raízes cúbicas de $z$, é igual a",
    ],
    options: ["$4(\\sqrt3 + 1)$.", "$6\\sqrt3$.", "$8(\\sqrt3 - 1)$.", "$10\\sqrt3$.", "$12\\sqrt3$."],
    correct: 4,
    hint: "Calcule $z = (-2 + 2i)^4$ na forma trigonométrica.",
    solution: [
      "$z = (2\\sqrt2)^4\\,\\mathrm{cis}(4 \\cdot 135°) = 64\\,\\mathrm{cis}\\,180° = -64$.",
      "As raízes cúbicas têm módulo 4 e formam um triângulo equilátero inscrito no círculo de raio 4: área $\\frac{3\\sqrt3}{4} \\cdot 16 = 12\\sqrt3$.",
    ],
  },
  {
    ...q(43), theme: "algebra", topic: "Desigualdade, cúbica e PA de inversos", difficulty: 3, tools: [],
    statement: [
      "Considere as seguintes afirmações:",
      "**I.** $n$ é um número natural, então $\\frac{1}{n + 1} + \\frac{1}{n + 2} + \\dots + \\frac{1}{2n} \\ge \\frac12$.",
      "**II.** se $x$ é um número real e $x^3 + x + 1 = 0$, então $x^2 + \\frac1x + \\frac{1}{x^6} = 0$.",
      "**III.** se $a$, $b$ e $c$ são números reais positivos que formam, nessa ordem, uma progressão aritmética, então $\\frac{1}{\\sqrt b + \\sqrt c}$, $\\frac{1}{\\sqrt c + \\sqrt a}$, $\\frac{1}{\\sqrt a + \\sqrt b}$ formam, nessa ordem, uma progressão aritmética.",
      "É(são) VERDADEIRA(S)",
    ],
    options: ["apenas I.", "apenas I e II.", "apenas I e III.", "apenas II e III.", "todas."],
    correct: 2,
    hint: "Na III, racionalize cada fração usando a razão $d$ da PA.",
    solution: [
      "I: são $n$ parcelas, cada uma $\\ge \\frac{1}{2n}$. Verdadeira. II: $\\frac1x = -(x^2 + 1)$, então a expressão vale $-1 + \\frac{1}{(x + 1)^2}$, que só zera com $x = 0$ ou $x = -2$, e nenhum deles é raiz. Falsa.",
      "III: com razão $d$: $\\frac{1}{\\sqrt b + \\sqrt c} = \\frac{\\sqrt c - \\sqrt b}{d}$, $\\frac{1}{\\sqrt a + \\sqrt b} = \\frac{\\sqrt b - \\sqrt a}{d}$ e $\\frac{1}{\\sqrt c + \\sqrt a} = \\frac{\\sqrt c - \\sqrt a}{2d}$, a média dos outros dois. Verdadeira.",
    ],
  },
  {
    ...q(44), theme: "probabilidade", topic: "Soma das faces de dez moedas", difficulty: 2, tools: [],
    statement: [
      "As faces de dez moedas são numeradas de modo que: a primeira moeda tem faces 1 e 2; a segunda, 2 e 3; a terceira, 3 e 4, e assim sucessivamente até a décima moeda, com faces 10 e 11. As dez moedas são lançadas aleatoriamente e os números exibidos são somados. Então, a probabilidade de que essa soma seja igual a 60 é",
    ],
    options: ["$\\frac{63}{128}$.", "$\\frac{63}{256}$.", "$\\frac{63}{512}$.", "$\\frac{189}{512}$.", "$\\frac{189}{1024}$."],
    correct: 1,
    hint: "A soma é $1 + 2 + \\dots + 10 = 55$ mais o número de moedas que mostram a face maior.",
    solution: [
      "Soma $= 55 + X$, com $X$ o número de moedas na face maior. Soma 60 pede $X = 5$.",
      "$P = \\binom{10}{5} \\cdot \\frac{1}{2^{10}} = \\frac{252}{1024} = \\frac{63}{256}$.",
    ],
  },
  {
    ...q(45), theme: "algebra", topic: "Matrizes inteiras com inversa inteira", difficulty: 3, tools: [],
    statement: [
      "Considere as seguintes afirmações a respeito de matrizes $A$ de ordem $n \\times n$ inversíveis, tais que os seus elementos e os de sua inversa sejam todos números inteiros:",
      "**I.** $|\\det(A)| = 1$.",
      "**II.** $A^T = A^{-1}$.",
      "**III.** $A + A^{-1}$ é uma matriz diagonal.",
      "É(são) sempre VERDADEIRA(S)",
    ],
    options: ["apenas I.", "apenas III.", "apenas I e II.", "apenas I e III.", "todas."],
    correct: 0,
    hint: "$\\det A$ e $\\det A^{-1}$ são inteiros com produto 1. Para II e III, teste matrizes simples.",
    solution: [
      "I: $\\det A \\cdot \\det A^{-1} = 1$ com dois inteiros, então $\\det A = \\pm 1$. Verdadeira.",
      "II: $A = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$ tem inversa $\\begin{pmatrix} 1 & -1 \\\\ 0 & 1 \\end{pmatrix} \\ne A^T$. Falsa. III: $A = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}$ é a própria inversa e $A + A^{-1} = 2A$ não é diagonal. Falsa.",
    ],
  },
  {
    ...q(46), theme: "trigonometria", topic: "Soma de arcos-seno de cossenos", difficulty: 3, tools: [],
    statement: [
      "Seja $f: [-1, 1] \\to \\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$ a função definida por $f(x) = \\mathrm{arcsen}(x)$. Então, a soma $\\sum_{n=0}^{4} f\\left(\\cos\\frac{2\\pi}{3^n}\\right)$ é igual a",
    ],
    options: ["$\\frac{253}{162}\\pi$.", "$\\frac{245}{162}\\pi$.", "$-\\frac{152}{81}\\pi$.", "$-\\frac{82}{81}\\pi$.", "$-\\frac{79}{162}\\pi$."],
    correct: 1,
    hint: "Para $\\theta \\in [0, \\pi]$, $\\mathrm{arcsen}(\\cos\\theta) = \\frac{\\pi}{2} - \\theta$. O termo $n = 0$ é à parte.",
    solution: [
      "$n = 0$: $\\mathrm{arcsen}(\\cos 2\\pi) = \\frac{\\pi}{2}$. Para $n = 1, \\dots, 4$, $\\frac{2\\pi}{3^n} \\in [0, \\pi]$ e cada termo vale $\\frac{\\pi}{2} - \\frac{2\\pi}{3^n}$.",
      "Soma: $\\frac{\\pi}{2} + 2\\pi - 2\\pi\\left(\\frac13 + \\frac19 + \\frac1{27} + \\frac1{81}\\right) = \\frac{\\pi}{2} + \\frac{82\\pi}{81} = \\frac{245}{162}\\pi$.",
    ],
  },
  {
    ...q(47), theme: "espacial", topic: "Tronco, esfera e cilindro em PA de volumes", difficulty: 3, tools: [],
    statement: [
      "Os volumes de um tronco de cone, de uma esfera de raio 5 cm e de um cilindro de altura 11 cm formam nessa ordem uma progressão aritmética. O tronco de cone é obtido por rotação de um trapézio retângulo, de altura 4 cm e bases medindo 5 cm e 9 cm, em torno de uma reta passando pelo lado de menor medida. Então, o raio da base do cilindro é, em cm, igual a",
    ],
    options: ["$2\\sqrt2$.", "$2\\sqrt3$.", "$4$.", "$2\\sqrt5$.", "$2\\sqrt6$."],
    correct: 1,
    hint: "Os lados do trapézio são $4$, $5$, $9$ e $4\\sqrt2$: o menor é a altura.",
    solution: [
      "Girando em torno da altura: tronco com raios 5 e 9 e altura 4, $V = \\frac{4\\pi}{3}(25 + 45 + 81) = \\frac{604\\pi}{3}$. Esfera: $\\frac{500\\pi}{3}$.",
      "PA: cilindro $= 2 \\cdot \\frac{500\\pi}{3} - \\frac{604\\pi}{3} = 132\\pi = 11\\pi r^2$, então $r = 2\\sqrt3$.",
    ],
  },
  {
    ...q(48), theme: "algebra", topic: "Girard, divisibilidade e radicais", difficulty: 2, tools: [],
    statement: [
      "Considere as seguintes afirmações:",
      "**I.** se $x_1$, $x_2$ e $x_3$ são as raízes da equação $x^3 - 2x^2 + x + 2 = 0$, então $y_1 = x_2x_3$, $y_2 = x_1x_3$ e $y_3 = x_1x_2$ são as raízes da equação $y^3 - y^2 - 4y - 4 = 0$.",
      "**II.** a soma dos cubos de três números inteiros consecutivos é divisível por 9.",
      "**III.** $\\sqrt{\\frac{3 + \\sqrt5}{2}} = \\frac{1 + \\sqrt5}{2}$.",
      "É(são) VERDADEIRA(S)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas II e III.", "todas."],
    correct: 4,
    hint: "Na I, calcule soma, soma dos produtos dois a dois e produto dos $y_i$ por Girard.",
    solution: [
      "I: $\\sum y_i = x_1x_2 + x_1x_3 + x_2x_3 = 1$, $\\sum y_iy_j = x_1x_2x_3(x_1 + x_2 + x_3) = -2 \\cdot 2 = -4$ e $y_1y_2y_3 = (x_1x_2x_3)^2 = 4$: dá $y^3 - y^2 - 4y - 4$. Verdadeira.",
      "II: $(n - 1)^3 + n^3 + (n + 1)^3 = 3n(n^2 + 2)$; se $3 \\mid n$, $9 \\mid 3n$, senão $3 \\mid n^2 + 2$. Verdadeira. III: $\\left(\\frac{1 + \\sqrt5}{2}\\right)^2 = \\frac{6 + 2\\sqrt5}{4} = \\frac{3 + \\sqrt5}{2}$. Verdadeira.",
    ],
  },
];
