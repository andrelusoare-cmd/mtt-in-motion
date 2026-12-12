/**
 * ITA 2003, 3º dia (matemática, prova de dezembro de 2002): testes 1 a 20 e
 * discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url; o texto foi
 * transcrito da resolução comentada do Objetivo, que reproduz a prova, e
 * conferido na imagem onde o PDF perde expoentes e radicais). Dicas e
 * resoluções feitas para o app; respostas conferidas com o Objetivo.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2003-3", exam: "ITA", year: 2003, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2003/3dia/ita2003_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2003-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Conjugado, módulo e argumento", difficulty: 3, tools: [],
    statement: [
      "Seja $z \\in \\mathbb{C}$. Das seguintes afirmações independentes:",
      "I. Se $w = \\dfrac{2iz^2 + 5\\bar z - i}{1 + 3\\bar z^2 + 2iz + 3|z|^2 + 2|z|}$, então $\\bar w = \\dfrac{-2i\\bar z^2 + 5z + i}{1 + 3z^2 - 2i\\bar z + 3|\\bar z|^2 + 2|z|}$.",
      "II. Se $z \\ne 0$ e $w = \\dfrac{2iz + 3i + 3}{(1 + 2i)z}$, então $|w| \\le \\dfrac{2|z| + 3\\sqrt{2}}{\\sqrt{5}\\,|z|}$.",
      "III. Se $w = \\dfrac{(1 + i)z^2}{4\\sqrt{3} + 4i}$, então $2\\arg z + \\dfrac{\\pi}{12}$ é um argumento de $w$.",
      "é (são) verdadeira(s):",
    ],
    options: ["todas.", "apenas I e II.", "apenas II e III.", "apenas I e III.", "apenas II."],
    correct: 0,
    hint: "I: o conjugado de um quociente é o quociente dos conjugados. II: desigualdade triangular. III: argumentos somam no produto e subtraem no quociente.",
    solution: [
      "I: conjugando termo a termo, $\\overline{2iz^2} = -2i\\bar z^2$, $\\overline{5\\bar z} = 5z$, $\\overline{2iz} = -2i\\bar z$, e os módulos são reais. Verdadeira.",
      "II: $|2iz + 3(1 + i)| \\le 2|z| + 3\\sqrt{2}$ e $|(1 + 2i)z| = \\sqrt{5}\\,|z|$. Verdadeira.",
      "III: $\\arg w = \\arg(1 + i) + 2\\arg z - \\arg(4\\sqrt{3} + 4i) = \\dfrac{\\pi}{4} + 2\\arg z - \\dfrac{\\pi}{6} = 2\\arg z + \\dfrac{\\pi}{12}$. Verdadeira.",
    ],
  },
  {
    ...q(2), theme: "trigonometria", topic: "PA com senos", difficulty: 2, tools: [],
    statement: [
      "O valor de $y^2 - xz$ para o qual os números $\\text{sen}\\,\\dfrac{\\pi}{12}$, $x$, $y$, $z$ e $\\text{sen}\\,75^\\circ$, nesta ordem, formam uma progressão aritmética, é:",
    ],
    options: ["$3^{-4}$", "$2^{-6}$", "$6^{-2}$", "$2^{-5}$", "$\\dfrac{2 - \\sqrt{3}}{4}$"],
    correct: 3,
    hint: "Numa PA de 5 termos, $y$ é a média dos extremos e $y^2 - xz = r^2$, onde $r$ é a razão.",
    solution: [
      "$x = y - r$ e $z = y + r$, então $y^2 - xz = r^2$.",
      "$4r = \\text{sen}\\,75^\\circ - \\text{sen}\\,15^\\circ = 2\\cos 45^\\circ\\,\\text{sen}\\,30^\\circ = \\dfrac{\\sqrt{2}}{2}$, logo $r = \\dfrac{\\sqrt{2}}{8}$.",
      "$r^2 = \\dfrac{2}{64} = \\dfrac{1}{32} = 2^{-5}$.",
    ],
  },
  {
    ...q(3), theme: "funcoes", topic: "Equação exponencial", difficulty: 3, tools: [],
    statement: [
      "Considere a função $f: \\mathbb{Z} \\setminus \\{0\\} \\to \\mathbb{R}$, $f(x) = \\sqrt{3^{x-2}}\\,(9^{2x+1})^{1/(2x)} - (3^{2x+5})^{1/x} + 1$.",
      "A soma de todos os valores de $x$ para os quais a equação $y^2 + 2y + f(x) = 0$ tem raiz dupla é:",
    ],
    options: ["$0$", "$1$", "$2$", "$4$", "$6$"],
    correct: 2,
    hint: "Raiz dupla: $\\Delta = 4 - 4f(x) = 0$, ou seja, $f(x) = 1$. Escreva tudo como potência de $3$.",
    solution: [
      "$f(x) = 1 \\iff 3^{\\frac{x - 2}{2}} \\cdot 3^{\\frac{2x + 1}{x}} = 3^{\\frac{2x + 5}{x}}$.",
      "$\\dfrac{x - 2}{2} = \\dfrac{2x + 5 - 2x - 1}{x} = \\dfrac{4}{x} \\iff x^2 - 2x - 8 = 0 \\iff x = 4$ ou $x = -2$.",
      "Os dois são inteiros não nulos. Soma: $2$.",
    ],
  },
  {
    ...q(4), theme: "funcoes", topic: "Equação funcional exponencial", difficulty: 3, tools: [],
    statement: [
      "Considere uma função $f: \\mathbb{R} \\to \\mathbb{R}$ não-constante e tal que $f(x + y) = f(x)f(y)$, $\\forall x, y \\in \\mathbb{R}$.",
      "Das afirmações:",
      "I. $f(x) > 0$, $\\forall x \\in \\mathbb{R}$.",
      "II. $f(nx) = [f(x)]^n$, $\\forall x \\in \\mathbb{R}$, $\\forall n \\in \\mathbb{N}^*$.",
      "III. $f$ é par.",
      "é (são) verdadeira(s):",
    ],
    options: ["apenas I e II.", "apenas II e III.", "apenas I e III.", "todas.", "nenhuma."],
    correct: 0,
    hint: "Escreva $f(x) = f(x/2)^2$. Se $f$ se anulasse em algum ponto, ela seria identicamente nula.",
    solution: [
      "Se $f(a) = 0$, então $f(x) = f(a)f(x - a) = 0$ para todo $x$, e $f$ seria constante. Logo $f(x) = [f(x/2)]^2 > 0$: I verdadeira.",
      "II: por indução, $f((k + 1)x) = f(kx)f(x) = [f(x)]^{k+1}$. Verdadeira.",
      "III: $f(0) = 1$ e $f(-x) = 1/f(x)$. Se $f$ fosse par, $f(x)^2 = 1$, ou seja, $f \\equiv 1$ (constante). Falsa.",
    ],
  },
  {
    ...q(5), theme: "algebra", topic: "Polinômio com coeficientes em PG", difficulty: 3, tools: [],
    statement: [
      "Considere o polinômio $P(x) = 2x + a_2x^2 + \\cdots + a_nx^n$, cujos coeficientes $2, a_2, \\ldots, a_n$ formam, nesta ordem, uma progressão geométrica de razão $q > 0$. Sabendo que $-\\dfrac{1}{2}$ é uma raiz de $P$ e que $P(2) = 5460$, tem-se que o valor de $\\dfrac{n^2 - q^3}{q^4}$ é igual a:",
    ],
    options: ["$\\dfrac{5}{4}$", "$\\dfrac{3}{2}$", "$\\dfrac{7}{4}$", "$\\dfrac{11}{6}$", "$\\dfrac{15}{8}$"],
    correct: 2,
    hint: "$P(x) = 2x[1 + qx + \\cdots + (qx)^{n-1}]$, uma soma de PG.",
    solution: [
      "$P(x) = 2x \\cdot \\dfrac{(qx)^n - 1}{qx - 1}$. $P(-1/2) = 0 \\Rightarrow (-q/2)^n = 1 \\Rightarrow q = 2$ ($n$ par).",
      "$P(2) = 4 \\cdot \\dfrac{4^n - 1}{3} = 5460 \\Rightarrow 4^n = 4096 \\Rightarrow n = 6$.",
      "$\\dfrac{36 - 8}{16} = \\dfrac{7}{4}$.",
    ],
  },
  {
    ...q(6), theme: "algebra", topic: "Teorema do resto", difficulty: 2, tools: [],
    statement: [
      "Dividindo-se o polinômio $P(x) = x^5 + ax^4 + bx^2 + cx + 1$ por $(x - 1)$, obtém-se resto igual a $2$. Dividindo-se $P(x)$ por $(x + 1)$, obtém-se resto igual a $3$. Sabendo que $P(x)$ é divisível por $(x - 2)$, tem-se que o valor de $\\dfrac{ab}{c}$ é igual a:",
    ],
    options: ["$-6$", "$-4$", "$4$", "$7$", "$9$"],
    correct: 4,
    hint: "$P(1) = 2$, $P(-1) = 3$ e $P(2) = 0$.",
    solution: [
      "$a + b + c = 0$, $a + b - c = 3$ e $16a + 4b + 2c = -33$.",
      "Das duas primeiras: $c = -\\tfrac{3}{2}$ e $a + b = \\tfrac{3}{2}$. Na terceira: $16a + 4(\\tfrac{3}{2} - a) = -30 \\Rightarrow a = -3$, $b = \\tfrac{9}{2}$.",
      "$\\dfrac{ab}{c} = \\dfrac{-27/2}{-3/2} = 9$.",
    ],
  },
  {
    ...q(7), theme: "algebra", topic: "Raízes da unidade", difficulty: 3, tools: [],
    statement: [
      "Das afirmações abaixo sobre a equação $z^4 + z^3 + z^2 + z + 1 = 0$ e suas soluções no plano complexo:",
      "I. A equação possui pelo menos um par de raízes reais.",
      "II. A equação possui duas raízes de módulo 1, uma raiz de módulo menor que 1 e uma raiz de módulo maior que 1.",
      "III. Se $n \\in \\mathbb{N}^*$ e $r$ é uma raiz qualquer desta equação, então $\\displaystyle\\sum_{k=1}^{n}\\left|\\dfrac{r}{3}\\right|^k < \\dfrac{1}{2}$.",
      "é (são) verdadeira(s):",
    ],
    options: ["nenhuma.", "apenas I.", "apenas II.", "apenas III.", "apenas I e III."],
    correct: 3,
    hint: "Multiplique por $z - 1$: as raízes são as raízes quintas da unidade diferentes de $1$.",
    solution: [
      "$(z - 1)(z^4 + z^3 + z^2 + z + 1) = z^5 - 1$: as raízes são $\\text{cis}\\,\\frac{2k\\pi}{5}$, $k = 1, 2, 3, 4$, todas não reais e de módulo $1$. I e II são falsas.",
      "III: $\\displaystyle\\sum_{k=1}^{n}\\left(\\tfrac{1}{3}\\right)^k < \\sum_{k=1}^{\\infty}\\left(\\tfrac{1}{3}\\right)^k = \\dfrac{1/3}{1 - 1/3} = \\dfrac{1}{2}$. Verdadeira.",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Raiz dupla inteira", difficulty: 2, tools: [],
    statement: [
      "Seja $k \\in \\mathbb{R}$ tal que a equação $2x^3 + 7x^2 + 4x + k = 0$ possua uma raiz dupla e inteira $x_1$ e uma raiz $x_2$, distinta de $x_1$. Então, $(k + x_1)x_2$ é igual a:",
    ],
    options: ["$-6$", "$-3$", "$1$", "$2$", "$8$"],
    correct: 1,
    hint: "A raiz dupla anula a derivada $6x^2 + 14x + 4$.",
    solution: [
      "$6x^2 + 14x + 4 = 0 \\iff x = -2$ ou $x = -\\tfrac{1}{3}$. Inteira: $x_1 = -2$.",
      "$2(-8) + 28 - 8 + k = 0 \\Rightarrow k = -4$. Soma das raízes: $2x_1 + x_2 = -\\tfrac{7}{2} \\Rightarrow x_2 = \\tfrac{1}{2}$.",
      "$(k + x_1)x_2 = (-6) \\cdot \\tfrac{1}{2} = -3$.",
    ],
  },
  {
    ...q(9), theme: "combinatoria", topic: "Soma de binomiais", difficulty: 2, tools: [],
    statement: [
      "Considere o conjunto $S = \\{(a, b) \\in \\mathbb{N} \\times \\mathbb{N} : a + b = 18\\}$. A soma de todos os números da forma $\\dfrac{18!}{a!\\,b!}$, $\\forall (a, b) \\in S$, é:",
    ],
    options: ["$8^6$", "$9!$", "$9^6$", "$12^6$", "$12!$"],
    correct: 0,
    hint: "$\\frac{18!}{a!\\,b!} = \\binom{18}{a}$ e $a$ vai de $0$ a $18$.",
    solution: [
      "$\\displaystyle\\sum_{a=0}^{18}\\binom{18}{a} = 2^{18} = (2^3)^6 = 8^6$.",
    ],
  },
  {
    ...q(10), theme: "algebra", topic: "Número de divisores", difficulty: 1, tools: [],
    statement: [
      "O número de divisores de $17640$ que, por sua vez, são divisíveis por $3$ é:",
    ],
    options: ["$24$", "$36$", "$48$", "$54$", "$72$"],
    correct: 2,
    hint: "Fatore: $17640 = 2^3 \\cdot 3^2 \\cdot 5 \\cdot 7^2$.",
    solution: [
      "Um divisor múltiplo de 3 tem o expoente de 3 igual a 1 ou 2 (2 escolhas).",
      "Total: $4 \\cdot 2 \\cdot 2 \\cdot 3 = 48$.",
    ],
  },
  {
    ...q(11), theme: "algebra", topic: "Matrizes semelhantes", difficulty: 3, tools: [],
    statement: [
      "Sejam $A$ e $P$ matrizes $n \\times n$ inversíveis e $B = P^{-1}AP$. Das afirmações:",
      "I. $B^T$ é inversível e $(B^T)^{-1} = (B^{-1})^T$.",
      "II. Se $A$ é simétrica, então $B$ também o é.",
      "III. $\\det(A - \\lambda I) = \\det(B - \\lambda I)$, $\\forall \\lambda \\in \\mathbb{R}$.",
      "é(são) verdadeira(s):",
    ],
    options: ["todas.", "apenas I.", "apenas I e II.", "apenas I e III.", "apenas II e III."],
    correct: 3,
    hint: "Em III, escreva $B - \\lambda I = P^{-1}(A - \\lambda I)P$. Em II, procure um contraexemplo $2 \\times 2$.",
    solution: [
      "I: $B$ é inversível ($\\det B = \\det A \\ne 0$) e $B^T(B^{-1})^T = (B^{-1}B)^T = I$. Verdadeira.",
      "II: com $A = \\begin{bmatrix} 1 & 2 \\\\ 2 & 1 \\end{bmatrix}$ e $P = \\begin{bmatrix} 1 & 3 \\\\ 1 & 2 \\end{bmatrix}$, $B = P^{-1}AP = \\begin{bmatrix} 3 & 10 \\\\ 0 & -1 \\end{bmatrix}$ não é simétrica. Falsa.",
      "III: $B - \\lambda I = P^{-1}(A - \\lambda I)P$, então os determinantes são iguais. Verdadeira.",
    ],
  },
  {
    ...q(12), theme: "trigonometria", topic: "Sistema linear trigonométrico", difficulty: 4, tools: [],
    statement: [
      "O número de todos os valores de $a \\in [0, 2\\pi]$, distintos, para os quais o sistema nas incógnitas $x$, $y$ e $z$, dado por $\\begin{cases} -4x + y - 6z = \\cos 3a \\\\ x + 2y - 5z = \\text{sen}\\,2a \\\\ 6x + 3y - 4z = -2\\cos a \\end{cases}$, é possível e não-homogêneo, é igual a:",
    ],
    options: ["$2$", "$3$", "$4$", "$5$", "$6$"],
    correct: 0,
    hint: "O determinante dos coeficientes é zero. Troque a terceira coluna pelos termos independentes e exija determinante nulo.",
    solution: [
      "$\\det$ dos coeficientes $= 0$ e há um menor $2 \\times 2$ não nulo: posto $2$. O sistema é possível se $\\begin{vmatrix} -4 & 1 & \\cos 3a \\\\ 1 & 2 & \\text{sen}\\,2a \\\\ 6 & 3 & -2\\cos a \\end{vmatrix} = 0$.",
      "Isso dá $-\\cos 3a + 2\\,\\text{sen}\\,2a + 2\\cos a = 0 \\iff \\cos a\\,(2\\,\\text{sen}\\,a + 1)^2 = 0$.",
      "$\\cos a = 0$ ($a = \\pi/2$ ou $3\\pi/2$) zera todos os termos independentes: sistema homogêneo, não serve.",
      "$\\text{sen}\\,a = -\\tfrac{1}{2}$: $a = \\tfrac{7\\pi}{6}$ ou $\\tfrac{11\\pi}{6}$. São $2$ valores.",
    ],
  },
  {
    ...q(13), theme: "trigonometria", topic: "Produto em soma", difficulty: 3, tools: [],
    statement: [
      "Para todo $x \\in \\mathbb{R}$, a expressão $[\\cos(2x)]^2[\\text{sen}(2x)]^2\\,\\text{sen}\\,x$ é igual a:",
    ],
    options: [
      "$2^{-4}[\\text{sen}(2x) + \\text{sen}(5x) + \\text{sen}(7x)]$.",
      "$2^{-4}[2\\,\\text{sen}\\,x + \\text{sen}(7x) - \\text{sen}(9x)]$.",
      "$2^{-4}[-\\text{sen}(2x) - \\text{sen}(3x) + \\text{sen}(7x)]$.",
      "$2^{-4}[-\\text{sen}\\,x + 2\\,\\text{sen}(5x) - \\text{sen}(9x)]$.",
      "$2^{-4}[\\text{sen}\\,x + 2\\,\\text{sen}(3x) + \\text{sen}(5x)]$.",
    ],
    correct: 1,
    hint: "$\\cos 2x\\,\\text{sen}\\,2x = \\frac{1}{2}\\text{sen}\\,4x$ e $\\text{sen}^2 4x = \\frac{1 - \\cos 8x}{2}$.",
    solution: [
      "A expressão é $\\dfrac{1}{4}\\text{sen}^2(4x)\\,\\text{sen}\\,x = \\dfrac{1}{8}(1 - \\cos 8x)\\,\\text{sen}\\,x$.",
      "$\\cos 8x\\,\\text{sen}\\,x = \\dfrac{1}{2}[\\text{sen}(9x) - \\text{sen}(7x)]$.",
      "Resultado: $\\dfrac{1}{16}[2\\,\\text{sen}\\,x + \\text{sen}(7x) - \\text{sen}(9x)]$.",
    ],
  },
  {
    ...q(14), theme: "trigonometria", topic: "Arco seno mais arco cosseno", difficulty: 2, tools: [],
    statement: [
      "Considere os contradomínios das funções arco-seno e arco-cosseno como sendo $\\left[-\\dfrac{\\pi}{2}, \\dfrac{\\pi}{2}\\right]$ e $[0, \\pi]$, respectivamente. Com respeito à função $f: [-1, 1] \\to \\left[-\\dfrac{\\pi}{2}, \\dfrac{3\\pi}{2}\\right]$, $f(x) = \\arcsin x + \\arccos x$, temos que:",
    ],
    options: ["$f$ é não-crescente e ímpar.", "$f$ não é par nem ímpar.", "$f$ é sobrejetora.", "$f$ é injetora.", "$f$ é constante."],
    correct: 4,
    hint: "Se $\\arcsin x = \\theta$, então $\\cos(\\pi/2 - \\theta) = x$.",
    solution: [
      "Com $\\theta = \\arcsin x \\in [-\\pi/2, \\pi/2]$, o ângulo $\\pi/2 - \\theta \\in [0, \\pi]$ tem cosseno $\\text{sen}\\,\\theta = x$, logo $\\arccos x = \\pi/2 - \\theta$.",
      "$f(x) = \\pi/2$ para todo $x$: $f$ é constante.",
    ],
  },
  {
    ...q(15), theme: "analitica", topic: "Lugar geométrico de centros", difficulty: 3, tools: ["functions"],
    statement: [
      "Considere a família de circunferências com centros no segundo quadrante e tangentes ao eixo $Oy$. Cada uma destas circunferências corta o eixo $Ox$ em dois pontos, distantes entre si de 4 cm. Então, o lugar geométrico dos centros destas circunferências é parte:",
    ],
    options: ["de uma elipse.", "de uma parábola.", "de uma hipérbole.", "de duas retas concorrentes.", "da reta $y = -x$."],
    correct: 2,
    hint: "Centro $(h, k)$ com $h < 0 < k$; tangente a $Oy$ quer dizer raio $|h|$.",
    solution: [
      "Raio $= -h$. Em $y = 0$: $(x - h)^2 + k^2 = h^2$, e a corda mede $2\\sqrt{h^2 - k^2} = 4$.",
      "$h^2 - k^2 = 4$: os centros estão na hipérbole $x^2 - y^2 = 4$ (ramo esquerdo, com $y > 0$).",
    ],
    solutionScene: fn(["√(x^2 - 4)"], -3, 2, 40),
  },
  {
    ...q(16), theme: "analitica", topic: "Par de retas", difficulty: 3, tools: ["functions"],
    statement: [
      "A área do polígono, situado no primeiro quadrante, que é delimitado pelos eixos coordenados e pelo conjunto $\\{(x, y) \\in \\mathbb{R}^2 : 3x^2 + 2y^2 + 5xy - 9x - 8y + 6 = 0\\}$, é igual a:",
    ],
    options: ["$\\sqrt{6}$", "$\\dfrac{5}{2}$", "$2\\sqrt{2}$", "$3$", "$\\dfrac{10}{3}$"],
    correct: 1,
    hint: "$3x^2 + 5xy + 2y^2 = (3x + 2y)(x + y)$. Tente fatorar a equação inteira como produto de duas retas.",
    solution: [
      "$(3x + 2y + a)(x + y + b)$: comparando, $a + 3b = -9$, $a + 2b = -8$, então $b = -1$, $a = -6$ (e $ab = 6$ confere).",
      "O conjunto são as retas $3x + 2y = 6$ e $x + y = 1$.",
      "No primeiro quadrante, a região entre elas e os eixos é o triângulo de área $3$ menos o de área $\\tfrac{1}{2}$: área $\\tfrac{5}{2}$.",
    ],
    solutionScene: fn(["(6 - 3x)/2", "1 - x"], 1, 1.5, 70),
  },
  {
    ...q(17), theme: "plana", topic: "Triângulo equilátero entre paralelas", difficulty: 3, tools: [],
    statement: [
      "Sejam $r$ e $s$ duas retas paralelas distando entre si 5 cm. Seja $P$ um ponto na região interior a estas retas, distando 4 cm de $r$. A área do triângulo equilátero $PQR$, cujos vértices $Q$ e $R$ estão, respectivamente, sobre as retas $r$ e $s$, é igual, em cm², a:",
    ],
    options: ["$3\\sqrt{15}$", "$7\\sqrt{3}$", "$5\\sqrt{6}$", "$\\dfrac{15}{2}\\sqrt{3}$", "$\\dfrac{7}{2}\\sqrt{15}$"],
    correct: 1,
    hint: "Coloque $r$: $y = 0$, $s$: $y = 5$, $P = (0, 4)$. $R$ é $Q$ girado de $60^\\circ$ em torno de $P$.",
    solution: [
      "$Q = (q, 0)$, $\\overrightarrow{PQ} = (q, -4)$. Girando $60^\\circ$: $\\overrightarrow{PR} = \\left(\\tfrac{q}{2} + 2\\sqrt{3},\\ \\tfrac{q\\sqrt{3}}{2} - 2\\right)$.",
      "$R$ em $s$: $4 + \\tfrac{q\\sqrt{3}}{2} - 2 = 5 \\Rightarrow q = 2\\sqrt{3}$.",
      "Lado: $\\ell^2 = 12 + 16 = 28$. Área: $\\dfrac{28\\sqrt{3}}{4} = 7\\sqrt{3}$.",
    ],
  },
  {
    ...q(18), theme: "plana", topic: "Polígonos e diagonais", difficulty: 2, tools: [],
    statement: [
      "Considere três polígonos regulares tais que os números que expressam a quantidade de lados de cada um constituam uma progressão aritmética. Sabe-se que o produto destes três números é igual a $585$ e que a soma de todos os ângulos internos dos três polígonos é igual a $3780^\\circ$. O número total das diagonais nestes três polígonos é igual a:",
    ],
    options: ["$63$", "$69$", "$90$", "$97$", "$106$"],
    correct: 3,
    hint: "Lados $n - r$, $n$, $n + r$: a soma dos ângulos dá $n$.",
    solution: [
      "$(3n - 6) \\cdot 180^\\circ = 3780^\\circ \\Rightarrow n = 9$. $(9 - r) \\cdot 9 \\cdot (9 + r) = 585 \\Rightarrow 81 - r^2 = 65 \\Rightarrow r = 4$.",
      "Polígonos de 5, 9 e 13 lados: $5 + 27 + 65 = 97$ diagonais.",
    ],
  },
  {
    ...q(19), theme: "espacial", topic: "Sólido de revolução", difficulty: 3, tools: [],
    statement: [
      "Considere o triângulo isósceles $OAB$, com lados $\\overline{OA}$ e $\\overline{OB}$ de comprimento $\\sqrt{2}R$ e lado $\\overline{AB}$ de comprimento $2R$. O volume do sólido, obtido pela rotação deste triângulo em torno da reta que passa por $O$ e é paralela ao lado $\\overline{AB}$, é igual a:",
    ],
    options: ["$\\dfrac{\\pi}{2}R^3$", "$\\pi R^3$", "$\\dfrac{4\\pi}{3}R^3$", "$\\sqrt{2}\\,\\pi R^3$", "$\\sqrt{3}\\,\\pi R^3$"],
    correct: 2,
    hint: "A altura relativa a $\\overline{AB}$ mede $R$. O sólido é um cilindro menos dois cones.",
    solution: [
      "A distância de $O$ a $\\overline{AB}$ é $\\sqrt{2R^2 - R^2} = R$.",
      "Girando, $\\overline{AB}$ gera um cilindro de raio $R$ e altura $2R$; os lados $\\overline{OA}$ e $\\overline{OB}$ geram dois cones de raio $R$ e altura $R$, que ficam de fora.",
      "$V = 2\\pi R^3 - 2 \\cdot \\dfrac{\\pi R^3}{3} = \\dfrac{4\\pi}{3}R^3$.",
    ],
  },
  {
    ...q(20), theme: "espacial", topic: "Distância do centro às faces", difficulty: 2, tools: [],
    statement: [
      "Considere uma pirâmide regular de altura igual a 5 cm e cuja base é formada por um quadrado de área igual a 8 cm². A distância de cada face desta pirâmide ao centro de sua base, em cm, é igual a:",
    ],
    options: ["$\\dfrac{\\sqrt{15}}{3}$", "$\\dfrac{5\\sqrt{6}}{9}$", "$\\dfrac{4\\sqrt{3}}{5}$", "$\\dfrac{7}{5}$", "$\\sqrt{3}$"],
    correct: 1,
    hint: "No triângulo retângulo formado pela altura, o apótema da base e o apótema da pirâmide, a distância é a altura relativa à hipotenusa.",
    solution: [
      "Lado $2\\sqrt{2}$, apótema da base $\\sqrt{2}$, apótema da pirâmide $\\sqrt{25 + 2} = 3\\sqrt{3}$.",
      "$d = \\dfrac{\\sqrt{2} \\cdot 5}{3\\sqrt{3}} = \\dfrac{5\\sqrt{6}}{9}$.",
    ],
  },
  {
    ...d(21), theme: "algebra", topic: "Demonstração com conjuntos", difficulty: 2, tools: [],
    statement: [
      "Sejam $U$ um conjunto não-vazio e $A \\subset U$, $B \\subset U$. Usando apenas as definições de igualdade, reunião, intersecção e complementar, prove que:",
      "I. Se $A \\cap B = \\emptyset$, então $B \\subset A^C$.",
      "II. $B \\setminus A^C = B \\cap A$.",
    ],
    answerTex: "\\text{I. } x \\in B \\Rightarrow x \\notin A \\Rightarrow x \\in A^C;\\ \\text{II. } x \\in B,\\ x \\notin A^C \\iff x \\in B,\\ x \\in A",
    hint: "Tome um elemento genérico $x$ e use: $x \\in A^C \\iff x \\in U$ e $x \\notin A$.",
    solution: [
      "I. Seja $x \\in B$. Se fosse $x \\in A$, teríamos $x \\in A \\cap B = \\emptyset$, absurdo. Então $x \\notin A$ e, como $x \\in U$, $x \\in A^C$. Logo $B \\subset A^C$.",
      "II. $x \\in B \\setminus A^C \\iff x \\in B$ e $x \\notin A^C$. Como $x \\in B \\subset U$, $x \\notin A^C \\iff x \\in A$.",
      "Então $x \\in B \\setminus A^C \\iff x \\in B$ e $x \\in A \\iff x \\in B \\cap A$. Os conjuntos têm os mesmos elementos, logo são iguais.",
    ],
  },
  {
    ...d(22), theme: "analitica", topic: "Complexos e elipse", difficulty: 3, tools: ["functions"],
    statement: [
      "Determine o conjunto dos números complexos $z$ para os quais o número $w = \\dfrac{z + \\bar z + 2}{\\sqrt{|z - 1| + |z + 1| - 3}}$ pertence ao conjunto dos números reais. Interprete (ou identifique) este conjunto geometricamente e faça um esboço do mesmo.",
    ],
    answerTex: "|z - 1| + |z + 1| > 3:\\ \\text{exterior da elipse } \\dfrac{x^2}{9/4} + \\dfrac{y^2}{5/4} = 1",
    hint: "$z + \\bar z + 2 = 2(x + 1)$ é real. O problema está no radical: $|z - 1| + |z + 1|$ é a soma das distâncias aos pontos $(1, 0)$ e $(-1, 0)$.",
    solution: [
      "Com $z = x + yi$, o numerador é $2(x + 1)$, real. Para o radical ser real e não nulo: $|z - 1| + |z + 1| > 3$.",
      "Os pontos com soma das distâncias a $F_1 = (1, 0)$ e $F_2 = (-1, 0)$ igual a $3$ formam a elipse com $a = \\tfrac{3}{2}$, $c = 1$, $b^2 = \\tfrac{9}{4} - 1 = \\tfrac{5}{4}$.",
      "O conjunto pedido é o exterior dessa elipse: $\\dfrac{x^2}{9/4} + \\dfrac{y^2}{5/4} > 1$.",
      "Observação: se se admitir raiz quadrada de número negativo, os pontos de $x = -1$ dentro da elipse também dão $w = 0$. A resposta usual considera o radical real.",
    ],
    solutionScene: fn(["√(5/4 - 5x^2/9)", "-√(5/4 - 5x^2/9)"], 0, 0, 110),
  },
  {
    ...d(23), theme: "algebra", topic: "PG infinita (Aquiles e a tartaruga)", difficulty: 3, tools: [],
    statement: [
      "Considere a seguinte situação baseada num dos paradoxos de Zenão de Eléia, filósofo grego do século V A.C. Suponha que o atleta Aquiles e uma tartaruga apostam uma corrida em linha reta, correndo com velocidades constantes $v_A$ e $v_T$, com $0 < v_T < v_A$. Como a tartaruga é mais lenta, é-lhe dada uma vantagem inicial, de modo a começar a corrida no instante $t = 0$ a uma distância $d_1 > 0$ na frente de Aquiles. Calcule os tempos $t_1, t_2, t_3, \\ldots$ que Aquiles precisa para percorrer as distâncias $d_1, d_2, d_3, \\ldots$, respectivamente, sendo que, para todo $n \\ge 2$, $d_n$ denota a distância entre a tartaruga e Aquiles no instante $\\displaystyle\\sum_{k=1}^{n-1} t_k$ da corrida.",
      "Verifique que os termos $t_k$, $k = 1, 2, 3, \\ldots$, formam uma progressão geométrica infinita, determine sua soma e dê o significado desta soma.",
    ],
    answerTex: "t_n = \\dfrac{d_1}{v_A}\\left(\\dfrac{v_T}{v_A}\\right)^{n-1};\\quad \\sum t_n = \\dfrac{d_1}{v_A - v_T}",
    hint: "Enquanto Aquiles percorre $d_n$ (no tempo $t_n$), a tartaruga anda $v_T t_n$, que é a nova distância $d_{n+1}$.",
    solution: [
      "$t_n = \\dfrac{d_n}{v_A}$ e $d_{n+1} = v_T t_n$. Então $t_{n+1} = \\dfrac{v_T}{v_A}t_n$: PG de razão $q = \\dfrac{v_T}{v_A} \\in \\,]0, 1[$ e $t_1 = \\dfrac{d_1}{v_A}$.",
      "$t_n = \\dfrac{d_1}{v_A}\\left(\\dfrac{v_T}{v_A}\\right)^{n-1}$ e $\\displaystyle\\sum_{n \\ge 1} t_n = \\dfrac{d_1/v_A}{1 - v_T/v_A} = \\dfrac{d_1}{v_A - v_T}$.",
      "Significado: é o instante em que Aquiles alcança a tartaruga (a vantagem $d_1$ dividida pela velocidade relativa). Infinitas etapas cabem num tempo finito.",
    ],
  },
  {
    ...d(24), theme: "funcoes", topic: "Equação funcional logarítmica", difficulty: 2, tools: [],
    statement: [
      "Mostre que toda função $f: \\mathbb{R} \\setminus \\{0\\} \\to \\mathbb{R}$, satisfazendo $f(xy) = f(x) + f(y)$ em todo seu domínio, é par.",
    ],
    answerTex: "f(1) = 0,\\ f(-1) = 0 \\Rightarrow f(-x) = f(-1) + f(x) = f(x)",
    hint: "Calcule $f(1)$ com $x = y = 1$ e $f(-1)$ com $x = y = -1$.",
    solution: [
      "$x = y = 1$: $f(1) = 2f(1) \\Rightarrow f(1) = 0$.",
      "$x = y = -1$: $f(1) = 2f(-1) \\Rightarrow f(-1) = 0$.",
      "Para todo $x \\ne 0$: $f(-x) = f((-1)x) = f(-1) + f(x) = f(x)$. Logo $f$ é par.",
    ],
  },
  {
    ...d(25), theme: "algebra", topic: "Divisão de polinômios", difficulty: 3, tools: [],
    statement: [
      "Sejam $a$, $b$, $c$ e $d$ constantes reais. Sabendo que a divisão de $P_1(x) = x^4 + ax^2 + b$ por $P_2(x) = x^2 + 2x + 4$ é exata, e que a divisão de $P_3(x) = x^3 + cx^2 + dx - 3$ por $P_4(x) = x^2 - x + 2$ tem resto igual a $-5$, determine o valor de $a + b + c + d$.",
    ],
    answerTex: "a + b + c + d = 21",
    hint: "Trabalhe \"módulo\" o divisor: se $x^2 = -2x - 4$, quanto vale $x^4$? Faça o mesmo com $x^2 = x - 2$.",
    solution: [
      "Módulo $x^2 + 2x + 4$: $x^2 \\equiv -2x - 4$, $x^3 \\equiv 8$ (pois $x^3 - 8 = (x - 2)(x^2 + 2x + 4)$), $x^4 \\equiv 8x$.",
      "$P_1 \\equiv 8x + a(-2x - 4) + b = (8 - 2a)x + (b - 4a) \\equiv 0 \\Rightarrow a = 4$, $b = 16$.",
      "Módulo $x^2 - x + 2$: $x^2 \\equiv x - 2$, $x^3 \\equiv x^2 - 2x \\equiv -x - 2$.",
      "$P_3 \\equiv (-1 + c + d)x + (-5 - 2c) = -5 \\Rightarrow c = 0$, $d = 1$.",
      "$a + b + c + d = 4 + 16 + 0 + 1 = 21$.",
    ],
  },
  {
    ...d(26), theme: "algebra", topic: "Determinante de Vandermonde", difficulty: 3, tools: [],
    statement: [
      "Sejam $a$, $b$, $c$ e $d$ números reais não-nulos. Exprima o valor do determinante da matriz $\\begin{bmatrix} bcd & 1 & a & a^2 \\\\ acd & 1 & b & b^2 \\\\ abd & 1 & c & c^2 \\\\ abc & 1 & d & d^2 \\end{bmatrix}$ na forma de um produto de números reais.",
    ],
    answerTex: "(b - a)(c - a)(d - a)(c - b)(d - b)(d - c)",
    hint: "Multiplique cada linha pela letra que falta na primeira entrada ($a$, $b$, $c$, $d$).",
    solution: [
      "Multiplicando as linhas por $a$, $b$, $c$, $d$, o determinante fica multiplicado por $abcd$ e as linhas viram $(abcd,\\ x,\\ x^2,\\ x^3)$, com $x = a, b, c, d$.",
      "Tirando $abcd$ da primeira coluna: $abcd \\cdot D = abcd \\cdot V$, onde $V$ é o Vandermonde de linhas $(1, x, x^2, x^3)$.",
      "Logo $D = V = (b - a)(c - a)(d - a)(c - b)(d - b)(d - c)$.",
    ],
  },
  {
    ...d(27), theme: "trigonometria", topic: "Soma de arcos tangentes", difficulty: 4, tools: [],
    statement: [
      "Encontre todos os valores de $a \\in \\left]-\\dfrac{\\pi}{2}, \\dfrac{\\pi}{2}\\right[$ para os quais a equação na variável real $x$, $\\text{arctg}\\left(\\sqrt{2} - 1 + \\dfrac{e^x}{2}\\right) + \\text{arctg}\\left(\\sqrt{2} - 1 - \\dfrac{e^x}{2}\\right) = a$, admite solução.",
    ],
    answerTex: "0 < a < \\dfrac{\\pi}{4}",
    hint: "Calcule a tangente da soma. Note que $\\text{tg}\\,\\dfrac{\\pi}{8} = \\sqrt{2} - 1$.",
    solution: [
      "Sejam $u = \\sqrt{2} - 1$ e $v = e^x/2 > 0$. $\\text{tg}\\,a = \\dfrac{2u}{1 - u^2 + v^2}$, e $1 - u^2 = 2\\sqrt{2} - 2 = 2u$.",
      "Então $\\text{tg}\\,a = \\dfrac{2u}{2u + v^2}$. O produto das tangentes é $u^2 - v^2 < 1$, então a soma dos arcos está em $]-\\pi/2, \\pi/2[$ e é mesmo $a$.",
      "Quando $v$ percorre $]0, +\\infty[$, $\\dfrac{2u}{2u + v^2}$ percorre $]0, 1[$.",
      "Logo $\\text{tg}\\,a \\in \\,]0, 1[$, ou seja, $0 < a < \\dfrac{\\pi}{4}$.",
    ],
  },
  {
    ...d(28), theme: "analitica", topic: "Elipse tangente", difficulty: 3, tools: ["functions"],
    statement: [
      "Sabe-se que uma elipse de equação $\\dfrac{x^2}{a^2} + \\dfrac{y^2}{b^2} = 1$ tangencia internamente a circunferência de equação $x^2 + y^2 = 5$ e que a reta de equação $3x + 2y = 6$ é tangente à elipse no ponto $P$. Determine as coordenadas de $P$.",
    ],
    answerTex: "P = \\left(\\dfrac{8}{9}, \\dfrac{5}{3}\\right)",
    hint: "Tangência interna com a circunferência: o semieixo maior é $\\sqrt{5}$. A reta $px + qy = r$ tangencia a elipse quando $a^2p^2 + b^2q^2 = r^2$.",
    solution: [
      "Se $a^2 = 5$: $45 + 4b^2 = 36$, impossível. Então $b^2 = 5$ e $9a^2 + 20 = 36$, ou seja, $a^2 = \\tfrac{16}{9}$.",
      "Elipse: $\\dfrac{9x^2}{16} + \\dfrac{y^2}{5} = 1$. O ponto de tangência da reta $px + qy = r$ é $\\left(\\dfrac{a^2p}{r}, \\dfrac{b^2q}{r}\\right) = \\left(\\dfrac{16}{9} \\cdot \\dfrac{3}{6}, 5 \\cdot \\dfrac{2}{6}\\right)$.",
      "$P = \\left(\\dfrac{8}{9}, \\dfrac{5}{3}\\right)$ (confere: $3 \\cdot \\tfrac{8}{9} + 2 \\cdot \\tfrac{5}{3} = 6$).",
    ],
    solutionScene: fn([
      "√(5 - 45x^2/16)", "-√(5 - 45x^2/16)",
      "√(5 - x^2)", "-√(5 - x^2)",
      "(6 - 3x)/2",
    ], 0.5, 0.5, 60),
  },
  {
    ...d(29), theme: "plana", topic: "Ângulos no quadrado", difficulty: 3, tools: [],
    statement: [
      "Considere um quadrado $ABCD$. Sejam $E$ o ponto médio do segmento $\\overline{CD}$ e $F$ um ponto sobre o segmento $\\overline{CE}$ tal que $m(\\overline{BC}) + m(\\overline{CF}) = m(\\overline{AF})$. Prove que $\\cos\\alpha = \\cos 2\\beta$, sendo os ângulos $\\alpha = B\\hat AF$ e $\\beta = E\\hat AD$.",
    ],
    answerTex: "CF = \\dfrac{\\ell}{4},\\ \\cos\\alpha = \\dfrac{3}{5} = 2\\cos^2\\beta - 1",
    hint: "Seja $\\ell$ o lado e $CF = x$. Pitágoras no triângulo $ADF$ dá $x$.",
    solution: [
      "$DF = \\ell - x$ e $AF = \\ell + x$. No triângulo $ADF$: $\\ell^2 + (\\ell - x)^2 = (\\ell + x)^2 \\Rightarrow \\ell = 4x$.",
      "Como $AB \\parallel DC$, $\\alpha = A\\hat FD$, e $\\cos\\alpha = \\dfrac{DF}{AF} = \\dfrac{3\\ell/4}{5\\ell/4} = \\dfrac{3}{5}$.",
      "No triângulo $ADE$: $AE = \\dfrac{\\ell\\sqrt{5}}{2}$ e $\\cos\\beta = \\dfrac{AD}{AE} = \\dfrac{2}{\\sqrt{5}}$.",
      "$\\cos 2\\beta = 2 \\cdot \\dfrac{4}{5} - 1 = \\dfrac{3}{5} = \\cos\\alpha$.",
    ],
  },
  {
    ...d(30), theme: "espacial", topic: "Tetraedro circunscrito a esferas", difficulty: 4, tools: [],
    statement: [
      "Quatro esferas de mesmo raio $R > 0$ são tangentes externamente duas a duas, de forma que seus centros formam um tetraedro regular com arestas de comprimento $2R$. Determine, em função de $R$, a expressão do volume do tetraedro circunscrito às quatro esferas.",
    ],
    answerTex: "V = \\dfrac{2\\sqrt{2}\\,(1 + \\sqrt{6})^3}{3}R^3",
    hint: "As faces do tetraedro circunscrito são paralelas às do tetraedro dos centros, a uma distância $R$. O inraio aumenta $R$.",
    solution: [
      "Tetraedro dos centros: altura $h = \\dfrac{2R\\sqrt{6}}{3}$ e inraio $\\dfrac{h}{4}$.",
      "O circunscrito tem inraio $\\dfrac{h}{4} + R$, logo altura $H = h + 4R = \\dfrac{2R\\sqrt{6}}{3} + 4R$.",
      "Aresta: $L = \\dfrac{3H}{\\sqrt{6}} = 2R + 2\\sqrt{6}R = 2R(1 + \\sqrt{6})$.",
      "$V = \\dfrac{L^3\\sqrt{2}}{12} = \\dfrac{8R^3(1 + \\sqrt{6})^3\\sqrt{2}}{12} = \\dfrac{2\\sqrt{2}(1 + \\sqrt{6})^3}{3}R^3$.",
    ],
  },
];
