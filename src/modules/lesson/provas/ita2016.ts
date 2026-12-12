/**
 * ITA 2016, 3º dia (matemática): testes 1 a 20 (menos a 3) e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app; respostas conferidas com a resolução comentada
 * do Objetivo (gabarito oficial desse ano não disponível). A Q3 ficou de fora:
 * nenhuma alternativa está certa (há 11 ternos em PG, não 8).
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2016-3", exam: "ITA", year: 2016, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2016/3dia/ita2016_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2016-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "funcoes", topic: "Logaritmo, exponenciais e uma equação sem solução", difficulty: 3, tools: [],
    statement: [
      "Considere as seguintes afirmações:",
      "I. A função $f(x) = \\log_{10}\\left(\\frac{x - 1}{x}\\right)$ é estritamente crescente no intervalo $]1, +\\infty[$.",
      "II. A equação $2^{x+2} = 3^{x-1}$ possui uma única solução real.",
      "III. A equação $(x + 1)^x = x$ admite pelo menos uma solução real positiva.",
      "É (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas I e II.", "apenas II e III.", "I, II e III.", "apenas III."],
    correct: 1,
    hint: "I: $\\frac{x - 1}{x} = 1 - \\frac1x$. III: compare $(x + 1)^x$ com $1$ e com $x$.",
    solution: [
      "I: $1 - \\frac1x$ cresce em $]1, +\\infty[$ e o $\\log$ é crescente. Verdadeira.",
      "II: aplicando $\\ln$, $(x + 2)\\ln 2 = (x - 1)\\ln 3$ é uma equação do 1º grau com coeficiente $\\ln 2 - \\ln 3 \\ne 0$. Verdadeira.",
      "III: para $0 < x < 1$, $(x + 1)^x > 1 > x$; para $x \\ge 1$, Bernoulli dá $(1 + x)^x \\ge 1 + x^2 > x$. Falsa.",
    ],
  },
  {
    ...q(2), theme: "funcoes", topic: "Número de dígitos de uma raiz sétima", difficulty: 2, tools: [],
    statement: ["Se $x$ é um número natural com $2015$ dígitos, então o número de dígitos da parte inteira de $\\sqrt[7]{x}$ é igual a"],
    options: ["$285$.", "$286$.", "$287$.", "$288$.", "$289$."],
    correct: 3,
    hint: "$10^{2014} \\le x < 10^{2015}$. Tire a raiz sétima dos expoentes.",
    solution: [
      "$10^{2014/7} \\le \\sqrt[7]{x} < 10^{2015/7}$, isto é, $10^{287{,}7\\ldots} \\le \\sqrt[7]{x} < 10^{287{,}8\\ldots}$.",
      "A parte inteira fica entre $10^{287}$ e $10^{288}$: tem $288$ dígitos.",
    ],
  },
  {
    ...q(4), theme: "trigonometria", topic: "Seno do arco triplo no 3º quadrante", difficulty: 2, tools: [],
    statement: ["Se $\\mathrm{tg}\\,x = \\sqrt7$ e $x \\in \\left[\\pi, \\frac{3\\pi}{2}\\right]$, então $\\mathrm{sen}\\,3x$ é igual a"],
    options: ["$-\\frac{\\sqrt{14}}{8}$.", "$\\frac{\\sqrt{14}}{8}$.", "$\\frac{\\sqrt{14}}{4}$.", "$-\\frac{\\sqrt{14}}{4}$.", "$\\frac{\\sqrt{14}}{6}$."],
    correct: 1,
    hint: "No 3º quadrante seno e cosseno são negativos. $\\mathrm{sen}\\,3x = \\mathrm{sen}\\,x(3 - 4\\,\\mathrm{sen}^2 x)$.",
    solution: [
      "$\\sec^2 x = 8$, então $\\cos x = -\\frac{1}{2\\sqrt2}$ e $\\mathrm{sen}\\,x = -\\frac{\\sqrt7}{2\\sqrt2}$, com $\\mathrm{sen}^2 x = \\frac78$.",
      "$\\mathrm{sen}\\,3x = \\mathrm{sen}\\,x\\left(3 - \\frac72\\right) = -\\frac12\\,\\mathrm{sen}\\,x = \\frac{\\sqrt7}{4\\sqrt2} = \\frac{\\sqrt{14}}{8}$.",
    ],
  },
  {
    ...q(5), theme: "funcoes", topic: "Sequência definida por logaritmo", difficulty: 2, tools: [],
    statement: [
      "Seja $(a_1, a_2, a_3, \\ldots)$ a sequência definida da seguinte forma: $a_1 = 1000$ e $a_n = \\log_{10}(1 + a_{n-1})$ para $n \\ge 2$. Considere as afirmações a seguir:",
      "I. A sequência $(a_n)$ é decrescente.",
      "II. $a_n > 0$ para todo $n \\ge 1$.",
      "III. $a_n < 1$ para todo $n \\ge 3$.",
      "É (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas I e II.", "apenas II e III.", "I, II e III.", "apenas III."],
    correct: 3,
    hint: "Para $t > 0$, vale $0 < \\log_{10}(1 + t) < t$.",
    solution: [
      "I e II: como $0 < \\log_{10}(1 + t) < t$ para $t > 0$, todos os termos são positivos e cada um é menor que o anterior.",
      "III: $a_2 = \\log_{10} 1001 \\approx 3$ e $a_3 = \\log_{10}(1 + a_2) \\approx 0{,}6 < 1$; se $a_n < 1$, então $a_{n+1} < \\log_{10} 2 < 1$.",
    ],
  },
  {
    ...q(6), theme: "plana", topic: "Polígonos regulares: apótema e lado", difficulty: 2, tools: [],
    statement: [
      "Seja $P_n$ um polígono convexo regular de $n$ lados, com $n \\ge 3$. Considere as afirmações a seguir:",
      "I. $P_n$ é inscritível numa circunferência.",
      "II. $P_n$ é circunscritível a uma circunferência.",
      "III. Se $\\ell_n$ é o comprimento de um lado de $P_n$ e $a_n$ é o comprimento de um apótema de $P_n$, então $\\frac{a_n}{\\ell_n} \\le 1$ para todo $n \\ge 3$.",
      "É (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas I e II.", "I, II e III."],
    correct: 3,
    hint: "$\\frac{a_n}{\\ell_n} = \\frac12 \\cot\\frac{\\pi}{n}$. O que acontece quando $n$ cresce?",
    solution: [
      "I e II valem para todo polígono regular (o centro equidista dos vértices e dos lados).",
      "III: $\\frac{a_n}{\\ell_n} = \\frac12\\cot\\frac\\pi n$ cresce sem limite; já para $n = 7$ passa de $1$. Falsa.",
    ],
  },
  {
    ...q(7), theme: "plana", topic: "Triângulo inscrito com lado igual ao diâmetro", difficulty: 2, tools: [],
    statement: [
      "Um triângulo está inscrito numa circunferência de raio $1$ cm. O seu maior lado mede $2$ cm e sua área é de $\\frac{1}{\\sqrt2}$ cm². Então, o menor lado do triângulo, em cm, mede",
    ],
    options: ["$1 - \\frac{1}{\\sqrt2}$.", "$\\sqrt{2 - \\sqrt2}$.", "$\\frac{1}{\\sqrt2}$.", "$\\frac{2}{\\sqrt6}$.", "$\\frac{3}{\\sqrt6}$."],
    correct: 1,
    hint: "Um lado igual ao diâmetro faz o triângulo ser retângulo.",
    solution: [
      "Catetos $b$ e $c$: $b^2 + c^2 = 4$ e $\\frac{bc}{2} = \\frac{1}{\\sqrt2}$, ou seja, $bc = \\sqrt2$.",
      "$b^2$ e $c^2$ são raízes de $t^2 - 4t + 2 = 0$: $t = 2 \\pm \\sqrt2$. O menor lado é $\\sqrt{2 - \\sqrt2}$.",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Sistema linear impossível", difficulty: 2, tools: [],
    statement: [
      "Se o sistema de equações $\\begin{cases} x + y + 4z = 2 \\\\ x + 2y + 7z = 3 \\\\ 3x + y + az = b \\end{cases}$ é impossível, então os valores de $a$ e $b$ são tais que",
    ],
    options: ["$a = 6$ e $b \\ne 4$.", "$a \\ne 6$ e $b \\ne 4$.", "$a \\ne 6$ e $b = 4$.", "$a = 6$ e $b = 4$.", "$a$ é arbitrário e $b \\ne 4$."],
    correct: 0,
    hint: "Calcule o determinante. Quando ele zera, veja se a 3ª equação é combinação das outras duas.",
    solution: [
      "$\\det = a - 6$: precisa $a = 6$.",
      "Com $a = 6$, $5L_1 - 2L_2 = (3, 1, 6 \\mid 4)$. A 3ª equação é essa combinação se $b = 4$ (indeterminado); se $b \\ne 4$, impossível.",
    ],
  },
  {
    ...q(9), theme: "analitica", topic: "Ângulo central entre pontos de interseção", difficulty: 2, tools: ["functions"],
    statement: [
      "Se $P$ e $Q$ são pontos que pertencem à circunferência $x^2 + y^2 = 4$ e à reta $y = 2(1 - x)$, então o valor do cosseno do ângulo $P\\hat OQ$ é igual a",
    ],
    options: ["$-\\frac35$.", "$-\\frac37$.", "$-\\frac25$.", "$-\\frac45$.", "$-\\frac17$."],
    correct: 0,
    hint: "Ache $P$ e $Q$ e use o produto escalar de $\\vec{OP}$ e $\\vec{OQ}$.",
    solution: [
      "$x^2 + 4(1 - x)^2 = 4 \\Rightarrow 5x^2 - 8x = 0$: $P = (0, 2)$ e $Q = \\left(\\frac85, -\\frac65\\right)$.",
      "$\\cos P\\hat OQ = \\frac{0 \\cdot \\frac85 + 2 \\cdot (-\\frac65)}{2 \\cdot 2} = -\\frac35$.",
    ],
    solutionScene: fn(["y = √(4 - x²)", "y = -√(4 - x²)", "y = 2(1 - x)"], 0, 0, 80),
  },
  {
    ...q(10), theme: "trigonometria", topic: "Triângulo retângulo com perímetro dado", difficulty: 3, tools: [],
    statement: [
      "Um triângulo retângulo tem perímetro igual a $\\ell\\sqrt5$, em que $\\ell$ é o comprimento da hipotenusa. Se $\\alpha$ e $\\beta$ são seus ângulos agudos, com $\\alpha < \\beta$, então $\\mathrm{sen}(\\beta - \\alpha)$ é igual a",
    ],
    options: ["$5 - 2\\sqrt5$.", "$-6 + 3\\sqrt5$.", "$\\sqrt{16\\sqrt5 - 35}$.", "$\\sqrt{20\\sqrt5 - 44}$.", "$\\sqrt{18\\sqrt5 - 40}$."],
    correct: 3,
    hint: "Tome $\\ell = 1$, catetos $a < b$. Então $\\mathrm{sen}(\\beta - \\alpha) = b^2 - a^2$.",
    solution: [
      "$a + b = \\sqrt5 - 1$ e $a^2 + b^2 = 1$, logo $2ab = (\\sqrt5 - 1)^2 - 1 = 5 - 2\\sqrt5$.",
      "$\\mathrm{sen}\\,\\beta\\cos\\alpha - \\cos\\beta\\,\\mathrm{sen}\\,\\alpha = b \\cdot b - a \\cdot a = (b - a)(b + a)$, com $(b - a)^2 = 1 - 2ab = 2\\sqrt5 - 4$.",
      "$(b^2 - a^2)^2 = (2\\sqrt5 - 4)(6 - 2\\sqrt5) = 20\\sqrt5 - 44$.",
    ],
  },
  {
    ...q(11), theme: "algebra", topic: "Transposta, inversa e produto", difficulty: 1, tools: [],
    statement: [
      "Se $M = \\begin{bmatrix} 1 & -1 \\\\ 2 & 0 \\end{bmatrix}$ e $N = \\begin{bmatrix} 2 & 1 \\\\ -1 & 3 \\end{bmatrix}$, então $MN^T - M^{-1}N$ é igual a",
    ],
    options: [
      "$\\begin{bmatrix} \\frac32 & -\\frac52 \\\\ \\frac52 & -\\frac32 \\end{bmatrix}$.", "$\\begin{bmatrix} \\frac32 & -\\frac12 \\\\ \\frac72 & -\\frac52 \\end{bmatrix}$.",
      "$\\begin{bmatrix} \\frac32 & -\\frac{11}{2} \\\\ \\frac{13}{2} & -\\frac52 \\end{bmatrix}$.", "$\\begin{bmatrix} \\frac32 & -\\frac52 \\\\ \\frac{13}{2} & -\\frac32 \\end{bmatrix}$.",
      "$\\begin{bmatrix} \\frac32 & -\\frac{11}{2} \\\\ \\frac{13}{2} & -\\frac32 \\end{bmatrix}$.",
    ],
    correct: 2,
    hint: "$\\det M = 2$, então $M^{-1} = \\frac12\\begin{bmatrix} 0 & 1 \\\\ -2 & 1 \\end{bmatrix}$.",
    solution: [
      "$MN^T = \\begin{bmatrix} 1 & -4 \\\\ 4 & -2 \\end{bmatrix}$ e $M^{-1}N = \\frac12\\begin{bmatrix} -1 & 3 \\\\ -5 & 1 \\end{bmatrix}$.",
      "Diferença: $\\begin{bmatrix} \\frac32 & -\\frac{11}{2} \\\\ \\frac{13}{2} & -\\frac52 \\end{bmatrix}$.",
    ],
  },
  {
    ...q(12), theme: "algebra", topic: "Três afirmações sobre complexos", difficulty: 3, tools: [],
    statement: [
      "Considere as afirmações a seguir:",
      "I. Se $z$ e $w$ são números complexos tais que $z - iw = 1 - 2i$ e $w - z = 2 + 3i$, então $z^2 + w^2 = -3 + 6i$.",
      "II. A soma de todos os números complexos $z$ que satisfazem $2|z|^2 + z^2 = 4 + 2i$ é igual a zero.",
      "III. Se $z = 1 - i$, então $z^{59} = 2^{29}(-1 + i)$.",
      "É (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas I e II.", "apenas I e III.", "apenas II e III.", "I, II e III."],
    correct: 1,
    hint: "II: se $z$ é solução, $-z$ também é. III: $(1 - i)^2 = -2i$.",
    solution: [
      "I: somando, $w(1 - i) = 3 + i \\Rightarrow w = 1 + 2i$ e $z = -1 - i$; $z^2 + w^2 = 2i + (-3 + 4i) = -3 + 6i$. Verdadeira.",
      "II: a equação só tem $|z|^2$ e $z^2$, então as soluções vêm aos pares $z$ e $-z$. Verdadeira.",
      "III: $z^{58} = (-2i)^{29} = -2^{29}i$ e $z^{59} = -2^{29}i(1 - i) = 2^{29}(-1 - i)$. Falsa.",
    ],
  },
  {
    ...q(13), theme: "plana", topic: "Triângulo das tangentes por uma corda", difficulty: 2, tools: [],
    statement: [
      "Sejam $\\lambda$ uma circunferência de raio $4$ cm e $\\overline{PQ}$ uma corda em $\\lambda$ de comprimento $4$ cm. As tangentes a $\\lambda$ em $P$ e em $Q$ interceptam-se no ponto $R$ exterior a $\\lambda$. Então, a área do triângulo $PQR$, em cm², é igual a",
    ],
    options: ["$\\frac{2\\sqrt3}{3}$.", "$\\frac{3\\sqrt2}{2}$.", "$\\frac{\\sqrt6}{2}$.", "$\\frac{2\\sqrt3}{5}$.", "$\\frac{4\\sqrt3}{3}$."],
    correct: 4,
    hint: "A corda igual ao raio corresponde a um ângulo central de $60^\\circ$.",
    solution: [
      "Ângulo central $60^\\circ$, então o ângulo entre corda e tangente é $30^\\circ$: $PQR$ é isósceles com ângulos de base $30^\\circ$.",
      "Altura $2\\,\\mathrm{tg}\\,30^\\circ = \\frac{2}{\\sqrt3}$ e área $\\frac{4 \\cdot \\frac{2}{\\sqrt3}}{2} = \\frac{4\\sqrt3}{3}$.",
    ],
  },
  {
    ...q(14), theme: "analitica", topic: "Reta vertical que divide a área ao meio", difficulty: 3, tools: [],
    statement: [
      "Se a reta de equação $x = a$ divide o quadrilátero cujos vértices são $(0, 1)$, $(2, 0)$, $(4, 0)$ e $(6, 4)$ em duas regiões de mesma área, então o valor de $a$ é igual a",
    ],
    options: ["$2\\sqrt5 - 1$.", "$2\\sqrt6 - 1$.", "$3\\sqrt5 - 4$.", "$2\\sqrt7 - 2$.", "$3\\sqrt7 - 5$."],
    correct: 3,
    hint: "A área total é $10$. O lado de cima é a reta $y = 1 + \\frac x2$; para $2 < a < 4$, a parte da esquerda é um trapézio menos um triângulo.",
    solution: [
      "Pela fórmula do polígono, a área é $10$; cada parte tem $5$.",
      "Para $2 \\le a \\le 4$, a parte da esquerda tem área $\\int_0^a \\left(1 + \\frac x2\\right)dx - \\frac{2 \\cdot 1}{2} = a + \\frac{a^2}{4} - 1$ (debaixo da reta de cima, tirando o triângulo de vértices $(0,0)$, $(0,1)$, $(2,0)$).",
      "$a + \\frac{a^2}{4} - 1 = 5 \\Rightarrow a^2 + 4a - 24 = 0 \\Rightarrow a = -2 + 2\\sqrt7$.",
    ],
  },
  {
    ...q(15), theme: "algebra", topic: "Expoentes em PG e raízes do polinômio", difficulty: 3, tools: [],
    statement: [
      "Seja $p$ o polinômio dado por $p(x) = x^8 + x^m - 2x^n$, em que os expoentes $8, m, n$ formam, nesta ordem, uma progressão geométrica cuja soma dos termos é igual a $14$. Considere as seguintes afirmações:",
      "I. $x = 0$ é uma raiz dupla de $p$.",
      "II. $x = 1$ é uma raiz dupla de $p$.",
      "III. $p$ tem quatro raízes com parte imaginária não nula.",
      "Destas, é (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas I e II.", "apenas I e III.", "apenas II e III.", "I, II e III."],
    correct: 2,
    hint: "$8 + 8q + 8q^2 = 14$ dá a razão. Depois fatore $p$.",
    solution: [
      "$4q^2 + 4q - 3 = 0 \\Rightarrow q = \\frac12$: $m = 4$ e $n = 2$.",
      "$p(x) = x^2(x^6 + x^2 - 2) = x^2(x^2 - 1)(x^4 + x^2 + 2)$.",
      "$0$ é raiz dupla (I), $1$ é raiz simples (II falsa) e $x^4 + x^2 + 2$ tem $x^2 = \\frac{-1 \\pm i\\sqrt7}{2}$: quatro raízes não reais (III).",
    ],
  },
  {
    ...q(16), theme: "plana", topic: "Ângulo no equilátero com lado dividido em três", difficulty: 2, tools: [],
    statement: [
      "Seja $ABC$ um triângulo equilátero e suponha que $M$ e $N$ são pontos pertencentes ao lado $\\overline{BC}$ tais que $BM = MN = NC$. Sendo $\\alpha$ a medida, em radianos, do ângulo $M\\hat AN$, então o valor de $\\cos\\alpha$ é",
    ],
    options: ["$\\frac{13}{14}$.", "$\\frac{14}{15}$.", "$\\frac{15}{16}$.", "$\\frac{16}{17}$.", "$\\frac{17}{18}$."],
    correct: 0,
    hint: "Lado $3$: $B = (0, 0)$, $C = (3, 0)$, $A = \\left(\\frac32, \\frac{3\\sqrt3}{2}\\right)$.",
    solution: [
      "$\\vec{AM} = \\left(-\\frac12, -\\frac{3\\sqrt3}{2}\\right)$ e $\\vec{AN} = \\left(\\frac12, -\\frac{3\\sqrt3}{2}\\right)$, ambos com módulo ao quadrado $7$.",
      "$\\cos\\alpha = \\frac{-\\frac14 + \\frac{27}{4}}{7} = \\frac{13}{14}$.",
    ],
  },
  {
    ...q(17), theme: "espacial", topic: "Duas esferas dentro de um cone", difficulty: 4, tools: [],
    statement: [
      "Uma esfera $S_1$, de raio $R > 0$, está inscrita num cone circular reto $K$. Outra esfera, $S_2$, de raio $r$, com $0 < r < R$, está contida no interior de $K$ e é simultaneamente tangente à esfera $S_1$ e à superfície lateral de $K$. O volume de $K$ é igual a",
    ],
    options: [
      "$\\frac{\\pi R^5}{3r(R - r)}$.", "$\\frac{2\\pi R^5}{3r(R - r)}$.", "$\\frac{\\pi R^5}{r(R - r)}$.", "$\\frac{4\\pi R^5}{3r(R - r)}$.", "$\\frac{5\\pi R^5}{3r(R - r)}$.",
    ],
    correct: 1,
    hint: "Na seção meridiana, os centros ficam no eixo, a distância $R + r$. Chame de $\\theta$ o semiângulo do vértice: $\\mathrm{sen}\\,\\theta = \\frac{R - r}{R + r}$.",
    solution: [
      "Do vértice ao centro de $S_1$: $\\frac{R}{\\mathrm{sen}\\,\\theta} = \\frac{R(R + r)}{R - r}$, então a altura é $H = \\frac{R(R + r)}{R - r} + R = \\frac{2R^2}{R - r}$.",
      "$\\mathrm{tg}\\,\\theta = \\frac{R - r}{2\\sqrt{Rr}}$, logo o raio da base é $H\\,\\mathrm{tg}\\,\\theta = \\frac{R^2}{\\sqrt{Rr}}$.",
      "$V = \\frac{\\pi}{3} \\cdot \\frac{R^3}{r} \\cdot \\frac{2R^2}{R - r} = \\frac{2\\pi R^5}{3r(R - r)}$.",
    ],
  },
  {
    ...q(18), theme: "algebra", topic: "Polinômio com coeficientes complexos", difficulty: 3, tools: [],
    statement: [
      "Considere o polinômio $p$ com coeficientes complexos definido por $p(z) = z^4 + (2 + i)z^3 + (2 + i)z^2 + (2 + i)z + (1 + i)$.",
      "Podemos afirmar que",
    ],
    options: [
      "nenhuma das raízes de $p$ é real.", "não existem raízes de $p$ que sejam complexas conjugadas.", "a soma dos módulos de todas as raízes de $p$ é igual a $2 + \\sqrt2$.",
      "o produto dos módulos de todas as raízes de $p$ é igual a $2\\sqrt2$.", "o módulo de uma das raízes de $p$ é igual a $\\sqrt2$.",
    ],
    correct: 4,
    hint: "Teste $z = -1$, $z = i$ e $z = -i$.",
    solution: [
      "$p(-1) = 0$, $p(i) = 0$ e $p(-i) = 0$ (confira: em cada caso $z^3 + z^2 + z = -1$ e $z^4 = 1$).",
      "Produto das raízes $= 1 + i$, então a quarta raiz é $w$ com $(-1)(i)(-i)w = 1 + i$: $w = -1 - i$, de módulo $\\sqrt2$.",
    ],
  },
  {
    ...q(19), theme: "combinatoria", topic: "Cubos pintados com seis cores", difficulty: 2, tools: [],
    statement: [
      "Pintam-se $N$ cubos iguais utilizando-se $6$ cores diferentes, uma para cada face. Considerando que cada cubo pode ser perfeitamente distinguido dos demais, o maior valor possível de $N$ é igual a",
    ],
    options: ["$10$", "$15$", "$20$", "$25$", "$30$"],
    correct: 4,
    hint: "Há $6!$ pinturas, mas cada cubo pode ser girado de $24$ maneiras.",
    solution: ["$\\frac{6!}{24} = \\frac{720}{24} = 30$ cubos diferentes."],
  },
  {
    ...q(20), theme: "plana", topic: "Bissetriz no triângulo equilátero", difficulty: 3, tools: [],
    statement: [
      "Em um triângulo equilátero $ABC$ de lado $2$, considere os pontos $P$, $M$ e $N$ pertencentes aos lados $\\overline{AB}$, $\\overline{BC}$ e $\\overline{AC}$, respectivamente, tais que",
      "a) $P$ é o ponto médio de $\\overline{AB}$;",
      "b) $M$ é o ponto médio de $\\overline{BC}$;",
      "c) $\\overline{PN}$ é a bissetriz do ângulo $A\\hat PC$.",
      "Então, o comprimento do segmento $\\overline{MN}$ é igual a",
    ],
    options: ["$\\sqrt{10 - 4\\sqrt3}$", "$\\sqrt{5 - 2\\sqrt3}$", "$\\sqrt{6 - 3\\sqrt3}$", "$\\sqrt{10 - 5\\sqrt3}$", "$\\sqrt{5\\sqrt3 - 5}$"],
    correct: 3,
    hint: "$A\\hat PC = 90^\\circ$ ($PC$ é altura). Pela bissetriz no triângulo $APC$, $\\frac{AN}{NC} = \\frac{PA}{PC}$.",
    solution: [
      "$PA = 1$ e $PC = \\sqrt3$: $\\frac{AN}{NC} = \\frac{1}{\\sqrt3}$, logo $NC = \\frac{2\\sqrt3}{1 + \\sqrt3} = 3 - \\sqrt3$.",
      "No triângulo $MCN$, com $CM = 1$ e ângulo de $60^\\circ$ em $C$: $MN^2 = 1 + (3 - \\sqrt3)^2 - (3 - \\sqrt3) = 10 - 5\\sqrt3$.",
    ],
  },
  {
    ...d(21), theme: "funcoes", topic: "Logaritmo com base variável", difficulty: 3, tools: [],
    statement: [
      "Seja $f$ a função definida por $f(x) = \\log_{x+1}(x^2 - 2x - 8)$. Determine:",
      "a) O domínio $D_f$ da função $f$.",
      "b) O conjunto de todos os valores de $x \\in D_f$ tais que $f(x) = 2$.",
      "c) O conjunto de todos os valores de $x \\in D_f$ tais que $f(x) > 1$.",
    ],
    answerTex: "\\text{a) } ]4, +\\infty[;\\quad \\text{b) } \\varnothing;\\quad \\text{c) } \\left]\\tfrac{3 + 3\\sqrt5}{2}, +\\infty\\right[",
    hint: "Base positiva e diferente de 1, logaritmando positivo. No domínio, a base é maior que 1.",
    solution: [
      "a) $x + 1 > 0$, $x \\ne 0$ e $(x - 4)(x + 2) > 0$: $D_f = ]4, +\\infty[$.",
      "b) $x^2 - 2x - 8 = (x + 1)^2 \\Rightarrow x = -\\frac94 \\notin D_f$: conjunto vazio.",
      "c) Base $x + 1 > 1$: $x^2 - 2x - 8 > x + 1 \\Leftrightarrow x^2 - 3x - 9 > 0 \\Leftrightarrow x > \\frac{3 + 3\\sqrt5}{2}$ (no domínio).",
    ],
  },
  {
    ...d(22), theme: "trigonometria", topic: "Sistema trigonométrico em [0, π]", difficulty: 4, tools: [],
    statement: [
      "Sejam $x$ e $y$ pertencentes ao intervalo $[0, \\pi]$. Determine todos os pares ordenados $(x, y)$ tais que $\\begin{cases} \\sqrt2 \\cos x - \\mathrm{sen}\\,y = \\frac12 \\\\ \\sqrt2\\,\\mathrm{sen}\\,x + \\sqrt3 \\cos y = -\\frac12 \\end{cases}$.",
    ],
    answerTex: "(x, y) = \\left(\\tfrac\\pi4, \\tfrac{5\\pi}{6}\\right)",
    hint: "Isole $\\sqrt2\\cos x$ e $\\sqrt2\\,\\mathrm{sen}\\,x$, eleve ao quadrado e some. Repare que $\\mathrm{sen}\\,x \\ge 0$ obriga $\\cos y < 0$.",
    solution: [
      "Somando os quadrados: $2 = \\left(\\frac12 + \\mathrm{sen}\\,y\\right)^2 + \\left(\\frac12 + \\sqrt3\\cos y\\right)^2$, isto é, $\\mathrm{sen}\\,y + \\sqrt3\\cos y + 2\\cos^2 y = \\frac12$.",
      "Como $\\sqrt2\\,\\mathrm{sen}\\,x \\ge 0$, a 2ª equação exige $\\cos y \\le -\\frac{1}{2\\sqrt3}$, ou seja, $y$ no 2º quadrante. Aí a equação acima só vale em $y = \\frac{5\\pi}{6}$ ($\\mathrm{sen}\\,y = \\frac12$, $\\cos y = -\\frac{\\sqrt3}{2}$).",
      "Então $\\sqrt2\\cos x = 1$ e $\\sqrt2\\,\\mathrm{sen}\\,x = 1$: $x = \\frac\\pi4$.",
    ],
  },
  {
    ...d(23), theme: "plana", topic: "Hexágono e triângulo de mesma área", difficulty: 1, tools: [],
    statement: [
      "Um hexágono convexo regular $H$ e um triângulo equilátero $T$ estão inscritos em circunferências de raios $R_H$ e $R_T$, respectivamente. Sabendo-se que $H$ e $T$ têm mesma área, determine a razão $\\frac{R_H}{R_T}$.",
    ],
    answerTex: "\\dfrac{R_H}{R_T} = \\dfrac{\\sqrt2}{2}",
    hint: "Área do hexágono: $6$ triângulos equiláteros de lado $R_H$. Do triângulo: $3$ triângulos de lados $R_T$, $R_T$ e ângulo $120^\\circ$.",
    solution: [
      "$\\frac{3\\sqrt3}{2}R_H^2 = \\frac{3\\sqrt3}{4}R_T^2 \\Rightarrow R_T^2 = 2R_H^2$.",
      "$\\frac{R_H}{R_T} = \\frac{1}{\\sqrt2} = \\frac{\\sqrt2}{2}$.",
    ],
  },
  {
    ...d(24), theme: "algebra", topic: "Inversa à esquerda de matriz 3×2", difficulty: 3, tools: [],
    statement: [
      "Seja $A$ a matriz de ordem $3 \\times 2$, dada por $A = \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\\\ 1 & 1 \\end{bmatrix}$.",
      "a) Determine todas as matrizes $B$ tais que $BA = I_2$.",
      "b) Existe uma matriz $B$ com $BA = I_2$ que satisfaça $BB^T = I_2$? Se sim, dê um exemplo de uma dessas matrizes.",
    ],
    answerTex: "\\text{a) } B = \\begin{bmatrix} 1 - c & -c & c \\\\ -f & 1 - f & f \\end{bmatrix};\\quad \\text{b) sim, ex.: } \\begin{bmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\end{bmatrix}",
    hint: "$B$ é $2 \\times 3$. Escreva suas 6 entradas e iguale $BA$ à identidade.",
    solution: [
      "a) Com $B = \\begin{bmatrix} a & b & c \\\\ d & e & f \\end{bmatrix}$: $BA = \\begin{bmatrix} a + c & b + c \\\\ d + f & e + f \\end{bmatrix} = I_2$, logo $a = 1 - c$, $b = -c$, $d = -f$, $e = 1 - f$, com $c$ e $f$ livres.",
      "b) $BB^T = I_2$ pede linhas unitárias e ortogonais: $3c^2 - 2c = 0$, $3f^2 - 2f = 0$ e $3cf - c - f = 0$.",
      "Servem $c = f = 0$, que dá $\\begin{bmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\end{bmatrix}$, e $c = f = \\frac23$, que dá $\\frac13\\begin{bmatrix} 1 & -2 & 2 \\\\ -2 & 1 & 2 \\end{bmatrix}$.",
    ],
  },
  {
    ...d(25), theme: "probabilidade", topic: "Passeio aleatório que volta à origem", difficulty: 3, tools: [],
    statement: [
      "Numa certa brincadeira, um menino dispõe de uma caixa contendo quatro bolas, cada qual marcada com apenas uma destas letras: N, S, L e O. Ao retirar aleatoriamente uma bola, ele vê a letra correspondente e devolve a bola à caixa. Se essa letra for N, ele dá um passo na direção Norte; se S, em direção Sul, se L, na direção Leste e se O, na direção Oeste.",
      "Qual a probabilidade de ele voltar para a posição inicial no sexto passo?",
    ],
    answerTex: "\\dfrac{400}{4096} = \\dfrac{25}{256}",
    hint: "Para voltar: tantos N quanto S e tantos L quanto O. Com $k$ pares N/S e $j$ pares L/O, $k + j = 3$.",
    solution: [
      "Sequências favoráveis: $\\sum_{k=0}^{3} \\frac{6!}{k!\\,k!\\,(3 - k)!\\,(3 - k)!} = 20 + 180 + 180 + 20 = 400$.",
      "Total $4^6 = 4096$: probabilidade $\\frac{400}{4096} = \\frac{25}{256}$.",
    ],
  },
  {
    ...d(26), theme: "analitica", topic: "Pontos equidistantes de uma semirreta e de uma reta", difficulty: 4, tools: [],
    statement: [
      "Sejam $S$ um subconjunto de $\\mathbb{R}^2$ e $P = (a, b)$ um ponto de $\\mathbb{R}^2$. Define-se distância de $P$ a $S$, $d(P, S)$, como a menor das distâncias $d(P, Q)$, com $Q \\in S$: $d(P, S) = \\min\\{d(P, Q) : Q \\in S\\}$.",
      "Sejam $S_1 = \\{(x, y) \\in \\mathbb{R}^2 : x = 0 \\text{ e } y \\ge 2\\}$ e $S_2 = \\{(x, y) \\in \\mathbb{R}^2 : y = 0\\}$.",
      "a) Determine $d(P, S_1)$ quando $P = (1, 4)$ e $d(Q, S_1)$ quando $Q = (-3, 0)$.",
      "b) Determine o lugar geométrico dos pontos do plano equidistantes de $S_1$ e de $S_2$.",
    ],
    answerTex: "\\text{a) } 1 \\text{ e } \\sqrt{13};\\quad \\text{b) } y = 1 + \\tfrac{x^2}{4} \\ (|x| < 2) \\ \\cup \\ y = |x| \\ (|x| \\ge 2)",
    hint: "Acima de $y = 2$ o ponto mais perto de $S_1$ está na mesma altura; abaixo, é a ponta $(0, 2)$.",
    solution: [
      "a) Para $P = (1, 4)$ o ponto mais próximo é $(0, 4)$: distância $1$. Para $Q = (-3, 0)$ é a ponta $(0, 2)$: $\\sqrt{9 + 4} = \\sqrt{13}$.",
      "b) Se $y \\ge 2$: $|x| = y$, isto é, $y = |x|$ com $|x| \\ge 2$.",
      "Se $y < 2$: $x^2 + (y - 2)^2 = y^2 \\Rightarrow y = 1 + \\frac{x^2}{4}$, que fica abaixo de $2$ só para $|x| < 2$ (pontos com $y \\le 0$ não servem).",
      "O lugar é o arco de parábola $y = 1 + \\frac{x^2}{4}$, $|x| < 2$, emendado às semirretas $y = |x|$, $|x| \\ge 2$.",
    ],
  },
  {
    ...d(27), theme: "algebra", topic: "Equação recíproca de 4º grau", difficulty: 2, tools: [],
    statement: [
      "Sejam $a$, $b$, $c$ números reais com $a \\ne 0$.",
      "a) Mostre que a mudança $x + \\frac1x = z$ transforma a equação $ax^4 + bx^3 + cx^2 + bx + a = 0$ numa equação de segundo grau.",
      "b) Determine todas as raízes da equação $x^4 + 3x^3 - 2x^2 + 3x + 1 = 0$.",
    ],
    answerTex: "\\text{b) } x = -2 \\pm \\sqrt3 \\ \\text{ e } \\ x = \\tfrac{1 \\pm i\\sqrt3}{2}",
    hint: "$x = 0$ não é raiz: divida por $x^2$ e use $x^2 + \\frac1{x^2} = z^2 - 2$.",
    solution: [
      "a) Dividindo por $x^2$: $a\\left(x^2 + \\frac1{x^2}\\right) + b\\left(x + \\frac1x\\right) + c = 0 \\Rightarrow a(z^2 - 2) + bz + c = 0$.",
      "b) $z^2 + 3z - 4 = 0$: $z = 1$ ou $z = -4$.",
      "$x + \\frac1x = 1 \\Rightarrow x = \\frac{1 \\pm i\\sqrt3}{2}$; $x + \\frac1x = -4 \\Rightarrow x = -2 \\pm \\sqrt3$.",
    ],
  },
  {
    ...d(28), theme: "analitica", topic: "Corda comum e reta tangente", difficulty: 3, tools: ["functions"],
    statement: [
      "Considere as circunferências $\\lambda_1: x^2 + y^2 - 8x + 4y = 20$ e $\\lambda_2: x^2 + y^2 - 2x - 8y = 8$.",
      "O triângulo $ABC$ satisfaz as seguintes propriedades:",
      "a) o lado $\\overline{AB}$ coincide com a corda comum a $\\lambda_1$ e $\\lambda_2$;",
      "b) o vértice $B$ pertence ao primeiro quadrante;",
      "c) o vértice $C$ pertence a $\\lambda_1$ e a reta que contém $\\overline{AC}$ é tangente a $\\lambda_2$.",
      "Determine as coordenadas do vértice $C$.",
    ],
    answerTex: "C = \\left(\\tfrac{38}{5}, -\\tfrac{36}{5}\\right)",
    hint: "Subtraia as equações para achar a reta da corda comum. A tangente em $A$ é perpendicular ao raio de $\\lambda_2$.",
    solution: [
      "Subtraindo: $x = 2y - 2$. Em $\\lambda_2$: $5y^2 - 20y = 0$, então os pontos são $(-2, 0)$ e $(6, 4)$; $B = (6, 4)$ e $A = (-2, 0)$.",
      "$\\lambda_2$ tem centro $(1, 4)$; a tangente em $A$ tem direção $(4, -3)$: pontos $(-2 + 4t, -3t)$.",
      "Em $\\lambda_1$, $(x - 4)^2 + (y + 2)^2 = 40$: $25t^2 - 60t = 0 \\Rightarrow t = \\frac{12}{5}$, e $C = \\left(\\frac{38}{5}, -\\frac{36}{5}\\right)$.",
    ],
    solutionScene: fn(["y = -2 + √(40 - (x - 4)²)", "y = -2 - √(40 - (x - 4)²)", "y = 4 + √(25 - (x - 1)²)", "y = 4 - √(25 - (x - 1)²)", "y = -3(x + 2)/4", "y = (x + 2)/2"], 3, -1, 28),
  },
  {
    ...d(29), theme: "algebra", topic: "Resto da divisão por (1 + x)³", difficulty: 3, tools: [],
    statement: ["Determine o termo constante do resto da divisão do polinômio $(1 + x + x^2)^{40}$ por $(1 + x)^3$."],
    answerTex: "781",
    hint: "Troque $u = x + 1$: o resto é o que sobra até $u^2$.",
    solution: [
      "Com $x = u - 1$: $1 + x + x^2 = 1 - u + u^2$.",
      "$(1 - u + u^2)^{40} = 1 - 40u + (40 + 780)u^2 + \\ldots$, então o resto é $R = 820(x + 1)^2 - 40(x + 1) + 1$.",
      "Termo constante: $820 - 40 + 1 = 781$.",
    ],
  },
  {
    ...d(30), theme: "espacial", topic: "Tetraedro regular inscrito no cone", difficulty: 4, tools: [],
    statement: [
      "Em um cone circular reto de altura $1$ e raio da base $1$ inscreve-se um tetraedro regular com uma de suas faces paralela à base do cone, e o vértice oposto coincidindo com o centro da base do cone. Determine o volume do tetraedro.",
    ],
    answerTex: "V = \\dfrac{10\\sqrt3 - 7\\sqrt6}{4}",
    hint: "Aresta $a$: altura do tetraedro $a\\sqrt{\\frac23}$, raio da face $\\frac{a}{\\sqrt3}$. Na altura $h$, o cone tem raio $1 - h$.",
    solution: [
      "Os vértices da face de cima ficam na superfície do cone: $\\frac{a}{\\sqrt3} = 1 - a\\sqrt{\\frac23} \\Rightarrow a = \\frac{\\sqrt3}{1 + \\sqrt2} = \\sqrt3(\\sqrt2 - 1)$.",
      "$V = \\frac{a^3}{6\\sqrt2} = \\frac{3\\sqrt3(\\sqrt2 - 1)^3}{6\\sqrt2} = \\frac{\\sqrt3(5\\sqrt2 - 7)}{2\\sqrt2} = \\frac{10\\sqrt3 - 7\\sqrt6}{4}$.",
    ],
  },
];
