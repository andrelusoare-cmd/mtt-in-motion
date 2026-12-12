/**
 * ITA 2008, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app. A resolução do Objetivo desse ano não traz as
 * letras em texto: as respostas foram resolvidas à parte (as contas mais longas
 * conferidas no computador) e as discursivas conferidas com o Objetivo.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2008-3", exam: "ITA", year: 2008, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2008/3dia/ita2008_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2008-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "probabilidade", topic: "Daltonismo por sexo (Bayes)", difficulty: 2, tools: [],
    statement: [
      "Considere uma população de igual número de homens e mulheres, em que sejam daltônicos $5\\%$ dos homens e $0{,}25\\%$ das mulheres. Indique a probabilidade de que seja mulher uma pessoa daltônica selecionada ao acaso nessa população.",
    ],
    options: ["$\\frac1{21}$", "$\\frac18$", "$\\frac3{21}$", "$\\frac5{21}$", "$\\frac14$"],
    correct: 0,
    hint: "Com metade homens e metade mulheres, compare as proporções de daltônicos de cada grupo.",
    solution: [
      "$P(\\text{mulher} \\mid \\text{daltônico}) = \\frac{0{,}5 \\cdot 0{,}0025}{0{,}5 \\cdot 0{,}05 + 0{,}5 \\cdot 0{,}0025} = \\frac{0{,}0025}{0{,}0525} = \\frac1{21}$.",
    ],
  },
  {
    ...q(2), theme: "algebra", topic: "Dois complexos unitários", difficulty: 2, tools: [],
    statement: ["Sejam $\\alpha, \\beta \\in \\mathbb{C}$ tais que $|\\alpha| = |\\beta| = 1$ e $|\\alpha - \\beta| = \\sqrt2$. Então $\\alpha^2 + \\beta^2$ é igual a"],
    options: ["$-2$", "$0$", "$1$", "$2$", "$2i$"],
    correct: 1,
    hint: "Na circunferência unitária, uma corda de comprimento $\\sqrt2$ corresponde a um ângulo central de $90^\\circ$.",
    solution: [
      "$|\\alpha - \\beta|^2 = 2 - 2\\,\\mathrm{Re}(\\alpha\\bar\\beta) = 2$, logo $\\alpha\\bar\\beta$ é imaginário puro de módulo $1$: $\\beta = \\pm i\\alpha$.",
      "$\\alpha^2 + \\beta^2 = \\alpha^2 + (\\pm i)^2\\alpha^2 = \\alpha^2 - \\alpha^2 = 0$.",
    ],
  },
  {
    ...q(3), theme: "algebra", topic: "Discussão de sistema com parâmetro k", difficulty: 3, tools: [],
    statement: [
      "Considere o sistema $Ax = b$, em que $A = \\begin{pmatrix} 1 & -2 & 3 \\\\ 2 & k & 6 \\\\ -1 & 3 & k - 3 \\end{pmatrix}$, $b = \\begin{pmatrix} 1 \\\\ 6 \\\\ 0 \\end{pmatrix}$ e $k \\in \\mathbb{R}$.",
      "Sendo $T$ a soma de todos os valores de $k$ que tornam o sistema impossível e sendo $S$ a soma de todos os valores de $k$ que tornam o sistema possível e indeterminado, então o valor de $T - S$ é",
    ],
    options: ["$-4$", "$-3$", "$0$", "$1$", "$4$"],
    correct: 0,
    hint: "Ache os $k$ que zeram $\\det A$ e teste cada um escalonando.",
    solution: [
      "Escalonando: $L_2 - 2L_1 = (0,\\ k + 4,\\ 0 \\mid 4)$ e $L_3 + L_1 = (0,\\ 1,\\ k \\mid 1)$. Então $\\det A = (k + 4)k$.",
      "$k = -4$: a segunda linha vira $0 = 4$: impossível. $k = 0$: $4y = 4$ e $y = 1$, sobrando $x + 3z = 3$: indeterminado.",
      "$T = -4$, $S = 0$, $T - S = -4$.",
    ],
  },
  {
    ...q(4), theme: "algebra", topic: "Determinante de uma soma de inversas", difficulty: 3, tools: [],
    statement: [
      "Sejam $A$ e $C$ matrizes $n \\times n$ inversíveis tais que $\\det(I + C^{-1}A) = \\frac13$ e $\\det A = 5$. Sabendo-se que $B = 3\\left(A^{-1} + C^{-1}\\right)^t$, então o determinante de $B$ é igual a",
    ],
    options: ["$3^n$", "$2 \\cdot \\frac{3^n}{5^2}$", "$\\frac15$", "$\\frac{3^{n-1}}{5}$", "$5 \\cdot 3^{n-1}$"],
    correct: 3,
    hint: "Fatore: $I + C^{-1}A = C^{-1}(C + A)$ e $A^{-1} + C^{-1} = A^{-1}(C + A)C^{-1}$.",
    solution: [
      "$\\det(I + C^{-1}A) = \\frac{\\det(C + A)}{\\det C} = \\frac13$.",
      "$\\det(A^{-1} + C^{-1}) = \\frac{\\det(C + A)}{\\det A\\,\\det C} = \\frac{1}{3 \\cdot 5} = \\frac1{15}$.",
      "Transpor não muda o determinante e multiplicar por $3$ multiplica por $3^n$: $\\det B = \\frac{3^n}{15} = \\frac{3^{n-1}}{5}$.",
    ],
  },
  {
    ...q(5), theme: "algebra", topic: "Graus em progressão geométrica", difficulty: 1, tools: [],
    statement: [
      "Um polinômio $P$ é dado pelo produto de $5$ polinômios cujos graus formam uma progressão geométrica. Se o polinômio de menor grau tem grau igual a $2$ e o grau de $P$ é $62$, então o de maior grau tem grau igual a",
    ],
    options: ["$30$", "$32$", "$34$", "$36$", "$38$"],
    correct: 1,
    hint: "O grau do produto é a soma dos graus.",
    solution: ["$2(1 + q + q^2 + q^3 + q^4) = 62$ dá $q = 2$, e o maior grau é $2 \\cdot 2^4 = 32$."],
  },
  {
    ...q(6), theme: "espacial", topic: "Esfera tangente às faces de um diedro", difficulty: 2, tools: [],
    statement: [
      "Um diedro mede $120^\\circ$. A distância da aresta do diedro ao centro de uma esfera de volume $4\\sqrt3\\,\\pi$ cm³ que tangencia as faces do diedro é, em cm, igual a",
    ],
    options: ["$3\\sqrt3$", "$3\\sqrt2$", "$2\\sqrt3$", "$2\\sqrt2$", "$2$"],
    correct: 4,
    hint: "No plano perpendicular à aresta, o centro está na bissetriz, a $60^\\circ$ de cada face.",
    solution: [
      "$\\frac43\\pi r^3 = 4\\sqrt3\\,\\pi$ dá $r^3 = 3\\sqrt3$, $r = \\sqrt3$.",
      "Se $d$ é a distância do centro à aresta, $r = d\\,\\mathrm{sen}\\,60^\\circ$, então $d = \\frac{\\sqrt3}{\\sqrt3/2} = 2$.",
    ],
  },
  {
    ...q(7), theme: "plana", topic: "Quadrados em progressão geométrica", difficulty: 3, tools: [],
    statement: [
      "Considere o quadrado $ABCD$ com lados de $10$ m de comprimento. Seja $M$ um ponto sobre o lado $\\overline{AB}$ e $N$ um ponto sobre o lado $\\overline{AD}$, eqüidistantes de $A$. Por $M$ traça-se uma reta $r$ paralela ao lado $\\overline{AD}$ e por $N$ uma reta $s$ paralela ao lado $\\overline{AB}$, que se interceptam no ponto $O$. Considere os quadrados $AMON$ e $OPCQ$, onde $P$ é a intersecção de $s$ com o lado $\\overline{BC}$ e $Q$ é a intersecção de $r$ com o lado $\\overline{DC}$. Sabendo-se que as áreas dos quadrados $AMON$, $OPCQ$ e $ABCD$ constituem, nesta ordem, uma progressão geométrica, então a distância entre os pontos $A$ e $M$ é igual, em metros, a",
    ],
    options: ["$15 + 5\\sqrt5$", "$10 + 5\\sqrt5$", "$10 - \\sqrt5$", "$15 - 5\\sqrt5$", "$10 - 3\\sqrt5$"],
    correct: 3,
    hint: "Com $AM = x$, os lados dos quadrados são $x$, $10 - x$ e $10$.",
    solution: [
      "PG: $(10 - x)^4 = x^2 \\cdot 100$, ou seja, $(10 - x)^2 = 10x$.",
      "$x^2 - 30x + 100 = 0$ dá $x = 15 \\pm 5\\sqrt5$; como $x < 10$, $x = 15 - 5\\sqrt5$.",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Coeficientes em progressão aritmética", difficulty: 3, tools: [],
    statement: [
      "Considere o polinômio $p(x) = a_5x^5 + a_4x^4 + a_3x^3 + a_2x^2 - a_1$, em que uma das raízes é $x = -1$. Sabendo-se que $a_1$, $a_2$, $a_3$, $a_4$ e $a_5$ são reais e formam, nesta ordem, uma progressão aritmética com $a_4 = \\frac12$, então $p(-2)$ é igual a",
    ],
    options: ["$-25$", "$-27$", "$-36$", "$-39$", "$-40$"],
    correct: 0,
    hint: "Escreva todos os coeficientes em função da razão $r$ e use $p(-1) = 0$.",
    solution: [
      "$a_k = \\frac12 + (k - 4)r$. $p(-1) = -a_5 + a_4 - a_3 + a_2 - a_1 = -\\frac12 + r = 0$, então $r = \\frac12$.",
      "$a_5 = 1$, $a_4 = \\frac12$, $a_3 = 0$, $a_2 = -\\frac12$, $a_1 = -1$: $p(x) = x^5 + \\frac{x^4}{2} - \\frac{x^2}{2} + 1$.",
      "$p(-2) = -32 + 8 - 2 + 1 = -25$.",
    ],
  },
  {
    ...q(9), theme: "algebra", topic: "Raízes inteiras e uma raiz complexa", difficulty: 3, tools: [],
    statement: [
      "Sobre a equação polinomial $2x^4 + ax^3 + bx^2 + cx - 1 = 0$, sabemos que os coeficientes $a, b, c$ são reais, duas de suas raízes são inteiras e distintas e $\\frac12 - \\frac i2$ também é sua raiz. Então, o máximo de $a, b, c$ é igual a",
    ],
    options: ["$-1$", "$1$", "$2$", "$3$", "$4$"],
    correct: 2,
    hint: "O conjugado também é raiz. Use o produto das raízes, $-\\frac12$.",
    solution: [
      "$\\left(\\frac12 - \\frac i2\\right)\\left(\\frac12 + \\frac i2\\right) = \\frac12$, então o produto das raízes inteiras é $-1$: são $1$ e $-1$.",
      "$2(x^2 - 1)\\left(x^2 - x + \\frac12\\right) = 2x^4 - 2x^3 - x^2 + 2x - 1$: $a = -2$, $b = -1$, $c = 2$. O máximo é $2$.",
    ],
  },
  {
    ...q(10), theme: "algebra", topic: "Equação recíproca com raiz 1", difficulty: 3, tools: [],
    statement: [
      "É dada a equação polinomial $(a + c + 2)x^3 + (b + 3c + 1)x^2 + (c - a)x + (a + b + 4) = 0$ com $a, b, c$ reais. Sabendo-se que esta equação é recíproca de primeira espécie e que $1$ é uma raiz, então o produto $abc$ é igual a",
    ],
    options: ["$-2$", "$4$", "$6$", "$9$", "$12$"],
    correct: 4,
    hint: "Recíproca de primeira espécie: coeficientes equidistantes dos extremos são iguais.",
    solution: [
      "$a + c + 2 = a + b + 4$ dá $c = b + 2$. $b + 3c + 1 = c - a$ dá $a + b + 2c + 1 = 0$.",
      "Raiz $1$: soma dos coeficientes $a + 2b + 5c + 7 = 0$.",
      "Com $c = b + 2$: $a = -3b - 5$ e $a = -7b - 17$, logo $b = -3$, $a = 4$, $c = -1$. Produto: $12$.",
    ],
  },
  {
    ...q(11), theme: "trigonometria", topic: "Cosseno de soma de arcos", difficulty: 1, tools: [],
    statement: [
      "Sendo $[-\\pi/2, \\pi/2]$ o contradomínio da função arcoseno e $[0, \\pi]$ o contradomínio da função arcocosseno, assinale o valor de $\\cos\\left(\\mathrm{arcsen}\\frac35 + \\arccos\\frac45\\right)$.",
    ],
    options: ["$\\frac1{\\sqrt{12}}$", "$\\frac7{25}$", "$\\frac4{15}$", "$\\frac1{\\sqrt{15}}$", "$\\frac1{2\\sqrt5}$"],
    correct: 1,
    hint: "Os dois arcos são o mesmo ângulo agudo.",
    solution: [
      "$\\theta = \\mathrm{arcsen}\\frac35$ tem $\\cos\\theta = \\frac45$, então também $\\theta = \\arccos\\frac45$.",
      "$\\cos 2\\theta = 1 - 2\\,\\mathrm{sen}^2\\theta = 1 - \\frac{18}{25} = \\frac7{25}$.",
    ],
  },
  {
    ...q(12), theme: "analitica", topic: "Normal à hipérbole", difficulty: 3, tools: ["functions"],
    statement: ["Dada a cônica $\\lambda: x^2 - y^2 = 1$, qual das retas abaixo é perpendicular à $\\lambda$ no ponto $P = (2, \\sqrt3)$?"],
    options: [
      "$y = \\sqrt3(x - 1)$",
      "$y = \\frac{\\sqrt3}{2}x$",
      "$y = \\frac{\\sqrt3}{3}(x + 1)$",
      "$y = \\frac{-\\sqrt3}{5}(x - 7)$",
      "$y = \\frac{-\\sqrt3}{2}(x - 4)$",
    ],
    correct: 4,
    hint: "Ache a inclinação da tangente em $P$ (derivando $x^2 - y^2 = 1$) e tome a perpendicular.",
    solution: [
      "Derivando: $2x - 2yy' = 0$, $y' = \\frac xy = \\frac{2}{\\sqrt3}$ em $P$.",
      "A normal tem inclinação $-\\frac{\\sqrt3}{2}$ e passa por $(2, \\sqrt3)$: $y = -\\frac{\\sqrt3}{2}(x - 2) + \\sqrt3 = -\\frac{\\sqrt3}{2}(x - 4)$.",
    ],
    solutionScene: fn(["y = √(x² - 1)", "y = -√(x² - 1)", "y = -√(3)/2·(x - 4)"], 2, 1, 50),
  },
  {
    ...q(13), theme: "trigonometria", topic: "Imagem e período", difficulty: 2, tools: ["functions"],
    statement: ["O conjunto imagem e o período de $f(x) = 2\\,\\mathrm{sen}^2(3x) + \\mathrm{sen}(6x) - 1$ são, respectivamente,"],
    options: [
      "$[-3, 3]$ e $2\\pi$",
      "$[-2, 2]$ e $\\frac{2\\pi}{3}$",
      "$[-\\sqrt2, \\sqrt2]$ e $\\frac\\pi3$",
      "$[-1, 3]$ e $\\frac\\pi3$",
      "$[-1, 3]$ e $\\frac{2\\pi}{3}$",
    ],
    correct: 2,
    hint: "$2\\,\\mathrm{sen}^2(3x) - 1 = -\\cos(6x)$.",
    solution: [
      "$f(x) = \\mathrm{sen}(6x) - \\cos(6x) = \\sqrt2\\,\\mathrm{sen}\\left(6x - \\frac\\pi4\\right)$.",
      "Imagem $[-\\sqrt2, \\sqrt2]$ e período $\\frac{2\\pi}{6} = \\frac\\pi3$.",
    ],
    solutionScene: fn(["y = 2sen(3x)² + sen(6x) - 1"], 0.5, 0, 90),
  },
  {
    ...q(14), theme: "funcoes", topic: "Equação exponencial com módulos", difficulty: 4, tools: [],
    statement: ["Para $x \\in \\mathbb{R}$, o conjunto solução de $|5^{3x} - 5^{2x+1} + 4 \\cdot 5^x| = |5^x - 1|$ é"],
    options: [
      "$\\{0,\\ 2 \\pm \\sqrt5,\\ 2 \\pm \\sqrt3\\}$",
      "$\\{0,\\ 1,\\ \\log_5(2 + \\sqrt5)\\}$",
      "$\\left\\{0,\\ \\frac12\\log_5 2,\\ \\frac12\\log_5 3,\\ \\log_5\\left(\\frac{\\sqrt2}{2}\\right)\\right\\}$",
      "$\\{0,\\ \\log_5(2 + \\sqrt5),\\ \\log_5(2 + \\sqrt3),\\ \\log_5(2 - \\sqrt3)\\}$",
      "A única solução é $x = 0$",
    ],
    correct: 3,
    hint: "Com $y = 5^x > 0$, o lado esquerdo é $|y(y - 1)(y - 4)|$.",
    solution: [
      "$y^3 - 5y^2 + 4y = y(y - 1)(y - 4)$. A equação é $y\\,|y - 1|\\,|y - 4| = |y - 1|$.",
      "$y = 1$ ($x = 0$) ou $y|y - 4| = 1$.",
      "$y(y - 4) = 1$: $y = 2 + \\sqrt5$ (a outra raiz é negativa). $y(y - 4) = -1$: $y = 2 \\pm \\sqrt3$, ambas positivas.",
      "Soluções: $0$, $\\log_5(2 + \\sqrt5)$, $\\log_5(2 + \\sqrt3)$ e $\\log_5(2 - \\sqrt3)$.",
    ],
  },
  {
    ...q(15), theme: "funcoes", topic: "Domínio que torna a função injetora", difficulty: 3, tools: ["functions"],
    statement: [
      "Um subconjunto $D$ de $\\mathbb{R}$ tal que a função $f: D \\to \\mathbb{R}$, definida por $f(x) = |\\ln(x^2 - x + 1)|$ é injetora, é dado por",
    ],
    options: ["$\\mathbb{R}$", "$(-\\infty, 1]$", "$[0, 1/2]$", "$(0, 1)$", "$[1/2, \\infty)$"],
    correct: 2,
    hint: "$x^2 - x + 1$ tem mínimo $\\frac34$ em $x = \\frac12$ e vale $1$ em $x = 0$ e $x = 1$.",
    solution: [
      "Em $[0, \\frac12]$, $x^2 - x + 1$ cai de $1$ a $\\frac34$; o logaritmo cai de $0$ a $\\ln\\frac34$ e o módulo cresce de $0$ a $\\ln\\frac43$: injetora.",
      "Os outros conjuntos falham: a função é simétrica em torno de $x = \\frac12$ (exclui $\\mathbb{R}$, $(-\\infty, 1]$ e $(0, 1)$), e em $[\\frac12, \\infty)$ ela desce até $0$ em $x = 1$ e depois volta a subir, repetindo valores.",
    ],
    solutionScene: fn(["y = abs(ln(x² - x + 1))"], 0.5, 0.3, 120),
  },
  {
    ...q(16), theme: "trigonometria", topic: "Soma de soluções de equação trigonométrica", difficulty: 3, tools: [],
    statement: [
      "A soma de todas as soluções distintas da equação $\\cos 3x + 2\\cos 6x + \\cos 9x = 0$, que estão no intervalo $0 \\le x \\le \\pi/2$, é igual a",
    ],
    options: ["$2\\pi$", "$\\frac{23}{12}\\pi$", "$\\frac96\\pi$", "$\\frac76\\pi$", "$\\frac{13}{12}\\pi$"],
    correct: 4,
    hint: "$\\cos 3x + \\cos 9x = 2\\cos 6x \\cos 3x$.",
    solution: [
      "A equação vira $2\\cos 6x(\\cos 3x + 1) = 0$.",
      "$\\cos 6x = 0$: $x = \\frac\\pi{12} + \\frac{k\\pi}{6}$, e em $[0, \\frac\\pi2]$: $\\frac\\pi{12}$, $\\frac{3\\pi}{12}$, $\\frac{5\\pi}{12}$. $\\cos 3x = -1$: $x = \\frac\\pi3$.",
      "Soma: $\\frac{\\pi + 3\\pi + 5\\pi + 4\\pi}{12} = \\frac{13\\pi}{12}$.",
    ],
  },
  {
    ...q(17), theme: "probabilidade", topic: "Pares com soma 183", difficulty: 2, tools: [],
    statement: [
      "Considere o conjunto $D = \\{n \\in \\mathbb{N};\\ 1 \\le n \\le 365\\}$ e $H \\subset \\mathcal{P}(D)$ formado por todos os subconjuntos de $D$ com $2$ elementos. Escolhendo ao acaso um elemento $B \\in H$, a probabilidade de a soma de seus elementos ser $183$ é igual a",
    ],
    options: ["$\\frac1{730}$", "$\\frac{46}{33215}$", "$\\frac1{365}$", "$\\frac{92}{33215}$", "$\\frac{91}{730}$"],
    correct: 0,
    hint: "Os pares favoráveis são $\\{a, 183 - a\\}$ com $a < 183 - a$.",
    solution: [
      "$a$ vai de $1$ a $91$: $91$ pares favoráveis. Total: $\\binom{365}{2} = \\frac{365 \\cdot 364}{2}$.",
      "$\\frac{91 \\cdot 2}{365 \\cdot 364} = \\frac{2}{365 \\cdot 4} = \\frac1{730}$.",
    ],
  },
  {
    ...q(18), theme: "plana", topic: "Ângulo num triângulo isósceles de 40°", difficulty: 5, tools: [],
    statement: [
      "Considere o triângulo $ABC$ isósceles em que o ângulo distinto dos demais, $B\\hat AC$, mede $40^\\circ$. Sobre o lado $\\overline{AB}$, tome o ponto $E$ tal que $A\\hat CE = 15^\\circ$. Sobre o lado $\\overline{AC}$, tome o ponto $D$ tal que $D\\hat BC = 35^\\circ$. Então, o ângulo $E\\hat DB$ vale",
    ],
    options: ["$35^\\circ$", "$45^\\circ$", "$55^\\circ$", "$75^\\circ$", "$85^\\circ$"],
    correct: 3,
    hint: "Ache $AE$ e $AD$ pela lei dos senos (com $AB = AC = 1$) e descubra $A\\hat DE$ no triângulo $ADE$.",
    solution: [
      "Ângulos da base: $70^\\circ$. Então $A\\hat BD = 35^\\circ$ e $A\\hat DB = 105^\\circ$; no triângulo $ACE$, $A\\hat EC = 125^\\circ$.",
      "Com $AB = AC = 1$: $AE = \\frac{\\mathrm{sen}\\,15^\\circ}{\\mathrm{sen}\\,125^\\circ}$ e $AD = \\frac{\\mathrm{sen}\\,35^\\circ}{\\mathrm{sen}\\,105^\\circ}$.",
      "$\\frac{AE}{AD} = \\frac{\\mathrm{sen}\\,15^\\circ\\cos 15^\\circ}{\\cos 35^\\circ\\,\\mathrm{sen}\\,35^\\circ} = \\frac{\\frac12\\mathrm{sen}\\,30^\\circ}{\\frac12\\mathrm{sen}\\,70^\\circ} = \\frac{\\mathrm{sen}\\,30^\\circ}{\\mathrm{sen}\\,110^\\circ}$.",
      "No triângulo $ADE$ (ângulo $40^\\circ$ em $A$), $\\frac{AE}{AD} = \\frac{\\mathrm{sen}\\,A\\hat DE}{\\mathrm{sen}\\,A\\hat ED}$ com $A\\hat DE + A\\hat ED = 140^\\circ$. Isso dá $A\\hat DE = 30^\\circ$ (a razão cresce com o ângulo, então a solução é única).",
      "$E\\hat DB = 105^\\circ - 30^\\circ = 75^\\circ$.",
    ],
  },
  {
    ...q(19), theme: "algebra", topic: "Operações com quatro conjuntos", difficulty: 3, tools: [],
    statement: [
      "Sejam $X, Y, Z, W$ subconjuntos de $\\mathbb{N}$ tais que $(X - Y) \\cap Z = \\{1, 2, 3, 4\\}$, $Y = \\{5, 6\\}$, $Z \\cap Y = \\emptyset$, $W \\cap (X - Z) = \\{7, 8\\}$, $X \\cap W \\cap Z = \\{2, 4\\}$. Então o conjunto $[X \\cap (Z \\cup W)] - [W \\cap (Y \\cup Z)]$ é igual a",
    ],
    options: ["$\\{1, 2, 3, 4, 5\\}$", "$\\{1, 2, 3, 4, 7\\}$", "$\\{1, 3, 7, 8\\}$", "$\\{1, 3\\}$", "$\\{7, 8\\}$"],
    correct: 2,
    hint: "Como $Z \\cap Y = \\emptyset$, $X \\cap Z = (X - Y) \\cap Z$.",
    solution: [
      "$X \\cap Z = \\{1, 2, 3, 4\\}$ e $X \\cap W = (X \\cap W \\cap Z) \\cup (W \\cap (X - Z)) = \\{2, 4, 7, 8\\}$. Logo $X \\cap (Z \\cup W) = \\{1, 2, 3, 4, 7, 8\\}$.",
      "Retiram-se os que estão em $W$ e em $Y \\cup Z$: $2$ e $4$ estão em $W \\cap Z$; $1$ e $3$ não estão em $W$ (senão estariam em $X \\cap W \\cap Z$); $7$ e $8$ não estão em $Z$ nem em $Y$.",
      "Resultado: $\\{1, 3, 7, 8\\}$.",
    ],
  },
  {
    ...q(20), theme: "plana", topic: "Triângulo equilátero entre paralelas", difficulty: 4, tools: [],
    statement: [
      "Sejam $r$ e $s$ duas retas paralelas distando $10$ cm entre si. Seja $P$ um ponto no plano definido por $r$ e $s$ e exterior à região limitada por estas retas, distando $5$ cm de $r$. As respectivas medidas da área e do perímetro, em cm² e cm, do triângulo equilátero $PQR$ cujos vértices $Q$ e $R$ estão, respectivamente, sobre as retas $r$ e $s$, são iguais a",
    ],
    options: [
      "$175\\frac{\\sqrt3}{3}$ e $5\\sqrt{21}$",
      "$175\\frac{\\sqrt3}{3}$ e $10\\sqrt{21}$",
      "$175\\sqrt3$ e $10\\sqrt{21}$",
      "$175\\sqrt3$ e $5\\sqrt{21}$",
      "$700$ e $10\\sqrt{21}$",
    ],
    correct: 1,
    hint: "Ponha $r: y = 0$, $s: y = 10$, $P = (0, -5)$. $R$ é $Q$ girado de $60^\\circ$ em torno de $P$.",
    solution: [
      "$Q = (t, 0)$, $\\vec{PQ} = (t, 5)$. Girando $60^\\circ$: a ordenada de $R$ é $-5 + \\frac{\\sqrt3}{2}t + \\frac52 = 10$, então $t = \\frac{25}{\\sqrt3}$.",
      "Lado: $\\ell^2 = t^2 + 25 = \\frac{625}{3} + 25 = \\frac{700}{3}$, $\\ell = \\frac{10\\sqrt{21}}{3}$. Perímetro: $10\\sqrt{21}$.",
      "Área: $\\frac{\\sqrt3}{4} \\cdot \\frac{700}{3} = \\frac{175\\sqrt3}{3}$.",
    ],
  },
  {
    ...d(21), theme: "funcoes", topic: "Inequação irracional", difficulty: 3, tools: ["functions"],
    statement: ["Dado o conjunto $A = \\{x \\in \\mathbb{R};\\ \\sqrt{3x^2 + 2x} < x^2\\}$, expresse-o como união de intervalos da reta real."],
    answerTex: "A = \\left]-\\infty, -1\\right[ \\cup \\left]-1, -\\tfrac23\\right] \\cup \\left]2, +\\infty\\right[",
    hint: "Domínio: $3x^2 + 2x \\ge 0$. Os dois lados são não negativos, então pode elevar ao quadrado.",
    solution: [
      "Domínio: $x \\le -\\frac23$ ou $x \\ge 0$.",
      "Elevando: $3x^2 + 2x < x^4$, isto é, $x(x^3 - 3x - 2) = x(x + 1)^2(x - 2) > 0$: $x < 0$ ou $x > 2$, com $x \\ne -1$.",
      "Com o domínio: $\\left]-\\infty, -1\\right[ \\cup \\left]-1, -\\frac23\\right] \\cup \\left]2, +\\infty\\right[$. Em $x = -1$ os dois lados valem $1$.",
    ],
    solutionScene: fn(["y = √(3x² + 2x)", "y = x²"], 0, 2, 45),
  },
  {
    ...d(22), theme: "algebra", topic: "Raízes sextas numa coroa circular", difficulty: 3, tools: [],
    statement: [
      "Determine as raízes em $\\mathbb{C}$ de $4z^6 + 256 = 0$, na forma $a + bi$, com $a, b \\in \\mathbb{R}$, que pertençam a $S = \\{z \\in \\mathbb{C};\\ 1 < |z + 2| < 3\\}$.",
    ],
    answerTex: "2i,\\ -2i,\\ -\\sqrt3 + i,\\ -\\sqrt3 - i",
    hint: "$z^6 = -64$: as raízes têm módulo $2$ e argumentos $30^\\circ + k \\cdot 60^\\circ$. $S$ é uma coroa de centro $-2$.",
    solution: [
      "As raízes são $\\pm\\sqrt3 \\pm i$ e $\\pm 2i$.",
      "$|\\sqrt3 \\pm i + 2|^2 = (2 + \\sqrt3)^2 + 1 > 9$: fora.",
      "$|-\\sqrt3 \\pm i + 2|^2 = (2 - \\sqrt3)^2 + 1 = 8 - 4\\sqrt3 \\approx 1{,}07$, entre $1$ e $9$: dentro.",
      "$|\\pm 2i + 2|^2 = 8$: dentro. Resposta: $2i$, $-2i$, $-\\sqrt3 + i$, $-\\sqrt3 - i$.",
    ],
  },
  {
    ...d(23), theme: "funcoes", topic: "Parte par e parte ímpar", difficulty: 3, tools: [],
    statement: [
      "Seja $f(x) = \\ln(x^2 + x + 1)$, $x \\in \\mathbb{R}$. Determine as funções $h, g: \\mathbb{R} \\to \\mathbb{R}$ tais que $f(x) = g(x) + h(x)$, $\\forall x \\in \\mathbb{R}$, sendo $h$ uma função par e $g$ uma função ímpar.",
    ],
    answerTex: "h(x) = \\tfrac12\\ln(x^4 + x^2 + 1),\\quad g(x) = \\tfrac12\\ln\\frac{x^2 + x + 1}{x^2 - x + 1}",
    hint: "Escreva também $f(-x) = h(x) - g(x)$ e resolva o sistema.",
    solution: [
      "$f(x) = h + g$ e $f(-x) = h - g$, então $h = \\frac{f(x) + f(-x)}{2}$ e $g = \\frac{f(x) - f(-x)}{2}$.",
      "$f(-x) = \\ln(x^2 - x + 1)$ e $(x^2 + x + 1)(x^2 - x + 1) = x^4 + x^2 + 1$.",
      "$h(x) = \\frac12\\ln(x^4 + x^2 + 1)$ e $g(x) = \\frac12\\ln\\frac{x^2 + x + 1}{x^2 - x + 1}$.",
    ],
  },
  {
    ...d(24), theme: "algebra", topic: "Raiz nula de multiplicidade 3", difficulty: 2, tools: [],
    statement: [
      "Sejam $\\alpha, \\beta, \\gamma \\in \\mathbb{R}$. Considere o polinômio $p(x)$ dado por $x^5 - 9x^4 + (\\alpha - \\beta - 2\\gamma)x^3 + (\\alpha + 2\\beta + 2\\gamma - 2)x^2 + (\\alpha - \\beta - \\gamma + 1)x + (2\\alpha + \\beta + \\gamma - 1)$.",
      "Encontre todos os valores de $\\alpha$, $\\beta$ e $\\gamma$ de modo que $x = 0$ seja uma raiz com multiplicidade $3$ de $p(x)$.",
    ],
    answerTex: "\\alpha = 0,\\ \\beta = 1 - m,\\ \\gamma = m,\\ m \\in \\mathbb{R},\\ m \\ne -1",
    hint: "Os coeficientes de $x^0$, $x^1$ e $x^2$ se anulam e o de $x^3$ não.",
    solution: [
      "$2\\alpha + \\beta + \\gamma = 1$ e $\\alpha - \\beta - \\gamma = -1$. Somando: $3\\alpha = 0$, $\\alpha = 0$ e $\\beta + \\gamma = 1$.",
      "$\\alpha + 2\\beta + 2\\gamma - 2 = 2(\\beta + \\gamma) - 2 = 0$: já satisfeita.",
      "Coeficiente de $x^3$: $-\\beta - 2\\gamma = -(1 - \\gamma) - 2\\gamma = -1 - \\gamma \\ne 0$, logo $\\gamma \\ne -1$.",
      "Resposta: $\\alpha = 0$, $\\gamma = m$, $\\beta = 1 - m$, com $m \\ne -1$.",
    ],
  },
  {
    ...d(25), theme: "algebra", topic: "Matrizes simétricas e ortogonais", difficulty: 3, tools: [],
    statement: [
      "Uma matriz real quadrada $A$ é ortogonal se $A$ é inversível e $A^{-1} = A^t$. Determine todas as matrizes $2 \\times 2$ que são simétricas e ortogonais, expressando-as, quando for o caso, em termos de seus elementos que estão fora da diagonal principal.",
    ],
    answerTex: "\\pm I,\\ \\pm\\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix},\\ \\begin{bmatrix} \\pm\\sqrt{1 - b^2} & b \\\\ b & \\mp\\sqrt{1 - b^2} \\end{bmatrix}\\ (0 < |b| \\le 1)",
    hint: "Simétrica e ortogonal: $A = A^t = A^{-1}$, então $A^2 = I$.",
    solution: [
      "Com $A = \\begin{bmatrix} a & b \\\\ b & d \\end{bmatrix}$: $A^2 = I$ dá $a^2 + b^2 = 1$, $b^2 + d^2 = 1$ e $b(a + d) = 0$.",
      "Se $b = 0$: $a, d \\in \\{1, -1\\}$, ou seja, $I$, $-I$, $\\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix}$ e $\\begin{bmatrix} -1 & 0 \\\\ 0 & 1 \\end{bmatrix}$.",
      "Se $b \\ne 0$: $d = -a$ e $a = \\pm\\sqrt{1 - b^2}$, com $0 < |b| \\le 1$: $A = \\begin{bmatrix} \\pm\\sqrt{1 - b^2} & b \\\\ b & \\mp\\sqrt{1 - b^2} \\end{bmatrix}$.",
    ],
  },
  {
    ...d(26), theme: "trigonometria", topic: "Biquadrada com quatro raízes reais", difficulty: 3, tools: [],
    statement: [
      "Determine todos os valores $\\alpha \\in \\left]-\\frac\\pi2, \\frac\\pi2\\right[$ tais que a equação (em $x$) $x^4 - 2\\sqrt[4]{3}\\,x^2 + \\mathrm{tg}\\,\\alpha = 0$ admita apenas raízes reais simples.",
    ],
    answerTex: "0 < \\alpha < \\dfrac\\pi3",
    hint: "Com $y = x^2$, a equação em $y$ precisa de duas raízes positivas distintas.",
    solution: [
      "$y^2 - 2\\sqrt[4]3\\,y + \\mathrm{tg}\\,\\alpha = 0$ com duas raízes positivas distintas dá quatro raízes reais simples $\\pm\\sqrt{y}$.",
      "$\\Delta = 4\\sqrt3 - 4\\,\\mathrm{tg}\\,\\alpha > 0$ e produto $\\mathrm{tg}\\,\\alpha > 0$ (a soma já é positiva).",
      "$0 < \\mathrm{tg}\\,\\alpha < \\sqrt3$, isto é, $0 < \\alpha < \\frac\\pi3$.",
    ],
  },
  {
    ...d(27), theme: "probabilidade", topic: "Probabilidades condicionais", difficulty: 3, tools: [],
    statement: [
      "Em um espaço amostral com uma probabilidade $P$, são dados os eventos $A$, $B$ e $C$ tais que: $P(A) = P(B) = 1/2$, com $A$ e $B$ independentes, $P(A \\cap B \\cap C) = 1/16$, e sabe-se que $P((A \\cap B) \\cup (A \\cap C)) = 3/10$. Calcule as probabilidades condicionais $P(C \\mid A \\cap B)$ e $P(C \\mid A \\cap B^C)$.",
    ],
    answerTex: "P(C \\mid A \\cap B) = \\tfrac14;\\quad P(C \\mid A \\cap B^C) = \\tfrac15",
    hint: "$P(A \\cap B) = \\frac14$. Use inclusão-exclusão para achar $P(A \\cap C)$.",
    solution: [
      "$P(C \\mid A \\cap B) = \\frac{1/16}{1/4} = \\frac14$.",
      "$\\frac{3}{10} = \\frac14 + P(A \\cap C) - \\frac1{16}$, então $P(A \\cap C) = \\frac{9}{80}$.",
      "$P(A \\cap B^C \\cap C) = \\frac9{80} - \\frac5{80} = \\frac1{20}$ e $P(A \\cap B^C) = \\frac14$: $P(C \\mid A \\cap B^C) = \\frac15$.",
    ],
  },
  {
    ...d(28), theme: "trigonometria", topic: "Área pela lei dos senos", difficulty: 3, tools: [],
    statement: [
      "Um triângulo acutângulo de vértices $A$, $B$ e $C$ está inscrito numa circunferência de raio $\\frac{5\\sqrt2}{3}$. Sabe-se que $\\overline{AB}$ mede $2\\sqrt5$ e $\\overline{BC}$ mede $2\\sqrt2$. Determine a área do triângulo $ABC$.",
    ],
    answerTex: "6",
    hint: "Lei dos senos para achar $\\hat A$ e $\\hat C$; depois $\\mathrm{sen}\\,\\hat B = \\mathrm{sen}(\\hat A + \\hat C)$.",
    solution: [
      "$2R = \\frac{10\\sqrt2}{3}$. $\\mathrm{sen}\\,\\hat C = \\frac{2\\sqrt5}{2R} = \\frac{3}{\\sqrt{10}}$ e $\\mathrm{sen}\\,\\hat A = \\frac{2\\sqrt2}{2R} = \\frac35$.",
      "Acutângulo: $\\cos\\hat C = \\frac1{\\sqrt{10}}$ e $\\cos\\hat A = \\frac45$.",
      "$\\mathrm{sen}\\,\\hat B = \\frac35 \\cdot \\frac1{\\sqrt{10}} + \\frac45 \\cdot \\frac3{\\sqrt{10}} = \\frac{3}{\\sqrt{10}}$.",
      "Área $= \\frac12 \\cdot 2\\sqrt5 \\cdot 2\\sqrt2 \\cdot \\frac3{\\sqrt{10}} = 6$.",
    ],
  },
  {
    ...d(29), theme: "espacial", topic: "Sólido de revolução: tronco de cone menos calota", difficulty: 4, tools: ["functions"],
    statement: [
      "Seja $C$ uma circunferência de raio $r$ e centro $O$ e $\\overline{AB}$ um diâmetro de $C$. Considere o triângulo equilátero $BDE$ inscrito em $C$. Traça-se a reta $s$ passando pelos pontos $O$ e $E$ até interceptar em $F$ a reta $t$ tangente à circunferência $C$ no ponto $A$. Determine o volume do sólido de revolução gerado pela rotação da região limitada pelo arco $\\widehat{AE}$ e pelos segmentos $\\overline{AF}$ e $\\overline{EF}$ em torno do diâmetro $\\overline{AB}$.",
    ],
    answerTex: "V = \\dfrac{2\\pi r^3}{3}",
    hint: "Com $O$ na origem e $A = (-r, 0)$: $E = \\left(-\\frac r2, \\frac{r\\sqrt3}{2}\\right)$ e $F = (-r, r\\sqrt3)$. O sólido é um tronco de cone sem uma calota esférica.",
    solution: [
      "O arco $\\widehat{AE}$ mede $60^\\circ$ (o arco $\\widehat{BE}$ mede $120^\\circ$). A reta $OE$ faz $60^\\circ$ com $AB$ e corta a tangente em $F = (-r, r\\sqrt3)$.",
      "Girando, o segmento $OF$ gera um cone de altura $r$ e raio $r\\sqrt3$ (volume $\\pi r^3$); tirando o cone menor até $E$ (altura $\\frac r2$, raio $\\frac{r\\sqrt3}{2}$, volume $\\frac{\\pi r^3}{8}$) sobra um tronco de volume $\\frac{7\\pi r^3}{8}$.",
      "Desse tronco sai a calota da esfera entre $x = -r$ e $x = -\\frac r2$ (altura $h = \\frac r2$): $\\frac{\\pi h^2(3r - h)}{3} = \\frac{5\\pi r^3}{24}$.",
      "$V = \\frac{7\\pi r^3}{8} - \\frac{5\\pi r^3}{24} = \\frac{2\\pi r^3}{3}$.",
    ],
    solutionScene: fn(["y = √(1 - x²)", "y = -√(1 - x²)", "y = -√(3)·x"], -0.4, 0.6, 140),
  },
  {
    ...d(30), theme: "analitica", topic: "Distância do vértice à tangente", difficulty: 2, tools: ["functions"],
    statement: [
      "Considere a parábola de equação $y = ax^2 + bx + c$, que passa pelos pontos $(2, 5)$, $(-1, 2)$ e tal que $a, b, c$ formam, nesta ordem, uma progressão aritmética. Determine a distância do vértice da parábola à reta tangente à parábola no ponto $(2, 5)$.",
    ],
    answerTex: "d = \\dfrac{\\sqrt5}{5}",
    hint: "Três condições: os dois pontos e $2b = a + c$.",
    solution: [
      "$a - b + c = 2$ e $a + c = 2b$ dão $b = 2$ e $a + c = 4$; com $4a + 2b + c = 5$: $a = -1$, $c = 5$.",
      "$y = -x^2 + 2x + 5$, vértice $(1, 6)$. Em $x = 2$, $y' = -2x + 2 = -2$: tangente $2x + y - 9 = 0$.",
      "$d = \\frac{|2 + 6 - 9|}{\\sqrt5} = \\frac{\\sqrt5}{5}$.",
    ],
    solutionScene: fn(["y = -x² + 2x + 5", "y = 9 - 2x"], 1.5, 4.5, 60),
  },
];
