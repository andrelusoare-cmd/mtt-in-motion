/**
 * ITA 2015, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app; respostas conferidas com a resolução comentada
 * do Objetivo (gabarito oficial desse ano não disponível).
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2015-3", exam: "ITA", year: 2015, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2015/3dia/ita2015_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2015-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Dízimas, série geométrica e logaritmos", difficulty: 2, tools: [],
    statement: [
      "Considere as seguintes afirmações sobre números reais:",
      "I. Se a expansão decimal de $x$ é infinita e periódica, então $x$ é um número racional.",
      "II. $\\displaystyle\\sum_{n=0}^{\\infty} \\frac{1}{(\\sqrt2 - 1)\\sqrt2^{\\,n}} = \\frac{\\sqrt2}{1 - 2\\sqrt2}$.",
      "III. $\\ln\\sqrt[3]{e^2} + (\\log_3 2)(\\log_4 9)$ é um número racional.",
      "É (são) verdadeira(s):",
    ],
    options: ["nenhuma.", "apenas II.", "apenas I e II.", "apenas I e III.", "I, II e III."],
    correct: 3,
    hint: "II: a série é geométrica de razão $\\frac{1}{\\sqrt2}$ e só tem termos positivos. III: $\\log_4 9 = \\log_2 3$.",
    solution: [
      "I: dízima periódica é sempre fração. Verdadeira.",
      "II: a soma é $\\frac{1}{\\sqrt2 - 1} \\cdot \\frac{1}{1 - 1/\\sqrt2} = \\frac{\\sqrt2}{(\\sqrt2 - 1)^2} > 0$, mas $\\frac{\\sqrt2}{1 - 2\\sqrt2} < 0$. Falsa.",
      "III: $\\frac23 + \\log_3 2 \\cdot \\log_2 3 = \\frac23 + 1 = \\frac53$. Verdadeira.",
    ],
  },
  {
    ...q(2), theme: "algebra", topic: "Regiões no plano complexo", difficulty: 2, tools: [],
    statement: [
      "Sejam $A$, $B$ e $C$ os subconjuntos de $\\mathbb{C}$ definidos por $A = \\{z \\in \\mathbb{C} : |z + 2 - 3i| < \\sqrt{19}\\}$, $B = \\{z \\in \\mathbb{C} : |z + i| < 7/2\\}$ e $C = \\{z \\in \\mathbb{C} : z^2 + 6z + 10 = 0\\}$. Então, $(A \\setminus B) \\cap C$ é o conjunto",
    ],
    options: ["$\\{-1 - 3i, -1 + 3i\\}$.", "$\\{-3 - i, -3 + i\\}$.", "$\\{-3 + i\\}$.", "$\\{-3 - i\\}$.", "$\\{-1 + 3i\\}$."],
    correct: 2,
    hint: "$C = \\{-3 + i, -3 - i\\}$. Teste cada um em $A$ e em $B$.",
    solution: [
      "$-3 + i$: $|-1 - 2i|^2 = 5 < 19$ (está em $A$) e $|-3 + 2i| = \\sqrt{13} > \\frac72$ (fora de $B$).",
      "$-3 - i$: está em $A$ ($|-1 - 4i|^2 = 17$), mas $|-3| = 3 < \\frac72$, então está em $B$.",
      "Resposta: $\\{-3 + i\\}$.",
    ],
  },
  {
    ...q(3), theme: "trigonometria", topic: "Potência de complexo e funções inversas", difficulty: 2, tools: [],
    statement: [
      "Se $z = \\left(\\dfrac{1 + \\sqrt3 i}{1 - \\sqrt3 i}\\right)^{10}$, então o valor de $2\\,\\mathrm{arcsen}(\\mathrm{Re}(z)) + 5\\,\\mathrm{arctg}(2\\,\\mathrm{Im}(z))$ é igual a",
    ],
    options: ["$-\\frac{2\\pi}{3}$.", "$-\\frac\\pi3$.", "$\\frac{2\\pi}{3}$.", "$\\frac{4\\pi}{3}$.", "$\\frac{5\\pi}{3}$."],
    correct: 3,
    hint: "Na forma polar, $\\frac{1 + \\sqrt3 i}{1 - \\sqrt3 i} = \\frac{e^{i\\pi/3}}{e^{-i\\pi/3}}$.",
    solution: [
      "$z = e^{i \\cdot 20\\pi/3} = e^{i \\cdot 2\\pi/3}$: $\\mathrm{Re}(z) = -\\frac12$ e $\\mathrm{Im}(z) = \\frac{\\sqrt3}{2}$.",
      "$2\\,\\mathrm{arcsen}\\left(-\\frac12\\right) + 5\\,\\mathrm{arctg}\\sqrt3 = -\\frac\\pi3 + \\frac{5\\pi}{3} = \\frac{4\\pi}{3}$.",
    ],
  },
  {
    ...q(4), theme: "analitica", topic: "Circunferência entre retas paralelas", difficulty: 1, tools: [],
    statement: [
      "Seja $C$ uma circunferência tangente simultaneamente às retas $r: 3x + 4y - 4 = 0$ e $s: 3x + 4y - 19 = 0$. A área do círculo determinado por $C$ é igual a",
    ],
    options: ["$\\frac{5\\pi}{7}$.", "$\\frac{4\\pi}{5}$.", "$\\frac{3\\pi}{2}$.", "$\\frac{8\\pi}{3}$.", "$\\frac{9\\pi}{4}$."],
    correct: 4,
    hint: "As retas são paralelas: a distância entre elas é o diâmetro.",
    solution: ["Distância: $\\frac{|19 - 4|}{5} = 3$, raio $\\frac32$ e área $\\frac{9\\pi}{4}$."],
  },
  {
    ...q(5), theme: "algebra", topic: "Sequência de Fibonacci", difficulty: 2, tools: [],
    statement: [
      "Seja $(a_1, a_2, a_3, \\ldots)$ a sequência definida da seguinte forma: $a_1 = 1$, $a_2 = 1$ e $a_n = a_{n-1} + a_{n-2}$ para $n \\ge 3$. Considere as afirmações a seguir:",
      "I. Existem três termos consecutivos, $a_p, a_{p+1}, a_{p+2}$, que, nesta ordem, formam uma progressão geométrica.",
      "II. $a_7$ é um número primo.",
      "III. Se $n$ é múltiplo de $3$, então $a_n$ é par.",
      "É (são) verdadeira(s)",
    ],
    options: ["apenas II.", "apenas I e II.", "apenas I e III.", "apenas II e III.", "I, II e III."],
    correct: 3,
    hint: "Liste os termos: $1, 1, 2, 3, 5, 8, 13, \\ldots$ e olhe a paridade.",
    solution: [
      "I: seria preciso $a_{p+1}^2 = a_p a_{p+2}$, mas na Fibonacci essa diferença é sempre $\\pm1$ (identidade de Cassini). Falsa.",
      "II: $a_7 = 13$, primo. Verdadeira.",
      "III: as paridades se repetem como ímpar, ímpar, par: os termos de posição múltipla de 3 são pares. Verdadeira.",
    ],
  },
  {
    ...q(6), theme: "funcoes", topic: "Equação racional com parâmetros inteiros", difficulty: 3, tools: [],
    statement: [
      "Considere a equação $\\dfrac{a}{1 - x^2} - \\dfrac{b}{x - 1/2} = 5$, com $a$ e $b$ números inteiros positivos. Das afirmações:",
      "I. Se $a = 1$ e $b = 2$, então $x = 0$ é uma solução da equação.",
      "II. Se $x$ é solução da equação, então $x \\ne \\frac12$, $x \\ne -1$ e $x \\ne 1$.",
      "III. $x = \\frac23$ não pode ser solução da equação.",
      "É (são) verdadeira(s)",
    ],
    options: ["apenas II.", "apenas I e II.", "apenas I e III.", "apenas II e III.", "I, II e III."],
    correct: 4,
    hint: "III: substitua $x = \\frac23$ e veja se a equação em $a$ e $b$ tem solução inteira (pense em restos na divisão por 3).",
    solution: [
      "I: $1 - \\frac{2}{-1/2} = 1 + 4 = 5$. Verdadeira.",
      "II: esses valores anulam denominadores. Verdadeira.",
      "III: $\\frac{9a}{5} - 6b = 5 \\Rightarrow 9a - 30b = 25$; o lado esquerdo é múltiplo de 3 e $25$ não é. Verdadeira.",
    ],
  },
  {
    ...q(7), theme: "algebra", topic: "Polinômio com raiz dupla", difficulty: 3, tools: [],
    statement: [
      "Considere o polinômio $p$ dado por $p(x) = 2x^3 + ax^2 + bx - 16$, com $a, b \\in \\mathbb{R}$. Sabendo-se que $p$ admite raiz dupla e que $2$ é uma raiz de $p$, então o valor de $b - a$ é igual a",
    ],
    options: ["$-36$.", "$-12$.", "$6$.", "$12$.", "$24$."],
    correct: 1,
    hint: "O produto das raízes é $\\frac{16}{2} = 8$.",
    solution: [
      "Se a raiz dupla for $r$ e a outra $2$: $2r^2 = 8 \\Rightarrow r = \\pm 2$. Com $r = 2$ a raiz seria tripla, então $r = -2$.",
      "$p(x) = 2(x + 2)^2(x - 2) = 2x^3 + 4x^2 - 8x - 16$: $a = 4$, $b = -8$ e $b - a = -12$.",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Resto da divisão usando raízes", difficulty: 2, tools: [],
    statement: [
      "Seja $p$ o polinômio dado por $p(x) = \\sum_{j=0}^{15} a_j x^j$, com $a_j \\in \\mathbb{R}$, $j = 0, 1, \\ldots, 15$, e $a_{15} \\ne 0$. Sabendo-se que $i$ é uma raiz de $p$ e que $p(2) = 1$, então o resto da divisão de $p$ pelo polinômio $q$, dado por $q(x) = x^3 - 2x^2 + x - 2$, é igual a",
    ],
    options: ["$\\frac15 x^2 - \\frac15$.", "$\\frac15 x^2 + \\frac15$.", "$\\frac25 x^2 + \\frac25$.", "$\\frac35 x^2 - \\frac35$.", "$\\frac35 x^2 + \\frac15$."],
    correct: 1,
    hint: "$q(x) = (x - 2)(x^2 + 1)$. Coeficientes reais: $-i$ também é raiz de $p$.",
    solution: [
      "O resto $R$ tem grau até 2, com $R(i) = R(-i) = 0$ e $R(2) = p(2) = 1$.",
      "$R = k(x^2 + 1)$ com $5k = 1$: $R = \\frac15 x^2 + \\frac15$.",
    ],
  },
  {
    ...q(9), theme: "trigonometria", topic: "Triângulo retângulo com lados em função de a", difficulty: 3, tools: [],
    statement: [
      "Considere todos os triângulos retângulos com os lados medindo $\\sqrt a$, $2\\sqrt a$ e $a$. Dentre esses triângulos, o de maior hipotenusa tem seu menor ângulo, em radianos, igual a",
    ],
    options: ["$\\mathrm{arctg}\\frac{\\sqrt3}{4}$.", "$\\mathrm{arctg}\\frac{\\sqrt3}{3}$.", "$\\mathrm{arctg}\\frac12$.", "$\\mathrm{arctg}\\frac35$.", "$\\mathrm{arctg}\\frac45$."],
    correct: 2,
    hint: "A hipotenusa pode ser $a$ ou $2\\sqrt a$. Teste os dois casos com Pitágoras.",
    solution: [
      "Hipotenusa $a$: $a + 4a = a^2 \\Rightarrow a = 5$. Hipotenusa $2\\sqrt a$: $a + a^2 = 4a \\Rightarrow a = 3$, hipotenusa $2\\sqrt3 < 5$.",
      "Maior hipotenusa: catetos $\\sqrt5$ e $2\\sqrt5$. O menor ângulo tem tangente $\\frac{\\sqrt5}{2\\sqrt5} = \\frac12$.",
    ],
  },
  {
    ...q(10), theme: "trigonometria", topic: "Equação linear em seno e cosseno", difficulty: 2, tools: [],
    statement: ["Os valores de $x \\in [0, 2\\pi]$ que satisfazem a equação $2\\,\\mathrm{sen}\\,x - \\cos x = 1$ são"],
    options: [
      "$\\arccos\\left(\\frac35\\right)$ e $\\pi$.", "$\\mathrm{arcsen}\\left(\\frac35\\right)$ e $\\pi$.", "$\\mathrm{arcsen}\\left(-\\frac45\\right)$ e $\\pi$.",
      "$\\arccos\\left(-\\frac45\\right)$ e $\\pi$.", "$\\arccos\\left(\\frac45\\right)$ e $\\pi$.",
    ],
    correct: 0,
    hint: "Troque $t = \\mathrm{tg}\\frac x2$ (e confira à parte $x = \\pi$, onde $t$ não existe).",
    solution: [
      "$x = \\pi$: $0 - (-1) = 1$. Serve.",
      "Com $t = \\mathrm{tg}\\frac x2$: $\\frac{4t - (1 - t^2)}{1 + t^2} = 1 \\Rightarrow t = \\frac12$, então $\\mathrm{sen}\\,x = \\frac45$ e $\\cos x = \\frac35$: $x = \\arccos\\frac35$.",
    ],
  },
  {
    ...q(11), theme: "trigonometria", topic: "Equações biquadradas em cosseno", difficulty: 3, tools: [],
    statement: [
      "Sejam $\\alpha$ e $\\beta$ números reais tais que $\\alpha, \\beta, \\alpha + \\beta \\in\\, ]0, 2\\pi[$ e satisfazem as equações $\\cos^2\\frac\\alpha2 = \\frac45\\cos^4\\frac\\alpha2 + \\frac15$ e $\\cos^2\\frac\\beta3 = \\frac47\\cos^4\\frac\\beta3 + \\frac37$.",
      "Então, o menor valor de $\\cos(\\alpha + \\beta)$ é igual a",
    ],
    options: ["$-1$.", "$-\\frac{\\sqrt3}{2}$.", "$-\\frac{\\sqrt2}{2}$.", "$-\\frac12$.", "$0$."],
    correct: 1,
    hint: "Chame $c = \\cos^2$ do arco: são equações do 2º grau em $c$. Descarte $c = 1$ pelos intervalos.",
    solution: [
      "$4c^2 - 5c + 1 = 0$: $c = \\frac14$ (pois $\\frac\\alpha2 \\in\\, ]0, \\pi[$). Então $\\frac\\alpha2 = \\frac\\pi3$ ou $\\frac{2\\pi}{3}$: $\\alpha = \\frac{2\\pi}{3}$ ou $\\frac{4\\pi}{3}$.",
      "$4c^2 - 7c + 3 = 0$: $c = \\frac34$, e com $\\frac\\beta3 \\in\\, ]0, \\frac{2\\pi}{3}[$ resta $\\frac\\beta3 = \\frac\\pi6$: $\\beta = \\frac\\pi2$.",
      "$\\alpha + \\beta = \\frac{7\\pi}{6}$ ou $\\frac{11\\pi}{6}$: cossenos $-\\frac{\\sqrt3}{2}$ e $\\frac{\\sqrt3}{2}$. O menor é $-\\frac{\\sqrt3}{2}$.",
    ],
  },
  {
    ...q(12), theme: "algebra", topic: "Matriz com linhas em PA e colunas em PG", difficulty: 2, tools: [],
    statement: [
      "Seja $A = (a_{ij})_{5 \\times 5}$ a matriz tal que $a_{ij} = 2^{i-1}(2j - 1)$, $1 \\le i, j \\le 5$. Considere as afirmações a seguir:",
      "I. Os elementos de cada linha $i$ formam uma progressão aritmética de razão $2^i$.",
      "II. Os elementos de cada coluna $j$ formam uma progressão geométrica de razão $2$.",
      "III. $\\mathrm{tr}\\,A$ é um número primo.",
      "É (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas I e II.", "apenas II e III.", "apenas I e III.", "I, II e III."],
    correct: 4,
    hint: "Na linha $i$, $j$ aumentar de 1 soma $2 \\cdot 2^{i-1}$. Calcule o traço somando $a_{ii}$.",
    solution: [
      "I: razão $2^{i-1} \\cdot 2 = 2^i$. II: descer uma linha multiplica por 2. Ambas verdadeiras.",
      "III: $\\mathrm{tr}\\,A = 1 + 6 + 20 + 56 + 144 = 227$, que é primo. Verdadeira.",
    ],
  },
  {
    ...q(13), theme: "algebra", topic: "Soma de potências de matriz", difficulty: 3, tools: [],
    statement: [
      "Considere a matriz $M = (m_{ij})_{2 \\times 2}$ tal que $m_{ij} = j - i + 1$, $i, j = 1, 2$. Sabendo-se que $\\det\\left(\\displaystyle\\sum_{k=1}^{n} M^k - n\\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\end{pmatrix}\\right) = 252$, então o valor de $n$ é igual a",
    ],
    options: ["$4$.", "$5$.", "$6$.", "$7$.", "$8$."],
    correct: 2,
    hint: "$M = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$ e $M^k = \\begin{pmatrix} 1 & 2k \\\\ 0 & 1 \\end{pmatrix}$.",
    solution: [
      "$\\sum M^k = \\begin{pmatrix} n & n(n + 1) \\\\ 0 & n \\end{pmatrix}$; subtraindo, fica $\\begin{pmatrix} 0 & n(n + 1) \\\\ -n & 0 \\end{pmatrix}$.",
      "$\\det = n^2(n + 1) = 252 = 36 \\cdot 7 \\Rightarrow n = 6$.",
    ],
  },
  {
    ...q(14), theme: "analitica", topic: "Distâncias, simetria e triângulo equilátero", difficulty: 2, tools: [],
    statement: [
      "Considere os pontos $A = (0, -1)$, $B = (0, 5)$ e a reta $r: 2x - 3y + 6 = 0$. Das afirmações a seguir:",
      "I. $d(A, r) = d(B, r)$.",
      "II. $B$ é simétrico de $A$ em relação à reta $r$.",
      "III. $\\overline{AB}$ é base de um triângulo equilátero $ABC$, de vértice $C = (-3\\sqrt3, 2)$ ou $C = (3\\sqrt3, 2)$.",
      "É (são) verdadeira(s) apenas",
    ],
    options: ["I.", "II.", "I e II.", "I e III.", "II e III."],
    correct: 3,
    hint: "Para a simetria, $AB$ precisaria ser perpendicular a $r$.",
    solution: [
      "I: $\\frac{|3 + 6|}{\\sqrt{13}} = \\frac{|-15 + 6|}{\\sqrt{13}}$. Verdadeira.",
      "II: o ponto médio $(0, 2)$ está em $r$, mas $AB$ é vertical e $r$ não é horizontal. Falsa.",
      "III: $AB = 6$; o terceiro vértice fica na mediatriz $y = 2$, a $3\\sqrt3$ do ponto $(0, 2)$. Verdadeira.",
    ],
  },
  {
    ...q(15), theme: "analitica", topic: "Triângulo isósceles com base numa reta", difficulty: 2, tools: [],
    statement: [
      "Dados o ponto $A = \\left(4, \\frac{25}{6}\\right)$ e a reta $r: 3x + 4y - 12 = 0$, considere o triângulo de vértices $ABC$, cuja base $\\overline{BC}$ está contida em $r$ e a medida dos lados $\\overline{AB}$ e $\\overline{AC}$ é igual a $\\frac{25}{6}$. Então, a área e o perímetro desse triângulo são, respectivamente, iguais a",
    ],
    options: [
      "$\\frac{22}{3}$ e $\\frac{40}{3}$.", "$\\frac{23}{3}$ e $\\frac{40}{3}$.", "$\\frac{25}{3}$ e $\\frac{31}{3}$.", "$\\frac{25}{3}$ e $\\frac{35}{3}$.", "$\\frac{25}{3}$ e $\\frac{40}{3}$.",
    ],
    correct: 4,
    hint: "A altura é $d(A, r)$. Depois use Pitágoras para metade da base.",
    solution: [
      "$d(A, r) = \\frac{|12 + \\frac{50}{3} - 12|}{5} = \\frac{10}{3}$.",
      "Metade da base: $\\sqrt{\\left(\\frac{25}{6}\\right)^2 - \\left(\\frac{10}{3}\\right)^2} = \\frac52$, base $5$.",
      "Área $\\frac{5 \\cdot \\frac{10}{3}}{2} = \\frac{25}{3}$ e perímetro $5 + \\frac{25}{3} = \\frac{40}{3}$.",
    ],
  },
  {
    ...q(16), theme: "analitica", topic: "Lugares geométricos e pontos colineares", difficulty: 3, tools: [],
    statement: [
      "Considere as afirmações a seguir:",
      "I. O lugar geométrico do ponto médio de um segmento $\\overline{AB}$, com comprimento $l$ fixado, cujos extremos se deslocam livremente sobre os eixos coordenados é uma circunferência.",
      "II. O lugar geométrico dos pontos $(x, y)$ tais que $6x^3 + x^2 y - xy^2 - 4x^2 - 2xy = 0$ é um conjunto finito no plano cartesiano $\\mathbb{R}^2$.",
      "III. Os pontos $(2, 3)$, $(4, -1)$ e $(3, 1)$ pertencem a uma circunferência.",
      "Destas, é (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "I e II.", "I e III."],
    correct: 0,
    hint: "I: o ponto médio da hipotenusa dista $\\frac l2$ da origem. II: ponha $x$ em evidência. III: os pontos são colineares?",
    solution: [
      "I: com $A = (a, 0)$ e $B = (0, b)$, o ponto médio dista $\\frac{\\sqrt{a^2 + b^2}}{2} = \\frac l2$ da origem. Verdadeira.",
      "II: a equação é $x(6x^2 + xy - y^2 - 4x - 2y) = 0$, que contém toda a reta $x = 0$. Falsa.",
      "III: os três pontos estão na reta $y = -2x + 7$; nenhuma circunferência passa por três pontos alinhados. Falsa.",
    ],
  },
  {
    ...q(17), theme: "plana", topic: "Trapézio isósceles e cruzamento das diagonais", difficulty: 3, tools: [],
    statement: [
      "Seja $ABCD$ um trapézio isósceles com base maior $\\overline{AB}$ medindo $15$, o lado $\\overline{AD}$ medindo $9$ e o ângulo $A\\hat DB$ reto. A distância entre o lado $\\overline{AB}$ e o ponto $E$ em que as diagonais se cortam é",
    ],
    options: ["$\\frac{21}{8}$.", "$\\frac{27}{8}$.", "$\\frac{35}{8}$.", "$\\frac{37}{8}$.", "$\\frac{45}{8}$."],
    correct: 4,
    hint: "No triângulo retângulo $ADB$, $BD = 12$. Ache a altura e a base menor; as diagonais se cortam na razão das bases.",
    solution: [
      "Altura $h = \\frac{9 \\cdot 12}{15} = \\frac{36}{5}$ e projeção de $AD$ sobre $AB$: $\\frac{81}{15} = \\frac{27}{5}$.",
      "Base menor: $15 - 2 \\cdot \\frac{27}{5} = \\frac{21}{5}$. Razão das bases $15 : \\frac{21}{5} = 25 : 7$.",
      "$E$ divide a altura na razão $25 : 7$, a partir de $AB$: distância $\\frac{25}{32} \\cdot \\frac{36}{5} = \\frac{45}{8}$.",
    ],
  },
  {
    ...q(18), theme: "plana", topic: "Tangente à circunferência inscrita", difficulty: 2, tools: [],
    statement: [
      "Num triângulo $PQR$, considere os pontos $M$ e $N$ pertencentes aos lados $\\overline{PQ}$ e $\\overline{PR}$, respectivamente, tais que o segmento $\\overline{MN}$ seja tangente à circunferência inscrita ao triângulo $PQR$. Sabendo-se que o perímetro do triângulo $PQR$ é $25$ e que a medida de $\\overline{QR}$ é $10$, então o perímetro do triângulo $PMN$ é igual a",
    ],
    options: ["$5$.", "$6$.", "$8$.", "$10$.", "$15$."],
    correct: 0,
    hint: "Tangentes traçadas de um mesmo ponto são iguais. O perímetro de $PMN$ é o dobro da tangente traçada de $P$.",
    solution: [
      "A tangente de $P$ à circunferência inscrita mede $p - QR = 12{,}5 - 10 = 2{,}5$.",
      "Trocando $MN$ pelos dois pedaços tangentes, o perímetro de $PMN$ é $2 \\cdot 2{,}5 = 5$.",
    ],
  },
  {
    ...q(19), theme: "analitica", topic: "Potência de ponto e circunferência tangente", difficulty: 3, tools: ["functions"],
    statement: [
      "Considere uma circunferência $C$, no primeiro quadrante, tangente ao eixo $Ox$ e à reta $r: x - y = 0$. Sabendo-se que a potência do ponto $O = (0, 0)$ em relação a essa circunferência é igual a $4$, então o centro e o raio de $C$ são, respectivamente, iguais a",
    ],
    options: [
      "$(2, 2\\sqrt2 - 2)$ e $2\\sqrt2 - 2$.", "$\\left(2, \\frac{\\sqrt2}{2} - \\frac12\\right)$ e $\\frac{\\sqrt2}{2} - \\frac12$.", "$(2, \\sqrt2 - 1)$ e $\\sqrt2 - 1$.",
      "$(2, 2 - \\sqrt2)$ e $2 - \\sqrt2$.", "$(2, 4\\sqrt2 - 4)$ e $4\\sqrt2 - 4$.",
    ],
    correct: 0,
    hint: "Centro $(h, k)$ com raio $k$. A potência de $O$ é $h^2 + k^2 - k^2$.",
    solution: [
      "$h^2 = 4 \\Rightarrow h = 2$.",
      "Tangente a $y = x$: $\\frac{|2 - k|}{\\sqrt2} = k \\Rightarrow k = \\frac{2}{1 + \\sqrt2} = 2\\sqrt2 - 2$.",
    ],
    solutionScene: fn(["y = x", "y = 2√(2) - 2 + √((2√(2) - 2)² - (x - 2)²)", "y = 2√(2) - 2 - √((2√(2) - 2)² - (x - 2)²)"], 1.5, 0.8, 140),
  },
  {
    ...q(20), theme: "espacial", topic: "Líquido no cone: volume dobrado", difficulty: 1, tools: [],
    statement: [
      "Uma taça em forma de cone circular reto contém um certo volume de um líquido cuja superfície dista $h$ do vértice do cone. Adicionando-se um volume idêntico de líquido na taça, a superfície do líquido, em relação à original, subirá de",
    ],
    options: ["$\\sqrt[3]{2} - h$.", "$\\sqrt[3]{2} - 1$.", "$(\\sqrt[3]{2} - 1)h$.", "$h$.", "$\\frac h2$."],
    correct: 2,
    hint: "Cones semelhantes: o volume varia com o cubo da altura.",
    solution: ["Volume dobrado: nova altura $\\sqrt[3]{2}\\,h$. A superfície sobe $(\\sqrt[3]{2} - 1)h$."],
  },
  {
    ...d(21), theme: "funcoes", topic: "Máximo de duas funções com módulo", difficulty: 3, tools: ["functions"],
    statement: [
      "Considere as funções $f_1, f_2, f : \\mathbb{R} \\to \\mathbb{R}$, sendo $f_1(x) = \\frac12|x| + 3$, $f_2(x) = \\frac32|x + 1|$ e $f(x)$ igual ao maior valor entre $f_1(x)$ e $f_2(x)$, para cada $x \\in \\mathbb{R}$. Determine:",
      "a) Todos os $x \\in \\mathbb{R}$ tais que $f_1(x) = f_2(x)$.",
      "b) O menor valor assumido pela função $f$.",
      "c) Todas as soluções da equação $f(x) = 5$.",
    ],
    answerTex: "\\text{a) } x = -\\tfrac92 \\text{ ou } x = \\tfrac32;\\quad \\text{b) } 3;\\quad \\text{c) } x = -4 \\text{ ou } x = \\tfrac73",
    hint: "Divida em $x < -1$, $-1 \\le x < 0$ e $x \\ge 0$. Entre os dois pontos de encontro, $f_1$ está por cima.",
    solution: [
      "a) $x \\ge 0$: $\\frac x2 + 3 = \\frac32(x + 1) \\Rightarrow x = \\frac32$. $-1 \\le x < 0$: daria $x = \\frac34$, fora. $x < -1$: $-\\frac x2 + 3 = -\\frac32(x + 1) \\Rightarrow x = -\\frac92$.",
      "b) Em $\\left[-\\frac92, \\frac32\\right]$, $f = f_1$, com mínimo $3$ em $x = 0$; fora, $f = f_2$, que já passa de $\\frac{15}{4}$. Menor valor: $3$.",
      "c) Com $f_1 = 5$: $|x| = 4$, e só $x = -4$ está no intervalo. Com $f_2 = 5$ para $x > \\frac32$: $x = \\frac73$ (para $x < -\\frac92$ não há solução).",
    ],
    solutionScene: fn(["y = abs(x)/2 + 3", "y = 3abs(x + 1)/2"], -1, 3, 45),
  },
  {
    ...d(22), theme: "algebra", topic: "Raiz complexa de módulo 1", difficulty: 4, tools: [],
    statement: [
      "Considere o polinômio $p$ dado por $p(z) = 18z^3 + \\beta z^2 - 7z - \\beta$, em que $\\beta$ é um número real.",
      "a) Determine todos os valores de $\\beta$ sabendo-se que $p$ tem uma raiz de módulo igual a $1$ e parte imaginária não nula.",
      "b) Para cada um dos valores de $\\beta$ obtidos em a), determine todas as raízes do polinômio $p$.",
    ],
    answerTex: "\\beta = 15:\\ \\tfrac56,\\ \\tfrac{-5 \\pm i\\sqrt{11}}{6};\\quad \\beta = -15:\\ -\\tfrac56,\\ \\tfrac{5 \\pm i\\sqrt{11}}{6}",
    hint: "Com coeficientes reais, $z$ e $\\bar z$ são raízes e $z\\bar z = 1$. Use as relações de Girard com a terceira raiz $r$.",
    solution: [
      "Produto: $z\\bar z\\, r = \\frac{\\beta}{18} \\Rightarrow r = \\frac{\\beta}{18}$. Soma: $2\\,\\mathrm{Re}(z) + r = -\\frac{\\beta}{18} \\Rightarrow 2\\,\\mathrm{Re}(z) = -\\frac\\beta9$.",
      "Soma dos produtos dois a dois: $1 + r \\cdot 2\\,\\mathrm{Re}(z) = -\\frac{7}{18} \\Rightarrow 1 - \\frac{\\beta^2}{162} = -\\frac{7}{18} \\Rightarrow \\beta^2 = 225$, $\\beta = \\pm 15$.",
      "$\\beta = 15$: $r = \\frac56$ e $z^2 + \\frac53 z + 1 = 0$, $z = \\frac{-5 \\pm i\\sqrt{11}}{6}$. $\\beta = -15$: $r = -\\frac56$ e $z = \\frac{5 \\pm i\\sqrt{11}}{6}$.",
    ],
  },
  {
    ...d(23), theme: "algebra", topic: "PA e PG entrelaçadas", difficulty: 3, tools: [],
    statement: [
      "Sabe-se que $1, B, C, D$ e $E$ são cinco números reais que satisfazem às propriedades:",
      "(i) $B, C, D, E$ são dois a dois distintos;",
      "(ii) os números $1, B, C$, e os números $1, C, E$, estão, nesta ordem, em progressão aritmética;",
      "(iii) os números $B, C, D, E$, estão, nesta ordem, em progressão geométrica.",
      "Determine $B, C, D, E$.",
    ],
    answerTex: "B = \\tfrac14,\\ C = -\\tfrac12,\\ D = 1,\\ E = -2",
    hint: "Escreva $C = Bq$ e $E = Bq^3$ e use as duas condições de PA.",
    solution: [
      "$2B = 1 + Bq \\Rightarrow B = \\frac{1}{2 - q}$ e $2Bq = 1 + Bq^3 \\Rightarrow B(2q - q^3) = 1$.",
      "Igualando: $2q - q^3 = 2 - q \\Rightarrow q^3 - 3q + 2 = (q - 1)^2(q + 2) = 0$.",
      "$q = 1$ deixaria os termos iguais; com $q = -2$: $B = \\frac14$, $C = -\\frac12$, $D = 1$, $E = -2$.",
    ],
  },
  {
    ...d(24), theme: "algebra", topic: "Máximo de um módulo na circunferência unitária", difficulty: 3, tools: [],
    statement: [
      "Seja $M \\subset \\mathbb{R}$ dado por $M = \\{|z^2 + az - 1| : z \\in \\mathbb{C} \\text{ e } |z| = 1\\}$, com $a \\in \\mathbb{R}$. Determine o maior elemento de $M$ em função de $a$.",
    ],
    answerTex: "\\sqrt{a^2 + 4}",
    hint: "Com $|z| = 1$, $\\frac1z = \\bar z$. Ponha $z$ em evidência.",
    solution: [
      "$z^2 + az - 1 = z\\left(z + a - \\frac1z\\right) = z(z - \\bar z + a) = z(a + 2i\\,\\mathrm{sen}\\,\\theta)$, com $z = \\cos\\theta + i\\,\\mathrm{sen}\\,\\theta$.",
      "O módulo é $\\sqrt{a^2 + 4\\,\\mathrm{sen}^2\\theta}$, máximo quando $\\mathrm{sen}^2\\theta = 1$: $\\sqrt{a^2 + 4}$.",
    ],
  },
  {
    ...d(25), theme: "algebra", topic: "Polinômios com coeficientes 1 e 2", difficulty: 2, tools: [],
    statement: [
      "Seja $S$ o conjunto de todos os polinômios de grau $4$ que têm três dos seus coeficientes iguais a $2$ e os outros dois iguais a $1$.",
      "a) Determine o número de elementos de $S$.",
      "b) Determine o subconjunto de $S$ formado pelos polinômios que têm $-1$ como uma de suas raízes.",
    ],
    answerTex: "\\text{a) } 10;\\quad \\text{b) } 2x^4 + 2x^3 + x^2 + 2x + 1,\\ x^4 + 2x^3 + 2x^2 + 2x + 1,\\ x^4 + 2x^3 + x^2 + 2x + 2",
    hint: "$p(-1) = 0$ significa: soma dos coeficientes de grau par = soma dos de grau ímpar.",
    solution: [
      "a) São 5 coeficientes; basta escolher os 2 que valem 1: $\\binom52 = 10$.",
      "b) A soma de todos é $8$, então cada grupo soma $4$. Os de grau ímpar são só dois ($x^3$ e $x$): os dois valem $2$.",
      "Entre os de grau par ($x^4$, $x^2$, $x^0$), um vale 2 e dois valem 1: três polinômios.",
    ],
  },
  {
    ...d(26), theme: "probabilidade", topic: "Probabilidade condicional com trocas de sinal", difficulty: 3, tools: [],
    statement: [
      "Três pessoas, aqui designadas por $A$, $B$ e $C$, realizam o seguinte experimento: $A$ recebe um cartão em branco e nele assinala o sinal $+$ ou o sinal $-$, passando em seguida a $B$, que mantém ou troca o sinal marcado por $A$ e repassa o cartão a $C$. Este, por sua vez, também opta por manter ou trocar o sinal do cartão. Sendo de $1/3$ a probabilidade de $A$ escrever o sinal $+$ e de $2/3$ as respectivas probabilidades de $B$ e $C$ trocarem o sinal recebido, determine a probabilidade de $A$ haver escrito o sinal $+$ sabendo-se ter sido este o sinal ao término do experimento.",
    ],
    answerTex: "\\dfrac{5}{13}",
    hint: "O sinal final é o de $A$ quando há um número par de trocas.",
    solution: [
      "Número par de trocas: $\\left(\\frac13\\right)^2 + \\left(\\frac23\\right)^2 = \\frac59$; ímpar: $\\frac49$.",
      "$P(\\text{final } +) = \\frac13 \\cdot \\frac59 + \\frac23 \\cdot \\frac49 = \\frac{13}{27}$.",
      "$P(A \\text{ escreveu } + \\mid \\text{final } +) = \\frac{5/27}{13/27} = \\frac{5}{13}$.",
    ],
  },
  {
    ...d(27), theme: "trigonometria", topic: "Arco metade: sen π/12 e sen π/24", difficulty: 3, tools: [],
    statement: [
      "Seja $n$ um inteiro positivo tal que $\\mathrm{sen}\\,\\frac{\\pi}{2n} = \\sqrt{\\frac{2 - \\sqrt3}{4}}$.",
      "a) Determine $n$.",
      "b) Determine $\\mathrm{sen}\\,\\frac{\\pi}{24}$.",
    ],
    answerTex: "\\text{a) } n = 6;\\quad \\text{b) } \\mathrm{sen}\\tfrac{\\pi}{24} = \\tfrac{\\sqrt{8 - 2\\sqrt6 - 2\\sqrt2}}{4}",
    hint: "Use $\\mathrm{sen}^2\\theta = \\frac{1 - \\cos 2\\theta}{2}$.",
    solution: [
      "a) $\\frac{1 - \\cos 2\\theta}{2} = \\frac{2 - \\sqrt3}{4} \\Rightarrow \\cos 2\\theta = \\frac{\\sqrt3}{2}$, $\\theta = \\frac{\\pi}{12} = \\frac{\\pi}{2n}$, logo $n = 6$.",
      "b) $\\cos\\frac{\\pi}{12} = \\frac{\\sqrt6 + \\sqrt2}{4}$, então $\\mathrm{sen}^2\\frac{\\pi}{24} = \\frac{1 - \\frac{\\sqrt6 + \\sqrt2}{4}}{2} = \\frac{4 - \\sqrt6 - \\sqrt2}{8}$.",
      "$\\mathrm{sen}\\frac{\\pi}{24} = \\frac{\\sqrt{8 - 2\\sqrt6 - 2\\sqrt2}}{4}$ (positivo).",
    ],
  },
  {
    ...d(28), theme: "algebra", topic: "Dois sistemas indeterminados ao mesmo tempo", difficulty: 3, tools: [],
    statement: [
      "Sejam $\\alpha$ e $\\beta$ números reais não nulos. Determine os valores de $b, c, d$, bem como a relação entre $\\alpha$ e $\\beta$ para que ambos os sistemas lineares $S$ e $T$ a seguir sejam compatíveis indeterminados.",
      "$S\\begin{cases} 2x + by = \\alpha \\\\ cx + y = \\beta \\end{cases} \\qquad T\\begin{cases} cx + 3y = \\alpha \\\\ 4x + dy = \\beta \\end{cases}$",
    ],
    answerTex: "b = \\pm\\tfrac{\\sqrt2}{2},\\ c = \\pm 2\\sqrt2,\\ d = \\pm 3\\sqrt2,\\ \\alpha = \\pm\\tfrac{\\sqrt2}{2}\\beta \\ (\\text{mesmo sinal})",
    hint: "Indeterminado com duas equações: as linhas (com o termo independente) são proporcionais.",
    solution: [
      "$S$: $(2, b, \\alpha) = b\\,(c, 1, \\beta)$, logo $bc = 2$ e $\\alpha = b\\beta$.",
      "$T$: $(c, 3, \\alpha) = m\\,(4, d, \\beta)$, logo $c = 4m$, $md = 3$ e $\\alpha = m\\beta$. Então $m = b$ e $c = 4b$.",
      "$4b^2 = 2 \\Rightarrow b = \\pm\\frac{\\sqrt2}{2}$, $c = \\pm 2\\sqrt2$, $d = \\frac3b = \\pm 3\\sqrt2$ e $\\alpha = b\\beta$ (mesmo sinal em tudo).",
    ],
  },
  {
    ...d(29), theme: "analitica", topic: "Par de retas numa equação do 2º grau", difficulty: 3, tools: ["functions"],
    statement: [
      "Sabe-se que a equação $3x^2 + 5xy - 2y^2 - 3x + 8y - 6 = 0$ representa a reunião de duas retas concorrentes, $r$ e $s$, formando um ângulo agudo $\\theta$. Determine a tangente de $\\theta$.",
    ],
    answerTex: "\\mathrm{tg}\\,\\theta = 7",
    hint: "Fatore a parte quadrática: $3x^2 + 5xy - 2y^2 = (3x - y)(x + 2y)$.",
    solution: [
      "Procurando $(3x - y + p)(x + 2y + q)$: $3q + p = -3$ e $2p - q = 8$ dão $p = 3$, $q = -2$ (e $pq = -6$ confere).",
      "Retas $y = 3x + 3$ e $y = -\\frac x2 + 1$: $\\mathrm{tg}\\,\\theta = \\left|\\frac{3 + \\frac12}{1 - \\frac32}\\right| = 7$.",
    ],
    solutionScene: fn(["y = 3x + 3", "y = -x/2 + 1"], -0.5, 1, 60),
  },
  {
    ...d(30), theme: "espacial", topic: "Tetraedro dobrando um retângulo", difficulty: 4, tools: [],
    statement: [
      "Na construção de um tetraedro, dobra-se uma folha retangular de papel, com lados de $3$ cm e $4$ cm, ao longo de uma de suas diagonais, de modo que essas duas partes da folha formem um ângulo reto e constituam duas faces do tetraedro. Numa segunda etapa, de maneira adequada, completa-se com outro papel as faces restantes para formar o tetraedro. Obtenha as medidas das arestas do tetraedro.",
    ],
    answerTex: "3,\\ 3,\\ 4,\\ 4,\\ 5 \\text{ e } \\tfrac{\\sqrt{337}}{5} \\text{ cm}",
    hint: "Projete $B$ e $D$ sobre a diagonal $AC$. Com os planos perpendiculares, a distância $BD$ sai de Pitágoras em 3D.",
    solution: [
      "Cinco arestas vêm da folha: $3$, $3$, $4$, $4$ e a diagonal $5$. Falta $BD$.",
      "$B$ e $D$ distam $\\frac{12}{5}$ da diagonal; suas projeções ficam a $\\frac{16}{5}$ e $\\frac95$ de $A$, isto é, a $\\frac75$ uma da outra.",
      "$BD^2 = \\left(\\frac{12}{5}\\right)^2 + \\left(\\frac{12}{5}\\right)^2 + \\left(\\frac75\\right)^2 = \\frac{337}{25}$, então $BD = \\frac{\\sqrt{337}}{5}$.",
    ],
  },
];
