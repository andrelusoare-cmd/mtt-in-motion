/**
 * ITA 2013, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30 (menos a 25).
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app; respostas conferidas com a resolução comentada
 * do Objetivo (gabarito oficial desse ano não disponível). A Q25 ficou de fora:
 * o enunciado é ambíguo ("admita somente soluções reais") e a resposta depende
 * da leitura.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2013-3", exam: "ITA", year: 2013, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2013/3dia/ita2013_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2013-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Operações com conjuntos", difficulty: 2, tools: [],
    statement: [
      "Sejam $A$, $B$ e $C$ subconjuntos de um conjunto universo $U$. Das afirmações:",
      "I. $A \\setminus (B \\cap C) = (A \\setminus B) \\cup (A \\setminus C)$;",
      "II. $(A \\cap C) \\setminus B = A \\cap B^C \\cap C$;",
      "III. $(A \\setminus B) \\cap (B \\setminus C) = (A \\setminus B) \\setminus C$,",
      "é (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas I e II.", "apenas I e III.", "todas."],
    correct: 2,
    hint: "Escreva $X \\setminus Y = X \\cap Y^C$ e use as leis de De Morgan.",
    solution: [
      "I: $A \\cap (B \\cap C)^C = A \\cap (B^C \\cup C^C)$. Verdadeira. II: é a própria definição. Verdadeira.",
      "III: o lado esquerdo é vazio (pede estar fora e dentro de $B$), mas $(A \\setminus B) \\setminus C$ pode não ser. Falsa.",
    ],
  },
  {
    ...q(2), theme: "algebra", topic: "Raízes reais não negativas", difficulty: 1, tools: [],
    statement: ["A soma das raízes da equação em $\\mathbb{C}$, $z^8 - 17z^4 + 16 = 0$, tais que $z - |z| = 0$, é"],
    options: ["$1$.", "$2$.", "$3$.", "$4$.", "$5$."],
    correct: 2,
    hint: "$z = |z|$ quer dizer que $z$ é real e não negativo.",
    solution: ["$z^4 = 1$ ou $z^4 = 16$. As raízes reais não negativas são $1$ e $2$: soma $3$."],
  },
  {
    ...q(3), theme: "algebra", topic: "Menor argumento entre quatro raízes", difficulty: 2, tools: [],
    statement: [
      "Considere a equação em $\\mathbb{C}$, $(z - 5 + 3i)^4 = 1$. Se $z_0$ é a solução que apresenta o menor argumento principal dentre as quatro soluções, então o valor de $|z_0|$ é",
    ],
    options: ["$\\sqrt{29}$.", "$\\sqrt{41}$.", "$3\\sqrt5$.", "$4\\sqrt3$", "$3\\sqrt6$."],
    correct: 1,
    hint: "As soluções são $5 - 3i$ mais $1, i, -1, -i$. Todas estão no 4º quadrante, onde $\\mathrm{Arg}\\,z \\in\\, ]\\frac{3\\pi}{2}, 2\\pi[$.",
    solution: [
      "Soluções: $6 - 3i$, $5 - 2i$, $4 - 3i$ e $5 - 4i$.",
      "No 4º quadrante, o menor argumento é o que mais se afasta do eixo real: maior $\\frac{|y|}{x}$, que é $\\frac45$ em $5 - 4i$.",
      "$|z_0| = \\sqrt{25 + 16} = \\sqrt{41}$.",
    ],
  },
  {
    ...q(4), theme: "funcoes", topic: "Equação exponencial que vira cúbica", difficulty: 3, tools: [],
    statement: [
      "A soma de todos os números reais $x$ que satisfazem a equação $8^{\\sqrt{x+1}} + 44\\left(2^{\\sqrt{x+1}}\\right) + 64 = 19\\left(4^{\\sqrt{x+1}}\\right)$ é igual a",
    ],
    options: ["$8$.", "$12$.", "$16$.", "$18$.", "$20$."],
    correct: 3,
    hint: "Troque $u = 2^{\\sqrt{x+1}} \\ge 1$. Teste $u = -1$ na cúbica.",
    solution: [
      "$u^3 - 19u^2 + 44u + 64 = (u + 1)(u - 4)(u - 16) = 0$; como $u \\ge 1$, $u = 4$ ou $16$.",
      "$\\sqrt{x + 1} = 2 \\Rightarrow x = 3$; $\\sqrt{x + 1} = 4 \\Rightarrow x = 15$. Soma $18$.",
    ],
  },
  {
    ...q(5), theme: "funcoes", topic: "Sistema com raiz e logaritmo", difficulty: 3, tools: [],
    statement: [
      "Se os números reais $a$ e $b$ satisfazem, simultaneamente, as equações $\\sqrt{a\\sqrt b} = \\frac12$ e $\\ln(a^2 + b) + \\ln 8 = \\ln 5$, um possível valor de $\\frac ab$ é",
    ],
    options: ["$\\frac{\\sqrt2}{2}$.", "$1$.", "$\\sqrt2$.", "$2$.", "$3\\sqrt2$."],
    correct: 0,
    hint: "$a^2 b = \\frac{1}{16}$ e $a^2 + b = \\frac58$: $a^2$ e $b$ são raízes de uma quadrática.",
    solution: [
      "$a^2$ e $b$ são raízes de $t^2 - \\frac58 t + \\frac{1}{16} = 0$: $\\frac12$ e $\\frac18$ (com $a > 0$).",
      "$a^2 = \\frac18$, $b = \\frac12$: $\\frac ab = \\frac{1/(2\\sqrt2)}{1/2} = \\frac{\\sqrt2}{2}$. (O outro caso dá $4\\sqrt2$.)",
    ],
  },
  {
    ...q(6), theme: "funcoes", topic: "Composta de logaritmo e exponencial", difficulty: 2, tools: [],
    statement: [
      "Considere as funções $f$ e $g$, da variável real $x$, definidas, respectivamente, por $f(x) = e^{x^2 + ax + b}$ e $g(x) = \\ln\\left(\\frac{ax}{3b}\\right)$, em que $a$ e $b$ são números reais. Se $f(-1) = 1 = f(-2)$, então pode-se afirmar sobre a função composta $g \\circ f$ que",
    ],
    options: [
      "$g \\circ f(1) = \\ln 3$.", "$\\nexists\\, g \\circ f(0)$.", "$g \\circ f$ nunca se anula.", "$g \\circ f$ está definida apenas em $\\{x \\in \\mathbb{R} : x > 0\\}$.", "$g \\circ f$ admite dois zeros reais distintos.",
    ],
    correct: 4,
    hint: "$f(-1) = f(-2) = 1$ significa que $-1$ e $-2$ zeram o expoente.",
    solution: [
      "$x^2 + ax + b = (x + 1)(x + 2)$: $a = 3$, $b = 2$ e $g(x) = \\ln\\frac x2$.",
      "$g \\circ f(x) = x^2 + 3x + 2 - \\ln 2$, definida em todo $\\mathbb{R}$, com discriminante $1 + 4\\ln 2 > 0$: dois zeros.",
    ],
  },
  {
    ...q(7), theme: "funcoes", topic: "Soma de funções injetoras e sobrejetoras", difficulty: 2, tools: [],
    statement: [
      "Considere funções $f, g, f + g : \\mathbb{R} \\to \\mathbb{R}$. Das afirmações:",
      "I. Se $f$ e $g$ são injetoras, $f + g$ é injetora;",
      "II. Se $f$ e $g$ são sobrejetoras, $f + g$ é sobrejetora;",
      "III. Se $f$ e $g$ não são injetoras, $f + g$ não é injetora;",
      "IV. Se $f$ e $g$ não são sobrejetoras, $f + g$ não é sobrejetora,",
      "é (são) verdadeira(s)",
    ],
    options: ["nenhuma.", "apenas I e II.", "apenas I e III.", "apenas III e IV.", "todas."],
    correct: 0,
    hint: "Teste $f(x) = x$ e $g(x) = -x$; e $f(x) = x^2$ com $g(x) = x - x^2$.",
    solution: [
      "I e II: $x + (-x) = 0$, nem injetora nem sobrejetora. Falsas.",
      "III e IV: $x^2$ e $x - x^2$ não são injetoras nem sobrejetoras, mas a soma $x$ é as duas coisas. Falsas.",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Restos na divisão por 6", difficulty: 2, tools: [],
    statement: [
      "Seja $n > 6$ um inteiro positivo não divisível por $6$. Se, na divisão de $n^2$ por $6$, o quociente é um número ímpar, então o resto da divisão de $n$ por $6$ é",
    ],
    options: ["$1$.", "$2$.", "$3$.", "$4$.", "$5$."],
    correct: 2,
    hint: "Com $n = 6k + s$, $n^2 = 6(6k^2 + 2ks) + s^2$: a paridade do quociente depende só de $s^2$.",
    solution: [
      "O quociente é $6k^2 + 2ks + \\left\\lfloor\\frac{s^2}{6}\\right\\rfloor$, com a mesma paridade de $\\left\\lfloor\\frac{s^2}{6}\\right\\rfloor$.",
      "Para $s = 1, 2, 3, 4, 5$: $0, 0, 1, 2, 4$. Só $s = 3$ dá ímpar.",
    ],
  },
  {
    ...q(9), theme: "algebra", topic: "Coeficientes em PG e soma das raízes", difficulty: 2, tools: [],
    statement: [
      "Considere a equação $\\sum_{n=0}^{5} a_n x^n = 0$ em que a soma das raízes é igual a $-2$ e os coeficientes $a_0, a_1, a_2, a_3, a_4$ e $a_5$ formam, nesta ordem, uma progressão geométrica com $a_0 = 1$. Então $\\sum_{n=0}^{5} a_n$ é igual a",
    ],
    options: ["$-21$.", "$-\\frac23$.", "$\\frac{21}{32}$.", "$\\frac{63}{32}$.", "$63$."],
    correct: 3,
    hint: "$a_n = q^n$ e a soma das raízes é $-\\frac{a_4}{a_5}$.",
    solution: [
      "$-\\frac{q^4}{q^5} = -\\frac1q = -2 \\Rightarrow q = \\frac12$.",
      "$\\sum_{n=0}^{5} \\left(\\frac12\\right)^n = \\frac{1 - 1/64}{1/2} = \\frac{63}{32}$.",
    ],
  },
  {
    ...q(10), theme: "algebra", topic: "Equação irracional e raízes quartas", difficulty: 2, tools: [],
    statement: [
      "Seja $\\lambda$ solução real da equação $\\sqrt{\\lambda + 9} + \\sqrt{2\\lambda + 17} = 12$. Então a soma das soluções $z$, com $\\mathrm{Re}\\,z > 0$, da equação $z^4 = \\lambda - 32$, é",
    ],
    options: ["$\\sqrt2$.", "$2\\sqrt2$.", "$4\\sqrt2$.", "$4$.", "$16$."],
    correct: 1,
    hint: "O lado esquerdo é crescente em $\\lambda$; teste quadrados perfeitos.",
    solution: [
      "$\\lambda = 16$: $5 + 7 = 12$, e é a única solução.",
      "$z^4 = -16$: $z = 2e^{i(\\pi/4 + k\\pi/2)}$. Com parte real positiva: $2e^{\\pm i\\pi/4}$, soma $2 \\cdot 2\\cos\\frac\\pi4 = 2\\sqrt2$.",
    ],
  },
  {
    ...q(11), theme: "probabilidade", topic: "Diferença, união e complementares", difficulty: 1, tools: [],
    statement: [
      "Seja $p$ uma probabilidade sobre um espaço amostral finito $\\Omega$. Se $A$ e $B$ são eventos de $\\Omega$ tais que $p(A) = \\frac12$, $p(B) = \\frac13$ e $p(A \\cap B) = \\frac14$, as probabilidades dos eventos $A \\setminus B$, $A \\cup B$ e $A^C \\cup B^C$ são, respectivamente,",
    ],
    options: [
      "$\\frac14$, $\\frac56$ e $\\frac14$.", "$\\frac16$, $\\frac56$ e $\\frac14$.", "$\\frac16$, $\\frac{7}{12}$ e $\\frac34$.", "$\\frac13$, $\\frac56$ e $\\frac13$.", "$\\frac14$, $\\frac{7}{12}$ e $\\frac34$.",
    ],
    correct: 4,
    hint: "$A^C \\cup B^C = (A \\cap B)^C$.",
    solution: [
      "$p(A \\setminus B) = \\frac12 - \\frac14 = \\frac14$; $p(A \\cup B) = \\frac12 + \\frac13 - \\frac14 = \\frac{7}{12}$; $p((A \\cap B)^C) = \\frac34$.",
    ],
  },
  {
    ...q(12), theme: "probabilidade", topic: "Comparando resultados de lançamentos de moeda", difficulty: 2, tools: [],
    statement: [
      "Considere os seguintes resultados relativamente ao lançamento de uma moeda:",
      "I. Ocorrência de duas caras em dois lançamentos.",
      "II. Ocorrência de três caras e uma coroa em quatro lançamentos.",
      "III. Ocorrência de cinco caras e três coroas em oito lançamentos.",
      "Pode-se afirmar que",
    ],
    options: [
      "dos três resultados, I é o mais provável.", "dos três resultados, II é o mais provável.", "dos três resultados, III é o mais provável.",
      "os resultados I e II são igualmente prováveis.", "os resultados II e III são igualmente prováveis.",
    ],
    correct: 3,
    hint: "Binomial: $\\binom nk / 2^n$.",
    solution: [
      "I: $\\frac14$. II: $\\frac{\\binom43}{16} = \\frac14$. III: $\\frac{\\binom85}{256} = \\frac{56}{256} = \\frac{7}{32}$.",
      "I e II são igualmente prováveis.",
    ],
  },
  {
    ...q(13), theme: "algebra", topic: "Determinante de produto com transpostas", difficulty: 2, tools: [],
    statement: [
      "Considere $A \\in M_{5 \\times 5}(\\mathbb{R})$ com $\\det(A) = \\sqrt6$ e $\\alpha \\in \\mathbb{R} \\setminus \\{0\\}$. Se $\\det(\\alpha A^t A A^t) = \\sqrt6\\,\\alpha^2$, o valor de $\\alpha$ é",
    ],
    options: ["$\\frac16$.", "$\\frac{\\sqrt6}{6}$.", "$\\frac{\\sqrt[3]{36}}{6}$.", "$1$.", "$\\sqrt{216}$."],
    correct: 2,
    hint: "Ordem 5: $\\det(\\alpha M) = \\alpha^5\\det M$.",
    solution: [
      "$\\alpha^5 (\\sqrt6)^3 = \\sqrt6\\,\\alpha^2 \\Rightarrow \\alpha^3 = \\frac16 \\Rightarrow \\alpha = \\frac{1}{\\sqrt[3]{6}} = \\frac{\\sqrt[3]{36}}{6}$.",
    ],
  },
  {
    ...q(14), theme: "trigonometria", topic: "Número de soluções conforme o parâmetro", difficulty: 4, tools: [],
    statement: [
      "Sejam $a$ um número real e $n$ o número de todas as soluções reais e distintas $x \\in [0, 2\\pi]$ da equação $\\cos^8 x - \\mathrm{sen}^8 x + 4\\,\\mathrm{sen}^6 x = a$. Das afirmações:",
      "I. Se $a = 0$, então $n = 0$;",
      "II. Se $a = \\frac12$, então $n = 8$;",
      "III. Se $a = 1$, então $n = 7$;",
      "IV. Se $a = 3$, então $n = 2$,",
      "é (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas III.", "apenas I e III.", "apenas II e IV.", "todas."],
    correct: 4,
    hint: "Com $s = \\mathrm{sen}^2 x$, o lado esquerdo simplifica para $6s^2 - 4s + 1$.",
    solution: [
      "$\\cos^8 x - \\mathrm{sen}^8 x = (1 - 2s)(1 - 2s + 2s^2)$; somando $4s^3$ dá $6s^2 - 4s + 1$, que em $[0, 1]$ varia de $\\frac13$ a $3$.",
      "$a = 0$: sem solução. $a = \\frac12$: $s = \\frac12$ ou $\\frac16$, 4 soluções cada: $8$.",
      "$a = 1$: $s = 0$ ($x = 0, \\pi, 2\\pi$) ou $s = \\frac23$ (4 soluções): $7$. $a = 3$: $s = 1$: $x = \\frac\\pi2, \\frac{3\\pi}{2}$. Todas verdadeiras.",
    ],
  },
  {
    ...q(15), theme: "trigonometria", topic: "Simplificação com arcos associados", difficulty: 2, tools: [],
    statement: [
      "Se $\\cos 2x = \\frac12$, então um possível valor de $\\dfrac{\\cot x - 1}{\\mathrm{cossec}(x - \\pi) - \\sec(\\pi - x)}$ é",
    ],
    options: ["$\\frac{\\sqrt3}{2}$.", "$1$.", "$\\sqrt2$.", "$\\sqrt3$.", "$2$."],
    correct: 0,
    hint: "$\\mathrm{cossec}(x - \\pi) = -\\frac{1}{\\mathrm{sen}\\,x}$ e $\\sec(\\pi - x) = -\\frac{1}{\\cos x}$.",
    solution: [
      "Denominador: $\\frac{-\\cos x + \\mathrm{sen}\\,x}{\\mathrm{sen}\\,x\\cos x}$; numerador: $\\frac{\\cos x - \\mathrm{sen}\\,x}{\\mathrm{sen}\\,x}$. A expressão vale $-\\cos x$.",
      "$\\cos^2 x = \\frac{1 + \\cos 2x}{2} = \\frac34$: $-\\cos x = \\pm\\frac{\\sqrt3}{2}$, e $\\frac{\\sqrt3}{2}$ é possível.",
    ],
  },
  {
    ...q(16), theme: "plana", topic: "Tangente e reta pelo centro", difficulty: 3, tools: [],
    statement: [
      "Uma reta $r$ tangencia uma circunferência num ponto $B$ e intercepta uma reta $s$ num ponto $A$ exterior à circunferência. A reta $s$ passa pelo centro desta circunferência e a intercepta num ponto $C$, tal que o ângulo $A\\hat BC$ seja obtuso. Então o ângulo $C\\hat AB$ é igual a",
    ],
    options: [
      "$\\frac12 A\\hat BC$.", "$\\frac32\\pi - 2A\\hat BC$.", "$\\frac23 A\\hat BC$.", "$2A\\hat BC - \\pi$.", "$A\\hat BC - \\frac\\pi2$.",
    ],
    correct: 1,
    hint: "$C$ é o ponto do outro lado do centro $O$. O triângulo $OBA$ é retângulo em $B$ e $OBC$ é isósceles.",
    solution: [
      "Com $\\theta = C\\hat AB$: $A\\hat OB = \\frac\\pi2 - \\theta$, então $B\\hat OC = \\frac\\pi2 + \\theta$ e $O\\hat BC = \\frac\\pi4 - \\frac\\theta2$.",
      "$A\\hat BC = \\frac\\pi2 + \\frac\\pi4 - \\frac\\theta2 = \\frac{3\\pi}{4} - \\frac\\theta2$, logo $\\theta = \\frac{3\\pi}{2} - 2A\\hat BC$.",
    ],
  },
  {
    ...q(17), theme: "analitica", topic: "Parábola com eixo inclinado", difficulty: 3, tools: [],
    statement: [
      "Sobre a parábola definida pela equação $x^2 + 2xy + y^2 - 2x + 4y + 1 = 0$ pode-se afirmar que",
    ],
    options: [
      "ela não admite reta tangente paralela ao eixo $Ox$.", "ela admite apenas uma reta tangente paralela ao eixo $Ox$.", "ela admite duas retas tangentes paralelas ao eixo $Ox$.",
      "a abscissa do vértice da parábola é $x = -1$.", "a abscissa do vértice da parábola é $x = -\\frac23$.",
    ],
    correct: 1,
    hint: "Uma reta horizontal $y = k$ é tangente quando a equação em $x$ tem raiz dupla.",
    solution: [
      "Com $y = k$: $x^2 + (2k - 2)x + (k^2 + 4k + 1) = 0$, com discriminante $(2k - 2)^2 - 4(k^2 + 4k + 1) = -24k$.",
      "Raiz dupla só para $k = 0$: uma única tangente horizontal, $y = 0$ (no ponto $(1, 0)$).",
    ],
  },
  {
    ...q(18), theme: "espacial", topic: "Posições de retas e planos", difficulty: 2, tools: [],
    statement: [
      "Das afirmações:",
      "I. Duas retas coplanares são concorrentes;",
      "II. Duas retas que não têm ponto em comum são reversas;",
      "III. Dadas duas retas reversas, existem dois, e apenas dois, planos paralelos, cada um contendo uma das retas;",
      "IV. Os pontos médios dos lados de um quadrilátero reverso definem um paralelogramo,",
      "é (são) verdadeira(s) apenas",
    ],
    options: ["III.", "I e III.", "II e III.", "III e IV.", "I e II e IV."],
    correct: 3,
    hint: "Lembre das retas paralelas: coplanares e sem ponto comum.",
    solution: [
      "I e II: retas paralelas distintas são coplanares e não se encontram, mas não são concorrentes nem reversas. Falsas.",
      "III: cada plano contém uma reta e é paralelo à outra; são únicos. Verdadeira.",
      "IV: os lados do quadrilátero médio são paralelos às diagonais e medem metade delas, mesmo fora de um plano. Verdadeira.",
    ],
  },
  {
    ...q(19), theme: "espacial", topic: "Triedro trirretângulo", difficulty: 2, tools: [],
    statement: [
      "Um plano intercepta as arestas de um triedro trirretângulo de vértice $V$, determinando um triângulo $ABC$ cujos lados medem, respectivamente, $\\sqrt{10}$, $\\sqrt{17}$ e $5$ cm. O volume, em cm³, do sólido $VABC$ é",
    ],
    options: ["$2$.", "$4$.", "$\\sqrt{17}$.", "$6$.", "$5\\sqrt{10}$."],
    correct: 0,
    hint: "Com arestas $a, b, c$ a partir de $V$: $a^2 + b^2$, $b^2 + c^2$ e $a^2 + c^2$ são os quadrados dos lados.",
    solution: [
      "$a^2 + b^2 = 10$, $b^2 + c^2 = 17$, $a^2 + c^2 = 25$: somando, $a^2 + b^2 + c^2 = 26$, logo $c^2 = 16$, $a^2 = 9$, $b^2 = 1$.",
      "$V = \\frac{abc}{6} = \\frac{3 \\cdot 1 \\cdot 4}{6} = 2$.",
    ],
  },
  {
    ...q(20), theme: "espacial", topic: "Cilindro com triângulo inscrito na base", difficulty: 2, tools: [],
    statement: [
      "No sistema $xOy$ os pontos $A = (2, 0)$, $B = (2, 5)$ e $C = (0, 1)$ são vértices de um triângulo inscrito na base de um cilindro circular reto de altura $8$. Para este cilindro, a razão $\\frac{\\text{volume}}{\\text{área total da superfície}}$, em unidade de comprimento, é igual a",
    ],
    options: ["$1$.", "$\\frac{100}{105}$.", "$\\frac{10}{11}$.", "$\\frac{100}{115}$.", "$\\frac56$."],
    correct: 1,
    hint: "O centro da base é o circuncentro: cruze as mediatrizes de $AB$ e $AC$.",
    solution: [
      "Mediatriz de $AB$: $y = \\frac52$; de $AC$: $y - \\frac12 = 2(x - 1)$. Centro $(2, \\frac52)$ e raio $\\frac52$.",
      "$\\frac{\\pi r^2 h}{2\\pi r^2 + 2\\pi r h} = \\frac{rh}{2(r + h)} = \\frac{20}{21} = \\frac{100}{105}$.",
    ],
  },
  {
    ...d(21), theme: "algebra", topic: "Potência décima real", difficulty: 3, tools: [],
    statement: [
      "Para $z = 1 + iy$, $y > 0$, determine todos os pares $(a, y)$, $a > 1$, tais que $z^{10} = a$. Escreva $a$ e $y$ em função de $\\mathrm{Arg}\\,z$.",
    ],
    answerTex: "a = \\tfrac{1}{\\cos^{10}(\\mathrm{Arg}\\,z)},\\ y = \\mathrm{tg}(\\mathrm{Arg}\\,z),\\ \\mathrm{Arg}\\,z \\in \\left\\{\\tfrac\\pi5, \\tfrac{2\\pi}{5}\\right\\}",
    hint: "Com $\\theta = \\mathrm{Arg}\\,z \\in\\, ]0, \\frac\\pi2[$: $|z| = \\sec\\theta$ e $y = \\mathrm{tg}\\,\\theta$.",
    solution: [
      "$z^{10} = \\sec^{10}\\theta\\,(\\cos 10\\theta + i\\,\\mathrm{sen}\\,10\\theta)$ é real positivo quando $10\\theta = 2k\\pi$.",
      "Em $]0, \\frac\\pi2[$: $\\theta = \\frac\\pi5$ ou $\\frac{2\\pi}{5}$.",
      "$a = \\frac{1}{\\cos^{10}\\theta} > 1$ e $y = \\mathrm{tg}\\,\\theta$: dois pares.",
    ],
  },
  {
    ...d(22), theme: "funcoes", topic: "Domínio de logaritmo com base variável", difficulty: 3, tools: [],
    statement: ["Determine o maior domínio $D \\subset \\mathbb{R}$ da função $f : D \\to \\mathbb{R}$, $f(x) = \\log_{x(\\frac\\pi4 - x)}(4\\,\\mathrm{sen}\\,x\\cos x - 1)$."],
    answerTex: "D = \\left]\\tfrac{\\pi}{12}, \\tfrac\\pi4\\right[",
    hint: "Base positiva e diferente de 1; logaritmando $2\\,\\mathrm{sen}\\,2x - 1 > 0$.",
    solution: [
      "Base: $x\\left(\\frac\\pi4 - x\\right) > 0 \\Leftrightarrow 0 < x < \\frac\\pi4$; nesse intervalo ela vale no máximo $\\frac{\\pi^2}{64} < 1$, então nunca é $1$.",
      "Logaritmando: $\\mathrm{sen}\\,2x > \\frac12$; com $2x \\in\\, ]0, \\frac\\pi2[$, isso dá $x > \\frac{\\pi}{12}$.",
    ],
  },
  {
    ...d(23), theme: "algebra", topic: "Parâmetro e raízes num intervalo", difficulty: 3, tools: [],
    statement: [
      "Considere o polinômio $P(m) = am^2 - 3m - 18$, em que $a \\in \\mathbb{R}$ é tal que a soma das raízes de $P$ é igual a $3$. Determine a raiz $m$ de $P$ tal que duas, e apenas duas, soluções da equação em $x$, $x^3 + mx^2 + (m + 4)x + 5 = 0$, estejam no intervalo $]-2, 2[$.",
    ],
    answerTex: "m = 6",
    hint: "$x = -1$ é raiz da cúbica para qualquer $m$.",
    solution: [
      "$\\frac3a = 3 \\Rightarrow a = 1$; $m^2 - 3m - 18 = 0$ dá $m = 6$ ou $m = -3$.",
      "$x^3 + mx^2 + (m + 4)x + 5 = (x + 1)(x^2 + (m - 1)x + 5)$.",
      "$m = 6$: $x^2 + 5x + 5 = 0$ tem $\\frac{-5 + \\sqrt5}{2} \\approx -1{,}38$ em $]-2, 2[$; junto com $-1$, são duas. $m = -3$: $x^2 - 4x + 5$ não tem raiz real. Resposta: $m = 6$.",
    ],
  },
  {
    ...d(24), theme: "combinatoria", topic: "Tetraedros coloridos (contagem com rotações)", difficulty: 4, tools: [],
    statement: [
      "Quantos tetraedros regulares de mesma dimensão podemos distinguir usando $4$ cores distintas para pintar todas as suas faces? Cada face só pode ser pintada com uma única cor.",
    ],
    answerTex: "36",
    hint: "Separe pelo número de cores usadas e conte quantas pinturas são diferentes depois de girar.",
    solution: [
      "1 cor: $4$. Duas cores, 3 + 1 faces: $4 \\cdot 3 = 12$. Duas cores, 2 + 2: $\\binom42 = 6$.",
      "Três cores (uma repetida): $4 \\cdot \\binom32 = 12$, e cada escolha dá um só tetraedro. Quatro cores: $\\frac{4!}{12} = 2$.",
      "Total: $4 + 12 + 6 + 12 + 2 = 36$.",
    ],
  },
  {
    ...d(26), theme: "trigonometria", topic: "Sistema linear com seno e cosseno", difficulty: 3, tools: [],
    statement: [
      "Considere o sistema nas variáveis reais $x$ e $y$: $\\begin{cases} x\\,\\mathrm{sen}\\,\\alpha + 3y\\cos\\alpha = a \\\\ x\\cos\\alpha + y\\,\\mathrm{sen}\\,\\alpha = b \\end{cases}$, com $\\alpha \\in \\left[0, \\frac\\pi2\\right[$ e $a, b \\in \\mathbb{R}$. Analise para que valores de $\\alpha$, $a$ e $b$ o sistema é (i) possível determinado, (ii) possível indeterminado ou (iii) impossível, respectivamente. Nos casos (i) e (ii), encontre o respectivo conjunto-solução.",
    ],
    answerTex: "\\text{(i) } \\alpha \\ne \\tfrac\\pi3;\\ \\text{(ii) } \\alpha = \\tfrac\\pi3,\\ a = \\sqrt3 b:\\ \\{(2b - \\sqrt3 t, t)\\};\\ \\text{(iii) } \\alpha = \\tfrac\\pi3,\\ a \\ne \\sqrt3 b",
    hint: "O determinante é $\\mathrm{sen}^2\\alpha - 3\\cos^2\\alpha$.",
    solution: [
      "(i) $\\det \\ne 0 \\Leftrightarrow \\mathrm{tg}^2\\alpha \\ne 3 \\Leftrightarrow \\alpha \\ne \\frac\\pi3$. Por Cramer: $x = \\frac{a\\,\\mathrm{sen}\\,\\alpha - 3b\\cos\\alpha}{\\mathrm{sen}^2\\alpha - 3\\cos^2\\alpha}$ e $y = \\frac{b\\,\\mathrm{sen}\\,\\alpha - a\\cos\\alpha}{\\mathrm{sen}^2\\alpha - 3\\cos^2\\alpha}$.",
      "Com $\\alpha = \\frac\\pi3$: $\\frac{\\sqrt3}{2}x + \\frac32 y = a$ e $\\frac12 x + \\frac{\\sqrt3}{2}y = b$; a primeira é $\\sqrt3$ vezes a segunda no lado esquerdo.",
      "(ii) Se $a = \\sqrt3 b$: $\\{(2b - \\sqrt3 t, t) : t \\in \\mathbb{R}\\}$. (iii) Se $a \\ne \\sqrt3 b$: impossível.",
    ],
  },
  {
    ...d(27), theme: "trigonometria", topic: "Sistema trigonométrico com dois ângulos", difficulty: 3, tools: [],
    statement: [
      "Encontre os pares $(\\alpha, \\beta) \\in \\left]0, \\frac\\pi2\\right[ \\times \\left]0, \\frac\\pi2\\right[$ que satisfazem simultaneamente as equações $(\\mathrm{tg}\\,\\alpha + \\mathrm{cotg}\\,\\beta)\\cos\\alpha\\,\\mathrm{sen}\\,\\beta - 2\\cos^2(\\alpha - \\beta) = -1$ e $\\sqrt3\\,\\mathrm{sen}(\\alpha + \\beta) + \\cos(\\alpha + \\beta) = \\sqrt3$.",
    ],
    answerTex: "\\left(\\tfrac{\\pi}{12}, \\tfrac{\\pi}{12}\\right) \\text{ e } \\left(\\tfrac\\pi4, \\tfrac\\pi4\\right)",
    hint: "O primeiro produto é $\\cos(\\alpha - \\beta)$. No segundo, escreva $2\\,\\mathrm{sen}\\left(\\alpha + \\beta + \\frac\\pi6\\right)$.",
    solution: [
      "$\\mathrm{sen}\\,\\alpha\\,\\mathrm{sen}\\,\\beta + \\cos\\alpha\\cos\\beta = \\cos(\\alpha - \\beta) = c$: $c - 2c^2 = -1 \\Rightarrow c = 1$ ($c = -\\frac12$ é impossível com $|\\alpha - \\beta| < \\frac\\pi2$). Logo $\\alpha = \\beta$.",
      "$\\mathrm{sen}\\left(2\\alpha + \\frac\\pi6\\right) = \\frac{\\sqrt3}{2}$ com $2\\alpha + \\frac\\pi6 \\in \\left]\\frac\\pi6, \\frac{7\\pi}{6}\\right[$: vale $\\frac\\pi3$ ou $\\frac{2\\pi}{3}$.",
      "$\\alpha = \\beta = \\frac{\\pi}{12}$ ou $\\alpha = \\beta = \\frac\\pi4$.",
    ],
  },
  {
    ...d(28), theme: "analitica", topic: "Área entre duas retas e uma circunferência", difficulty: 3, tools: ["functions"],
    statement: [
      "Determine a área da figura plana situada no primeiro quadrante e delimitada pelas curvas $(y - x - 2)\\left(y + \\frac x2 - 2\\right) = 0$ e $x^2 - 2x + y^2 - 8 = 0$.",
    ],
    answerTex: "\\dfrac{9\\pi}{4} - \\dfrac32",
    hint: "São as retas $y = x + 2$ e $y = 2 - \\frac x2$ e a circunferência de centro $(1, 0)$ e raio $3$.",
    solution: [
      "As retas se cruzam em $(0, 2)$ e cortam a circunferência em $(1, 3)$ e $(4, 0)$.",
      "Triângulo $(0, 2)$, $(1, 3)$, $(4, 0)$: área $3$. Segmento circular sobre a corda de $(1, 3)$ a $(4, 0)$ (ângulo central $\\frac\\pi2$): $\\frac92\\left(\\frac\\pi2 - 1\\right)$.",
      "Total: $3 + \\frac{9\\pi}{4} - \\frac92 = \\frac{9\\pi}{4} - \\frac32$.",
    ],
    solutionScene: fn(["y = x + 2", "y = 2 - x/2", "y = √(9 - (x - 1)²)", "y = -√(9 - (x - 1)²)"], 1.5, 1.5, 55),
  },
  {
    ...d(29), theme: "plana", topic: "Altura, bissetriz e mediana dividindo o ângulo", difficulty: 4, tools: [],
    statement: [
      "Em um triângulo de vértices $A$, $B$ e $C$, a altura, a bissetriz e a mediana, relativamente ao vértice $C$, dividem o ângulo $B\\hat CA$ em quatro ângulos iguais. Se $l$ é a medida do lado oposto ao vértice $C$, calcule:",
      "(a) A medida da mediana em função de $l$.",
      "(b) Os ângulos $C\\hat AB$, $A\\hat BC$ e $B\\hat CA$.",
    ],
    answerTex: "\\text{(a) } \\tfrac l2;\\quad \\text{(b) } \\tfrac{3\\pi}{8},\\ \\tfrac\\pi8,\\ \\tfrac\\pi2",
    hint: "Com $\\varphi$ cada parte e $h$ a altura, a partir do pé da altura: $A$ a $h\\,\\mathrm{tg}\\,\\varphi$ de um lado, $M$ a $h\\,\\mathrm{tg}\\,2\\varphi$ e $B$ a $h\\,\\mathrm{tg}\\,3\\varphi$ do outro.",
    solution: [
      "$M$ é ponto médio: $2\\,\\mathrm{tg}\\,2\\varphi = \\mathrm{tg}\\,3\\varphi - \\mathrm{tg}\\,\\varphi = \\frac{\\mathrm{sen}\\,2\\varphi}{\\cos 3\\varphi\\cos\\varphi}$.",
      "Daí $2\\cos 3\\varphi\\cos\\varphi = \\cos 2\\varphi$, isto é, $\\cos 4\\varphi + \\cos 2\\varphi = \\cos 2\\varphi$: $\\cos 4\\varphi = 0$, $\\varphi = \\frac\\pi8$ e $B\\hat CA = \\frac\\pi2$.",
      "(a) Triângulo retângulo em $C$: a mediana mede metade da hipotenusa, $\\frac l2$. (b) $C\\hat AB = \\frac\\pi2 - \\varphi = \\frac{3\\pi}{8}$ e $A\\hat BC = \\frac\\pi8$ (ou trocados, conforme o lado da altura).",
    ],
  },
  {
    ...d(30), theme: "espacial", topic: "Paralelepípedo com arestas em PA", difficulty: 2, tools: [],
    statement: [
      "Seja $ABCDEFGH$ um paralelepípedo de bases retangulares $ABCD$ e $EFGH$, em que $A$, $B$, $C$ e $D$ são, respectivamente, as projeções ortogonais de $E$, $F$, $G$ e $H$. As medidas das arestas distintas $AB$, $AD$ e $AE$ constituem uma progressão aritmética cuja soma é $12$ cm. Sabe-se que o volume da pirâmide $ABCF$ é igual a $10$ cm³. Calcule:",
      "(a) As medidas das arestas do paralelepípedo.",
      "(b) O volume e a área total da superfície do paralelepípedo.",
    ],
    answerTex: "\\text{(a) } 3,\\ 4,\\ 5 \\text{ cm};\\quad \\text{(b) } 60 \\text{ cm}^3 \\text{ e } 94 \\text{ cm}^2",
    hint: "Arestas $4 - r$, $4$, $4 + r$. A pirâmide $ABCF$ tem volume $\\frac16$ do paralelepípedo.",
    solution: [
      "$V_{ABCF} = \\frac13 \\cdot \\frac{AB \\cdot BC}{2} \\cdot BF = \\frac{AB \\cdot AD \\cdot AE}{6} = 10$, logo o produto é $60$.",
      "$4(16 - r^2) = 60 \\Rightarrow r = 1$: arestas $3$, $4$ e $5$ cm.",
      "Volume $60$ cm³ e área $2(12 + 15 + 20) = 94$ cm².",
    ],
  },
];
