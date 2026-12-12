/**
 * ITA 2009, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app; respostas conferidas com a resolução comentada
 * do Objetivo. Na Q20, "pontos médios das faces" é lido como os centros das
 * faces do cubo (o Objetivo também dá C com essa ressalva).
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2009-3", exam: "ITA", year: 2009, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2009/3dia/ita2009_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2009-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Conjuntos no universo de 8 letras", difficulty: 2, tools: [],
    statement: [
      "Sejam $A$ e $B$ subconjuntos do conjunto universo $U = \\{a, b, c, d, e, f, g, h\\}$. Sabendo que $(B^C \\cup A)^C = \\{f, g, h\\}$, $B^C \\cap A = \\{a, b\\}$ e $A^C \\setminus B = \\{d, e\\}$, então, $n(P(A \\cap B))$ é igual a",
    ],
    options: ["$0$.", "$1$.", "$2$.", "$4$.", "$8$."],
    correct: 2,
    hint: "Traduza cada conjunto: $(B^C \\cup A)^C = B \\setminus A$, $B^C \\cap A = A \\setminus B$ e $A^C \\setminus B$ é o que fica fora de $A \\cup B$.",
    solution: [
      "$B \\setminus A = \\{f, g, h\\}$, $A \\setminus B = \\{a, b\\}$ e $(A \\cup B)^C = \\{d, e\\}$. Essas três partes e $A \\cap B$ dividem $U$.",
      "Sobra $A \\cap B = \\{c\\}$, que tem $2^1 = 2$ subconjuntos.",
    ],
  },
  {
    ...q(2), theme: "algebra", topic: "Carros flex e bicombustíveis", difficulty: 2, tools: [],
    statement: [
      "Uma empresa possui $1000$ carros, sendo uma parte com motor a gasolina e o restante com motor \"flex\" (que funciona com álcool e com gasolina). Numa determinada época, neste conjunto de $1000$ carros, $36\\%$ dos carros com motor a gasolina e $36\\%$ dos carros com motor \"flex\" sofrem conversão para também funcionar com gás GNV. Sabendo-se que, após esta conversão, $556$ dos $1000$ carros desta empresa são bicombustíveis, pode-se afirmar que o número de carros tricombustíveis é igual a",
    ],
    options: ["$246$.", "$252$.", "$260$.", "$268$.", "$284$."],
    correct: 1,
    hint: "Bicombustíveis são os carros a gasolina convertidos e os flex não convertidos.",
    solution: [
      "Seja $F$ o número de flex. Bicombustíveis: $0{,}36(1000 - F) + 0{,}64F = 556$, então $0{,}28F = 196$ e $F = 700$.",
      "Tricombustíveis são os flex convertidos: $0{,}36 \\cdot 700 = 252$.",
    ],
  },
  {
    ...q(3), theme: "funcoes", topic: "Equação funcional f(x+y) = f(x)f(y)", difficulty: 3, tools: [],
    statement: [
      "Seja $f: \\mathbb{R} \\to \\mathbb{R} \\setminus \\{0\\}$ uma função satisfazendo às condições:",
      "$f(x + y) = f(x)f(y)$, para todo $x, y \\in \\mathbb{R}$ e $f(x) \\ne 1$, para todo $x \\in \\mathbb{R} \\setminus \\{0\\}$.",
      "Das afirmações:",
      "I. $f$ pode ser ímpar.",
      "II. $f(0) = 1$.",
      "III. $f$ é injetiva.",
      "IV. $f$ não é sobrejetiva, pois $f(x) > 0$ para todo $x \\in \\mathbb{R}$.",
      "é(são) falsa(s) apenas",
    ],
    options: ["I e III.", "II e III.", "I e IV.", "IV.", "I."],
    correct: 4,
    hint: "Faça $y = 0$, depois $y = x$ com $x$ trocado por $\\frac x2$.",
    solution: [
      "$f(x) = f(x)f(0)$ com $f(x) \\ne 0$ dá $f(0) = 1$ (II verdadeira). Uma função ímpar teria $f(0) = 0$, então I é falsa.",
      "$f(x) = f\\left(\\frac x2\\right)^2 > 0$: $f$ não atinge valores negativos, logo não é sobrejetiva em $\\mathbb{R} \\setminus \\{0\\}$ (IV verdadeira).",
      "Se $f(a) = f(b)$, então $f(a - b)f(b) = f(b)$, logo $f(a - b) = 1$ e, pela hipótese, $a - b = 0$ (III verdadeira).",
      "Só I é falsa.",
    ],
  },
  {
    ...q(4), theme: "algebra", topic: "Potência na forma trigonométrica", difficulty: 2, tools: [],
    statement: [
      "Se $a = \\cos\\frac\\pi5$ e $b = \\mathrm{sen}\\frac\\pi5$, então, o número complexo $\\left(\\cos\\frac\\pi5 + i\\,\\mathrm{sen}\\frac\\pi5\\right)^{54}$ é igual a",
    ],
    options: ["$a + bi$.", "$-a + bi$.", "$(1 - 2a^2b^2) + ab(1 + b^2)i$.", "$a - bi$.", "$1 - 4a^2b^2 + 2ab(1 - b^2)i$."],
    correct: 1,
    hint: "De Moivre: o argumento vira $\\frac{54\\pi}{5}$; tire as voltas inteiras.",
    solution: [
      "$\\frac{54\\pi}{5} = 10\\pi + \\frac{4\\pi}{5}$, então o número é $\\cos\\frac{4\\pi}{5} + i\\,\\mathrm{sen}\\frac{4\\pi}{5}$.",
      "$\\cos\\frac{4\\pi}{5} = -\\cos\\frac\\pi5 = -a$ e $\\mathrm{sen}\\frac{4\\pi}{5} = \\mathrm{sen}\\frac\\pi5 = b$: resultado $-a + bi$.",
    ],
  },
  {
    ...q(5), theme: "algebra", topic: "Polinômio par", difficulty: 2, tools: [],
    statement: [
      "O polinômio de grau $4$ $(a + 2b + c)x^4 + (a + b + c)x^3 - (a - b)x^2 + (2a - b + c)x + 2(a + c)$, com $a, b, c \\in \\mathbb{R}$, é uma função par. Então, a soma dos módulos de suas raízes é igual a",
    ],
    options: ["$3 + \\sqrt3$.", "$2 + 3\\sqrt3$.", "$2 + \\sqrt2$.", "$1 + 2\\sqrt2$.", "$2 + 2\\sqrt2$."],
    correct: 4,
    hint: "Função par: coeficientes de $x^3$ e de $x$ nulos.",
    solution: [
      "$a + b + c = 0$ e $2a - b + c = 0$. Subtraindo: $a = 2b$, e então $c = -3b$.",
      "O polinômio fica $b x^4 - b x^2 - 2b = b(x^2 - 2)(x^2 + 1)$, com $b \\ne 0$ (grau $4$).",
      "Raízes $\\pm\\sqrt2$ e $\\pm i$: soma dos módulos $2\\sqrt2 + 2$.",
    ],
  },
  {
    ...q(6), theme: "algebra", topic: "Multiplicidade na composta", difficulty: 3, tools: [],
    statement: [
      "Considere as funções $f(x) = x^4 + 2x^3 - 2x - 1$ e $g(x) = x^2 - 2x + 1$. A multiplicidade das raízes não reais da função composta $f \\circ g$ é igual a",
    ],
    options: ["$1$.", "$2$.", "$3$.", "$4$.", "$5$."],
    correct: 2,
    hint: "Fatore $f$: $x = 1$ e $x = -1$ são raízes.",
    solution: [
      "$f(x) = (x - 1)(x + 1)^3$ e $g(x) = (x - 1)^2$.",
      "$f(g(x)) = \\left[(x - 1)^2 - 1\\right]\\left[(x - 1)^2 + 1\\right]^3$.",
      "As raízes não reais vêm de $(x - 1)^2 = -1$, isto é, $x = 1 \\pm i$, cada uma com multiplicidade $3$.",
    ],
  },
  {
    ...q(7), theme: "algebra", topic: "Equação recíproca do 4º grau", difficulty: 3, tools: [],
    statement: [
      "Suponha que os coeficientes reais $a$ e $b$ da equação $x^4 + ax^3 + bx^2 + ax + 1 = 0$ são tais que a equação admite solução não real $r$ com $|r| \\ne 1$. Das seguintes afirmações:",
      "I. A equação admite quatro raízes distintas, sendo todas não reais.",
      "II. As raízes podem ser duplas.",
      "III. Das quatro raízes, duas podem ser reais.",
      "é(são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas II e III.", "nenhuma."],
    correct: 0,
    hint: "Equação recíproca: se $r$ é raiz, $\\frac1r$ também é. E os coeficientes são reais.",
    solution: [
      "Dividindo por $x^4$ vê-se que $\\frac1r$ é raiz; por coeficientes reais, $\\bar r$ e $\\frac1{\\bar r}$ também.",
      "Como $r$ não é real, $r \\ne \\bar r$; como $|r| \\ne 1$, $\\frac1r \\ne \\bar r$ e $|\\frac1r| \\ne |r|$. As quatro raízes $r$, $\\bar r$, $\\frac1r$, $\\frac1{\\bar r}$ são distintas e não reais.",
      "Então I é verdadeira e II e III são falsas.",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Raízes em progressão geométrica", difficulty: 2, tools: [],
    statement: [
      "Se as soluções da equação algébrica $2x^3 - ax^2 + bx + 54 = 0$, com coeficientes $a, b \\in \\mathbb{R}$, $b \\ne 0$, formam, numa determinada ordem, uma progressão geométrica, então, $\\frac ab$ é igual a",
    ],
    options: ["$-3$.", "$-\\frac13$.", "$\\frac13$.", "$1$.", "$3$."],
    correct: 1,
    hint: "Raízes $\\frac rq$, $r$, $rq$: o produto é $r^3$.",
    solution: [
      "Produto das raízes: $r^3 = -\\frac{54}{2} = -27$, então $r = -3$ é raiz.",
      "$2(-27) - 9a - 3b + 54 = 0$ dá $9a = -3b$, logo $\\frac ab = -\\frac13$.",
    ],
  },
  {
    ...q(9), theme: "algebra", topic: "Mínimos quadrados", difficulty: 3, tools: [],
    statement: [
      "Dados $A \\in M_{3\\times2}(\\mathbb{R})$ e $b \\in M_{3\\times1}(\\mathbb{R})$, dizemos que $X_0 \\in M_{2\\times1}(\\mathbb{R})$ é a melhor aproximação quadrática do sistema $AX = b$ quando $\\sqrt{(AX_0 - b)^t(AX_0 - b)}$ assume o menor valor possível. Então, dado o sistema $\\begin{bmatrix} -1 & 0 \\\\ 0 & 1 \\\\ 1 & 0 \\end{bmatrix}\\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} 1 \\\\ 1 \\\\ 1 \\end{bmatrix}$, a sua melhor aproximação quadrática é",
    ],
    options: [
      "$\\begin{bmatrix} 1 \\\\ -1 \\end{bmatrix}$.",
      "$\\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix}$.",
      "$\\begin{bmatrix} -2 \\\\ 0 \\end{bmatrix}$.",
      "$\\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}$.",
      "$\\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$.",
    ],
    correct: 4,
    hint: "A expressão é a distância entre $AX_0$ e $b$. Escreva o quadrado dela em função de $x$ e $y$.",
    solution: [
      "$(AX - b)^t(AX - b) = (-x - 1)^2 + (y - 1)^2 + (x - 1)^2 = 2x^2 + 2 + (y - 1)^2$.",
      "O mínimo é com $x = 0$ e $y = 1$: $X_0 = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$.",
    ],
  },
  {
    ...q(10), theme: "algebra", topic: "Sistema 2×2 com condição de ortogonalidade", difficulty: 3, tools: [],
    statement: [
      "O sistema $\\begin{cases} a_1x + b_1y = c_1 \\\\ a_2x + b_2y = c_2 \\end{cases}$, $a_1, a_2, b_1, b_2, c_1, c_2 \\in \\mathbb{R}$, com $(c_1, c_2) \\ne (0, 0)$, $a_1c_1 + a_2c_2 = b_1c_1 + b_2c_2 = 0$, é",
    ],
    options: [
      "determinado.",
      "determinado somente quando $c_1 \\ne 0$ e $c_2 \\ne 0$.",
      "determinado somente quando $c_1 \\ne 0$ e $c_2 = 0$ ou $c_1 = 0$ e $c_2 \\ne 0$.",
      "impossível.",
      "indeterminado.",
    ],
    correct: 3,
    hint: "Multiplique a 1ª equação por $c_1$, a 2ª por $c_2$ e some.",
    solution: [
      "$c_1(a_1x + b_1y) + c_2(a_2x + b_2y) = (a_1c_1 + a_2c_2)x + (b_1c_1 + b_2c_2)y = 0$ para quaisquer $x, y$.",
      "Mas, se houvesse solução, essa soma valeria $c_1^2 + c_2^2 > 0$. Contradição: o sistema é impossível.",
    ],
  },
  {
    ...q(11), theme: "algebra", topic: "Matriz simétrica com PG e AX = X", difficulty: 3, tools: [],
    statement: [
      "Seja $A \\in M_{2\\times2}(\\mathbb{R})$ uma matriz simétrica e não nula, cujos elementos são tais que $a_{11}$, $a_{12}$ e $a_{22}$ formam, nesta ordem, uma progressão geométrica de razão $q \\ne 1$ e $\\mathrm{tr}A = 5a_{11}$. Sabendo-se que o sistema $AX = X$ admite solução não nula $X \\in M_{2\\times1}(\\mathbb{R})$, pode-se afirmar que $a_{11}^2 + q^2$ é igual a",
    ],
    options: ["$\\frac{101}{25}$.", "$\\frac{121}{25}$.", "$5$.", "$\\frac{49}{9}$.", "$\\frac{25}{4}$."],
    correct: 0,
    hint: "$AX = X$ com $X \\ne 0$ equivale a $\\det(A - I) = 0$.",
    solution: [
      "Com $a_{11} = a$: $A = \\begin{bmatrix} a & aq \\\\ aq & aq^2 \\end{bmatrix}$, $a \\ne 0$. $\\mathrm{tr}A = a(1 + q^2) = 5a$ dá $q^2 = 4$.",
      "$\\det(A - I) = (a - 1)(aq^2 - 1) - a^2q^2 = 1 - a(1 + q^2) = 1 - 5a = 0$, logo $a = \\frac15$.",
      "$a^2 + q^2 = \\frac1{25} + 4 = \\frac{101}{25}$.",
    ],
  },
  {
    ...q(12), theme: "probabilidade", topic: "Exame de proficiência (Bayes)", difficulty: 2, tools: [],
    statement: [
      "Um certo exame de inglês é utilizado para classificar a proficiência de estrangeiros nesta língua. Dos estrangeiros que são proficientes em inglês, $75\\%$ são bem avaliados neste exame. Entre os não proficientes em inglês, $7\\%$ são eventualmente bem avaliados. Considere uma amostra de estrangeiros em que $18\\%$ são proficientes em inglês. Um estrangeiro, escolhido desta amostra ao acaso, realizou o exame sendo classificado como proficiente em inglês. A probabilidade deste estrangeiro ser efetivamente proficiente nesta língua é de aproximadamente",
    ],
    options: ["$73\\%$.", "$70\\%$.", "$68\\%$.", "$65\\%$.", "$64\\%$."],
    correct: 1,
    hint: "Divida os bem avaliados proficientes pelo total de bem avaliados.",
    solution: [
      "Bem avaliados e proficientes: $0{,}18 \\cdot 0{,}75 = 0{,}135$. Bem avaliados não proficientes: $0{,}82 \\cdot 0{,}07 = 0{,}0574$.",
      "$\\frac{0{,}135}{0{,}1924} \\approx 0{,}70$.",
    ],
  },
  {
    ...q(13), theme: "trigonometria", topic: "Raiz dupla e lei dos cossenos", difficulty: 3, tools: [],
    statement: [
      "Considere o triângulo $ABC$ de lados $a = \\overline{BC}$, $b = \\overline{AC}$ e $c = \\overline{AB}$ e ângulos internos $\\alpha = C\\hat AB$, $\\beta = A\\hat BC$ e $\\gamma = B\\hat CA$. Sabendo-se que a equação $x^2 - 2bx\\cos\\alpha + b^2 - a^2 = 0$ admite $c$ como raiz dupla, pode-se afirmar que",
    ],
    options: [
      "$\\alpha = 90^\\circ$.",
      "$\\beta = 60^\\circ$.",
      "$\\gamma = 90^\\circ$.",
      "O triângulo é retângulo apenas se $\\alpha = 45^\\circ$.",
      "O triângulo é retângulo e $b$ é hipotenusa.",
    ],
    correct: 4,
    hint: "Raiz dupla: discriminante nulo, e a raiz é $b\\cos\\alpha$.",
    solution: [
      "Discriminante nulo: $4b^2\\cos^2\\alpha = 4(b^2 - a^2)$, logo $a^2 = b^2\\,\\mathrm{sen}^2\\alpha$, isto é, $a = b\\,\\mathrm{sen}\\,\\alpha$.",
      "A raiz dupla é $c = b\\cos\\alpha$. Então $a^2 + c^2 = b^2$: o triângulo é retângulo com hipotenusa $b$ (ângulo reto em $B$).",
    ],
  },
  {
    ...q(14), theme: "analitica", topic: "Lugar geométrico: elipse", difficulty: 3, tools: ["functions"],
    statement: [
      "No plano, considere $S$ o lugar geométrico dos pontos cuja soma dos quadrados de suas distâncias à reta $t: x = 1$ e ao ponto $A = (3, 2)$ é igual a $4$. Então, $S$ é",
    ],
    options: [
      "uma circunferência de raio $\\sqrt2$ e centro $(2, 1)$.",
      "uma circunferência de raio $1$ e centro $(1, 2)$.",
      "uma hipérbole.",
      "uma elipse de eixos de comprimento $2\\sqrt2$ e $2$.",
      "uma elipse de eixos de comprimento $2$ e $1$.",
    ],
    correct: 3,
    hint: "A distância de $(x, y)$ à reta $x = 1$ é $|x - 1|$.",
    solution: [
      "$(x - 1)^2 + (x - 3)^2 + (y - 2)^2 = 4$. Como $(x - 1)^2 + (x - 3)^2 = 2(x - 2)^2 + 2$, fica $2(x - 2)^2 + (y - 2)^2 = 2$.",
      "$(x - 2)^2 + \\frac{(y - 2)^2}{2} = 1$: elipse com semieixos $1$ e $\\sqrt2$, ou seja, eixos $2$ e $2\\sqrt2$.",
    ],
    solutionScene: fn(["y = 2 + √(2 - 2(x - 2)²)", "y = 2 - √(2 - 2(x - 2)²)"], 2, 2, 80),
  },
  {
    ...q(15), theme: "plana", topic: "Raio inscrito com lei dos senos", difficulty: 3, tools: [],
    statement: [
      "Do triângulo de vértices $A$, $B$ e $C$, inscrito em uma circunferência de raio $R = 2$ cm, sabe-se que o lado $\\overline{BC}$ mede $2$ cm e o ângulo interno $A\\hat BC$ mede $30^\\circ$. Então, o raio da circunferência inscrita neste triângulo tem o comprimento, em cm, igual a",
    ],
    options: ["$2 - \\sqrt3$.", "$\\frac13$.", "$\\frac{\\sqrt2}{4}$.", "$2\\sqrt3 - 3$.", "$\\frac12$."],
    correct: 3,
    hint: "Lei dos senos: $\\frac{BC}{\\mathrm{sen}\\,\\hat A} = 2R$.",
    solution: [
      "$\\mathrm{sen}\\,\\hat A = \\frac{2}{4} = \\frac12$; $\\hat A = 150^\\circ$ não cabe com $\\hat B = 30^\\circ$, então $\\hat A = 30^\\circ$ e $\\hat C = 120^\\circ$.",
      "Isósceles: $AC = BC = 2$ e $AB = 2R\\,\\mathrm{sen}\\,120^\\circ = 2\\sqrt3$.",
      "Área $= \\frac12 \\cdot 2 \\cdot 2 \\cdot \\mathrm{sen}\\,120^\\circ = \\sqrt3$ e semiperímetro $p = 2 + \\sqrt3$.",
      "$r = \\frac{\\sqrt3}{2 + \\sqrt3} = \\sqrt3(2 - \\sqrt3) = 2\\sqrt3 - 3$.",
    ],
  },
  {
    ...q(16), theme: "analitica", topic: "Vértice e foco da parábola", difficulty: 2, tools: ["functions"],
    statement: ["A distância entre o vértice e o foco da parábola de equação $2x^2 - 4x - 4y + 3 = 0$ é igual a"],
    options: ["$2$.", "$\\frac32$.", "$1$.", "$\\frac34$.", "$\\frac12$."],
    correct: 4,
    hint: "Escreva na forma $(x - h)^2 = 4p(y - k)$; a distância pedida é $p$.",
    solution: [
      "$4y = 2(x - 1)^2 + 1$, ou seja, $(x - 1)^2 = 2\\left(y - \\frac14\\right)$.",
      "$4p = 2$, então $p = \\frac12$.",
    ],
    solutionScene: fn(["y = (x - 1)²/2 + 1/4"], 1, 1, 70),
  },
  {
    ...q(17), theme: "trigonometria", topic: "Simplificação com tg(x/2)", difficulty: 3, tools: [],
    statement: [
      "A expressão $\\frac{2\\left[\\mathrm{sen}\\left(x + \\frac{11}{2}\\pi\\right) + \\mathrm{cotg}^2 x\\right]\\mathrm{tg}\\frac x2}{1 + \\mathrm{tg}^2\\frac x2}$ é equivalente a",
    ],
    options: [
      "$[\\cos x - \\mathrm{sen}^2 x]\\,\\mathrm{cotg}\\,x$.",
      "$[\\mathrm{sen}\\,x + \\cos x]\\,\\mathrm{tg}\\,x$.",
      "$[\\cos^2 x - \\mathrm{sen}\\,x]\\,\\mathrm{cotg}^2 x$.",
      "$[1 - \\mathrm{cotg}^2 x]\\,\\mathrm{sen}\\,x$.",
      "$[1 + \\mathrm{cotg}^2 x][\\mathrm{sen}\\,x + \\cos x]$.",
    ],
    correct: 0,
    hint: "$\\frac{2\\,\\mathrm{tg}\\frac x2}{1 + \\mathrm{tg}^2\\frac x2} = \\mathrm{sen}\\,x$ e $\\mathrm{sen}\\left(x + \\frac{11\\pi}{2}\\right) = -\\cos x$.",
    solution: [
      "A expressão é $\\mathrm{sen}\\,x\\left(\\mathrm{cotg}^2 x - \\cos x\\right) = \\frac{\\cos^2 x}{\\mathrm{sen}\\,x} - \\mathrm{sen}\\,x\\cos x$.",
      "$= \\frac{\\cos x}{\\mathrm{sen}\\,x}\\left(\\cos x - \\mathrm{sen}^2 x\\right) = \\left[\\cos x - \\mathrm{sen}^2 x\\right]\\mathrm{cotg}\\,x$.",
    ],
  },
  {
    ...q(18), theme: "analitica", topic: "Corda com ponto médio dado", difficulty: 2, tools: [],
    statement: [
      "Sejam $C$ uma circunferência de raio $R > 4$ e centro $(0, 0)$ e $\\overline{AB}$ uma corda de $C$. Sabendo que $(1, 3)$ é ponto médio de $\\overline{AB}$, então uma equação da reta que contém $\\overline{AB}$ é",
    ],
    options: ["$y + 3x - 6 = 0$.", "$3y + x - 10 = 0$.", "$2y + x - 7 = 0$.", "$y + x - 4 = 0$.", "$2y + 3x - 9 = 0$."],
    correct: 1,
    hint: "O raio que passa pelo ponto médio de uma corda é perpendicular a ela.",
    solution: [
      "$OM$ tem inclinação $3$, então a corda tem inclinação $-\\frac13$ e passa por $(1, 3)$.",
      "$y - 3 = -\\frac13(x - 1)$, isto é, $3y + x - 10 = 0$.",
    ],
  },
  {
    ...q(19), theme: "espacial", topic: "Esfera inscrita em cone", difficulty: 3, tools: [],
    statement: [
      "Uma esfera é colocada no interior de um cone circular reto de $8$ cm de altura e de $60^\\circ$ de ângulo de vértice. Os pontos de contato da esfera com a superfície lateral do cone definem uma circunferência e distam $2\\sqrt3$ cm do vértice do cone. O volume do cone não ocupado pela esfera, em cm³, é igual a",
    ],
    options: ["$\\frac{416}{9}\\pi$.", "$\\frac{480}{9}\\pi$.", "$\\frac{500}{9}\\pi$.", "$\\frac{512}{9}\\pi$.", "$\\frac{542}{9}\\pi$."],
    correct: 0,
    hint: "No corte pelo eixo, o segmento do vértice ao ponto de contato, o raio da esfera e a distância do vértice ao centro formam um triângulo retângulo com ângulo de $30^\\circ$ no vértice.",
    solution: [
      "$\\mathrm{tg}\\,30^\\circ = \\frac{r}{2\\sqrt3}$, então o raio da esfera é $r = 2$.",
      "Raio da base do cone: $8\\,\\mathrm{tg}\\,30^\\circ = \\frac{8}{\\sqrt3}$. Volume do cone: $\\frac13\\pi\\frac{64}{3} \\cdot 8 = \\frac{512\\pi}{9}$.",
      "Esfera: $\\frac43\\pi \\cdot 8 = \\frac{96\\pi}{9}$. Diferença: $\\frac{416\\pi}{9}$.",
    ],
  },
  {
    ...q(20), theme: "espacial", topic: "Octaedro dos centros das faces de um cubo", difficulty: 3, tools: [],
    statement: [
      "Os pontos $A = (3, 4)$ e $B = (4, 3)$ são vértices de um cubo, em que $\\overline{AB}$ é uma das arestas. A área lateral do octaedro cujos vértices são os pontos médios da face do cubo é igual a",
    ],
    options: ["$\\sqrt8$.", "$3$.", "$\\sqrt{12}$.", "$4$.", "$\\sqrt{18}$."],
    correct: 2,
    hint: "Entenda \"pontos médios das faces\" como os centros das faces. A aresta do octaedro liga centros de faces vizinhas.",
    solution: [
      "Aresta do cubo: $AB = \\sqrt2$.",
      "Dois centros de faces vizinhas distam $\\sqrt{\\left(\\frac{\\sqrt2}{2}\\right)^2 + \\left(\\frac{\\sqrt2}{2}\\right)^2} = 1$: o octaedro regular tem aresta $1$.",
      "Área das $8$ faces: $8 \\cdot \\frac{\\sqrt3}{4} = 2\\sqrt3 = \\sqrt{12}$.",
    ],
  },
  {
    ...d(21), theme: "funcoes", topic: "Inequação com módulo de logaritmo", difficulty: 4, tools: [],
    statement: [
      "Seja $S$ o conjunto solução da inequação $(x - 9)\\left|\\log_{x+4}(x^3 - 26x)\\right| \\le 0$.",
      "Determine o conjunto $S^C$.",
    ],
    answerTex: "S^C = \\{x \\in \\mathbb{R} \\mid x \\le -4 \\text{ ou } x = -3 \\text{ ou } 0 \\le x \\le \\sqrt{26} \\text{ ou } x > 9\\}",
    hint: "O módulo nunca é negativo. Comece pelo domínio do logaritmo.",
    solution: [
      "Domínio: $x + 4 > 0$, $x + 4 \\ne 1$ e $x(x^2 - 26) > 0$. Fica $D = \\left]-4, -3\\right[ \\cup \\left]-3, 0\\right[ \\cup \\left]\\sqrt{26}, +\\infty\\right[$.",
      "Como $|\\log| \\ge 0$, a inequação vale quando $x \\le 9$ ou quando o logaritmo é zero; o logaritmo é zero só onde $x^3 - 26x = 1$, e essas raízes ficam abaixo de $9$.",
      "Então $S = D \\cap \\left]-\\infty, 9\\right] = \\left]-4, -3\\right[ \\cup \\left]-3, 0\\right[ \\cup \\left]\\sqrt{26}, 9\\right]$.",
      "Complementar: $x \\le -4$, $x = -3$, $0 \\le x \\le \\sqrt{26}$ ou $x > 9$.",
    ],
  },
  {
    ...d(22), theme: "analitica", topic: "Região entre elipse e hipérbole", difficulty: 4, tools: ["functions"],
    statement: [
      "Sejam $x, y \\in \\mathbb{R}$ e $w = x^2(1 + 3i) + y^2(4 - i) - x(2 + 6i) + y(-16 + 4i) \\in \\mathbb{C}$. Identifique e esboce o conjunto $\\Omega = \\{(x, y) \\in \\mathbb{R}^2;\\ \\mathrm{Re}\\,w \\le -13 \\text{ e } \\mathrm{Im}\\,w \\le 4\\}$.",
    ],
    answerTex: "\\frac{(x-1)^2}{4} + (y-2)^2 \\le 1 \\ \\text{ e } \\ (x-1)^2 - \\frac{(y-2)^2}{3} \\le 1",
    hint: "Separe parte real e imaginária e complete quadrados em cada uma.",
    solution: [
      "$\\mathrm{Re}\\,w = x^2 + 4y^2 - 2x - 16y \\le -13$ vira $(x - 1)^2 + 4(y - 2)^2 \\le 4$: interior da elipse de centro $(1, 2)$ e semieixos $2$ e $1$.",
      "$\\mathrm{Im}\\,w = 3x^2 - y^2 - 6x + 4y \\le 4$ vira $3(x - 1)^2 - (y - 2)^2 \\le 3$: região entre os ramos da hipérbole $(x - 1)^2 - \\frac{(y - 2)^2}{3} = 1$, que contém o centro.",
      "$\\Omega$ é a elipse cheia sem as duas pontas laterais que ficam fora da hipérbole. As curvas se cortam em $(x - 1, y - 2) = \\left(\\pm\\frac{4}{\\sqrt{13}}, \\pm\\frac{3}{\\sqrt{13}}\\right)$.",
    ],
    solutionScene: fn([
      "y = 2 + √(1 - (x - 1)²/4)", "y = 2 - √(1 - (x - 1)²/4)",
      "y = 2 + √(3(x - 1)² - 3)", "y = 2 - √(3(x - 1)² - 3)",
    ], 1, 2, 70),
  },
  {
    ...d(23), theme: "funcoes", topic: "Inversa de função racional", difficulty: 2, tools: ["functions"],
    statement: [
      "Seja $f: \\mathbb{R} \\setminus \\{-1\\} \\to \\mathbb{R}$ definida por $f(x) = \\frac{2x + 3}{x + 1}$.",
      "a) Mostre que $f$ é injetora.",
      "b) Determine $D = \\{f(x);\\ x \\in \\mathbb{R} \\setminus \\{-1\\}\\}$ e $f^{-1}: D \\to \\mathbb{R} \\setminus \\{-1\\}$.",
    ],
    answerTex: "\\text{a) demonstração;}\\quad \\text{b) } D = \\mathbb{R} \\setminus \\{2\\},\\ f^{-1}(x) = \\frac{3 - x}{x - 2}",
    hint: "Escreva $f(x) = 2 + \\frac1{x + 1}$.",
    solution: [
      "a) $f(x) = 2 + \\frac{1}{x + 1}$. Se $f(x_1) = f(x_2)$, então $\\frac1{x_1 + 1} = \\frac1{x_2 + 1}$ e $x_1 = x_2$.",
      "b) $\\frac1{x + 1}$ assume todo valor real exceto $0$, então $D = \\mathbb{R} \\setminus \\{2\\}$.",
      "De $y = 2 + \\frac1{x + 1}$: $x + 1 = \\frac1{y - 2}$, logo $f^{-1}(x) = \\frac1{x - 2} - 1 = \\frac{3 - x}{x - 2}$.",
    ],
    solutionScene: fn(["y = (2x + 3)/(x + 1)", "y = (3 - x)/(x - 2)", "y = x"], 0.5, 0.5, 45),
  },
  {
    ...d(24), theme: "algebra", topic: "Raízes com partes imaginárias em PA", difficulty: 4, tools: [],
    statement: [
      "Suponha que a equação algébrica $x^{11} + \\sum_{n=1}^{10} a_n x^n + a_0 = 0$ tenha coeficientes reais $a_0, a_1, \\ldots, a_{10}$ tais que as suas onze raízes sejam todas simples e da forma $\\beta + i\\gamma_n$, em que $\\beta, \\gamma_n \\in \\mathbb{R}$ e os $\\gamma_n$, $n = 1, 2, \\ldots, 11$, formam uma progressão aritmética de razão real $\\gamma \\ne 0$. Considere as três afirmações abaixo e responda se cada uma delas é, respectivamente, verdadeira ou falsa, justificando sua resposta:",
      "I. Se $\\beta = 0$, então $a_0 = 0$.",
      "II. Se $a_{10} = 0$, então $\\beta = 0$.",
      "III. Se $\\beta = 0$, então $a_1 = 0$.",
    ],
    answerTex: "\\text{I verdadeira; II verdadeira; III falsa}",
    hint: "Coeficientes reais: o conjugado de cada raiz também é raiz. Isso força a PA dos $\\gamma_n$ a ser simétrica em torno de $0$.",
    solution: [
      "As raízes têm a mesma parte real $\\beta$; o conjugado de $\\beta + i\\gamma_n$ é $\\beta - i\\gamma_n$, também raiz. Então o conjunto $\\{\\gamma_n\\}$ é simétrico em torno de $0$ e, sendo $11$ termos em PA, o termo do meio é $0$: $\\gamma_n = (n - 6)\\gamma$.",
      "I) Com $\\beta = 0$, uma raiz é $0$, e $a_0 = -(\\text{produto das raízes}) = 0$. Verdadeira.",
      "II) $a_{10} = -(\\text{soma das raízes}) = -11\\beta$ (as partes imaginárias somam $0$). Se $a_{10} = 0$, $\\beta = 0$. Verdadeira.",
      "III) Com $\\beta = 0$: $p(x) = x\\prod_{k=1}^{5}(x^2 + k^2\\gamma^2)$, e $a_1 = \\prod_{k=1}^{5} k^2\\gamma^2 \\ne 0$. Falsa.",
    ],
  },
  {
    ...d(25), theme: "probabilidade", topic: "Pelo menos 4 de 6 aprovados", difficulty: 2, tools: [],
    statement: [
      "Um determinado concurso é realizado em duas etapas. Ao longo dos últimos anos, $20\\%$ dos candidatos do concurso têm conseguido na primeira etapa nota superior ou igual à nota mínima necessária para poder participar da segunda etapa. Se tomarmos $6$ candidatos dentre os muitos inscritos, qual é a probabilidade de no mínimo $4$ deles conseguirem nota para participar da segunda etapa?",
    ],
    answerTex: "\\dfrac{53}{3125}",
    hint: "Binomial com $n = 6$ e $p = \\frac15$; some os casos $4$, $5$ e $6$.",
    solution: [
      "$\\binom64\\frac{4^2}{5^6} + \\binom65\\frac{4}{5^6} + \\frac{1}{5^6} = \\frac{240 + 24 + 1}{15625} = \\frac{265}{15625} = \\frac{53}{3125}$ (cerca de $1{,}7\\%$).",
    ],
  },
  {
    ...d(26), theme: "algebra", topic: "Matrizes nulas e determinante", difficulty: 2, tools: [],
    statement: [
      "Sejam $A, B \\in M_{3\\times3}(\\mathbb{R})$. Mostre as propriedades abaixo:",
      "a) Se $AX$ é a matriz coluna nula, para todo $X \\in M_{3\\times1}(\\mathbb{R})$, então $A$ é a matriz nula.",
      "b) Se $A$ e $B$ são não nulas e tais que $AB$ é a matriz nula, então $\\det A = \\det B = 0$.",
    ],
    answerTex: "\\text{demonstração}",
    hint: "a) Teste com as colunas da identidade. b) Suponha um determinante não nulo e use a inversa.",
    solution: [
      "a) Com $X = e_j$ (coluna $j$ da identidade), $AX$ é a $j$-ésima coluna de $A$. Como é nula para $j = 1, 2, 3$, $A = 0$.",
      "b) Se $\\det A \\ne 0$, então $B = A^{-1}(AB) = A^{-1} \\cdot 0 = 0$, contra a hipótese. Logo $\\det A = 0$.",
      "Se $\\det B \\ne 0$, então $A = (AB)B^{-1} = 0$, também absurdo. Logo $\\det B = 0$.",
    ],
  },
  {
    ...d(27), theme: "trigonometria", topic: "Seno a partir de tg²(x + π/6)", difficulty: 3, tools: [],
    statement: ["Sabendo que $\\mathrm{tg}^2\\left(x + \\frac16\\pi\\right) = \\frac12$, para algum $x \\in \\left[0, \\frac12\\pi\\right]$, determine $\\mathrm{sen}\\,x$."],
    answerTex: "\\mathrm{sen}\\,x = \\frac{3 - \\sqrt6}{6}",
    hint: "Chame $\\theta = x + \\frac\\pi6 \\in \\left[\\frac\\pi6, \\frac{2\\pi}3\\right]$ e veja qual sinal da tangente é possível.",
    solution: [
      "Em $\\left]\\frac\\pi2, \\frac{2\\pi}{3}\\right]$ a tangente é no máximo $-\\sqrt3$, então não vale $-\\frac{1}{\\sqrt2}$. Logo $\\mathrm{tg}\\,\\theta = \\frac{1}{\\sqrt2}$ com $\\theta$ no 1º quadrante.",
      "$\\mathrm{sen}\\,\\theta = \\frac{1}{\\sqrt3}$ e $\\cos\\theta = \\frac{\\sqrt2}{\\sqrt3}$.",
      "$\\mathrm{sen}\\,x = \\mathrm{sen}\\left(\\theta - \\frac\\pi6\\right) = \\frac{1}{\\sqrt3} \\cdot \\frac{\\sqrt3}{2} - \\frac{\\sqrt2}{\\sqrt3} \\cdot \\frac12 = \\frac12 - \\frac{\\sqrt6}{6} = \\frac{3 - \\sqrt6}{6}$.",
    ],
  },
  {
    ...d(28), theme: "analitica", topic: "Reta tangente a 45° de outra", difficulty: 3, tools: ["functions"],
    statement: [
      "Dadas a circunferência $C: (x - 3)^2 + (y - 1)^2 = 20$ e a reta $r: 3x - y + 5 = 0$, considere a reta $t$ que tangencia $C$, forma um ângulo de $45^\\circ$ com $r$ e cuja distância à origem é $\\frac{3\\sqrt5}{5}$. Determine uma equação da reta $t$.",
    ],
    answerTex: "2x + y + 3 = 0",
    hint: "Ache as inclinações $m$ com $\\left|\\frac{m - 3}{1 + 3m}\\right| = 1$ e imponha distância ao centro igual ao raio.",
    solution: [
      "$\\left|\\frac{m - 3}{1 + 3m}\\right| = 1$ dá $m = -2$ ou $m = \\frac12$.",
      "$m = -2$: $2x + y - c = 0$ com $\\frac{|7 - c|}{\\sqrt5} = 2\\sqrt5$, ou seja, $c = -3$ ou $c = 17$. Distância à origem $\\frac{|c|}{\\sqrt5} = \\frac{3}{\\sqrt5}$ pede $|c| = 3$: $2x + y + 3 = 0$.",
      "$m = \\frac12$: $x - 2y + k = 0$ com $\\frac{|1 + k|}{\\sqrt5} = 2\\sqrt5$, ou seja, $k = 9$ ou $k = -11$; a distância à origem seria $\\frac{9}{\\sqrt5}$ ou $\\frac{11}{\\sqrt5}$, que não serve.",
    ],
    solutionScene: fn(["y = 1 + √(20 - (x - 3)²)", "y = 1 - √(20 - (x - 3)²)", "y = 3x + 5", "y = -2x - 3"], 1, 0, 30),
  },
  {
    ...d(29), theme: "analitica", topic: "Retas com inclinações em PA", difficulty: 2, tools: ["functions"],
    statement: [
      "Considere as $n$ retas $r_i: y = m_i x + 10$, $i = 1, 2, \\ldots, n$; $n \\ge 5$, em que os coeficientes $m_i$, em ordem crescente de $i$, formam uma progressão aritmética de razão $q > 0$. Se $m_1 = 0$ e a reta $r_5$ tangencia a circunferência de equação $x^2 + y^2 = 25$, determine o valor de $q$.",
    ],
    answerTex: "q = \\dfrac{\\sqrt3}{4}",
    hint: "$m_5 = 4q$. Tangência: distância da origem à reta igual a $5$.",
    solution: [
      "$r_5: 4q\\,x - y + 10 = 0$. Distância à origem: $\\frac{10}{\\sqrt{16q^2 + 1}} = 5$.",
      "$16q^2 + 1 = 4$, $q^2 = \\frac{3}{16}$ e, com $q > 0$, $q = \\frac{\\sqrt3}{4}$.",
    ],
    solutionScene: fn(["y = √(25 - x²)", "y = -√(25 - x²)", "y = √(3)x + 10", "y = 10"], 0, 2, 25),
  },
  {
    ...d(30), theme: "espacial", topic: "Pirâmide octogonal regular", difficulty: 3, tools: [],
    statement: [
      "A razão entre a área lateral e a área da base octogonal de uma pirâmide regular é igual a $\\sqrt5$. Exprima o volume desta pirâmide em termos da medida $a$ do apótema da base.",
    ],
    answerTex: "V = \\dfrac{16(\\sqrt2 - 1)a^3}{3}",
    hint: "Cada face lateral se projeta na base: a razão das áreas é a razão entre o apótema da pirâmide e o da base.",
    solution: [
      "Área lateral / área da base $= \\frac{g}{a} = \\sqrt5$, onde $g$ é o apótema da pirâmide. Então $g = a\\sqrt5$ e a altura é $h = \\sqrt{5a^2 - a^2} = 2a$.",
      "Lado do octógono: $\\ell = 2a\\,\\mathrm{tg}\\,22{,}5^\\circ = 2a(\\sqrt2 - 1)$. Área da base: $8 \\cdot \\frac{\\ell a}{2} = 8(\\sqrt2 - 1)a^2$.",
      "$V = \\frac13 \\cdot 8(\\sqrt2 - 1)a^2 \\cdot 2a = \\frac{16(\\sqrt2 - 1)a^3}{3}$.",
    ],
  },
];
