/**
 * ITA 2001, 3º dia (matemática, prova de dezembro de 2000): 25 testes.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url; o texto foi
 * transcrito da resolução comentada do Objetivo, que reproduz a prova). Dicas e
 * resoluções feitas para o app; respostas conferidas com o Objetivo.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2001-3", exam: "ITA", year: 2001, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2001/3dia/ita2001_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2001-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "funcoes", topic: "Equação exponencial", difficulty: 2, tools: [],
    statement: [
      "Se $a \\in \\mathbb{R}$ é tal que $3y^2 - y + a = 0$ tem raiz dupla, então a solução da equação $3^{2x+1} - 3^x + a = 0$ é:",
    ],
    options: ["$\\log_2 6$", "$-\\log_2 6$", "$\\log_3 6$", "$-\\log_3 6$", "$1 - \\log_3 6$"],
    correct: 3,
    hint: "A segunda equação é a primeira com $y = 3^x$.",
    solution: [
      "Raiz dupla: $1 - 12a = 0 \\Rightarrow a = \\tfrac{1}{12}$, e a raiz é $y = \\tfrac{1}{6}$.",
      "$3^{2x+1} - 3^x + a = 3(3^x)^2 - 3^x + a$: então $3^x = \\tfrac{1}{6}$, ou seja, $x = \\log_3\\tfrac{1}{6} = -\\log_3 6$.",
    ],
  },
  {
    ...q(2), theme: "algebra", topic: "Raízes em PA", difficulty: 2, tools: [],
    statement: [
      "O valor da soma $a + b$ para que as raízes do polinômio $4x^4 - 20x^3 + ax^2 - 25x + b$ estejam em progressão aritmética de razão $1/2$ é:",
    ],
    options: ["$36$", "$41$", "$26$", "$-27$", "$-20$"],
    correct: 1,
    hint: "Raízes $r$, $r + \\tfrac{1}{2}$, $r + 1$, $r + \\tfrac{3}{2}$, com soma $\\tfrac{20}{4} = 5$.",
    solution: [
      "$4r + 3 = 5 \\Rightarrow r = \\tfrac{1}{2}$: raízes $\\tfrac{1}{2}, 1, \\tfrac{3}{2}, 2$ (confere com o coeficiente $-25$).",
      "$4x^4 - 20x^3 + ax^2 - 25x + b = 4(x - \\tfrac{1}{2})(x - 1)(x - \\tfrac{3}{2})(x - 2)$.",
      "$a = 4 \\cdot (\\text{soma dos produtos dois a dois}) = 4 \\cdot \\tfrac{35}{4} = 35$ e $b = 4 \\cdot \\tfrac{1}{2} \\cdot 1 \\cdot \\tfrac{3}{2} \\cdot 2 = 6$.",
      "$a + b = 41$.",
    ],
  },
  {
    ...q(3), theme: "algebra", topic: "Argumento de complexo", difficulty: 2, tools: [],
    statement: [
      "Se $z = 1 + i\\sqrt{3}$, $z \\cdot \\bar w = 1$ e $\\alpha \\in [0, 2\\pi]$ é um argumento de $z \\cdot w$, então $\\alpha$ é igual a:",
    ],
    options: ["$\\dfrac{\\pi}{3}$", "$\\pi$", "$\\dfrac{2\\pi}{3}$", "$\\dfrac{5\\pi}{3}$", "$\\dfrac{3\\pi}{2}$"],
    correct: 2,
    hint: "$\\bar w = 1/z$, então $w = 1/\\bar z$ e $zw = z/\\bar z$.",
    solution: [
      "$z = 2\\,\\text{cis}\\,\\tfrac{\\pi}{3}$ e $zw = \\dfrac{z}{\\bar z} = \\text{cis}\\,\\tfrac{2\\pi}{3}$.",
      "Logo $\\alpha = \\tfrac{2\\pi}{3}$ (de fato $zw = -\\tfrac{1}{2} + \\tfrac{\\sqrt{3}}{2}i$).",
    ],
  },
  {
    ...q(4), theme: "trigonometria", topic: "Complexo com argumento dado", difficulty: 2, tools: [],
    statement: [
      "O número complexo $z = \\dfrac{1 - \\cos a}{\\text{sen}\\,a\\cos a} + i\\,\\dfrac{1 - 2\\cos a + 2\\,\\text{sen}\\,a}{\\text{sen}\\,2a}$, $a \\in \\left]0, \\dfrac{\\pi}{2}\\right[$, tem argumento $\\dfrac{\\pi}{4}$. Neste caso, $a$ é igual a:",
    ],
    options: ["$\\dfrac{\\pi}{6}$", "$\\dfrac{\\pi}{3}$", "$\\dfrac{\\pi}{4}$", "$\\dfrac{\\pi}{5}$", "$\\dfrac{\\pi}{9}$"],
    correct: 0,
    hint: "Argumento $\\pi/4$: parte real e parte imaginária iguais e positivas. Use $\\text{sen}\\,2a = 2\\,\\text{sen}\\,a\\cos a$.",
    solution: [
      "$\\dfrac{1 - \\cos a}{\\text{sen}\\,a\\cos a} = \\dfrac{2(1 - \\cos a)}{\\text{sen}\\,2a}$, então basta $2 - 2\\cos a = 1 - 2\\cos a + 2\\,\\text{sen}\\,a$.",
      "$\\text{sen}\\,a = \\tfrac{1}{2} \\Rightarrow a = \\tfrac{\\pi}{6}$ (e a parte real é positiva).",
    ],
  },
  {
    ...q(5), theme: "plana", topic: "Triângulos medianos em PG", difficulty: 2, tools: [],
    statement: [
      "Um triângulo tem lados medindo 3, 4 e 5 centímetros. A partir dele, constrói-se uma seqüência de triângulos do seguinte modo: os pontos médios dos lados de um triângulo são os vértices do seguinte. Dentre as alternativas abaixo, o valor em centímetros quadrados que está mais próximo da soma das áreas dos 78 primeiros triângulos assim construídos, incluindo o triângulo inicial, é:",
    ],
    options: ["$8$", "$9$", "$10$", "$11$", "$12$"],
    correct: 0,
    hint: "Cada triângulo tem $1/4$ da área do anterior.",
    solution: [
      "Áreas: $6, \\tfrac{6}{4}, \\tfrac{6}{16}, \\ldots$, PG de razão $\\tfrac{1}{4}$.",
      "A soma infinita é $\\dfrac{6}{1 - 1/4} = 8$, e 78 termos já estão praticamente nela: resposta $8$.",
    ],
  },
  {
    ...q(6), theme: "combinatoria", topic: "Binômio e arranjos", difficulty: 1, tools: [],
    statement: [
      "Sabendo que é de $1024$ a soma dos coeficientes do polinômio em $x$ e $y$, obtido pelo desenvolvimento do binômio $(x + y)^m$, temos que o número de arranjos sem repetição de $m$ elementos, tomados 2 a 2, é:",
    ],
    options: ["$80$", "$90$", "$70$", "$100$", "$60$"],
    correct: 1,
    hint: "A soma dos coeficientes é o valor em $x = y = 1$.",
    solution: [
      "$2^m = 1024 \\Rightarrow m = 10$. $A_{10,2} = 10 \\cdot 9 = 90$.",
    ],
  },
  {
    ...q(7), theme: "combinatoria", topic: "Binomiais centrais", difficulty: 2, tools: [],
    statement: [
      "A respeito das combinações $a_n = \\dbinom{2n}{n}$ e $b_n = \\dbinom{2n}{n - 1}$, temos que, para cada $n = 1, 2, 3, \\ldots$, a diferença $a_n - b_n$ é igual a:",
    ],
    options: ["$\\dfrac{n!}{n + 1}a_n$", "$\\dfrac{2n}{n + 1}a_n$", "$\\dfrac{n}{n + 1}a_n$", "$\\dfrac{2}{n + 1}a_n$", "$\\dfrac{1}{n + 1}a_n$"],
    correct: 4,
    hint: "Compare $b_n$ com $a_n$: $\\dbinom{2n}{n - 1} = \\dbinom{2n}{n} \\cdot \\dfrac{n}{n + 1}$.",
    solution: [
      "$b_n = \\dfrac{(2n)!}{(n - 1)!\\,(n + 1)!} = \\dfrac{(2n)!}{n!\\,n!} \\cdot \\dfrac{n}{n + 1} = \\dfrac{n}{n + 1}a_n$.",
      "$a_n - b_n = \\left(1 - \\dfrac{n}{n + 1}\\right)a_n = \\dfrac{1}{n + 1}a_n$ (o número de Catalan).",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Matrizes simétricas", difficulty: 2, tools: [],
    statement: [
      "Sejam $A$ e $B$ matrizes $n \\times n$, e $B$ uma matriz simétrica. Dadas as afirmações:",
      "(I) $AB + BA^T$ é simétrica.",
      "(II) $(A + A^T + B)$ é simétrica.",
      "(III) $ABA^T$ é simétrica.",
      "temos que:",
    ],
    options: [
      "apenas (I) é verdadeira.",
      "apenas (II) é verdadeira.",
      "apenas (III) é verdadeira.",
      "apenas (I) e (III) são verdadeiras.",
      "todas as afirmações são verdadeiras.",
    ],
    correct: 4,
    hint: "Transponha cada expressão usando $(XY)^T = Y^TX^T$ e $B^T = B$.",
    solution: [
      "(I) $(AB + BA^T)^T = B^TA^T + AB^T = BA^T + AB$. Verdadeira.",
      "(II) $(A + A^T + B)^T = A^T + A + B$. Verdadeira.",
      "(III) $(ABA^T)^T = AB^TA^T = ABA^T$. Verdadeira.",
    ],
  },
  {
    ...q(9), theme: "algebra", topic: "Matriz inversa", difficulty: 3, tools: [],
    statement: [
      "Considere a matriz $A = \\begin{bmatrix} 1 & 1 & 1 & 1 \\\\ 1 & 2 & 3 & 4 \\\\ 1 & 4 & 9 & 16 \\\\ 1 & 8 & 27 & 64 \\end{bmatrix}$.",
      "A soma dos elementos da primeira coluna da matriz inversa de $A$ é:",
    ],
    options: ["$1$", "$2$", "$3$", "$4$", "$5$"],
    correct: 0,
    hint: "A primeira linha de $A$ só tem 1. Olhe a entrada $(1, 1)$ de $AA^{-1} = I$.",
    solution: [
      "A entrada $(1, 1)$ de $AA^{-1}$ é a primeira linha de $A$ vezes a primeira coluna de $A^{-1}$.",
      "Como a primeira linha de $A$ é $(1, 1, 1, 1)$, esse produto é a soma da primeira coluna de $A^{-1}$, e vale $I_{11} = 1$.",
    ],
  },
  {
    ...q(10), theme: "trigonometria", topic: "Equação no triângulo retângulo", difficulty: 3, tools: [],
    statement: [
      "Sendo $\\alpha$ e $\\beta$ os ângulos agudos de um triângulo retângulo, e sabendo que $\\text{sen}^2 2\\beta - 2\\cos 2\\beta = 0$, então $\\text{sen}\\,\\alpha$ é igual a:",
    ],
    options: ["$\\dfrac{\\sqrt{2}}{2}$", "$\\dfrac{\\sqrt[4]{2}}{2}$", "$\\dfrac{\\sqrt[4]{8}}{2}$", "$\\dfrac{\\sqrt[4]{8}}{4}$", "zero"],
    correct: 2,
    hint: "$\\text{sen}\\,\\alpha = \\cos\\beta$. Resolva a equação em $c = \\cos 2\\beta$.",
    solution: [
      "$1 - c^2 - 2c = 0 \\Rightarrow c = -1 + \\sqrt{2}$ (a outra raiz é menor que $-1$).",
      "$2\\cos^2\\beta - 1 = \\sqrt{2} - 1 \\Rightarrow \\cos^2\\beta = \\tfrac{\\sqrt{2}}{2} \\Rightarrow \\cos^4\\beta = \\tfrac{1}{2}$.",
      "$\\text{sen}\\,\\alpha = \\cos\\beta = 2^{-1/4} = \\dfrac{\\sqrt[4]{8}}{2}$.",
    ],
  },
  {
    ...q(11), theme: "espacial", topic: "Volume do cone", difficulty: 2, tools: [],
    statement: [
      "O raio da base de um cone circular reto é igual à média aritmética da altura e a geratriz do cone. Sabendo-se que o volume do cone é $128\\pi$ m³, temos que o raio da base e a altura do cone medem, respectivamente, em metros:",
    ],
    options: ["9 e 8", "8 e 6", "8 e 7", "9 e 6", "10 e 8"],
    correct: 1,
    hint: "$g = 2R - h$; use Pitágoras $R^2 + h^2 = g^2$.",
    solution: [
      "$R^2 + h^2 = (2R - h)^2 = 4R^2 - 4Rh + h^2 \\Rightarrow h = \\tfrac{3R}{4}$.",
      "$\\tfrac{1}{3}\\pi R^2 \\cdot \\tfrac{3R}{4} = 128\\pi \\Rightarrow R^3 = 512 \\Rightarrow R = 8$, $h = 6$.",
    ],
  },
  {
    ...q(12), theme: "plana", topic: "Número de diagonais", difficulty: 2, tools: [],
    statement: [
      "De dois polígonos convexos, um tem a mais que o outro 6 lados e 39 diagonais. Então, a soma total dos números de vértices e de diagonais dos dois polígonos é igual a:",
    ],
    options: ["$63$", "$65$", "$66$", "$70$", "$77$"],
    correct: 1,
    hint: "$d(n) = \\dfrac{n(n - 3)}{2}$. Escreva $d(n + 6) - d(n) = 39$.",
    solution: [
      "$\\dfrac{(n + 6)(n + 3) - n(n - 3)}{2} = 39 \\Rightarrow 12n + 18 = 78 \\Rightarrow n = 5$.",
      "Polígonos de 5 e 11 lados, com 5 e 44 diagonais: $5 + 11 + 5 + 44 = 65$.",
    ],
  },
  {
    ...q(13), theme: "analitica", topic: "Lugar geométrico: hipérbole", difficulty: 3, tools: ["functions"],
    statement: [
      "Seja o ponto $A = (r, 0)$, $r > 0$. O lugar geométrico dos pontos $P = (x, y)$ tais que é de $3r^2$ a diferença entre o quadrado da distância de $P$ a $A$ e o dobro do quadrado da distância de $P$ à reta $y = -r$, é:",
    ],
    options: [
      "uma circunferência centrada em $(r, -2r)$ com raio $r$.",
      "uma elipse centrada em $(r, -2r)$ com semi-eixos valendo $r$ e $2r$.",
      "uma parábola com vértice em $(r, -r)$.",
      "duas retas paralelas distando $r\\sqrt{3}$ uma da outra.",
      "uma hipérbole centrada em $(r, -2r)$ com semi-eixos valendo $r$.",
    ],
    correct: 4,
    hint: "$d(P, A)^2 = (x - r)^2 + y^2$ e $d(P, \\text{reta})^2 = (y + r)^2$. Complete quadrados.",
    solution: [
      "$(x - r)^2 + y^2 - 2(y + r)^2 = 3r^2 \\iff (x - r)^2 - (y^2 + 4ry + 4r^2) = r^2$.",
      "$(x - r)^2 - (y + 2r)^2 = r^2$: hipérbole equilátera de centro $(r, -2r)$ e semi-eixos $r$.",
    ],
    solutionScene: fn(["-2 + √((x - 1)^2 - 1)", "-2 - √((x - 1)^2 - 1)"], 1, -2, 45),
  },
  {
    ...q(14), theme: "algebra", topic: "Álgebra de conjuntos", difficulty: 3, tools: [],
    statement: [
      "Sejam $X$, $Y$ e $Z$ subconjuntos próprios de $\\mathbb{R}$, não-vazios. Com respeito às afirmações:",
      "(I) $X \\cap \\{[Y \\cap (X \\cup Y)^c] \\cup [X \\cup (X^c \\cap Y^c)^c]\\} = X$.",
      "(II) Se $Z \\subset X$ então $(Z \\cup Y) \\cup [X \\cup (Z^c \\cap Y)] = X \\cup Y$.",
      "(III) Se $(X \\cup Y)^c \\subset Z$ então $Z^c \\subset X$.",
      "temos que:",
    ],
    options: [
      "apenas (I) é verdadeira.",
      "apenas (I) e (II) são verdadeiras.",
      "apenas (I) e (III) são verdadeiras.",
      "apenas (II) e (III) são verdadeiras.",
      "todas são verdadeiras.",
    ],
    correct: 1,
    hint: "Use De Morgan: $(X^c \\cap Y^c)^c = X \\cup Y$. Para III, tente conjuntos pequenos.",
    solution: [
      "(I) $Y \\cap (X \\cup Y)^c = \\emptyset$ e $X \\cup (X \\cup Y) = X \\cup Y$; então fica $X \\cap (X \\cup Y) = X$. Verdadeira.",
      "(II) Como $Z \\subset X$ e $Z^c \\cap Y \\subset Y$, a união é $X \\cup Y$. Verdadeira.",
      "(III) $X = \\{1\\}$, $Y = \\{2\\}$, $Z = \\mathbb{R} \\setminus \\{1, 2\\}$: vale a hipótese, mas $Z^c = \\{1, 2\\} \\not\\subset X$. Falsa.",
    ],
  },
  {
    ...q(15), theme: "funcoes", topic: "Indução e equação funcional", difficulty: 4, tools: [],
    statement: [
      "Se $f: ]0, 1[ \\to \\mathbb{R}$ é tal que, $\\forall x \\in ]0, 1[$, $|f(x)| < \\dfrac{1}{2}$ e $f(x) = \\dfrac{1}{4}\\left(f\\left(\\dfrac{x}{2}\\right) + f\\left(\\dfrac{x + 1}{2}\\right)\\right)$, então a desigualdade válida para qualquer $n = 1, 2, 3, \\ldots$ e $0 < x < 1$ é:",
    ],
    options: [
      "$|f(x)| + \\dfrac{1}{2^n} < \\dfrac{1}{2}$",
      "$\\dfrac{1}{2^n} \\le |f(x)| \\le \\dfrac{1}{2}$",
      "$\\dfrac{1}{2^{n+1}} < |f(x)| < \\dfrac{1}{2}$",
      "$|f(x)| > \\dfrac{1}{2^n}$",
      "$|f(x)| < \\dfrac{1}{2^n}$",
    ],
    correct: 4,
    hint: "$\\frac{x}{2}$ e $\\frac{x + 1}{2}$ também estão em $]0, 1[$. Se $|f| < c$ em todo o intervalo, o que a equação diz sobre $|f(x)|$?",
    solution: [
      "Se $|f| < c$ em $]0, 1[$, então $|f(x)| \\le \\tfrac{1}{4}(c + c) < \\tfrac{c}{2}$.",
      "Partindo de $c = \\tfrac{1}{2}$, por indução $|f(x)| < \\tfrac{1}{2^n}$ para todo $n \\ge 1$.",
      "(Na verdade isso força $f \\equiv 0$, o que também derruba as alternativas a, b, c e d.)",
    ],
  },
  {
    ...q(16), theme: "trigonometria", topic: "Soma de arcos tangentes", difficulty: 3, tools: [],
    statement: [
      "Considere as funções $f(x) = \\dfrac{5 + 7^x}{4}$, $g(x) = \\dfrac{5 - 7^x}{4}$ e $h(x) = \\text{arctg}\\,x$.",
      "Se $a$ é tal que $h(f(a)) + h(g(a)) = \\dfrac{\\pi}{4}$, então $f(a) - g(a)$ vale:",
    ],
    options: ["$0$", "$1$", "$\\dfrac{7}{4}$", "$\\dfrac{7}{2}$", "$7$"],
    correct: 3,
    hint: "Aplique a tangente: $\\dfrac{f + g}{1 - fg} = 1$.",
    solution: [
      "$f + g = \\tfrac{10}{4}$ e $fg = \\dfrac{25 - 49^a}{16}$.",
      "$\\dfrac{5/2}{1 - \\frac{25 - 49^a}{16}} = 1 \\Rightarrow \\dfrac{49^a - 9}{16} = \\dfrac{5}{2} \\Rightarrow 49^a = 49 \\Rightarrow a = 1$.",
      "$f(1) - g(1) = \\dfrac{2 \\cdot 7}{4} = \\dfrac{7}{2}$.",
    ],
  },
  {
    ...q(17), theme: "funcoes", topic: "Domínio e sinal com parâmetro", difficulty: 3, tools: [],
    statement: [
      "O conjunto de todos os valores de $m$ para os quais a função $f(x) = \\dfrac{x^2 + (2m + 3)x + (m^2 + 3)}{\\sqrt{x^2 + (2m + 1)x + (m^2 + 2)}}$ está definida e é não-negativa para todo $x$ real é:",
    ],
    options: ["$\\left[\\dfrac{1}{4}, \\dfrac{7}{4}\\right[$", "$\\left]\\dfrac{1}{4}, \\infty\\right[$", "$\\left]0, \\dfrac{7}{4}\\right[$", "$\\left]-\\infty, \\dfrac{1}{4}\\right]$", "$\\left]\\dfrac{1}{4}, \\dfrac{7}{4}\\right[$"],
    correct: 3,
    hint: "O radicando deve ser positivo para todo $x$ ($\\Delta < 0$) e o numerador não negativo para todo $x$ ($\\Delta \\le 0$).",
    solution: [
      "Numerador: $\\Delta = (2m + 3)^2 - 4(m^2 + 3) = 12m - 3 \\le 0 \\iff m \\le \\tfrac{1}{4}$.",
      "Radicando: $\\Delta = (2m + 1)^2 - 4(m^2 + 2) = 4m - 7 < 0 \\iff m < \\tfrac{7}{4}$.",
      "Os dois juntos: $m \\le \\tfrac{1}{4}$.",
    ],
  },
  {
    ...q(18), theme: "trigonometria", topic: "Potência de complexo", difficulty: 2, tools: [],
    statement: [
      "A parte imaginária de $((1 + \\cos 2x) + i\\,\\text{sen}\\,2x)^k$, $k$ inteiro positivo, $x$ real, é",
    ],
    options: [
      "$2 \\cdot \\text{sen}^k x \\cdot \\cos^k x$",
      "$\\text{sen}^k x \\cdot \\cos^k x$",
      "$2^k \\cdot \\text{sen}\\,kx \\cdot \\cos^k x$",
      "$2^k \\cdot \\text{sen}^k x \\cdot \\cos^k x$",
      "$\\text{sen}\\,kx \\cdot \\cos^k x$",
    ],
    correct: 2,
    hint: "$1 + \\cos 2x = 2\\cos^2 x$ e $\\text{sen}\\,2x = 2\\,\\text{sen}\\,x\\cos x$.",
    solution: [
      "A base é $2\\cos x(\\cos x + i\\,\\text{sen}\\,x)$.",
      "Pela fórmula de De Moivre: $2^k\\cos^k x\\,(\\cos kx + i\\,\\text{sen}\\,kx)$. Parte imaginária: $2^k\\,\\text{sen}\\,kx\\cos^k x$.",
    ],
  },
  {
    ...q(19), theme: "algebra", topic: "Raízes complexas múltiplas", difficulty: 2, tools: [],
    statement: [
      "O polinômio com coeficientes reais $P(x) = x^5 + a_4x^4 + a_3x^3 + a_2x^2 + a_1x + a_0$ tem duas raízes distintas, cada uma delas com multiplicidade 2, e duas de suas raízes são $2$ e $i$. Então, a soma dos coeficientes é igual a:",
    ],
    options: ["$-4$", "$-6$", "$-1$", "$1$", "$4$"],
    correct: 0,
    hint: "$-i$ também é raiz, com a mesma multiplicidade de $i$. A soma dos coeficientes é $P(1)$.",
    solution: [
      "Coeficientes reais: $i$ e $-i$ são as raízes duplas, e $2$ é simples. $P(x) = (x - 2)(x^2 + 1)^2$.",
      "$P(1) = (-1) \\cdot 4 = -4$.",
    ],
  },
  {
    ...q(20), theme: "algebra", topic: "Sistema homogêneo com logaritmos", difficulty: 3, tools: [],
    statement: [
      "Seja $m \\in \\mathbb{R}$, $m > 0$. Considere o sistema $\\begin{cases} 2x - (\\log_4 m)y + 5z = 0 \\\\ (\\log_2 m)x + y - 2z = 0 \\\\ x + y - (\\log_2 m^2)z = 0 \\end{cases}$",
      "O produto dos valores de $m$ para os quais o sistema admite solução não-trivial é:",
    ],
    options: ["$1$", "$2$", "$4$", "$8$", "$2\\log_2 5$"],
    correct: 0,
    hint: "Com $t = \\log_2 m$: $\\log_4 m = t/2$ e $\\log_2 m^2 = 2t$. Solução não trivial exige determinante zero.",
    solution: [
      "$\\begin{vmatrix} 2 & -t/2 & 5 \\\\ t & 1 & -2 \\\\ 1 & 1 & -2t \\end{vmatrix} = -t^3 + 2t - 1 = 0 \\iff t^3 - 2t + 1 = 0$.",
      "Raízes reais: $t = 1$ e $t = \\frac{-1 \\pm \\sqrt{5}}{2}$, com soma $0$ (Girard).",
      "$\\log_2(m_1m_2m_3) = t_1 + t_2 + t_3 = 0 \\Rightarrow m_1m_2m_3 = 1$.",
    ],
  },
  {
    ...q(21), theme: "combinatoria", topic: "Princípio multiplicativo", difficulty: 2, tools: [],
    statement: [
      "Considere os números de 2 a 6 algarismos distintos formados utilizando-se apenas 1, 2, 4, 5, 7 e 8. Quantos destes números são ímpares e começam com um dígito par?",
    ],
    options: ["$375$", "$465$", "$545$", "$585$", "$625$"],
    correct: 3,
    hint: "Primeiro dígito: 3 pares; último: 3 ímpares; o meio usa os 4 algarismos que sobram.",
    solution: [
      "Com $k$ algarismos: $3 \\cdot 3 \\cdot A_{4, k-2}$.",
      "$k = 2$: $9$; $k = 3$: $36$; $k = 4$: $108$; $k = 5$: $216$; $k = 6$: $216$.",
      "Total: $585$.",
    ],
  },
  {
    ...q(22), theme: "funcoes", topic: "Soma alternada de logaritmos", difficulty: 3, tools: [],
    statement: [
      "Sendo dado $\\ln\\left(2\\sqrt{4}\\sqrt[3]{6}\\sqrt[4]{8}\\cdots\\sqrt[n]{2n}\\right) = a_n$ e $\\ln\\left(\\sqrt{2}\\sqrt[3]{3}\\sqrt[4]{4}\\cdots\\sqrt[2n]{2n}\\right) = b_n$, então, $\\dfrac{\\ln 2}{2} - \\dfrac{\\ln 3}{3} + \\dfrac{\\ln 4}{4} - \\dfrac{\\ln 5}{5} + \\cdots + \\dfrac{\\ln 2n}{2n}$ é igual a:",
    ],
    options: ["$a_n - 2b_n$", "$2a_n - b_n$", "$a_n - b_n$", "$b_n - a_n$", "$a_n + b_n$"],
    correct: 2,
    hint: "$a_n = \\sum_{k=1}^{n}\\frac{\\ln 2k}{k} = 2\\sum_{k=1}^{n}\\frac{\\ln 2k}{2k}$: o dobro da soma dos termos pares.",
    solution: [
      "$b_n = \\displaystyle\\sum_{j=2}^{2n}\\dfrac{\\ln j}{j}$ (pares e ímpares) e $a_n = 2\\displaystyle\\sum_{k=1}^{n}\\dfrac{\\ln 2k}{2k}$ (o dobro dos pares).",
      "A soma alternada é (pares) − (ímpares) = 2·(pares) − (todos) $= a_n - b_n$.",
    ],
  },
  {
    ...q(23), theme: "espacial", topic: "Pirâmide quadrangular", difficulty: 2, tools: [],
    statement: [
      "A razão entre a área da base de uma pirâmide regular de base quadrada e a área de uma das faces é 2. Sabendo que o volume da pirâmide é de 12 m³, temos que a altura da pirâmide mede (em metros):",
    ],
    options: ["$1$", "$2$", "$3$", "$4$", "$5$"],
    correct: 2,
    hint: "Com lado $2a$ e apótema da face $g$: $\\dfrac{4a^2}{a g} = 2$.",
    solution: [
      "$\\dfrac{(2a)^2}{\\frac{1}{2} \\cdot 2a \\cdot g} = 2 \\Rightarrow g = 2a$. Então $h^2 = g^2 - a^2 = 3a^2$.",
      "$V = \\tfrac{1}{3}(2a)^2 h = 12 \\Rightarrow a^2 h = 9$. Com $a^2 = \\tfrac{h^2}{3}$: $h^3 = 27$, $h = 3$.",
    ],
  },
  {
    ...q(24), theme: "plana", topic: "Trapézio circunscritível", difficulty: 3, tools: [],
    statement: [
      "Num trapézio retângulo circunscritível, a soma dos dois lados paralelos é igual a 18 cm e a diferença dos dois outros lados é igual a 2 cm. Se $r$ é o raio da circunferência inscrita e $a$ é o comprimento do menor lado do trapézio, então a soma $a + r$ (em cm) é igual a:",
    ],
    options: ["$12$", "$11$", "$10$", "$9$", "$8$"],
    correct: 2,
    hint: "Circunscritível: soma das bases = soma dos outros dois lados. A altura (lado perpendicular) é $2r$.",
    solution: [
      "Lados não paralelos: $2r$ e $2r + 2$, com soma $18$: $r = 4$. O lado oblíquo mede $10$ e a altura $8$.",
      "Projeção do lado oblíquo: $\\sqrt{100 - 64} = 6$. Bases $b$ e $b + 6$ com soma $18$: $b = 6$.",
      "O menor lado é a base menor, $a = 6$ (os outros medem $8$, $10$, $12$). $a + r = 10$.",
    ],
  },
  {
    ...q(25), theme: "analitica", topic: "Tangente à elipse", difficulty: 3, tools: ["functions"],
    statement: [
      "O coeficiente angular da reta tangente à elipse $\\dfrac{x^2}{16} + \\dfrac{y^2}{9} = 1$ no primeiro quadrante e que corta o eixo das abcissas no ponto $P = (8, 0)$ é:",
    ],
    options: ["$-\\dfrac{\\sqrt{3}}{3}$", "$-\\dfrac{1}{2}$", "$-\\dfrac{\\sqrt{2}}{3}$", "$-\\dfrac{\\sqrt{3}}{4}$", "$-\\dfrac{\\sqrt{2}}{4}$"],
    correct: 3,
    hint: "A reta $y = m(x - 8)$ é tangente quando a equação de interseção tem $\\Delta = 0$.",
    solution: [
      "$9x^2 + 16m^2(x - 8)^2 = 144 \\iff (9 + 16m^2)x^2 - 256m^2x + 1024m^2 - 144 = 0$.",
      "$\\Delta = 0 \\iff 256^2m^4 - 4(9 + 16m^2)(1024m^2 - 144) = 0 \\iff 16m^2 = 3$.",
      "Tangente no primeiro quadrante: $m < 0$, então $m = -\\dfrac{\\sqrt{3}}{4}$ (ponto de tangência $(2, \\tfrac{3\\sqrt{3}}{2})$).",
    ],
    solutionScene: fn(["0.75√(16 - x^2)", "-0.75√(16 - x^2)", "-(√(3)/4)*(x - 8)"], 2, 1, 40),
  },
];
