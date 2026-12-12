/**
 * ITA 2014, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app; respostas conferidas com a resolução comentada
 * do Objetivo (gabarito oficial desse ano não disponível).
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2014-3", exam: "ITA", year: 2014, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2014/3dia/ita2014_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2014-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "funcoes", topic: "Irracionais e funções entre intervalos", difficulty: 2, tools: [],
    statement: [
      "Das afirmações:",
      "I. Se $x, y \\in \\mathbb{R} \\setminus \\mathbb{Q}$, com $y \\ne -x$, então $x + y \\in \\mathbb{R} \\setminus \\mathbb{Q}$;",
      "II. Se $x \\in \\mathbb{Q}$ e $y \\in \\mathbb{R} \\setminus \\mathbb{Q}$, então $xy \\in \\mathbb{R} \\setminus \\mathbb{Q}$;",
      "III. Sejam $a, b, c \\in \\mathbb{R}$, com $a < b < c$. Se $f : [a, c] \\to [a, b]$ é sobrejetora, então $f$ não é injetora,",
      "é (são) verdadeira(s)",
    ],
    options: ["apenas I e II.", "apenas I e III.", "apenas II e III.", "apenas III.", "nenhuma."],
    correct: 4,
    hint: "Procure contraexemplos: $\\sqrt2$ e $1 - \\sqrt2$; $x = 0$; uma função afim entre os intervalos.",
    solution: [
      "I: $\\sqrt2 + (1 - \\sqrt2) = 1$. Falsa.",
      "II: com $x = 0$, $xy = 0 \\in \\mathbb{Q}$. Falsa.",
      "III: $f(x) = a + \\frac{(b - a)(x - a)}{c - a}$ é sobrejetora e injetora. Falsa.",
    ],
  },
  {
    ...q(2), theme: "funcoes", topic: "Imagens de funções afins nos inteiros", difficulty: 3, tools: [],
    statement: [
      "Considere as funções $f, g : \\mathbb{Z} \\to \\mathbb{R}$, $f(x) = ax + m$, $g(x) = bx + n$, em que $a, b, m$ e $n$ são constantes reais. Se $A$ e $B$ são as imagens de $f$ e de $g$, respectivamente, então, das afirmações abaixo:",
      "I. Se $A = B$, então $a = b$ e $m = n$;",
      "II. Se $A = \\mathbb{Z}$, então $a = 1$;",
      "III. Se $a, b, m, n \\in \\mathbb{Z}$, com $a = b$ e $m = -n$, então $A = B$,",
      "é (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas I e II.", "nenhuma."],
    correct: 4,
    hint: "O domínio é $\\mathbb{Z}$: $x$ e $-x$ percorrem o mesmo conjunto.",
    solution: [
      "I: $f(x) = x$ e $g(x) = -x$ têm a mesma imagem $\\mathbb{Z}$, com $a \\ne b$. Falsa.",
      "II: $f(x) = -x$ tem imagem $\\mathbb{Z}$ e $a = -1$. Falsa.",
      "III: $f(x) = 3x + 1$ e $g(x) = 3x - 1$ dão restos $1$ e $2$ na divisão por 3: imagens diferentes. Falsa.",
    ],
  },
  {
    ...q(3), theme: "funcoes", topic: "Soma telescópica com logaritmos", difficulty: 3, tools: [],
    statement: ["A soma $\\displaystyle\\sum_{n=1}^{4} \\frac{\\log_{1/2} \\sqrt[n]{32}}{\\log_{1/2} 8^{n+2}}$ é igual a"],
    options: ["$\\frac89$.", "$\\frac{14}{15}$.", "$\\frac{15}{16}$.", "$\\frac{17}{18}$.", "$1$."],
    hint: "Tudo é potência de 2: o quociente dos logaritmos é o quociente dos expoentes.",
    correct: 3,
    solution: [
      "Cada termo é $\\frac{5/n}{3(n + 2)} = \\frac{5}{3n(n + 2)} = \\frac56\\left(\\frac1n - \\frac{1}{n + 2}\\right)$.",
      "Soma telescópica: $\\frac56\\left(1 + \\frac12 - \\frac15 - \\frac16\\right) = \\frac56 \\cdot \\frac{17}{15} = \\frac{17}{18}$.",
    ],
  },
  {
    ...q(4), theme: "algebra", topic: "Cubo da diferença com conjugados", difficulty: 2, tools: [],
    statement: ["Se $z \\in \\mathbb{C}$, então $z^6 - 3|z|^4(z^2 - \\bar z^2) - \\bar z^6$ é igual a"],
    options: ["$(z^2 - \\bar z^2)^3$.", "$z^6 - \\bar z^6$.", "$(z^3 - \\bar z^3)^2$.", "$(z - \\bar z)^6$.", "$(z - \\bar z)^2(z^4 - \\bar z^4)$."],
    correct: 0,
    hint: "Chame $u = z^2$ e $v = \\bar z^2$; então $|z|^4 = uv$.",
    solution: ["$u^3 - 3uv(u - v) - v^3 = u^3 - 3u^2v + 3uv^2 - v^3 = (u - v)^3 = (z^2 - \\bar z^2)^3$."],
  },
  {
    ...q(5), theme: "algebra", topic: "Identidades com módulo e conjugado", difficulty: 2, tools: [],
    statement: [
      "Sejam $z, w \\in \\mathbb{C}$. Das afirmações:",
      "I. $|z + w|^2 + |z - w|^2 = 2\\left(|z|^2 + |w|^2\\right)$;",
      "II. $(z + \\bar w)^2 - (z - \\bar w)^2 = 4z\\bar w$;",
      "III. $|z + w|^2 - |z - w|^2 = 4\\,\\mathrm{Re}(z\\bar w)$,",
      "é (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas I e II.", "apenas I e III.", "apenas II e III.", "todas."],
    correct: 4,
    hint: "Use $|u|^2 = u\\bar u$ e expanda.",
    solution: [
      "$|z \\pm w|^2 = |z|^2 + |w|^2 \\pm (z\\bar w + \\bar z w) = |z|^2 + |w|^2 \\pm 2\\,\\mathrm{Re}(z\\bar w)$: somando dá I, subtraindo dá III.",
      "II é o produto notável $(p + q)^2 - (p - q)^2 = 4pq$ com $p = z$ e $q = \\bar w$. Todas verdadeiras.",
    ],
  },
  {
    ...q(6), theme: "algebra", topic: "Raízes em PA de um polinômio de grau 5", difficulty: 3, tools: [],
    statement: [
      "Considere os polinômios em $x \\in \\mathbb{R}$ da forma $p(x) = x^5 + a_3x^3 + a_2x^2 + a_1x$. As raízes de $p(x) = 0$ constituem uma progressão aritmética de razão $\\frac12$ quando $(a_1, a_2, a_3)$ é igual a",
    ],
    options: [
      "$\\left(\\frac14, 0, \\frac54\\right)$.", "$\\left(\\frac14, 1, \\frac54\\right)$.", "$\\left(\\frac14, 0, -\\frac54\\right)$.",
      "$\\left(\\frac54, 0, \\frac14\\right)$.", "$\\left(\\frac14, -1, -\\frac14\\right)$.",
    ],
    correct: 2,
    hint: "$0$ é raiz e não há termo em $x^4$: a soma das raízes é zero.",
    solution: [
      "Soma zero e razão $\\frac12$: as raízes são $-1, -\\frac12, 0, \\frac12, 1$.",
      "$p(x) = x(x^2 - 1)\\left(x^2 - \\frac14\\right) = x^5 - \\frac54 x^3 + \\frac14 x$: $(a_1, a_2, a_3) = \\left(\\frac14, 0, -\\frac54\\right)$.",
    ],
  },
  {
    ...q(7), theme: "combinatoria", topic: "Soma de binomiais divididos", difficulty: 3, tools: [],
    statement: [
      "Para os inteiros positivos $k$ e $n$, com $k \\le n$, sabe-se que $\\frac{n + 1}{k + 1}\\binom{n}{k} = \\binom{n + 1}{k + 1}$.",
      "Então, o valor de $\\binom n0 + \\frac12\\binom n1 + \\frac13\\binom n2 + \\ldots + \\frac{1}{n + 1}\\binom nn$ é igual a",
    ],
    options: ["$2^n + 1$.", "$2^{n+1} + 1$.", "$\\frac{2^{n+1} + 1}{n}$.", "$\\frac{2^{n+1} - 1}{n + 1}$.", "$\\frac{2^n - 1}{n}$."],
    correct: 3,
    hint: "A identidade dá $\\frac{1}{k + 1}\\binom nk = \\frac{1}{n + 1}\\binom{n + 1}{k + 1}$.",
    solution: [
      "A soma vira $\\frac{1}{n + 1}\\sum_{k=0}^{n}\\binom{n + 1}{k + 1} = \\frac{1}{n + 1}\\left(2^{n+1} - 1\\right)$ (falta só o termo $\\binom{n+1}{0}$).",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Matriz antissimétrica e paridade da ordem", difficulty: 3, tools: [],
    statement: [
      "Considere as seguintes afirmações sobre as matrizes quadradas $A$ e $B$ de ordem $n$, com $A$ inversível e $B$ antissimétrica:",
      "I. Se o produto $AB$ for inversível, então $n$ é par;",
      "II. Se o produto $AB$ não for inversível, então $n$ é ímpar;",
      "III. Se $B$ for inversível, então $n$ é par.",
      "Destas afirmações, é (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas I e II.", "apenas I e III.", "apenas II e III.", "todas."],
    correct: 2,
    hint: "$\\det B = \\det B^t = \\det(-B) = (-1)^n \\det B$.",
    solution: [
      "Com $n$ ímpar, $\\det B = -\\det B$, então $\\det B = 0$. Logo $B$ inversível (ou $AB$ inversível) obriga $n$ par: I e III verdadeiras.",
      "II: a matriz nula é antissimétrica de qualquer ordem, e $A \\cdot 0$ não é inversível mesmo com $n$ par. Falsa.",
    ],
  },
  {
    ...q(9), theme: "algebra", topic: "Produto antissimétrico de matrizes retangulares", difficulty: 3, tools: [],
    statement: [
      "Sejam $A = \\begin{bmatrix} 1 & -1 & 1 \\\\ y & -x & 1 \\end{bmatrix}$ e $B = \\begin{bmatrix} x + 1 & x \\\\ y - 2 & y \\\\ z + 3 & z \\end{bmatrix}$ matrizes reais tais que o produto $AB$ é uma matriz antissimétrica. Das afirmações abaixo:",
      "I. $BA$ é antissimétrica;",
      "II. $BA$ não é inversível;",
      "III. O sistema $(BA)X = 0$, com $X^t = [x_1\\ x_2\\ x_3]$, admite infinitas soluções,",
      "é (são) verdadeira(s)",
    ],
    options: ["apenas I e II.", "apenas II e III.", "apenas I.", "apenas II.", "apenas III."],
    correct: 1,
    hint: "$BA$ é $3 \\times 3$ com posto no máximo 2. Para I, ache $x, y, z$.",
    solution: [
      "$AB = \\begin{bmatrix} x - y + z + 6 & x - y + z \\\\ 2x + y + z + 3 & z \\end{bmatrix}$. Antissimétrica: $z = 0$, $x - y + 6 = 0$ e $3x + 3 = 0$, ou seja, $x = -1$, $y = 5$.",
      "$BA$ tem posto $\\le 2$: não é inversível e $(BA)X = 0$ tem infinitas soluções (II e III).",
      "I: o primeiro elemento de $BA$ é $(x + 1) \\cdot 1 + x \\cdot y = -5 \\ne 0$. Falsa.",
    ],
  },
  {
    ...q(10), theme: "algebra", topic: "Determinantes de potências de matriz", difficulty: 2, tools: [],
    statement: [
      "Seja $M$ uma matriz quadrada de ordem 3, inversível, que satisfaz a igualdade $\\det(2M^2) - \\det(\\sqrt[3]{2}M^3) = \\frac29\\det(3M)$.",
      "Então, um valor possível para o determinante da inversa de $M$ é",
    ],
    options: ["$\\frac13$.", "$\\frac12$.", "$\\frac23$.", "$\\frac45$.", "$\\frac54$."],
    correct: 0,
    hint: "Em ordem 3, $\\det(kN) = k^3 \\det N$.",
    solution: [
      "Com $d = \\det M$: $8d^2 - 2d^3 = \\frac29 \\cdot 27d = 6d \\Rightarrow d^2 - 4d + 3 = 0$ (pois $d \\ne 0$).",
      "$d = 1$ ou $d = 3$, então $\\det M^{-1} = 1$ ou $\\frac13$.",
    ],
  },
  {
    ...q(11), theme: "algebra", topic: "Sistema com exponenciais na matriz", difficulty: 3, tools: [],
    statement: [
      "Considere a equação $A(t)X = B(t)$, $t \\in \\mathbb{R}$, em que $A(t) = \\begin{bmatrix} 2e^{-2t} & -e^{2t} & -1 \\\\ -1 & 1 & 1 \\\\ -3 & 1 & 2 \\end{bmatrix}$, $X = \\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix}$ e $B(t) = \\begin{bmatrix} e^t \\\\ -\\sqrt2 \\\\ 0 \\end{bmatrix}$. Sabendo que $\\det A(t) = 1$ e $t \\ne 0$, os valores de $x$, $y$ e $z$ são, respectivamente,",
    ],
    options: [
      "$2\\sqrt2,\\ 0,\\ -3\\sqrt2$.", "$-2\\sqrt2,\\ 0,\\ -3\\sqrt2$.", "$0,\\ 3\\sqrt2,\\ 2\\sqrt2$.", "$0,\\ 2\\sqrt3,\\ \\sqrt3$.", "$2\\sqrt3,\\ -\\sqrt3,\\ 0$.",
    ],
    correct: 1,
    hint: "Calcule $\\det A(t)$ em função de $u = e^{2t}$.",
    solution: [
      "$\\det A(t) = 2e^{-2t} + e^{2t} - 2 = 1 \\Rightarrow u^2 - 3u + 2 = 0$; como $t \\ne 0$, $u = 2$: $e^{2t} = 2$ e $e^t = \\sqrt2$.",
      "O sistema fica $x - 2y - z = \\sqrt2$, $-x + y + z = -\\sqrt2$, $-3x + y + 2z = 0$.",
      "Somando as duas primeiras, $y = 0$; daí $z = \\frac{3x}{2}$ e $x = -2\\sqrt2$, $z = -3\\sqrt2$.",
    ],
  },
  {
    ...q(12), theme: "algebra", topic: "Polinômio complexo com raiz 2i", difficulty: 3, tools: [],
    statement: [
      "Considere o polinômio complexo $p(z) = z^4 + az^3 + 5z^2 - iz - 6$, em que $a$ é uma constante complexa. Sabendo que $2i$ é uma das raízes de $p(z) = 0$, as outras três raízes são",
    ],
    options: ["$-3i, -1, 1$.", "$-i, i, 1$.", "$-i, i, -1$.", "$-2i, -1, 1$.", "$-2i, -i, i$."],
    correct: 0,
    hint: "Ache $a$ com $p(2i) = 0$ e depois teste $\\pm1$.",
    solution: [
      "$p(2i) = 16 - 8ai - 20 + 2 - 6 = -8 - 8ai = 0 \\Rightarrow a = i$.",
      "$p(1) = 1 + i + 5 - i - 6 = 0$ e $p(-1) = 1 - i + 5 + i - 6 = 0$.",
      "Soma das raízes $= -a = -i$: a quarta é $-i - 2i - 1 + 1 = -3i$.",
    ],
  },
  {
    ...q(13), theme: "trigonometria", topic: "Expressão trigonométrica em a e b", difficulty: 3, tools: [],
    statement: [
      "Sabendo que $\\mathrm{sen}\\,x = \\frac{2ab}{a^2 + b^2}$, $a \\ne 0$ e $b \\ne 0$, um possível valor para $\\mathrm{cossec}\\,2x - \\frac12\\mathrm{tg}\\,x$ é",
    ],
    options: ["$\\frac{a - b}{ab}$.", "$\\frac{a + b}{2ab}$.", "$\\frac{a^2 - b^2}{ab}$.", "$\\frac{a^2 + b^2}{4ab}$.", "$\\frac{a^2 - b^2}{4ab}$."],
    correct: 4,
    hint: "Um valor possível de $\\cos x$ é $\\frac{a^2 - b^2}{a^2 + b^2}$.",
    solution: [
      "Com $\\cos x = \\frac{a^2 - b^2}{a^2 + b^2}$: $\\mathrm{tg}\\,x = \\frac{2ab}{a^2 - b^2}$ e $\\mathrm{sen}\\,2x = \\frac{4ab(a^2 - b^2)}{(a^2 + b^2)^2}$.",
      "$\\mathrm{cossec}\\,2x - \\frac12\\mathrm{tg}\\,x = \\frac{(a^2 + b^2)^2 - 4a^2b^2}{4ab(a^2 - b^2)} = \\frac{(a^2 - b^2)^2}{4ab(a^2 - b^2)} = \\frac{a^2 - b^2}{4ab}$.",
    ],
  },
  {
    ...q(14), theme: "plana", topic: "Relações métricas no triângulo retângulo", difficulty: 2, tools: [],
    statement: [
      "Considere o triângulo $ABC$ retângulo em $A$. Sejam $\\overline{AE}$ e $\\overline{AD}$ a altura e a mediana relativa à hipotenusa $\\overline{BC}$, respectivamente. Se a medida de $\\overline{BE}$ é $(\\sqrt2 - 1)$ cm e a medida de $\\overline{AD}$ é $1$ cm, então $\\overline{AC}$ mede, em cm,",
    ],
    options: ["$4\\sqrt2 - 5$.", "$3 - \\sqrt2$.", "$\\sqrt{6 - 2\\sqrt2}$.", "$3(\\sqrt2 - 1)$.", "$3\\sqrt{4\\sqrt2 - 5}$."],
    correct: 2,
    hint: "A mediana relativa à hipotenusa é metade dela. Use $AB^2 = BE \\cdot BC$.",
    solution: [
      "$BC = 2$ e $AB^2 = (\\sqrt2 - 1) \\cdot 2 = 2\\sqrt2 - 2$.",
      "$AC^2 = 4 - (2\\sqrt2 - 2) = 6 - 2\\sqrt2$, então $AC = \\sqrt{6 - 2\\sqrt2}$.",
    ],
  },
  {
    ...q(15), theme: "analitica", topic: "Raio da circunferência circunscrita", difficulty: 2, tools: [],
    statement: [
      "Seja $ABC$ um triângulo de vértices $A = (1, 4)$, $B = (5, 1)$ e $C = (5, 5)$. O raio da circunferência circunscrita ao triângulo mede, em unidades de comprimento,",
    ],
    options: ["$\\frac{15}{8}$.", "$\\frac{5\\sqrt{17}}{4}$.", "$\\frac{3\\sqrt{17}}{5}$.", "$\\frac{5\\sqrt{17}}{8}$.", "$\\frac{17\\sqrt5}{8}$."],
    correct: 3,
    hint: "$R = \\frac{abc}{4S}$.",
    solution: [
      "$AB = 5$, $AC = \\sqrt{17}$, $BC = 4$ e área $S = \\frac{4 \\cdot 4}{2} = 8$ (base $BC$ vertical, altura $4$).",
      "$R = \\frac{5 \\cdot \\sqrt{17} \\cdot 4}{32} = \\frac{5\\sqrt{17}}{8}$.",
    ],
  },
  {
    ...q(16), theme: "plana", topic: "Medianas e baricentro no isósceles", difficulty: 2, tools: [],
    statement: [
      "Em um triângulo isósceles $ABC$, cuja área mede $48$ cm², a razão entre as medidas da altura $\\overline{AP}$ e da base $\\overline{BC}$ é igual a $\\frac23$. Das afirmações abaixo:",
      "I. As medianas relativas aos lados $\\overline{AB}$ e $\\overline{AC}$ medem $\\sqrt{97}$ cm;",
      "II. O baricentro dista $4$ cm do vértice $A$;",
      "III. Se $\\alpha$ é o ângulo formado pela base $\\overline{BC}$ com a mediana $\\overline{BM}$, relativa ao lado $\\overline{AC}$, então $\\cos\\alpha = \\frac{3}{\\sqrt{97}}$,",
      "é (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas I e III.", "apenas II e III."],
    correct: 0,
    hint: "$BC = 12$ e $AP = 8$. Use coordenadas: $B = (-6, 0)$, $C = (6, 0)$, $A = (0, 8)$.",
    solution: [
      "$M = (3, 4)$ e $BM = \\sqrt{81 + 16} = \\sqrt{97}$. I verdadeira.",
      "Baricentro $\\left(0, \\frac83\\right)$, a $\\frac{16}{3}$ de $A$. II falsa.",
      "$\\cos\\alpha = \\frac{9}{\\sqrt{97}}$. III falsa.",
    ],
  },
  {
    ...q(17), theme: "plana", topic: "Segmento entre pontos médios das diagonais", difficulty: 2, tools: [],
    statement: [
      "Considere o trapézio $ABCD$ de bases $\\overline{AB}$ e $\\overline{CD}$. Sejam $M$ e $N$ os pontos médios das diagonais $\\overline{AC}$ e $\\overline{BD}$, respectivamente. Então, se $\\overline{AB}$ tem comprimento $x$ e $\\overline{CD}$ tem comprimento $y < x$, o comprimento de $\\overline{MN}$ é igual a",
    ],
    options: ["$x - y$.", "$\\frac12(x - y)$.", "$\\frac13(x - y)$.", "$\\frac13(x + y)$.", "$\\frac14(x + y)$."],
    correct: 1,
    hint: "$M$ e $N$ estão na base média, que mede $\\frac{x + y}{2}$.",
    solution: [
      "Na base média, o trecho que vai do lado $AD$ até $N$ é base média do triângulo $ABD$: mede $\\frac x2$. O trecho do lado $AD$ até $M$ é base média do triângulo $ACD$: mede $\\frac y2$.",
      "$MN = \\frac x2 - \\frac y2 = \\frac12(x - y)$.",
    ],
  },
  {
    ...q(18), theme: "espacial", topic: "Áreas em PA na base da pirâmide", difficulty: 3, tools: [],
    statement: [
      "Uma pirâmide de altura $h = 1$ cm e volume $V = 50$ cm³ tem como base um polígono convexo de $n$ lados. A partir de um dos vértices do polígono traçam-se $n - 3$ diagonais que o decompõem em $n - 2$ triângulos cujas áreas $S_i$, $i = 1, 2, \\ldots, n - 2$, constituem uma progressão aritmética na qual $S_3 = \\frac32$ cm² e $S_6 = 3$ cm². Então $n$ é igual a",
    ],
    options: ["$22$.", "$24$.", "$26$.", "$28$.", "$32$."],
    correct: 2,
    hint: "Área da base $= 150$. A PA tem razão $\\frac12$ e $S_1 = \\frac12$.",
    solution: [
      "$\\frac13 S \\cdot 1 = 50 \\Rightarrow S = 150$. De $S_3$ e $S_6$: razão $\\frac12$ e $S_1 = \\frac12$, ou seja, $S_i = \\frac i2$.",
      "Com $m = n - 2$ triângulos: $\\frac{m(m + 1)}{4} = 150 \\Rightarrow m = 24$, logo $n = 26$.",
    ],
  },
  {
    ...q(19), theme: "analitica", topic: "Círculo tangente a duas retas perpendiculares", difficulty: 3, tools: ["functions"],
    statement: [
      "A equação do círculo localizado no 1º quadrante que tem área igual a $4\\pi$ (unidades de área) e é tangente, simultaneamente, às retas $r: 2x - 2y + 5 = 0$ e $s: x + y - 4 = 0$ é",
    ],
    options: [
      "$(x - \\frac34)^2 + (y - \\frac{10}{4})^2 = 4$.", "$(x - \\frac34)^2 + (y - (2\\sqrt2 + \\frac34))^2 = 4$.", "$(x - (2\\sqrt2 + \\frac34))^2 + (y - \\frac{10}{4})^2 = 4$.",
      "$(x - (2\\sqrt2 + \\frac34))^2 + (y - \\frac{13}{4})^2 = 4$.", "$(x - (2\\sqrt2 + \\frac34))^2 + (y - \\frac{11}{4})^2 = 4$.",
    ],
    correct: 3,
    hint: "Raio $2$. O centro $(h, k)$ está a distância $2$ de cada reta.",
    solution: [
      "$\\frac{|h - k + \\frac52|}{\\sqrt2} = 2$ e $\\frac{|h + k - 4|}{\\sqrt2} = 2$: $h - k + \\frac52 = \\pm 2\\sqrt2$ e $h + k - 4 = \\pm 2\\sqrt2$.",
      "Para o círculo inteiro ficar no 1º quadrante é preciso $h > 2$ e $k > 2$: só serve $h = 2\\sqrt2 + \\frac34$, $k = \\frac{13}{4}$.",
    ],
    solutionScene: fn(["y = x + 5/2", "y = 4 - x", "y = 13/4 + √(4 - (x - 2√(2) - 3/4)²)", "y = 13/4 - √(4 - (x - 2√(2) - 3/4)²)"], 2.5, 3, 55),
  },
  {
    ...q(20), theme: "espacial", topic: "Sólido de revolução de um triângulo (Pappus)", difficulty: 4, tools: [],
    statement: [
      "Considere o sólido de revolução obtido pela rotação de um triângulo isósceles $ABC$ em torno de uma reta paralela à base $\\overline{BC}$ que dista $0{,}25$ cm do vértice $A$ e $0{,}75$ cm da base $\\overline{BC}$. Se o lado $\\overline{AB}$ mede $\\frac{\\sqrt{\\pi^2 + 1}}{2\\pi}$ cm, o volume desse sólido, em cm³, é igual a",
    ],
    options: ["$\\frac{9}{16}$.", "$\\frac{13}{96}$.", "$\\frac{7}{24}$.", "$\\frac{9}{24}$.", "$\\frac{11}{96}$."],
    correct: 2,
    hint: "O eixo fica do lado de $A$, fora do triângulo: a altura é $0{,}5$. Use o teorema de Pappus.",
    solution: [
      "Altura $0{,}5$ e meia base $\\sqrt{\\frac{\\pi^2 + 1}{4\\pi^2} - \\frac14} = \\frac{1}{2\\pi}$: área $\\frac{1}{\\pi} \\cdot \\frac12 \\cdot \\frac12 = \\frac{1}{4\\pi}$.",
      "O baricentro fica a $0{,}25 + \\frac23 \\cdot 0{,}5 = \\frac{7}{12}$ do eixo.",
      "$V = 2\\pi \\cdot \\frac{7}{12} \\cdot \\frac{1}{4\\pi} = \\frac{7}{24}$.",
    ],
  },
  {
    ...d(21), theme: "funcoes", topic: "Inequação com funções compostas", difficulty: 2, tools: [],
    statement: [
      "Considere as funções $f : \\mathbb{R} \\to \\mathbb{R}$, $f(x) = e^{\\alpha x}$, em que $\\alpha$ é uma constante real positiva, e $g : [0, \\infty[ \\to \\mathbb{R}$, $g(x) = \\sqrt x$. Determine o conjunto-solução da inequação $(g \\circ f)(x) > (f \\circ g)(x)$.",
    ],
    answerTex: "S = ]4, +\\infty[",
    hint: "$f \\circ g$ só existe para $x \\ge 0$. A exponencial de base $e$ com $\\alpha > 0$ é crescente.",
    solution: [
      "$(g \\circ f)(x) = e^{\\alpha x/2}$ e $(f \\circ g)(x) = e^{\\alpha\\sqrt x}$, com $x \\ge 0$.",
      "$\\frac x2 > \\sqrt x \\Leftrightarrow \\sqrt x(\\sqrt x - 2) > 0 \\Leftrightarrow x > 4$.",
    ],
  },
  {
    ...d(22), theme: "funcoes", topic: "Equação logarítmica cúbica", difficulty: 3, tools: [],
    statement: [
      "Determine as soluções reais da equação em $x$, $\\left(\\log_4 x\\right)^3 - \\log_4(x^4) - 3\\,\\dfrac{\\log_{10} 16x}{\\log_{100} 16} = 0$.",
    ],
    answerTex: "x = \\tfrac{1}{16},\\ \\tfrac14,\\ 64",
    hint: "$\\frac{\\log_{10} 16x}{\\log_{100} 16} = 2\\log_{16}(16x)$. Escreva tudo com $t = \\log_4 x$.",
    solution: [
      "$2\\log_{16}(16x) = 2\\left(1 + \\frac t2\\right) = 2 + t$, com $t = \\log_4 x$.",
      "$t^3 - 4t - 3(2 + t) = 0 \\Rightarrow t^3 - 7t - 6 = (t + 1)(t + 2)(t - 3) = 0$.",
      "$x = 4^{-1}, 4^{-2}, 4^3$: $\\frac14$, $\\frac{1}{16}$ e $64$.",
    ],
  },
  {
    ...d(23), theme: "algebra", topic: "Máximo da distância a um ponto na circunferência", difficulty: 2, tools: [],
    statement: [
      "a) Determine o valor máximo de $|z + i|$, sabendo que $|z - 2| = 1$, $z \\in \\mathbb{C}$.",
      "b) Se $z_o \\in \\mathbb{C}$ satisfaz (a), determine $z_o$.",
    ],
    answerTex: "\\text{a) } \\sqrt5 + 1;\\quad \\text{b) } z_o = 2 + \\tfrac{2}{\\sqrt5} + \\tfrac{1}{\\sqrt5}\\,i",
    hint: "$z$ percorre a circunferência de centro $2$ e raio $1$; $|z + i|$ é a distância até $-i$.",
    solution: [
      "A distância do centro $2$ até $-i$ é $\\sqrt5$; o ponto mais longe está do outro lado: máximo $\\sqrt5 + 1$.",
      "$z_o = 2 + \\frac{2 + i}{\\sqrt5} = \\left(2 + \\frac{2\\sqrt5}{5}\\right) + \\frac{\\sqrt5}{5}i$.",
    ],
  },
  {
    ...d(24), theme: "probabilidade", topic: "Somas 9 e 10 com três dados", difficulty: 2, tools: [],
    statement: [
      "Seja $\\Omega$ o espaço amostral que representa todos os resultados possíveis do lançamento simultâneo de três dados. Se $A \\subset \\Omega$ é o evento para o qual a soma dos resultados dos três dados é igual a $9$ e $B \\subset \\Omega$ o evento cuja soma dos resultados é igual a $10$, calcule:",
      "a) $n(\\Omega)$;",
      "b) $n(A)$ e $n(B)$;",
      "c) $P(A)$ e $P(B)$.",
    ],
    answerTex: "\\text{a) } 216;\\quad \\text{b) } 25 \\text{ e } 27;\\quad \\text{c) } \\tfrac{25}{216} \\text{ e } \\tfrac{27}{216} = \\tfrac18",
    hint: "Liste as somas como conjuntos de três valores e conte as permutações de cada um.",
    solution: [
      "a) $6^3 = 216$.",
      "b) Soma 9: $\\{1,2,6\\}, \\{1,3,5\\}, \\{2,3,4\\}$ (6 cada), $\\{1,4,4\\}, \\{2,2,5\\}$ (3 cada), $\\{3,3,3\\}$ (1): $25$. Soma 10: $\\{1,3,6\\}, \\{1,4,5\\}, \\{2,3,5\\}$ (6 cada), $\\{2,2,6\\}, \\{2,4,4\\}, \\{3,3,4\\}$ (3 cada): $27$.",
      "c) $P(A) = \\frac{25}{216}$ e $P(B) = \\frac{27}{216} = \\frac18$.",
    ],
  },
  {
    ...d(25), theme: "combinatoria", topic: "Paralelepípedos com arestas inteiras", difficulty: 3, tools: [],
    statement: [
      "Determine quantos paralelepípedos retângulos diferentes podem ser construídos de tal maneira que a medida de cada uma de suas arestas seja um número inteiro positivo que não exceda $10$.",
    ],
    answerTex: "220",
    hint: "Um paralelepípedo é dado pelas três medidas, sem importar a ordem e podendo repetir: combinações com repetição.",
    solution: [
      "Escolher 3 valores de $\\{1, \\ldots, 10\\}$ com repetição e sem ordem: $\\binom{10 + 3 - 1}{3} = \\binom{12}{3} = 220$.",
    ],
  },
  {
    ...d(26), theme: "algebra", topic: "Sistema homogêneo com seno", difficulty: 3, tools: [],
    statement: [
      "Considere o sistema linear nas incógnitas $x$, $y$ e $z$: $\\begin{cases} x + y + 2z = 0 \\\\ -x + (\\mathrm{sen}\\,\\theta)y + 4z = 0 \\\\ 2x + (1 - \\cos 2\\theta)y + 16z = 0 \\end{cases}$, $\\theta \\in [0, 2\\pi]$.",
      "a) Determine $\\theta$ tal que o sistema tenha infinitas soluções.",
      "b) Para $\\theta$ encontrado em (a), determine o conjunto-solução do sistema.",
    ],
    answerTex: "\\text{a) } \\theta = \\tfrac{3\\pi}{2};\\quad \\text{b) } \\{(t, -t, 0) : t \\in \\mathbb{R}\\}",
    hint: "$1 - \\cos 2\\theta = 2\\,\\mathrm{sen}^2\\theta$. Iguale o determinante a zero.",
    solution: [
      "Com $s = \\mathrm{sen}\\,\\theta$: $\\det = -12s^2 + 12s + 24 = -12(s - 2)(s + 1)$. Zera só com $s = -1$: $\\theta = \\frac{3\\pi}{2}$.",
      "Aí: $x + y + 2z = 0$ e $-x - y + 4z = 0$ dão $z = 0$ e $y = -x$. Conjunto-solução: $\\{(t, -t, 0)\\}$.",
    ],
  },
  {
    ...d(27), theme: "trigonometria", topic: "Duas inequações trigonométricas simultâneas", difficulty: 4, tools: [],
    statement: [
      "Determine o conjunto de todos os valores de $x \\in [0, 2\\pi]$ que satisfazem, simultaneamente, a $\\dfrac{2\\,\\mathrm{sen}^2 x + \\mathrm{sen}\\,x - 1}{\\cos x - 1} < 0$ e $\\mathrm{tg}\\,x + \\sqrt3 < (1 + \\sqrt3\\cot x)\\cot x$.",
    ],
    answerTex: "\\left]\\tfrac\\pi6, \\tfrac\\pi4\\right[ \\cup \\left]\\tfrac\\pi2, \\tfrac{2\\pi}{3}\\right[ \\cup \\left]\\tfrac{3\\pi}{4}, \\tfrac{5\\pi}{6}\\right[",
    hint: "Na primeira, $\\cos x - 1 < 0$. Na segunda, com $t = \\mathrm{tg}\\,x$, multiplique por $t^2 > 0$ e fatore.",
    solution: [
      "1ª: o denominador é negativo, então $(2\\,\\mathrm{sen}\\,x - 1)(\\mathrm{sen}\\,x + 1) > 0 \\Leftrightarrow \\mathrm{sen}\\,x > \\frac12$: $x \\in \\left]\\frac\\pi6, \\frac{5\\pi}{6}\\right[$.",
      "2ª: $t^3 + \\sqrt3 t^2 < t + \\sqrt3 \\Leftrightarrow (t + \\sqrt3)(t - 1)(t + 1) < 0 \\Leftrightarrow t < -\\sqrt3$ ou $-1 < t < 1$.",
      "Cruzando: $\\left]\\frac\\pi6, \\frac\\pi4\\right[$ ($t$ entre $\\frac{1}{\\sqrt3}$ e $1$), $\\left]\\frac\\pi2, \\frac{2\\pi}{3}\\right[$ ($t < -\\sqrt3$) e $\\left]\\frac{3\\pi}{4}, \\frac{5\\pi}{6}\\right[$ ($-1 < t < -\\frac{1}{\\sqrt3}$).",
    ],
  },
  {
    ...d(28), theme: "espacial", topic: "Esfera apoiada sobre seis esferas", difficulty: 3, tools: [],
    statement: [
      "Seis esferas de mesmo raio $R$ são colocadas sobre uma superfície horizontal de tal forma que seus centros definam os vértices de um hexágono regular de aresta $2R$. Sobre estas esferas é colocada uma sétima esfera de raio $2R$ que tangencia todas as demais. Determine a distância do centro da sétima esfera à superfície horizontal.",
    ],
    answerTex: "R(1 + \\sqrt5)",
    hint: "O centro da grande fica acima do centro do hexágono, a $3R$ de cada centro pequeno.",
    solution: [
      "O hexágono de lado $2R$ tem raio $2R$: na horizontal, o centro da grande está a $2R$ de cada centro pequeno.",
      "Desnível: $\\sqrt{(3R)^2 - (2R)^2} = \\sqrt5 R$. Como os centros pequenos estão à altura $R$, a distância é $R + \\sqrt5 R$.",
    ],
  },
  {
    ...d(29), theme: "espacial", topic: "Circunferências tangentes com raios em PG", difficulty: 3, tools: [],
    statement: [
      "Três circunferências $C_1$, $C_2$ e $C_3$ são tangentes entre si, duas a duas, externamente. Os raios $r_1$, $r_2$ e $r_3$ destas circunferências constituem, nesta ordem, uma progressão geométrica de razão $\\frac13$. A soma dos comprimentos de $C_1$, $C_2$ e $C_3$ é igual a $26\\pi$ cm. Determine:",
      "a) a área do triângulo cujos vértices são os centros de $C_1$, $C_2$ e $C_3$.",
      "b) o volume do sólido de revolução obtido pela rotação do triângulo em torno da reta que contém o maior lado.",
    ],
    answerTex: "\\text{a) } 3\\sqrt{39} \\text{ cm}^2;\\quad \\text{b) } 39\\pi \\text{ cm}^3",
    hint: "Os lados do triângulo são somas de raios. Para b), são dois cones com a mesma base.",
    solution: [
      "$2\\pi r_1\\left(1 + \\frac13 + \\frac19\\right) = 26\\pi \\Rightarrow r_1 = 9$: raios $9, 3, 1$ e lados $12, 10, 4$.",
      "a) Heron com $p = 13$: $\\sqrt{13 \\cdot 1 \\cdot 3 \\cdot 9} = 3\\sqrt{39}$.",
      "b) Altura relativa ao lado $12$: $h = \\frac{2 \\cdot 3\\sqrt{39}}{12} = \\frac{\\sqrt{39}}{2}$. Dois cones de raio $h$ com alturas somando $12$: $V = \\frac13\\pi h^2 \\cdot 12 = 39\\pi$.",
    ],
  },
  {
    ...d(30), theme: "espacial", topic: "Cilindro cortado por um plano vertical", difficulty: 3, tools: [],
    statement: [
      "Um cilindro reto de altura $h = 1$ cm tem sua base no plano $xy$ definida por $x^2 + y^2 - 2x - 4y + 4 \\le 0$.",
      "Um plano, contendo a reta $y - x = 0$ e paralelo ao eixo do cilindro, o secciona em dois sólidos. Calcule a área total da superfície do menor sólido.",
    ],
    answerTex: "\\pi + \\sqrt2 - 1 \\text{ cm}^2",
    hint: "A base é o círculo de centro $(1, 2)$ e raio $1$. A reta $y = x$ corta uma corda: ache o ângulo central.",
    solution: [
      "Distância do centro à reta: $\\frac{1}{\\sqrt2}$; corda $\\sqrt2$ e ângulo central $\\frac\\pi2$.",
      "Segmento circular menor: $\\frac12\\left(\\frac\\pi2 - 1\\right) = \\frac\\pi4 - \\frac12$.",
      "Área total: duas bases $2\\left(\\frac\\pi4 - \\frac12\\right)$, parte curva $\\frac\\pi2 \\cdot 1$ e retângulo do corte $\\sqrt2 \\cdot 1$: $\\pi + \\sqrt2 - 1$.",
    ],
  },
];
