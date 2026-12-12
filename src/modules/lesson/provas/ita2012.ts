/**
 * ITA 2012, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app; respostas conferidas com a resolução comentada
 * do Objetivo (gabarito oficial desse ano não disponível). Na Q27 os dados
 * do enunciado são incompatíveis, e a resposta é que não existe n.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2012-3", exam: "ITA", year: 2012, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2012/3dia/ita2012_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2012-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "combinatoria", topic: "Trocar 25 centavos em moedas", difficulty: 1, tools: [],
    statement: [
      "Deseja-se trocar uma moeda de $25$ centavos, usando-se apenas moedas de $1$, $5$ e $10$ centavos. Então, o número de diferentes maneiras em que a moeda de $25$ centavos pode ser trocada é igual a",
    ],
    options: ["$6$.", "$8$.", "$10$.", "$12$.", "$14$."],
    correct: 3,
    hint: "Fixe o número de moedas de 10 e conte as possibilidades de moedas de 5; o resto é completado com moedas de 1.",
    solution: ["Nenhuma de 10: $0$ a $5$ de 5 ($6$ modos). Uma de 10: $0$ a $3$ de 5 ($4$). Duas de 10: $0$ ou $1$ de 5 ($2$). Total $12$."],
  },
  {
    ...q(2), theme: "probabilidade", topic: "Pelo menos um acerto", difficulty: 1, tools: [],
    statement: [
      "Dois atiradores acertam o alvo uma vez a cada três disparos. Se os dois atiradores disparam simultaneamente, então a probabilidade do alvo ser atingido pelo menos uma vez é igual a",
    ],
    options: ["$\\frac29$.", "$\\frac13$.", "$\\frac49$.", "$\\frac59$.", "$\\frac23$."],
    correct: 3,
    hint: "Use o complementar: os dois erram.",
    solution: ["$1 - \\left(\\frac23\\right)^2 = \\frac59$."],
  },
  {
    ...q(3), theme: "algebra", topic: "Quociente de complexos na forma polar", difficulty: 2, tools: [],
    statement: [
      "Sejam $z = n^2(\\cos 45^\\circ + i\\,\\mathrm{sen}\\,45^\\circ)$ e $w = n(\\cos 15^\\circ + i\\,\\mathrm{sen}\\,15^\\circ)$, em que $n$ é o menor inteiro positivo tal que $(1 + i)^n$ é real. Então, $\\frac zw$ é igual a",
    ],
    options: ["$\\sqrt3 + i$.", "$2(\\sqrt3 + i)$.", "$2(\\sqrt2 + i)$.", "$2(\\sqrt2 - i)$.", "$2(\\sqrt3 - i)$."],
    correct: 1,
    hint: "$1 + i = \\sqrt2\\,e^{i\\pi/4}$: $(1 + i)^n$ é real quando $\\frac{n\\pi}{4}$ é múltiplo de $\\pi$.",
    solution: [
      "Menor $n$: $4$. Então $\\frac zw = \\frac{16}{4}(\\cos 30^\\circ + i\\,\\mathrm{sen}\\,30^\\circ) = 4\\left(\\frac{\\sqrt3}{2} + \\frac i2\\right) = 2(\\sqrt3 + i)$.",
    ],
  },
  {
    ...q(4), theme: "algebra", topic: "Argumento de um produto", difficulty: 1, tools: [],
    statement: ["Se $\\arg z = \\frac\\pi4$, então um valor para $\\arg(-2iz)$ é"],
    options: ["$-\\frac\\pi2$.", "$\\frac\\pi4$.", "$\\frac\\pi2$.", "$\\frac{3\\pi}{4}$.", "$\\frac{7\\pi}{4}$."],
    correct: 4,
    hint: "Multiplicar por $-2i$ soma o argumento de $-i$, que é $-\\frac\\pi2$.",
    solution: ["$\\frac\\pi4 - \\frac\\pi2 = -\\frac\\pi4$, que equivale a $\\frac{7\\pi}{4}$."],
  },
  {
    ...q(5), theme: "algebra", topic: "Racionalidade de três números", difficulty: 2, tools: [],
    statement: [
      "Sejam $r_1$, $r_2$ e $r_3$ números reais tais que $r_1 - r_2$ e $r_1 + r_2 + r_3$ são racionais. Das afirmações:",
      "I. Se $r_1$ é racional ou $r_2$ é racional, então $r_3$ é racional;",
      "II. Se $r_3$ é racional, então $r_1 + r_2$ é racional;",
      "III. Se $r_3$ é racional, então $r_1$ e $r_2$ são racionais,",
      "é (são) sempre verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas I e II.", "I, II e III."],
    correct: 4,
    hint: "Somas e diferenças de racionais são racionais.",
    solution: [
      "I: se um de $r_1, r_2$ é racional, o outro também (pela diferença), e então $r_3$ é racional.",
      "II: $r_1 + r_2 = (r_1 + r_2 + r_3) - r_3$. III: conhecendo $r_1 + r_2$ e $r_1 - r_2$ racionais, $r_1$ e $r_2$ são racionais.",
    ],
  },
  {
    ...q(6), theme: "algebra", topic: "Relações de Girard com condições extras", difficulty: 3, tools: [],
    statement: [
      "As raízes $x_1$, $x_2$ e $x_3$ do polinômio $p(x) = 16 + ax - (4 + \\sqrt2)x^2 + x^3$ estão relacionadas pelas equações: $x_1 + 2x_2 + \\frac{x_3}{2} = 2$ e $x_1 - 2x_2 - \\sqrt2 x_3 = 0$",
      "Então, o coeficiente $a$ é igual a",
    ],
    options: ["$2(1 - \\sqrt2)$.", "$\\sqrt2 - 4$.", "$2(2 + \\sqrt2)$.", "$4 + \\sqrt2$.", "$4(\\sqrt2 - 1)$."],
    correct: 4,
    hint: "Junte as duas condições com $x_1 + x_2 + x_3 = 4 + \\sqrt2$ e resolva o sistema linear.",
    solution: [
      "O sistema dá $x_1 = 2\\sqrt2$, $x_2 = -\\sqrt2$ e $x_3 = 4$ (confere: produto $-16$).",
      "$a = x_1x_2 + x_1x_3 + x_2x_3 = -4 + 8\\sqrt2 - 4\\sqrt2 = 4(\\sqrt2 - 1)$.",
    ],
  },
  {
    ...q(7), theme: "algebra", topic: "PA com termos em x, y e z", difficulty: 2, tools: [],
    statement: [
      "Sabe-se que $(x + 2y,\\ 3x - 5y,\\ 8x - 2y,\\ 11x - 7y + 2z)$ é uma progressão aritmética com o último termo igual a $-127$. Então, o produto $xyz$ é igual a",
    ],
    options: ["$-60$.", "$-30$.", "$0$.", "$30$.", "$60$."],
    correct: 0,
    hint: "Iguale as diferenças consecutivas e use o último termo.",
    solution: [
      "$2x - 7y = 5x + 3y \\Rightarrow 3x = -10y$; $5x + 3y = 3x - 5y + 2z \\Rightarrow z = x + 4y$.",
      "Com $11x - 7y + 2z = -127$: $x = -10$, $y = 3$, $z = 2$ e $xyz = -60$.",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Polinômio de grau 5 com raízes complexas", difficulty: 3, tools: [],
    statement: [
      "Considere um polinômio $p(x)$, de grau $5$, com coeficientes reais. Sabe-se que $-2i$ e $i - \\sqrt3$ são duas de suas raízes. Sabe-se, ainda, que dividindo-se $p(x)$ pelo polinômio $q(x) = x - 5$ obtém-se resto zero e que $p(1) = 20(5 + 2\\sqrt3)$. Então, $p(-1)$ é igual a",
    ],
    options: ["$5(5 - 2\\sqrt3)$.", "$15(5 - 2\\sqrt3)$.", "$30(5 - 2\\sqrt3)$.", "$45(5 - 2\\sqrt3)$.", "$50(5 - 2\\sqrt3)$."],
    correct: 2,
    hint: "Coeficientes reais: os conjugados também são raízes. A quinta raiz é $5$.",
    solution: [
      "$p(x) = k(x^2 + 4)(x^2 + 2\\sqrt3 x + 4)(x - 5)$.",
      "$p(1) = k \\cdot 5 \\cdot (5 + 2\\sqrt3)(-4) = 20(5 + 2\\sqrt3) \\Rightarrow k = -1$.",
      "$p(-1) = -1 \\cdot 5 \\cdot (5 - 2\\sqrt3)(-6) = 30(5 - 2\\sqrt3)$.",
    ],
  },
  {
    ...q(9), theme: "plana", topic: "Raio da circunferência ex-inscrita", difficulty: 3, tools: [],
    statement: [
      "Um triângulo $ABC$ tem lados com medidas $a = \\frac{\\sqrt3}{2}$ cm, $b = 1$ cm e $c = \\frac12$ cm. Uma circunferência é tangente ao lado $a$ e também aos prolongamentos dos outros dois lados do triângulo, ou seja, a circunferência é ex-inscrita ao triângulo. Então, o raio da circunferência, em cm, é igual a",
    ],
    options: ["$\\frac{\\sqrt3 + 1}{4}$.", "$\\frac{\\sqrt3}{4}$.", "$\\frac{\\sqrt3 + 1}{3}$.", "$\\frac{\\sqrt3}{2}$.", "$\\frac{\\sqrt3 + 2}{4}$."],
    correct: 0,
    hint: "O raio ex-inscrito relativo a $a$ é $\\frac{S}{p - a}$. Repare que $a^2 + c^2 = b^2$.",
    solution: [
      "Retângulo em $B$: $S = \\frac12 \\cdot \\frac{\\sqrt3}{2} \\cdot \\frac12 = \\frac{\\sqrt3}{8}$ e $p - a = \\frac{3 + \\sqrt3}{4} - \\frac{\\sqrt3}{2} = \\frac{3 - \\sqrt3}{4}$.",
      "$r_a = \\frac{\\sqrt3/8}{(3 - \\sqrt3)/4} = \\frac{\\sqrt3}{2(3 - \\sqrt3)} = \\frac{\\sqrt3 + 1}{4}$.",
    ],
  },
  {
    ...q(10), theme: "analitica", topic: "Distância do baricentro a um vértice", difficulty: 1, tools: [],
    statement: [
      "Sejam $A = (0, 0)$, $B = (0, 6)$ e $C = (4, 3)$ vértices de um triângulo. A distância do baricentro deste triângulo ao vértice $A$, em unidades de distância, é igual a",
    ],
    options: ["$\\frac53$.", "$\\frac{\\sqrt{97}}{3}$.", "$\\frac{\\sqrt{109}}{3}$.", "$\\frac{\\sqrt5}{3}$.", "$\\frac{10}{3}$."],
    correct: 1,
    hint: "O baricentro é a média dos vértices.",
    solution: ["$G = \\left(\\frac43, 3\\right)$ e $AG = \\sqrt{\\frac{16}{9} + 9} = \\frac{\\sqrt{97}}{3}$."],
  },
  {
    ...q(11), theme: "analitica", topic: "Área de quadrilátero entre retas e eixos", difficulty: 2, tools: ["functions"],
    statement: [
      "A área do quadrilátero definido pelos eixos coordenados e as retas $r: x - 3y + 3 = 0$ e $s: 3x + y - 21 = 0$, em unidades de área, é igual a",
    ],
    options: ["$\\frac{19}{2}$.", "$10$.", "$\\frac{25}{2}$.", "$\\frac{27}{2}$.", "$\\frac{29}{2}$."],
    correct: 3,
    hint: "Vértices: origem, $(7, 0)$, o encontro de $r$ e $s$ e $(0, 1)$.",
    solution: [
      "$r \\cap s$: $x = 3y - 3$ em $s$ dá $y = 3$, $x = 6$.",
      "Vértices $(0, 0)$, $(7, 0)$, $(6, 3)$, $(0, 1)$; pela fórmula do polígono, área $\\frac{21 + 6}{2} = \\frac{27}{2}$.",
    ],
    solutionScene: fn(["y = (x + 3)/3", "y = 21 - 3x"], 3.5, 2, 60),
  },
  {
    ...q(12), theme: "analitica", topic: "Retas paralelas à bissetriz", difficulty: 3, tools: [],
    statement: [
      "Dados os pontos $A = (0, 0)$, $B = (2, 0)$ e $C = (1, 1)$, o lugar geométrico dos pontos que se encontram a uma distância $d = 2$ da bissetriz interna, por $A$, do triângulo $ABC$ é um par de retas definidas por",
    ],
    options: [
      "$r_{1,2}: \\sqrt2 y - x \\pm 2\\sqrt{4 + \\sqrt2} = 0$.", "$r_{1,2}: \\frac{\\sqrt2}{2}y - x \\pm 2\\sqrt{10 + \\sqrt2} = 0$.", "$r_{1,2}: 2y - x \\pm 2\\sqrt{10 + \\sqrt2} = 0$.",
      "$r_{1,2}: (\\sqrt2 + 1)y - x \\pm \\sqrt{2 + 4\\sqrt2} = 0$.", "$r_{1,2}: (\\sqrt2 + 1)y - x \\pm 2\\sqrt{4 + 2\\sqrt2} = 0$.",
    ],
    correct: 4,
    hint: "Em $A$, os lados formam $0^\\circ$ e $45^\\circ$ com o eixo $x$: a bissetriz tem inclinação $22{,}5^\\circ$.",
    solution: [
      "Bissetriz: $y = \\mathrm{tg}\\,22{,}5^\\circ\\,x = (\\sqrt2 - 1)x$, ou $(\\sqrt2 + 1)y - x = 0$.",
      "Distância $2$: $\\frac{|(\\sqrt2 + 1)y - x|}{\\sqrt{(\\sqrt2 + 1)^2 + 1}} = 2$, com $(\\sqrt2 + 1)^2 + 1 = 4 + 2\\sqrt2$.",
    ],
  },
  {
    ...q(13), theme: "algebra", topic: "Identidades entre conjuntos", difficulty: 2, tools: [],
    statement: [
      "Sejam $A$, $B$ e $C$ subconjuntos de um conjunto universo $U$. Das afirmações:",
      "I. $(A \\setminus B^C) \\setminus C^C = A \\cap (B \\cup C)$;",
      "II. $(A \\setminus B^C) \\setminus C = A \\cup (B \\cap C^C)^C$;",
      "III. $B^C \\cup C^C = (B \\cap C)^C$,",
      "é (são) sempre verdadeira(s) apenas",
    ],
    options: ["I.", "II.", "III.", "I e III.", "II e III."],
    correct: 2,
    hint: "$X \\setminus Y^C = X \\cap Y$.",
    solution: [
      "I: o lado esquerdo é $A \\cap B \\cap C$, diferente de $A \\cap (B \\cup C)$ em geral. Falsa.",
      "II: o lado esquerdo é $A \\cap B \\cap C^C$, contido em $A$, enquanto o direito contém $A$. Falsa.",
      "III: lei de De Morgan. Verdadeira.",
    ],
  },
  {
    ...q(14), theme: "combinatoria", topic: "Conjuntos das partes", difficulty: 3, tools: [],
    statement: [
      "Sejam $A$ e $B$ dois conjuntos disjuntos, ambos finitos e não-vazios, tais que $n(P(A) \\cup P(B)) + 1 = n(P(A \\cup B))$. Então, a diferença $n(A) - n(B)$ pode assumir",
    ],
    options: ["um único valor.", "apenas dois valores distintos.", "apenas três valores distintos.", "apenas quatro valores distintos.", "mais do que quatro valores distintos."],
    correct: 0,
    hint: "$P(A)$ e $P(B)$ só têm o vazio em comum.",
    solution: [
      "Com $n(A) = a$ e $n(B) = b$: $2^a + 2^b - 1 + 1 = 2^{a+b}$, ou seja, $\\frac{1}{2^a} + \\frac{1}{2^b} = 1$.",
      "Com $a, b \\ge 1$ isso só ocorre para $a = b = 1$: a diferença só pode ser $0$.",
    ],
  },
  {
    ...q(15), theme: "funcoes", topic: "Equação exponencial com parâmetro", difficulty: 3, tools: [],
    statement: [
      "Considere um número real $a \\ne 1$ positivo, fixado, e a equação em $x$: $a^{2x} + 2\\beta a^x - \\beta = 0$, $\\beta \\in \\mathbb{R}$.",
      "Das afirmações:",
      "I. Se $\\beta < 0$, então existem duas soluções reais distintas;",
      "II. Se $\\beta = -1$, então existe apenas uma solução real;",
      "III. Se $\\beta = 0$, então não existem soluções reais;",
      "IV. Se $\\beta > 0$, então existem duas soluções reais distintas,",
      "é (são) sempre verdadeira(s) apenas",
    ],
    options: ["I.", "I e III", "II e III.", "II e IV.", "I, III e IV."],
    correct: 2,
    hint: "Com $u = a^x > 0$: $u^2 + 2\\beta u - \\beta = 0$. Conte as raízes positivas.",
    solution: [
      "Discriminante $4\\beta(\\beta + 1)$: para $-1 < \\beta < 0$ não há raiz real. I falsa.",
      "$\\beta = -1$: $(u - 1)^2 = 0$, $u = 1$, só $x = 0$. II verdadeira. $\\beta = 0$: $u = 0$, impossível. III verdadeira.",
      "$\\beta > 0$: o produto das raízes é $-\\beta < 0$, só uma positiva. IV falsa.",
    ],
  },
  {
    ...q(16), theme: "funcoes", topic: "Arco-seno mais arco-cosseno", difficulty: 3, tools: [],
    statement: [
      "Seja $S = \\left\\{x \\in \\mathbb{R} \\mid \\mathrm{arcsen}\\left(\\frac{e^{-x} - e^x}{2}\\right) + \\arccos\\left(\\frac{e^x - e^{-x}}{2}\\right) = \\frac\\pi2\\right\\}$. Então,",
    ],
    options: ["$S = \\emptyset$.", "$S = \\{0\\}$.", "$S = \\mathbb{R}^+ \\setminus \\{0\\}$.", "$S = \\mathbb{R}^+$.", "$S = \\mathbb{R}$."],
    correct: 1,
    hint: "$\\mathrm{arcsen}\\,u + \\arccos v = \\frac\\pi2$ equivale a $\\mathrm{arcsen}\\,u = \\mathrm{arcsen}\\,v$.",
    solution: [
      "Com $v = \\frac{e^x - e^{-x}}{2}$, o primeiro argumento é $-v$. A condição vira $-v = v$, isto é, $v = 0$.",
      "$e^x = e^{-x} \\Rightarrow x = 0$: $S = \\{0\\}$.",
    ],
  },
  {
    ...q(17), theme: "trigonometria", topic: "Valores da tangente com sen·cos dado", difficulty: 2, tools: [],
    statement: [
      "Seja $x \\in [0, 2\\pi]$ tal que $\\mathrm{sen}(x)\\cos(x) = \\frac25$. Então, o produto e a soma de todos os possíveis valores de $\\mathrm{tg}(x)$ são, respectivamente",
    ],
    options: ["$1$ e $0$.", "$1$ e $\\frac52$.", "$-1$ e $0$.", "$1$ e $5$.", "$-1$ e $-\\frac52$."],
    correct: 1,
    hint: "Divida por $\\cos^2 x$: $\\frac{\\mathrm{tg}\\,x}{1 + \\mathrm{tg}^2 x} = \\frac25$.",
    solution: ["$2t^2 - 5t + 2 = 0$: $t = 2$ ou $\\frac12$. Produto $1$, soma $\\frac52$."],
  },
  {
    ...q(18), theme: "trigonometria", topic: "Soma de cossenos com arcos πk", difficulty: 1, tools: [],
    statement: ["A soma $\\sum_{k=0}^{n} \\cos(\\alpha + k\\pi)$, para todo $\\alpha \\in [0, 2\\pi]$, vale"],
    options: [
      "$-\\cos(\\alpha)$ quando $n$ é par.", "$-\\mathrm{sen}(\\alpha)$ quando $n$ é ímpar.", "$\\cos(\\alpha)$ quando $n$ é ímpar.", "$\\mathrm{sen}(\\alpha)$ quando $n$ é par.", "zero quando $n$ é ímpar.",
    ],
    correct: 4,
    hint: "$\\cos(\\alpha + k\\pi) = (-1)^k\\cos\\alpha$.",
    solution: ["Os termos alternam $\\cos\\alpha, -\\cos\\alpha, \\ldots$: com $n$ ímpar há um número par de termos e a soma é zero."],
  },
  {
    ...q(19), theme: "espacial", topic: "Cone cortado com volume de um cubo", difficulty: 3, tools: [],
    statement: [
      "Um cone circular reto de altura $1$ cm e geratriz $\\frac{2\\sqrt3}{3}$ cm é interceptado por um plano paralelo à sua base, sendo determinado, assim, um novo cone. Para que este novo cone tenha o mesmo volume de um cubo de aresta $\\left(\\frac{\\pi}{243}\\right)^{1/3}$ cm, é necessário que a distância do plano à base do cone original seja, em cm, igual a",
    ],
    options: ["$\\frac14$.", "$\\frac13$.", "$\\frac12$.", "$\\frac23$.", "$\\frac34$."],
    correct: 3,
    hint: "Raio da base: $R^2 = \\frac43 - 1$. O novo cone é semelhante, com o mesmo vértice.",
    solution: [
      "$R^2 = \\frac13$ e o volume original é $\\frac\\pi9$. O cubo tem volume $\\frac{\\pi}{243} = \\frac{1}{27} \\cdot \\frac\\pi9$.",
      "Razão de volumes $\\frac{1}{27}$: o novo cone tem altura $\\frac13$, então o plano fica a $1 - \\frac13 = \\frac23$ da base.",
    ],
  },
  {
    ...q(20), theme: "espacial", topic: "Cone a partir de um setor de 120°", difficulty: 2, tools: [],
    statement: [
      "A superfície lateral de um cone circular reto é um setor circular de $120^\\circ$ e área igual a $3\\pi$ cm². A área total e o volume deste cone medem, em cm² e cm³, respectivamente",
    ],
    options: [
      "$4\\pi$ e $\\frac{2\\pi\\sqrt2}{3}$.", "$4\\pi$ e $\\frac{\\pi\\sqrt2}{3}$.", "$4\\pi$ e $\\pi\\sqrt2$.", "$3\\pi$ e $\\frac{2\\pi\\sqrt2}{3}$.", "$\\pi$ e $2\\pi\\sqrt2$.",
    ],
    correct: 0,
    hint: "O raio do setor é a geratriz; o arco do setor é o perímetro da base.",
    solution: [
      "$\\frac13 \\pi g^2 = 3\\pi \\Rightarrow g = 3$. Arco $\\frac{2\\pi \\cdot 3}{3} = 2\\pi = 2\\pi r \\Rightarrow r = 1$.",
      "Área total $3\\pi + \\pi = 4\\pi$. Altura $\\sqrt{9 - 1} = 2\\sqrt2$ e volume $\\frac13\\pi \\cdot 1 \\cdot 2\\sqrt2 = \\frac{2\\pi\\sqrt2}{3}$.",
    ],
  },
  {
    ...d(21), theme: "probabilidade", topic: "Dois cartões no mesmo grupo", difficulty: 2, tools: [],
    statement: [
      "Dez cartões estão numerados de $1$ a $10$. Depois de embaralhados, são formados dois conjuntos de $5$ cartões cada. Determine a probabilidade de que os números $9$ e $10$ apareçam num mesmo conjunto.",
    ],
    answerTex: "\\dfrac49",
    hint: "Olhe para o grupo do cartão 9: quantos lugares sobram nele?",
    solution: ["No grupo do $9$ sobram $4$ lugares para os outros $9$ cartões; o $10$ cai num deles com probabilidade $\\frac49$."],
  },
  {
    ...d(22), theme: "trigonometria", topic: "Máximo de a·sen + b·cos", difficulty: 2, tools: [],
    statement: ["Determine os valores reais de $x$ de modo que $\\mathrm{sen}(2x) - \\sqrt3\\cos(2x)$ seja máximo."],
    answerTex: "x = \\tfrac{5\\pi}{12} + k\\pi,\\ k \\in \\mathbb{Z}",
    hint: "Escreva como $2\\,\\mathrm{sen}\\left(2x - \\frac\\pi3\\right)$.",
    solution: [
      "$\\mathrm{sen}\\,2x - \\sqrt3\\cos 2x = 2\\,\\mathrm{sen}\\left(2x - \\frac\\pi3\\right)$, com máximo $2$.",
      "$2x - \\frac\\pi3 = \\frac\\pi2 + 2k\\pi \\Rightarrow x = \\frac{5\\pi}{12} + k\\pi$.",
    ],
  },
  {
    ...d(23), theme: "algebra", topic: "Determinante com diagonal em PG", difficulty: 3, tools: [],
    statement: [
      "Considere a matriz quadrada $A$ em que os termos da diagonal principal são $1, 1 + x_1, 1 + x_2, \\ldots, 1 + x_n$ e todos os outros termos são iguais a $1$. Sabe-se que $(x_1, x_2, \\ldots, x_n)$ é uma progressão geométrica cujo primeiro termo é $\\frac12$ e a razão é $4$. Determine a ordem da matriz $A$ para que o seu determinante seja igual a $256$.",
    ],
    answerTex: "\\text{ordem } 5",
    hint: "Subtraia a primeira linha de todas as outras: a matriz fica triangular.",
    solution: [
      "Depois da subtração, a diagonal fica $1, x_1, \\ldots, x_n$: $\\det A = x_1 x_2 \\cdots x_n = \\left(\\frac12\\right)^n 4^{0 + 1 + \\cdots + (n - 1)} = 2^{n^2 - 2n}$.",
      "$n^2 - 2n = 8 \\Rightarrow n = 4$. A matriz tem $n + 1 = 5$ linhas: ordem $5$.",
    ],
  },
  {
    ...d(24), theme: "algebra", topic: "Matriz com logaritmos e sua inversa", difficulty: 3, tools: [],
    statement: [
      "Seja $n$ um número natural. Sabendo que o determinante da matriz $A = \\begin{bmatrix} n & \\log_2 2 & -\\log_2\\frac12 \\\\ n + 5 & \\log_3 3^n & \\log_3 243 \\\\ -5 & \\log_5\\frac{1}{125} & -\\log_5 25 \\end{bmatrix}$ é igual a $9$, determine $n$ e também a soma dos elementos da primeira coluna da matriz inversa $A^{-1}$.",
    ],
    answerTex: "n = 3;\\ \\text{soma} = -1",
    hint: "Calcule os logaritmos: $A = \\begin{bmatrix} n & 1 & 1 \\\\ n + 5 & n & 5 \\\\ -5 & -3 & -2 \\end{bmatrix}$.",
    solution: [
      "$\\det A = -2n^2 + 19n - 30 = 9 \\Rightarrow 2n^2 - 19n + 39 = 0$: $n = 3$ (a outra raiz, $\\frac{13}{2}$, não é natural).",
      "A 1ª coluna de $A^{-1}$ são os cofatores da 1ª linha divididos por $\\det A$: $\\frac{9}{9}, \\frac{-9}{9}, \\frac{-9}{9}$.",
      "Soma: $1 - 1 - 1 = -1$.",
    ],
  },
  {
    ...d(25), theme: "espacial", topic: "Sólido gerado por região entre tangentes e arco", difficulty: 3, tools: [],
    statement: [
      "Em um plano estão situados uma circunferência $\\omega$ de raio $2$ cm e um ponto $P$ que dista $2\\sqrt2$ cm do centro de $\\omega$. Considere os segmentos $\\overline{PA}$ e $\\overline{PB}$ tangentes a $\\omega$ nos pontos $A$ e $B$, respectivamente. Ao girar a região fechada delimitada pelos segmentos $\\overline{PA}$ e $\\overline{PB}$ e pelo arco menor $\\overset{\\frown}{AB}$ em torno de um eixo passando pelo centro de $\\omega$ e perpendicular ao segmento $\\overline{PA}$, obtém-se um sólido de revolução. Determine:",
      "a) A área total da superfície do sólido.",
      "b) O volume do sólido.",
    ],
    answerTex: "\\text{a) } 20\\pi \\text{ cm}^2;\\quad \\text{b) } \\tfrac{8\\pi}{3} \\text{ cm}^3",
    hint: "$OAPB$ é um quadrado de lado 2. O eixo é a reta $OA$.",
    solution: [
      "$PA = \\sqrt{8 - 4} = 2$: $OAPB$ é um quadrado e a região é o quadrado menos um quarto de círculo.",
      "Girando em torno de $OA$: um cilindro de raio 2 e altura 2 com uma semiesfera de raio 2 retirada.",
      "a) Lateral $8\\pi$ + disco $4\\pi$ + semiesfera $8\\pi$ = $20\\pi$. b) $8\\pi - \\frac{16\\pi}{3} = \\frac{8\\pi}{3}$.",
    ],
  },
  {
    ...d(26), theme: "espacial", topic: "Prisma com base dada por três retas", difficulty: 2, tools: ["functions"],
    statement: [
      "As interseções das retas $r: x - 3y + 3 = 0$, $s: x + 2y - 7 = 0$ e $t: x + 7y - 7 = 0$, duas a duas, respectivamente, definem os vértices de um triângulo que é a base de um prisma reto de altura igual a $2$ unidades de comprimento. Determine:",
      "a) A área total da superfície do prisma.",
      "b) O volume do prisma.",
    ],
    answerTex: "\\text{a) } 10 + 4\\sqrt5 + 10\\sqrt2 + 2\\sqrt{10};\\quad \\text{b) } 10",
    hint: "Ache os três vértices, a área da base e os três lados.",
    solution: [
      "Vértices $(3, 2)$, $(7, 0)$ e $(0, 1)$; área da base $5$.",
      "Lados: $2\\sqrt5$, $5\\sqrt2$ e $\\sqrt{10}$. Área lateral $2(2\\sqrt5 + 5\\sqrt2 + \\sqrt{10})$.",
      "a) $10 + 4\\sqrt5 + 10\\sqrt2 + 2\\sqrt{10}$. b) $5 \\cdot 2 = 10$.",
    ],
    solutionScene: fn(["y = (x + 3)/3", "y = (7 - x)/2", "y = (7 - x)/7"], 3.5, 1, 70),
  },
  {
    ...d(27), theme: "probabilidade", topic: "Diagrama de Venn com dados incompatíveis", difficulty: 3, tools: [],
    statement: [
      "Dos $n$ alunos de um colégio, cada um estuda pelo menos uma das três matérias: Matemática, Física e Química. Sabe-se que $48\\%$ dos alunos estudam Matemática, $32\\%$ estudam Química e $36\\%$ estudam Física. Sabe-se, ainda, que $8\\%$ dos alunos estudam apenas Física e Matemática, enquanto $4\\%$ estudam todas as três matérias. Os alunos que estudam apenas Química e Física mais aqueles que estudam apenas Matemática e Química totalizam $63$ estudantes. Determine $n$.",
    ],
    answerTex: "\\text{não existe } n",
    hint: "Use a inclusão-exclusão com os percentuais, chamando de $x\\%$ e $y\\%$ os dois grupos de 63 alunos.",
    solution: [
      "$100 = 48 + 32 + 36 - (8 + 4) - (x + 4) - (y + 4) + 4 = 100 - (x + y)$, logo $x + y = 0$.",
      "Mas esses dois grupos somam $63$ alunos, um número positivo. Os dados são incompatíveis: não existe $n$.",
    ],
  },
  {
    ...d(28), theme: "funcoes", topic: "Função por partes bijetora e sua inversa", difficulty: 2, tools: ["functions"],
    statement: [
      "Analise se $f : \\mathbb{R} \\to \\mathbb{R}$, $f(x) = \\begin{cases} 3 + x^2, & x \\ge 0 \\\\ 3 - x^2, & x < 0 \\end{cases}$ é bijetora e, em caso afirmativo, encontre $f^{-1} : \\mathbb{R} \\to \\mathbb{R}$.",
    ],
    answerTex: "f^{-1}(x) = \\begin{cases} \\sqrt{x - 3}, & x \\ge 3 \\\\ -\\sqrt{3 - x}, & x < 3 \\end{cases}",
    hint: "Cada ramo é crescente; veja as imagens de cada um.",
    solution: [
      "Para $x \\ge 0$, $f$ cresce e cobre $[3, +\\infty[$; para $x < 0$, cresce e cobre $]-\\infty, 3[$. Logo é bijetora.",
      "Invertendo cada ramo: $f^{-1}(x) = \\sqrt{x - 3}$ para $x \\ge 3$ e $-\\sqrt{3 - x}$ para $x < 3$.",
    ],
    solutionScene: fn(["y = 3 + x·abs(x)", "y = x"], 1, 2, 50),
  },
  {
    ...d(29), theme: "trigonometria", topic: "Logaritmo de base tangente", difficulty: 3, tools: [],
    statement: ["Determine os valores de $\\theta \\in [0, 2\\pi]$ tais que $\\log_{\\mathrm{tg}(\\theta)} e^{\\mathrm{sen}(\\theta)} \\ge 0$."],
    answerTex: "\\left]\\tfrac\\pi4, \\tfrac\\pi2\\right[ \\cup \\left]\\pi, \\tfrac{5\\pi}{4}\\right[",
    hint: "O valor é $\\frac{\\mathrm{sen}\\,\\theta}{\\ln \\mathrm{tg}\\,\\theta}$, com base $\\mathrm{tg}\\,\\theta > 0$ e diferente de 1.",
    solution: [
      "Base positiva: $\\theta$ no 1º ou 3º quadrante (abertos).",
      "1º quadrante: $\\mathrm{sen} > 0$, precisa $\\mathrm{tg}\\,\\theta > 1$: $\\left]\\frac\\pi4, \\frac\\pi2\\right[$.",
      "3º quadrante: $\\mathrm{sen} < 0$, precisa $\\mathrm{tg}\\,\\theta < 1$: $\\left]\\pi, \\frac{5\\pi}{4}\\right[$.",
    ],
  },
  {
    ...d(30), theme: "plana", topic: "Setor circular a partir de uma tangente", difficulty: 3, tools: [],
    statement: [
      "As retas $r_1$ e $r_2$ são concorrentes no ponto $P$, exterior a um círculo $\\omega$. A reta $r_1$ tangencia $\\omega$ no ponto $A$ e a reta $r_2$ intercepta $\\omega$ nos pontos $B$ e $C$ diametralmente opostos. A medida do arco $\\overset{\\frown}{AC}$ é $60^\\circ$ e $\\overline{PA}$ mede $\\sqrt2$ cm. Determine a área do setor menor de $\\omega$ definido pelo arco $\\overset{\\frown}{AB}$.",
    ],
    answerTex: "\\dfrac{2\\pi}{9} \\text{ cm}^2",
    hint: "No triângulo $OAP$, retângulo em $A$, o ângulo em $O$ é o ângulo central do arco do lado de $P$.",
    solution: [
      "$C$ é o ponto do diâmetro mais perto de $P$, e $A\\hat OP = 60^\\circ$: $\\mathrm{tg}\\,60^\\circ = \\frac{PA}{OA} \\Rightarrow OA = \\sqrt{\\frac23}$.",
      "O arco $AB$ mede $180^\\circ - 60^\\circ = 120^\\circ$: setor $\\frac13\\pi \\cdot \\frac23 = \\frac{2\\pi}{9}$.",
    ],
  },
];
