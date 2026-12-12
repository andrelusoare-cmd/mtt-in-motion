/**
 * Aulas do banco que usam a aba Números complexos: forma algébrica e plano
 * de Argand-Gauss, operações, forma trigonométrica, potências e raízes.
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
const choice = (correct: number, ...options: string[]): QuestionAnswer => ({ type: "choice", options, correct });

type View = { cx: number; cy: number; scale: number };
type Z = [number, number];
const cx = (snapshot: Record<string, unknown>): Scene => ({ module: "complex", snapshot });
const plano = (z: Z, extra: Record<string, unknown>, view: View, play?: string) =>
  cx({ mode: "plano", plano: { z, parts: true, angle: true, conj: false, opp: false, circle: false, ...extra }, view, ...(play ? { play } : {}) });
const ops = (z: Z, w: Z, op: string, view: View) => cx({ mode: "operacoes", ops: { z, w, op, t: 1 }, view, play: "aplicar" });
const pot = (z: Z, k: number, view: View, play = true) => cx({ mode: "potencias", pot: { z, n: k, spiral: true, unit: true }, view, ...(play ? { play: "elevar" } : {}) });
const rai = (w: Z, k: number, view: View) => cx({ mode: "raizes", rai: { w, n: k, polygon: true }, view });
const tra = (f: string, c: Z, figure: string, view: View) => cx({ mode: "transformacoes", tra: { f, c, figure, t: 1 }, view, play: "aplicar" });

const S3 = Math.sqrt(3);
const deg = (r: number, g: number): Z => [r * Math.cos((g * Math.PI) / 180), r * Math.sin((g * Math.PI) / 180)];

/* ================================================================== */

const algebrica: Lesson = {
  id: "complexos-algebrica", area: "functions", kind: "roteiro", theme: "complexos", grades: [3],
  title: "Números complexos: forma algébrica e plano de Argand-Gauss",
  summary: "A unidade imaginária, partes real e imaginária, módulo e conjugado",
  steps: [
    {
      title: "Um número que faltava",
      text: [
        "A equação $x^2 = -1$ não tem solução real: nenhum real ao quadrado dá negativo.",
        "Criamos então a **unidade imaginária** $i$, com $i^2 = -1$. Ela não mora na reta real: fica **acima** do zero, num novo eixo.",
      ],
      scene: plano([0, 1], { parts: false, angle: false }, { cx: 0.5, cy: 0.5, scale: 150 }),
      note: "Lembre que os negativos também já foram \"impossíveis\": cada ampliação dos conjuntos resolve equações novas.",
    },
    {
      title: "Forma algébrica",
      text: [
        "Todo número complexo se escreve $z = a + bi$, com $a$ e $b$ reais.",
        "$a = \\operatorname{Re}(z)$ é a **parte real** e $b = \\operatorname{Im}(z)$ é a **parte imaginária**. Em $z = 3 + 4i$: $\\operatorname{Re}(z) = 3$ e $\\operatorname{Im}(z) = 4$.",
      ],
      scene: plano([3, 4], { angle: false }, { cx: 2, cy: 2, scale: 95 }),
    },
    {
      title: "O plano de Argand-Gauss",
      text: [
        "Cada $z = a + bi$ é o ponto $(a, b)$: o eixo horizontal é o **eixo real** e o vertical, o **eixo imaginário**.",
        "Os reais são os pontos com $b = 0$; os **imaginários puros**, como $2i$, têm $a = 0$.",
      ],
      scene: plano([-2, 1.5], { angle: false }, { cx: -0.5, cy: 0.8, scale: 90 }),
      note: "Arraste o ponto pelos quatro quadrantes e peça os sinais de a e b em cada um.",
    },
    {
      title: "Sua vez: em que quadrante?",
      question: q(
        "Em que quadrante do plano de Argand-Gauss fica $z = -[[a]] + [[b]]i$?",
        choice(1, "1º quadrante", "2º quadrante", "3º quadrante", "4º quadrante"),
        ["A parte real $-[[a]]$ é negativa (esquerda) e a imaginária $[[b]]$ é positiva (acima): 2º quadrante."],
        { vars: "a = 1..6\nb = 1..6" },
      ),
      reveal: plano([-3, 2], { angle: false }, { cx: -1, cy: 1, scale: 80 }),
    },
    {
      title: "Módulo",
      text: [
        "O **módulo** $|z|$ é a distância de $z$ até a origem. Pelo teorema de Pitágoras: $|z| = \\sqrt{a^2 + b^2}$.",
        "Para $z = 3 + 4i$: $|z| = \\sqrt{9 + 16} = 5$. Todos os complexos de módulo 5 formam uma circunferência.",
      ],
      scene: plano([3, 4], { angle: false, circle: true }, { cx: 0, cy: 0.8, scale: 60 }, "girar"),
    },
    {
      title: "Sua vez: o módulo",
      question: q(
        "Calcule o módulo de $z = [[3*k]] + [[4*k]]i$.",
        n("5*k"),
        ["$|z| = \\sqrt{[[3*k]]^2 + [[4*k]]^2} = \\sqrt{[[9*k^2]] + [[16*k^2]]} = \\sqrt{[[25*k^2]]} = [[5*k]]$"],
        { vars: "k = 1..4", hint: "$|z| = \\sqrt{a^2 + b^2}$" },
      ),
    },
    {
      title: "Conjugado",
      text: [
        "O **conjugado** de $z = a + bi$ é $\\bar z = a - bi$: o reflexo de $z$ no eixo real.",
        "O produto $z \\cdot \\bar z = a^2 + b^2 = |z|^2$ é sempre real. É esse truque que faz a divisão funcionar.",
      ],
      scene: plano([2, 1.5], { conj: true, angle: false }, { cx: 1, cy: 0, scale: 90 }),
    },
  ],
};

const operacoes: Lesson = {
  id: "complexos-operacoes", area: "functions", kind: "roteiro", theme: "complexos", grades: [3],
  title: "Operações com números complexos",
  summary: "Soma como vetor, produto com i² = −1 e divisão pelo conjugado",
  steps: [
    {
      title: "Soma: a regra do paralelogramo",
      text: [
        "Soma-se parte real com parte real e imaginária com imaginária: $(3 + i) + (1 + 2i) = 4 + 3i$.",
        "No plano, é a soma de vetores: $z + w$ é a diagonal do paralelogramo formado por $z$ e $w$.",
      ],
      scene: ops([3, 1], [1, 2], "soma", { cx: 2, cy: 1.5, scale: 80 }),
    },
    {
      title: "Subtração e distância",
      text: [
        "$z - w$ é o vetor que sai da ponta de $w$ e chega na ponta de $z$.",
        "Por isso $|z - w|$ é a **distância** entre os pontos $z$ e $w$.",
      ],
      scene: ops([3, 2], [1, -1], "subtracao", { cx: 1.5, cy: 1, scale: 75 }),
    },
    {
      title: "Produto: distributiva e i² = −1",
      text: [
        "$(2 + i)(1 + i) = 2 + 2i + i + i^2 = 2 + 3i - 1 = 1 + 3i$.",
        "Repare no desenho: os **ângulos se somam** e os **módulos se multiplicam**: $\\sqrt{5} \\cdot \\sqrt{2} = \\sqrt{10} = |1 + 3i|$.",
      ],
      scene: ops([2, 1], [1, 1], "produto", { cx: 1, cy: 1.8, scale: 85 }),
    },
    {
      title: "Multiplicar por i gira 90°",
      text: [
        "$i$ tem módulo 1 e argumento $90^\\circ$. Então multiplicar por $i$ só **gira** o ponto $90^\\circ$ no sentido anti-horário.",
        "$(3 + i) \\cdot i = 3i + i^2 = -1 + 3i$.",
      ],
      scene: ops([3, 1], [0, 1], "produto", { cx: 0.5, cy: 1.5, scale: 85 }),
    },
    {
      title: "Sua vez: produto",
      question: q(
        "Qual é a parte real de $([[a]] + [[b]]i)([[c]] + [[d]]i)$?",
        n("a*c - b*d"),
        ["$([[a]] + [[b]]i)([[c]] + [[d]]i) = [[a*c]] + [[a*d]]i + [[b*c]]i + [[b*d]]i^2$", "Como $i^2 = -1$: parte real $= [[a*c]] - [[b*d]] = [[a*c - b*d]]$."],
        { vars: "a = 1..5\nb = 1..5\nc = 1..5\nd = 1..5", hint: "Use a distributiva e troque $i^2$ por $-1$." },
      ),
    },
    {
      title: "Divisão pelo conjugado",
      text: [
        "Para dividir, multiplicamos em cima e embaixo pelo conjugado do denominador:",
        "$\\dfrac{1 + 7i}{3 + i} = \\dfrac{(1 + 7i)(3 - i)}{(3 + i)(3 - i)} = \\dfrac{10 + 20i}{10} = 1 + 2i$.",
      ],
      scene: ops([1, 7], [3, 1], "divisao", { cx: 1.5, cy: 3, scale: 60 }),
    },
    {
      title: "Sua vez: divisão",
      question: q(
        "Calcule $\\dfrac{[[2*a]] + [[2*b]]i}{1 + i}$ e dê a parte imaginária.",
        n("b - a"),
        ["Multiplique por $1 - i$: $\\dfrac{([[2*a]] + [[2*b]]i)(1 - i)}{2}$.", "Numerador: $[[2*a]] - [[2*a]]i + [[2*b]]i - [[2*b]]i^2 = [[2*a + 2*b]] + [[2*b - 2*a]]i$.", "Dividindo por 2: parte imaginária $= [[b - a]]$."],
        { vars: "a = 1..6\nb = 1..6", hint: "$(1 + i)(1 - i) = 2$" },
      ),
    },
  ],
};

const trigonometrica: Lesson = {
  id: "complexos-trigonometrica", area: "functions", kind: "roteiro", theme: "complexos", grades: [3], level: "vestibular",
  title: "Forma trigonométrica, potências e raízes",
  summary: "Argumento, fórmula de De Moivre, potências de i e raízes n-ésimas",
  steps: [
    {
      title: "Argumento e forma trigonométrica",
      text: [
        "O **argumento** $\\theta$ é o ângulo entre o eixo real positivo e o vetor de $z$. Com $\\rho = |z|$: $a = \\rho\\cos\\theta$ e $b = \\rho\\operatorname{sen}\\theta$.",
        "Então $z = \\rho(\\cos\\theta + i\\operatorname{sen}\\theta)$. Para $1 + i\\sqrt{3}$: $\\rho = 2$ e $\\theta = 60^\\circ$.",
      ],
      scene: plano([1, S3], {}, { cx: 0.6, cy: 0.9, scale: 140 }),
    },
    {
      title: "Sua vez: o argumento",
      question: q(
        "Qual é o argumento de $z = -2 + 2i$ (em graus, entre 0° e 360°)?",
        n("135"),
        ["$z$ está no 2º quadrante, com $|a| = |b|$: o ângulo com o eixo real negativo é $45^\\circ$.", "$\\theta = 180^\\circ - 45^\\circ = 135^\\circ$."],
      ),
      reveal: plano([-2, 2], {}, { cx: -0.8, cy: 1, scale: 100 }),
    },
    {
      title: "Produto na forma trigonométrica",
      text: [
        "Multiplicar complexos **multiplica os módulos** e **soma os argumentos**.",
        "Elevar ao quadrado dobra o ângulo: $(1 + i)^2 = 2i$, porque $45^\\circ + 45^\\circ = 90^\\circ$ e $\\sqrt{2} \\cdot \\sqrt{2} = 2$.",
      ],
      scene: ops([1, 1], [1, 1], "produto", { cx: 0.5, cy: 1, scale: 130 }),
    },
    {
      title: "Fórmula de De Moivre",
      text: [
        "Repetindo a multiplicação $n$ vezes: $z^n = \\rho^n(\\cos n\\theta + i\\operatorname{sen} n\\theta)$.",
        "Cada nova potência gira mais $\\theta$ e multiplica o tamanho por $\\rho$: com $\\rho > 1$, os pontos desenham uma **espiral** que se abre.",
      ],
      scene: pot(deg(1.12, 30), 16, { cx: 0, cy: 0, scale: 60 }),
    },
    {
      title: "Potências de i",
      text: [
        "$i^0 = 1$, $i^1 = i$, $i^2 = -1$, $i^3 = -i$, e então $i^4 = 1$ de novo: o ciclo tem 4 passos de $90^\\circ$.",
        "Para calcular $i^n$, basta o resto da divisão de $n$ por 4. Exemplo: $i^{2027} = i^3 = -i$, pois $2027 = 4 \\cdot 506 + 3$.",
      ],
      scene: pot([0, 1], 8, { cx: 0, cy: 0, scale: 150 }),
    },
    {
      title: "Sua vez: potência",
      question: q(
        "Quanto vale $(1 + i)^{8}$?",
        n("16"),
        ["$1 + i = \\sqrt{2}(\\cos 45^\\circ + i\\operatorname{sen} 45^\\circ)$.", "$(1 + i)^8 = (\\sqrt{2})^8(\\cos 360^\\circ + i\\operatorname{sen} 360^\\circ) = 16 \\cdot 1 = 16$."],
        { hint: "Passe para a forma trigonométrica e use De Moivre." },
      ),
      reveal: pot([1, 1], 8, { cx: 2, cy: 2, scale: 22 }, false),
    },
    {
      title: "Raízes n-ésimas",
      text: [
        "As $n$ raízes de $w$ têm módulo $\\sqrt[n]{|w|}$ e ficam separadas por $\\frac{360^\\circ}{n}$: são os vértices de um **polígono regular**.",
        "$w_k = \\sqrt[n]{\\rho}\\left(\\cos\\frac{\\theta + 2k\\pi}{n} + i\\operatorname{sen}\\frac{\\theta + 2k\\pi}{n}\\right)$, para $k = 0, 1, \\ldots, n - 1$.",
      ],
      scene: rai([1, 0], 6, { cx: 0, cy: 0, scale: 150 }),
      note: "Mude o índice n no painel e peça para a turma prever o polígono antes de soltar o controle.",
    },
    {
      title: "Sua vez: raízes cúbicas",
      question: q(
        "As raízes cúbicas de $8i$ são vértices de um triângulo equilátero. Qual é o lado desse triângulo?",
        choice(2, "$2$", "$\\sqrt{3}$", "$2\\sqrt{3}$", "$4$"),
        ["As raízes têm módulo $\\sqrt[3]{8} = 2$: o triângulo está inscrito numa circunferência de raio 2.", "O lado do triângulo equilátero inscrito é $\\ell = R\\sqrt{3} = 2\\sqrt{3}$."],
      ),
      reveal: rai([0, 8], 3, { cx: 0, cy: 0.5, scale: 60 }),
    },
    {
      title: "Multiplicar é girar e ampliar",
      text: [
        "Multiplicar todos os pontos de uma figura por $c = 1 + i$ gira a figura $45^\\circ$ e amplia por $\\sqrt{2}$, sem deformar.",
        "É por isso que os complexos são a linguagem natural das rotações no plano.",
      ],
      scene: tra("mult", [1, 1], "casinha", { cx: 0.3, cy: 1, scale: 100 }),
    },
  ],
};

export const COMPLEX_LESSONS: Lesson[] = [algebrica, operacoes, trigonometrica];
