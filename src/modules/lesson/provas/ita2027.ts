/**
 * ITA 2027, 1ª fase: questões de matemática (1 a 12).
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app, sem copiar resoluções de cursinhos; respostas
 * conferidas com o gabarito oficial.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2027-1", exam: "ITA", year: 2027, phase: "1ª fase",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2027/1fase/ita2027_1fase_prova.pdf",
  answers: "oficial",
};

const q = (number: number) => ({ id: `ita-2027-1-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "analitica", topic: "Elipses com os mesmos focos", difficulty: 3, tools: [],
    statement: [
      "Sabe-se que a área de uma elipse é proporcional ao produto das medidas de seus eixos maior e menor. Considere duas elipses, $E_1$ e $E_2$, ambas com os mesmos focos. Sabe-se que a excentricidade de $E_1$ é duas vezes a de $E_2$ e que a área de $E_2$ é seis vezes a de $E_1$. O valor da excentricidade de $E_1$ é",
    ],
    options: ["$\\frac{\\sqrt{10}}{16}$.", "$\\frac{\\sqrt5}{8}$.", "$\\frac{\\sqrt{10}}{8}$.", "$\\frac{\\sqrt5}{4}$.", "$\\frac{\\sqrt{10}}{4}$."],
    correct: 4,
    hint: "Mesmos focos: mesmo $c$. Então $e = \\frac{c}{a}$ dá $a_2 = 2a_1$.",
    solution: [
      "$a_2 = 2a_1$ e $a_2 b_2 = 6a_1 b_1 \\Rightarrow b_2 = 3b_1$. Com $b^2 = a^2 - c^2$: $4a_1^2 - c^2 = 9(a_1^2 - c^2) \\Rightarrow 5a_1^2 = 8c^2$.",
      "$e_1^2 = \\frac{c^2}{a_1^2} = \\frac58$, logo $e_1 = \\frac{\\sqrt{10}}{4}$.",
    ],
  },
  {
    ...q(2), theme: "plana", topic: "Círculo inscrito no canto do quadrado", difficulty: 2, tools: [],
    statement: [
      "De um ponto $E$ pertencente ao lado $AB$ de um quadrado $ABCD$ de lado medindo $10$, é traçada uma reta $r$, paralela à diagonal $AC$, que intercepta o lado $BC$ no ponto $F$. Se a distância entre a reta $r$ e a diagonal $AC$ é $5$, então o raio da circunferência $C_1$ inscrita no triângulo $BEF$ é",
    ],
    options: ["$\\frac52$.", "$(2 - \\sqrt2)$.", "$(2 - \\sqrt2)^2$.", "$\\frac52(2 - \\sqrt2)^2$.", "$(1 - \\sqrt2)$."],
    correct: 3,
    hint: "$BEF$ é retângulo isósceles em $B$. Compare a distância de $B$ até $AC$ com a de $B$ até $r$.",
    solution: [
      "Com catetos $t$: a distância de $B$ a $r$ é $\\frac{t}{\\sqrt2}$, e a de $B$ a $AC$ é $5\\sqrt2$. Então $\\frac{t}{\\sqrt2} = 5\\sqrt2 - 5$, ou seja, $t = 5(2 - \\sqrt2)$.",
      "No triângulo retângulo isósceles, o raio inscrito é $\\frac{t(2 - \\sqrt2)}{2} = \\frac52(2 - \\sqrt2)^2$.",
    ],
  },
  {
    ...q(3), theme: "analitica", topic: "Maior área com vértice numa circunferência", difficulty: 2, tools: ["functions"],
    statement: [
      "Seja $ABC$ um triângulo no plano cartesiano com vértices $A = (0, 0)$, $B = (2, 4)$ e $C$, o qual pertence à circunferência de raio $2$ e centro $(4, 0)$. A maior área possível para o triângulo $ABC$ é",
    ],
    options: ["$12$.", "$10 + \\sqrt5$.", "$8 + 2\\sqrt5$.", "$6 + 3\\sqrt5$.", "$4 + 4\\sqrt5$."],
    correct: 2,
    hint: "A base $AB$ é fixa. A maior altura é a distância do centro à reta $AB$ mais o raio.",
    solution: [
      "$AB = 2\\sqrt5$, na reta $2x - y = 0$. Distância de $(4, 0)$ a ela: $\\frac{8}{\\sqrt5}$. Altura máxima: $\\frac{8}{\\sqrt5} + 2$.",
      "Área máxima: $\\frac12 \\cdot 2\\sqrt5 \\cdot \\left(\\frac{8}{\\sqrt5} + 2\\right) = 8 + 2\\sqrt5$.",
    ],
    solutionScene: fn(["y = 2x", "y = √(4 - (x - 4)²)", "y = -√(4 - (x - 4)²)"], 3, 1, 50),
  },
  {
    ...q(4), theme: "algebra", topic: "Matrizes ortogonais, comutação e posto", difficulty: 3, tools: [],
    statement: [
      "Considere as afirmações abaixo:",
      "**I.** Sejam $A, B \\in M_n(\\mathbb{R})$, com $A$ invertível, $A^t = A^{-1}$ e $B$ simétrica. Então, $A(I_n - BA)^t = A - B$.",
      "**II.** Sejam $A, B \\in M_n(\\mathbb{R})$ matrizes que comutam. Se $A^2 = B^2$, então $A = B$ ou $A = -B$.",
      "**III.** Para quaisquer números naturais $n$ e $m$, existem matrizes $A \\in M_{n,m}(\\mathbb{R})$ e $B \\in M_{m,n}(\\mathbb{R})$ tais que $AB$ é invertível.",
      "É (São) VERDADEIRA(S):",
    ],
    options: ["Apenas **I**.", "Apenas **II**.", "Apenas **III**.", "Apenas **I** e **II**.", "Apenas **I** e **III**."],
    correct: 0,
    hint: "Na II, teste $A = \\mathrm{diag}(1, -1)$ e $B = I_2$. Na III, pense no posto de $AB$.",
    solution: [
      "I: $(I_n - BA)^t = I_n - A^t B$, então $A(I_n - A^t B) = A - AA^t B = A - B$. Verdadeira.",
      "II: $A = \\mathrm{diag}(1, -1)$ e $B = I_2$ comutam e $A^2 = B^2 = I_2$, mas $A \\ne \\pm B$. Falsa. III: o posto de $AB$ é no máximo $m$; se $m < n$, $AB$ ($n \\times n$) não é invertível. Falsa.",
    ],
  },
  {
    ...q(5), theme: "probabilidade", topic: "Três jogadores com moedas", difficulty: 3, tools: [],
    statement: [
      "Três jogadores disputam um jogo, arremessando moedas. O jogador $A$ arremessa uma moeda repetidas vezes até que obtenha cara, recebendo um ponto por lançamento. O jogador $B$ joga três moedas e recebe um ponto por cada coroa. O jogador $C$ joga uma moeda e recebe três pontos se obtiver coroa e zero caso contrário. Considere as seguintes afirmações:",
      "**I.** A probabilidade de $A$ fazer mais pontos que $B$ é maior que $50\\%$.",
      "**II.** A probabilidade de empate entre $A$ e $B$ é maior que $25\\%$.",
      "**III.** A probabilidade de $B$ fazer mais pontos que $C$ é maior que $50\\%$.",
      "É (São) VERDADEIRA(S):",
    ],
    options: ["Nenhuma.", "Apenas **I**.", "Apenas **II**.", "Apenas **I** e **II**.", "Apenas **I** e **III**."],
    correct: 2,
    hint: "$P(A = k) = \\frac{1}{2^k}$ e $P(A > k) = \\frac{1}{2^k}$; $B$ é binomial com $P = \\frac18, \\frac38, \\frac38, \\frac18$.",
    solution: [
      "I: $P(A > B) = \\frac18 \\cdot 1 + \\frac38 \\cdot \\frac12 + \\frac38 \\cdot \\frac14 + \\frac18 \\cdot \\frac18 = \\frac{27}{64} < 50\\%$. II: $P(A = B) = \\frac38 \\cdot \\frac12 + \\frac38 \\cdot \\frac14 + \\frac18 \\cdot \\frac18 = \\frac{19}{64} \\approx 29{,}7\\%$.",
      "III: $B$ só supera $C$ quando $C = 0$ e $B \\ge 1$: $\\frac12 \\cdot \\frac78 = \\frac{7}{16} < 50\\%$. Só a II é verdadeira.",
    ],
  },
  {
    ...q(6), theme: "algebra", topic: "Potências de complexos e argumento do produto", difficulty: 2, tools: [],
    statement: [
      "Sejam $m, n \\in \\mathbb{N}$, $z = \\left(\\frac34 + \\frac{\\sqrt3}{4}i\\right)^m$ e $w = \\left(-\\frac{\\sqrt2}{2} + \\frac{\\sqrt6}{2}i\\right)^n$. Sabendo que $|z| = \\frac{81}{256}$ e $|w| = 16$, então um argumento de $zw$ é igual a",
    ],
    options: ["$\\frac{\\pi}{6}$.", "$\\frac{\\pi}{3}$.", "$\\frac{2\\pi}{3}$.", "$\\frac{7\\pi}{6}$.", "$\\frac{4\\pi}{3}$."],
    correct: 2,
    hint: "Ache o módulo e o argumento de cada base; os módulos dão $m$ e $n$.",
    solution: [
      "Base de $z$: módulo $\\frac{\\sqrt3}{2}$, argumento $\\frac{\\pi}{6}$; $\\left(\\frac{\\sqrt3}{2}\\right)^m = \\frac{3^4}{2^8} \\Rightarrow m = 8$. Base de $w$: módulo $\\sqrt2$, argumento $\\frac{2\\pi}{3}$; $\\sqrt2^{\\,n} = 16 \\Rightarrow n = 8$.",
      "$\\arg(zw) = 8 \\cdot \\frac{\\pi}{6} + 8 \\cdot \\frac{2\\pi}{3} = \\frac{20\\pi}{3} \\equiv \\frac{2\\pi}{3}$.",
    ],
  },
  {
    ...q(7), theme: "trigonometria", topic: "Equação com tangente do arco metade", difficulty: 3, tools: ["functions"],
    statement: [
      "Determine todos os números $x \\in \\mathbb{R}$ que satisfazem a equação $\\dfrac{\\mathrm{sen}^2(x)}{1 - \\cos(x)} \\cdot \\mathrm{tg}\\left(\\dfrac{x}{2}\\right) = 1 - \\mathrm{sen}(x) - \\cos(x)$.",
    ],
    options: [
      "$x = 2\\,\\mathrm{arctg}(2) + k\\pi, k \\in \\mathbb{Z}$.",
      "$x = 2\\,\\mathrm{arctg}(2) + 2k\\pi, k \\in \\mathbb{Z}$.",
      "$x = 2\\,\\mathrm{arctg}(3) + 2k\\pi, k \\in \\mathbb{Z}$.",
      "$x = 2\\,\\mathrm{arctg}(4) + k\\pi, k \\in \\mathbb{Z}$.",
      "$x = 2\\,\\mathrm{arctg}(4) + 2k\\pi, k \\in \\mathbb{Z}$.",
    ],
    correct: 1,
    hint: "$\\frac{\\mathrm{sen}^2 x}{1 - \\cos x} = 1 + \\cos x$ e $\\mathrm{tg}\\frac{x}{2} = \\frac{\\mathrm{sen}\\,x}{1 + \\cos x}$. Cuidado com o domínio.",
    solution: [
      "Onde está definido ($\\cos x \\ne \\pm 1$), o lado esquerdo é $\\mathrm{sen}\\,x$. A equação vira $2\\,\\mathrm{sen}\\,x + \\cos x = 1$.",
      "Com $t = \\mathrm{tg}\\frac{x}{2}$: $\\frac{4t + 1 - t^2}{1 + t^2} = 1 \\Rightarrow 2t^2 = 4t$, então $t = 0$ (descartado, pois dá $\\cos x = 1$) ou $t = 2$: $x = 2\\,\\mathrm{arctg}(2) + 2k\\pi$.",
    ],
    solutionScene: fn(["y = 2sin(x) + cos(x)", "y = 1"], 2, 0.5, 45),
  },
  {
    ...q(8), theme: "funcoes", topic: "Equações funcionais", difficulty: 3, tools: [],
    statement: [
      "Seja $f: \\mathbb{R} \\to \\mathbb{R}$ uma função. Considere as seguintes afirmações:",
      "**I.** Se $f(x) = f(f(x))$ para todo $x \\in \\mathbb{R}$, então $f$ é uma função constante.",
      "**II.** Se $f(f(x)) = 2x - 7$ para todo $x \\in \\mathbb{R}$, então $f$ é uma função bijetora.",
      "**III.** Se $f(x) + 2f(-x) = x + 1$ para todo $x \\in \\mathbb{R}$, então $f$ é uma função afim.",
      "É (São) VERDADEIRA(S):",
    ],
    options: ["Nenhuma.", "Apenas **II**.", "Apenas **I** e **II**.", "Apenas **II** e **III**.", "**I**, **II** e **III**."],
    correct: 3,
    hint: "Na III, troque $x$ por $-x$ e resolva o sistema em $f(x)$ e $f(-x)$.",
    solution: [
      "I: a identidade satisfaz $f(f(x)) = f(x)$ e não é constante. Falsa. II: $f(a) = f(b) \\Rightarrow 2a - 7 = 2b - 7$, então $f$ é injetora; e todo $y$ é $f(f(x))$ para algum $x$, então $f$ é sobrejetora. Verdadeira.",
      "III: com $f(-x) + 2f(x) = -x + 1$, o sistema dá $f(x) = -x + \\frac13$, que é afim. Verdadeira.",
    ],
  },
  {
    ...q(9), theme: "combinatoria", topic: "Subconjuntos com somas iguais (casa dos pombos)", difficulty: 4, tools: [],
    statement: [
      "Para todo subconjunto $S \\subset \\{n \\in \\mathbb{N} : 1 \\le n \\le 60\\}$ com $9$ elementos, considere as seguintes afirmações:",
      "**I.** Existe um subconjunto de $S$ com $4$ elementos cuja soma é menor ou igual a $220$.",
      "**II.** Existe um subconjunto $A$ de $S$, com $A \\ne \\emptyset$ e $A \\ne S$, tal que a soma dos elementos de $A$ é igual à soma dos elementos de $S \\setminus A$.",
      "**III.** Existem subconjuntos $A$ e $B$ de $S$, distintos e não vazios, tais que a soma dos elementos de $A$ é igual à soma dos elementos de $B$.",
      "É (São) VERDADEIRA(S):",
    ],
    options: ["Apenas **I**.", "Apenas **II**.", "Apenas **III**.", "Apenas **I** e **III**.", "**I**, **II** e **III**."],
    correct: 3,
    hint: "Na III, conte os subconjuntos não vazios e o maior valor que uma soma pode ter.",
    solution: [
      "I: os 4 menores elementos somam no máximo $52 + 53 + 54 + 55 = 214 \\le 220$. Verdadeira. II: se a soma de $S$ for ímpar, não dá para dividir em duas partes iguais. Falsa.",
      "III: há $2^9 - 1 = 511$ subconjuntos não vazios e as somas vão de $1$ a no máximo $52 + 53 + \\dots + 60 = 504$. Pela casa dos pombos, dois têm a mesma soma. Verdadeira.",
    ],
  },
  {
    ...q(10), theme: "algebra", topic: "Grau de p(p(x)) − p(x³)", difficulty: 4, tools: [],
    statement: [
      "Seja $p(x)$ um polinômio com coeficientes reais tal que $p(1 + i) = 0$ e $p(1) = -1$. Sabendo que $p(p(x)) - p(x^3)$ é um polinômio de grau $8$, o valor de $p(-1)$ é",
    ],
    options: ["$-50$.", "$-5$.", "$-1$.", "$-3$.", "$-15$."],
    correct: 4,
    hint: "Com grau $d$, os graus são $d^2$ e $3d$. Para sobrar grau 8, os termos de grau 9 precisam se cancelar.",
    solution: [
      "Nem $d^2$ nem $3d$ vale 8, então $d = 3$ e os termos $x^9$ se cancelam: $a^4 = a$, logo o coeficiente líder é $a = 1$. Como $1 \\pm i$ são raízes: $p(x) = (x^2 - 2x + 2)(x - r)$, e $p(1) = 1 - r = -1$ dá $r = 2$.",
      "(O termo $x^8$ vem de $3 \\cdot (-4) \\ne 0$, confirmando grau 8.) $p(-1) = (1 + 2 + 2)(-3) = -15$.",
    ],
  },
  {
    ...q(11), theme: "espacial", topic: "Volume de tetraedro com arestas opostas iguais", difficulty: 3, tools: [],
    statement: [
      "Um tetraedro possui quatro arestas de tamanho $\\sqrt3$ e duas arestas opostas de tamanho $2$. O volume desse tetraedro é",
    ],
    options: ["$\\frac13$.", "$\\frac23$.", "$\\frac43$.", "$1$.", "$\\frac53$."],
    correct: 1,
    hint: "Com $AB = CD = 2$, seja $M$ o ponto médio de $AB$: o plano $CMD$ é perpendicular a $AB$.",
    solution: [
      "$CM = DM = \\sqrt{3 - 1} = \\sqrt2$ e $CD = 2$, então o triângulo $CMD$ é retângulo em $M$, de área $1$. Como $AB \\perp$ plano $CMD$:",
      "$V = \\frac13 \\cdot 1 \\cdot AB = \\frac23$.",
    ],
  },
  {
    ...q(12), theme: "algebra", topic: "Raízes inteiras e restos módulo 5", difficulty: 4, tools: [],
    statement: [
      "Considere um polinômio dado por $p(x) = x^4 + ax^3 + bx^2 + cx - 21$, em que $a$, $b$ e $c$ são números reais. Sabe-se que $p(x)$ possui quatro raízes inteiras e que, para todo inteiro $n$ que não seja múltiplo de $5$, o valor de $p(n)$ é múltiplo de $5$. Determine o valor de $a^2 + b^2 + c^2$.",
    ],
    options: ["$375$.", "$600$.", "$1368$.", "$1624$.", "$2025$."],
    correct: 1,
    hint: "$p(n) = (n - r_1)(n - r_2)(n - r_3)(n - r_4)$: para $n \\equiv 1, 2, 3, 4 \\pmod 5$, alguma raiz deixa o mesmo resto.",
    solution: [
      "As 4 raízes deixam restos $1, 2, 3, 4$ módulo 5, uma cada, e têm produto $-21$. As escolhas são $\\{1, -1, 3, 7\\}$ ou $\\{1, -1, -3, -7\\}$.",
      "$(x^2 - 1)(x^2 \\mp 10x + 21) = x^4 \\mp 10x^3 + 20x^2 \\pm 10x - 21$. Nos dois casos, $a^2 + b^2 + c^2 = 100 + 400 + 100 = 600$.",
    ],
  },
];
