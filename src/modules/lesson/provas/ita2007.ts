/**
 * ITA 2007, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app; respostas conferidas com a resolução comentada
 * do Objetivo.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2007-3", exam: "ITA", year: 2007, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2007/3dia/ita2007_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2007-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Cardinais de uniões", difficulty: 2, tools: [],
    statement: [
      "Se $A$, $B$, $C$ forem conjuntos tais que $n(A \\cup B) = 23$, $n(B - A) = 12$, $n(C - A) = 10$, $n(B \\cap C) = 6$ e $n(A \\cap B \\cap C) = 4$, então $n(A)$, $n(A \\cup C)$, $n(A \\cup B \\cup C)$, nesta ordem,",
    ],
    options: [
      "formam uma progressão aritmética de razão $6$.",
      "formam uma progressão aritmética de razão $2$.",
      "formam uma progressão aritmética de razão $8$, cujo primeiro termo é $11$.",
      "formam uma progressão aritmética de razão $10$, cujo último termo é $31$.",
      "não formam uma progressão aritmética.",
    ],
    correct: 3,
    hint: "$n(A \\cup B) = n(A) + n(B - A)$, e o mesmo vale trocando $B$ por $C$.",
    solution: [
      "$n(A) = 23 - 12 = 11$ e $n(A \\cup C) = 11 + 10 = 21$.",
      "$n(A \\cup B \\cup C) = n(A \\cup B) + n(C - (A \\cup B))$. Dos $10$ elementos de $C - A$, estão em $B$ os de $(B \\cap C) - A$: $6 - 4 = 2$. Sobram $8$, total $31$.",
      "$11, 21, 31$: PA de razão $10$ e último termo $31$.",
    ],
  },
  {
    ...q(2), theme: "combinatoria", topic: "Subconjuntos disjuntos de B", difficulty: 2, tools: [],
    statement: [
      "Seja $A$ um conjunto com $14$ elementos e $B$ um subconjunto de $A$ com $6$ elementos. O número de subconjuntos de $A$ com um número de elementos menor ou igual a $6$ e disjuntos de $B$ é",
    ],
    options: ["$2^8 - 9$.", "$2^8 - 1$.", "$2^8 - 2^6$.", "$2^{14} - 2^8$.", "$2^8$."],
    correct: 0,
    hint: "São os subconjuntos de $A - B$, que tem $8$ elementos.",
    solution: ["Dos $2^8$ subconjuntos de $A - B$, tire os de $7$ e de $8$ elementos: $2^8 - 8 - 1 = 2^8 - 9$."],
  },
  {
    ...q(3), theme: "algebra", topic: "Equação com (1 − ix)/(1 + ix)", difficulty: 3, tools: [],
    statement: [
      "Considere a equação: $16\\left(\\frac{1 - ix}{1 + ix}\\right)^3 = \\left(\\frac{1 + i}{1 - i} - \\frac{1 - i}{1 + i}\\right)^4$.",
      "Sendo $x$ um número real, a soma dos quadrados das soluções dessa equação é",
    ],
    options: ["$3$.", "$6$.", "$9$.", "$12$.", "$15$."],
    correct: 1,
    hint: "$\\frac{1 + i}{1 - i} = i$. Para $x = \\mathrm{tg}\\,\\theta$, $\\frac{1 - ix}{1 + ix} = \\cos 2\\theta - i\\,\\mathrm{sen}\\,2\\theta$.",
    solution: [
      "O lado direito é $(i - (-i))^4 = (2i)^4 = 16$, então $\\left(\\frac{1 - ix}{1 + ix}\\right)^3 = 1$.",
      "Com $x = \\mathrm{tg}\\,\\theta$, $\\theta \\in \\left]-\\frac\\pi2, \\frac\\pi2\\right[$: $\\frac{1 - ix}{1 + ix} = e^{-2i\\theta}$, e $e^{-6i\\theta} = 1$ dá $\\theta \\in \\left\\{0, \\pm\\frac\\pi3\\right\\}$.",
      "$x \\in \\{0, \\sqrt3, -\\sqrt3\\}$: soma dos quadrados $0 + 3 + 3 = 6$.",
    ],
  },
  {
    ...q(4), theme: "algebra", topic: "Módulo de 1/(1 + i cotg x)", difficulty: 1, tools: [],
    statement: ["Assinale a opção que indica o módulo do número complexo $\\frac{1}{1 + i\\,\\mathrm{cotg}\\,x}$, $x \\ne k\\pi$, $k \\in \\mathbb{Z}$."],
    options: ["$|\\cos x|$", "$(1 + \\mathrm{sen}\\,x)/2$", "$\\cos^2 x$", "$|\\mathrm{cossec}\\,x|$", "$|\\mathrm{sen}\\,x|$"],
    correct: 4,
    hint: "$1 + \\mathrm{cotg}^2 x = \\mathrm{cossec}^2 x$.",
    solution: ["$|1 + i\\,\\mathrm{cotg}\\,x| = \\sqrt{1 + \\mathrm{cotg}^2 x} = |\\mathrm{cossec}\\,x|$, então o módulo pedido é $|\\mathrm{sen}\\,x|$."],
  },
  {
    ...q(5), theme: "plana", topic: "Retângulo, triângulo e círculo em PG", difficulty: 4, tools: [],
    statement: [
      "Considere: um retângulo cujos lados medem $B$ e $H$, um triângulo isósceles em que a base e a altura medem, respectivamente, $B$ e $H$, e o círculo inscrito neste triângulo. Se as áreas do retângulo, do triângulo e do círculo, nesta ordem, formam uma progressão geométrica, então $B/H$ é uma raiz do polinômio",
    ],
    options: [
      "$\\pi^3x^3 + \\pi^2x^2 + \\pi x - 2 = 0$.",
      "$\\pi^2x^3 + \\pi^3x^2 + x + 1 = 0$.",
      "$\\pi^3x^3 - \\pi^2x^2 + \\pi x + 2 = 0$.",
      "$\\pi x^3 - \\pi^2x^2 + 2\\pi x - 1 = 0$.",
      "$x^3 - 2\\pi^2x^2 + \\pi x - 1 = 0$.",
    ],
    correct: 3,
    hint: "A PG dá $\\pi r^2 = \\frac{BH}{4}$. O raio inscrito é área sobre semiperímetro.",
    solution: [
      "$\\left(\\frac{BH}{2}\\right)^2 = BH \\cdot \\pi r^2$ dá $\\pi r^2 = \\frac{BH}{4}$.",
      "Lados iguais: $\\sqrt{H^2 + \\frac{B^2}{4}}$; então $r = \\frac{BH}{B + \\sqrt{4H^2 + B^2}}$.",
      "Com $x = \\frac BH$: $4\\pi x = \\left(x + \\sqrt{4 + x^2}\\right)^2 = 2x^2 + 4 + 2x\\sqrt{4 + x^2}$, ou seja, $x\\sqrt{4 + x^2} = 2\\pi x - x^2 - 2$.",
      "Elevando ao quadrado: $x^4 + 4x^2 = x^4 - 4\\pi x^3 + (4\\pi^2 + 4)x^2 - 8\\pi x + 4$, que simplifica para $\\pi x^3 - \\pi^2x^2 + 2\\pi x - 1 = 0$.",
    ],
  },
  {
    ...q(6), theme: "plana", topic: "Lados em PG num triângulo obtusângulo", difficulty: 3, tools: [],
    statement: ["Se as medidas dos lados de um triângulo obtusângulo estão em progressão geométrica de razão $r$, então $r$ pertence ao intervalo"],
    options: [
      "$\\left(0, (1 + \\sqrt2)/2\\right)$.",
      "$\\left((1 + \\sqrt2)/2, \\sqrt{(1 + \\sqrt5)/2}\\right)$.",
      "$\\left(\\sqrt{(1 + \\sqrt5)/2}, (1 + \\sqrt5)/2\\right)$.",
      "$\\left((1 + \\sqrt5)/2, \\sqrt{2 + \\sqrt2}/2\\right)$.",
      "$\\left(\\sqrt{2 + \\sqrt2}/2, (2 + \\sqrt3)/2\\right)$.",
    ],
    correct: 2,
    hint: "Com lados $a$, $ar$, $ar^2$ ($r > 1$), o maior é $ar^2$: obtuso e desigualdade triangular.",
    solution: [
      "Obtuso: $r^4 > 1 + r^2$, isto é, $r^2 > \\frac{1 + \\sqrt5}{2}$.",
      "Desigualdade triangular: $1 + r > r^2$, isto é, $r < \\frac{1 + \\sqrt5}{2}$.",
      "Logo $\\sqrt{\\frac{1 + \\sqrt5}{2}} < r < \\frac{1 + \\sqrt5}{2}$.",
    ],
  },
  {
    ...q(7), theme: "funcoes", topic: "Logaritmos primos", difficulty: 2, tools: [],
    statement: [
      "Sejam $x$, $y$ e $z$ números reais positivos tais que seus logaritmos numa dada base $k$ são números primos satisfazendo $\\log_k(xy) = 49$, $\\log_k(x/z) = 44$. Então, $\\log_k(xyz)$ é igual a",
    ],
    options: ["$52$.", "$61$.", "$67$.", "$80$.", "$97$."],
    correct: 0,
    hint: "Uma soma de dois primos que dá ímpar tem um dos primos igual a $2$.",
    solution: [
      "$\\log x + \\log y = 49$: um deles é $2$. Se $\\log x = 2$, $\\log z = -42$, que não é primo. Logo $\\log y = 2$ e $\\log x = 47$.",
      "$\\log z = 47 - 44 = 3$ (primo). Então $\\log_k(xyz) = 47 + 2 + 3 = 52$.",
    ],
  },
  {
    ...q(8), theme: "funcoes", topic: "Racionais e raiz de 5", difficulty: 3, tools: [],
    statement: [
      "Sejam $x$ e $y$ dois números reais tais que $e^x$, $e^y$ e o quociente $\\frac{e^x - 2\\sqrt5}{4 - e^y\\sqrt5}$ são todos racionais. A soma $x + y$ é igual a",
    ],
    options: ["$0$.", "$1$.", "$2\\log_5 3$.", "$\\log_5 2$.", "$3\\log_e 2$."],
    correct: 4,
    hint: "Se $p + q\\sqrt5 = p' + q'\\sqrt5$ com racionais, então $p = p'$ e $q = q'$.",
    solution: [
      "Seja $t$ o quociente racional: $e^x - 2\\sqrt5 = 4t - te^y\\sqrt5$.",
      "Comparando: $e^x = 4t$ e $2 = te^y$. Então $e^x e^y = 4t \\cdot \\frac2t = 8$.",
      "$x + y = \\ln 8 = 3\\ln 2$.",
    ],
  },
  {
    ...q(9), theme: "algebra", topic: "Soma dos quadrados dos módulos das raízes", difficulty: 3, tools: [],
    statement: [
      "Seja $Q(z)$ um polinômio do quinto grau, definido sobre o conjunto dos números complexos, cujo coeficiente de $z^5$ é igual a $1$. Sendo $z^3 + z^2 + z + 1$ um fator de $Q(z)$, $Q(0) = 2$ e $Q(1) = 8$, então, podemos afirmar que a soma dos quadrados dos módulos das raízes de $Q(z)$ é igual a",
    ],
    options: ["$9$.", "$7$.", "$5$.", "$3$.", "$1$."],
    correct: 1,
    hint: "$Q(z) = (z^3 + z^2 + z + 1)(z^2 + az + b)$.",
    solution: [
      "$Q(0) = b = 2$ e $Q(1) = 4(3 + a) = 8$, logo $a = -1$.",
      "$z^3 + z^2 + z + 1 = (z + 1)(z^2 + 1)$: raízes $-1$, $\\pm i$, de módulo $1$.",
      "$z^2 - z + 2$ tem raízes conjugadas com produto $2$, então cada uma tem $|z|^2 = 2$.",
      "Soma: $1 + 1 + 1 + 2 + 2 = 7$.",
    ],
  },
  {
    ...q(10), theme: "algebra", topic: "Diferença de dois cubos", difficulty: 2, tools: [],
    statement: [
      "Sendo $c$ um número real a ser determinado, decomponha o polinômio $9x^2 - 63x + c$, numa diferença de dois cubos $(x + a)^3 - (x + b)^3$.",
      "Neste caso, $|a + |b| - c|$ é igual a",
    ],
    options: ["$104$.", "$114$.", "$124$.", "$134$.", "$144$."],
    correct: 1,
    hint: "Expanda: $(x + a)^3 - (x + b)^3 = 3(a - b)x^2 + 3(a^2 - b^2)x + a^3 - b^3$.",
    solution: [
      "$3(a - b) = 9$ e $3(a^2 - b^2) = -63$: $a - b = 3$ e $a + b = -7$, então $a = -2$, $b = -5$.",
      "$c = a^3 - b^3 = -8 + 125 = 117$. $|a + |b| - c| = |-2 + 5 - 117| = 114$.",
    ],
  },
  {
    ...q(11), theme: "funcoes", topic: "Módulos encaixados", difficulty: 2, tools: ["functions"],
    statement: ["Sobre a equação na variável real $x$, $\\big|\\,\\big|\\,|x - 1| - 3\\,\\big| - 2\\,\\big| = 0$, podemos afirmar que"],
    options: [
      "ela não admite solução real.",
      "a soma de todas as suas soluções é $6$.",
      "ela admite apenas soluções positivas.",
      "a soma de todas as soluções é $4$.",
      "ela admite apenas duas soluções reais.",
    ],
    correct: 3,
    hint: "Desfaça um módulo por vez, de fora para dentro.",
    solution: [
      "$\\big||x - 1| - 3\\big| = 2$ dá $|x - 1| = 5$ ou $|x - 1| = 1$.",
      "$x \\in \\{6, -4, 2, 0\\}$: quatro soluções, soma $4$.",
    ],
    solutionScene: fn(["y = abs(abs(abs(x - 1) - 3) - 2)"], 1, 1, 40),
  },
  {
    ...q(12), theme: "combinatoria", topic: "Números de 3 algarismos com regra", difficulty: 3, tools: [],
    statement: [
      "Determine quantos números de $3$ algarismos podem ser formados com $1, 2, 3, 4, 5, 6$ e $7$, satisfazendo à seguinte regra: O número não pode ter algarismos repetidos, exceto quando iniciar com $1$ ou $2$, caso em que o $7$ (e apenas o $7$) pode aparecer mais de uma vez. Assinale o resultado obtido.",
    ],
    options: ["$204$", "$206$", "$208$", "$210$", "$212$"],
    correct: 4,
    hint: "Separe pelo primeiro algarismo.",
    solution: [
      "Começando por $3, 4, 5, 6$ ou $7$: $5 \\cdot 6 \\cdot 5 = 150$.",
      "Começando por $1$ (ou $2$): os outros dois vêm dos $6$ algarismos restantes, distintos ($6 \\cdot 5 = 30$) ou ambos $7$ ($1$): $31$. Para $1$ e $2$: $62$.",
      "Total: $212$.",
    ],
  },
  {
    ...q(13), theme: "trigonometria", topic: "Inequação trigonométrica", difficulty: 3, tools: [],
    statement: [
      "Seja $x$ um número real no intervalo $0 < x < \\pi/2$. Assinale a opção que indica o comprimento do menor intervalo que contém todas as soluções da desigualdade $\\frac12\\mathrm{tg}\\left(\\frac\\pi2 - x\\right) - \\sqrt3\\left(\\cos^2\\frac x2 - \\frac12\\right)\\sec(x) \\ge 0$.",
    ],
    options: ["$\\pi/2$", "$\\pi/3$", "$\\pi/4$", "$\\pi/6$", "$\\pi/12$"],
    correct: 3,
    hint: "$\\mathrm{tg}\\left(\\frac\\pi2 - x\\right) = \\mathrm{cotg}\\,x$ e $\\cos^2\\frac x2 - \\frac12 = \\frac{\\cos x}{2}$.",
    solution: [
      "A desigualdade vira $\\frac12\\mathrm{cotg}\\,x - \\frac{\\sqrt3}{2} \\ge 0$, isto é, $\\mathrm{cotg}\\,x \\ge \\sqrt3$.",
      "Em $\\left]0, \\frac\\pi2\\right[$: $0 < x \\le \\frac\\pi6$. O menor intervalo tem comprimento $\\frac\\pi6$.",
    ],
  },
  {
    ...q(14), theme: "trigonometria", topic: "Soma de quadrados de senos", difficulty: 2, tools: [],
    statement: [
      "Assinale a opção que indica a soma dos elementos de $A \\cup B$, sendo: $A = \\left\\{x_k = \\mathrm{sen}^2\\left(\\frac{k^2\\pi}{24}\\right) : k = 1, 2\\right\\}$ e $B = \\left\\{y_k = \\mathrm{sen}^2\\left(\\frac{(3k + 5)\\pi}{24}\\right) : k = 1, 2\\right\\}$.",
    ],
    options: ["$0$", "$1$", "$2$", "$\\left(2 - \\sqrt{2 + \\sqrt3}\\right)/3$", "$\\left(2 + \\sqrt{2 - \\sqrt3}\\right)/3$"],
    correct: 2,
    hint: "Calcule os quatro ângulos: $\\frac\\pi{24}$, $\\frac{4\\pi}{24}$, $\\frac{8\\pi}{24}$ e $\\frac{11\\pi}{24}$.",
    solution: [
      "$A = \\left\\{\\mathrm{sen}^2\\frac\\pi{24}, \\frac14\\right\\}$ e $B = \\left\\{\\frac34, \\mathrm{sen}^2\\frac{11\\pi}{24}\\right\\}$, com $\\mathrm{sen}^2\\frac{11\\pi}{24} = \\cos^2\\frac\\pi{24}$.",
      "Os quatro elementos são distintos e somam $\\mathrm{sen}^2\\frac\\pi{24} + \\cos^2\\frac\\pi{24} + \\frac14 + \\frac34 = 2$.",
    ],
  },
  {
    ...q(15), theme: "algebra", topic: "Traço com binomiais", difficulty: 3, tools: [],
    statement: [
      "Sejam $A = (a_{jk})$ e $B = (b_{jk})$, duas matrizes quadradas $n \\times n$, onde $a_{jk}$ e $b_{jk}$ são, respectivamente, os elementos da linha $j$ e coluna $k$ das matrizes $A$ e $B$, definidos por $a_{jk} = \\binom jk$, quando $j \\ge k$, $a_{jk} = \\binom kj$, quando $j < k$ e $b_{jk} = \\sum_{p=0}^{jk} (-2)^p\\binom{jk}{p}$.",
      "O traço de uma matriz quadrada $(c_{jk})$ de ordem $n \\times n$ é definido por $\\sum_{p=1}^{n} c_{pp}$. Quando $n$ for ímpar, o traço de $A + B$ é igual a",
    ],
    options: ["$n(n - 1)/3$.", "$(n - 1)(n + 1)/4$.", "$(n^2 - 3n + 2)/(n - 2)$.", "$3(n - 1)/n$.", "$(n - 1)/(n - 2)$."],
    correct: 2,
    hint: "Na diagonal, $a_{jj} = 1$ e $b_{jj} = (1 - 2)^{j^2}$ pelo binômio de Newton.",
    solution: [
      "$\\mathrm{tr}A = n$. $b_{jj} = (-1)^{j^2} = (-1)^j$; com $n$ ímpar, os termos se cancelam aos pares e sobra $-1$: $\\mathrm{tr}B = -1$.",
      "$\\mathrm{tr}(A + B) = n - 1 = \\frac{(n - 1)(n - 2)}{n - 2} = \\frac{n^2 - 3n + 2}{n - 2}$.",
    ],
  },
  {
    ...q(16), theme: "analitica", topic: "Área de triângulo entre três retas", difficulty: 2, tools: ["functions"],
    statement: ["Considere no plano cartesiano $xy$ o triângulo delimitado pelas retas $2x = y$, $x = 2y$ e $x = -2y + 10$. A área desse triângulo mede"],
    options: ["$15/2$.", "$13/4$.", "$11/6$.", "$9/4$.", "$7/2$."],
    correct: 0,
    hint: "Os vértices são as interseções duas a duas; uma delas é a origem.",
    solution: [
      "Vértices: $(0, 0)$, $(2, 4)$ (de $y = 2x$ com $x + 2y = 10$) e $\\left(5, \\frac52\\right)$ (de $x = 2y$ com $x + 2y = 10$).",
      "Área $= \\frac12\\left|2 \\cdot \\frac52 - 4 \\cdot 5\\right| = \\frac{15}{2}$.",
    ],
    solutionScene: fn(["y = 2x", "y = x/2", "y = (10 - x)/2"], 2.5, 2, 50),
  },
  {
    ...q(17), theme: "analitica", topic: "Lugar geométrico: parábola", difficulty: 3, tools: [],
    statement: [
      "Sejam $A: (a, 0)$, $B: (0, a)$ e $C: (a, a)$, pontos do plano cartesiano, em que $a$ é um número real não nulo. Nas alternativas abaixo, assinale a equação do lugar geométrico dos pontos $P: (x, y)$ cuja distância à reta que passa por $A$ e $B$, é igual à distância de $P$ ao ponto $C$.",
    ],
    options: [
      "$x^2 + y^2 - 2xy - 2ax - 2ay + 3a^2 = 0$",
      "$x^2 + y^2 + 2xy + 2ax + 2ay + 3a^2 = 0$",
      "$x^2 + y^2 - 2xy + 2ax + 2ay + 3a^2 = 0$",
      "$x^2 + y^2 - 2xy - 2ax - 2ay - 3a^2 = 0$",
      "$x^2 + y^2 + 2xy - 2ax - 2ay - 3a^2 = 0$",
    ],
    correct: 0,
    hint: "A reta $AB$ é $x + y = a$.",
    solution: [
      "$\\frac{(x + y - a)^2}{2} = (x - a)^2 + (y - a)^2$.",
      "$x^2 + y^2 + a^2 + 2xy - 2ax - 2ay = 2x^2 + 2y^2 - 4ax - 4ay + 4a^2$, ou seja, $x^2 + y^2 - 2xy - 2ax - 2ay + 3a^2 = 0$ (uma parábola de foco $C$).",
    ],
  },
  {
    ...q(18), theme: "trigonometria", topic: "Lado e apótema de polígonos regulares", difficulty: 3, tools: [],
    statement: [
      "Seja $P_n$ um polígono regular de $n$ lados, com $n > 2$. Denote por $a_n$ o apótema e por $b_n$ o comprimento de um lado de $P_n$. O valor de $n$ para o qual valem as desigualdades $b_n \\le a_n$ e $b_{n-1} > a_{n-1}$, pertence ao intervalo",
    ],
    options: ["$3 < n < 7$.", "$6 < n < 9$.", "$8 < n < 11$.", "$10 < n < 13$.", "$12 < n < 15$."],
    correct: 1,
    hint: "$\\frac{b_n}{a_n} = 2\\,\\mathrm{tg}\\frac\\pi n$, que diminui quando $n$ cresce.",
    solution: [
      "$b_n \\le a_n$ equivale a $\\mathrm{tg}\\frac\\pi n \\le \\frac12$. Para $n = 6$: $\\mathrm{tg}\\,30^\\circ \\approx 0{,}577 > \\frac12$. Para $n = 7$: $\\mathrm{tg}\\frac\\pi7 \\approx 0{,}482 \\le \\frac12$.",
      "Então $n = 7$ é o primeiro que satisfaz, e $6 < 7 < 9$.",
    ],
  },
  {
    ...q(19), theme: "plana", topic: "Octógonos inscrito e circunscrito", difficulty: 2, tools: [],
    statement: [
      "Sejam $P_1$ e $P_2$ octógonos regulares. O primeiro está inscrito e o segundo circunscrito a uma circunferência de raio $R$. Sendo $A_1$ a área de $P_1$ e $A_2$ a área de $P_2$, então a razão $A_1/A_2$ é igual a",
    ],
    options: ["$\\sqrt{5/8}$.", "$9\\sqrt2/16$.", "$2(\\sqrt2 - 1)$.", "$(4\\sqrt2 + 1)/8$.", "$(2 + \\sqrt2)/4$."],
    correct: 4,
    hint: "Inscrito: $8$ triângulos de lados $R$, $R$ e ângulo $45^\\circ$. Circunscrito: apótema $R$.",
    solution: [
      "$A_1 = 8 \\cdot \\frac12R^2\\,\\mathrm{sen}\\,45^\\circ = 2\\sqrt2R^2$. $A_2 = 8R^2\\,\\mathrm{tg}\\,22{,}5^\\circ = 8(\\sqrt2 - 1)R^2$.",
      "$\\frac{A_1}{A_2} = \\frac{\\sqrt2}{4(\\sqrt2 - 1)} = \\frac{\\sqrt2(\\sqrt2 + 1)}{4} = \\frac{2 + \\sqrt2}{4}$.",
    ],
  },
  {
    ...q(20), theme: "espacial", topic: "Tronco de pirâmide hexagonal", difficulty: 4, tools: [],
    statement: [
      "Considere uma pirâmide regular de base hexagonal, cujo apótema da base mede $\\sqrt3$ cm. Secciona-se a pirâmide por um plano paralelo à base, obtendo-se um tronco de volume igual a $1$ cm³ e uma nova pirâmide. Dado que a razão entre as alturas das pirâmides é $1/\\sqrt2$, a altura do tronco, em centímetros, é igual a",
    ],
    options: [
      "$(\\sqrt6 - \\sqrt2)/4$.",
      "$(\\sqrt6 - \\sqrt3)/3$.",
      "$(3\\sqrt3 - \\sqrt6)/21$.",
      "$(3\\sqrt2 - 2\\sqrt3)/6$.",
      "$(2\\sqrt6 - \\sqrt2)/22$.",
    ],
    correct: 2,
    hint: "A pirâmide nova tem $\\left(\\frac1{\\sqrt2}\\right)^3$ do volume original.",
    solution: [
      "Lado do hexágono: $2$; área da base $6\\sqrt3$; volume da pirâmide $V = 2\\sqrt3\\,H$.",
      "Tronco: $V\\left(1 - \\frac{1}{2\\sqrt2}\\right) = 2\\sqrt3\\,H \\cdot \\frac{4 - \\sqrt2}{4} = 1$, então $H = \\frac{2}{\\sqrt3(4 - \\sqrt2)}$.",
      "Altura do tronco: $H\\left(1 - \\frac1{\\sqrt2}\\right) = \\frac{2 - \\sqrt2}{\\sqrt3(4 - \\sqrt2)} = \\frac{(2 - \\sqrt2)(4 + \\sqrt2)}{14\\sqrt3} = \\frac{6 - 2\\sqrt2}{14\\sqrt3} = \\frac{3\\sqrt3 - \\sqrt6}{21}$.",
    ],
  },
  {
    ...d(21), theme: "funcoes", topic: "Conjunto a partir de uniões e interseções", difficulty: 4, tools: [],
    statement: [
      "Determine o conjunto $C$, sendo $A$, $B$ e $C$ conjuntos de números reais tais que $A \\cup B \\cup C = \\{x \\in \\mathbb{R} : x^2 + x \\ge 2\\}$, $A \\cup B = \\{x \\in \\mathbb{R} : 8^{-x} - 3 \\cdot 4^{-x} - 2^{2-x} > 0\\}$, $A \\cap C = \\{x \\in \\mathbb{R} : \\log(x + 4) \\le 0\\}$, $B \\cap C = \\{x \\in \\mathbb{R} : 0 \\le 2x + 7 < 2\\}$.",
    ],
    answerTex: "C = \\left\\{x \\in \\mathbb{R} \\mid -4 < x < -\\tfrac52 \\text{ ou } x = -2 \\text{ ou } x \\ge 1\\right\\}",
    hint: "$C$ é a união de $C \\cap (A \\cup B)$ com $(A \\cup B \\cup C) - (A \\cup B)$.",
    solution: [
      "$x^2 + x - 2 \\ge 0$: $A \\cup B \\cup C = \\left]-\\infty, -2\\right] \\cup [1, +\\infty[$.",
      "Com $u = 2^{-x} > 0$: $u^3 - 3u^2 - 4u = u(u - 4)(u + 1) > 0$, então $u > 4$ e $x < -2$: $A \\cup B = \\left]-\\infty, -2\\right[$.",
      "$A \\cap C = \\left]-4, -3\\right]$ e $B \\cap C = \\left[-\\frac72, -\\frac52\\right[$; a união é $C \\cap (A \\cup B) = \\left]-4, -\\frac52\\right[$.",
      "$(A \\cup B \\cup C) - (A \\cup B) = \\{-2\\} \\cup [1, +\\infty[$, que só pode estar em $C$.",
      "$C = \\left]-4, -\\frac52\\right[ \\cup \\{-2\\} \\cup [1, +\\infty[$.",
    ],
  },
  {
    ...d(22), theme: "algebra", topic: "Equação com z e conjugado perto de 2i", difficulty: 3, tools: [],
    statement: [
      "Determine o conjunto $A$ formado por todos os números complexos $z$ tais que $\\frac{\\bar z}{z - 2i} + \\frac{2z}{\\bar z + 2i} = 3$ e $0 < |z - 2i| \\le 1$.",
    ],
    answerTex: "A = \\{i\\}",
    hint: "Com $w = z - 2i$, o denominador $\\bar z + 2i$ é $\\bar w$. Multiplique por $w\\bar w$.",
    solution: [
      "Com $w = a + bi$: $\\bar w(\\bar w - 2i) + 2w(w + 2i) = 3|w|^2$.",
      "Parte real: $3(a^2 - b^2) - 6b = 3(a^2 + b^2)$, ou seja, $b(b + 1) = 0$. Parte imaginária: $2a(b + 1) = 0$.",
      "$b = 0$ força $a = 0$, mas $w \\ne 0$. Então $b = -1$, e $|w| \\le 1$ dá $a = 0$: $w = -i$, $z = i$.",
    ],
  },
  {
    ...d(23), theme: "combinatoria", topic: "Função de Euler em potências de 3", difficulty: 2, tools: [],
    statement: [
      "Seja $k$ um número inteiro positivo e $A_k = \\{j \\in \\mathbb{N} : j \\le k \\text{ e } \\mathrm{mdc}(j, k) = 1\\}$.",
      "Verifique se $n(A_3)$, $n(A_9)$, $n(A_{27})$ e $n(A_{81})$, estão ou não, nesta ordem, numa progressão aritmética ou geométrica. Se for o caso, especifique a razão.",
    ],
    answerTex: "2,\\ 6,\\ 18,\\ 54:\\ \\text{PG de razão } 3",
    hint: "Para $k = 3^m$, os números até $k$ que não são primos com $k$ são os múltiplos de $3$.",
    solution: [
      "$n(A_{3^m}) = 3^m - 3^{m-1} = 2 \\cdot 3^{m-1}$: $2$, $6$, $18$, $54$.",
      "É PG de razão $3$ (e não é PA).",
    ],
  },
  {
    ...d(24), theme: "funcoes", topic: "Equação irracional com parâmetro", difficulty: 5, tools: [],
    statement: [
      "Considere a equação: $\\sqrt{x^2 - p} + 2\\sqrt{x^2 - 1} = x$.",
      "(a) Para que valores do parâmetro real $p$ a equação admite raízes reais?",
      "(b) Determine todas essas raízes reais.",
    ],
    answerTex: "\\text{a) } 0 \\le p \\le \\tfrac43;\\quad \\text{b) } x = \\frac{4 - p}{2\\sqrt{4 - 2p}}",
    hint: "Isole $\\sqrt{x^2 - p}$ e eleve ao quadrado duas vezes, guardando as condições de sinal.",
    solution: [
      "$x \\ge 0$. $\\sqrt{x^2 - p} = x - 2\\sqrt{x^2 - 1}$ pede $x \\ge 2\\sqrt{x^2 - 1}$, isto é, $x^2 \\le \\frac43$.",
      "Elevando: $4x\\sqrt{x^2 - 1} = 4x^2 - 4 + p$ (o lado direito precisa ser $\\ge 0$). Elevando de novo: $8(2 - p)x^2 = (4 - p)^2$, então $p < 2$ e $x = \\frac{4 - p}{\\sqrt{8(2 - p)}}$.",
      "$x^2 \\le \\frac43$ dá $3p^2 + 8p - 16 = (3p - 4)(p + 4) \\le 0$; $4x^2 - 4 + p \\ge 0$ dá $p \\ge 0$. As outras condições ($x^2 \\ge 1$ e $x^2 \\ge p$) já valem.",
      "Resposta: $0 \\le p \\le \\frac43$ e $x = \\frac{4 - p}{2\\sqrt{4 - 2p}}$.",
    ],
  },
  {
    ...d(25), theme: "algebra", topic: "Sistema com log, exponencial e raiz cúbica", difficulty: 3, tools: [],
    statement: [
      "Sendo $x$, $y$, $z$ e $w$ números reais, encontre o conjunto solução do sistema",
      "$\\log\\left[(x + 2y)(w - 3z)^{-1}\\right] = 0$, $2^{x + 3z} - 8 \\cdot 2^{y - 3z + w} = 0$, $\\sqrt[3]{2x + y + 6z - 2w} - 2 = 0$.",
    ],
    answerTex: "\\left\\{\\left(x, -\\tfrac83, -\\tfrac53, x - \\tfrac{31}{3}\\right) : x \\in \\mathbb{R},\\ x \\ne \\tfrac{16}{3}\\right\\}",
    hint: "Cada equação vira uma equação linear. Sobra uma variável livre.",
    solution: [
      "1ª: $x + 2y = w - 3z \\ne 0$. 2ª: $x + 3z = 3 + y - 3z + w$. 3ª: $2x + y + 6z - 2w = 8$.",
      "Da 1ª, $w = x + 2y + 3z$. Na 2ª: $3z = 3 + 3y$, ou seja, $z = y + 1$. Na 3ª: $-3y = 8$, $y = -\\frac83$ e $z = -\\frac53$.",
      "$w = x - \\frac{16}{3} - 5 = x - \\frac{31}{3}$, e o logaritmo exige $x + 2y = x - \\frac{16}{3} \\ne 0$.",
    ],
  },
  {
    ...d(26), theme: "combinatoria", topic: "Comissão com moças e rapazes", difficulty: 1, tools: [],
    statement: [
      "Dentre $4$ moças e $5$ rapazes deve-se formar uma comissão de $5$ pessoas com, pelo menos, $1$ moça e $1$ rapaz. De quantas formas distintas tal comissão poderá ser formada?",
    ],
    answerTex: "125",
    hint: "Total menos as comissões só de rapazes (só de moças é impossível).",
    solution: ["$\\binom95 - \\binom55 = 126 - 1 = 125$."],
  },
  {
    ...d(27), theme: "trigonometria", topic: "Segmentos em PG num triângulo retângulo", difficulty: 4, tools: [],
    statement: [
      "Considere um triângulo isósceles $ABC$, retângulo em $B$. Sobre o lado $\\overline{BC}$, considere, a partir de $B$, os pontos $D$ e $E$, tais que os comprimentos dos segmentos $\\overline{BC}$, $\\overline{BD}$, $\\overline{DE}$, $\\overline{EC}$, nesta ordem, formem uma progressão geométrica decrescente. Se $\\beta$ for o ângulo $E\\hat AD$, determine $\\mathrm{tg}\\,\\beta$ em função da razão $r$ da progressão.",
    ],
    answerTex: "\\mathrm{tg}\\,\\beta = \\frac{r^2}{2 - r}",
    hint: "Com $AB = BC = 1$: $BD = r$, $BE = r + r^2$ e $r + r^2 + r^3 = 1$.",
    solution: [
      "$\\mathrm{tg}\\,B\\hat AE = r + r^2$ e $\\mathrm{tg}\\,B\\hat AD = r$, e $\\beta$ é a diferença.",
      "$\\mathrm{tg}\\,\\beta = \\frac{r^2}{1 + r(r + r^2)} = \\frac{r^2}{1 + r^2 + r^3}$.",
      "Como $r^2 + r^3 = 1 - r$: $\\mathrm{tg}\\,\\beta = \\frac{r^2}{2 - r}$.",
    ],
  },
  {
    ...d(28), theme: "analitica", topic: "Circunferência tangente a outra e à reta y = x", difficulty: 4, tools: [],
    statement: [
      "Considere, no plano cartesiano $xy$, duas circunferências $C_1$ e $C_2$, que se tangenciam exteriormente em $P: (5, 10)$. O ponto $Q: (10, 12)$ é o centro de $C_1$. Determine o raio da circunferência $C_2$, sabendo que ela tangencia a reta definida pela equação $x = y$.",
    ],
    answerTex: "R_2 = \\frac{145\\sqrt2 + 15\\sqrt{29}}{49}",
    hint: "O centro de $C_2$ está na reta $QP$, do outro lado de $P$, a distância $R_2$ de $P$.",
    solution: [
      "Direção de $Q$ para $P$: $u = \\frac{(-5, -2)}{\\sqrt{29}}$. Centro de $C_2$: $P + R_2u = \\left(5 - \\frac{5R_2}{\\sqrt{29}}, 10 - \\frac{2R_2}{\\sqrt{29}}\\right)$.",
      "Distância à reta $x - y = 0$: $\\frac{5 + \\frac{3R_2}{\\sqrt{29}}}{\\sqrt2} = R_2$, então $R_2\\left(\\sqrt2 - \\frac3{\\sqrt{29}}\\right) = 5$.",
      "$R_2 = \\frac{5\\sqrt{29}}{\\sqrt{58} - 3} = \\frac{5\\sqrt{29}(\\sqrt{58} + 3)}{49} = \\frac{145\\sqrt2 + 15\\sqrt{29}}{49} \\approx 5{,}83$.",
    ],
  },
  {
    ...d(29), theme: "plana", topic: "Círculos num triângulo equilátero", difficulty: 2, tools: [],
    statement: [
      "Seja $C_1$ uma circunferência de raio $R_1$ inscrita num triângulo equilátero de altura $h$. Seja $C_2$ uma segunda circunferência, de raio $R_2$, que tangencia dois lados do triângulo internamente e $C_1$ externamente. Calcule $(R_1 - R_2)/h$.",
    ],
    answerTex: "\\frac{R_1 - R_2}{h} = \\frac29",
    hint: "Um círculo de raio $R$ tangente aos dois lados de um ângulo de $60^\\circ$ tem centro a $2R$ do vértice.",
    solution: [
      "$R_1 = \\frac h3$, e o centro de $C_1$ está a $\\frac{2h}{3} = 2R_1$ do vértice.",
      "Tangência externa ao longo da altura: $2R_1 - 2R_2 = R_1 + R_2$, logo $R_2 = \\frac{R_1}{3} = \\frac h9$.",
      "$\\frac{R_1 - R_2}{h} = \\frac13 - \\frac19 = \\frac29$.",
    ],
  },
  {
    ...d(30), theme: "espacial", topic: "Cubo menos oito oitavos de esfera", difficulty: 2, tools: [],
    statement: [
      "Os quatro vértices de um tetraedro regular, de volume $8/3$ cm³, encontram-se nos vértices de um cubo. Cada vértice do cubo é centro de uma esfera de $1$ cm de raio. Calcule o volume da parte do cubo exterior às esferas.",
    ],
    answerTex: "\\frac{4(6 - \\pi)}{3} \\text{ cm}^3",
    hint: "O tetraedro inscrito num cubo de aresta $a$ tem volume $\\frac{a^3}{3}$.",
    solution: [
      "$\\frac{a^3}{3} = \\frac83$ dá $a = 2$; as esferas de raio $1$ não se sobrepõem.",
      "Cada esfera deixa $\\frac18$ do seu volume dentro do cubo: ao todo, uma esfera, $\\frac{4\\pi}{3}$.",
      "$V = 8 - \\frac{4\\pi}{3} = \\frac{4(6 - \\pi)}{3}$ cm³.",
    ],
  },
];
