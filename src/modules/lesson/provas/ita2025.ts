/**
 * ITA 2025, 1ª fase: questões de matemática (1 a 12).
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app, sem copiar resoluções de cursinhos; respostas
 * conferidas com o gabarito oficial. A questão 9 foi anulada pelo ITA (nenhuma
 * alternativa correta) e ficou de fora.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2025-1", exam: "ITA", year: 2025, phase: "1ª fase",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2025/1fase/ita2025_1fase_prova.pdf",
  answers: "oficial",
};

const q = (number: number) => ({ id: `ita-2025-1-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Área do triângulo de vértices 1, z e z²", difficulty: 2, tools: [],
    statement: [
      "Seja $z = a + 2i$ um número complexo, em que $a \\in \\mathbb{R}$ é positivo. O valor de $a$ para que as representações de $1$, $z$ e $z^2$ no plano de Argand-Gauss formem um triângulo de área $200$ é",
    ],
    options: ["$14$.", "$15$.", "$16$.", "$17$.", "$18$."],
    correct: 1,
    hint: "Os vértices são $(1, 0)$, $(a, 2)$ e $(a^2 - 4, 4a)$. Use a área pelo determinante.",
    solution: [
      "Área $= \\frac12\\left|(a - 1) \\cdot 4a - 2(a^2 - 5)\\right| = |a^2 - 2a + 5|$.",
      "$a^2 - 2a + 5 = 200 \\Rightarrow a^2 - 2a - 195 = 0 \\Rightarrow a = 15$ (a raiz positiva).",
    ],
  },
  {
    ...q(2), theme: "espacial", topic: "Existência de poliedros (Euler e contagem de arestas)", difficulty: 3, tools: [],
    statement: [
      "Considere as afirmações:",
      "**I.** Existe um poliedro formado por 3 faces triangulares e as demais faces quadrangulares.",
      "**II.** Existe um poliedro não convexo com 5 vértices, 9 arestas e 6 faces.",
      "**III.** Existe um poliedro convexo com 7 vértices, 16 arestas e 11 faces.",
      "Está(ão) correta(s):",
    ],
    options: ["**I** e **II**.", "**I** e **III**.", "**II** e **III**.", "apenas **III**.", "apenas **II**."],
    correct: 4,
    hint: "Somando os lados de todas as faces, cada aresta conta duas vezes. E cada face tem pelo menos 3 arestas.",
    solution: [
      "I: a soma dos lados das faces seria $9 + 4k$, ímpar, mas precisa ser $2A$. Falsa. III: $2A = 32 < 3F = 33$, impossível. Falsa.",
      "II: cole dois tetraedros $ABCD$ e $ABCE$ pela face $ABC$, com $D$ e $E$ em lados opostos do plano $ABC$ mas de modo que o segmento $\\overline{DE}$ não passe pelo triângulo $ABC$. A união é não convexa e tem 5 vértices, 9 arestas e 6 faces. Verdadeira.",
    ],
  },
  {
    ...q(3), theme: "combinatoria", topic: "Termo independente num produto de binômios", difficulty: 2, tools: [],
    statement: [
      "O termo independente da expansão de $\\left(x + \\frac1x\\right)^6 \\left(x - \\frac2x\\right)^5$ é",
    ],
    options: ["$-18$.", "$-12$.", "$0$.", "$12$.", "$18$."],
    correct: 2,
    hint: "Olhe a paridade dos expoentes de $x$ em cada fator.",
    solution: [
      "No primeiro fator os expoentes são $6 - 2j$ (pares); no segundo, $5 - 2k$ (ímpares).",
      "A soma $11 - 2(j + k)$ é sempre ímpar, nunca $0$. O termo independente é $0$.",
    ],
  },
  {
    ...q(4), theme: "funcoes", topic: "Injetividade a partir de uma composição", difficulty: 3, tools: ["functions"],
    statement: [
      "Sejam $f(x)$ e $g(x)$ funções reais definidas para todo $x \\in \\mathbb{R}$. Se para todo $x > 0$ vale a igualdade $g(x^2) = f(2x^2 - x + 1)$, podemos afirmar que",
    ],
    options: [
      "$f$ não é sobrejetora.",
      "$f$ não é injetora.",
      "$g$ não é sobrejetora.",
      "$g$ não é injetora.",
      "$f(a) \\ne g(a)$ para todo $a > 0$.",
    ],
    correct: 3,
    hint: "A parábola $2x^2 - x + 1$ tem vértice em $x = \\frac14$: ela repete valores para $x > 0$.",
    solution: [
      "$2x^2 - x + 1$ assume o mesmo valor em $x$ e em $\\frac12 - x$. Por exemplo, em $x = 0{,}1$ e $x = 0{,}4$.",
      "Então $g(0{,}01) = g(0{,}16)$: $g$ não é injetora. Sobre $f$ nada se conclui.",
    ],
    solutionScene: fn(["y = 2x² - x + 1"], 0.25, 1, 200),
  },
  {
    ...q(5), theme: "algebra", topic: "Somas parciais, PA e PG", difficulty: 3, tools: [],
    statement: [
      "Sejam $(a_n)_{n \\in \\mathbb{N}}$ e $(b_n)_{n \\in \\mathbb{N}}$ duas sequências numéricas tais que $S_n = \\sum_{k=1}^{n} a_k = b_{n+1} - b_1$ para todo $n \\in \\mathbb{N}$.",
      "Considere as afirmações abaixo:",
      "**I.** Se $(b_n)_{n \\in \\mathbb{N}}$ é uma PG, então $(a_n)_{n \\in \\mathbb{N}}$ também é PG.",
      "**II.** Se $(a_n)_{n \\in \\mathbb{N}}$ é uma PG, então $(b_n)_{n \\in \\mathbb{N}}$ também é PG.",
      "**III.** Se $(a_n)_{n \\in \\mathbb{N}}$ é uma PA, então $(S_n)_{n \\in \\mathbb{N}}$ também é PA.",
      "Está(ão) correta(s):",
    ],
    options: ["**I** e **II**.", "**II** e **III**.", "**I** e **III**.", "apenas **I**.", "nenhuma."],
    correct: 3,
    hint: "Subtraia $S_n - S_{n-1}$: $a_n = b_{n+1} - b_n$.",
    solution: [
      "I: se $b_n = b_1 q^{n-1}$, então $a_n = b_1 (q - 1) q^{n-1}$, também PG de razão $q$. Verdadeira.",
      "II: $b_{n+1} = b_1 + S_n$; com $a_n = 1$ (PG de razão 1) e $b_1 = 1$, $b_n = n$, que não é PG. Falsa. III: $S_n$ de uma PA é quadrática em $n$; com $a_n = n$, $S_n$ = 1, 3, 6, ... não é PA. Falsa.",
    ],
  },
  {
    ...q(6), theme: "funcoes", topic: "Equação exponencial com parâmetro", difficulty: 3, tools: [],
    statement: [
      "O conjunto de todos os valores $a \\in \\mathbb{R}$ para os quais a equação $9^x - (3a + 4)3^x + 2a^2 + 9a - 5 = 0$ tem duas soluções reais distintas é",
    ],
    options: [
      "$(6, \\infty)$.",
      "$\\left(\\frac12, \\infty\\right) \\setminus \\{6\\}$.",
      "$\\left(\\frac32, \\infty\\right) \\setminus \\{6\\}$.",
      "$\\mathbb{R} \\setminus \\{6\\}$.",
      "$\\mathbb{R}$.",
    ],
    correct: 1,
    hint: "Com $t = 3^x > 0$ a equação vira uma quadrática; o discriminante é um quadrado perfeito.",
    solution: [
      "$t^2 - (3a + 4)t + 2a^2 + 9a - 5 = 0$ tem discriminante $(a - 6)^2$ e raízes $t = 2a - 1$ e $t = a + 5$.",
      "Duas soluções em $x$ pedem duas raízes positivas e distintas: $a > \\frac12$ e $a \\ne 6$.",
    ],
  },
  {
    ...q(7), theme: "algebra", topic: "Sistemas lineares equivalentes e indeterminados", difficulty: 3, tools: [],
    statement: [
      "Sejam $m$, $n$ e $k$ números reais. Considere os sistemas abaixo:",
      "$\\mathrm{I}: \\begin{cases} x + y + z = 1 \\\\ x + 2y - z = 2 \\\\ 2x + y + 4z = 1 \\end{cases}$ $\\qquad \\mathrm{II}: \\begin{cases} x + y + z = 1 \\\\ x + my + nz = 5 \\\\ kx + y - z = 3m + 2n \\end{cases}$",
      "Sabendo-se que os dois sistemas são equivalentes (isto é, possuem o mesmo conjunto solução), o valor de $k$ é",
    ],
    options: ["$\\frac13$.", "$\\frac12$.", "$1$.", "$2$.", "$3$."],
    correct: 0,
    hint: "O sistema I é indeterminado (a 3ª equação é $3 \\times$ 1ª $-$ 2ª). Escreva a reta de soluções.",
    solution: [
      "Soluções de I: $(-3z,\\ 1 + 2z,\\ z)$. Na 2ª equação de II, para todo $z$: $-3z + m(1 + 2z) + nz = 5 \\Rightarrow m = 5$ e $n = -7$.",
      "Na 3ª: $-3kz + 1 + 2z - z = 3 \\cdot 5 + 2 \\cdot (-7) = 1 \\Rightarrow (1 - 3k)z = 0$ para todo $z$, logo $k = \\frac13$.",
    ],
  },
  {
    ...q(8), theme: "trigonometria", topic: "Domínio de função com raiz e trigonometria", difficulty: 4, tools: ["functions"],
    statement: [
      "Considere a função $f(x) = \\sqrt{\\dfrac{2\\,\\mathrm{sen}(2x) + 2\\,\\mathrm{sen}(x) - 2\\cos(x) - 1}{8(\\cos(2x) + 1)}}$.",
      "Seja $I = (a, b)$ o intervalo de maior comprimento contido em $[-\\pi, 2\\pi]$ tal que $f(x)$ está definida para todo $x \\in I$. O valor de $a + b$ é",
    ],
    options: ["$0$.", "$\\frac{\\pi}{3}$.", "$\\frac{2\\pi}{3}$.", "$\\frac{5\\pi}{6}$.", "$\\frac{13\\pi}{6}$."],
    correct: 4,
    hint: "Fatore o numerador como $(2\\,\\mathrm{sen}\\,x - 1)(2\\cos x + 1)$ e note que o denominador é $16\\cos^2 x$.",
    solution: [
      "Precisamos de $(2\\,\\mathrm{sen}\\,x - 1)(2\\cos x + 1) \\ge 0$ com $\\cos x \\ne 0$. Num período isso dá $[\\frac{\\pi}{6}, \\frac{\\pi}{2}) \\cup (\\frac{\\pi}{2}, \\frac{2\\pi}{3}] \\cup [\\frac{5\\pi}{6}, \\frac{4\\pi}{3}]$.",
      "O maior intervalo dentro de $[-\\pi, 2\\pi]$ é $\\left(\\frac{5\\pi}{6}, \\frac{4\\pi}{3}\\right)$, de comprimento $\\frac{\\pi}{2}$. Então $a + b = \\frac{13\\pi}{6}$.",
    ],
    solutionScene: fn(["y = (2sin(x) - 1)(2cos(x) + 1)", "y = 0"], 1.6, 0, 45),
  },
  {
    ...q(10), theme: "algebra", topic: "Raiz comum de dois polinômios", difficulty: 3, tools: [],
    statement: [
      "Uma raiz comum aos polinômios $p(x) = x^5 - x^3 + 12x - 18$ e $q(x) = x^4 - x^3 + 5x - 3$ é",
    ],
    options: ["$-1 + \\sqrt2 i$.", "$\\sqrt2 + \\sqrt2 i$.", "$\\sqrt2 + i$.", "$1 + \\sqrt2 i$.", "$-\\sqrt2 + i$."],
    correct: 3,
    hint: "Uma raiz complexa vem com a conjugada: procure um fator quadrático comum, com coeficientes reais.",
    solution: [
      "$q(x) = (x^2 - 2x + 3)(x^2 + x - 1)$ e $p(x) = (x^2 - 2x + 3)(x^3 + 2x^2 - 6)$.",
      "O fator comum $x^2 - 2x + 3$ tem raízes $1 \\pm \\sqrt2 i$. Resposta: $1 + \\sqrt2 i$.",
    ],
  },
  {
    ...q(11), theme: "analitica", topic: "Hipérbole e elipse com os mesmos focos", difficulty: 3, tools: ["functions"],
    statement: [
      "Seja $H$ uma hipérbole no plano cartesiano cujos focos são comuns aos focos da elipse $E: \\frac{x^2}{4} + y^2 = 1$. Seja $P$ um ponto de intersecção de $E$ e $H$ no primeiro quadrante e $O$ a origem do sistema cartesiano. Sabendo que $\\overline{OP}$ forma um ângulo $\\theta$ com o eixo horizontal $O_x$, com $\\tan(\\theta) = \\frac{\\sqrt3}{6}$, a excentricidade de $H$ é",
    ],
    options: ["$\\frac{2\\sqrt3}{3}$.", "$\\frac{\\sqrt6}{2}$.", "$\\frac{3\\sqrt3}{4}$.", "$\\frac{2\\sqrt6}{3}$.", "$\\frac{3\\sqrt3}{2}$."],
    correct: 0,
    hint: "Ache $P$ na elipse sobre a reta $y = \\frac{\\sqrt3}{6}x$. Na hipérbole, $|PF_1 - PF_2| = 2a$.",
    solution: [
      "Focos $(\\pm\\sqrt3, 0)$. Com $y = \\frac{\\sqrt3}{6}x$ na elipse: $\\frac{x^2}{3} = 1$, então $P = \\left(\\sqrt3, \\frac12\\right)$.",
      "$PF_2 = \\frac12$ e $PF_1 = \\sqrt{12 + \\frac14} = \\frac72$, logo $2a = 3$ e $e = \\frac{c}{a} = \\frac{\\sqrt3}{3/2} = \\frac{2\\sqrt3}{3}$.",
    ],
    solutionScene: fn(["y = √(1 - x²/4)", "y = -√(1 - x²/4)", "y = √3 x / 6"], 0, 0, 80),
  },
  {
    ...q(12), theme: "algebra", topic: "Número de divisores de 16m", difficulty: 3, tools: [],
    statement: [
      "Um número $m \\in \\mathbb{N}$, ao ser multiplicado por $16$, resulta em um número com $231$ divisores inteiros positivos. Considere as afirmações:",
      "**I.** $m$ é um número par.",
      "**II.** $m$ é um quadrado perfeito.",
      "**III.** $16m$ tem $3$ fatores primos distintos.",
      "É(São) VERDADEIRA(S):",
    ],
    options: ["apenas **I**.", "apenas **II**.", "**I** e **II**.", "**I** e **III**.", "**II** e **III**."],
    correct: 2,
    hint: "Um número tem quantidade ímpar de divisores exatamente quando é quadrado perfeito.",
    solution: [
      "Com $m = 2^k r$ ($r$ ímpar): $(k + 5) \\cdot d(r) = 231 = 3 \\cdot 7 \\cdot 11$. Como $k + 5 \\ge 5$, $k + 5 \\in \\{7, 11, 21, 33, 77, 231\\}$ e $k \\ge 2$: $m$ é par.",
      "$231$ é ímpar, então $16m$ é quadrado, e $m = 16m/16$ também. III falha com $16m = 2^{230}$ (um só primo).",
    ],
  },
];
