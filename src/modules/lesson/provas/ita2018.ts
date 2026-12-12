/**
 * ITA 2018, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app; respostas conferidas com a resolução comentada
 * do Objetivo (o gabarito oficial desse ano não estava disponível; na Q15 o
 * Objetivo registra a resposta oficial D).
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2018-3", exam: "ITA", year: 2018, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2018/3dia/ita2018_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2018-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "plana", topic: "Pontos de tangência da circunferência inscrita", difficulty: 2, tools: [],
    statement: [
      "Os lados de um triângulo de vértices $A$, $B$ e $C$ medem $AB = 3$ cm, $BC = 7$ cm e $CA = 8$ cm. A circunferência inscrita no triângulo tangencia o lado $\\overline{AB}$ no ponto $N$ e o lado $\\overline{CA}$ no ponto $K$. Então, o comprimento do segmento $\\overline{NK}$, em cm, é",
    ],
    options: ["$2$.", "$2\\sqrt2$.", "$3$.", "$2\\sqrt3$.", "$\\frac72$."],
    correct: 0,
    hint: "As tangentes traçadas de $A$ têm o mesmo comprimento, $p - BC$. Calcule também o ângulo $\\hat A$ pela lei dos cossenos.",
    solution: [
      "Semiperímetro $p = 9$, então $AN = AK = p - BC = 2$.",
      "$\\cos \\hat A = \\frac{3^2 + 8^2 - 7^2}{2 \\cdot 3 \\cdot 8} = \\frac12$, ou seja, $\\hat A = 60^\\circ$.",
      "O triângulo $ANK$ é isósceles com ângulo de $60^\\circ$, logo equilátero: $NK = 2$.",
    ],
  },
  {
    ...q(2), theme: "algebra", topic: "Potência reduzida pela equação", difficulty: 2, tools: [],
    statement: ["Se $x$ é um número real que satisfaz $x^3 = x + 2$, então $x^{10}$ é igual a"],
    options: ["$5x^2 + 7x + 9$.", "$3x^2 + 6x + 8$.", "$13x^2 + 16x + 12$.", "$7x^2 + 5x + 9$.", "$9x^2 + 3x + 10$."],
    correct: 2,
    hint: "Escreva $x^9 = (x^3)^3 = (x + 2)^3$ e troque cada $x^3$ por $x + 2$.",
    solution: [
      "$x^9 = (x + 2)^3 = x^3 + 6x^2 + 12x + 8 = 6x^2 + 13x + 10$.",
      "$x^{10} = 6x^3 + 13x^2 + 10x = 6(x + 2) + 13x^2 + 10x = 13x^2 + 16x + 12$.",
    ],
  },
  {
    ...q(3), theme: "combinatoria", topic: "Termo independente do binômio", difficulty: 3, tools: [],
    statement: [
      "Sejam $a$ e $b$ números inteiros positivos. Se $a$ e $b$ são, nessa ordem, termos consecutivos de uma progressão geométrica de razão $\\frac12$ e o termo independente de $\\left(ax - \\frac{b}{\\sqrt x}\\right)^{12}$ é igual a $7920$, então $a + b$ é",
    ],
    options: ["$2$.", "$3$.", "$4$.", "$5$.", "$6$."],
    correct: 1,
    hint: "No termo geral, o expoente de $x$ é $(12 - k) - \\frac k2$. E a razão $\\frac12$ dá $a = 2b$.",
    solution: [
      "$T_{k+1} = \\binom{12}{k}(ax)^{12-k}\\left(-\\frac{b}{\\sqrt x}\\right)^k$ não tem $x$ quando $12 - \\frac{3k}{2} = 0$, isto é, $k = 8$.",
      "$\\binom{12}{8} a^4 b^8 = 495\\, a^4 b^8 = 7920 \\Rightarrow a^4 b^8 = 16$.",
      "Com $a = 2b$: $16 b^{12} = 16 \\Rightarrow b = 1$, $a = 2$ e $a + b = 3$.",
    ],
  },
  {
    ...q(4), theme: "funcoes", topic: "Inversas de funções afins que comutam", difficulty: 2, tools: [],
    statement: [
      "Considere as funções $f, g : \\mathbb{R} \\to \\mathbb{R}$ dadas por $f(x) = ax + b$ e $g(x) = cx + d$, com $a, b, c, d \\in \\mathbb{R}$, $a \\ne 0$ e $c \\ne 0$. Se $f^{-1} \\circ g^{-1} = g^{-1} \\circ f^{-1}$, então uma relação entre as constantes $a$, $b$, $c$ e $d$ é dada por",
    ],
    options: ["$b + ad = d + bc$.", "$d + ba = c + db$.", "$a + db = b + cd$.", "$b + ac = d + ba$.", "$c + da = b + cd$."],
    correct: 0,
    hint: "$f^{-1} \\circ g^{-1} = (g \\circ f)^{-1}$. Duas funções com inversas iguais são iguais.",
    solution: [
      "$f^{-1} \\circ g^{-1} = (g \\circ f)^{-1}$ e $g^{-1} \\circ f^{-1} = (f \\circ g)^{-1}$, então a condição equivale a $f \\circ g = g \\circ f$.",
      "$a(cx + d) + b = c(ax + b) + d \\Rightarrow ad + b = bc + d$.",
    ],
  },
  {
    ...q(5), theme: "algebra", topic: "Posto de uma matriz soma", difficulty: 3, tools: [],
    statement: [
      "Sejam $x_1, \\ldots, x_5$ e $y_1, \\ldots, y_5$ números reais arbitrários e $A = (a_{ij})$ uma matriz $5 \\times 5$ definida por $a_{ij} = x_i + y_j$, $1 \\le i, j \\le 5$. Se $r$ é a característica da matriz $A$, então o maior valor possível de $r$ é",
    ],
    options: ["$1$.", "$2$.", "$3$.", "$4$.", "$5$."],
    correct: 1,
    hint: "Cada linha é $x_i \\cdot (1, 1, 1, 1, 1) + (y_1, \\ldots, y_5)$.",
    solution: [
      "Todas as linhas são combinações dos dois vetores $(1, 1, 1, 1, 1)$ e $(y_1, \\ldots, y_5)$, então $r \\le 2$.",
      "Com $x = (0, 1, 0, 0, 0)$ e $y = (0, 1, 2, 3, 4)$ as duas primeiras linhas já são independentes: o máximo é $2$.",
    ],
  },
  {
    ...q(6), theme: "combinatoria", topic: "Triângulos e quadriláteros em duas paralelas", difficulty: 3, tools: [],
    statement: [
      "Sobre duas retas paralelas $r$ e $s$ são tomados $13$ pontos, $m$ pontos em $r$ e $n$ pontos em $s$, sendo $m > n$. Com os pontos são formados todos os triângulos e quadriláteros convexos possíveis. Sabe-se que o quociente entre o número de quadriláteros e o número de triângulos é $15/11$. Então, os valores de $n$ e $m$ são, respectivamente,",
    ],
    options: ["$2$ e $11$.", "$3$ e $10$.", "$4$ e $9$.", "$5$ e $8$.", "$6$ e $7$."],
    correct: 4,
    hint: "Quadrilátero: 2 pontos em cada reta. Triângulo: 2 numa reta e 1 na outra.",
    solution: [
      "Quadriláteros: $\\binom m2 \\binom n2 = \\frac{mn(m-1)(n-1)}{4}$. Triângulos: $\\binom m2 n + \\binom n2 m = \\frac{mn(m + n - 2)}{2}$.",
      "Quociente: $\\frac{(m-1)(n-1)}{2(m + n - 2)} = \\frac{(m-1)(n-1)}{22} = \\frac{15}{11} \\Rightarrow (m-1)(n-1) = 30$.",
      "Como $(m - 1) + (n - 1) = 11$, os fatores são $6$ e $5$: $m = 7$ e $n = 6$.",
    ],
  },
  {
    ...q(7), theme: "analitica", topic: "Circunferências ortogonais", difficulty: 2, tools: ["functions"],
    statement: [
      "Considere a definição: duas circunferências são ortogonais quando se interceptam em dois pontos distintos e nesses pontos suas tangentes são perpendiculares. Com relação às circunferências $C_1: x^2 + (y + 4)^2 = 7$, $C_2: x^2 + y^2 = 9$ e $C_3: (x - 5)^2 + y^2 = 16$, podemos afirmar que",
    ],
    options: [
      "somente $C_1$ e $C_2$ são ortogonais.", "somente $C_1$ e $C_3$ são ortogonais.", "$C_2$ é ortogonal a $C_1$ e a $C_3$.",
      "$C_1$, $C_2$ e $C_3$ são ortogonais duas a duas.", "não há ortogonalidade entre as circunferências.",
    ],
    correct: 2,
    hint: "Tangentes perpendiculares no ponto comum significam raios perpendiculares: $d^2 = r_1^2 + r_2^2$, com $d$ a distância entre os centros.",
    solution: [
      "$C_1$ e $C_2$: $d^2 = 16 = 7 + 9$. Ortogonais.",
      "$C_2$ e $C_3$: $d^2 = 25 = 9 + 16$. Ortogonais.",
      "$C_1$ e $C_3$: $d^2 = 25 + 16 = 41 \\ne 7 + 16$. Não são.",
    ],
    solutionScene: fn(["y = -4 + √(7 - x²)", "y = -4 - √(7 - x²)", "y = √(9 - x²)", "y = -√(9 - x²)", "y = √(16 - (x - 5)²)", "y = -√(16 - (x - 5)²)"], 2, -1.5, 32),
  },
  {
    ...q(8), theme: "algebra", topic: "Raízes da unidade e área do polígono", difficulty: 3, tools: [],
    statement: [
      "As raízes do polinômio $1 + z + z^2 + z^3 + z^4 + z^5 + z^6 + z^7$, quando representadas no plano complexo, formam os vértices de um polígono convexo cuja área é",
    ],
    options: ["$\\frac{\\sqrt2 - 1}{2}$.", "$\\frac{\\sqrt2 + 1}{2}$.", "$\\sqrt2$.", "$\\frac{3\\sqrt2 + 1}{2}$.", "$3\\sqrt2$."],
    correct: 3,
    hint: "Multiplique por $z - 1$: as raízes são as raízes oitavas da unidade, menos o $1$.",
    solution: [
      "As raízes são os vértices do octógono regular de raio $1$, sem o vértice $z = 1$.",
      "Área do octógono: $8 \\cdot \\frac12 \\cdot \\mathrm{sen}\\,45^\\circ = 2\\sqrt2$.",
      "Tirando o triângulo de vértices $e^{-i\\pi/4}$, $1$, $e^{i\\pi/4}$: base $\\sqrt2$ e altura $1 - \\frac{\\sqrt2}{2}$, área $\\frac{\\sqrt2 - 1}{2}$.",
      "Área $= 2\\sqrt2 - \\frac{\\sqrt2 - 1}{2} = \\frac{3\\sqrt2 + 1}{2}$.",
    ],
  },
  {
    ...q(9), theme: "funcoes", topic: "Comparação de logaritmos", difficulty: 2, tools: [],
    statement: ["Se $\\log_2 \\pi = a$ e $\\log_5 \\pi = b$, então"],
    options: [
      "$\\frac1a + \\frac1b \\le \\frac12$.", "$\\frac12 < \\frac1a + \\frac1b \\le 1$.", "$1 < \\frac1a + \\frac1b \\le \\frac32$.",
      "$\\frac32 < \\frac1a + \\frac1b \\le 2$.", "$2 < \\frac1a + \\frac1b$.",
    ],
    correct: 4,
    hint: "$\\frac1a = \\log_\\pi 2$ e $\\frac1b = \\log_\\pi 5$.",
    solution: [
      "$\\frac1a + \\frac1b = \\log_\\pi 2 + \\log_\\pi 5 = \\log_\\pi 10$.",
      "Como $\\pi^2 < 10$, $\\log_\\pi 10 > 2$.",
    ],
  },
  {
    ...q(10), theme: "algebra", topic: "Lugar das raízes complexas", difficulty: 2, tools: [],
    statement: [
      "O lugar geométrico das soluções da equação $x^2 + bx + 1 = 0$, quando $|b| < 2$, $b \\in \\mathbb{R}$, é representado no plano complexo por",
    ],
    options: ["dois pontos.", "um segmento de reta.", "uma circunferência menos dois pontos.", "uma circunferência menos um ponto.", "uma circunferência."],
    correct: 2,
    hint: "Com $|b| < 2$ o discriminante é negativo: as raízes são conjugadas. Quanto vale o produto delas?",
    solution: [
      "$\\Delta = b^2 - 4 < 0$: raízes $x$ e $\\bar x$ com $x \\bar x = |x|^2 = 1$. Ficam na circunferência unitária.",
      "A parte real é $-\\frac b2 \\in\\, ]-1, 1[$, e todo valor desse intervalo aparece: só ficam de fora os pontos $1$ e $-1$.",
    ],
  },
  {
    ...q(11), theme: "plana", topic: "Área fora da circunferência de diâmetro AB", difficulty: 3, tools: [],
    statement: [
      "Em um triângulo de vértices $A$, $B$ e $C$ são dados $\\hat B = \\pi/2$, $\\hat C = \\pi/3$ e o lado $BC = 1$ cm. Se o lado $\\overline{AB}$ é o diâmetro de uma circunferência, então a área da parte do triângulo $ABC$ externa à circunferência, em cm², é",
    ],
    options: [
      "$\\frac\\pi8 - \\frac{3\\sqrt3}{16}$.", "$\\frac{5\\sqrt3}{4} - \\frac\\pi2$.", "$\\frac{5\\pi}{8} - \\frac{3\\sqrt3}{4}$.",
      "$\\frac{5\\sqrt3}{16} - \\frac\\pi8$.", "$\\frac{5\\pi}{8} - \\frac{3\\sqrt3}{16}$.",
    ],
    correct: 3,
    hint: "A circunferência corta $\\overline{AC}$ no pé $H$ da altura por $B$. Divida a parte interna em um setor e um triângulo, a partir do centro $M$.",
    solution: [
      "$AB = \\sqrt3$, área do triângulo $\\frac{\\sqrt3}{2}$, raio $\\frac{\\sqrt3}{2}$ e $\\hat A = 30^\\circ$.",
      "Parte interna = triângulo $AMH$ (lados $\\frac{\\sqrt3}{2}$, ângulo de $120^\\circ$): $\\frac{3\\sqrt3}{16}$; mais o setor $BMH$ de $60^\\circ$: $\\frac\\pi8$.",
      "Parte externa: $\\frac{\\sqrt3}{2} - \\frac{3\\sqrt3}{16} - \\frac\\pi8 = \\frac{5\\sqrt3}{16} - \\frac\\pi8$.",
    ],
  },
  {
    ...q(12), theme: "trigonometria", topic: "Equação com tangente do arco triplo", difficulty: 3, tools: [],
    statement: ["Com relação à equação $\\dfrac{\\mathrm{tg}^3 x - 3\\,\\mathrm{tg}\\,x}{1 - 3\\,\\mathrm{tg}^2 x} + 1 = 0$, podemos afirmar que"],
    options: [
      "no intervalo $\\left]-\\frac\\pi2, \\frac\\pi2\\right[$ a soma das soluções é igual a $0$.",
      "no intervalo $\\left]-\\frac\\pi2, \\frac\\pi2\\right[$ a soma das soluções é maior que $0$.",
      "a equação admite apenas uma solução real.",
      "existe uma única solução no intervalo $\\left]0, \\frac\\pi2\\right[$.",
      "existem duas soluções no intervalo $\\left]-\\frac\\pi2, 0\\right[$.",
    ],
    correct: 1,
    hint: "A fração é $-\\mathrm{tg}\\,3x$.",
    solution: [
      "A equação fica $\\mathrm{tg}\\,3x = 1$, ou seja, $x = \\frac{\\pi}{12} + \\frac{k\\pi}{3}$ (nenhuma delas anula o denominador).",
      "Em $\\left]-\\frac\\pi2, \\frac\\pi2\\right[$: $-\\frac\\pi4$, $\\frac\\pi{12}$ e $\\frac{5\\pi}{12}$, com soma $\\frac\\pi4 > 0$.",
    ],
  },
  {
    ...q(13), theme: "algebra", topic: "Matrizes com A + B = AB", difficulty: 3, tools: [],
    statement: [
      "Sejam $A$ e $B$ matrizes quadradas $n \\times n$ tais que $A + B = A \\cdot B$ e $I_n$ a matriz identidade $n \\times n$. Das afirmações:",
      "I. $I_n - B$ é inversível;",
      "II. $I_n - A$ é inversível;",
      "III. $A \\cdot B = B \\cdot A$.",
      "é (são) verdadeira(s)",
    ],
    options: ["Somente I.", "Somente II.", "Somente III.", "Somente I e II.", "Todas."],
    correct: 4,
    hint: "Expanda $(I_n - A)(I_n - B)$.",
    solution: [
      "$(I_n - A)(I_n - B) = I_n - A - B + AB = I_n$: as duas são inversíveis, uma inversa da outra (I e II).",
      "Então também $(I_n - B)(I_n - A) = I_n$, o que dá $BA = A + B = AB$ (III).",
    ],
  },
  {
    ...q(14), theme: "algebra", topic: "Sistema homogêneo indeterminado", difficulty: 3, tools: [],
    statement: [
      "Se o sistema $\\begin{cases} x + y + z = 0 \\\\ 2a^2 y + (2a^4 - a)z = 0 \\\\ x + ay + (a^3 - 1)z = 0 \\end{cases}$ admite infinitas soluções, então os possíveis valores do parâmetro $a$ são",
    ],
    options: [
      "$0, -1, \\frac{-1 - \\sqrt3}{2}, \\frac{-1 + \\sqrt3}{2}$.", "$0, -1, \\frac{1 - \\sqrt3}{2}, \\frac{1 + \\sqrt3}{2}$.",
      "$0, -1, \\frac{-1 + \\sqrt3}{2}, \\frac{1 + \\sqrt3}{2}$.", "$0, -1, -1 - \\sqrt3, -1 + \\sqrt3$.", "$0, -1, 1 - \\sqrt3, 1 + \\sqrt3$.",
    ],
    correct: 1,
    hint: "Sistema homogêneo tem infinitas soluções quando o determinante é zero. Subtraia a 1ª linha da 3ª antes.",
    solution: [
      "Com $L_3 - L_1$: $\\det = 2a^2(a^3 - 2) - (2a^4 - a)(a - 1) = 2a^4 - 3a^2 - a = a(a + 1)(2a^2 - 2a - 1)$.",
      "Raízes: $0$, $-1$ e $\\frac{1 \\pm \\sqrt3}{2}$.",
    ],
  },
  {
    ...q(15), theme: "algebra", topic: "Determinante como polinômio", difficulty: 3, tools: [],
    statement: [
      "Considere a matriz $A = \\begin{pmatrix} 1 & x & x^2 & x^3 \\\\ 1 & 2 & 3 & 4 \\\\ -1 & 3 & 4 & 5 \\\\ -2 & 2 & 1 & 1 \\end{pmatrix}$, $x \\in \\mathbb{R}$. Se o polinômio $p(x)$ é dado por $p(x) = \\det A$, então o produto das raízes de $p(x)$ é",
    ],
    options: ["$\\frac12$.", "$\\frac13$.", "$\\frac15$.", "$\\frac17$.", "$\\frac1{11}$."],
    correct: 3,
    hint: "Desenvolva pela 1ª linha: só precisa do coeficiente de $x^3$ e do termo constante.",
    solution: [
      "Pela 1ª linha, $p(x) = 7x^3 - 9x^2 - 1$.",
      "Produto das três raízes (em $\\mathbb{C}$): $-\\frac{-1}{7} = \\frac17$, que é a resposta oficial.",
      "Atenção: só uma dessas raízes é real. Se a pergunta fosse só pelas raízes reais, nenhuma alternativa serviria.",
    ],
  },
  {
    ...q(16), theme: "espacial", topic: "Tetraedro dentro do paralelepípedo", difficulty: 3, tools: [],
    statement: [
      "Considere a classificação: dois vértices de um paralelepípedo são não adjacentes quando não pertencem à mesma aresta. Um tetraedro é formado por vértices não adjacentes de um paralelepípedo de arestas $3$ cm, $4$ cm e $5$ cm. Se o tetraedro tem suas arestas opostas de mesmo comprimento, então o volume do tetraedro é, em cm³:",
    ],
    options: ["$10$.", "$12$.", "$15$.", "$20$.", "$30$."],
    correct: 3,
    hint: "As arestas do tetraedro são diagonais das faces. O que sobra do paralelepípedo são 4 cantos iguais.",
    solution: [
      "Cada canto cortado é um tetraedro trirretângulo de volume $\\frac16 \\cdot 3 \\cdot 4 \\cdot 5 = 10$.",
      "$V = 60 - 4 \\cdot 10 = 20$.",
    ],
  },
  {
    ...q(17), theme: "espacial", topic: "Dois equiláteros com lado comum", difficulty: 4, tools: [],
    statement: [
      "Os triângulos equiláteros $ABC$ e $ABD$ têm lado comum $\\overline{AB}$. Seja $M$ o ponto médio de $\\overline{AB}$ e $N$ o ponto médio de $\\overline{CD}$. Se $MN = CN = 2$ cm, então a altura relativa ao lado $\\overline{CD}$ do triângulo $ACD$ mede, em cm,",
    ],
    options: ["$\\frac{\\sqrt{60}}{3}$.", "$\\frac{\\sqrt{50}}{3}$.", "$\\frac{\\sqrt{40}}{3}$.", "$\\frac{\\sqrt{30}}{3}$.", "$\\frac{2\\sqrt6}{3}$."],
    correct: 0,
    hint: "$MC = MD$ (alturas dos equiláteros), então $MN \\perp CD$. Ache o lado $\\ell$ e use que $ACD$ também é isósceles.",
    solution: [
      "No triângulo retângulo $MNC$: $MC = \\sqrt{2^2 + 2^2} = 2\\sqrt2 = \\frac{\\ell\\sqrt3}{2}$, logo $\\ell^2 = \\frac{32}{3}$.",
      "$AC = AD = \\ell$ e $CD = 4$, então a altura é $AN = \\sqrt{\\ell^2 - 4} = \\sqrt{\\frac{20}{3}} = \\frac{\\sqrt{60}}{3}$.",
    ],
  },
  {
    ...q(18), theme: "algebra", topic: "Determinante com termos de PA", difficulty: 3, tools: [],
    statement: [
      "Uma progressão aritmética $(a_1, a_2, \\ldots, a_n)$ satisfaz a propriedade: para cada $n \\in \\mathbb{N}$, a soma da progressão é igual a $2n^2 + 5n$. Nessas condições, o determinante da matriz $\\begin{pmatrix} a_1 & a_2 & a_3 \\\\ a_4 & a_5 & a_6 \\\\ a_7 + 2 & a_8 & a_9 \\end{pmatrix}$ é",
    ],
    options: ["$-96$.", "$-85$.", "$63$.", "$99$.", "$115$."],
    correct: 0,
    hint: "Sem o $+2$ o determinante é zero (as linhas estão em PA). Separe a 1ª coluna.",
    solution: [
      "$a_1 = S_1 = 7$ e $a_2 = S_2 - S_1 = 11$: razão $4$, termos $7, 11, \\ldots, 39$.",
      "Pela linearidade na 1ª coluna, $\\det = 0 + 2 \\cdot \\begin{vmatrix} 11 & 15 \\\\ 23 & 27 \\end{vmatrix} = 2(297 - 345) = -96$.",
    ],
  },
  {
    ...q(19), theme: "probabilidade", topic: "Duas caixas: pelo menos uma preta e mesma cor", difficulty: 2, tools: [],
    statement: [
      "São dadas duas caixas, uma delas contém três bolas brancas e duas pretas e a outra contém duas bolas brancas e uma preta. Retira-se, ao acaso, uma bola de cada caixa. Se $P_1$ é a probabilidade de que pelo menos uma bola seja preta e $P_2$ a probabilidade de as duas bolas serem da mesma cor, então $P_1 + P_2$ vale",
    ],
    options: ["$\\frac{8}{15}$.", "$\\frac{7}{15}$.", "$\\frac{6}{15}$.", "$1$.", "$\\frac{17}{15}$."],
    correct: 4,
    hint: "Calcule primeiro as probabilidades de duas brancas e de duas pretas.",
    solution: [
      "Duas brancas: $\\frac35 \\cdot \\frac23 = \\frac{6}{15}$. Duas pretas: $\\frac25 \\cdot \\frac13 = \\frac{2}{15}$.",
      "$P_1 = 1 - \\frac{6}{15} = \\frac{9}{15}$ e $P_2 = \\frac{6}{15} + \\frac{2}{15} = \\frac{8}{15}$: soma $\\frac{17}{15}$.",
    ],
  },
  {
    ...q(20), theme: "algebra", topic: "Sistema com soma de cubos", difficulty: 3, tools: [],
    statement: [
      "Para que o sistema $\\begin{cases} x + y = 1 \\\\ x^3 + y^3 = c^2 \\end{cases}$ admita apenas soluções reais, todos os valores reais de $c$ pertencem ao conjunto",
    ],
    options: [
      "$\\left]-\\infty, -\\frac14\\right[$.", "$\\left]-\\infty, -\\frac14\\right] \\cup \\left[\\frac14, \\infty\\right[$.", "$\\left[-\\frac12, -\\frac14\\right]$.",
      "$\\left[\\frac12, \\infty\\right[$.", "$\\left]-\\infty, -\\frac12\\right] \\cup \\left[\\frac12, \\infty\\right[$.",
    ],
    correct: 4,
    hint: "Com $s = x + y = 1$ e $p = xy$: $x^3 + y^3 = s^3 - 3ps$. Depois exija $s^2 - 4p \\ge 0$.",
    solution: [
      "$1 - 3p = c^2 \\Rightarrow p = \\frac{1 - c^2}{3}$; $x$ e $y$ são raízes de $t^2 - t + p = 0$.",
      "Reais quando $1 - 4p \\ge 0$: $1 - \\frac{4(1 - c^2)}{3} \\ge 0 \\Leftrightarrow c^2 \\ge \\frac14 \\Leftrightarrow |c| \\ge \\frac12$.",
    ],
  },
  {
    ...d(21), theme: "espacial", topic: "Poliedro com arestas e faces em PA", difficulty: 2, tools: [],
    statement: [
      "Um poliedro convexo tem faces triangulares e quadrangulares. Sabe-se que o número de arestas, o número de faces triangulares e o número de faces quadrangulares formam, nessa ordem, uma progressão aritmética de razão $-5$. Determine o número de vértices do poliedro.",
    ],
    answerTex: "V = 6",
    hint: "Chame de $t$ o número de faces triangulares: arestas $t + 5$ e quadrangulares $t - 5$. Conte as arestas pelas faces.",
    solution: [
      "Cada aresta está em duas faces: $2(t + 5) = 3t + 4(t - 5) \\Rightarrow t = 6$.",
      "$A = 11$ e $F = 6 + 1 = 7$. Por Euler, $V = 2 + A - F = 6$.",
    ],
  },
  {
    ...d(22), theme: "funcoes", topic: "Inequação exponencial com somatório", difficulty: 2, tools: [],
    statement: [
      "Encontre o conjunto solução $S \\subset \\mathbb{R}$ da inequação exponencial: $3^{x-2} + \\displaystyle\\sum_{k=1}^{4} 3^{x+k} \\le \\frac{1081}{18}$.",
    ],
    answerTex: "S = \\left]-\\infty, -\\log_3 2\\right]",
    hint: "Ponha $3^x$ em evidência.",
    solution: [
      "$3^x\\left(\\frac19 + 3 + 9 + 27 + 81\\right) = 3^x \\cdot \\frac{1081}{9} \\le \\frac{1081}{18}$.",
      "$3^x \\le \\frac12 \\Leftrightarrow x \\le \\log_3 \\frac12 = -\\log_3 2$.",
    ],
  },
  {
    ...d(23), theme: "analitica", topic: "Circunferência tangente a duas outras", difficulty: 4, tools: ["functions"],
    statement: [
      "No plano cartesiano são dadas as circunferências $C_1: x^2 + y^2 = 1$ e $C_2: (x - 4)^2 + y^2 = 4$. Determine o centro e o raio de uma circunferência $C$ tangente simultaneamente a $C_1$ e $C_2$, passando pelo ponto $A = (3, \\sqrt3)$.",
    ],
    answerTex: "\\text{centro } \\left(\\tfrac14, \\tfrac{15\\sqrt3}{4}\\right) \\text{ ou } \\left(\\tfrac{23}{4}, -\\tfrac{7\\sqrt3}{4}\\right),\\ \\text{raio } \\tfrac{11}{2}",
    hint: "Repare que $A$ está em $C_2$. Então $C$ toca $C_2$ justamente em $A$, e seu centro fica na reta que liga $(4, 0)$ a $A$.",
    solution: [
      "$(3 - 4)^2 + 3 = 4$: $A \\in C_2$, logo o centro de $C$ é $P = (4, 0) + s\\left(-\\frac12, \\frac{\\sqrt3}{2}\\right)$, com raio $R = |s - 2|$, e $|OP|^2 = s^2 - 4s + 16$.",
      "Tangência externa a $C_1$ ($|OP| = R + 1$): com $s > 2$, $s^2 - 4s + 16 = (s - 1)^2 \\Rightarrow s = \\frac{15}{2}$; com $s < 2$, $s^2 - 4s + 16 = (3 - s)^2 \\Rightarrow s = -\\frac72$. A tangência interna não tem solução.",
      "Duas respostas, ambas com raio $\\frac{11}{2}$: centro $\\left(\\frac14, \\frac{15\\sqrt3}{4}\\right)$ ou $\\left(\\frac{23}{4}, -\\frac{7\\sqrt3}{4}\\right)$.",
    ],
    solutionScene: fn([
      "y = √(1 - x²)", "y = -√(1 - x²)", "y = √(4 - (x - 4)²)", "y = -√(4 - (x - 4)²)",
      "y = 15√(3)/4 + √(30.25 - (x - 0.25)²)", "y = 15√(3)/4 - √(30.25 - (x - 0.25)²)",
    ], 1.5, 4, 22),
  },
  {
    ...d(24), theme: "trigonometria", topic: "Soma de cossenos com raízes da unidade", difficulty: 4, tools: [],
    statement: [
      "Seja $z = \\cos\\frac\\pi7 + i\\,\\mathrm{sen}\\,\\frac\\pi7$. Pedem-se:",
      "a) Use a propriedade $z^k = \\cos\\frac{k\\pi}{7} + i\\,\\mathrm{sen}\\,\\frac{k\\pi}{7}$, $k \\in \\mathbb{N}$, para expressar $\\cos\\frac\\pi7$, $\\cos\\frac{3\\pi}{7}$ e $\\cos\\frac{5\\pi}{7}$ em função de $z$.",
      "b) Determine inteiros $a$ e $b$ tais que $\\frac ab = \\cos\\frac\\pi7 + \\cos\\frac{3\\pi}7 + \\cos\\frac{5\\pi}7$.",
    ],
    answerTex: "\\text{a) } \\cos\\tfrac{k\\pi}{7} = \\tfrac{z^{2k} + 1}{2z^k}\\ (k = 1, 3, 5);\\quad \\text{b) } a = 1,\\ b = 2",
    hint: "$\\cos\\theta = \\frac{z^k + z^{-k}}{2}$. Para a soma, use $z^7 = -1$ e a soma de uma PG.",
    solution: [
      "a) $\\cos\\frac{k\\pi}{7} = \\frac{z^k + z^{-k}}{2} = \\frac{z^{2k} + 1}{2z^k}$, com $k = 1$, $3$ e $5$.",
      "b) Como $z^7 = -1$, vale $z^{-k} = -z^{7-k}$. Então $2S = z - z^2 + z^3 - z^4 + z^5 - z^6$, uma PG de razão $-z$: $2S = \\frac{z(1 - z^6)}{1 + z} = \\frac{z - z^7}{1 + z} = \\frac{z + 1}{1 + z} = 1$.",
      "Logo $S = \\frac12$: $a = 1$ e $b = 2$ (ou qualquer par proporcional).",
    ],
  },
  {
    ...d(25), theme: "plana", topic: "Corda mínima numa reta (potência de ponto)", difficulty: 4, tools: [],
    statement: [
      "Uma reta $r$ separa um plano $\\pi$ em dois semiplanos $\\pi_1$ e $\\pi_2$. Considere pontos $A$ e $B$ tais que $A \\in \\pi_1$ e $B \\in \\pi_2$ de modo que $d(A, r) = 3$, $d(B, r) = 6$ e $d(A, B) = 15$. Uma circunferência contida em $\\pi$ passa pelos pontos $A$ e $B$ e encontra $r$ nos pontos $M$ e $N$. Determine a menor distância possível entre os pontos $M$ e $N$.",
    ],
    answerTex: "MN_{\\min} = 10\\sqrt2",
    hint: "Seja $P$ o ponto onde $\\overline{AB}$ corta $r$. Use a potência de $P$ em relação à circunferência.",
    solution: [
      "Por semelhança, $\\frac{PA}{PB} = \\frac36$, então $PA = 5$ e $PB = 10$.",
      "$P$ é interno à circunferência e fica entre $M$ e $N$: $PM \\cdot PN = PA \\cdot PB = 50$.",
      "Pela desigualdade das médias, $MN = PM + PN \\ge 2\\sqrt{50} = 10\\sqrt2$, com igualdade quando $PM = PN$ (dá para escolher a circunferência assim).",
    ],
  },
  {
    ...d(26), theme: "probabilidade", topic: "Distribuição hipergeométrica e identidade de Vandermonde", difficulty: 3, tools: [],
    statement: [
      "De uma caixa que contém $10$ bolas brancas e $6$ bolas pretas, são selecionadas ao acaso $k$ bolas.",
      "a) Qual a probabilidade de que exatamente $r$ bolas sejam brancas, nas condições $0 \\le k - r \\le 6$ e $0 \\le k \\le 10$.",
      "b) Use o item (a) para calcular a soma $\\displaystyle\\sum_{r=0}^{6} \\binom{10}{r}\\binom{6}{6-r}$.",
    ],
    answerTex: "\\text{a) } \\dfrac{\\binom{10}{r}\\binom{6}{k-r}}{\\binom{16}{k}};\\quad \\text{b) } \\binom{16}{6} = 8008",
    hint: "Escolha as $r$ brancas e as $k - r$ pretas. No item b, some as probabilidades de todos os $r$ possíveis com $k = 6$.",
    solution: [
      "a) Casos favoráveis $\\binom{10}{r}\\binom{6}{k-r}$ em $\\binom{16}{k}$: $P = \\dfrac{\\binom{10}{r}\\binom{6}{k-r}}{\\binom{16}{k}}$.",
      "b) Com $k = 6$, os valores $r = 0, \\ldots, 6$ cobrem todos os casos, e as probabilidades somam $1$.",
      "Logo $\\sum_{r=0}^{6} \\binom{10}{r}\\binom{6}{6-r} = \\binom{16}{6} = 8008$.",
    ],
  },
  {
    ...d(27), theme: "combinatoria", topic: "Pares com MMC dado", difficulty: 4, tools: [],
    statement: [
      "Quantos pares de números inteiros positivos $(A, B)$ existem cujo mínimo múltiplo comum é $126 \\times 10^3$? Para efeito de contagem, considerar $(A, B) \\equiv (B, A)$.",
    ],
    answerTex: "473",
    hint: "Fatore: $126\\,000 = 2^4 \\cdot 3^2 \\cdot 5^3 \\cdot 7$. Para cada primo, o maior dos dois expoentes tem de ser o do MMC.",
    solution: [
      "Para um primo de expoente $e$, os pares ordenados de expoentes com máximo $e$ são $2e + 1$.",
      "Pares ordenados: $9 \\cdot 5 \\cdot 7 \\cdot 3 = 945$. Só o par $(126\\,000, 126\\,000)$ tem $A = B$.",
      "Sem ordem: $\\frac{945 - 1}{2} + 1 = 473$.",
    ],
  },
  {
    ...d(28), theme: "espacial", topic: "Pirâmide cortada em três volumes iguais", difficulty: 3, tools: [],
    statement: [
      "A aresta lateral de uma pirâmide reta de base quadrada mede $13$ cm e a área do círculo inscrito na base mede $\\frac{25\\pi}{2}$ cm². Dois planos, $\\pi_1$ e $\\pi_2$, paralelos à base, decompõem a pirâmide em três sólidos de mesmo volume. Determine a altura de cada um desses sólidos.",
    ],
    answerTex: "4\\sqrt[3]{9},\\quad 4\\sqrt[3]{9}\\,(\\sqrt[3]{2} - 1),\\quad 12 - 4\\sqrt[3]{18} \\text{ (cm, do vértice para a base)}",
    hint: "Ache a altura $H$ da pirâmide. Depois, pirâmides semelhantes: o volume varia com o cubo da altura.",
    solution: [
      "Raio inscrito $\\frac{5}{\\sqrt2}$, lado $5\\sqrt2$ e meia diagonal $5$: $H = \\sqrt{13^2 - 5^2} = 12$.",
      "As pirâmides de cima com $\\frac13$ e $\\frac23$ do volume têm alturas $12\\sqrt[3]{\\tfrac13} = 4\\sqrt[3]{9}$ e $12\\sqrt[3]{\\tfrac23} = 4\\sqrt[3]{18}$.",
      "Alturas dos sólidos: $4\\sqrt[3]{9}$, $4\\sqrt[3]{18} - 4\\sqrt[3]{9} = 4\\sqrt[3]{9}(\\sqrt[3]{2} - 1)$ e $12 - 4\\sqrt[3]{18}$.",
    ],
  },
  {
    ...d(29), theme: "algebra", topic: "Menor grau com dois divisores", difficulty: 2, tools: [],
    statement: [
      "Seja $p(x)$ um polinômio não nulo. Se $x^3 - 4x^2 + 5x - 2$ e $x^3 - 5x^2 + 8x - 4$ são divisores de $p(x)$, determine o menor grau possível de $p(x)$.",
    ],
    answerTex: "4",
    hint: "Fatore os dois: ambos têm $x = 1$ e $x = 2$ como raízes.",
    solution: [
      "$x^3 - 4x^2 + 5x - 2 = (x - 1)^2(x - 2)$ e $x^3 - 5x^2 + 8x - 4 = (x - 1)(x - 2)^2$.",
      "$p$ tem de ser múltiplo do MMC $(x - 1)^2(x - 2)^2$: grau mínimo $4$.",
    ],
  },
  {
    ...d(30), theme: "analitica", topic: "Reta que divide a área do triângulo ao meio", difficulty: 3, tools: ["functions"],
    statement: [
      "No plano cartesiano são dados o ponto $P = (0, 3)$ e o triângulo de vértices $A = (0, 0)$, $B = (3, 0)$ e $C = (3, 2)$. Determine um ponto $N$ sobre o eixo dos $x$ de modo que a reta que passa por $P$ e $N$ divida o triângulo $ABC$ em duas regiões de mesma área.",
    ],
    answerTex: "N = \\left(\\tfrac{1 + \\sqrt{55}}{6},\\ 0\\right)",
    hint: "A área de $ABC$ é $3$. Com $N = (n, 0)$, a reta corta $\\overline{AC}$ ($y = \\frac{2x}{3}$) num ponto $Q$; a área de $ANQ$ deve ser $\\frac32$.",
    solution: [
      "Reta $PN$: $y = 3 - \\frac{3x}{n}$. Com $y = \\frac{2x}{3}$: $Q$ tem $y_Q = \\frac{6n}{2n + 9}$.",
      "Área de $ANQ$: $\\frac12 \\cdot n \\cdot \\frac{6n}{2n + 9} = \\frac32 \\Rightarrow 6n^2 - 2n - 9 = 0$.",
      "$n = \\frac{1 + \\sqrt{55}}{6} \\approx 1{,}40$, que fica entre $A$ e $B$.",
    ],
    solutionScene: fn(["y = 2x/3", "y = 3 - 3x/((1 + √(55))/6)"], 1.5, 1.2, 70),
  },
];
