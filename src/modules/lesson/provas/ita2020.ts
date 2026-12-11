/**
 * ITA 2020, 1ª fase: questões de matemática (41 a 55).
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url, que traz a
 * prova junto com a resolução do Objetivo: daqui só saíram os enunciados).
 * Dicas e resoluções feitas para o app; respostas conferidas com as do arquivo
 * de origem (o gabarito oficial desse ano não estava disponível).
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2020-1", exam: "ITA", year: 2020, phase: "1ª fase",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2020/1fase/ita2020_1fase.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2020-1-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(41), theme: "funcoes", topic: "Produto de logaritmos em cadeia", difficulty: 2, tools: [],
    statement: [
      "Sejam $x_1, x_2, x_3, x_4, x_5$ e $x_6$ números reais tais que $2^{x_1} = 4$; $3^{x_2} = 5$; $4^{x_3} = 6$; $5^{x_4} = 7$; $6^{x_5} = 8$ e $7^{x_6} = 9$. Então, o produto $x_1x_2x_3x_4x_5x_6$ é igual a",
    ],
    options: ["$6$.", "$8$.", "$10$.", "$12$.", "$14$."],
    correct: 0,
    hint: "Escreva cada $x_k$ como logaritmo e use $\\log_a b \\cdot \\log_b c = \\log_a c$.",
    solution: [
      "$x_1 = 2$, $x_2 = \\log_3 5$, $x_3 = \\log_4 6$, $x_4 = \\log_5 7$, $x_5 = \\log_6 8$, $x_6 = \\log_7 9$.",
      "$\\log_3 5 \\cdot \\log_5 7 \\cdot \\log_7 9 = \\log_3 9 = 2$ e $\\log_4 6 \\cdot \\log_6 8 = \\log_4 8 = \\frac32$. Produto: $2 \\cdot 2 \\cdot \\frac32 = 6$.",
    ],
  },
  {
    ...q(42), theme: "algebra", topic: "Terno pitagórico em progressão geométrica", difficulty: 2, tools: [],
    statement: [
      "Sejam $a$, $b$ e $c$ números reais, $a \\ne 0$, tais que $a^2 + b^2 = c^2$. Se $a$, $b$ e $c$ formam, nessa ordem, uma progressão geométrica de razão $k$, então o produto $P$ e a soma $S$ de todos os possíveis valores para $k$ são iguais a",
    ],
    options: [
      "$P = 1$ e $S = 0$.",
      "$P = -1$ e $S = 1$.",
      "$P = -1$ e $S = -1$.",
      "$P = \\frac{-(1 + \\sqrt5)}{2}$ e $S = 0$.",
      "$P = \\frac{(1 + \\sqrt5)^2}{4}$ e $S = 0$.",
    ],
    correct: 3,
    hint: "Troque $b = ak$ e $c = ak^2$ e divida por $a^2$.",
    solution: [
      "$a^2 + a^2k^2 = a^2k^4 \\Rightarrow k^4 - k^2 - 1 = 0 \\Rightarrow k^2 = \\frac{1 + \\sqrt5}{2}$ (a outra raiz é negativa).",
      "$k = \\pm\\sqrt{\\frac{1 + \\sqrt5}{2}}$: soma $S = 0$ e produto $P = -\\frac{1 + \\sqrt5}{2}$.",
    ],
  },
  {
    ...q(43), theme: "algebra", topic: "Soma infinita de PG complexa", difficulty: 3, tools: [],
    statement: [
      "A parte real da soma infinita da progressão geométrica cujo termo geral $a_n$ é dado por $a_n = \\dfrac{\\cos n + i \\cdot \\mathrm{sen}\\,n}{2^n}$, $n = 1, 2, 3, \\dots$ é igual a",
    ],
    options: [
      "$\\frac{-1 + 2\\cos 1}{5 - 4\\cos 1}$.",
      "$\\frac{-2 + 4\\cos 1}{5 - 4\\cos 1}$.",
      "$\\frac{4 - 2\\cos 1}{5 - 4\\cos 1}$.",
      "$\\frac{1 + 2\\cos 1}{5 - 4\\cos 1}$.",
      "$\\frac{2 + 4\\cos 1}{5 - 4\\cos 1}$.",
    ],
    correct: 0,
    hint: "A razão é $w = \\frac{\\cos 1 + i\\,\\mathrm{sen}\\,1}{2}$, com $|w| = \\frac12$. Soma: $\\frac{w}{1 - w}$.",
    solution: [
      "$\\frac{w}{1 - w} = \\frac{w(1 - \\bar w)}{|1 - w|^2} = \\frac{w - |w|^2}{|1 - w|^2}$, com $|1 - w|^2 = \\frac54 - \\cos 1$.",
      "Parte real: $\\frac{\\frac{\\cos 1}{2} - \\frac14}{\\frac54 - \\cos 1} = \\frac{2\\cos 1 - 1}{5 - 4\\cos 1}$.",
    ],
  },
  {
    ...q(44), theme: "analitica", topic: "Quadrilátero com cortes de cônicas nos eixos", difficulty: 2, tools: ["functions"],
    statement: [
      "Duas curvas planas $c_1$ e $c_2$ são definidas pelas equações $c_1: 16x^2 + 9y^2 - 224x - 72y + 640 = 0$, $c_2: x^2 + y^2 + 4x - 10y + 13 = 0$.",
      "Sejam $P$ e $Q$ os pontos de interseção de $c_1$ com o eixo $x$ e $R$ e $S$ os pontos de interseção de $c_2$ com o eixo $y$. A área do quadrilátero convexo de vértices $P$, $Q$, $R$ e $S$ é igual a",
    ],
    options: ["$15 + 7\\sqrt3$.", "$15 - 7\\sqrt3$.", "$15 + 14\\sqrt3$.", "$15 - 14\\sqrt3$.", "$25 + 10\\sqrt3$."],
    correct: 2,
    hint: "Faça $y = 0$ em $c_1$ e $x = 0$ em $c_2$.",
    solution: [
      "$y = 0$: $x^2 - 14x + 40 = 0$, então $P = (4, 0)$ e $Q = (10, 0)$. $x = 0$: $y^2 - 10y + 13 = 0$, então $R = (0, 5 - 2\\sqrt3)$ e $S = (0, 5 + 2\\sqrt3)$.",
      "Pela fórmula do laço com $R, P, Q, S$: área $= \\frac12\\left|-4(5 - 2\\sqrt3) + 10(5 + 2\\sqrt3)\\right| = 15 + 14\\sqrt3$.",
    ],
    solutionScene: fn(["y = 4 + (4/3)√(18 - (x - 7)²)", "y = 4 - (4/3)√(18 - (x - 7)²)", "y = 5 + √(16 - (x + 2)²)", "y = 5 - √(16 - (x + 2)²)"], 3, 4, 35),
  },
  {
    ...q(45), theme: "algebra", topic: "Pacotes de velas e soma de PA", difficulty: 2, tools: [],
    statement: [
      "A cada aniversário, seu bolo tem uma quantidade de velas igual à sua idade. As velas são vendidas em pacotes com 12 unidades e todo ano é comprado apenas um novo pacote. As velas remanescentes são guardadas para os anos seguintes, desde o seu primeiro aniversário. Qual a sua idade, em anos, no primeiro ano em que as velas serão insuficientes?",
    ],
    options: ["$12$.", "$23$.", "$24$.", "$36$.", "$38$."],
    correct: 2,
    hint: "Até a idade $n$ foram compradas $12n$ velas e usadas $1 + 2 + \\dots + n$.",
    solution: [
      "Falta vela quando $\\frac{n(n + 1)}{2} > 12n$, ou seja, $n + 1 > 24$.",
      "O primeiro ano é $n = 24$: seriam necessárias $300$ velas e só há $288$.",
    ],
  },
  {
    ...q(46), theme: "plana", topic: "Secante com segmento externo igual ao raio", difficulty: 2, tools: [],
    statement: [
      "Seja $A$ um ponto externo a uma circunferência $\\lambda$ de centro $O$ e raio $r$. Considere uma reta passando por $A$ e secante a $\\lambda$ nos pontos $C$ e $D$ tal que o segmento $\\overline{AC}$ é externo a $\\lambda$ e tem comprimento igual a $r$. Seja $B$ o ponto de $\\lambda$ tal que $O$ pertence ao segmento $\\overline{AB}$. Se o ângulo $B\\hat{A}D$ mede $10°$, então a medida do ângulo $B\\hat{O}D$ é igual a",
    ],
    options: ["$25°$.", "$30°$.", "$35°$.", "$40°$.", "$45°$."],
    correct: 1,
    hint: "$AC = OC = OD = r$: procure os triângulos isósceles.",
    solution: [
      "No triângulo $ACO$, $AC = OC$, então $A\\hat{O}C = 10°$ e o ângulo externo $O\\hat{C}D = 20°$. No triângulo $OCD$, $O\\hat{D}C = 20°$.",
      "$B\\hat{O}D$ é externo ao triângulo $AOD$: $B\\hat{O}D = 10° + 20° = 30°$.",
    ],
  },
  {
    ...q(47), theme: "trigonometria", topic: "Equação com produto de seno e cosseno", difficulty: 3, tools: [],
    statement: [
      "Seja $a$ um número real satisfazendo $0 < a < \\frac{\\pi}{2}$. Então, a soma de todos os valores de $x \\in [0, 2\\pi]$ que satisfazem a equação $\\cos x\\,\\mathrm{sen}(a + x) = \\mathrm{sen}\\,a$ é igual a",
    ],
    options: ["$5\\pi + 2a$.", "$5\\pi + a$.", "$5\\pi$.", "$5\\pi - a$.", "$5\\pi - 2a$."],
    correct: 4,
    hint: "Transforme o produto em soma: $\\cos x\\,\\mathrm{sen}(a + x) = \\frac{\\mathrm{sen}(a + 2x) + \\mathrm{sen}\\,a}{2}$.",
    solution: [
      "A equação vira $\\mathrm{sen}(a + 2x) = \\mathrm{sen}\\,a$: $x = k\\pi$ ou $x = \\frac{\\pi}{2} - a + k\\pi$.",
      "Em $[0, 2\\pi]$: $0, \\pi, 2\\pi, \\frac{\\pi}{2} - a, \\frac{3\\pi}{2} - a$. Soma: $5\\pi - 2a$.",
    ],
  },
  {
    ...q(48), theme: "algebra", topic: "Raízes de cúbica presas a uma relação", difficulty: 4, tools: [],
    statement: [
      "Considere o polinômio $p(x) = x^3 - mx^2 + x + 5 + n$, sendo $m, n$ números reais fixados. Sabe-se que toda raiz $z = a + bi$, com $a, b \\in \\mathbb{R}$, da equação $p(z) = 0$ satisfaz a igualdade $a = mb^2 + nb - 1$. Então, a soma dos quadrados das raízes de $p(z) = 0$ é igual a",
    ],
    options: ["$6$.", "$7$.", "$8$.", "$9$.", "$10$."],
    correct: 1,
    hint: "Uma cúbica real tem raiz real ($b = 0$), e ela só pode ser $-1$.",
    solution: [
      "$p(-1) = 0 \\Rightarrow n = m - 3$. As três raízes não podem ser todas $-1$ (o coeficiente de $x$ seria 3), então há um par $a \\pm bi$ com $b \\ne 0$; a relação para os dois dá $nb = 0$, logo $n = 0$ e $m = 3$.",
      "$p(x) = x^3 - 3x^2 + x + 5 = (x + 1)(x^2 - 4x + 5)$, raízes $-1$ e $2 \\pm i$. Soma dos quadrados: $1 + 2 \\cdot (4 - 1) = 7$.",
    ],
  },
  {
    ...q(49), theme: "combinatoria", topic: "Zeros finais de 100!", difficulty: 1, tools: [],
    statement: [
      "A expansão decimal do número $100! = 100 \\cdot 99 \\cdots 2 \\cdot 1$ possui muitos algarismos iguais a zero. Contando da direita para a esquerda, a partir do dígito das unidades, o número de zeros, que esse número possui antes de um dígito não nulo aparecer, é igual a",
    ],
    options: ["$20$.", "$21$.", "$22$.", "$23$.", "$24$."],
    correct: 4,
    hint: "Cada zero final vem de um par $2 \\cdot 5$; conte os fatores 5.",
    solution: [
      "Múltiplos de 5 até 100: $20$; de 25: $4$ (cada um dá um 5 a mais).",
      "São $24$ fatores 5 (e sobram fatores 2), logo $24$ zeros.",
    ],
  },
  {
    ...q(50), theme: "algebra", topic: "Quártica divisível por x² − 4", difficulty: 3, tools: [],
    statement: [
      "Seja $p(x) = ax^4 + bx^3 + cx^2 + dx + e$ um polinômio com coeficientes reais. Sabendo que:",
      "**I.** $p(x)$ é divisível por $x^2 - 4$;",
      "**II.** a soma das raízes de $p(x)$ é igual a $1$;",
      "**III.** o produto das raízes de $p(x)$ é igual a $3$;",
      "**IV.** $p(-1) = -\\frac{15}{4}$;",
      "então, $p(1)$ é igual a",
    ],
    options: ["$-\\frac{17}{2}$.", "$-\\frac{19}{4}$.", "$-\\frac32$.", "$\\frac94$.", "$\\frac92$."],
    correct: 3,
    hint: "As raízes são $2$, $-2$, $r$ e $s$. Ache $r + s$ e $rs$ pelas condições II e III.",
    solution: [
      "$r + s = 1$ e $2 \\cdot (-2) \\cdot rs = 3 \\Rightarrow rs = -\\frac34$. Então $p(x) = a(x^2 - 4)\\left(x^2 - x - \\frac34\\right)$.",
      "$p(-1) = a \\cdot (-3) \\cdot \\frac54 = -\\frac{15}{4} \\Rightarrow a = 1$. $p(1) = (-3) \\cdot \\left(-\\frac34\\right) = \\frac94$.",
    ],
  },
  {
    ...q(51), theme: "analitica", topic: "Triângulo isósceles com raio inscrito dado", difficulty: 3, tools: [],
    statement: [
      "Os pontos $B = (1, 1 + 6\\sqrt2)$ e $C = (1 + 6\\sqrt2, 1)$ são vértices do triângulo isósceles $ABC$ de base $\\overline{BC}$, contido no primeiro quadrante. Se o raio da circunferência inscrita no triângulo mede $3$, então as coordenadas do vértice $A$ são",
    ],
    options: [
      "$(7\\sqrt2, 7\\sqrt2)$.",
      "$(\\sqrt2, \\sqrt2)$.",
      "$(1 + 7\\sqrt2, 1 + 7\\sqrt2)$.",
      "$(1 + \\sqrt2, 1 + \\sqrt2)$.",
      "$(1 + 6\\sqrt2, 1 + 6\\sqrt2)$.",
    ],
    correct: 2,
    hint: "$A$ está na mediatriz de $\\overline{BC}$, a reta $y = x$. Use $r = \\frac{\\text{área}}{\\text{semiperímetro}}$.",
    solution: [
      "$BC = 12$. Com altura $h$ e lados iguais $L = \\sqrt{36 + h^2}$: $3 = \\frac{6h}{6 + L} \\Rightarrow L = 2h - 6 \\Rightarrow 3h^2 = 24h \\Rightarrow h = 8$.",
      "A partir do ponto médio $(1 + 3\\sqrt2, 1 + 3\\sqrt2)$, andar $8$ na reta $y = x$ soma $4\\sqrt2$ a cada coordenada (subtrair sairia do 1º quadrante): $A = (1 + 7\\sqrt2, 1 + 7\\sqrt2)$.",
    ],
  },
  {
    ...q(52), theme: "algebra", topic: "Racionalidade de a, a + a² e a + a³", difficulty: 3, tools: [],
    statement: [
      "Dado $a \\in \\mathbb{R}$, defina $p = a + a^2$ e $q = a + a^3$ e considere as seguintes afirmações:",
      "**I.** se $p$ ou $q$ é irracional, então $a$ é irracional.",
      "**II.** se $p$ e $q$ são racionais, então $a$ é racional.",
      "**III.** se $q$ é irracional, então $p$ é irracional.",
      "É(são) VERDADEIRA(S)",
    ],
    options: ["apenas I.", "apenas II.", "apenas I e II.", "apenas I e III.", "todas."],
    correct: 2,
    hint: "Na II, use $a^2 = p - a$ para escrever $a^3$ e isole $a$.",
    solution: [
      "I: se $a$ fosse racional, $p$ e $q$ seriam racionais. Verdadeira. II: $a^3 = a(p - a) = pa - p + a$, então $q = 2a + pa - p$ e $a = \\frac{p + q}{p + 2}$ ($p = -2$ é impossível, pois $a^2 + a + 2 = 0$ não tem raiz real). Verdadeira.",
      "III: com $a = \\frac{-1 + \\sqrt5}{2}$, $p = 1$ é racional e $q = 3a - 1$ é irracional. Falsa.",
    ],
  },
  {
    ...q(53), theme: "espacial", topic: "Euler e soma dos ângulos das faces", difficulty: 3, tools: [],
    statement: [
      "Considere as seguintes afirmações:",
      "**I.** Todo poliedro formado por 16 faces quadrangulares possui exatamente 18 vértices e 32 arestas.",
      "**II.** Em todo poliedro convexo que possui 10 faces e 16 arestas, a soma dos ângulos de todas as faces é igual a $2160°$.",
      "**III.** Existe um poliedro com 15 faces, 22 arestas e 9 vértices.",
      "É(são) VERDADEIRA(S)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas I e II.", "apenas II e III."],
    correct: 1,
    hint: "A relação de Euler vale para os convexos, não para todo poliedro. Na III, compare $2A$ com $3F$.",
    solution: [
      "I: as 32 arestas sempre valem ($16 \\cdot 4 / 2$), mas os 18 vértices dependem de Euler. Um 'toro' de quadriláteros (uma moldura com 4 × 4 faces) tem 16 faces, 32 arestas e 16 vértices. Falsa.",
      "II: $V = 2 + 16 - 10 = 8$ e a soma é $360°(V - 2) = 2160°$. Verdadeira. III: $2A = 44 < 3F = 45$, impossível. Falsa.",
    ],
  },
  {
    ...q(54), theme: "espacial", topic: "Planos secantes, projeções e retas reversas", difficulty: 3, tools: [],
    statement: [
      "Considere as seguintes afirmações:",
      "**I.** Sejam $\\pi_1$, $\\pi_2$ e $\\pi_3$ três planos distintos, e secantes dois a dois segundo as retas distintas $r$, $s$ e $t$. Se $r \\cap s \\ne \\emptyset$ então $r \\cap s \\cap t \\ne \\emptyset$.",
      "**II.** As projeções ortogonais de duas retas paralelas $r$ e $s$ sobre um plano $\\pi$ são duas retas paralelas.",
      "**III.** Para quaisquer retas $r$, $s$ e $t$ reversas duas a duas, existe uma reta $u$ paralela à $r$ e concorrente com $s$ e com $t$.",
      "É(são) VERDADEIRA(S)",
    ],
    options: ["apenas I.", "apenas II.", "apenas I e II.", "apenas I e III.", "nenhuma."],
    correct: 0,
    hint: "Na I, um ponto comum a $r$ e $s$ está nos três planos. Na III, pense em três retas em planos horizontais diferentes.",
    solution: [
      "I: com $r = \\pi_1 \\cap \\pi_2$ e $s = \\pi_2 \\cap \\pi_3$, um ponto de $r \\cap s$ está nos três planos, logo em $t = \\pi_1 \\cap \\pi_3$. Verdadeira.",
      "II: retas perpendiculares a $\\pi$ projetam em pontos (e duas paralelas podem projetar na mesma reta). Falsa. III: com $r$, $s$, $t$ horizontais em alturas $0$, $1$ e $2$ (direções diferentes), uma reta paralela a $r$ é horizontal e não toca $s$ e $t$ ao mesmo tempo. Falsa.",
    ],
  },
  {
    ...q(55), theme: "probabilidade", topic: "Matrizes de 0 e 1 com quadrado nulo", difficulty: 4, tools: [],
    statement: [
      "Considere o conjunto $M(n, k)$ de todas as matrizes quadradas de ordem $n \\times n$, com exatamente $k$ elementos iguais a $1$, e os demais iguais a $0$ (zero). Escolhendo aleatoriamente matrizes $L \\in M(3, 1)$ e $R \\in M(4, 2)$, a probabilidade de que $L^2 = 0$ e $R^2 = 0$ é igual a",
    ],
    options: ["$\\frac13$.", "$\\frac15$.", "$\\frac{4}{15}$.", "$\\frac{13}{30}$.", "$\\frac{29}{30}$."],
    correct: 1,
    hint: "Com $E_{ij}$ a matriz com um único 1 na posição $(i, j)$: $E_{ij}E_{kl}$ é não nula só quando $j = k$.",
    solution: [
      "$L = E_{ij}$ tem $L^2 = 0$ se e só se $i \\ne j$: $\\frac69 = \\frac23$. Para $R = E_{ab} + E_{cd}$ é preciso $a \\ne b$, $c \\ne d$, $b \\ne c$ e $d \\ne a$.",
      "Entre as $12 \\cdot 11 = 132$ escolhas ordenadas de duas posições fora da diagonal, $36 + 36 - 12 = 60$ falham, sobram $72$, ou $36$ pares. Probabilidade: $\\frac{36}{120} = \\frac{3}{10}$. Total: $\\frac23 \\cdot \\frac{3}{10} = \\frac15$.",
    ],
  },
];
