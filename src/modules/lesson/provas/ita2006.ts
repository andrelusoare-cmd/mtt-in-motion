/**
 * ITA 2006, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url; o PDF tem
 * fontes quebradas, então o texto foi conferido com a resolução comentada do
 * Objetivo). Dicas e resoluções feitas para o app; respostas conferidas com o
 * Objetivo. A Q18 ficou de fora: nenhuma alternativa está correta (erro de
 * digitação na prova, segundo o próprio Objetivo).
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2006-3", exam: "ITA", year: 2006, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2006/3dia/ita2006_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2006-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "plana", topic: "Potência de ponto", difficulty: 2, tools: [],
    statement: [
      "Seja $E$ um ponto externo a uma circunferência. Os segmentos $\\overline{EA}$ e $\\overline{ED}$ interceptam essa circunferência nos pontos $B$ e $A$, e, $C$ e $D$, respectivamente. A corda $\\overline{AF}$ da circunferência intercepta o segmento $\\overline{ED}$ no ponto $G$. Se $EB = 5$, $BA = 7$, $EC = 4$, $GD = 3$ e $AG = 6$, então $GF$ vale",
    ],
    options: ["$1$", "$2$", "$3$", "$4$", "$5$"],
    correct: 3,
    hint: "Use a potência do ponto $E$ (externo) e depois a do ponto $G$ (interno).",
    solution: [
      "Potência de $E$: $EB \\cdot EA = EC \\cdot ED$, ou seja, $5 \\cdot 12 = 4(4 + CG + 3)$, então $CG = 8$.",
      "Potência de $G$: $GA \\cdot GF = GC \\cdot GD$, ou seja, $6 \\cdot GF = 8 \\cdot 3$, então $GF = 4$.",
    ],
  },
  {
    ...q(2), theme: "combinatoria", topic: "Cadeia de subconjuntos", difficulty: 3, tools: [],
    statement: [
      "Seja $U$ um conjunto não vazio com $n$ elementos, $n \\ge 1$. Seja $S$ um subconjunto de $P(U)$ com a seguinte propriedade:",
      "Se $A, B \\in S$, então $A \\subset B$ ou $B \\subset A$.",
      "Então, o número máximo de elementos que $S$ pode ter é",
    ],
    options: ["$2^{n-1}$", "$n/2$, se $n$ for par, e $(n + 1)/2$ se $n$ for ímpar", "$n + 1$", "$2^n - 1$", "$2^{n-1} + 1$"],
    correct: 2,
    hint: "Dois elementos distintos de $S$ têm números de elementos diferentes.",
    solution: [
      "Se $A \\subset B$ e $A \\ne B$, então $n(A) < n(B)$. Logo os elementos de $S$ têm tamanhos distintos, entre $0$ e $n$: no máximo $n + 1$.",
      "A cadeia $\\emptyset \\subset \\{a_1\\} \\subset \\{a_1, a_2\\} \\subset \\cdots \\subset U$ atinge $n + 1$.",
    ],
  },
  {
    ...q(3), theme: "algebra", topic: "Diagrama de Venn em PA", difficulty: 2, tools: [],
    statement: [
      "Sejam $A$ e $B$ subconjuntos finitos de um mesmo conjunto $X$, tais que $n(B \\setminus A)$, $n(A \\setminus B)$ e $n(A \\cap B)$ formam, nesta ordem, uma progressão aritmética de razão $r > 0$. Sabendo que $n(B \\setminus A) = 4$ e $n(A \\cup B) + r = 64$, então, $n(A \\setminus B)$ é igual a",
    ],
    options: ["$12$", "$17$", "$20$", "$22$", "$24$"],
    correct: 1,
    hint: "As três partes do diagrama são $4$, $4 + r$ e $4 + 2r$, e somam $n(A \\cup B)$.",
    solution: [
      "$n(A \\cup B) = 4 + (4 + r) + (4 + 2r) = 12 + 3r$. Então $12 + 4r = 64$ e $r = 13$.",
      "$n(A \\setminus B) = 4 + 13 = 17$.",
    ],
  },
  {
    ...q(4), theme: "trigonometria", topic: "Zeros de uma senoide", difficulty: 2, tools: [],
    statement: [
      "Seja $f: \\mathbb{R} \\to \\mathbb{R}$ definida por $f(x) = \\sqrt{77}\\,\\mathrm{sen}[5(x + \\pi/6)]$ e seja $B$ o conjunto dado por $B = \\{x \\in \\mathbb{R} : f(x) = 0\\}$. Se $m$ é o maior elemento de $B \\cap (-\\infty, 0)$ e $n$ é o menor elemento de $B \\cap (0, +\\infty)$, então $m + n$ é igual a",
    ],
    options: ["$2\\pi/15$", "$\\pi/15$", "$-\\pi/30$", "$-\\pi/15$", "$-2\\pi/15$"],
    correct: 4,
    hint: "$f(x) = 0$ quando $5\\left(x + \\frac\\pi6\\right) = k\\pi$.",
    solution: [
      "$B = \\left\\{-\\frac\\pi6 + \\frac{k\\pi}{5} : k \\in \\mathbb{Z}\\right\\}$. Os zeros vizinhos de $0$ são $-\\frac\\pi6$ ($k = 0$) e $-\\frac\\pi6 + \\frac\\pi5 = \\frac\\pi{30}$ ($k = 1$).",
      "$m + n = -\\frac{5\\pi}{30} + \\frac{\\pi}{30} = -\\frac{2\\pi}{15}$.",
    ],
  },
  {
    ...q(5), theme: "funcoes", topic: "Imagem de (aˣ − a⁻ˣ)/(aˣ + a⁻ˣ)", difficulty: 2, tools: [],
    statement: [
      "Considere a equação $(a^x - a^{-x})/(a^x + a^{-x}) = m$, na variável real $x$, com $0 < a \\ne 1$. O conjunto de todos os valores de $m$ para os quais esta equação admite solução real é",
    ],
    options: ["$(-1, 0) \\cup (0, 1)$", "$(-\\infty, -1) \\cup (1, +\\infty)$", "$(-1, 1)$", "$(0, \\infty)$", "$(-\\infty, +\\infty)$"],
    correct: 2,
    hint: "Isole $a^{2x}$ e exija que seja positivo.",
    solution: [
      "Multiplicando por $a^x$: $a^{2x} - 1 = m(a^{2x} + 1)$, logo $a^{2x} = \\frac{1 + m}{1 - m}$ ($m \\ne 1$).",
      "Há solução se, e só se, $\\frac{1 + m}{1 - m} > 0$, isto é, $-1 < m < 1$.",
    ],
  },
  {
    ...q(6), theme: "combinatoria", topic: "Acertar exatamente 7 de 10", difficulty: 2, tools: [],
    statement: [
      "Considere uma prova com $10$ questões de múltipla escolha, cada questão com $5$ alternativas. Sabendo que cada questão admite uma única alternativa correta, então o número de formas possíveis para que um candidato acerte somente $7$ das $10$ questões é",
    ],
    options: ["$4^4 \\cdot 30$", "$4^3 \\cdot 60$", "$5^3 \\cdot 60$", "$\\binom73 \\cdot 4^3$", "$\\binom{10}{7}$"],
    correct: 0,
    hint: "Escolha quais $7$ acerta; em cada uma das outras $3$ há $4$ alternativas erradas.",
    solution: ["$\\binom{10}{7} \\cdot 4^3 = 120 \\cdot 64 = 30 \\cdot 4 \\cdot 4^3 = 30 \\cdot 4^4$."],
  },
  {
    ...q(7), theme: "funcoes", topic: "Soma de logaritmos em PA", difficulty: 3, tools: [],
    statement: [
      "Considere as seguintes afirmações sobre a expressão $S = \\sum_{k=0}^{101} \\log_8\\left(4^k\\sqrt2\\right)$:",
      "I. $S$ é a soma dos termos de uma progressão geométrica finita",
      "II. $S$ é a soma dos termos de uma progressão aritmética finita de razão $2/3$",
      "III. $S = 3451$",
      "IV. $S \\le 3434 + \\log_8\\sqrt2$",
      "Então, pode-se afirmar que é(são) verdadeira(s) apenas",
    ],
    options: ["I e III", "II e III", "II e IV", "II", "III"],
    correct: 1,
    hint: "$\\log_8\\left(4^k\\sqrt2\\right) = \\frac{2k}{3} + \\frac16$.",
    solution: [
      "Os termos $\\frac16, \\frac56, \\frac32, \\ldots$ formam uma PA de razão $\\frac23$ (II verdadeira), e não uma PG (I falsa).",
      "$S = \\frac23 \\cdot \\frac{101 \\cdot 102}{2} + \\frac{102}{6} = 3434 + 17 = 3451$ (III verdadeira).",
      "$3434 + \\log_8\\sqrt2 = 3434 + \\frac16 < 3451$ (IV falsa).",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Função complexa que preserva distâncias", difficulty: 4, tools: [],
    statement: [
      "Se para todo $z \\in \\mathbb{C}$, $|f(z)| = |z|$ e $|f(z) - f(1)| = |z - 1|$, então, para todo $z \\in \\mathbb{C}$, $\\overline{f(1)}f(z) + f(1)\\overline{f(z)}$ é igual a",
    ],
    options: ["$1$", "$2z$", "$2\\,\\mathrm{Re}\\,z$", "$2\\,\\mathrm{Im}\\,z$", "$2|z|^2$"],
    correct: 2,
    hint: "Expanda $|f(z) - f(1)|^2 = (f(z) - f(1))\\overline{(f(z) - f(1))}$.",
    solution: [
      "$|f(1)| = 1$. $|f(z) - f(1)|^2 = |f(z)|^2 + |f(1)|^2 - \\left[\\overline{f(1)}f(z) + f(1)\\overline{f(z)}\\right] = |z|^2 + 1 - [\\ldots]$.",
      "$|z - 1|^2 = |z|^2 + 1 - 2\\,\\mathrm{Re}\\,z$. Igualando: $\\overline{f(1)}f(z) + f(1)\\overline{f(z)} = 2\\,\\mathrm{Re}\\,z$.",
    ],
  },
  {
    ...q(9), theme: "trigonometria", topic: "Equação com tg² e cotg²", difficulty: 3, tools: [],
    statement: ["O conjunto solução de $(\\mathrm{tg}^2 x - 1)(1 - \\mathrm{cotg}^2 x) = 4$, $x \\ne k\\pi/2$, $k \\in \\mathbb{Z}$, é"],
    options: [
      "$\\{\\pi/3 + k\\pi/4,\\ k \\in \\mathbb{Z}\\}$",
      "$\\{\\pi/4 + k\\pi/4,\\ k \\in \\mathbb{Z}\\}$",
      "$\\{\\pi/6 + k\\pi/4,\\ k \\in \\mathbb{Z}\\}$",
      "$\\{\\pi/8 + k\\pi/4,\\ k \\in \\mathbb{Z}\\}$",
      "$\\{\\pi/12 + k\\pi/4,\\ k \\in \\mathbb{Z}\\}$",
    ],
    correct: 3,
    hint: "Passe para senos e cossenos: aparece $\\cos^2 2x$ e $\\mathrm{sen}^2 2x$.",
    solution: [
      "$(\\mathrm{tg}^2x - 1)(1 - \\mathrm{cotg}^2x) = \\frac{(\\mathrm{sen}^2x - \\cos^2x)^2}{\\mathrm{sen}^2x\\cos^2x} = \\frac{\\cos^2 2x}{\\frac14\\mathrm{sen}^2 2x}$.",
      "$= 4$ dá $\\mathrm{tg}^2 2x = 1$, ou seja, $2x = \\frac\\pi4 + \\frac{k\\pi}{2}$ e $x = \\frac\\pi8 + \\frac{k\\pi}{4}$.",
    ],
  },
  {
    ...q(10), theme: "algebra", topic: "Potência de z/|z|", difficulty: 3, tools: [],
    statement: [
      "Se $\\alpha \\in [0, 2\\pi)$ é o argumento de um número complexo $z \\ne 0$ e $n$ é um número natural tal que $(z/|z|)^n = i\\,\\mathrm{sen}(n\\alpha)$, então, é verdade que",
    ],
    options: [
      "$2n\\alpha$ é múltiplo de $2\\pi$",
      "$2n\\alpha - \\pi$ é múltiplo de $2\\pi$",
      "$n\\alpha - \\pi/4$ é múltiplo de $\\pi/2$",
      "$2n\\alpha - \\pi$ é múltiplo não nulo de $2$",
      "$n\\alpha - 2\\pi$ é múltiplo de $\\pi$",
    ],
    correct: 1,
    hint: "$(z/|z|)^n = \\cos(n\\alpha) + i\\,\\mathrm{sen}(n\\alpha)$.",
    solution: [
      "A igualdade exige $\\cos(n\\alpha) = 0$, ou seja, $n\\alpha = \\frac\\pi2 + k\\pi$.",
      "Então $2n\\alpha - \\pi = 2k\\pi$, múltiplo de $2\\pi$.",
    ],
  },
  {
    ...q(11), theme: "algebra", topic: "Sistema incompatível", difficulty: 2, tools: [],
    statement: [
      "A condição para que as constantes reais $a$ e $b$ tornem incompatível o sistema linear $\\begin{cases} x + y + 3z = 2 \\\\ x + 2y + 5z = 1 \\\\ 2x + 2y + az = b \\end{cases}$ é",
    ],
    options: ["$a - b \\ne 2$", "$a + b = 10$", "$4a - 6b = 0$", "$a/b = 3/2$", "$a \\cdot b = 24$"],
    correct: 0,
    hint: "Compare a 3ª equação com o dobro da 1ª.",
    solution: [
      "Terceira menos o dobro da primeira: $(a - 6)z = b - 4$. Se $a \\ne 6$ o sistema é determinado.",
      "Com $a = 6$, é incompatível exatamente quando $b \\ne 4$, isto é, $a - b \\ne 2$. As outras alternativas são satisfeitas por $a = 6$, $b = 4$, caso em que o sistema é indeterminado.",
    ],
  },
  {
    ...q(12), theme: "algebra", topic: "Propriedades do determinante", difficulty: 2, tools: [],
    statement: [
      "Se $\\det\\begin{bmatrix} a & b & c \\\\ p & q & r \\\\ x & y & z \\end{bmatrix} = -1$, então o valor do $\\det\\begin{bmatrix} -2a & -2b & -2c \\\\ 2p + x & 2q + y & 2r + z \\\\ 3x & 3y & 3z \\end{bmatrix}$ é igual a",
    ],
    options: ["$0$", "$4$", "$8$", "$12$", "$16$"],
    correct: 3,
    hint: "Tire $-2$ da 1ª linha e $3$ da 3ª; depois a parcela $x, y, z$ da 2ª linha some (linhas iguais).",
    solution: [
      "$\\det = (-2)(3)\\det\\begin{bmatrix} a & b & c \\\\ 2p + x & 2q + y & 2r + z \\\\ x & y & z \\end{bmatrix} = -6 \\cdot 2\\det\\begin{bmatrix} a & b & c \\\\ p & q & r \\\\ x & y & z \\end{bmatrix}$.",
      "$= -12 \\cdot (-1) = 12$.",
    ],
  },
  {
    ...q(13), theme: "algebra", topic: "Raízes reais em PA", difficulty: 3, tools: [],
    statement: [
      "Seja $p$ um polinômio com coeficientes reais, de grau $7$, que admite $1 - i$ como raiz de multiplicidade $2$. Sabe-se que a soma e o produto de todas as raízes de $p$ são, respectivamente, $10$ e $-40$. Sendo afirmado que três raízes de $p$ são reais e distintas e formam uma progressão aritmética, então, tais raízes são",
    ],
    options: [
      "$3/2 - \\sqrt{193}/6,\\ 3,\\ 3/2 + \\sqrt{193}/6$",
      "$2 - 4\\sqrt{13},\\ 2,\\ 2 + 4\\sqrt{13}$",
      "$-4,\\ 2,\\ 8$",
      "$-2,\\ 3,\\ 8$",
      "$-1,\\ 2,\\ 5$",
    ],
    correct: 4,
    hint: "$1 + i$ também é raiz dupla. Chame as reais de $\\alpha - r$, $\\alpha$, $\\alpha + r$.",
    solution: [
      "Soma: $2(1 - i) + 2(1 + i) + 3\\alpha = 4 + 3\\alpha = 10$, então $\\alpha = 2$.",
      "Produto: $[(1 - i)(1 + i)]^2 \\cdot \\alpha(\\alpha^2 - r^2) = 4 \\cdot 2(4 - r^2) = -40$, então $r^2 = 9$.",
      "Raízes reais: $-1$, $2$, $5$.",
    ],
  },
  {
    ...q(14), theme: "algebra", topic: "Quíntica com fator recíproco", difficulty: 3, tools: [],
    statement: ["Sobre o polinômio $p(x) = x^5 - 5x^3 + 4x^2 - 3x - 2$ podemos afirmar que"],
    options: [
      "$x = 2$ não é raiz de $p$",
      "$p$ só admite raízes reais, sendo uma delas inteira, duas racionais e duas irracionais",
      "$p$ admite uma única raiz real, sendo ela uma raiz inteira",
      "$p$ só admite raízes reais, sendo duas delas inteiras",
      "$p$ admite somente $3$ raízes reais, sendo uma delas inteira e duas irracionais",
    ],
    correct: 4,
    hint: "Teste $x = 2$. O quociente é uma equação recíproca: divida por $x^2$ e use $y = x + \\frac1x$.",
    solution: [
      "$p(2) = 32 - 40 + 16 - 6 - 2 = 0$ e $p(x) = (x - 2)(x^4 + 2x^3 - x^2 + 2x + 1)$.",
      "Dividindo o quociente por $x^2$: $\\left(x^2 + \\frac1{x^2}\\right) + 2\\left(x + \\frac1x\\right) - 1 = 0$. Com $y = x + \\frac1x$: $y^2 + 2y - 3 = 0$, $y = 1$ ou $y = -3$.",
      "$y = 1$: $x^2 - x + 1 = 0$, raízes não reais. $y = -3$: $x^2 + 3x + 1 = 0$, $x = \\frac{-3 \\pm \\sqrt5}{2}$, irracionais.",
      "Raízes reais: $2$ e as duas irracionais.",
    ],
  },
  {
    ...q(15), theme: "algebra", topic: "Sistema 2×2 com a e b", difficulty: 3, tools: [],
    statement: [
      "Seja o sistema linear nas incógnitas $x$ e $y$, com $a$ e $b$ reais, dado por $\\begin{cases} (a - b)x - (a + b)y = 1 \\\\ (a + b)x + (a - b)y = 1 \\end{cases}$",
      "Considere as seguintes afirmações:",
      "I. O sistema é possível e indeterminado se $a = b = 0$",
      "II. O sistema é possível e determinado se $a$ e $b$ não são simultaneamente nulos",
      "III. $x^2 + y^2 = (a^2 + b^2)^{-1}$, se $a^2 + b^2 \\ne 0$",
      "Então, pode-se afirmar que é(são) verdadeira(s) apenas",
    ],
    options: ["I", "II", "III", "I e II", "II e III"],
    correct: 4,
    hint: "O determinante é $(a - b)^2 + (a + b)^2$. Para a III, eleve as equações ao quadrado e some.",
    solution: [
      "I) Com $a = b = 0$ fica $0 = 1$: impossível. Falsa.",
      "II) $\\det = (a - b)^2 + (a + b)^2 = 2(a^2 + b^2) \\ne 0$. Verdadeira.",
      "III) Elevando ao quadrado e somando, os termos em $xy$ se cancelam: $2(a^2 + b^2)(x^2 + y^2) = 2$. Verdadeira.",
    ],
  },
  {
    ...q(16), theme: "algebra", topic: "Cúbica só com raízes inteiras", difficulty: 3, tools: [],
    statement: [
      "Considere o polinômio $p(x) = x^3 - (a + 1)x + a$, onde $a \\in \\mathbb{Z}$. O conjunto de todos os valores de $a$, para os quais o polinômio $p(x)$ só admite raízes inteiras, é",
    ],
    options: ["$\\{2n,\\ n \\in \\mathbb{N}\\}$", "$\\{4n^2,\\ n \\in \\mathbb{N}\\}$", "$\\{6n^2 - 4n,\\ n \\in \\mathbb{N}\\}$", "$\\{n(n + 1),\\ n \\in \\mathbb{N}\\}$", "$\\mathbb{N}$"],
    correct: 3,
    hint: "$x = 1$ é raiz para todo $a$.",
    solution: [
      "$p(x) = (x - 1)(x^2 + x - a)$.",
      "$x^2 + x - a$ tem raízes inteiras $m$ e $-1 - m$ (soma $-1$) quando $a = -m(-1 - m) = m(m + 1)$.",
      "Logo $a \\in \\{n(n + 1),\\ n \\in \\mathbb{N}\\}$.",
    ],
  },
  {
    ...q(17), theme: "plana", topic: "Hexágonos e círculos encaixados", difficulty: 3, tools: [],
    statement: [
      "Numa circunferência $C_1$ de raio $r_1 = 3$ cm está inscrito um hexágono regular $H_1$; em $H_1$ está inscrita uma circunferência $C_2$; em $C_2$ está inscrito um hexágono regular $H_2$ e, assim, sucessivamente. Se $A_n$ (em cm²) é a área do hexágono $H_n$, então $\\sum_{n=1}^{\\infty} A_n$ (em cm²) é igual a",
    ],
    options: ["$54\\sqrt2$", "$54\\sqrt3$", "$36(1 + \\sqrt3)$", "$27/(2 - \\sqrt3)$", "$30(2 + \\sqrt3)$"],
    correct: 1,
    hint: "O raio seguinte é o apótema do hexágono: $r_{n+1} = r_n\\frac{\\sqrt3}{2}$.",
    solution: [
      "$A_1 = 6 \\cdot \\frac{\\sqrt3}{4} \\cdot 9 = \\frac{27\\sqrt3}{2}$, e as áreas formam PG de razão $\\left(\\frac{\\sqrt3}{2}\\right)^2 = \\frac34$.",
      "$\\sum A_n = \\frac{27\\sqrt3/2}{1 - 3/4} = 54\\sqrt3$.",
    ],
  },
  {
    ...q(19), theme: "analitica", topic: "Triângulo com os focos de uma elipse", difficulty: 2, tools: ["functions"],
    statement: [
      "Os focos de uma elipse são $F_1(0, -6)$ e $F_2(0, 6)$. Os pontos $A(0, 9)$ e $B(x, 3)$, $x > 0$, estão na elipse. A área do triângulo com vértices em $B$, $F_1$ e $F_2$ é igual a",
    ],
    options: ["$22\\sqrt{10}$", "$18\\sqrt{10}$", "$15\\sqrt{10}$", "$12\\sqrt{10}$", "$6\\sqrt{10}$"],
    correct: 3,
    hint: "$A$ é vértice do eixo maior: $a = 9$ e $c = 6$.",
    solution: [
      "$b^2 = 81 - 36 = 45$: $\\frac{x^2}{45} + \\frac{y^2}{81} = 1$.",
      "Com $y = 3$: $x^2 = 45 \\cdot \\frac89 = 40$, $x = 2\\sqrt{10}$.",
      "Área $= \\frac12 \\cdot F_1F_2 \\cdot x = \\frac12 \\cdot 12 \\cdot 2\\sqrt{10} = 12\\sqrt{10}$.",
    ],
    solutionScene: fn(["y = 9√(1 - x²/45)", "y = -9√(1 - x²/45)", "y = 3"], 0, 0, 30),
  },
  {
    ...q(20), theme: "espacial", topic: "Pirâmide hexagonal com diedro de 60°", difficulty: 3, tools: [],
    statement: [
      "Uma pirâmide regular tem por base um hexágono cuja diagonal menor mede $3\\sqrt3$ cm. As faces laterais desta pirâmide formam diedros de $60^\\circ$ com o plano da base. A área total da pirâmide, em cm², é",
    ],
    options: ["$81\\sqrt3/2$", "$81\\sqrt2/2$", "$81/2$", "$27\\sqrt3$", "$27\\sqrt2$"],
    correct: 0,
    hint: "A diagonal menor do hexágono de lado $\\ell$ é $\\ell\\sqrt3$. A área lateral é a área da base dividida por $\\cos 60^\\circ$.",
    solution: [
      "$\\ell = 3$; área da base $6 \\cdot \\frac{\\sqrt3}{4} \\cdot 9 = \\frac{27\\sqrt3}{2}$.",
      "Cada face lateral se projeta num triângulo da base, então área lateral $= \\frac{27\\sqrt3/2}{\\cos 60^\\circ} = 27\\sqrt3$.",
      "Área total: $\\frac{27\\sqrt3}{2} + 27\\sqrt3 = \\frac{81\\sqrt3}{2}$.",
    ],
  },
  {
    ...d(21), theme: "combinatoria", topic: "Partições de ordem k", difficulty: 3, tools: [],
    statement: [
      "Considere $A$ um conjunto não vazio com um número finito de elementos. Dizemos que $F = \\{A_1, \\ldots, A_m\\} \\subset P(A)$ é uma partição de $A$ se as seguintes condições são satisfeitas:",
      "I. $A_i \\ne \\emptyset$, $i = 1, \\ldots, m$",
      "II. $A_i \\cap A_j = \\emptyset$, se $i \\ne j$, para $i, j = 1, \\ldots, m$",
      "III. $A = A_1 \\cup A_2 \\cup \\ldots \\cup A_m$",
      "Dizemos ainda que $F$ é uma partição de ordem $k$ se $n(A_i) = k$, $i = 1, \\ldots, m$.",
      "Supondo que $n(A) = 8$, determine:",
      "a) As ordens possíveis para uma partição de $A$",
      "b) O número de partições de $A$ que têm ordem $2$",
    ],
    answerTex: "\\text{a) } 1,\\ 2,\\ 4,\\ 8;\\quad \\text{b) } 105",
    hint: "Numa partição de ordem $k$ em $m$ partes, $mk = 8$. Em b), conte as formas de agrupar $8$ elementos em $4$ pares sem ordem entre os pares.",
    solution: [
      "a) $8 = mk$, então $k$ divide $8$: $k \\in \\{1, 2, 4, 8\\}$.",
      "b) Escolhendo os pares em sequência: $\\binom82\\binom62\\binom42\\binom22 = 2520$; a ordem dos $4$ pares não importa: $\\frac{2520}{4!} = 105$.",
    ],
  },
  {
    ...d(22), theme: "funcoes", topic: "Paridade de função por partes", difficulty: 2, tools: ["functions"],
    statement: [
      "Seja $f: [0, 1) \\to \\mathbb{R}$ definida por $f(x) = \\begin{cases} 2x, & 0 \\le x < 1/2 \\\\ 2x - 1, & 1/2 \\le x < 1 \\end{cases}$.",
      "Seja $g: (-1/2, 1/2) \\to \\mathbb{R}$ dada por $g(x) = \\begin{cases} f(x + 1/2), & -1/2 < x < 0 \\\\ 1 - f(x + 1/2), & 0 \\le x < 1/2 \\end{cases}$, com $f$ definida acima. Justificando a resposta, determine se $g$ é par, ímpar ou nem par nem ímpar.",
    ],
    answerTex: "g \\text{ é par}",
    hint: "Veja em que trecho de $f$ cai $x + \\frac12$ em cada caso.",
    solution: [
      "Se $-\\frac12 < x < 0$: $x + \\frac12 \\in \\left(0, \\frac12\\right)$, então $g(x) = 2x + 1$.",
      "Se $0 \\le x < \\frac12$: $x + \\frac12 \\in \\left[\\frac12, 1\\right)$, então $g(x) = 1 - (2x + 1 - 1) = 1 - 2x$.",
      "Logo $g(x) = 1 - 2|x|$ e $g(-x) = g(x)$: $g$ é par.",
    ],
    solutionScene: fn(["y = 1 - 2abs(x)"], 0, 0.5, 200),
  },
  {
    ...d(23), theme: "combinatoria", topic: "Coeficiente em (1 + x + x²)⁹", difficulty: 3, tools: [],
    statement: ["Determine o coeficiente de $x^4$ no desenvolvimento de $(1 + x + x^2)^9$."],
    answerTex: "414",
    hint: "Escolha quantos fatores contribuem com $x^2$ (zero, um ou dois) e complete com fatores $x$.",
    solution: [
      "Com $j$ fatores $x^2$ e $i$ fatores $x$, $2j + i = 4$: $(j, i) = (0, 4), (1, 2), (2, 0)$.",
      "$\\binom94 + \\binom91\\binom82 + \\binom92 = 126 + 9 \\cdot 28 + 36 = 414$.",
    ],
  },
  {
    ...d(24), theme: "trigonometria", topic: "Inequação logarítmica na base cos x", difficulty: 4, tools: [],
    statement: [
      "Determine para quais valores de $x \\in (-\\pi/2, \\pi/2)$ vale a desigualdade $\\log_{\\cos x}(4\\,\\mathrm{sen}^2x - 1) - \\log_{\\cos x}(4 - \\sec^2x) > 2$.",
    ],
    answerTex: "-\\frac\\pi4 < x < -\\frac\\pi6 \\ \\text{ ou } \\ \\frac\\pi6 < x < \\frac\\pi4",
    hint: "A base $\\cos x$ fica entre $0$ e $1$ ($x \\ne 0$): a desigualdade inverte ao tirar o logaritmo.",
    solution: [
      "Existência: $x \\ne 0$; $4\\,\\mathrm{sen}^2x > 1$ dá $|x| > \\frac\\pi6$; $\\sec^2x < 4$ dá $|x| < \\frac\\pi3$.",
      "$\\log_{\\cos x}\\frac{4\\,\\mathrm{sen}^2x - 1}{4 - \\sec^2x} > 2$ equivale a $\\frac{4\\,\\mathrm{sen}^2x - 1}{4 - \\sec^2x} < \\cos^2x$, ou seja, $\\frac{4\\,\\mathrm{sen}^2x - 1}{4\\cos^2x - 1} < 1$.",
      "Como $4\\cos^2x - 1 > 0$: $\\mathrm{sen}^2x < \\cos^2x$, isto é, $|x| < \\frac\\pi4$.",
      "Resposta: $\\frac\\pi6 < |x| < \\frac\\pi4$.",
    ],
  },
  {
    ...d(25), theme: "algebra", topic: "Raízes racionais de uma cúbica", difficulty: 3, tools: [],
    statement: [
      "Considere o polinômio $p(x) = x^3 + ax^2 + x + 1$, com raízes reais. O coeficiente $a$ é racional e a diferença entre duas de suas raízes também é racional. Nestas condições, analise se a seguinte afirmação é verdadeira:",
      "\"Se uma das raízes de $p(x)$ é racional, então todas as suas raízes são racionais.\"",
    ],
    answerTex: "\\text{verdadeira}",
    hint: "A soma das raízes é $-a$, racional. Junte isso à diferença racional.",
    solution: [
      "Sejam $\\alpha$ (racional), $\\beta$, $\\gamma$ as raízes, com $\\alpha + \\beta + \\gamma = -a \\in \\mathbb{Q}$, então $\\beta + \\gamma \\in \\mathbb{Q}$.",
      "Se a diferença racional envolve $\\alpha$ (por exemplo, $\\beta - \\alpha$), então $\\beta \\in \\mathbb{Q}$ e $\\gamma = -a - \\alpha - \\beta \\in \\mathbb{Q}$.",
      "Se é $\\beta - \\gamma \\in \\mathbb{Q}$, com $\\beta + \\gamma \\in \\mathbb{Q}$, então $\\beta$ e $\\gamma$ são racionais (semissoma e semidiferença).",
      "A afirmação é verdadeira.",
    ],
  },
  {
    ...d(26), theme: "espacial", topic: "Cone com medidas em PA", difficulty: 2, tools: [],
    statement: [
      "As medidas, em metros, do raio da base, da altura e da geratriz de um cone circular reto formam, nesta ordem, uma progressão aritmética de razão $2$ metros. Calcule a área total deste cone em m².",
    ],
    answerTex: "96\\pi \\text{ m}^2",
    hint: "Raio $h - 2$, altura $h$, geratriz $h + 2$, e Pitágoras.",
    solution: [
      "$(h + 2)^2 = h^2 + (h - 2)^2$ dá $h^2 - 8h = 0$, $h = 8$: raio $6$ e geratriz $10$.",
      "$A_T = \\pi R^2 + \\pi Rg = 36\\pi + 60\\pi = 96\\pi$ m².",
    ],
  },
  {
    ...d(27), theme: "algebra", topic: "Elemento da inversa de uma soma", difficulty: 3, tools: [],
    statement: [
      "Sejam as matrizes $A = \\begin{bmatrix} 1 & 0 & 1/2 & -1 \\\\ -2 & 5 & 2 & -3 \\\\ 1 & -1 & 2 & 1 \\\\ -5 & 1 & 3/2 & 0 \\end{bmatrix}$ e $B = \\begin{bmatrix} 1 & 3 & -1/2 & 1 \\\\ 1 & -2 & -2 & 3 \\\\ -1 & 1 & 1 & 1 \\\\ 5 & -1 & 1/2 & 5 \\end{bmatrix}$.",
      "Determine o elemento $c_{34}$ da matriz $C = (A + B)^{-1}$.",
    ],
    answerTex: "c_{34} = -\\dfrac{2}{11}",
    hint: "$A + B$ é bloco-diagonal. $c_{34} = \\frac{\\text{cofator de } (A+B)_{43}}{\\det(A + B)}$.",
    solution: [
      "$A + B = \\begin{bmatrix} 2 & 3 & 0 & 0 \\\\ -1 & 3 & 0 & 0 \\\\ 0 & 0 & 3 & 2 \\\\ 0 & 0 & 2 & 5 \\end{bmatrix}$, com $\\det = (6 + 3)(15 - 4) = 99$.",
      "Cofator do elemento da linha $4$, coluna $3$: $(-1)^7\\det\\begin{bmatrix} 2 & 3 & 0 \\\\ -1 & 3 & 0 \\\\ 0 & 0 & 2 \\end{bmatrix} = -18$.",
      "$c_{34} = \\frac{-18}{99} = -\\frac2{11}$.",
    ],
  },
  {
    ...d(28), theme: "algebra", topic: "PG infinita: índices pares e múltiplos de 3", difficulty: 3, tools: [],
    statement: [
      "Seja $(a_1, a_2, a_3, \\ldots, a_n, \\ldots)$ uma progressão geométrica infinita de razão positiva $r$, em que $a_1 = a$ é um número real não nulo. Sabendo que a soma de todos os termos de índices pares desta progressão geométrica é igual a $4$ e que a soma de todos os termos de índices múltiplos de $3$ é $16/13$, determine o valor de $a + r$.",
    ],
    answerTex: "a + r = 11",
    hint: "$\\frac{ar}{1 - r^2} = 4$ e $\\frac{ar^2}{1 - r^3} = \\frac{16}{13}$; divida uma pela outra.",
    solution: [
      "Dividindo: $r \\cdot \\frac{1 - r^2}{1 - r^3} = \\frac{4}{13}$, ou seja, $\\frac{r(1 + r)}{1 + r + r^2} = \\frac4{13}$.",
      "$13r + 13r^2 = 4 + 4r + 4r^2$, então $9r^2 + 9r - 4 = 0$ e, com $r > 0$, $r = \\frac13$.",
      "$a \\cdot \\frac13 = 4\\left(1 - \\frac19\\right)$ dá $a = \\frac{32}{3}$. Então $a + r = 11$.",
    ],
  },
  {
    ...d(29), theme: "analitica", topic: "Distância focal da hipérbole", difficulty: 2, tools: ["functions"],
    statement: ["Sabendo que $9y^2 - 16x^2 - 144y + 224x - 352 = 0$ é a equação de uma hipérbole, calcule sua distância focal."],
    answerTex: "10",
    hint: "Complete quadrados em $x$ e em $y$.",
    solution: [
      "$9(y - 8)^2 - 16(x - 7)^2 = 352 + 576 - 784 = 144$, isto é, $\\frac{(y - 8)^2}{16} - \\frac{(x - 7)^2}{9} = 1$.",
      "$c^2 = 16 + 9 = 25$, $c = 5$, distância focal $2c = 10$.",
    ],
    solutionScene: fn(["y = 8 + 4√(1 + (x - 7)²/9)", "y = 8 - 4√(1 + (x - 7)²/9)"], 7, 8, 25),
  },
  {
    ...d(30), theme: "plana", topic: "Círculo inscrito no losango", difficulty: 2, tools: [],
    statement: [
      "Considere um losango $ABCD$ cujo perímetro mede $100$ cm e cuja maior diagonal mede $40$ cm. Calcule a área, em cm², do círculo inscrito neste losango.",
    ],
    answerTex: "144\\pi \\text{ cm}^2",
    hint: "O raio do círculo inscrito é a altura do triângulo retângulo formado por meia diagonal, meia diagonal e um lado.",
    solution: [
      "Lado $25$, meia diagonal maior $20$, então a meia diagonal menor é $\\sqrt{625 - 400} = 15$.",
      "O raio é a altura relativa à hipotenusa: $R = \\frac{15 \\cdot 20}{25} = 12$. Área: $144\\pi$ cm².",
    ],
  },
];
