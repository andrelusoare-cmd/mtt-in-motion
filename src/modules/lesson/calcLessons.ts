/**
 * Aulas do banco que usam a aba Álgebra e cálculo: derivada, integral,
 * limites, matrizes como transformações e sistemas lineares 2×2.
 * As cenas são estados da aba (como nos arquivos .mtt); campos ausentes
 * ficam com o padrão, e "play" começa uma animação quando o passo abre.
 */
import type { Lesson } from "./lessons";
import type { Question, QuestionAnswer } from "./questions";
import type { Scene } from "./scene";

function q(prompt: string | string[], answer: QuestionAnswer, solution: string[], extra: { vars?: string; hint?: string } = {}): Question {
  return { prompt: Array.isArray(prompt) ? prompt : [prompt], answer, solution, ...extra };
}
const n = (expr: string): QuestionAnswer => ({ type: "number", expr });
const pt = (x: string, y: string): QuestionAnswer => ({ type: "point", x, y });
const choice = (correct: number, ...options: string[]): QuestionAnswer => ({ type: "choice", options, correct });

type View = { cx: number; cy: number; scale: number };
const calc = (snapshot: Record<string, unknown>): Scene => ({ module: "calc", snapshot });
const der = (der: Record<string, unknown>, view: View, play?: string) => calc({ mode: "derivada", der, view, ...(play ? { play } : {}) });
const int = (i: Record<string, unknown>, view: View, play?: string) => calc({ mode: "integral", int: i, view, ...(play ? { play } : {}) });
const lim = (l: Record<string, unknown>, view: View, play?: string) => calc({ mode: "limite", lim: l, view, ...(play ? { play } : {}) });
const mat = (m: number[], extra: Record<string, unknown> = {}, play: string | undefined = "aplicar") =>
  calc({ mode: "matriz", mat: { m, ...extra }, view: { cx: 1, cy: 0.9, scale: 90 }, ...(play ? { play } : {}) });
const sys = (e1: string, e2: string, view: View) => calc({ mode: "sistema", sys: { eqs: [e1, e2], steps: true }, view });

/* ================================================================== */

const derivada: Lesson = {
  id: "derivada", area: "functions", kind: "roteiro", theme: "calculo", grades: [3], bncc: ["EM13MAT101", "EM13MAT503"],
  title: "Taxa de variação e derivada",
  summary: "Da reta secante à tangente, o gráfico de f′ e os máximos e mínimos",
  steps: [
    {
      title: "Taxa média de variação",
      text: [
        "Entre $x = a$ e $x = a + h$, a função $f(x) = x^2$ varia $\\Delta y = f(a+h) - f(a)$.",
        "A **taxa média de variação** é $\\dfrac{\\Delta y}{h}$: a inclinação da reta **secante** que passa pelos dois pontos.",
      ],
      scene: der({ expr: "f(x) = x²", a: 1, secant: true, h: 2, tangent: false, triangle: false }, { cx: 1.5, cy: 3, scale: 55 }),
      note: "Arraste o ponto Q (azul-claro) e peça para a turma prever o que acontece com a inclinação.",
    },
    {
      title: "Fazendo h tender a zero",
      text: [
        "Quando $h$ diminui, Q escorrega até P e a secante gira. A inclinação se aproxima de um número: a **derivada** $f'(a)$.",
        "$\\displaystyle f'(a) = \\lim_{h \\to 0} \\frac{f(a+h) - f(a)}{h}$",
      ],
      scene: der({ expr: "f(x) = x²", a: 1, secant: true, h: 2, tangent: true, triangle: false }, { cx: 1.5, cy: 3, scale: 55 }, "h0"),
    },
    {
      title: "A reta tangente",
      text: [
        "A reta que a secante vira é a **tangente**. Andando 1 para a direita sobre ela, subimos $f'(a)$.",
        "Para $f(x) = x^2$ em $a = 1$, a tangente sobe 2: $f'(1) = 2$. Arraste o ponto e confira que $f'(a) = 2a$.",
      ],
      scene: der({ expr: "f(x) = x²", a: 1, triangle: true }, { cx: 1, cy: 2, scale: 60 }),
    },
    {
      title: "Sua vez: inclinação da tangente",
      question: q(
        "Para $f(x) = x^2$, qual é a inclinação da reta tangente no ponto de abscissa $x = [[k]]$?",
        n("2*k"),
        ["A derivada de $x^2$ é $f'(x) = 2x$.", "$f'([[k]]) = 2 \\cdot [[k]] = [[2*k]]$"],
        { vars: "k = -4..4 ≠ 0", hint: "Use $f'(a) = 2a$, que você viu no passo anterior." },
      ),
      reveal: der({ expr: "f(x) = x²", a: 2, triangle: true, deriv: true }, { cx: 0, cy: 3, scale: 45 }),
    },
    {
      title: "O gráfico da derivada",
      text: [
        "Enquanto o ponto percorre a curva, a altura do ponto rosa é a inclinação da tangente. O rastro dele desenha o gráfico de $f'$.",
        "Para $f(x) = \\operatorname{sen} x$, o rastro é o cosseno: $(\\operatorname{sen} x)' = \\cos x$.",
      ],
      scene: der({ expr: "f(x) = sen(x)", a: -3, deriv: true, trace: true }, { cx: 3, cy: 0, scale: 55 }, "percorrer"),
    },
    {
      title: "Máximos e mínimos",
      text: [
        "Onde a função para de subir e começa a descer, a tangente fica **horizontal**: $f'(x) = 0$.",
        "Em $f(x) = \\frac{x^3}{3} - x$, temos $f'(x) = x^2 - 1 = 0$ em $x = \\pm 1$: um máximo local e um mínimo local. Onde a concavidade muda está o ponto de **inflexão**.",
      ],
      scene: der({ expr: "f(x) = x³/3 - x", a: -1, critical: true, deriv: true }, { cx: 0, cy: 0, scale: 70 }),
    },
    {
      title: "Sua vez: vértice pela derivada",
      question: q(
        "Em $f(x) = x^2 - [[2*h]]x + [[c]]$, para qual $x$ a derivada $f'(x) = 2x - [[2*h]]$ vale zero?",
        n("h"),
        ["$2x - [[2*h]] = 0 \\Rightarrow x = [[h]]$", "É o $x$ do vértice, o mesmo que $-\\frac{b}{2a}$."],
        { vars: "h = 1..5\nc = 1..9", hint: "Iguale a derivada a zero." },
      ),
    },
  ],
};

const integral: Lesson = {
  id: "integral", area: "functions", kind: "roteiro", theme: "calculo", grades: [3], bncc: ["EM13MAT307", "EM13MAT101"],
  title: "Área sob a curva e integral",
  summary: "Somas de Riemann, área com sinal e a função área",
  steps: [
    {
      title: "Velocidade e distância",
      text: [
        "Um carro acelera com velocidade $v(t) = 2t$ (em m/s). Quanto ele andou de $t = 0$ a $t = 3$?",
        "A distância é a **área** sob o gráfico da velocidade: um triângulo de base 3 e altura 6, área $\\frac{3 \\cdot 6}{2} = 9$ m.",
      ],
      scene: int({ expr: "f(x) = 2x", a: 0, b: 3, method: "nenhuma" }, { cx: 2, cy: 3, scale: 55 }),
    },
    {
      title: "Retângulos cada vez mais finos",
      text: [
        "Quando a curva não é reta, aproximamos a área com $n$ retângulos de largura $\\Delta x = \\frac{b-a}{n}$: é a **soma de Riemann**.",
        "Dobrando $n$, o erro diminui. O valor para onde as somas tendem é a **integral** $\\int_a^b f(x)\\,dx$.",
      ],
      scene: int({ expr: "f(x) = 0,5x² - x + 1", a: 0, b: 4, method: "meio", n: 2 }, { cx: 2, cy: 2, scale: 60 }, "refinar"),
      note: "Compare Esquerda e Direita: numa função crescente, uma fica abaixo e a outra acima da área.",
    },
    {
      title: "Área com sinal",
      text: [
        "Onde a curva fica **abaixo** do eixo $x$, os retângulos têm altura negativa: essa parte entra subtraindo.",
        "Por isso $\\int_0^{2\\pi} \\operatorname{sen} x\\,dx = 0$, embora a área geométrica pintada seja 4.",
      ],
      scene: int({ expr: "f(x) = sen(x)", a: 0, b: 6.2832, method: "nenhuma" }, { cx: 3.1, cy: 0, scale: 60 }),
    },
    {
      title: "Sua vez: área de um triângulo",
      question: q(
        "Quanto vale $\\int_0^{[[b]]} 2x\\,dx$?",
        n("b^2"),
        ["A região é um triângulo de base $[[b]]$ e altura $2 \\cdot [[b]] = [[2*b]]$.", "Área $= \\frac{[[b]] \\cdot [[2*b]]}{2} = [[b^2]]$"],
        { vars: "b = 2..8", hint: "Desenhe a região: é um triângulo." },
      ),
      reveal: int({ expr: "f(x) = 2x", a: 0, b: 5, method: "nenhuma" }, { cx: 3, cy: 5, scale: 40 }),
    },
    {
      title: "A função área",
      text: [
        "Fixe $a$ e deixe o fim variar: $A(x) = \\int_a^x f(t)\\,dt$. A curva roxa mostra $A$.",
        "Repare: $A$ cresce onde $f > 0$, decresce onde $f < 0$ e tem máximo ou mínimo onde $f$ troca de sinal. A derivada de $A$ é a própria $f$: é o **Teorema Fundamental do Cálculo**.",
      ],
      scene: int({ expr: "f(x) = x² - 2", a: -2, b: 2, method: "nenhuma", areaFn: true }, { cx: 0, cy: 0, scale: 60 }),
    },
    {
      title: "Sua vez: retângulo",
      question: q(
        "Quanto vale $\\int_{[[a]]}^{[[a+L]]} [[k]]\\,dx$?",
        n("k*L"),
        ["A região é um retângulo de base $[[a+L]] - [[a]] = [[L]]$ e altura $[[k]]$.", "Área $= [[L]] \\cdot [[k]] = [[k*L]]$"],
        { vars: "a = -3..3\nL = 2..6\nk = 2..6" },
      ),
    },
  ],
};

const limites: Lesson = {
  id: "limites", area: "functions", kind: "roteiro", theme: "calculo", grades: [3], bncc: ["EM13MAT101"],
  title: "Limites: chegar perto sem chegar",
  summary: "Buracos no gráfico, limites laterais e assíntotas",
  steps: [
    {
      title: "Um buraco no gráfico",
      text: [
        "$f(x) = \\dfrac{x^2 - 1}{x - 1}$ não existe em $x = 1$ (dá $\\frac{0}{0}$). Mas o que acontece **perto** de 1?",
        "Pela esquerda e pela direita, os valores se aproximam de 2. Escrevemos $\\lim_{x \\to 1} f(x) = 2$.",
      ],
      scene: lim({ expr: "f(x) = (x² - 1)/(x - 1)", a: 1 }, { cx: 1, cy: 1.5, scale: 80 }, "aproximar"),
      note: "Mostre a tabela no painel: a turma vê os valores 1,9; 1,99; 1,999...",
    },
    {
      title: "Por que dá 2?",
      text: [
        "Para $x \\neq 1$: $\\dfrac{x^2 - 1}{x - 1} = \\dfrac{(x-1)(x+1)}{x-1} = x + 1$.",
        "O gráfico é a reta $y = x + 1$ com um furo em $x = 1$, onde a reta valeria 2.",
      ],
      scene: lim({ expr: "f(x) = (x² - 1)/(x - 1)", a: 1, h: 0.01 }, { cx: 1, cy: 1.5, scale: 80 }),
    },
    {
      title: "Sua vez: fatorando",
      question: q(
        "Calcule $\\lim_{x \\to [[k]]} \\dfrac{x^2 - [[k*k]]}{x - [[k]]}$.",
        n("2*k"),
        ["$x^2 - [[k*k]] = (x - [[k]])(x + [[k]])$", "Simplificando: $\\lim_{x \\to [[k]]} (x + [[k]]) = [[2*k]]$"],
        { vars: "k = 2..9", hint: "Diferença de quadrados: $a^2 - b^2 = (a-b)(a+b)$." },
      ),
    },
    {
      title: "O limite fundamental",
      text: [
        "$\\dfrac{\\operatorname{sen} x}{x}$ também não existe em $x = 0$, mas $\\lim_{x \\to 0} \\dfrac{\\operatorname{sen} x}{x} = 1$.",
        "Para ângulos pequenos (em radianos), $\\operatorname{sen} x \\approx x$.",
      ],
      scene: lim({ expr: "f(x) = sen(x)/x", a: 0 }, { cx: 0, cy: 0.5, scale: 80 }, "aproximar"),
    },
    {
      title: "Limites laterais diferentes",
      text: [
        "Em $f(x) = \\dfrac{|x|}{x}$, pela esquerda o valor é $-1$ e pela direita é $1$.",
        "Como os **limites laterais** são diferentes, $\\lim_{x \\to 0} f(x)$ **não existe**.",
      ],
      scene: lim({ expr: "f(x) = abs(x)/x", a: 0 }, { cx: 0, cy: 0, scale: 80 }, "aproximar"),
    },
    {
      title: "Crescer sem parar",
      text: [
        "Em $f(x) = \\dfrac{1}{x}$, perto de 0 os valores crescem sem limite pela direita ($+\\infty$) e decrescem pela esquerda ($-\\infty$).",
        "A reta $x = 0$ é uma **assíntota vertical**.",
      ],
      scene: lim({ expr: "f(x) = 1/x", a: 0 }, { cx: 0, cy: 0, scale: 60 }, "aproximar"),
    },
    {
      title: "Sua vez: existe ou não?",
      question: q(
        "O limite $\\lim_{x \\to 0} \\dfrac{|x|}{x}$:",
        choice(2, "vale 1", "vale 0", "não existe, pois os limites laterais são diferentes", "vale $+\\infty$"),
        ["Pela esquerda, $\\frac{|x|}{x} = -1$; pela direita, $= 1$.", "Limites laterais diferentes: o limite não existe."],
      ),
    },
  ],
};

const matrizes: Lesson = {
  id: "matrizes-transformacoes", area: "functions", kind: "roteiro", theme: "algebra", grades: [2], bncc: ["EM13MAT105", "EM13MAT301"],
  title: "Matrizes como transformações do plano",
  summary: "Colunas, rotação, homotetia, reflexão e o significado do determinante",
  steps: [
    {
      title: "As colunas dizem tudo",
      text: [
        "Uma matriz $2 \\times 2$ move cada ponto do plano: $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} ax + by \\\\ cx + dy \\end{pmatrix}$.",
        "A **1ª coluna** é para onde vai $\\hat{\\imath} = (1, 0)$ e a **2ª**, para onde vai $\\hat{\\jmath} = (0, 1)$. O resto da grade acompanha.",
      ],
      scene: mat([1, 1, 0, 1]),
      note: "Arraste as pontas de î e ĵ e peça para a turma ler a matriz no painel.",
    },
    {
      title: "Rotação",
      text: [
        "$\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$ leva $\\hat{\\imath}$ em $\\hat{\\jmath}$: é a rotação de 90° em torno da origem.",
        "Rotações não deformam a figura: o determinante é 1.",
      ],
      scene: mat([0, -1, 1, 0]),
    },
    {
      title: "Homotetia e o determinante",
      text: [
        "$\\begin{pmatrix} 2 & 0 \\\\ 0 & 2 \\end{pmatrix}$ dobra todas as distâncias. O quadrado de lado 1 vira um de lado 2: a área fica **4 vezes** maior.",
        "O **determinante** $ad - bc$ é exatamente o fator pelo qual as áreas são multiplicadas: $2 \\cdot 2 - 0 \\cdot 0 = 4$.",
      ],
      scene: mat([2, 0, 0, 2], { shape: "quadrado" }),
    },
    {
      title: "Sua vez: área depois da transformação",
      question: q(
        "O quadrado de lado 1 é transformado por $\\begin{pmatrix} [[a]] & [[b]] \\\\ [[c]] & [[d]] \\end{pmatrix}$. Qual é a área do paralelogramo obtido?",
        n("abs(a*d - b*c)"),
        ["A área é multiplicada por $|\\det|$.", "$\\det = [[a]] \\cdot [[d]] - [[b]] \\cdot ([[c]]) = [[a*d - b*c]]$", "Área $= [[abs(a*d - b*c)]]$"],
        { vars: "a = 1..4\nb = 1..3\nc = -2..2\nd = 2..4", hint: "Calcule $ad - bc$ e tome o valor absoluto." },
      ),
    },
    {
      title: "Determinante negativo",
      text: [
        "$\\begin{pmatrix} -1 & 0 \\\\ 0 & 1 \\end{pmatrix}$ reflete no eixo $y$: a casinha sai **espelhada**.",
        "O determinante é $-1$: o sinal negativo indica que a orientação se inverteu.",
      ],
      scene: mat([-1, 0, 0, 1]),
    },
    {
      title: "Determinante zero",
      text: [
        "Quando as colunas são paralelas, o plano inteiro é **achatado** numa reta e a área vira 0.",
        "Uma matriz com $\\det = 0$ não tem inversa: não dá para desfazer o achatamento.",
      ],
      scene: mat([1, 2, 0.5, 1]),
    },
  ],
};

const sistemas: Lesson = {
  id: "sistemas-2x2", area: "functions", kind: "roteiro", theme: "algebra", grades: [2], bncc: ["EM13MAT301"],
  title: "Sistemas lineares 2×2: uma, nenhuma ou infinitas soluções",
  summary: "Retas concorrentes, paralelas e coincidentes, escalonamento e Cramer",
  steps: [
    {
      title: "Cada equação é uma reta",
      text: [
        "As soluções de $x + y = 5$ formam uma reta; as de $2x - y = 1$, outra.",
        "Resolver o sistema é achar o ponto que está **nas duas retas**: $(2, 3)$.",
      ],
      scene: sys("x + y = 5", "2x - y = 1", { cx: 1.5, cy: 1.5, scale: 50 }),
      note: "Arraste uma das retas: o termo independente muda e a solução anda.",
    },
    {
      title: "Sua vez: resolva",
      question: q(
        ["Resolva o sistema:", "$\\begin{cases} x + y = [[p+r]] \\\\ x - y = [[p-r]] \\end{cases}$"],
        pt("p", "r"),
        ["Somando as equações: $2x = [[2*p]] \\Rightarrow x = [[p]]$.", "Substituindo: $[[p]] + y = [[p+r]] \\Rightarrow y = [[r]]$."],
        { vars: "p = 1..8\nr = 1..8", hint: "Some as duas equações para eliminar y." },
      ),
      reveal: sys("x + y = 9", "x - y = 1", { cx: 4, cy: 3, scale: 40 }),
    },
    {
      title: "Retas paralelas: nenhuma solução",
      text: [
        "$x + 2y = 4$ e $2x + 4y = 2$ têm a mesma inclinação e nunca se encontram.",
        "O sistema é **impossível** (SI). No escalonamento sobra uma igualdade falsa, como $0 = -6$.",
      ],
      scene: sys("x + 2y = 4", "2x + 4y = 2", { cx: 1.5, cy: 1, scale: 50 }),
    },
    {
      title: "Retas coincidentes: infinitas soluções",
      text: [
        "$3x - 3y = 3$ é a equação $x - y = 1$ multiplicada por 3: as retas são a mesma.",
        "O sistema é **possível e indeterminado** (SPI): todo ponto da reta é solução.",
      ],
      scene: sys("x - y = 1", "3x - 3y = 3", { cx: 1.5, cy: 0.5, scale: 50 }),
    },
    {
      title: "O determinante decide",
      text: [
        "Com $D = a_1 b_2 - a_2 b_1$, a regra de Cramer dá $x = \\frac{D_x}{D}$ e $y = \\frac{D_y}{D}$.",
        "Se $D \\neq 0$, a solução é única. Se $D = 0$, as retas são paralelas ou coincidentes.",
      ],
      scene: sys("2x + 3y = 12", "x - y = 1", { cx: 2.5, cy: 1.5, scale: 50 }),
    },
    {
      title: "Sua vez: classifique",
      question: q(
        ["Classifique o sistema:", "$\\begin{cases} x + [[k]]y = 3 \\\\ 2x + [[2*k]]y = [[m]] \\end{cases}$"],
        choice(1, "possível e determinado", "impossível", "possível e indeterminado"),
        ["$D = 1 \\cdot [[2*k]] - 2 \\cdot [[k]] = 0$: as retas são paralelas ou coincidentes.", "A 2ª equação dividida por 2 dá $x + [[k]]y = [[m/2]] \\neq 3$: paralelas distintas, sistema impossível."],
        { vars: "k = 2..5\nm = {2; 4; 8; 10}" },
      ),
    },
    {
      title: "Problema: bicicletas e carros",
      text: [
        "Num estacionamento há 20 veículos, entre bicicletas e carros, e 56 rodas. Quantos de cada?",
        "Com $x$ bicicletas e $y$ carros: $x + y = 20$ e $2x + 4y = 56$. As retas se cruzam em $(12, 8)$: 12 bicicletas e 8 carros.",
      ],
      scene: sys("x + y = 20", "2x + 4y = 56", { cx: 12, cy: 9, scale: 22 }),
    },
  ],
};

export const CALC_LESSONS: Lesson[] = [derivada, integral, limites, matrizes, sistemas];
