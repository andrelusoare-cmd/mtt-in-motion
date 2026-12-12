/**
 * ITA 2017, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). A figura da
 * Q17 foi redesenhada no app. Dicas e resoluções feitas para o app; respostas
 * conferidas com a resolução comentada do Objetivo (gabarito oficial desse ano
 * não disponível).
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2017-3", exam: "ITA", year: 2017, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2017/3dia/ita2017_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2017-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

/** Q17: seis circunferências de raio 5 com centros num hexágono regular de lado 10. */
const SIX_CIRCLES = [
  "y = 0 + √(25 - (x - 10)²)", "y = 0 - √(25 - (x - 10)²)", "y = 5√(3) + √(25 - (x - 5)²)", "y = 5√(3) - √(25 - (x - 5)²)",
  "y = 5√(3) + √(25 - (x + 5)²)", "y = 5√(3) - √(25 - (x + 5)²)", "y = 0 + √(25 - (x + 10)²)", "y = 0 - √(25 - (x + 10)²)",
  "y = -5√(3) + √(25 - (x + 5)²)", "y = -5√(3) - √(25 - (x + 5)²)", "y = -5√(3) + √(25 - (x - 5)²)", "y = -5√(3) - √(25 - (x - 5)²)",
];

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "funcoes", topic: "Bijeções, injeções e sobrejeções entre conjuntos finitos", difficulty: 2, tools: [],
    statement: [
      "Sejam $X$ e $Y$ dois conjuntos finitos com $X \\subset Y$ e $X \\ne Y$. Considere as seguintes afirmações:",
      "I. Existe uma bijeção $f : X \\to Y$.",
      "II. Existe uma função injetora $g : Y \\to X$.",
      "III. O número de funções injetoras $f : X \\to Y$ é igual ao número de funções sobrejetoras $g : Y \\to X$.",
      "É (são) verdadeira(s)",
    ],
    options: ["nenhuma delas.", "apenas I.", "apenas III.", "apenas I e II.", "todas."],
    correct: 0,
    hint: "$Y$ tem mais elementos que $X$. Para a III, teste $X$ com 1 elemento e $Y$ com 2.",
    solution: [
      "Como $|Y| > |X|$, não há bijeção (I falsa) nem injeção de $Y$ em $X$ (II falsa).",
      "III: com $X = \\{1\\}$ e $Y = \\{1, 2\\}$ há $2$ injeções $X \\to Y$ e só $1$ sobrejeção $Y \\to X$. Falsa.",
    ],
  },
  {
    ...q(2), theme: "trigonometria", topic: "Equação com secante e cossecante", difficulty: 2, tools: [],
    statement: ["O número de soluções da equação $(1 + \\sec\\theta)(1 + \\mathrm{cossec}\\,\\theta) = 0$, com $\\theta \\in [-\\pi, \\pi]$, é"],
    options: ["$0$.", "$1$.", "$2$.", "$3$.", "$4$."],
    correct: 0,
    hint: "Cada fator zero exige um valor de $\\theta$ em que o outro fator nem existe.",
    solution: [
      "$\\sec\\theta = -1$ pede $\\cos\\theta = -1$, ou seja, $\\mathrm{sen}\\,\\theta = 0$, e aí a cossecante não existe.",
      "$\\mathrm{cossec}\\,\\theta = -1$ pede $\\mathrm{sen}\\,\\theta = -1$, ou seja, $\\cos\\theta = 0$, e aí a secante não existe. Nenhuma solução.",
    ],
  },
  {
    ...q(3), theme: "algebra", topic: "PG e PA com os mesmos termos", difficulty: 2, tools: [],
    statement: [
      "Sejam $a, b, c, d \\in \\mathbb{R}$. Suponha que $a, b, c, d$ formem, nesta ordem, uma progressão geométrica e que $a, b/2, c/4, d - 140$ formem, nesta ordem, uma progressão aritmética. Então, o valor de $d - b$ é",
    ],
    options: ["$-140$.", "$-120$.", "$0$.", "$120$.", "$140$."],
    correct: 3,
    hint: "Escreva $b = aq$, $c = aq^2$ e use a condição de PA nos três primeiros termos.",
    solution: [
      "$2 \\cdot \\frac{aq}{2} = a + \\frac{aq^2}{4} \\Rightarrow a\\left(\\frac q2 - 1\\right)^2 = 0 \\Rightarrow q = 2$.",
      "A PA fica $a, a, a, 8a - 140$: constante, então $8a - 140 = a$ e $a = 20$.",
      "$d - b = 160 - 40 = 120$.",
    ],
  },
  {
    ...q(4), theme: "trigonometria", topic: "Tangente da metade de um arco", difficulty: 2, tools: [],
    statement: ["O maior valor de $\\mathrm{tg}\\,x$, com $x = \\frac12 \\mathrm{arcsen}\\left(\\frac35\\right)$ e $x \\in \\left[0, \\frac\\pi2\\right]$, é"],
    options: ["$1/4$.", "$1/3$.", "$1/2$.", "$2$.", "$3$."],
    correct: 1,
    hint: "$\\mathrm{sen}\\,2x = \\frac35$ com $2x$ no 1º quadrante. Use $\\mathrm{tg}\\,x = \\frac{\\mathrm{sen}\\,2x}{1 + \\cos 2x}$.",
    solution: [
      "$\\cos 2x = \\frac45$, então $\\mathrm{tg}\\,x = \\frac{3/5}{1 + 4/5} = \\frac13$.",
    ],
  },
  {
    ...q(5), theme: "analitica", topic: "Quadrado com diagonal sobre uma reta", difficulty: 2, tools: ["functions"],
    statement: [
      "Considere a reta $r: y = 2x$. Seja $A = (3, 3)$ o vértice de um quadrado $ABCD$, cuja diagonal $\\overline{BD}$ está contida em $r$. A área deste quadrado é",
    ],
    options: ["$\\frac95$.", "$\\frac{12}{5}$.", "$\\frac{18}{5}$.", "$\\frac{21}{5}$.", "$\\frac{24}{5}$."],
    correct: 2,
    hint: "A distância de $A$ à reta $r$ é metade da diagonal.",
    solution: [
      "$d(A, r) = \\frac{|2 \\cdot 3 - 3|}{\\sqrt5} = \\frac{3}{\\sqrt5}$, então a diagonal mede $\\frac{6}{\\sqrt5}$.",
      "Área $= \\frac{d^2}{2} = \\frac{36/5}{2} = \\frac{18}{5}$.",
    ],
  },
  {
    ...q(6), theme: "algebra", topic: "Sistema linear disfarçado", difficulty: 2, tools: [],
    statement: [
      "Considere o sistema de equações $S \\begin{cases} \\frac1x + \\frac{27}{y^2} + \\frac{8}{z^3} = 3 \\\\ \\frac4x + \\frac{81}{y^2} + \\frac{40}{z^3} = 10 \\\\ \\frac2x + \\frac{54}{y^2} + \\frac{24}{z^3} = 7 \\end{cases}$.",
      "Se $(x, y, z)$ é uma solução real de $S$, então $|x| + |y| + |z|$ é igual a",
    ],
    options: ["$0$.", "$3$.", "$6$.", "$9$.", "$12$."],
    correct: 2,
    hint: "Troque $u = \\frac1x$, $v = \\frac1{y^2}$ e $w = \\frac1{z^3}$: o sistema vira linear.",
    solution: [
      "$u + 27v + 8w = 3$, $4u + 81v + 40w = 10$, $2u + 54v + 24w = 7$ dá $u = -1$, $v = \\frac19$, $w = \\frac18$.",
      "$x = -1$, $y = \\pm 3$ e $z = 2$: $|x| + |y| + |z| = 6$.",
    ],
  },
  {
    ...q(7), theme: "funcoes", topic: "Inequação com módulo, soluções inteiras", difficulty: 3, tools: [],
    statement: ["O número de soluções inteiras da inequação $0 \\le x^2 - |3x^2 + 8x| \\le 2$ é"],
    options: ["$1$.", "$2$.", "$3$.", "$4$.", "$5$."],
    correct: 2,
    hint: "Para $x^2 - |3x^2 + 8x| \\ge 0$ é preciso $|3x^2 + 8x| \\le x^2$. Isso já limita muito os valores de $x$.",
    solution: [
      "Se $3x^2 + 8x \\ge 0$: $x^2 - 3x^2 - 8x = -2x(x + 4) \\in [0, 2]$. Isso só ocorre perto de $x = 0$ e $x = -4$; inteiros: $0$ e $-4$.",
      "Se $3x^2 + 8x < 0$ ($-\\frac83 < x < 0$): $4x^2 + 8x = 4x(x + 2) \\in [0, 2]$; inteiro: $x = -2$ ($x = -1$ dá $-4$).",
      "Soluções inteiras: $-4$, $-2$ e $0$, três ao todo.",
    ],
  },
  {
    ...q(8), theme: "combinatoria", topic: "Produtos distintos", difficulty: 1, tools: [],
    statement: [
      "Sejam $A = \\{1, 2, 3, 4, 5\\}$ e $B = \\{-1, -2, -3, -4, -5\\}$. Se $C = \\{xy : x \\in A \\text{ e } y \\in B\\}$, então o número de elementos de $C$ é",
    ],
    options: ["$10$.", "$11$.", "$12$.", "$13$.", "$14$."],
    correct: 4,
    hint: "Conte os produtos distintos da tabuada de $1$ a $5$ (com sinal trocado).",
    solution: [
      "Produtos possíveis (em módulo): $1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 20, 25$.",
      "São $14$ elementos.",
    ],
  },
  {
    ...q(9), theme: "analitica", topic: "Área entre módulo e círculo", difficulty: 3, tools: ["functions"],
    statement: [
      "Sejam $S_1 = \\{(x, y) \\in \\mathbb{R}^2 : y \\ge ||x| - 1|\\}$ e $S_2 = \\{(x, y) \\in \\mathbb{R}^2 : x^2 + (y + 1)^2 \\le 25\\}$. A área da região $S_1 \\cap S_2$ é",
    ],
    options: ["$\\frac{25}{4}\\pi - 2$.", "$\\frac{25}{4}\\pi - 1$.", "$\\frac{25}{4}\\pi$.", "$\\frac{75}{4}\\pi - 1$.", "$\\frac{75}{4}\\pi - 2$."],
    correct: 0,
    hint: "As retas $y = x - 1$ e $y = -x - 1$ passam pelo centro $(0, -1)$ do círculo.",
    solution: [
      "Acima de $y = |x| - 1$, dentro do círculo, fica um quarto de círculo (as duas retas são perpendiculares e passam pelo centro): área $\\frac{25\\pi}{4}$.",
      "Para $|x| < 1$, o gráfico de $||x| - 1|$ sobe para $1 - |x|$: perde-se o quadrado de vértices $(\\pm1, 0)$ e $(0, \\pm1)$, de área $2$.",
      "Área: $\\frac{25}{4}\\pi - 2$.",
    ],
    solutionScene: fn(["y = abs(abs(x) - 1)", "y = -1 + √(25 - x²)", "y = -1 - √(25 - x²)", "y = abs(x) - 1"], 0, 0, 45),
  },
  {
    ...q(10), theme: "funcoes", topic: "Propriedades de logaritmos", difficulty: 3, tools: [],
    statement: [
      "Sejam $a, b, c, d$ números reais positivos e diferentes de $1$. Das afirmações:",
      "I. $a^{(\\log_c b)} = b^{(\\log_c a)}$.",
      "II. $\\left(\\frac ab\\right)^{\\log_d c}\\left(\\frac bc\\right)^{\\log_d a}\\left(\\frac ca\\right)^{\\log_d b} = 1$.",
      "III. $\\log_{ab}(bc) = \\log_a c$",
      "é (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas I e II.", "apenas II e III.", "todas."],
    correct: 2,
    hint: "Tome o logaritmo natural dos dois lados de I e de II.",
    solution: [
      "I: $\\ln$ dos dois lados dá $\\frac{\\ln b \\ln a}{\\ln c}$ nos dois. Verdadeira.",
      "II: multiplicando o $\\ln$ por $\\ln d$: $\\ln c(\\ln a - \\ln b) + \\ln a(\\ln b - \\ln c) + \\ln b(\\ln c - \\ln a) = 0$. Verdadeira.",
      "III: com $a = 2$, $b = 2$, $c = 4$: $\\log_4 8 = \\frac32$, mas $\\log_2 4 = 2$. Falsa.",
    ],
  },
  {
    ...q(11), theme: "algebra", topic: "Determinante de matriz semelhante", difficulty: 2, tools: [],
    statement: [
      "Sejam $D = \\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & 2 & 0 \\\\ 0 & 0 & 3 \\end{pmatrix}$ e $P = \\begin{pmatrix} 7 & 0 & 2 \\\\ 0 & 1 & 0 \\\\ 2 & 0 & 5 \\end{pmatrix}$.",
      "Considere $A = P^{-1}DP$. O valor de $\\det(A^2 + A)$ é",
    ],
    options: ["$144$.", "$180$.", "$240$.", "$324$.", "$360$."],
    correct: 0,
    hint: "$A^2 + A = A(A + I) = P^{-1}D(D + I)P$.",
    solution: [
      "$\\det(A^2 + A) = \\det D \\cdot \\det(D + I) = (1 \\cdot 2 \\cdot 3)(2 \\cdot 3 \\cdot 4) = 6 \\cdot 24 = 144$.",
    ],
  },
  {
    ...q(12), theme: "analitica", topic: "Centros e raios em PG", difficulty: 3, tools: [],
    statement: [
      "Considere dois círculos no primeiro quadrante:",
      "• $C_1$ com centro $(x_1, y_1)$, raio $r_1$ e área $\\frac{\\pi}{16}$.",
      "• $C_2$ com centro $(x_2, y_2)$, raio $r_2$ e área $144\\pi$.",
      "Sabendo que $(x_1, y_1, r_1)$ e $(x_2, y_2, r_2)$ são duas progressões geométricas com somas dos termos iguais a $\\frac74$ e $21$, respectivamente, então a distância entre os centros de $C_1$ e $C_2$ é igual a",
    ],
    options: ["$\\frac{\\sqrt{123}}{2}$.", "$\\frac{\\sqrt{129}}{2}$.", "$\\frac{\\sqrt{131}}{2}$.", "$\\frac{\\sqrt{135}}{2}$.", "$\\frac{\\sqrt{137}}{2}$."],
    correct: 4,
    hint: "$r_1 = \\frac14$ e $r_2 = 12$. Com $t = \\frac1q$, a PG é $(rt^2, rt, r)$.",
    solution: [
      "$C_1$: $\\frac14(t^2 + t + 1) = \\frac74 \\Rightarrow t = 2$ (positivo): centro $(1, \\frac12)$.",
      "$C_2$: $12(t^2 + t + 1) = 21 \\Rightarrow t = \\frac12$: centro $(3, 6)$.",
      "Distância: $\\sqrt{2^2 + \\left(\\frac{11}{2}\\right)^2} = \\frac{\\sqrt{137}}{2}$.",
    ],
  },
  {
    ...q(13), theme: "algebra", topic: "Três afirmações: fatoração, PG de senos, raiz de primo", difficulty: 3, tools: [],
    statement: [
      "Das afirmações:",
      "I. Todo número inteiro positivo pode ser escrito, de maneira única, na forma $2^{k-1}(2m - 1)$, em que $k$ e $m$ são inteiros positivos.",
      "II. Existe um número $x \\in [0, \\pi/2]$ de tal modo que os números $a_1 = \\mathrm{sen}\\,x$, $a_2 = \\mathrm{sen}(x + \\pi/4)$, $a_3 = \\mathrm{sen}(x + \\pi/2)$ e $a_4 = \\mathrm{sen}(x + 3\\pi/4)$ estejam, nesta ordem, em progressão geométrica.",
      "III. Existe um número inteiro primo $p$ tal que $\\sqrt p$ é um número racional.",
      "é (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas I e II.", "todas."],
    correct: 0,
    hint: "I: separe a maior potência de 2. II: teste $a_2^2 = a_1 a_3$.",
    solution: [
      "I: todo $n$ é (potência de 2) × (ímpar) de um só jeito. Verdadeira.",
      "II: $a_2^2 = \\frac{1 + \\mathrm{sen}\\,2x}{2}$ e $a_1 a_3 = \\frac{\\mathrm{sen}\\,2x}{2}$ nunca são iguais. Falsa.",
      "III: $\\sqrt p$ racional exigiria $p$ quadrado perfeito, e nenhum primo é. Falsa.",
    ],
  },
  {
    ...q(14), theme: "probabilidade", topic: "Sequência sem repetição", difficulty: 2, tools: [],
    statement: [
      "Com os elementos $1, 2, \\ldots, 10$ são formadas todas as sequências $(a_1, a_2, \\ldots, a_7)$. Escolhendo-se aleatoriamente uma dessas sequências, a probabilidade de a sequência escolhida não conter elementos repetidos é",
    ],
    options: ["$\\dfrac{7!}{10^7 \\cdot 3!}$.", "$\\dfrac{10!}{10^7 \\cdot 3!}$.", "$\\dfrac{3!}{10^7 \\cdot 7!}$.", "$\\dfrac{10!}{10^3 \\cdot 7!}$.", "$\\dfrac{10!}{10^7}$."],
    correct: 1,
    hint: "Total: $10^7$. Sem repetição: arranjos de 10 tomados 7 a 7.",
    solution: ["$P = \\dfrac{10 \\cdot 9 \\cdots 4}{10^7} = \\dfrac{10!}{3! \\cdot 10^7}$."],
  },
  {
    ...q(15), theme: "algebra", topic: "Equação com conjugado e potência alta", difficulty: 4, tools: [],
    statement: [
      "Considere a equação $(a - bi)^{501} = \\dfrac{2(a + bi)}{(a^2 + b^2)^{250} + 1}$.",
      "O número de pares ordenados $(a, b) \\in \\mathbb{R}^2$ que satisfazem a equação é",
    ],
    options: ["$500$.", "$501$.", "$502$.", "$503$.", "$504$."],
    correct: 3,
    hint: "Com $w = a + bi$ e $\\rho = |w|$, compare os módulos dos dois lados.",
    solution: [
      "$w = 0$ é solução.",
      "Se $w \\ne 0$: $\\rho^{501} = \\frac{2\\rho}{\\rho^{500} + 1} \\Rightarrow \\rho^{500}(\\rho^{500} + 1) = 2 \\Rightarrow \\rho = 1$.",
      "Então $\\bar w = \\frac1w$ e a equação fica $w^{-501} = w$, ou seja, $w^{502} = 1$: $502$ soluções.",
      "Total: $503$.",
    ],
  },
  {
    ...q(16), theme: "plana", topic: "Altura e mediana no triângulo retângulo", difficulty: 2, tools: [],
    statement: [
      "Seja $ABC$ um triângulo cujos lados $\\overline{AB}$, $\\overline{AC}$ e $\\overline{BC}$ medem $6$ cm, $8$ cm e $10$ cm, respectivamente. Considere os pontos $M$ e $N$ sobre o lado $\\overline{BC}$ tais que $\\overline{AM}$ é a altura relativa a $\\overline{BC}$ e $N$ é o ponto médio de $\\overline{BC}$. A área do triângulo $AMN$, em cm², é",
    ],
    options: ["$3{,}36$.", "$3{,}60$.", "$4{,}20$.", "$4{,}48$.", "$6{,}72$."],
    correct: 0,
    hint: "O triângulo é retângulo em $A$. Use $AB^2 = BM \\cdot BC$.",
    solution: [
      "$AM = \\frac{6 \\cdot 8}{10} = 4{,}8$ e $BM = \\frac{36}{10} = 3{,}6$; $BN = 5$, então $MN = 1{,}4$.",
      "Área $= \\frac{1{,}4 \\cdot 4{,}8}{2} = 3{,}36$.",
    ],
  },
  {
    ...q(17), theme: "plana", topic: "Correia em volta de seis circunferências", difficulty: 2, tools: ["functions"],
    statement: [
      "Seis circunferências de raio $5$ cm são tangentes entre si duas a duas e seus centros são vértices de um hexágono regular, conforme a figura. O comprimento de uma correia tensionada que envolve externamente as seis circunferências mede, em cm,",
    ],
    options: ["$18 + 3\\pi$.", "$30 + 10\\pi$.", "$18 + 6\\pi$.", "$60 + 10\\pi$.", "$36 + 6\\pi$."],
    correct: 3,
    hint: "Os trechos retos somam o perímetro do hexágono dos centros. E os arcos?",
    solution: [
      "Os trechos retos são paralelos aos lados do hexágono e têm o mesmo comprimento: $6 \\cdot 10 = 60$.",
      "Os seis arcos somam uma volta inteira (os ângulos externos do hexágono somam $360^\\circ$): $2\\pi \\cdot 5 = 10\\pi$.",
      "Total: $60 + 10\\pi$.",
    ],
    scene: fn(SIX_CIRCLES, 0, 0, 16),
  },
  {
    ...q(18), theme: "algebra", topic: "Raiz imaginária pura e lugar geométrico", difficulty: 2, tools: [],
    statement: [
      "O lugar geométrico dos pontos $(a, b) \\in \\mathbb{R}^2$ tais que a equação, em $z \\in \\mathbb{C}$, $z^2 + z + 2 - (a + ib) = 0$ possua uma raiz puramente imaginária é",
    ],
    options: ["uma circunferência.", "uma parábola.", "uma hipérbole.", "uma reta.", "duas retas paralelas."],
    correct: 1,
    hint: "Ponha $z = iy$ e separe parte real e imaginária.",
    solution: [
      "$-y^2 + iy + 2 = a + ib \\Rightarrow a = 2 - y^2$ e $b = y$.",
      "Logo $a = 2 - b^2$: uma parábola.",
    ],
  },
  {
    ...q(19), theme: "probabilidade", topic: "Acertar ao menos um de três alvos", difficulty: 2, tools: [],
    statement: [
      "Um atirador dispõe de três alvos para acertar. O primeiro deste encontra-se a $30$ m de distância; o segundo, a $40$ m; o terceiro alvo, a $60$ m. Sabendo que a probabilidade de o atirador acertar o alvo é inversamente proporcional ao quadrado da distância e que a probabilidade de ele acertar o primeiro alvo é de $2/3$, então a probabilidade de acertar ao menos um dos alvos é",
    ],
    options: ["$\\frac{120}{160}$.", "$\\frac{119}{154}$.", "$\\frac{110}{144}$.", "$\\frac{105}{135}$.", "$\\frac{119}{144}$."],
    correct: 4,
    hint: "$p = \\frac{k}{d^2}$ com $\\frac{k}{900} = \\frac23$. Use o complementar.",
    solution: [
      "$k = 600$: $p_2 = \\frac{600}{1600} = \\frac38$ e $p_3 = \\frac{600}{3600} = \\frac16$.",
      "Errar os três: $\\frac13 \\cdot \\frac58 \\cdot \\frac56 = \\frac{25}{144}$. Acertar ao menos um: $\\frac{119}{144}$.",
    ],
  },
  {
    ...q(20), theme: "plana", topic: "Bissetriz prolongada e potência", difficulty: 4, tools: [],
    statement: [
      "Considere o triângulo $ABC$, em que os segmentos $\\overline{AC}$, $\\overline{CB}$ e $\\overline{AB}$ medem, respectivamente, $10$ cm, $15$ cm e $20$ cm. Seja $D$ um ponto do segmento $\\overline{AB}$ de tal modo que $\\overline{CD}$ é bissetriz do ângulo $A\\hat CB$ e seja $E$ um ponto do prolongamento de $\\overline{CD}$, na direção de $D$, tal que $D\\hat BE = D\\hat CB$. A medida, em cm, de $\\overline{CE}$ é",
    ],
    options: ["$\\frac{11\\sqrt6}{3}$.", "$\\frac{13\\sqrt6}{3}$.", "$\\frac{17\\sqrt6}{3}$.", "$\\frac{20\\sqrt6}{3}$.", "$\\frac{25\\sqrt6}{3}$."],
    correct: 4,
    hint: "Compare os triângulos $CBE$ e $CDA$: têm dois ângulos iguais.",
    solution: [
      "Pela bissetriz interna, $AD = 8$ e $DB = 12$; $CD^2 = 10 \\cdot 15 - 8 \\cdot 12 = 54$, $CD = 3\\sqrt6$.",
      "$C\\hat BE = \\hat B + \\frac{\\hat C}{2}$ e $C\\hat DA = \\hat B + \\frac{\\hat C}{2}$ (ângulo externo de $CDB$); com o ângulo comum $\\frac{\\hat C}{2}$ em $C$, $CBE \\sim CDA$.",
      "$\\frac{CE}{CA} = \\frac{CB}{CD} \\Rightarrow CE = \\frac{10 \\cdot 15}{3\\sqrt6} = \\frac{25\\sqrt6}{3}$.",
    ],
  },
  {
    ...d(21), theme: "analitica", topic: "Triângulo entre duas retas perpendiculares e o eixo x", difficulty: 2, tools: ["functions"],
    statement: [
      "Considere as retas de equações $r: y = \\sqrt2 x + a$ e $s: y = bx + c$, em que $a, b, c$ são reais. Sabendo que $r$ e $s$ são perpendiculares entre si, com $r$ passando por $(0, 1)$ e $s$, por $(\\sqrt2, 4)$, determine a área do triângulo formado pelas retas $r$, $s$ e o eixo $x$.",
    ],
    answerTex: "\\dfrac{121\\sqrt2}{12}",
    hint: "$a = 1$ e $b = -\\frac{1}{\\sqrt2}$. Ache o ponto de encontro das retas e onde cada uma corta o eixo $x$.",
    solution: [
      "$r: y = \\sqrt2 x + 1$ e $s: y = -\\frac{x}{\\sqrt2} + 5$ (pois $4 = -1 + c$).",
      "Encontro: $\\sqrt2 x + 1 = -\\frac{x}{\\sqrt2} + 5 \\Rightarrow x = \\frac{4\\sqrt2}{3}$, $y = \\frac{11}{3}$.",
      "Cortes no eixo $x$: $-\\frac{\\sqrt2}{2}$ e $5\\sqrt2$, base $\\frac{11\\sqrt2}{2}$.",
      "Área: $\\frac12 \\cdot \\frac{11\\sqrt2}{2} \\cdot \\frac{11}{3} = \\frac{121\\sqrt2}{12}$.",
    ],
    solutionScene: fn(["y = √(2)x + 1", "y = -x/√(2) + 5"], 3, 2, 45),
  },
  {
    ...d(22), theme: "funcoes", topic: "Inequação exponencial com bases diferentes", difficulty: 2, tools: [],
    statement: ["Determine todos os valores reais de $x$ que satisfazem a inequação $4^{3x-1} > 3^{4x}$."],
    answerTex: "x < \\dfrac{\\ln 4}{\\ln \\frac{64}{81}} = -\\log_{\\frac{81}{64}} 4",
    hint: "Aplique $\\ln$ e cuidado com o sinal de $3\\ln4 - 4\\ln3$.",
    solution: [
      "$(3x - 1)\\ln 4 > 4x \\ln 3 \\Leftrightarrow x(3\\ln4 - 4\\ln3) > \\ln 4 \\Leftrightarrow x \\ln\\frac{64}{81} > \\ln 4$.",
      "Como $\\ln\\frac{64}{81} < 0$, a desigualdade inverte: $x < \\frac{\\ln 4}{\\ln(64/81)} = -\\log_{81/64} 4 \\approx -5{,}88$.",
    ],
  },
  {
    ...d(23), theme: "algebra", topic: "Fatoração em dois trinômios", difficulty: 3, tools: [],
    statement: [
      "Considere o polinômio $p(x) = x^4 - (1 + 2\\sqrt3)x^3 + (3 + 2\\sqrt3)x^2 - (1 + 4\\sqrt3)x + 2$.",
      "a) Determine os números reais $a$ e $b$ tais que $p(x) = (x^2 + ax + 1)(x^2 + bx + 2)$.",
      "b) Determine as raízes de $p(x)$.",
    ],
    answerTex: "\\text{a) } a = -2\\sqrt3,\\ b = -1;\\quad \\text{b) } \\sqrt3 \\pm \\sqrt2,\\ \\tfrac{1 \\pm i\\sqrt7}{2}",
    hint: "Expanda o produto e compare os coeficientes de $x^3$ e de $x$.",
    solution: [
      "a) O produto é $x^4 + (a + b)x^3 + (3 + ab)x^2 + (2a + b)x + 2$.",
      "$a + b = -1 - 2\\sqrt3$ e $2a + b = -1 - 4\\sqrt3$ dão $a = -2\\sqrt3$, $b = -1$ (e $ab = 2\\sqrt3$ confere).",
      "b) $x^2 - 2\\sqrt3 x + 1 = 0 \\Rightarrow x = \\sqrt3 \\pm \\sqrt2$; $x^2 - x + 2 = 0 \\Rightarrow x = \\frac{1 \\pm i\\sqrt7}{2}$.",
    ],
  },
  {
    ...d(24), theme: "combinatoria", topic: "Funções sobrejetoras", difficulty: 2, tools: [],
    statement: ["Sejam $A$ e $B$ dois conjuntos com $3$ e $5$ elementos, respectivamente. Quantas funções sobrejetivas $f : B \\to A$ existem?"],
    answerTex: "150",
    hint: "Total de funções menos as que deixam algum elemento de $A$ de fora (inclusão-exclusão).",
    solution: [
      "$3^5 - \\binom31 2^5 + \\binom32 1^5 = 243 - 96 + 3 = 150$.",
    ],
  },
  {
    ...d(25), theme: "algebra", topic: "PG de inteiros com razão racional", difficulty: 3, tools: [],
    statement: [
      "Sejam $A = \\{1, 2, \\ldots, 29, 30\\}$ o conjunto dos números inteiros de $1$ a $30$ e $(a_1, a_2, a_3)$ uma progressão geométrica crescente com elementos de $A$ e razão $q > 1$.",
      "a) Determine todas as progressões geométricas $(a_1, a_2, a_3)$ de razão $q = \\frac32$.",
      "b) Escreva $q = \\frac mn$, com $m, n \\in \\mathbb{Z}$ e $\\mathrm{mdc}(m, n) = 1$. Determine o maior valor possível para $n$.",
    ],
    answerTex: "\\text{a) } (4, 6, 9),\\ (8, 12, 18),\\ (12, 18, 27);\\quad \\text{b) } n = 4",
    hint: "$a_3 = a_1 \\frac{m^2}{n^2}$ inteiro com $\\mathrm{mdc}(m, n) = 1$ obriga $n^2 \\mid a_1$.",
    solution: [
      "a) $a_1 = 4k$, $a_2 = 6k$, $a_3 = 9k \\le 30$: $k = 1, 2, 3$.",
      "b) $a_1 = kn^2$ e $a_3 = km^2 \\le 30$ com $m > n$: $m \\le 5$, logo $n \\le 4$.",
      "$n = 4$ funciona: $(16, 20, 25)$, razão $\\frac54$.",
    ],
  },
  {
    ...d(26), theme: "funcoes", topic: "Gráfico com módulo e exponencial", difficulty: 2, tools: ["functions"],
    statement: ["Esboce o gráfico da função $f : \\mathbb{R} \\to \\mathbb{R}$ dada por $f(x) = \\left|2^{-|x|} - \\frac12\\right|$."],
    answerTex: "\\text{par, } f(0) = \\tfrac12,\\ \\text{zeros em } x = \\pm1,\\ \\text{assíntota } y = \\tfrac12",
    hint: "Comece por $2^{-x}$ para $x \\ge 0$, espelhe no eixo $y$, desça $\\frac12$ e rebata para cima o que ficou negativo.",
    solution: [
      "$2^{-|x|}$ é par, vale $1$ em $x = 0$ e tende a $0$. Descendo $\\frac12$: vale $\\frac12$ em $0$, zera em $x = \\pm1$ e tende a $-\\frac12$.",
      "O módulo rebate a parte negativa: para $|x| > 1$ o gráfico sobe de $0$ em direção à assíntota $y = \\frac12$.",
    ],
    solutionScene: fn(["y = abs(2^(-abs(x)) - 1/2)", "y = 1/2"], 0, 0.3, 90),
  },
  {
    ...d(27), theme: "algebra", topic: "Sistema linear impossível", difficulty: 3, tools: [],
    statement: [
      "Determine todos os valores reais de $a$ para os quais o seguinte sistema linear é impossível: $\\begin{cases} x + ay + z = 2 \\\\ -x - 2y + 3z = -1 \\\\ 3x + az = 5 \\end{cases}$.",
    ],
    answerTex: "a = -6",
    hint: "Ache onde o determinante zera e teste cada valor: pode dar indeterminado em vez de impossível.",
    solution: [
      "$\\det = a^2 + 7a + 6 = (a + 1)(a + 6)$.",
      "$a = -1$: somando as duas primeiras, $-3y + 4z = 1$, e a terceira dá $x = \\frac{z + 5}{3}$; o sistema tem infinitas soluções.",
      "$a = -6$: escalonando, aparece uma equação $0 = k$ com $k \\ne 0$. Impossível só para $a = -6$.",
    ],
  },
  {
    ...d(28), theme: "espacial", topic: "Cone gerado por triângulo com círculo inscrito", difficulty: 3, tools: [],
    statement: [
      "Um triângulo retângulo com hipotenusa $c = 2(1 + \\sqrt6)$ está circunscrito a um círculo de raio unitário. Determine a área total da superfície do cone obtido ao girar o triângulo em torno do seu maior cateto.",
    ],
    answerTex: "2\\pi(9 + \\sqrt6)",
    hint: "No triângulo retângulo, $r = \\frac{a + b - c}{2}$. Com $a + b$ e $a^2 + b^2$, ache os catetos.",
    solution: [
      "$a + b = c + 2 = 4 + 2\\sqrt6$ e $ab = \\frac{(a + b)^2 - c^2}{2} = 6 + 4\\sqrt6$.",
      "Os catetos são raízes de $t^2 - (4 + 2\\sqrt6)t + 6 + 4\\sqrt6 = 0$: $4 + \\sqrt6$ e $\\sqrt6$.",
      "Girando no maior: raio $\\sqrt6$ e geratriz $c$. Área total $= \\pi R(R + g) = \\pi\\sqrt6(2 + 3\\sqrt6) = 2\\pi(9 + \\sqrt6)$.",
    ],
  },
  {
    ...d(29), theme: "trigonometria", topic: "Equação com cossecante do arco metade", difficulty: 3, tools: [],
    statement: ["Determine o conjunto das soluções reais da equação $3\\,\\mathrm{cossec}^2\\left(\\frac x2\\right) - \\mathrm{tg}^2 x = 1$."],
    answerTex: "x = \\pm\\arccos\\tfrac13 + 2k\\pi \\ \\text{ ou } \\ x = \\pm\\tfrac{2\\pi}{3} + 2k\\pi,\\ k \\in \\mathbb{Z}",
    hint: "Escreva tudo em $c = \\cos x$: $\\mathrm{cossec}^2\\frac x2 = \\frac{2}{1 - c}$ e $\\mathrm{tg}^2 x = \\frac{1 - c^2}{c^2}$.",
    solution: [
      "$\\frac{6}{1 - c} - \\frac{(1 - c)(1 + c)}{c^2} = 1$. Multiplicando por $c^2(1 - c)$ e simplificando: $6c^2 + c - 1 = 0$.",
      "$c = \\frac13$ ou $c = -\\frac12$ (nenhum anula denominador).",
      "$x = \\pm\\arccos\\frac13 + 2k\\pi$ ou $x = \\pm\\frac{2\\pi}{3} + 2k\\pi$.",
    ],
  },
  {
    ...d(30), theme: "espacial", topic: "Triângulo de pontos médios no cubo", difficulty: 2, tools: [],
    statement: [
      "Considere o cubo $ABCDEFGH$ de aresta $2$ tal que: $ABCD$ é o quadrado da base inferior; $EFGH$, o quadrado da base superior e $\\overline{AE}$, $\\overline{BF}$, $\\overline{CG}$ e $\\overline{DH}$ são as arestas verticais. Sejam $L$, $M$ e $N$ os pontos médios das arestas $\\overline{AB}$, $\\overline{CG}$ e $\\overline{GH}$, respectivamente. Determine a área do triângulo $LMN$.",
    ],
    answerTex: "\\sqrt3",
    hint: "Ponha coordenadas: $A$ na origem e aresta $2$. A área é metade do módulo do produto vetorial.",
    solution: [
      "$L = (1, 0, 0)$, $M = (2, 2, 1)$, $N = (1, 2, 2)$.",
      "$\\vec{LM} \\times \\vec{LN} = (1, 2, 1) \\times (0, 2, 2) = (2, -2, 2)$, de módulo $2\\sqrt3$.",
      "Área $= \\sqrt3$.",
    ],
  },
];
