/**
 * ITA 2010, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova, transcritos da resolução comentada
 * do Objetivo (a prova avulsa desse ano não está no site). Dicas e resoluções
 * feitas para o app; respostas conferidas com as letras do Objetivo.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2010-3", exam: "ITA", year: 2010, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2010/3dia/ita2010_3dia.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2010-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Conjuntos: negação, distributiva e diferença simétrica", difficulty: 1, tools: [],
    statement: [
      "Considere as afirmações abaixo relativas a conjuntos $A$, $B$ e $C$ quaisquer:",
      "I. A negação de $x \\in A \\cap B$ é: $x \\notin A$ ou $x \\notin B$.",
      "II. $A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)$.",
      "III. $(A \\setminus B) \\cup (B \\setminus A) = (A \\cup B) \\setminus (A \\cap B)$.",
      "Destas, é(são) falsa(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas I e III.", "nenhuma."],
    correct: 4,
    hint: "Atenção: a pergunta é quais são falsas.",
    solution: [
      "I) $x \\in A \\cap B$ é \"$x \\in A$ e $x \\in B$\"; a negação de um \"e\" é o \"ou\" das negações. Verdadeira.",
      "II) É a distributiva da interseção sobre a união. Verdadeira.",
      "III) Os dois lados são os elementos que estão em exatamente um dos conjuntos. Verdadeira.",
      "Nenhuma é falsa.",
    ],
  },
  {
    ...q(2), theme: "funcoes", topic: "Domínios e conjuntos", difficulty: 3, tools: [],
    statement: [
      "Considere conjuntos $A, B \\subset \\mathbb{R}$ e $C \\subset (A \\cup B)$. Se $A \\cup B$, $A \\cap C$ e $B \\cap C$ são os domínios das funções reais definidas por $\\ln(x - \\sqrt\\pi)$, $\\sqrt{-x^2 + 6x - 8}$ e $\\sqrt{\\frac{x - \\pi}{5 - x}}$, respectivamente, pode-se afirmar que",
    ],
    options: ["$C = \\left]\\sqrt\\pi, 5\\right[$.", "$C = [2, \\pi]$.", "$C = [2, 5[$.", "$C = [\\pi, 4]$.", "$C$ não é intervalo."],
    correct: 2,
    hint: "Como $C \\subset A \\cup B$, todo elemento de $C$ está em $A \\cap C$ ou em $B \\cap C$.",
    solution: [
      "$A \\cup B = \\left]\\sqrt\\pi, +\\infty\\right[$; $A \\cap C$: $-x^2 + 6x - 8 \\ge 0$, isto é, $[2, 4]$; $B \\cap C$: $\\frac{x - \\pi}{5 - x} \\ge 0$, isto é, $[\\pi, 5[$.",
      "Como $C \\subset A \\cup B$: $C = (A \\cap C) \\cup (B \\cap C) = [2, 4] \\cup [\\pi, 5[ = [2, 5[$.",
    ],
  },
  {
    ...q(3), theme: "algebra", topic: "Equação com z, conjugado e potência", difficulty: 3, tools: [],
    statement: [
      "Se $z$ é uma solução da equação em $\\mathbb{C}$, $z - \\bar z + |z|^2 = -\\left[(\\sqrt2 + i)\\left(\\frac{\\sqrt2 - 1}{3} - i\\,\\frac{\\sqrt2 + 1}{3}\\right)\\right]^{12}$, pode-se afirmar que",
    ],
    options: ["$i(z - \\bar z) < 0$.", "$i(z - \\bar z) > 0$.", "$|z| \\in [5, 6]$.", "$|z| \\in [6, 7]$.", "$\\left|z + \\frac1z\\right| > 8$."],
    correct: 4,
    hint: "Comece pelo produto dentro dos colchetes: ele é bem simples.",
    solution: [
      "$(\\sqrt2 + i)\\left(\\frac{\\sqrt2 - 1}{3} - i\\,\\frac{\\sqrt2 + 1}{3}\\right) = \\frac{2 - \\sqrt2 + \\sqrt2 + 1}{3} + i\\,\\frac{\\sqrt2 - 1 - 2 - \\sqrt2}{3} = 1 - i$.",
      "$(1 - i)^{12} = (-2i)^6 = -64$, então o lado direito vale $64$.",
      "Com $z = x + yi$: $2yi + x^2 + y^2 = 64$, logo $y = 0$ e $x = \\pm 8$.",
      "Para $z = \\pm 8$: $\\left|z + \\frac1z\\right| = 8 + \\frac18 > 8$. As alternativas a) e b) falham porque $z - \\bar z = 0$, e c), d) porque $|z| = 8$.",
    ],
  },
  {
    ...q(4), theme: "algebra", topic: "Argumentos das soluções de uma equação complexa", difficulty: 3, tools: [],
    statement: ["Os argumentos principais das soluções da equação em $z$, $iz + 3\\bar z + (z + \\bar z)^2 - i = 0$, pertencem a"],
    options: [
      "$\\left]\\frac\\pi4, \\frac{3\\pi}{4}\\right[$.",
      "$\\left]\\frac{3\\pi}{4}, \\frac{5\\pi}{4}\\right[$.",
      "$\\left[\\frac{5\\pi}{4}, \\frac{3\\pi}{2}\\right[$.",
      "$\\left]\\frac\\pi4, \\frac\\pi2\\right[ \\cup \\left]\\frac{3\\pi}{2}, \\frac{7\\pi}{4}\\right[$.",
      "$\\left]0, \\frac\\pi4\\right[ \\cup \\left]\\frac{7\\pi}{4}, 2\\pi\\right[$.",
    ],
    correct: 2,
    hint: "Escreva $z = a + bi$; note que $z + \\bar z = 2a$.",
    solution: [
      "$iz = -b + ai$, $3\\bar z = 3a - 3bi$ e $(z + \\bar z)^2 = 4a^2$. Parte real: $4a^2 + 3a - b = 0$; parte imaginária: $a - 3b - 1 = 0$.",
      "Com $b = \\frac{a - 1}{3}$: $12a^2 + 8a + 1 = 0$, então $a = -\\frac12$ ou $a = -\\frac16$.",
      "$z = -\\frac12 - \\frac12 i$ (argumento $\\frac{5\\pi}{4}$) e $z = -\\frac16 - \\frac7{18}i$ (3º quadrante, com $|b| > |a|$, argumento entre $\\frac{5\\pi}{4}$ e $\\frac{3\\pi}{2}$).",
    ],
  },
  {
    ...q(5), theme: "algebra", topic: "Somas de uma PA", difficulty: 2, tools: [],
    statement: [
      "Considere a progressão aritmética $(a_1, a_2, \\ldots, a_{50})$ de razão $d$. Se $\\sum_{n=1}^{10} a_n = 10 + 25d$ e $\\sum_{n=1}^{50} a_n = 4550$, então $d - a_1$ é igual a",
    ],
    options: ["$3$.", "$6$.", "$9$.", "$11$.", "$14$."],
    correct: 3,
    hint: "$S_n = n a_1 + \\frac{n(n-1)}{2}d$.",
    solution: [
      "$10a_1 + 45d = 10 + 25d$ dá $a_1 + 2d = 1$. $50a_1 + 1225d = 4550$ dá $2a_1 + 49d = 182$.",
      "Substituindo $a_1 = 1 - 2d$: $45d = 180$, $d = 4$ e $a_1 = -7$. Logo $d - a_1 = 11$.",
    ],
  },
  {
    ...q(6), theme: "funcoes", topic: "Paridade de produto e composta", difficulty: 1, tools: [],
    statement: [
      "Sejam $f, g: \\mathbb{R} \\to \\mathbb{R}$ tais que $f$ é par e $g$ é ímpar. Das seguintes afirmações:",
      "I. $f \\cdot g$ é ímpar,",
      "II. $f \\circ g$ é par,",
      "III. $g \\circ f$ é ímpar,",
      "é(são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas I e II.", "todas."],
    correct: 3,
    hint: "Calcule cada função em $-x$.",
    solution: [
      "I) $f(-x)g(-x) = -f(x)g(x)$: ímpar.",
      "II) $f(g(-x)) = f(-g(x)) = f(g(x))$: par.",
      "III) $g(f(-x)) = g(f(x))$: é par, e não é ímpar em geral (com $f(x) = x^2$ e $g(x) = x$, $g \\circ f = x^2$).",
    ],
  },
  {
    ...q(7), theme: "trigonometria", topic: "Equação com arctg e arccotg", difficulty: 4, tools: ["functions"],
    statement: [
      "A equação em $x$, $\\mathrm{arctg}(e^x + 2) - \\mathrm{arccotg}\\left(\\frac{e^x}{e^{2x} - 1}\\right) = \\frac\\pi4$, $x \\in \\mathbb{R} \\setminus \\{0\\}$,",
    ],
    options: [
      "admite infinitas soluções, todas positivas.",
      "admite uma única solução, e esta é positiva.",
      "admite três soluções que se encontram no intervalo $\\left]-\\frac52, \\frac32\\right[$.",
      "admite apenas soluções negativas.",
      "não admite solução.",
    ],
    correct: 1,
    hint: "Chame $y = e^x$, $a = \\mathrm{arctg}(y + 2)$ e $b = \\mathrm{arccotg}\\frac{y}{y^2 - 1}$, e aplique tangente da diferença.",
    solution: [
      "$\\mathrm{tg}\\,a = y + 2$ e $\\mathrm{tg}\\,b = \\frac{y^2 - 1}{y}$. De $\\mathrm{tg}(a - b) = 1$: $\\mathrm{tg}\\,a - \\mathrm{tg}\\,b = 1 + \\mathrm{tg}\\,a\\,\\mathrm{tg}\\,b$.",
      "Multiplicando por $y$: $2y + 1 = y + (y + 2)(y^2 - 1)$, ou seja, $y^3 + 2y^2 - 2y - 3 = (y + 1)(y^2 + y - 3) = 0$.",
      "Como $y = e^x > 0$: $y = \\frac{-1 + \\sqrt{13}}{2} \\approx 1{,}30 > 1$, então $x = \\ln y > 0$.",
      "Conferindo os quadrantes: para $y > 1$, $b \\in \\left]0, \\frac\\pi2\\right[$ e $a - b$ fica entre $0$ e $\\frac\\pi2$, onde a tangente é injetora; para $0 < y < 1$, $b > \\frac\\pi2$ e $a - b < 0$. Há uma única solução, positiva.",
    ],
    solutionScene: fn(["y = arctg(e^x + 2) - pi/2 + arctg(e^x/(e^(2x) - 1))", "y = pi/4"], 0.5, 0.5, 90),
  },
  {
    ...q(8), theme: "algebra", topic: "Raízes de um polinômio com raiz −i", difficulty: 2, tools: [],
    statement: [
      "Sabe-se que o polinômio $p(x) = x^5 - ax^3 + ax^2 - 1$, $a \\in \\mathbb{R}$, admite a raiz $-i$.",
      "Considere as seguintes afirmações sobre as raízes de $p$:",
      "I. Quatro das raízes são imaginárias puras.",
      "II. Uma das raízes tem multiplicidade dois.",
      "III. Apenas uma das raízes é real.",
      "Destas, é(são) verdadeira(s) apenas",
    ],
    options: ["I.", "II.", "III.", "I e III.", "II e III."],
    correct: 2,
    hint: "Coeficientes reais: $i$ também é raiz, e $x^2 + 1$ divide $p$.",
    solution: [
      "$p(i) = i + ai - a - 1 = (a + 1)(i - 1) = 0$, logo $a = -1$.",
      "$p(x) = x^5 + x^3 - x^2 - 1 = x^3(x^2 + 1) - (x^2 + 1) = (x^2 + 1)(x - 1)(x^2 + x + 1)$.",
      "Raízes: $\\pm i$, $1$ e $\\frac{-1 \\pm \\sqrt3\\,i}{2}$, todas simples. Só duas são imaginárias puras e só uma é real: apenas III.",
    ],
  },
  {
    ...q(9), theme: "algebra", topic: "Polinômio a partir das multiplicidades", difficulty: 3, tools: [],
    statement: [
      "Um polinômio real $p(x) = \\sum_{n=0}^{5} a_n x^n$, com $a_5 = 4$, tem três raízes reais distintas, $a$, $b$ e $c$, que satisfazem o sistema $\\begin{cases} a + 2b + 5c = 0 \\\\ a + 4b + 2c = 6 \\\\ 2a + 2b + 2c = 5 \\end{cases}$",
      "Sabendo que a maior das raízes é simples e as demais têm multiplicidade dois, pode-se afirmar que $p(1)$ é igual a",
    ],
    options: ["$-4$.", "$-2$.", "$2$.", "$4$.", "$6$."],
    correct: 0,
    hint: "Resolva o sistema e monte $p(x) = 4(x - r_1)(x - r_2)^2(x - r_3)^2$.",
    solution: [
      "Segunda menos primeira: $2b - 3c = 6$. Terceira menos duas vezes a primeira: $-2b - 8c = 5$. Somando: $c = -1$, então $b = \\frac32$ e $a = 2$.",
      "A maior raiz, $2$, é simples: $p(x) = 4(x - 2)\\left(x - \\frac32\\right)^2(x + 1)^2$.",
      "$p(1) = 4 \\cdot (-1) \\cdot \\frac14 \\cdot 4 = -4$.",
    ],
  },
  {
    ...q(10), theme: "algebra", topic: "Coeficientes complexos periódicos", difficulty: 4, tools: [],
    statement: [
      "Considere o polinômio $p(x) = \\sum_{n=0}^{15} a_n x^n$ com coeficientes $a_0 = -1$ e $a_n = 1 + i a_{n-1}$, $n = 1, 2, \\ldots, 15$. Das afirmações:",
      "I. $p(-1) \\notin \\mathbb{R}$,",
      "II. $|p(x)| \\le 4\\left(3 + \\sqrt2 + \\sqrt5\\right)$, $\\forall x \\in [-1, 1]$,",
      "III. $a_8 = a_4$,",
      "é(são) verdadeira(s) apenas",
    ],
    options: ["I.", "II.", "III.", "I e III.", "II e III."],
    correct: 4,
    hint: "Calcule os primeiros coeficientes: eles se repetem.",
    solution: [
      "$a_0 = -1$, $a_1 = 1 - i$, $a_2 = 2 + i$, $a_3 = 2i$, $a_4 = -1$: os coeficientes têm período $4$. Logo $a_8 = a_4$ (III verdadeira).",
      "I) $p(-1)$ tem $4$ blocos iguais a $a_0 - a_1 + a_2 - a_3 = -1 - 1 + i + 2 + i - 2i = 0$, então $p(-1) = 0 \\in \\mathbb{R}$: falsa.",
      "II) Para $|x| \\le 1$: $|p(x)| \\le \\sum |a_n| = 4\\left(1 + \\sqrt2 + \\sqrt5 + 2\\right) = 4\\left(3 + \\sqrt2 + \\sqrt5\\right)$: verdadeira.",
    ],
  },
  {
    ...q(11), theme: "algebra", topic: "Binômio com radicais", difficulty: 2, tools: [],
    statement: ["A expressão $\\left(2\\sqrt3 + \\sqrt5\\right)^5 - \\left(2\\sqrt3 - \\sqrt5\\right)^5$ é igual a"],
    options: ["$2630\\sqrt5$.", "$2690\\sqrt5$.", "$2712\\sqrt5$.", "$1584\\sqrt{15}$.", "$1604\\sqrt{15}$."],
    correct: 1,
    hint: "Na diferença, os termos com potência par de $\\sqrt5$ se cancelam e os de potência ímpar dobram.",
    solution: [
      "Com $u = 2\\sqrt3$ e $v = \\sqrt5$: $(u + v)^5 - (u - v)^5 = 2\\left(5u^4v + 10u^2v^3 + v^5\\right)$.",
      "$u^2 = 12$, $u^4 = 144$, $v^3 = 5\\sqrt5$, $v^5 = 25\\sqrt5$: $2\\left(720 + 600 + 25\\right)\\sqrt5 = 2690\\sqrt5$.",
    ],
  },
  {
    ...q(12), theme: "probabilidade", topic: "Refletores acesos (binomial)", difficulty: 2, tools: [],
    statement: [
      "Um palco possui $6$ refletores de iluminação. Num certo instante de um espetáculo moderno os refletores são acionados aleatoriamente de modo que, para cada um dos refletores, seja de $\\frac23$ a probabilidade de ser aceso. Então, a probabilidade de que, neste instante, $4$ ou $5$ refletores sejam acesos simultaneamente, é igual a",
    ],
    options: ["$\\frac{16}{27}$.", "$\\frac{49}{81}$.", "$\\frac{151}{243}$.", "$\\frac{479}{729}$.", "$\\frac{2^4}{3^4} + \\frac{2^5}{3^5}$."],
    correct: 0,
    hint: "Distribuição binomial com $n = 6$ e $p = \\frac23$.",
    solution: [
      "$P(4) = \\binom64\\frac{2^4}{3^6} = \\frac{240}{729}$ e $P(5) = \\binom65\\frac{2^5}{3^6} = \\frac{192}{729}$.",
      "Soma: $\\frac{432}{729} = \\frac{16}{27}$.",
    ],
  },
  {
    ...q(13), theme: "algebra", topic: "Matriz triangular com PA", difficulty: 2, tools: [],
    statement: [
      "Considere a matriz $A = \\begin{bmatrix} a_1 & a_2 & a_3 \\\\ 0 & a_4 & a_5 \\\\ 0 & 0 & a_6 \\end{bmatrix} \\in M_{3\\times3}(\\mathbb{R})$, em que $a_4 = 10$, $\\det A = -1000$ e $a_1, a_2, a_3, a_4, a_5$ e $a_6$ formam, nesta ordem, uma progressão aritmética de razão $d > 0$. Pode-se afirmar que $\\frac{a_1}{d}$ é igual a",
    ],
    options: ["$-4$.", "$-3$.", "$-2$.", "$-1$.", "$1$."],
    correct: 3,
    hint: "O determinante de uma matriz triangular é o produto da diagonal.",
    solution: [
      "$a_1 \\cdot 10 \\cdot a_6 = -1000$, com $a_1 = 10 - 3d$ e $a_6 = 10 + 2d$.",
      "$(10 - 3d)(10 + 2d) = -100$ dá $3d^2 + 5d - 100 = 0$, e com $d > 0$: $d = 5$. Então $a_1 = -5$ e $\\frac{a_1}{d} = -1$.",
    ],
  },
  {
    ...q(14), theme: "algebra", topic: "Determinante e elemento da inversa", difficulty: 3, tools: [],
    statement: [
      "Sobre os elementos da matriz $A = \\begin{bmatrix} x_1 & x_2 & x_3 & x_4 \\\\ y_1 & y_2 & y_3 & y_4 \\\\ 0 & 0 & 0 & 1 \\\\ 1 & 0 & 0 & 0 \\end{bmatrix} \\in M_{4\\times4}(\\mathbb{R})$ sabe-se que $(x_1, x_2, x_3, x_4)$ e $(y_1, y_2, y_3, y_4)$ são duas progressões geométricas de razão $3$ e $4$ e de soma $80$ e $255$, respectivamente. Então, $\\det(A^{-1})$ e o elemento $(A^{-1})_{23}$ valem, respectivamente,",
    ],
    options: [
      "$\\frac1{72}$ e $12$.",
      "$-\\frac1{72}$ e $-12$.",
      "$-\\frac1{72}$ e $12$.",
      "$-\\frac1{72}$ e $\\frac1{12}$.",
      "$\\frac1{72}$ e $\\frac1{12}$.",
    ],
    correct: 2,
    hint: "Ache as PGs, calcule $\\det A$ por Laplace nas linhas com zeros e use $(A^{-1})_{23} = \\frac{C_{32}}{\\det A}$.",
    solution: [
      "$40x_1 = 80$ e $85y_1 = 255$: $x = (2, 6, 18, 54)$ e $y = (3, 12, 48, 192)$.",
      "Laplace na 4ª linha e depois na 3ª: $\\det A = -\\det\\begin{bmatrix} 6 & 18 \\\\ 12 & 48 \\end{bmatrix} = -(288 - 216) = -72$, logo $\\det A^{-1} = -\\frac1{72}$.",
      "Cofator $C_{32} = (-1)^5 \\det\\begin{bmatrix} 2 & 18 & 54 \\\\ 3 & 48 & 192 \\\\ 1 & 0 & 0 \\end{bmatrix} = -(18 \\cdot 192 - 54 \\cdot 48) = -864$.",
      "$(A^{-1})_{23} = \\frac{C_{32}}{\\det A} = \\frac{-864}{-72} = 12$.",
    ],
  },
  {
    ...q(15), theme: "trigonometria", topic: "Soma telescópica de produtos de senos", difficulty: 3, tools: [],
    statement: ["O valor da soma $\\sum_{n=1}^{6} \\mathrm{sen}\\left(\\frac{2\\alpha}{3^n}\\right)\\mathrm{sen}\\left(\\frac{\\alpha}{3^n}\\right)$, para todo $\\alpha \\in \\mathbb{R}$, é igual a"],
    options: [
      "$\\frac12\\left[\\cos\\left(\\frac{\\alpha}{729}\\right) - \\cos\\alpha\\right]$.",
      "$\\frac12\\left[\\mathrm{sen}\\left(\\frac{\\alpha}{243}\\right) - \\mathrm{sen}\\left(\\frac{\\alpha}{729}\\right)\\right]$.",
      "$\\cos\\left(\\frac{\\alpha}{243}\\right) - \\cos\\left(\\frac{\\alpha}{729}\\right)$.",
      "$\\frac12\\left[\\cos\\left(\\frac{\\alpha}{729}\\right) - \\cos\\left(\\frac{\\alpha}{243}\\right)\\right]$.",
      "$\\cos\\left(\\frac{\\alpha}{729}\\right) - \\cos\\alpha$.",
    ],
    correct: 0,
    hint: "$\\mathrm{sen}\\,p\\,\\mathrm{sen}\\,q = \\frac12[\\cos(p - q) - \\cos(p + q)]$.",
    solution: [
      "Cada termo vale $\\frac12\\left[\\cos\\frac{\\alpha}{3^n} - \\cos\\frac{\\alpha}{3^{n-1}}\\right]$.",
      "Somando de $n = 1$ a $6$, os termos intermediários se cancelam: $\\frac12\\left[\\cos\\frac{\\alpha}{3^6} - \\cos\\alpha\\right]$, com $3^6 = 729$.",
    ],
  },
  {
    ...q(16), theme: "trigonometria", topic: "Máximo de sen α + sen β", difficulty: 2, tools: [],
    statement: [
      "Se os números reais $\\alpha$ e $\\beta$, com $\\alpha + \\beta = \\frac{4\\pi}{3}$, $0 \\le \\alpha \\le \\beta$, maximizam a soma $\\mathrm{sen}\\,\\alpha + \\mathrm{sen}\\,\\beta$, então $\\alpha$ é igual a",
    ],
    options: ["$\\frac{\\pi\\sqrt3}{3}$.", "$\\frac{2\\pi}{3}$.", "$\\frac{3\\pi}{5}$.", "$\\frac{5\\pi}{8}$.", "$\\frac{7\\pi}{12}$."],
    correct: 1,
    hint: "Transforme a soma em produto.",
    solution: [
      "$\\mathrm{sen}\\,\\alpha + \\mathrm{sen}\\,\\beta = 2\\,\\mathrm{sen}\\frac{\\alpha + \\beta}{2}\\cos\\frac{\\alpha - \\beta}{2} = \\sqrt3\\cos\\frac{\\alpha - \\beta}{2}$.",
      "O máximo é quando $\\alpha = \\beta$, isto é, $\\alpha = \\frac{2\\pi}{3}$.",
    ],
  },
  {
    ...q(17), theme: "analitica", topic: "Tangente interna a duas circunferências", difficulty: 3, tools: ["functions"],
    statement: [
      "Considere as circunferências $C_1: (x - 4)^2 + (y - 3)^2 = 4$ e $C_2: (x - 10)^2 + (y - 11)^2 = 9$. Seja $r$ uma reta tangente interna a $C_1$ e $C_2$, isto é, $r$ tangencia $C_1$ e $C_2$ e intercepta o segmento de reta $\\overline{O_1O_2}$ definido pelos centros $O_1$ de $C_1$ e $O_2$ de $C_2$. Os pontos de tangência definem um segmento sobre $r$ que mede",
    ],
    options: ["$5\\sqrt3$.", "$4\\sqrt5$.", "$3\\sqrt6$.", "$\\frac{25}{3}$.", "$9$."],
    correct: 0,
    hint: "Desloque o segmento tangente paralelamente até um dos centros: forma-se um triângulo retângulo com catetos $T_1T_2$ e $r_1 + r_2$.",
    solution: [
      "$O_1 = (4, 3)$, $r_1 = 2$; $O_2 = (10, 11)$, $r_2 = 3$; $O_1O_2 = \\sqrt{36 + 64} = 10$.",
      "Para a tangente interna: $T_1T_2^2 + (r_1 + r_2)^2 = O_1O_2^2$, ou seja, $T_1T_2^2 = 100 - 25 = 75$ e $T_1T_2 = 5\\sqrt3$.",
    ],
    scene: fn([
      "y = 3 + √(4 - (x - 4)²)", "y = 3 - √(4 - (x - 4)²)",
      "y = 11 + √(9 - (x - 10)²)", "y = 11 - √(9 - (x - 10)²)",
    ], 7, 7, 35),
  },
  {
    ...q(18), theme: "espacial", topic: "Cilindro inscrito em tetraedro", difficulty: 3, tools: [],
    statement: [
      "Um cilindro reto de altura $\\frac{\\sqrt6}{3}$ cm está inscrito num tetraedro regular e tem sua base em uma das faces do tetraedro. Se as arestas do tetraedro medem $3$ cm, o volume do cilindro, em cm³, é igual a",
    ],
    options: ["$\\frac{\\pi\\sqrt3}{4}$.", "$\\frac{\\pi\\sqrt3}{6}$.", "$\\frac{\\pi\\sqrt6}{6}$.", "$\\frac{\\pi\\sqrt6}{9}$.", "$\\frac\\pi3$."],
    correct: 3,
    hint: "A tampa do cilindro está inscrita na seção do tetraedro na altura $\\frac{\\sqrt6}{3}$, que é um triângulo equilátero menor.",
    solution: [
      "Altura do tetraedro de aresta $3$: $H = \\frac{3\\sqrt6}{3} = \\sqrt6$.",
      "Acima da tampa sobra um tetraedro de altura $\\sqrt6 - \\frac{\\sqrt6}{3} = \\frac{2\\sqrt6}{3}$, semelhante ao original na razão $\\frac23$: aresta $2$.",
      "O raio do cilindro é o raio inscrito do triângulo equilátero de lado $2$: $r = \\frac{2\\sqrt3}{6} = \\frac{\\sqrt3}{3}$.",
      "$V = \\pi \\cdot \\frac13 \\cdot \\frac{\\sqrt6}{3} = \\frac{\\pi\\sqrt6}{9}$.",
    ],
  },
  {
    ...q(19), theme: "analitica", topic: "Vértice de um triângulo equilátero", difficulty: 3, tools: ["functions"],
    statement: [
      "Um triângulo equilátero tem os vértices nos pontos $A$, $B$ e $C$ do plano $xOy$, sendo $B = (2, 1)$ e $C = (5, 5)$. Das seguintes afirmações:",
      "I. $A$ se encontra sobre a reta $y = -\\frac34x + \\frac{11}{2}$,",
      "II. $A$ está na intersecção da reta $y = -\\frac34x + \\frac{45}{8}$ com a circunferência $(x - 2)^2 + (y - 1)^2 = 25$,",
      "III. $A$ pertence às circunferências $(x - 5)^2 + (y - 5)^2 = 25$ e $\\left(x - \\frac72\\right)^2 + (y - 3)^2 = \\frac{75}{4}$,",
      "é(são) verdadeira(s) apenas",
    ],
    options: ["I.", "II.", "III.", "I e II.", "II e III."],
    correct: 4,
    hint: "$A$ está na mediatriz de $BC$, a distância $5$ de $B$ e de $C$, e a distância igual à altura do ponto médio $M$.",
    solution: [
      "$BC = 5$ e $M = \\left(\\frac72, 3\\right)$. A mediatriz tem inclinação $-\\frac34$: $y = -\\frac34\\left(x - \\frac72\\right) + 3 = -\\frac34x + \\frac{45}{8}$. Como $\\frac{45}{8} \\ne \\frac{11}{2}$, I é falsa.",
      "$AB = 5$, então $A$ está na circunferência de centro $B$ e raio $5$: II verdadeira.",
      "$AC = 5$ e $AM$ é a altura, $\\frac{5\\sqrt3}{2}$, cujo quadrado é $\\frac{75}{4}$: III verdadeira.",
    ],
    solutionScene: fn(["y = -3x/4 + 45/8", "y = 1 + √(25 - (x - 2)²)", "y = 1 - √(25 - (x - 2)²)", "y = 5 + √(25 - (x - 5)²)", "y = 5 - √(25 - (x - 5)²)"], 3.5, 3, 35),
  },
  {
    ...q(20), theme: "espacial", topic: "Triângulo no tetraedro regular", difficulty: 3, tools: [],
    statement: [
      "Sejam $A$, $B$, $C$ e $D$ os vértices de um tetraedro regular cujas arestas medem $1$ cm. Se $M$ é o ponto médio do segmento $\\overline{AB}$ e $N$ é o ponto médio do segmento $\\overline{CD}$, então a área do triângulo $MND$, em cm², é igual a",
    ],
    options: ["$\\frac{\\sqrt2}{6}$.", "$\\frac{\\sqrt2}{8}$.", "$\\frac{\\sqrt3}{6}$.", "$\\frac{\\sqrt3}{8}$.", "$\\frac{\\sqrt3}{9}$."],
    correct: 1,
    hint: "$MC = MD$ (alturas de faces), então $MN$ é perpendicular a $CD$.",
    solution: [
      "$MD = MC = \\frac{\\sqrt3}{2}$, então o triângulo $MCD$ é isósceles e $MN \\perp CD$, com $ND = \\frac12$.",
      "$MN^2 = \\frac34 - \\frac14 = \\frac12$, $MN = \\frac{\\sqrt2}{2}$.",
      "Área $= \\frac12 \\cdot \\frac{\\sqrt2}{2} \\cdot \\frac12 = \\frac{\\sqrt2}{8}$.",
    ],
  },
  {
    ...d(21), theme: "combinatoria", topic: "Cardinais de conjuntos em PG", difficulty: 3, tools: [],
    statement: [
      "Sejam $A$, $B$ e $C$ conjuntos tais que $C \\subset B$, $n(B \\setminus C) = 3n(B \\cap C) = 6n(A \\cap B)$, $n(A \\cup B) = 22$ e $(n(C), n(A), n(B))$ é uma progressão geométrica de razão $r > 0$.",
      "a) Determine $n(C)$.",
      "b) Determine $n(P(B \\setminus C))$.",
    ],
    answerTex: "\\text{a) } 4;\\quad \\text{b) } 2^{12} = 4096",
    hint: "Com $C \\subset B$, $B \\cap C = C$. Chame $n(C) = x$ e escreva tudo em função de $x$.",
    solution: [
      "$n(B \\setminus C) = 3x$, então $n(B) = 4x$. A PG $(x, n(A), 4x)$ com razão positiva dá $n(A) = 2x$.",
      "$n(A \\cap B) = \\frac{3x}{6} = \\frac x2$. Então $n(A \\cup B) = 2x + 4x - \\frac x2 = \\frac{11x}{2} = 22$, e $x = 4$.",
      "$n(B \\setminus C) = 12$, logo $B \\setminus C$ tem $2^{12} = 4096$ subconjuntos.",
    ],
  },
  {
    ...d(22), theme: "algebra", topic: "PG infinita e subsequências", difficulty: 3, tools: [],
    statement: [
      "A progressão geométrica infinita $(a_1, a_2, \\ldots, a_n, \\ldots)$ tem razão $r < 0$. Sabe-se que a progressão infinita $(a_1, a_6, \\ldots, a_{5n+1}, \\ldots)$ tem soma $8$ e a progressão infinita $(a_5, a_{10}, \\ldots, a_{5n}, \\ldots)$ tem soma $2$. Determine a soma da progressão infinita $(a_1, a_2, \\ldots, a_n, \\ldots)$.",
    ],
    answerTex: "14 - 6\\sqrt2",
    hint: "As duas subsequências são PGs de razão $r^5$; divida uma soma pela outra.",
    solution: [
      "$\\frac{a_1}{1 - r^5} = 8$ e $\\frac{a_1 r^4}{1 - r^5} = 2$. Dividindo: $r^4 = \\frac14$, e com $r < 0$: $r = -\\frac{\\sqrt2}{2}$.",
      "$r^5 = r^4 \\cdot r = -\\frac{\\sqrt2}{8}$, então $a_1 = 8\\left(1 + \\frac{\\sqrt2}{8}\\right) = 8 + \\sqrt2$.",
      "$S = \\frac{a_1}{1 - r} = \\frac{8 + \\sqrt2}{1 + \\frac{\\sqrt2}{2}} = \\frac{2(8 + \\sqrt2)}{2 + \\sqrt2} = (8 + \\sqrt2)(2 - \\sqrt2) = 14 - 6\\sqrt2$.",
    ],
  },
  {
    ...d(23), theme: "funcoes", topic: "Inversa de (3ˣ − 3⁻ˣ)/2", difficulty: 3, tools: ["functions"],
    statement: ["Analise se a função $f: \\mathbb{R} \\to \\mathbb{R}$, $f(x) = \\frac{3^x - 3^{-x}}{2}$ é bijetora e, em caso afirmativo, determine a função inversa $f^{-1}$."],
    answerTex: "\\text{bijetora};\\ f^{-1}(x) = \\log_3\\left(x + \\sqrt{x^2 + 1}\\right)",
    hint: "$3^x$ cresce e $3^{-x}$ decresce. Para inverter, chame $u = 3^x$ e resolva uma equação do 2º grau em $u$.",
    solution: [
      "$3^x$ é crescente e $-3^{-x}$ também, então $f$ é estritamente crescente, logo injetora.",
      "Dado $y$, $\\frac{u - \\frac1u}{2} = y$ com $u = 3^x > 0$ dá $u^2 - 2yu - 1 = 0$, cuja raiz positiva é $u = y + \\sqrt{y^2 + 1}$ (o produto das raízes é $-1$, então só uma é positiva). Existe $x$ para todo $y$: $f$ é sobrejetora.",
      "Logo $f$ é bijetora e $f^{-1}(x) = \\log_3\\left(x + \\sqrt{x^2 + 1}\\right)$. No gráfico, as duas curvas são simétricas em relação a $y = x$.",
    ],
    solutionScene: fn(["y = (3^x - 3^(-x))/2", "y = ln(x + √(x² + 1))/ln(3)", "y = x"], 0, 0, 60),
  },
  {
    ...d(24), theme: "funcoes", topic: "Inversa de função ímpar", difficulty: 2, tools: [],
    statement: ["Seja $f: \\mathbb{R} \\to \\mathbb{R}$ bijetora e ímpar. Mostre que a função inversa $f^{-1}: \\mathbb{R} \\to \\mathbb{R}$ também é ímpar."],
    answerTex: "\\text{demonstração}",
    hint: "Tome $b$ qualquer e chame $a = f^{-1}(b)$. Quanto vale $f(-a)$?",
    solution: [
      "Seja $b \\in \\mathbb{R}$ e $a = f^{-1}(b)$, ou seja, $f(a) = b$.",
      "Como $f$ é ímpar, $f(-a) = -f(a) = -b$, isto é, $f^{-1}(-b) = -a = -f^{-1}(b)$.",
      "Isso vale para todo $b$, então $f^{-1}$ é ímpar.",
    ],
  },
  {
    ...d(25), theme: "algebra", topic: "Polinômio com raízes simétricas", difficulty: 4, tools: [],
    statement: [
      "Considere o polinômio $p(x) = \\sum_{n=0}^{6} a_n x^n$, com coeficientes reais, sendo $a_0 \\ne 0$ e $a_6 = 1$. Sabe-se que se $r$ é raiz de $p$, $-r$ também é raiz de $p$. Analise a veracidade ou falsidade das afirmações:",
      "I. Se $r_1$ e $r_2$, $|r_1| \\ne |r_2|$, são raízes reais e $r_3$ é raiz não real de $p$, então $r_3$ é imaginário puro.",
      "II. Se $r$ é raiz dupla de $p$, então $r$ é real ou imaginário puro.",
      "III. $a_0 < 0$.",
    ],
    answerTex: "\\text{I verdadeira; II falsa; III falsa}",
    hint: "Junte as duas simetrias: $r \\to -r$ (do enunciado) e $r \\to \\bar r$ (coeficientes reais). Lembre que $a_0$ é o produto das raízes.",
    solution: [
      "I) $\\pm r_1$ e $\\pm r_2$ são quatro raízes distintas (nenhuma é $0$, pois $a_0 \\ne 0$). Sobram no máximo duas raízes, mas $r_3$, $\\bar r_3$ e $-r_3$ são raízes; como $r_3 \\ne \\bar r_3$, precisa ser $-r_3 = \\bar r_3$, ou seja, $r_3$ é imaginário puro. Verdadeira.",
      "II) Contraexemplo: $p(x) = (x - 1 - i)^2(x - 1 + i)^2(x + 1 + i)(x + 1 - i)$. Tem coeficientes reais, grau $6$, $a_0 \\ne 0$, e as raízes $\\pm 1 \\pm i$ satisfazem a condição; $1 + i$ é dupla e não é real nem imaginária pura. Falsa.",
      "III) $a_0$ é o produto das $6$ raízes. Com raízes $\\pm 1$, $\\pm 2$, $\\pm i$: $a_0 = (1)(-1)(2)(-2)(i)(-i) = 4 > 0$. Falsa.",
    ],
  },
  {
    ...d(26), theme: "probabilidade", topic: "Múltiplos de 5 ou 6 numa urna", difficulty: 2, tools: [],
    statement: [
      "Uma urna de sorteio contém $90$ bolas numeradas de $1$ a $90$, sendo que a retirada de uma bola é equiprovável à retirada de cada uma das demais.",
      "a) Retira-se aleatoriamente uma das $90$ bolas desta urna. Calcule a probabilidade de o número desta bola ser um múltiplo de $5$ ou de $6$.",
      "b) Retira-se aleatoriamente uma das $90$ bolas desta urna e, sem repô-la, retira-se uma segunda bola. Calcule a probabilidade de o número da segunda bola retirada não ser um múltiplo de $6$.",
    ],
    answerTex: "\\text{a) } \\tfrac13;\\quad \\text{b) } \\tfrac56",
    hint: "a) Inclusão-exclusão. b) Sem saber a primeira bola, a segunda é tão aleatória quanto a primeira.",
    solution: [
      "a) Múltiplos de $5$: $18$; de $6$: $15$; de $30$: $3$. Total $18 + 15 - 3 = 30$, probabilidade $\\frac{30}{90} = \\frac13$.",
      "b) Há $75$ não múltiplos de $6$. Pela simetria, a segunda bola tem a mesma distribuição que a primeira: $\\frac{75}{90} = \\frac56$. Conferindo: $\\frac{15}{90} \\cdot \\frac{75}{89} + \\frac{75}{90} \\cdot \\frac{74}{89} = \\frac{75 \\cdot 89}{90 \\cdot 89} = \\frac56$.",
    ],
  },
  {
    ...d(27), theme: "algebra", topic: "Sistema 4×4 com parâmetros", difficulty: 3, tools: [],
    statement: [
      "Considere as matrizes $A \\in M_{4\\times4}(\\mathbb{R})$ e $X, B \\in M_{4\\times1}(\\mathbb{R})$: $A = \\begin{bmatrix} a & 1 & b & 1 \\\\ b & 1 & a & 0 \\\\ 0 & 2 & 0 & 0 \\\\ -a & 2 & b & 1 \\end{bmatrix}$; $X = \\begin{bmatrix} x \\\\ y \\\\ z \\\\ w \\end{bmatrix}$; e $B = \\begin{bmatrix} b_1 \\\\ b_2 \\\\ b_3 \\\\ b_4 \\end{bmatrix}$;",
      "a) Encontre todos os valores reais de $a$ e $b$ tais que a equação matricial $AX = B$ tenha solução única.",
      "b) Se $a^2 - b^2 = 0$, $a \\ne 0$ e $B = [1\\ 1\\ 2\\ 4]^t$, encontre $X$ tal que $AX = B$.",
    ],
    answerTex: "\\text{a) } a \\ne 0,\\ b \\text{ qualquer};\\quad \\text{b) } X = \\left[-\\tfrac1a\\ \\ 1\\ \\ \\tfrac1b\\ \\ 0\\right]^t",
    hint: "a) Laplace na 3ª linha. b) A 3ª equação dá $y$; a 1ª menos a 4ª dá $x$.",
    solution: [
      "a) Laplace na 3ª linha: $\\det A = -2\\det\\begin{bmatrix} a & b & 1 \\\\ b & a & 0 \\\\ -a & b & 1 \\end{bmatrix}$. Esse determinante, pela 3ª coluna, vale $(b^2 + a^2) + (a^2 - b^2) = 2a^2$. Logo $\\det A = -4a^2$, e a solução é única se, e só se, $a \\ne 0$ ($b$ qualquer).",
      "b) $2y = 2$: $y = 1$. Primeira menos quarta: $2ax - y = -3$, então $x = -\\frac1a$.",
      "Segunda: $-\\frac ba + 1 + az = 1$, logo $z = \\frac{b}{a^2} = \\frac1b$ (pois $a^2 = b^2$).",
      "Primeira: $ax + y + bz + w = -1 + 1 + 1 + w = 1$, logo $w = 0$.",
    ],
  },
  {
    ...d(28), theme: "trigonometria", topic: "Equação com tg(x/2)", difficulty: 3, tools: [],
    statement: [
      "Considere a equação $(3 - 2\\cos^2 x)\\left(1 + \\mathrm{tg}^2\\frac x2\\right) - 6\\,\\mathrm{tg}\\frac x2 = 0$.",
      "a) Determine todas as soluções $x$ no intervalo $[0, \\pi[$.",
      "b) Para as soluções encontradas em a), determine $\\mathrm{cotg}\\,x$.",
    ],
    answerTex: "\\text{a) } \\tfrac\\pi6,\\ \\tfrac\\pi2,\\ \\tfrac{5\\pi}{6};\\quad \\text{b) } \\sqrt3,\\ 0,\\ -\\sqrt3",
    hint: "$1 + \\mathrm{tg}^2\\frac x2 = \\sec^2\\frac x2$; multiplique tudo por $\\cos^2\\frac x2$.",
    solution: [
      "Multiplicando por $\\cos^2\\frac x2$ (não nulo em $[0, \\pi[$): $3 - 2\\cos^2 x - 6\\,\\mathrm{sen}\\frac x2\\cos\\frac x2 = 3 - 2\\cos^2 x - 3\\,\\mathrm{sen}\\,x = 0$.",
      "Com $\\cos^2 x = 1 - \\mathrm{sen}^2 x$: $2\\,\\mathrm{sen}^2 x - 3\\,\\mathrm{sen}\\,x + 1 = 0$, logo $\\mathrm{sen}\\,x = 1$ ou $\\mathrm{sen}\\,x = \\frac12$.",
      "Em $[0, \\pi[$: $x = \\frac\\pi6$, $\\frac\\pi2$, $\\frac{5\\pi}{6}$, com $\\mathrm{cotg}\\,x = \\sqrt3$, $0$, $-\\sqrt3$.",
    ],
  },
  {
    ...d(29), theme: "analitica", topic: "Circunferência inscrita num triângulo", difficulty: 2, tools: ["functions"],
    statement: ["Determine uma equação da circunferência inscrita no triângulo cujos vértices são $A = (1, 1)$, $B = (1, 7)$ e $C = (5, 4)$ no plano $xOy$."],
    answerTex: "\\left(x - \\tfrac52\\right)^2 + (y - 4)^2 = \\tfrac94",
    hint: "O triângulo é isósceles ($CA = CB = 5$): o centro está na reta $y = 4$. Use $r = \\frac{\\text{área}}{p}$.",
    solution: [
      "$AB = 6$ e $CA = CB = 5$; a altura relativa a $AB$ é $5 - 1 = 4$, e a área é $12$.",
      "Semiperímetro $p = 8$, então $r = \\frac{12}{8} = \\frac32$.",
      "O centro está na reta $y = 4$, a distância $r$ do lado $x = 1$: centro $\\left(\\frac52, 4\\right)$. Equação: $\\left(x - \\frac52\\right)^2 + (y - 4)^2 = \\frac94$.",
    ],
    solutionScene: fn(["y = (3x + 1)/4", "y = (31 - 3x)/4", "y = 4 + √(9/4 - (x - 5/2)²)", "y = 4 - √(9/4 - (x - 5/2)²)"], 3, 4, 50),
  },
  {
    ...d(30), theme: "espacial", topic: "Esferas ortogonais", difficulty: 4, tools: [],
    statement: [
      "As superfícies de duas esferas se interceptam ortogonalmente (isto é, em cada ponto da intersecção os respectivos planos tangentes são perpendiculares). Sabendo que os raios destas esferas medem $2$ cm e $\\frac32$ cm, respectivamente, calcule",
      "a) a distância entre os centros das duas esferas.",
      "b) a área da superfície do sólido obtido pela intersecção das duas esferas.",
    ],
    answerTex: "\\text{a) } \\tfrac52 \\text{ cm};\\quad \\text{b) } \\tfrac{17\\pi}{5} \\text{ cm}^2",
    hint: "Planos tangentes perpendiculares significam raios perpendiculares no ponto comum. A superfície do sólido é formada por duas calotas: área $2\\pi R h$.",
    solution: [
      "a) Num ponto $P$ da intersecção, os raios $O_1P = 2$ e $O_2P = \\frac32$ são perpendiculares: $O_1O_2 = \\sqrt{4 + \\frac94} = \\frac52$.",
      "b) O plano do círculo de intersecção corta $O_1O_2$ em $M$, pé da altura do triângulo retângulo: $O_1M = \\frac{2^2}{5/2} = \\frac85$ e $O_2M = \\frac{(3/2)^2}{5/2} = \\frac{9}{10}$.",
      "Calota da esfera de raio $2$ dentro da outra: altura $2 - \\frac85 = \\frac25$, área $2\\pi \\cdot 2 \\cdot \\frac25 = \\frac{8\\pi}{5}$.",
      "Calota da esfera de raio $\\frac32$: altura $\\frac32 - \\frac9{10} = \\frac35$, área $2\\pi \\cdot \\frac32 \\cdot \\frac35 = \\frac{9\\pi}{5}$. Total: $\\frac{17\\pi}{5}$ cm².",
    ],
  },
];
