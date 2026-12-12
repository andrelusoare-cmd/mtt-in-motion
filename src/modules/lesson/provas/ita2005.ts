/**
 * ITA 2005, 3º dia (matemática, prova de dezembro de 2004): testes 1 a 20 e
 * discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url; o texto foi
 * transcrito da resolução comentada do Objetivo, que reproduz a prova). Dicas e
 * resoluções feitas para o app; respostas conferidas com o Objetivo.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2005-3", exam: "ITA", year: 2005, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2005/3dia/ita2005_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2005-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Conjuntos e funções", difficulty: 1, tools: [],
    statement: [
      "Considere os conjuntos $S = \\{0, 2, 4, 6\\}$, $T = \\{1, 3, 5\\}$ e $U = \\{0, 1\\}$ e as afirmações:",
      "I. $\\{0\\} \\in S$ e $S \\cap U \\ne \\emptyset$.",
      "II. $\\{2\\} \\subset S \\setminus U$ e $S \\cap T \\cap U = \\{0, 1\\}$.",
      "III. Existe uma função $f: S \\to T$ injetiva.",
      "IV. Nenhuma função $g: T \\to S$ é sobrejetiva.",
      "Então, é(são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas IV.", "apenas I e IV.", "apenas II e III.", "apenas III e IV."],
    correct: 1,
    hint: "Diferencie pertinência de inclusão e compare o número de elementos de domínio e contradomínio.",
    solution: [
      "I é falsa: $0 \\in S$, mas $\\{0\\} \\notin S$.",
      "II é falsa: $S \\cap T \\cap U = \\emptyset$.",
      "III é falsa: uma injeção de $S$ (4 elementos) em $T$ (3 elementos) é impossível.",
      "IV é verdadeira: a imagem de $g$ tem no máximo 3 elementos e $S$ tem 4.",
    ],
  },
  {
    ...q(2), theme: "algebra", topic: "Sistema linear indeterminado", difficulty: 2, tools: [],
    statement: [
      "Em uma mesa de uma lanchonete, o consumo de 3 sanduíches, 7 xícaras de café e 1 pedaço de torta totalizou R\\$ 31,50. Em outra mesa, o consumo de 4 sanduíches, 10 xícaras de café e 1 pedaço de torta totalizou R\\$ 42,00. Então, o consumo de 1 sanduíche, 1 xícara de café e 1 pedaço de torta totaliza o valor de",
    ],
    options: ["R\\$ 17,50.", "R\\$ 16,50.", "R\\$ 12,50.", "R\\$ 10,50.", "R\\$ 9,50."],
    correct: 3,
    hint: "Procure números $\\alpha$ e $\\beta$ tais que $\\alpha(3, 7, 1) + \\beta(4, 10, 1) = (1, 1, 1)$.",
    solution: [
      "Sejam $s$, $c$, $t$ os preços: $3s + 7c + t = 31{,}5$ e $4s + 10c + t = 42$.",
      "Com $\\alpha = 3$ e $\\beta = -2$: $3(3, 7, 1) - 2(4, 10, 1) = (1, 1, 1)$.",
      "Logo $s + c + t = 3 \\cdot 31{,}5 - 2 \\cdot 42 = 94{,}5 - 84 = 10{,}50$.",
    ],
  },
  {
    ...q(3), theme: "analitica", topic: "Circunferência por três pontos", difficulty: 1, tools: ["functions"],
    statement: [
      "Uma circunferência passa pelos pontos $A = (0, 2)$, $B = (0, 8)$ e $C = (8, 8)$. Então, o centro da circunferência e o valor de seu raio, respectivamente, são",
    ],
    options: ["$(0, 5)$ e $6$.", "$(5, 4)$ e $5$.", "$(4, 8)$ e $5{,}5$.", "$(4, 5)$ e $5$.", "$(4, 6)$ e $5$."],
    correct: 3,
    hint: "O centro está nas mediatrizes de $\\overline{AB}$ e de $\\overline{BC}$.",
    solution: [
      "A mediatriz de $\\overline{AB}$ (vertical) é $y = 5$; a de $\\overline{BC}$ (horizontal) é $x = 4$. Centro $(4, 5)$.",
      "Raio: distância a $A$, $\\sqrt{4^2 + 3^2} = 5$.",
    ],
    solutionScene: fn(["5 + √(25 - (x - 4)^2)", "5 - √(25 - (x - 4)^2)"], 4, 5, 28),
  },
  {
    ...q(4), theme: "algebra", topic: "Radical duplo", difficulty: 1, tools: [],
    statement: [
      "Sobre o número $x = \\sqrt{7 - 4\\sqrt{3}} + \\sqrt{3}$ é correto afirmar que",
    ],
    options: ["$x \\in \\,]0, 2[$.", "$x$ é racional.", "$\\sqrt{2x}$ é irracional.", "$x^2$ é irracional.", "$x \\in \\,]2; 3[$."],
    correct: 1,
    hint: "Escreva $7 - 4\\sqrt{3}$ como um quadrado perfeito.",
    solution: [
      "$7 - 4\\sqrt{3} = (2 - \\sqrt{3})^2$ e $2 - \\sqrt{3} > 0$.",
      "Então $x = 2 - \\sqrt{3} + \\sqrt{3} = 2$, que é racional.",
    ],
  },
  {
    ...q(5), theme: "plana", topic: "Razão de áreas", difficulty: 1, tools: [],
    statement: [
      "Considere o triângulo de vértices $A$, $B$ e $C$, sendo $D$ um ponto do lado $\\overline{AB}$ e $E$ um ponto do lado $\\overline{AC}$. Se $m(\\overline{AB}) = 8$ cm, $m(\\overline{AC}) = 10$ cm, $m(\\overline{AD}) = 4$ cm e $m(\\overline{AE}) = 6$ cm, a razão das áreas dos triângulos $ADE$ e $ABC$ é",
    ],
    options: ["$\\dfrac{1}{2}$.", "$\\dfrac{3}{5}$.", "$\\dfrac{3}{8}$.", "$\\dfrac{3}{10}$.", "$\\dfrac{3}{4}$."],
    correct: 3,
    hint: "Os dois triângulos têm o ângulo $\\hat A$ em comum: use $\\frac{1}{2}ab\\,\\text{sen}\\,\\hat A$.",
    solution: [
      "$\\dfrac{[ADE]}{[ABC]} = \\dfrac{\\frac{1}{2} \\cdot 4 \\cdot 6 \\,\\text{sen}\\,\\hat A}{\\frac{1}{2} \\cdot 8 \\cdot 10 \\,\\text{sen}\\,\\hat A} = \\dfrac{24}{80} = \\dfrac{3}{10}$.",
    ],
  },
  {
    ...q(6), theme: "trigonometria", topic: "Triângulo retângulo e mediana", difficulty: 3, tools: [],
    statement: [
      "Em um triângulo retângulo, a medida da mediana relativa à hipotenusa é a média geométrica das medidas dos catetos. Então, o valor do cosseno de um dos ângulos do triângulo é igual a",
    ],
    options: ["$\\dfrac{4}{5}$.", "$\\dfrac{2 + \\sqrt{3}}{5}$.", "$\\dfrac{1}{2}\\sqrt{2 + \\sqrt{3}}$.", "$\\dfrac{1}{4}\\sqrt{4 + \\sqrt{3}}$.", "$\\dfrac{1}{3}\\sqrt{2 + \\sqrt{3}}$."],
    correct: 2,
    hint: "A mediana relativa à hipotenusa mede metade da hipotenusa. Escreva os catetos como $a\\cos\\theta$ e $a\\,\\text{sen}\\,\\theta$.",
    solution: [
      "Com hipotenusa $a$, a mediana mede $a/2$ e os catetos são $a\\cos\\theta$ e $a\\,\\text{sen}\\,\\theta$.",
      "$\\dfrac{a^2}{4} = a^2 \\,\\text{sen}\\,\\theta\\cos\\theta \\Rightarrow \\text{sen}\\,2\\theta = \\dfrac{1}{2} \\Rightarrow \\theta = 15^\\circ$ (o outro ângulo agudo é $75^\\circ$).",
      "$\\cos 15^\\circ = \\sqrt{\\dfrac{1 + \\cos 30^\\circ}{2}} = \\sqrt{\\dfrac{2 + \\sqrt{3}}{4}} = \\dfrac{1}{2}\\sqrt{2 + \\sqrt{3}}$.",
    ],
  },
  {
    ...q(7), theme: "espacial", topic: "Esfera e triângulo equilátero", difficulty: 2, tools: [],
    statement: [
      "A circunferência inscrita num triângulo equilátero com lados de 6 cm de comprimento é a interseção de uma superfície esférica de raio igual a 4 cm com o plano do triângulo. Então, a distância do centro da esfera aos vértices do triângulo é (em cm)",
    ],
    options: ["$3\\sqrt{3}$.", "$6$.", "$5$.", "$4$.", "$2\\sqrt{5}$."],
    correct: 2,
    hint: "O centro da esfera fica na perpendicular ao plano pelo incentro $I$. Compare o inraio com o circunraio do triângulo.",
    solution: [
      "Inraio $r = \\dfrac{6\\sqrt{3}}{6} = \\sqrt{3}$; circunraio $R = 2\\sqrt{3}$.",
      "Se $h$ é a distância do centro $O$ ao plano: $h^2 + r^2 = 4^2 \\Rightarrow h^2 = 13$.",
      "Distância a um vértice: $\\sqrt{h^2 + R^2} = \\sqrt{13 + 12} = 5$.",
    ],
  },
  {
    ...q(8), theme: "espacial", topic: "Cunhas esféricas em PA", difficulty: 3, tools: [],
    statement: [
      "Uma esfera de raio $r$ é seccionada por $n$ planos meridianos. Os volumes das respectivas cunhas esféricas contidas em uma semi-esfera formam uma progressão aritmética de razão $\\dfrac{\\pi r^3}{45}$. Se o volume da menor cunha for igual a $\\dfrac{\\pi r^3}{18}$, então $n$ é igual a",
    ],
    options: ["$4$.", "$3$.", "$6$.", "$5$.", "$7$."],
    correct: 2,
    hint: "As $n$ cunhas de uma semi-esfera somam o volume da semi-esfera, $\\frac{2}{3}\\pi r^3$.",
    solution: [
      "Soma da PA: $\\dfrac{n}{2}\\left[2 \\cdot \\dfrac{\\pi r^3}{18} + (n - 1)\\dfrac{\\pi r^3}{45}\\right] = \\dfrac{2\\pi r^3}{3}$.",
      "Dividindo por $\\pi r^3$ e multiplicando por $90$: $n[10 + 2(n - 1)] = 120 \\Rightarrow n^2 + 4n - 60 = 0$.",
      "Logo $n = 6$ (a outra raiz, $-10$, não serve).",
    ],
  },
  {
    ...q(9), theme: "espacial", topic: "Prisma e soma de ângulos", difficulty: 2, tools: [],
    statement: [
      "Considere um prisma regular em que a soma dos ângulos internos de todas as faces é $7200^\\circ$. O número de vértices deste prisma é igual a",
    ],
    options: ["$11$.", "$32$.", "$10$.", "$20$.", "$22$."],
    correct: 4,
    hint: "Um prisma de base com $n$ lados tem $n$ faces retangulares e duas bases de $n$ lados.",
    solution: [
      "Faces laterais: $n \\cdot 360^\\circ$. Bases: $2(n - 2)180^\\circ = 360^\\circ n - 720^\\circ$.",
      "$720^\\circ n - 720^\\circ = 7200^\\circ \\Rightarrow n = 11$.",
      "Vértices: $2n = 22$.",
    ],
  },
  {
    ...q(10), theme: "espacial", topic: "Volume do tetraedro regular", difficulty: 2, tools: [],
    statement: [
      "Em relação a um sistema de eixos cartesiano ortogonal no plano, três vértices de um tetraedro regular são dados por $A = (0; 0)$, $B = (2, 2)$ e $C = (1 - \\sqrt{3}, 1 + \\sqrt{3})$. O volume do tetraedro é",
    ],
    options: ["$\\dfrac{8}{3}$.", "$3$.", "$\\dfrac{3\\sqrt{3}}{2}$.", "$\\dfrac{5\\sqrt{3}}{2}$.", "$8$."],
    correct: 0,
    hint: "Só é preciso a aresta: calcule $AB$. O volume do tetraedro regular de aresta $\\ell$ é $\\frac{\\ell^3\\sqrt{2}}{12}$.",
    solution: [
      "$\\ell = AB = \\sqrt{4 + 4} = 2\\sqrt{2}$ (e de fato $AC = BC = 2\\sqrt{2}$).",
      "$V = \\dfrac{(2\\sqrt{2})^3\\sqrt{2}}{12} = \\dfrac{16\\sqrt{2} \\cdot \\sqrt{2}}{12} = \\dfrac{32}{12} = \\dfrac{8}{3}$.",
    ],
  },
  {
    ...q(11), theme: "algebra", topic: "Coeficientes e raízes de polinômio", difficulty: 2, tools: [],
    statement: [
      "No desenvolvimento de $(ax^2 - 2bx + c + 1)^5$ obtém-se um polinômio $p(x)$ cujos coeficientes somam $32$. Se $0$ e $-1$ são raízes de $p(x)$, então a soma $a + b + c$ é igual a",
    ],
    options: ["$-\\dfrac{1}{2}$.", "$-\\dfrac{1}{4}$.", "$\\dfrac{1}{2}$.", "$1$.", "$\\dfrac{3}{2}$."],
    correct: 0,
    hint: "A soma dos coeficientes é $p(1)$; as raízes de $p$ são as do trinômio de dentro.",
    solution: [
      "$p(1) = (a - 2b + c + 1)^5 = 32 \\Rightarrow a - 2b + c = 1$.",
      "$p(0) = 0 \\Rightarrow c = -1$. $p(-1) = 0 \\Rightarrow a + 2b + c + 1 = 0 \\Rightarrow a + 2b = 0$.",
      "Então $a - 2b = 2$ e $a + 2b = 0$: $a = 1$, $b = -\\tfrac{1}{2}$. Soma: $1 - \\tfrac{1}{2} - 1 = -\\tfrac{1}{2}$.",
    ],
  },
  {
    ...q(12), theme: "algebra", topic: "Racionalização e desigualdade", difficulty: 2, tools: [],
    statement: [
      "O menor inteiro positivo $n$ para o qual a diferença $\\sqrt{n} - \\sqrt{n - 1}$ fica menor que $0{,}01$ é",
    ],
    options: ["$2499$.", "$2501$.", "$2500$.", "$3600$.", "$4900$."],
    correct: 1,
    hint: "Multiplique e divida por $\\sqrt{n} + \\sqrt{n - 1}$.",
    solution: [
      "$\\sqrt{n} - \\sqrt{n - 1} = \\dfrac{1}{\\sqrt{n} + \\sqrt{n - 1}} < 0{,}01 \\iff \\sqrt{n} + \\sqrt{n - 1} > 100$.",
      "Para $n = 2500$: $50 + \\sqrt{2499} < 100$. Para $n = 2501$: $\\sqrt{2501} + 50 > 100$.",
      "Logo $n = 2501$.",
    ],
  },
  {
    ...q(13), theme: "funcoes", topic: "Função homográfica", difficulty: 2, tools: ["functions"],
    statement: [
      "Seja $D = \\mathbb{R} \\setminus \\{1\\}$ e $f: D \\to D$ uma função dada por $f(x) = \\dfrac{x + 1}{x - 1}$.",
      "Considere as afirmações:",
      "I. $f$ é injetiva e sobrejetiva.",
      "II. $f$ é injetiva, mas não sobrejetiva.",
      "III. $f(x) + f\\left(\\dfrac{1}{x}\\right) = 0$, para todo $x \\in D$, $x \\ne 0$.",
      "IV. $f(x) \\cdot f(-x) = 1$, para todo $x \\in D$.",
      "Então, são verdadeiras",
    ],
    options: ["apenas I e III.", "apenas I e IV.", "apenas II e III.", "apenas I, III e IV.", "apenas II, III e IV."],
    correct: 0,
    hint: "Resolva $y = \\frac{x + 1}{x - 1}$ para $x$. Em IV, teste $x = -1$.",
    solution: [
      "$y = \\dfrac{x + 1}{x - 1} \\iff x = \\dfrac{y + 1}{y - 1}$: para cada $y \\ne 1$ há um único $x \\ne 1$. Então $f$ é bijetora (I verdadeira, II falsa).",
      "$f(1/x) = \\dfrac{1 + x}{1 - x} = -f(x)$: III verdadeira.",
      "$f(-x) = \\dfrac{x - 1}{x + 1}$ não existe em $x = -1$ (que está em $D$): IV falsa.",
    ],
    solutionScene: fn(["(x + 1)/(x - 1)", "1"], 1, 1, 30),
  },
  {
    ...q(14), theme: "algebra", topic: "Raiz complexa de polinômio", difficulty: 2, tools: [],
    statement: [
      "O número complexo $2 + i$ é raiz do polinômio $f(x) = x^4 + x^3 + px^2 + x + q$, com $p, q \\in \\mathbb{R}$. Então, a alternativa que mais se aproxima da soma das raízes reais de $f$ é",
    ],
    options: ["$4$.", "$-4$.", "$6$.", "$5$.", "$-5$."],
    correct: 4,
    hint: "Coeficientes reais: $2 - i$ também é raiz, então $x^2 - 4x + 5$ divide $f$.",
    solution: [
      "$f(x) = (x^2 - 4x + 5)(x^2 + ax + b)$. Coeficiente de $x^3$: $a - 4 = 1 \\Rightarrow a = 5$.",
      "Coeficiente de $x$: $5a - 4b = 1 \\Rightarrow b = 6$.",
      "$x^2 + 5x + 6 = 0$ tem raízes $-2$ e $-3$: soma $-5$.",
    ],
  },
  {
    ...q(15), theme: "funcoes", topic: "Equação exponencial", difficulty: 2, tools: [],
    statement: [
      "Considere a equação em $x$: $a^{x + 1} = b^{1/x}$, onde $a$ e $b$ são números reais positivos, tais que $\\ln b = 2\\ln a > 0$. A soma das soluções da equação é",
    ],
    options: ["$0$.", "$-1$.", "$1$.", "$\\ln 2$.", "$2$."],
    correct: 1,
    hint: "Aplique $\\ln$ dos dois lados e use $\\ln b = 2\\ln a$.",
    solution: [
      "$(x + 1)\\ln a = \\dfrac{1}{x}\\ln b = \\dfrac{2}{x}\\ln a$. Como $\\ln a > 0$: $x^2 + x - 2 = 0$.",
      "Raízes $1$ e $-2$ (ambas não nulas): soma $-1$.",
    ],
  },
  {
    ...q(16), theme: "trigonometria", topic: "Inequação com arco tangente", difficulty: 4, tools: [],
    statement: [
      "O intervalo $I \\subset \\mathbb{R}$ que contém todas as soluções da inequação $\\arctan\\dfrac{1 + x}{2} + \\arctan\\dfrac{1 - x}{2} \\ge \\dfrac{\\pi}{6}$ é",
    ],
    options: ["$[-1, 4]$.", "$[-3, 1]$.", "$[-2, 3]$.", "$[0, 5]$.", "$[4, 6]$."],
    correct: 2,
    hint: "Chame os arcos de $\\alpha$ e $\\beta$ e calcule $\\tan(\\alpha + \\beta)$. Veja em que faixa $\\alpha + \\beta$ pode estar.",
    solution: [
      "$\\tan(\\alpha + \\beta) = \\dfrac{\\frac{1 + x}{2} + \\frac{1 - x}{2}}{1 - \\frac{1 - x^2}{4}} = \\dfrac{4}{3 + x^2} > 0$.",
      "Como $\\alpha + \\beta \\in \\,]-\\pi, \\pi[$ e a tangente é positiva com $\\alpha + \\beta \\ge \\pi/6$, temos $\\alpha + \\beta \\in [\\pi/6, \\pi/2[$ (no segundo quadrante a tangente seria negativa).",
      "Então $\\dfrac{4}{3 + x^2} \\ge \\dfrac{1}{\\sqrt{3}} \\iff x^2 \\le 4\\sqrt{3} - 3 \\approx 3{,}93$, ou seja, $|x| \\lesssim 1{,}98$.",
      "Todas as soluções estão em $[-2, 3]$.",
    ],
  },
  {
    ...q(17), theme: "algebra", topic: "Módulo de complexos", difficulty: 3, tools: [],
    statement: [
      "Seja $z \\in \\mathbb{C}$ com $|z| = 1$. Então, a expressão $\\left|\\dfrac{1 - \\bar z w}{z - w}\\right|$ assume valor",
    ],
    options: [
      "maior que $1$, para todo $w$ com $|w| > 1$.",
      "menor que $1$, para todo $w$ com $|w| < 1$.",
      "maior que $1$, para todo $w$ com $w \\ne z$.",
      "igual a $1$, independente de $w$ com $w \\ne z$.",
      "crescente para $|w|$ crescente, com $|w| < |z|$.",
    ],
    correct: 3,
    hint: "Como $z\\bar z = 1$, escreva $1 = z\\bar z$ no numerador e coloque $\\bar z$ em evidência.",
    solution: [
      "$1 - \\bar z w = z\\bar z - \\bar z w = \\bar z(z - w)$.",
      "Então $\\left|\\dfrac{1 - \\bar z w}{z - w}\\right| = |\\bar z| = 1$, para todo $w \\ne z$.",
    ],
  },
  {
    ...q(18), theme: "algebra", topic: "Sistema linear impossível", difficulty: 2, tools: [],
    statement: [
      "O sistema linear $\\begin{cases} bx + y = 1 \\\\ by + z = 1 \\\\ x + bz = 1 \\end{cases}$ não admite solução se e somente se o número real $b$ for igual a",
    ],
    options: ["$-1$.", "$0$.", "$1$.", "$2$.", "$-2$."],
    correct: 0,
    hint: "Calcule o determinante dos coeficientes e, onde ele zera, verifique se o sistema é impossível.",
    solution: [
      "$\\det = b^3 + 1$, que só zera para $b = -1$. Para outros $b$ o sistema tem solução única.",
      "Com $b = -1$: $y = x + 1$, $z = y + 1 = x + 2$ e $x - z = 1 \\Rightarrow x - x - 2 = 1$, absurdo.",
      "Logo o sistema é impossível só para $b = -1$.",
    ],
  },
  {
    ...q(19), theme: "probabilidade", topic: "Retirada de bolas", difficulty: 2, tools: [],
    statement: [
      "Retiram-se 3 bolas de uma urna que contém 4 bolas verdes, 5 bolas azuis e 7 bolas brancas. Se $P_1$ é a probabilidade de não sair bola azul e $P_2$ é a probabilidade de todas as bolas saírem com a mesma cor, então a alternativa que mais se aproxima de $P_1 + P_2$ é",
    ],
    options: ["$0{,}21$.", "$0{,}25$.", "$0{,}28$.", "$0{,}35$.", "$0{,}40$."],
    correct: 4,
    hint: "Total: $\\binom{16}{3} = 560$ trios.",
    solution: [
      "$P_1 = \\dfrac{\\binom{11}{3}}{560} = \\dfrac{165}{560}$.",
      "$P_2 = \\dfrac{\\binom{4}{3} + \\binom{5}{3} + \\binom{7}{3}}{560} = \\dfrac{4 + 10 + 35}{560} = \\dfrac{49}{560}$.",
      "$P_1 + P_2 = \\dfrac{214}{560} \\approx 0{,}38$, mais perto de $0{,}40$.",
    ],
  },
  {
    ...q(20), theme: "analitica", topic: "Elipse", difficulty: 1, tools: ["functions"],
    statement: [
      "A distância focal e a excentricidade da elipse com centro na origem e que passa pelos pontos $(1, 0)$ e $(0, -2)$ são, respectivamente,",
    ],
    options: ["$\\sqrt{3}$ e $\\dfrac{1}{2}$.", "$\\dfrac{1}{2}$ e $\\sqrt{3}$.", "$\\dfrac{\\sqrt{3}}{2}$ e $\\dfrac{1}{2}$.", "$\\sqrt{3}$ e $\\dfrac{\\sqrt{3}}{2}$.", "$2\\sqrt{3}$ e $\\dfrac{\\sqrt{3}}{2}$."],
    correct: 4,
    hint: "Os pontos dados são vértices: semieixos $1$ e $2$ (eixo maior vertical).",
    solution: [
      "$\\dfrac{x^2}{1} + \\dfrac{y^2}{4} = 1$: $a = 2$, $b = 1$, $c = \\sqrt{a^2 - b^2} = \\sqrt{3}$.",
      "Distância focal $2c = 2\\sqrt{3}$; excentricidade $c/a = \\sqrt{3}/2$.",
    ],
    solutionScene: fn(["2√(1 - x^2)", "-2√(1 - x^2)"], 0, 0, 80),
  },
  {
    ...d(21), theme: "algebra", topic: "PA e soma de termos", difficulty: 3, tools: [],
    statement: [
      "Seja $a_1, a_2, \\ldots$ uma progressão aritmética infinita tal que $\\displaystyle\\sum_{k=1}^{n} a_{3k} = n\\sqrt{2} + \\pi n^2$, para $n \\in \\mathbb{N}^*$.",
      "Determine o primeiro termo e a razão da progressão.",
    ],
    answerTex: "a_1 = \\sqrt{2} - \\dfrac{\\pi}{3},\\quad r = \\dfrac{2\\pi}{3}",
    hint: "Os termos $a_3, a_6, a_9, \\ldots$ formam uma PA de razão $3r$. Compare a soma deles com $n\\sqrt{2} + \\pi n^2$.",
    solution: [
      "$\\displaystyle\\sum_{k=1}^{n} a_{3k} = n a_3 + \\dfrac{n(n - 1)}{2} \\cdot 3r = \\dfrac{3r}{2}n^2 + \\left(a_3 - \\dfrac{3r}{2}\\right)n$.",
      "Igualando coeficientes: $\\dfrac{3r}{2} = \\pi \\Rightarrow r = \\dfrac{2\\pi}{3}$, e $a_3 - \\pi = \\sqrt{2} \\Rightarrow a_3 = \\sqrt{2} + \\pi$.",
      "$a_1 = a_3 - 2r = \\sqrt{2} + \\pi - \\dfrac{4\\pi}{3} = \\sqrt{2} - \\dfrac{\\pi}{3}$.",
    ],
  },
  {
    ...d(22), theme: "analitica", topic: "Circunferência tangente a reta e circunferência", difficulty: 3, tools: ["functions"],
    statement: [
      "Seja $C$ a circunferência de centro na origem, passando pelo ponto $P = (3, 4)$. Se $t$ é a reta tangente a $C$ por $P$, determine a circunferência $C'$ de menor raio, com centro sobre o eixo $x$ e tangente simultaneamente à reta $t$ e à circunferência $C$.",
    ],
    answerTex: "\\left(x - \\dfrac{25}{4}\\right)^2 + y^2 = \\dfrac{25}{16}",
    hint: "A reta $t$ é perpendicular a $\\overline{OP}$. Para o centro $(a, 0)$, a distância a $t$ é o raio, e a distância à origem é $5 \\pm$ raio.",
    solution: [
      "$C$: raio $5$. A reta $t$ é perpendicular a $\\overline{OP}$ em $P$: $3x + 4y - 25 = 0$.",
      "Centro $(a, 0)$ e raio $\\rho = \\dfrac{|3a - 25|}{5}$.",
      "Tangência externa a $C$ ($|a| = 5 + \\rho$) com $a > 5$: $a - 5 = \\dfrac{25 - 3a}{5} \\Rightarrow 8a = 50 \\Rightarrow a = \\dfrac{25}{4}$, $\\rho = \\dfrac{5}{4}$.",
      "As outras possibilidades dão raio maior: $a = -25$ com $\\rho = 20$, ou a própria $C$ ($a = 0$, tangência interna). Logo $C'$: $\\left(x - \\frac{25}{4}\\right)^2 + y^2 = \\frac{25}{16}$.",
    ],
    solutionScene: fn([
      "√(25 - x^2)", "-√(25 - x^2)",
      "(25 - 3x)/4",
      "√(25/16 - (x - 25/4)^2)", "-√(25/16 - (x - 25/4)^2)",
    ], 2, 1, 30),
  },
  {
    ...d(23), theme: "algebra", topic: "Matrizes que comutam", difficulty: 3, tools: [],
    statement: [
      "Sejam $A$ e $B$ matrizes $2 \\times 2$ tais que $AB = BA$ e que satisfazem à equação matricial $A^2 + 2AB - B = 0$. Se $B$ é inversível, mostre que",
      "(a) $AB^{-1} = B^{-1}A$ e que (b) $A$ é inversível.",
    ],
    answerTex: "\\text{(a) } B^{-1}(AB)B^{-1} = B^{-1}(BA)B^{-1};\\ \\text{(b) } B = A(A + 2B) \\Rightarrow \\det A \\ne 0",
    hint: "Em (a), multiplique $AB = BA$ por $B^{-1}$ dos dois lados. Em (b), coloque $A$ em evidência.",
    solution: [
      "(a) Multiplicando $AB = BA$ por $B^{-1}$ à esquerda e à direita: $B^{-1}ABB^{-1} = B^{-1}BAB^{-1}$, ou seja, $B^{-1}A = AB^{-1}$.",
      "(b) $B = A^2 + 2AB = A(A + 2B)$. Então $\\det B = \\det A \\cdot \\det(A + 2B)$.",
      "Como $\\det B \\ne 0$, temos $\\det A \\ne 0$: $A$ é inversível.",
    ],
  },
  {
    ...d(24), theme: "plana", topic: "Ângulos internos de polígono", difficulty: 2, tools: [],
    statement: [
      "Seja $n$ o número de lados de um polígono convexo. Se a soma de $n - 1$ ângulos (internos) do polígono é $2004^\\circ$, determine o número $n$ de lados do polígono.",
    ],
    answerTex: "n = 14",
    hint: "O ângulo que falta está entre $0^\\circ$ e $180^\\circ$ (polígono convexo).",
    solution: [
      "$S = (n - 2)180^\\circ$ e o ângulo que falta é $x = S - 2004^\\circ$, com $0^\\circ < x < 180^\\circ$.",
      "$2004 < 180(n - 2) < 2184 \\Rightarrow 11{,}1 < n - 2 < 12{,}1 \\Rightarrow n - 2 = 12$.",
      "Logo $n = 14$ (o ângulo que falta mede $2160^\\circ - 2004^\\circ = 156^\\circ$).",
    ],
  },
  {
    ...d(25), theme: "algebra", topic: "Soma de radicais cúbicos", difficulty: 3, tools: [],
    statement: [
      "a) Mostre que o número real $\\alpha = \\sqrt[3]{2 + \\sqrt{5}} + \\sqrt[3]{2 - \\sqrt{5}}$ é raiz da equação $x^3 + 3x - 4 = 0$.",
      "b) Conclua de (a) que $\\alpha$ é um número racional.",
    ],
    answerTex: "\\text{a) } \\alpha^3 = 4 - 3\\alpha;\\quad \\text{b) } \\alpha = 1",
    hint: "Use $(u + v)^3 = u^3 + v^3 + 3uv(u + v)$ com $u^3 + v^3 = 4$ e $uv = \\sqrt[3]{4 - 5}$.",
    solution: [
      "a) Com $u = \\sqrt[3]{2 + \\sqrt{5}}$ e $v = \\sqrt[3]{2 - \\sqrt{5}}$: $u^3 + v^3 = 4$ e $uv = \\sqrt[3]{-1} = -1$.",
      "$\\alpha^3 = u^3 + v^3 + 3uv(u + v) = 4 - 3\\alpha$, ou seja, $\\alpha^3 + 3\\alpha - 4 = 0$.",
      "b) $x^3 + 3x - 4 = (x - 1)(x^2 + x + 4)$, e $x^2 + x + 4$ tem discriminante $-15 < 0$.",
      "A única raiz real é $1$; como $\\alpha$ é real, $\\alpha = 1$, que é racional.",
    ],
  },
  {
    ...d(26), theme: "funcoes", topic: "Equação irracional com parâmetro", difficulty: 4, tools: [],
    statement: [
      "Considere a equação em $x \\in \\mathbb{R}$: $\\sqrt{1 + mx} = x + \\sqrt{1 - mx}$, sendo $m$ um parâmetro real.",
      "a) Resolva a equação em função do parâmetro $m$.",
      "b) Determine todos os valores de $m$ para os quais a equação admite solução não nula.",
    ],
    answerTex: "\\text{a) } S = \\{0\\} \\text{ se } m < \\tfrac{\\sqrt{2}}{2} \\text{ ou } m \\ge 1;\\ S = \\{0, \\pm 2\\sqrt{1 - m^2}\\} \\text{ se } \\tfrac{\\sqrt{2}}{2} \\le m < 1.\\quad \\text{b) } \\tfrac{\\sqrt{2}}{2} \\le m < 1",
    hint: "Escreva $\\sqrt{1 + mx} - \\sqrt{1 - mx} = x$ e olhe o sinal dos dois lados. Depois eleve ao quadrado duas vezes, sem esquecer as condições.",
    solution: [
      "$x = 0$ sempre é solução. Escreva $\\sqrt{1 + mx} - \\sqrt{1 - mx} = x$: o lado esquerdo tem o sinal de $mx$.",
      "Se $m \\le 0$ e $x \\ne 0$, os sinais de $mx$ e $x$ não batem (ou o lado esquerdo é zero): só $x = 0$.",
      "Se $m > 0$: elevando ao quadrado, $2 - 2\\sqrt{1 - m^2x^2} = x^2$, que exige $x^2 \\le 2$. Elevando de novo: $x^4 = 4(1 - m^2)x^2$, logo $x^2 = 4(1 - m^2)$.",
      "Isso pede $m \\le 1$ (e $m < 1$ para $x \\ne 0$), e $4(1 - m^2) \\le 2 \\iff m^2 \\ge \\tfrac{1}{2}$. O domínio $m^2x^2 \\le 1$ vira $(2m^2 - 1)^2 \\ge 0$, sempre válido.",
      "Conferindo: com $m = 0{,}8$ e $x = \\pm 1{,}2$ a igualdade vale. Então para $\\tfrac{\\sqrt{2}}{2} \\le m < 1$: $S = \\{0, \\pm 2\\sqrt{1 - m^2}\\}$; nos outros casos $S = \\{0\\}$.",
    ],
  },
  {
    ...d(27), theme: "espacial", topic: "Sólido de revolução", difficulty: 3, tools: [],
    statement: [
      "Um dos catetos de um triângulo retângulo mede $\\sqrt[3]{2}$ cm. O volume do sólido gerado pela rotação deste triângulo em torno da hipotenusa é $\\pi$ cm³. Determine os ângulos deste triângulo.",
    ],
    answerTex: "30^\\circ,\\ 60^\\circ \\text{ e } 90^\\circ",
    hint: "O sólido são dois cones de mesmo raio $h$ (a altura relativa à hipotenusa), com alturas somando a hipotenusa $a$: $V = \\frac{1}{3}\\pi h^2 a$.",
    solution: [
      "$\\dfrac{1}{3}\\pi h^2 a = \\pi \\Rightarrow h^2 a = 3$.",
      "Seja $\\alpha$ o ângulo entre o cateto $c = \\sqrt[3]{2}$ e a hipotenusa: $a = \\dfrac{c}{\\cos\\alpha}$ e $h = c\\,\\text{sen}\\,\\alpha$.",
      "$h^2 a = \\dfrac{c^3\\,\\text{sen}^2\\alpha}{\\cos\\alpha} = \\dfrac{2(1 - \\cos^2\\alpha)}{\\cos\\alpha} = 3 \\Rightarrow 2\\cos^2\\alpha + 3\\cos\\alpha - 2 = 0$.",
      "$\\cos\\alpha = \\tfrac{1}{2}$, $\\alpha = 60^\\circ$. Ângulos: $30^\\circ$, $60^\\circ$ e $90^\\circ$.",
    ],
  },
  {
    ...d(28), theme: "probabilidade", topic: "Probabilidade condicional", difficulty: 2, tools: [],
    statement: [
      "São dados dois cartões, sendo que um deles tem ambos os lados na cor vermelha, enquanto o outro tem um lado na cor vermelha e o outro na cor azul. Um dos cartões é escolhido ao acaso e colocado sobre uma mesa. Se a cor exposta é vermelha, calcule a probabilidade de o cartão escolhido ter a outra cor também vermelha.",
    ],
    answerTex: "\\dfrac{2}{3}",
    hint: "Conte as faces vermelhas que podem estar à mostra, todas igualmente prováveis.",
    solution: [
      "Há 4 faces igualmente prováveis de ficar à mostra; 3 são vermelhas.",
      "Dessas 3, duas pertencem ao cartão vermelho-vermelho. Probabilidade: $\\dfrac{2}{3}$.",
    ],
  },
  {
    ...d(29), theme: "trigonometria", topic: "Sistema trigonométrico", difficulty: 2, tools: [],
    statement: [
      "Obtenha todos os pares $(x, y)$, com $x, y \\in [0, 2\\pi]$, tais que $\\begin{cases} \\text{sen}(x + y) + \\text{sen}(x - y) = \\dfrac{1}{2} \\\\ \\text{sen}\\,x + \\cos y = 1 \\end{cases}$",
    ],
    answerTex: "\\left(\\tfrac{\\pi}{6}, \\tfrac{\\pi}{3}\\right), \\left(\\tfrac{\\pi}{6}, \\tfrac{5\\pi}{3}\\right), \\left(\\tfrac{5\\pi}{6}, \\tfrac{\\pi}{3}\\right), \\left(\\tfrac{5\\pi}{6}, \\tfrac{5\\pi}{3}\\right)",
    hint: "$\\text{sen}(x + y) + \\text{sen}(x - y) = 2\\,\\text{sen}\\,x\\cos y$. Você conhece a soma e o produto de $\\text{sen}\\,x$ e $\\cos y$.",
    solution: [
      "A primeira equação vira $\\text{sen}\\,x\\cos y = \\tfrac{1}{4}$; a segunda, $\\text{sen}\\,x + \\cos y = 1$.",
      "Então $\\text{sen}\\,x$ e $\\cos y$ são raízes de $t^2 - t + \\tfrac{1}{4} = 0$, ou seja, ambos valem $\\tfrac{1}{2}$.",
      "$x \\in \\{\\tfrac{\\pi}{6}, \\tfrac{5\\pi}{6}\\}$ e $y \\in \\{\\tfrac{\\pi}{3}, \\tfrac{5\\pi}{3}\\}$: quatro pares.",
    ],
  },
  {
    ...d(30), theme: "funcoes", topic: "Parábola e módulo", difficulty: 3, tools: ["functions"],
    statement: [
      "Determine todos os valores reais de $a$ para os quais a equação $(x - 1)^2 = |x - a|$ admita exatamente três soluções distintas.",
    ],
    answerTex: "a = 1,\\ a = \\dfrac{3}{4},\\ a = \\dfrac{5}{4}",
    hint: "Separe em $x \\ge a$ e $x \\le a$. Três soluções aparecem quando o vértice do \"V\" toca a parábola ou quando um dos ramos do \"V\" é tangente a ela.",
    solution: [
      "Para $x \\ge a$: $x^2 - 3x + a + 1 = 0$ ($\\Delta_1 = 5 - 4a$). Para $x \\le a$: $x^2 - x + 1 - a = 0$ ($\\Delta_2 = 4a - 3$).",
      "$a = 1$: o vértice do \"V\" está na parábola; raízes $0$, $1$ e $2$.",
      "$\\Delta_2 = 0$ ($a = \\tfrac{3}{4}$): o ramo esquerdo é tangente em $x = \\tfrac{1}{2}$, e o direito corta em $\\tfrac{3 \\pm \\sqrt{2}}{2}$. Três raízes.",
      "$\\Delta_1 = 0$ ($a = \\tfrac{5}{4}$): o ramo direito é tangente em $x = \\tfrac{3}{2}$, e o esquerdo corta em $\\tfrac{1 \\pm \\sqrt{2}}{2}$. Três raízes.",
      "Em qualquer outro valor de $a$ o número de soluções é 2 ou 4. Resposta: $a \\in \\{\\tfrac{3}{4}, 1, \\tfrac{5}{4}\\}$.",
    ],
    solutionScene: fn(["(x - 1)^2", "abs(x - 3/4)", "abs(x - 1)", "abs(x - 5/4)"], 1, 1, 90),
  },
];
