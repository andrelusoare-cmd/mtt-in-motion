/**
 * ITA 2022, 1ª fase: questões de matemática (41 a 55).
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app, sem copiar resoluções de cursinhos; respostas
 * conferidas com o gabarito oficial.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2022-1", exam: "ITA", year: 2022, phase: "1ª fase",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2022/1fase/ita2022_1fase_prova.pdf",
  answers: "oficial",
};

const q = (number: number) => ({ id: `ita-2022-1-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(41), theme: "funcoes", topic: "Soma de logaritmos com bases 120 e 14400", difficulty: 2, tools: [],
    statement: [
      "Se $x = 9\\log_{120} 2 + 3\\log_{120} 3 + 2\\log_{14400} 125$, podemos afirmar que",
    ],
    options: ["$x = 2$.", "$x = 3$.", "$x = 4$.", "$x = 5$.", "$x = 6$."],
    correct: 1,
    hint: "Note que $14400 = 120^2$ e fatore $120$ em primos.",
    solution: [
      "Como $14400 = 120^2$, $2\\log_{14400} 125 = \\log_{120} 125 = 3\\log_{120} 5$.",
      "Então $x = \\log_{120}(2^9 \\cdot 3^3 \\cdot 5^3) = \\log_{120}(2^3 \\cdot 3 \\cdot 5)^3 = \\log_{120} 120^3 = 3$.",
    ],
  },
  {
    ...q(42), theme: "plana", topic: "Ponto na mediatriz da hipotenusa", difficulty: 2, tools: [],
    statement: [
      "Considere um triângulo de vértices $A$, $B$ e $C$, retângulo em $B$. Seja $r$ a reta determinada por $A$ e $C$ e seja $O$ um ponto equidistante de $A$ e $C$ no mesmo lado que $B$ com respeito a $r$. Sabendo que $m(\\overline{AO}) = 85$, $m(\\overline{AB}) = 10$ e $m(\\overline{BC}) = 24$ temos que a distância de $O$ a $r$ é",
    ],
    options: ["$64$.", "$66$.", "$74$.", "$76$.", "$84$."],
    correct: 4,
    hint: "Quem é equidistante de $A$ e $C$ está na mediatriz de $\\overline{AC}$.",
    solution: [
      "Pitágoras: $AC = \\sqrt{10^2 + 24^2} = 26$. O ponto $O$ está na mediatriz de $\\overline{AC}$, que corta $r$ no ponto médio $M$, com $AM = 13$.",
      "A distância de $O$ a $r$ é $OM = \\sqrt{85^2 - 13^2} = \\sqrt{7056} = 84$.",
    ],
  },
  {
    ...q(43), theme: "algebra", topic: "Sistemas lineares equivalentes com parâmetro", difficulty: 3, tools: [],
    statement: [
      "Seja $m \\in \\mathbb{R}$. Considere os sistemas lineares",
      "$S_1: \\begin{cases} 4x - y = 2 \\\\ -16x + m^2 y + z = -10 \\\\ 12x - 3y + z = 8 \\end{cases}$ e $S_2: \\begin{cases} 10x + z = m^2 + m - 1 \\\\ -5y + 5z = 14 \\\\ 5my + (14 - 5m)z = 14m^2 - 56 \\end{cases}$.",
      "Assinale a alternativa correta:",
    ],
    options: [
      "Não existe $m \\in \\mathbb{R}$ tal que $S_1$ é equivalente a $S_2$.",
      "Existe exatamente um $m > 0$ tal que $S_1$ é equivalente a $S_2$.",
      "Existe exatamente um $m < 0$ tal que $S_1$ é equivalente a $S_2$.",
      "Existem exatamente dois valores distintos de $m$ tais que $S_1$ é equivalente a $S_2$.",
      "Existem infinitos valores distintos para $m$ tais que $S_1$ é equivalente a $S_2$.",
    ],
    correct: 2,
    hint: "Em $S_1$, use a 1ª equação na 3ª: o valor de $z$ sai sem depender de $m$.",
    solution: [
      "Em $S_1$: $y = 4x - 2$ e a 3ª equação dá $z = 2$. A 2ª fica $(4m^2 - 16)x = 2m^2 - 12$: para $m = \\pm 2$ não há solução; nos outros casos a solução é única.",
      "Em $S_2$ as duas últimas equações têm determinante $-70 \\ne 0$, então a solução é sempre única. Com $z = 2$: $y = -\\tfrac45$ e, de $y = 4x - 2$, $x = \\tfrac{3}{10}$.",
      "Pedindo essa solução em $S_1$: $\\frac{m^2 - 6}{2(m^2 - 4)} = \\frac{3}{10} \\Rightarrow m^2 = 9$. Na 1ª equação de $S_2$: $5 = m^2 + m - 1 \\Rightarrow m = 2$ ou $m = -3$. Só $m = -3$ serve (e confere na 3ª equação: $70 = 70$).",
    ],
  },
  {
    ...q(44), theme: "algebra", topic: "Soma, diferença, produto e quociente de complexos", difficulty: 2, tools: [],
    statement: [
      "Sejam $z_1, z_2 \\in \\mathbb{C}$ com $z_2 \\ne 0$. Considere as afirmações:",
      "**I.** Se $z_1 + z_2 \\in \\mathbb{R}$ e $z_1 - z_2 \\in \\mathbb{R}$ então $z_1 \\in \\mathbb{R}$ e $z_2 \\in \\mathbb{R}$.",
      "**II.** Se $z_1 \\cdot z_2 \\in \\mathbb{R}$ e $z_1 / z_2 \\in \\mathbb{R}$ então $z_1 \\in \\mathbb{R}$ e $z_2 \\in \\mathbb{R}$.",
      "**III.** Se $z_1 + z_2 \\in \\mathbb{R}$ e $z_1 \\cdot z_2 \\in \\mathbb{R}$ então $z_1 \\in \\mathbb{R}$ e $z_2 \\in \\mathbb{R}$.",
      "É (são) sempre verdadeira(s):",
    ],
    options: ["apenas I.", "I e II.", "apenas I e III.", "apenas II.", "apenas III."],
    correct: 0,
    hint: "Teste $z_1 = z_2 = i$ e o par $z_1 = i$, $z_2 = -i$.",
    solution: [
      "I: $z_1 = \\frac{(z_1 + z_2) + (z_1 - z_2)}{2}$ e $z_2 = \\frac{(z_1 + z_2) - (z_1 - z_2)}{2}$ são reais. Verdadeira.",
      "II: $z_1 = z_2 = i$ dá produto $-1$ e quociente $1$, ambos reais. Falsa. III: $z_1 = i$, $z_2 = -i$ dá soma $0$ e produto $1$. Falsa.",
    ],
  },
  {
    ...q(45), theme: "algebra", topic: "Raízes de polinômio como vértices no plano complexo", difficulty: 2, tools: [],
    statement: [
      "Considere o polinômio $p(z) = z^4 - 6z^3 + 14z^2 - 6z + 13$ e note que $p(i) = 0$. Considere no plano complexo o quadrilátero cujos vértices são as raízes de $p(z)$. Podemos afirmar a área desse quadrilátero é",
    ],
    options: ["$4$.", "$6$.", "$8$.", "$9$.", "$10$."],
    correct: 3,
    hint: "Coeficientes reais: se $i$ é raiz, $-i$ também. Divida $p(z)$ por $z^2 + 1$.",
    solution: [
      "$p(z) = (z^2 + 1)(z^2 - 6z + 13)$, com raízes $\\pm i$ e $3 \\pm 2i$.",
      "Os pontos $(0, \\pm 1)$ e $(3, \\pm 2)$ formam um trapézio de bases verticais $2$ e $4$ e altura $3$: área $\\frac{(2 + 4) \\cdot 3}{2} = 9$.",
    ],
  },
  {
    ...q(46), theme: "algebra", topic: "Afirmações sobre produto e determinante de matrizes", difficulty: 3, tools: [],
    statement: [
      "Seja $n \\ge 2$ e $A, B \\in M_n(\\mathbb{R})$. Considere as seguintes afirmações:",
      "**I.** Se $AB \\ne BA$ então ou $A$ ou $B$ não é inversível.",
      "**II.** Se $AB = 0$ então $BA = 0$.",
      "**III.** Se $A^T = -A^2$ e $A$ é inversível então $\\det(A) = -1$.",
      "É (são) verdadeira(s):",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas I e III.", "Nenhuma das afirmações."],
    correct: 4,
    hint: "Na III, aplique o determinante dos dois lados e lembre que $\\det(-M) = (-1)^n \\det M$.",
    solution: [
      "I: duas rotações e uma reflexão do plano são inversíveis e não comutam. Falsa. II: com $A = \\begin{pmatrix} 1 & 0 \\\\ 0 & 0 \\end{pmatrix}$ e $B = \\begin{pmatrix} 0 & 0 \\\\ 1 & 0 \\end{pmatrix}$, $AB = 0$ mas $BA \\ne 0$. Falsa.",
      "III: $\\det A = \\det(-A^2) = (-1)^n (\\det A)^2$, logo $\\det A = (-1)^n$, que vale $1$ para $n$ par. Exemplo com $n = 2$: a rotação de $-60°$ satisfaz $A^T = -A^2$ e tem determinante $1$. Falsa.",
    ],
  },
  {
    ...q(47), theme: "trigonometria", topic: "Tangentes em progressão aritmética", difficulty: 3, tools: ["functions"],
    statement: [
      "Sejam $x, r \\in \\mathbb{R}$ e suponha que $-\\pi/2 < x - r \\le x + r < \\pi/2$.",
      "Sobre $\\tan(x - r)$, $\\tan(x)$ e $\\tan(x + r)$, nesta ordem, podemos afirmar que:",
    ],
    options: [
      "Nunca determina uma progressão aritmética.",
      "Pode determinar uma progressão aritmética apenas se $r = 0$.",
      "Pode determinar uma progressão aritmética apenas se $r = 0$ ou se $r = \\sqrt3/3$.",
      "Pode determinar uma progressão aritmética para infinitos valores distintos de $r$.",
      "Determina uma progressão aritmética para todo $x$ e $r$ como no enunciado.",
    ],
    correct: 3,
    hint: "Experimente $x = 0$: a tangente é ímpar.",
    solution: [
      "Com $x = 0$: $\\tan(-r)$, $0$, $\\tan r$ é PA de razão $\\tan r$ para todo $r \\in [0, \\pi/2)$. Então há infinitos valores de $r$.",
      "Não vale sempre: $\\tan(x - r) + \\tan(x + r) = \\frac{\\sin 2x}{\\cos(x - r)\\cos(x + r)}$, que só é $2\\tan x$ (com $x \\ne 0$) quando $\\cos^2 x = \\cos^2 x - \\sin^2 r$, isto é, $r = 0$.",
    ],
    solutionScene: fn(["y = tan(x)"], 0, 0, 60),
  },
  {
    ...q(48), theme: "analitica", topic: "Centro de uma hipérbole com parâmetro", difficulty: 3, tools: [],
    statement: [
      "Seja $b \\in \\mathbb{R}$ tal que a equação $x^2 - 6bx - (1 - b^2)(y^2 - 2by) + b^4 + 8b^2 - 1 = 0$ determina uma hipérbole. Com respeito ao centro $C$ desta hipérbole podemos afirmar:",
    ],
    options: [
      "$C \\in \\{(x, y) \\in \\mathbb{R}^2 \\,/\\, x^2/9 + y^2/12 < 1\\}$.",
      "$C \\in \\{(x, y) \\in \\mathbb{R}^2 \\,/\\, x^2/4 + y^2/2 > 1\\}$.",
      "$C \\in \\{(x, y) \\in \\mathbb{R}^2 \\,/\\, x^2/9 - y^2/2 < 1\\}$.",
      "$C \\in \\{(x, y) \\in \\mathbb{R}^2 \\,/\\, 3x^2 - 2y^2 > 1\\}$.",
      "Nenhuma das alternativas anteriores.",
    ],
    correct: 2,
    hint: "Complete quadrados em $x$ e em $y$; o termo independente simplifica bastante.",
    solution: [
      "Completando quadrados: $(x - 3b)^2 - (1 - b^2)(y - b)^2 = 1$. É hipérbole quando $1 - b^2 > 0$, ou seja, $|b| < 1$, com centro $C = (3b, b)$.",
      "Em C: $\\frac{9b^2}{9} - \\frac{b^2}{2} = \\frac{b^2}{2} < 1$ sempre. As outras dependem de $b$ (por exemplo, A falha com $b^2$ perto de $1$ e B, D falham com $b = 0$).",
    ],
  },
  {
    ...q(49), theme: "espacial", topic: "Pirâmide hexagonal dentro do cubo", difficulty: 4, tools: [],
    statement: [
      "Seja $P$ uma pirâmide regular cujo vértice $V$ é um dos vértices de um cubo de lado $l$ e cuja base é o hexágono formado pelos pontos médios das seis arestas do cubo que não contém $V$ nem o vértice oposto a $V$. O raio da esfera que circunscreve $P$ é",
    ],
    options: ["$l\\sqrt2/12$.", "$l\\sqrt3/12$.", "$5l\\sqrt2/12$.", "$5l\\sqrt3/12$.", "$l\\sqrt3/6$."],
    correct: 3,
    hint: "O hexágono está no plano que corta a diagonal do cubo ao meio. Ache a altura e o raio do hexágono.",
    solution: [
      "Com $V$ na origem, o hexágono está no plano $x + y + z = \\tfrac{3l}{2}$, com centro no centro do cubo. A altura é $h = \\frac{3l/2}{\\sqrt3} = \\frac{l\\sqrt3}{2}$ e o raio do hexágono é a distância de $(l, \\tfrac{l}{2}, 0)$ ao centro: $a = \\frac{l}{\\sqrt2}$.",
      "O centro da esfera está no eixo, a uma distância $R$ de $V$: $(h - R)^2 + a^2 = R^2 \\Rightarrow R = \\frac{h^2 + a^2}{2h} = \\frac{5l^2/4}{l\\sqrt3} = \\frac{5l\\sqrt3}{12}$.",
    ],
  },
  {
    ...q(50), theme: "espacial", topic: "Retas, planos e pontos equidistantes", difficulty: 2, tools: [],
    statement: [
      "Considere as seguintes afirmações:",
      "**I.** Se $\\alpha$ e $\\beta$ são planos paralelos distintos e $r$ é uma reta tal que $r \\cap \\alpha \\ne \\emptyset$ então $r \\cap \\beta \\ne \\emptyset$.",
      "**II.** Se $r$ é uma reta e $P$ e $Q$ são pontos distintos, então existem infinitos planos equidistantes de $P$ e $Q$ que contêm $r$.",
      "**III.** Dado quatro pontos no espaço, existe um único ponto equidistante a eles.",
      "É (são) verdadeira(s):",
    ],
    options: ["Nenhuma das afirmações.", "apenas I.", "apenas II.", "apenas III.", "I, II e III."],
    correct: 0,
    hint: "Procure um contraexemplo para cada uma: uma reta dentro de $\\alpha$, uma reta reversa a $PQ$, quatro pontos num mesmo plano.",
    solution: [
      "I: uma reta contida em $\\alpha$ não toca $\\beta$. Falsa. II: dos planos que contêm $r$, em geral só um ou dois são equidistantes de $P$ e $Q$ (o paralelo a $PQ$ e o que passa pelo ponto médio). Falsa.",
      "III: quatro pontos coplanares que não estão numa circunferência não têm ponto equidistante. Falsa.",
    ],
  },
  {
    ...q(51), theme: "probabilidade", topic: "Mudança no número de algarismos binários", difficulty: 2, tools: [],
    statement: [
      "Dizemos que a representação binária de um número $N \\in \\mathbb{N}$ da forma $N = g \\cdot 2^0 + f \\cdot 2^1 + e \\cdot 2^2 + d \\cdot 2^3 + c \\cdot 2^4 + b \\cdot 2^5 + a \\cdot 2^6$ é $(abcdefg)_2$, onde $a, b, c, d, e, f, g \\in \\{0, 1\\}$ e omitem-se os algarismos $0$ até o primeiro algarismo $1$ da esquerda para a direita. Seja $k$ um número inteiro tal que $1 \\le k \\le 100$. Qual a probabilidade de $k$ e $k + 1$ terem representações binárias com um número distinto de algarismos?",
    ],
    options: ["$2\\%$.", "$4\\%$.", "$6\\%$.", "$8\\%$.", "$10\\%$."],
    correct: 2,
    hint: "O número de algarismos só aumenta quando $k + 1$ é uma potência de $2$.",
    solution: [
      "$k + 1 \\in \\{2, 4, 8, 16, 32, 64\\}$, ou seja, $k \\in \\{1, 3, 7, 15, 31, 63\\}$: 6 casos.",
      "Probabilidade: $\\frac{6}{100} = 6\\%$.",
    ],
  },
  {
    ...q(52), theme: "probabilidade", topic: "Retas pelos vértices do cubo", difficulty: 3, tools: [],
    statement: [
      "Seja $A$ o conjunto de todas as retas que passam por dois vértices distintos de um cubo $C$. Escolhendo aleatoriamente duas retas distintas de $A$, a probabilidade dessas retas se interceptarem em um vértice de $C$ é:",
    ],
    options: ["$4/9$.", "$1/2$.", "$2/3$.", "$1/14$.", "$3/7$."],
    correct: 0,
    hint: "Não há três vértices do cubo alinhados. Conte os pares de retas que saem de um mesmo vértice.",
    solution: [
      "São $\\binom82 = 28$ retas e $\\binom{28}{2} = 378$ pares. Por cada vértice passam 7 retas, que formam $\\binom72 = 21$ pares; com 8 vértices, $168$ pares (duas retas distintas têm no máximo um ponto comum, então não há contagem dupla).",
      "Probabilidade: $\\frac{168}{378} = \\frac49$.",
    ],
  },
  {
    ...q(53), theme: "trigonometria", topic: "Desigualdade de cossenos nos ângulos do triângulo", difficulty: 3, tools: [],
    statement: [
      "Sejam $\\alpha$, $\\beta$ e $\\theta$ ângulos internos de um triângulo. Se $\\cos(\\beta + \\theta) \\le \\cos(\\alpha + 2\\beta)$, podemos afirmar que:",
    ],
    options: [
      "O triângulo não é isósceles.",
      "O triângulo não é retângulo.",
      "O triângulo não é actuângulo.",
      "O triângulo não é obtusângulo.",
      "Não se pode garantir nenhum dos itens anteriores.",
    ],
    correct: 2,
    hint: "Use $\\alpha + \\beta + \\theta = \\pi$ para reescrever os dois lados com cossenos de ângulos entre $0$ e $\\pi$.",
    solution: [
      "$\\cos(\\beta + \\theta) = -\\cos\\alpha$ e $\\cos(\\alpha + 2\\beta) = \\cos(\\pi - \\theta + \\beta) = -\\cos(\\beta - \\theta)$. A desigualdade vira $\\cos\\alpha \\ge \\cos|\\beta - \\theta|$, ou seja, $\\alpha \\le |\\beta - \\theta|$.",
      "Supondo $\\beta \\ge \\theta$: $\\alpha + \\theta \\le \\beta$, logo $\\pi - \\beta \\le \\beta$ e $\\beta \\ge \\pi/2$. O triângulo não é acutângulo. (O retângulo isósceles com $\\beta = \\pi/2$ satisfaz, então A e B não valem; um obtusângulo também satisfaz.)",
    ],
  },
  {
    ...q(54), theme: "trigonometria", topic: "Equação trigonométrica que vira cúbica", difficulty: 3, tools: ["functions"],
    statement: [
      "O número de soluções reais e distintas da equação $\\cos^2(2x) = 3 - \\cos^6(x) - 5\\cos^2(x)$ no intervalo $[0, 2\\pi[$ é",
    ],
    options: ["$2$.", "$3$.", "$4$.", "$5$.", "$6$."],
    correct: 2,
    hint: "Troque $c = \\cos^2 x$ e use $\\cos 2x = 2c - 1$.",
    solution: [
      "Com $c = \\cos^2 x \\in [0, 1]$: $(2c - 1)^2 = 3 - c^3 - 5c \\Rightarrow c^3 + 4c^2 + c - 2 = 0 \\Rightarrow (c + 1)(c^2 + 3c - 2) = 0$.",
      "A única raiz em $[0, 1]$ é $c = \\frac{-3 + \\sqrt{17}}{2} \\approx 0{,}56$. Então $\\cos x = \\pm\\sqrt{c}$, com $\\sqrt c$ entre $0$ e $1$: duas soluções para cada sinal, 4 no total.",
    ],
    solutionScene: fn(["y = cos(2x)^2", "y = 3 - cos(x)^6 - 5cos(x)^2"], 3.14, 0.5, 55),
  },
  {
    ...q(55), theme: "trigonometria", topic: "Triângulo inscrito: lei dos senos", difficulty: 3, tools: [],
    statement: [
      "Seja $T$ um triângulo de vértices $A$, $B$ e $C$ com $m(\\overline{AB}) = 2\\sqrt5$ e $m(\\overline{BC}) = 6$. Sabendo que $A\\hat{B}C$ é agudo e $T$ é inscritível em uma circunferência de raio $R = 5$, podemos afirmar que:",
    ],
    options: [
      "$m(\\overline{AC}) = \\sqrt5/5$.",
      "$m(\\overline{AC}) = 2\\sqrt5/5$.",
      "$m(\\overline{AC}) = 4\\sqrt5/5$.",
      "$m(\\overline{AC}) = 8\\sqrt5/5$.",
      "$m(\\overline{AC}) = 14\\sqrt5/5$.",
    ],
    correct: 2,
    hint: "Lei dos senos: cada lado é $2R$ vezes o seno do ângulo oposto. Há duas escolhas para $\\cos \\hat A$; só uma deixa $\\hat B$ agudo.",
    solution: [
      "$\\sin \\hat C = \\frac{2\\sqrt5}{10} = \\frac{\\sqrt5}{5}$ (com $\\hat C$ agudo, pois $AB < BC$: $\\cos \\hat C = \\frac{2\\sqrt5}{5}$) e $\\sin \\hat A = \\frac{6}{10} = \\frac35$, com $\\cos \\hat A = \\pm\\frac45$.",
      "$\\cos \\hat B = -\\cos(\\hat A + \\hat C) = \\sin\\hat A \\sin\\hat C - \\cos\\hat A\\cos\\hat C$. Com $\\cos\\hat A = \\frac45$ dá $-\\frac{\\sqrt5}{5} < 0$; com $\\cos \\hat A = -\\frac45$ dá $\\frac{11\\sqrt5}{25} > 0$. Então $\\sin \\hat B = \\frac{2\\sqrt5}{25}$ e $AC = 10\\sin\\hat B = \\frac{4\\sqrt5}{5}$.",
    ],
  },
];
