/**
 * Banco de aulas prontas para o ensino médio, organizado por tema e série
 * e marcado com as habilidades da BNCC. O professor apresenta como está
 * ou duplica para editar no editor de roteiros.
 *
 * As questões escritas aqui usam o mesmo formato das questões do editor:
 * variáveis sorteadas ("a = 2..9") e [[conta]] no texto.
 */
import { SPACE_EXAMPLES } from "../space/examples";
import type { SpaceObject } from "../space/model";
import { theme } from "../../theme/tokens";
import { CALC_LESSONS } from "./calcLessons";
import { COMPLEX_LESSONS } from "./complexLessons";
import { LESSONS, type Grade, type Lesson, type Level, type Step, type Theme } from "./lessons";
import type { Question, QuestionAnswer } from "./questions";
import { geo, type Scene } from "./scene";

const view = (cx: number, cy: number, scale = 50) => ({ cx, cy, scale });

/** Questão do banco. */
function q(prompt: string | string[], answer: QuestionAnswer, solution: string[], extra: { vars?: string; hint?: string } = {}): Question {
  return { prompt: Array.isArray(prompt) ? prompt : [prompt], answer, solution, ...extra };
}
const n = (expr: string, tol?: number): QuestionAnswer => ({ type: "number", expr, ...(tol ? { tol } : {}) });
const set = (...exprs: string[]): QuestionAnswer => ({ type: "set", exprs });
const pt = (x: string, y: string): QuestionAnswer => ({ type: "point", x, y });
const choice = (correct: number, ...options: string[]): QuestionAnswer => ({ type: "choice", options, correct });

const fn = (expressions: string[], v?: { cx: number; cy: number; scale: number }, params?: Record<string, number | { value: number; min?: number; max?: number; step?: number; playing?: boolean }>): Scene =>
  ({ module: "functions", expressions, ...(v ? { view: v } : {}), ...(params ? { params } : {}) });

/* ---------- Geometria espacial (estado da aba, como nos arquivos .mtt) ---------- */

export function space(build: (s: SpaceBuilder) => void): Scene {
  const objs: SpaceObject[] = [];
  let k = 0;
  const base = (label: string, color: string) => ({ id: `s${900 + k++}`, label, color, visible: true });
  const s: SpaceBuilder = {
    pt: (label, x, y, z) => { const o = { ...base(label, theme.palette[0]), type: "point" as const, x, y, z }; objs.push(o); return o.id; },
    put: (label, color, o) => { const full = { ...base(label, color), ...o } as unknown as SpaceObject; objs.push(full); return full.id; },
  };
  build(s);
  return { module: "space", snapshot: { objects: objs, workZ: 0, options: { grid: true, axes: true, snap: true, drops: true } } };
}
export interface SpaceBuilder {
  pt(label: string, x: number, y: number, z: number): string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  put(label: string, color: string, o: Record<string, any>): string;
}
const spaceExample = (title: string): Scene => ({
  module: "space",
  snapshot: { objects: SPACE_EXAMPLES.find((e) => e.title === title)!.build(), workZ: 0, options: { grid: true, axes: true, snap: true, drops: true } },
});

const revolution = (text: string, a: number, b: number, theta = 360, axis: "x" | "y" = "x"): Scene =>
  ({ module: "solids", snapshot: { lab: "revolucao", state: { text, a, b, axis, theta, showSlice: false, slice: 0.5 } } });
const conic = (beta: number, s: number, alpha = 30): Scene =>
  ({ module: "solids", snapshot: { lab: "conicas", state: { alpha, beta, s, clip: false } } });

const P = theme.palette;
const none = { mean: false, median: false, mode: false, sd: false, box: false };

/* ================================================================== */
/* Funções                                                            */
/* ================================================================== */

const conceito: Lesson = {
  id: "funcao-conceito", area: "functions", kind: "roteiro", theme: "funcoes", grades: [1], bncc: ["EM13MAT101", "EM13MAT401"],
  title: "O que é uma função: domínio, imagem e gráfico",
  summary: "Lei de formação, valor numérico e leitura de gráficos",
  steps: [
    {
      title: "Uma máquina de números",
      text: [
        "Uma **função** associa a cada valor de entrada $x$ **um único** valor de saída $y = f(x)$.",
        "Em $f(x) = 2x + 1$: entra 3, sai $2 \\cdot 3 + 1 = 7$. Cada ponto $(x, f(x))$ do gráfico é um par entrada-saída.",
      ],
      scene: fn(["f(x) = 2x + 1"], view(1, 2, 50)),
      note: "Peça para a turma calcular f(0), f(1) e f(-1) e conferir no gráfico clicando na reta.",
    },
    {
      title: "Domínio: quem pode entrar",
      text: [
        "O **domínio** é o conjunto dos $x$ para os quais a lei faz sentido.",
        "Em $f(x) = \\sqrt{x - 1}$ só podemos entrar com $x \\ge 1$, porque não existe raiz quadrada real de número negativo. O gráfico começa em $(1, 0)$.",
      ],
      scene: fn(["y = √(x - 1)"], view(3, 1, 55)),
    },
    {
      title: "Imagem: o que pode sair",
      text: [
        "A **imagem** é o conjunto dos valores que realmente saem.",
        "Em $f(x) = x^2 - 4$, o menor valor é $-4$ (no vértice). A imagem é $\\{y \\in \\mathbb{R} \\mid y \\ge -4\\}$.",
      ],
      scene: fn(["y = x² - 4"], view(0, -1, 45)),
    },
    {
      title: "Sua vez: valor numérico",
      question: q(
        "Dada $f(x) = [[a]]x^2 [[+b]]x [[+c]]$, calcule $f([[d]])$.",
        n("a*d^2 + b*d + c"),
        ["Substitua $x$ por $[[d]]$:", "$f([[d]]) = [[a]] \\cdot ([[d]])^2 [[+b]] \\cdot ([[d]]) [[+c]] = [[a*d^2 + b*d + c]]$"],
        { vars: "a = 2..4\nb = -5..5 ≠ 0\nc = -6..6 ≠ 0\nd = -3..3 ≠ 0", hint: "Troque cada $x$ pelo número, com parênteses, e respeite a ordem: potência, multiplicação, soma." },
      ),
    },
    {
      title: "Sua vez: domínio",
      question: q(
        "Qual é o domínio de $f(x) = \\sqrt{x - [[k]]}$?",
        choice(1, "$x \\le [[k]]$", "$x \\ge [[k]]$", "$x > -[[k]]$", "todos os reais"),
        ["O radicando não pode ser negativo: $x - [[k]] \\ge 0 \\Rightarrow x \\ge [[k]]$."],
        { vars: "k = 1..9" },
      ),
    },
    { title: "Mais uma: valor numérico", exercise: "valor" },
  ],
};

const transformacoes: Lesson = {
  id: "transformacoes", area: "functions", kind: "roteiro", theme: "funcoes", grades: [1], bncc: ["EM13MAT401", "EM13MAT402"],
  title: "Transformações de gráficos: translações e reflexões",
  summary: "O que acontece com o gráfico de f(x) + k, f(x - h) e -f(x)",
  steps: [
    {
      title: "Subir e descer: f(x) + k",
      text: ["Somar $k$ à função empurra o gráfico **na vertical**: $k > 0$ sobe, $k < 0$ desce."],
      scene: fn(["y = x² + k", "y = x²"], view(0, 1, 45), { k: { value: -4, min: -4, max: 4, playing: true } }),
    },
    {
      title: "Para os lados: f(x - h)",
      text: [
        "Trocar $x$ por $x - h$ empurra o gráfico **na horizontal**, $h$ unidades para a direita.",
        "Cuidado com o sinal: $(x - 3)^2$ anda para a **direita**, $(x + 3)^2$ para a **esquerda**.",
      ],
      scene: fn(["y = (x - h)²", "y = x²"], view(0, 2, 45), { h: { value: -4, min: -4, max: 4, playing: true } }),
      note: "Pergunte por que o sinal parece \"invertido\": o vértice está onde x - h = 0, ou seja, em x = h.",
    },
    {
      title: "Espelho: -f(x)",
      text: ["Trocar o sinal da função reflete o gráfico no **eixo $x$**: o que estava acima fica abaixo."],
      scene: fn(["y = x² - 1", "y = -(x² - 1)"], view(0, 0, 50)),
    },
    {
      title: "Tudo junto: forma canônica",
      text: [
        "$f(x) = a(x - h)^2 + k$ tem vértice em $(h, k)$. O $a$ abre, fecha ou vira a parábola.",
        "Mexa nos três parâmetros pelo painel e veja o vértice acompanhar.",
      ],
      scene: fn(["y = a(x - h)² + k"], view(0, 0, 45), { a: 1, h: 2, k: -1 }),
    },
    {
      title: "Sua vez: vértice",
      question: q(
        "Qual é o vértice da parábola $y = (x [[+(-h)]])^2 [[+k]]$?",
        pt("h", "k"),
        ["Na forma $a(x - h)^2 + k$, o vértice é $(h, k)$.", "Aqui $h = [[h]]$ e $k = [[k]]$: vértice $([[h]],\\ [[k]])$."],
        { vars: "h = -5..5 ≠ 0\nk = -5..5 ≠ 0", hint: "O vértice está onde o parêntese zera." },
      ),
    },
    {
      title: "Sua vez: reflexão",
      question: q(
        "O gráfico de $g$ é o de $f(x) = 2^x$ refletido no eixo $x$ e deslocado 3 unidades para cima. Qual é a lei de $g$?",
        choice(2, "$g(x) = 2^{-x} + 3$", "$g(x) = -2^{x - 3}$", "$g(x) = -2^x + 3$", "$g(x) = 2^{x + 3}$"),
        ["Refletir no eixo $x$: $-2^x$. Subir 3: $-2^x + 3$."],
      ),
      reveal: fn(["y = 2^x", "y = -2^x + 3"], view(0, 1, 45)),
    },
  ],
};

const otimizacao: Lesson = {
  id: "maximo-minimo", area: "functions", kind: "roteiro", theme: "funcoes", grades: [1], bncc: ["EM13MAT503", "EM13MAT302"], level: "vestibular",
  title: "Máximos e mínimos: problemas de otimização",
  summary: "O vértice da parábola resolve cercados, lucros e lançamentos",
  steps: [
    {
      title: "O problema do cercado",
      text: [
        "Com 40 m de tela, queremos cercar um terreno retangular com a **maior área** possível.",
        "Se um lado mede $x$, o outro mede $20 - x$ (meio perímetro). A área é $A(x) = x(20 - x)$.",
      ],
      scene: fn(["A(x) = x(20 - x)"], view(10, 50, 6)),
    },
    {
      title: "O vértice é a resposta",
      text: [
        "$A(x) = -x^2 + 20x$ é uma parábola com concavidade para baixo: o **vértice** é o ponto de máximo.",
        "$x_v = -\\dfrac{b}{2a} = -\\dfrac{20}{-2} = 10$. O retângulo ótimo é um **quadrado** de lado 10 m, com área 100 m².",
      ],
      scene: fn(["A(x) = x(20 - x)", "y = 100"], view(10, 50, 6)),
      note: "Clique no vértice da parábola para a turma ver o ponto (10, 100) marcado.",
    },
    {
      title: "Sua vez: cercado",
      question: q(
        "Um sitiante tem [[F]] m de tela para cercar um galinheiro retangular. Qual é a maior área possível, em m²?",
        n("(F/4)^2"),
        ["Lados $x$ e $[[F/2]] - x$: $A(x) = x([[F/2]] - x)$.", "Máximo no vértice: $x = [[F/4]]$ (um quadrado).", "$A = [[F/4]]^2 = [[(F/4)^2]]$ m²."],
        { vars: "F = {32; 48; 60; 80; 100; 120}", hint: "Escreva a área em função de um lado e procure o vértice." },
      ),
    },
    {
      title: "Lançamento vertical",
      text: [
        "Uma bola lançada para cima a 20 m/s tem altura $h(t) = 20t - 5t^2$ (em metros, $t$ em segundos).",
        "Altura máxima no vértice: $t_v = 2$ s e $h(2) = 20$ m. Ela volta ao chão quando $h(t) = 0$, em $t = 4$ s.",
      ],
      scene: fn(["h(x) = 20x - 5x²"], view(2, 10, 30)),
    },
    {
      title: "Sua vez: altura máxima",
      question: q(
        "Um projétil tem altura $h(t) = [[v]]t - 5t^2$ metros. Qual é a altura máxima, em metros?",
        n("v^2/20"),
        ["$t_v = -\\dfrac{[[v]]}{2 \\cdot (-5)} = [[v/10]]$ s.", "$h([[v/10]]) = [[v]] \\cdot [[v/10]] - 5 \\cdot [[v/10]]^2 = [[v^2/20]]$ m."],
        { vars: "v = {10; 20; 30; 40}" },
      ),
    },
    {
      title: "Sua vez: lucro máximo",
      question: q(
        "Uma loja vende camisetas a $p$ reais e o lucro diário é $L(p) = -2p^2 + [[4*m]]p - [[c]]$. Que preço dá o maior lucro?",
        n("m"),
        ["Vértice: $p_v = -\\dfrac{[[4*m]]}{2 \\cdot (-2)} = [[m]]$ reais."],
        { vars: "m = 20..45\nc = {200; 400; 600}" },
      ),
    },
    { title: "Mais uma: vértice", exercise: "quad-vertice" },
  ],
};

const partes: Lesson = {
  id: "modular-partes", area: "functions", kind: "roteiro", theme: "funcoes", grades: [1], bncc: ["EM13MAT404"],
  title: "Funções definidas por partes e função modular",
  summary: "Contas de água, impostos e o valor absoluto",
  steps: [
    {
      title: "A conta de água",
      text: [
        "Uma companhia cobra R\\$ 30 fixos até 10 m³. Acima disso, R\\$ 5 por m³ excedente.",
        "A lei muda conforme o consumo: $C(x) = 30$ se $x \\le 10$, e $C(x) = 30 + 5(x - 10)$ se $x > 10$.",
      ],
      scene: fn(["y = x <= 10 ? 30 : 30 + 5(x - 10)"], view(12, 35, 8)),
      note: "No app, escreva funções por partes como: condição ? valor se sim : valor se não.",
    },
    {
      title: "Sua vez: conta de água",
      question: q(
        "Com a tarifa da conta de água (R\\$ 30 até 10 m³ e R\\$ 5 por m³ excedente), quanto paga quem consome [[c]] m³?",
        n("30 + 5*(c - 10)"),
        ["Excedente: $[[c]] - 10 = [[c-10]]$ m³.", "$C = 30 + 5 \\cdot [[c-10]] = [[30 + 5*(c-10)]]$ reais."],
        { vars: "c = 11..30" },
      ),
    },
    {
      title: "O módulo",
      text: [
        "O **módulo** $|x|$ é a distância de $x$ até o zero: $|x| = x$ se $x \\ge 0$ e $|x| = -x$ se $x < 0$.",
        "Por isso o gráfico de $y = |x|$ tem a forma de **V**: é uma função definida por partes.",
      ],
      scene: fn(["y = abs(x)"], view(0, 2, 50)),
    },
    {
      title: "Translações do módulo",
      text: ["$y = |x - 2| - 1$ é o V deslocado 2 para a direita e 1 para baixo. O bico fica em $(2, -1)$."],
      scene: fn(["y = abs(x - 2) - 1", "y = abs(x)"], view(1, 1, 50)),
    },
    {
      title: "Sua vez: equação modular",
      question: q(
        "Resolva $|x [[+(-a)]]| = [[b]]$.",
        set("a + b", "a - b"),
        ["$x [[+(-a)]] = [[b]]$ ou $x [[+(-a)]] = -[[b]]$.", "Então $x = [[a+b]]$ ou $x = [[a-b]]$."],
        { vars: "a = -4..6 ≠ 0\nb = 1..6", hint: "Os números a uma distância de $[[b]]$ do $[[a]]$ ficam um de cada lado." },
      ),
    },
  ],
};

const inequacoes: Lesson = {
  id: "inequacoes", area: "functions", kind: "roteiro", theme: "funcoes", grades: [1], bncc: ["EM13MAT302", "EM13MAT402"],
  title: "Estudo do sinal e inequações do 2º grau",
  summary: "Onde a parábola fica acima ou abaixo do eixo x",
  steps: [
    {
      title: "O sinal pelo gráfico",
      text: [
        "Para $f(x) = x^2 - x - 6$, as raízes são $-2$ e $3$.",
        "Como a concavidade é para cima, $f(x) < 0$ **entre** as raízes e $f(x) > 0$ **fora** delas.",
      ],
      scene: fn(["y = x² - x - 6"], view(0.5, -2, 40)),
    },
    {
      title: "Resolvendo a inequação",
      text: [
        "$x^2 - x - 6 < 0 \\iff -2 < x < 3$.",
        "Passos: (1) ache as raízes; (2) veja a concavidade; (3) leia no gráfico onde a curva está acima ou abaixo do eixo.",
      ],
    },
    {
      title: "Sua vez: conjunto solução",
      question: q(
        "Qual é o conjunto solução de $x^2 - 5x + 4 \\le 0$?",
        choice(0, "$1 \\le x \\le 4$", "$x \\le 1$ ou $x \\ge 4$", "$-4 \\le x \\le -1$", "$x \\ge 4$"),
        ["Raízes: $x = 1$ e $x = 4$. Concavidade para cima.", "A parábola fica abaixo do eixo (ou sobre ele) entre as raízes: $1 \\le x \\le 4$."],
      ),
      reveal: fn(["y = x² - 5x + 4"], view(2.5, -1, 45)),
    },
    {
      title: "Sua vez: quantos inteiros?",
      question: q(
        "Quantos números inteiros satisfazem $(x [[+(-a)]])(x [[+(-b)]]) < 0$?",
        n("d - 1"),
        ["Raízes $[[a]]$ e $[[b]]$; o produto é negativo entre elas: $[[a]] < x < [[b]]$.", "Inteiros de $[[a+1]]$ a $[[b-1]]$: são $[[d-1]]$."],
        { vars: "a = -5..2 ≠ 0\nd = 3..8\nb = a + d" },
      ),
    },
    { title: "Mais uma: raízes", exercise: "quad-raizes" },
  ],
};

const polinomios: Lesson = {
  id: "polinomios", area: "functions", kind: "roteiro", theme: "algebra", grades: [3], bncc: ["EM13MAT302"],
  title: "Polinômios: raízes, multiplicidade e gráfico",
  summary: "Forma fatorada, comportamento nas pontas e relações de Girard",
  steps: [
    {
      title: "Raízes na forma fatorada",
      text: [
        "Em $P(x) = (x + 2)(x - 1)(x - 3)$, cada fator zera numa raiz: $-2$, $1$ e $3$.",
        "Um polinômio de grau $n$ tem **no máximo $n$ raízes reais**.",
      ],
      scene: fn(["y = (x + 2)(x - 1)(x - 3)/2"], view(0.5, 0, 45)),
    },
    {
      title: "Multiplicidade",
      text: [
        "Em $(x - 1)^2(x + 2)$ a raiz 1 é **dupla**: o gráfico só encosta no eixo e volta.",
        "Raiz simples: o gráfico **atravessa** o eixo. Raiz dupla: **tangencia**.",
      ],
      scene: fn(["y = (x - 1)²(x + 2)/2"], view(0, 0, 50)),
    },
    {
      title: "Relações de Girard",
      text: [
        "Para $ax^3 + bx^2 + cx + d$ com raízes $r_1, r_2, r_3$:",
        "$r_1 + r_2 + r_3 = -\\dfrac{b}{a}$ e $r_1 r_2 r_3 = -\\dfrac{d}{a}$.",
      ],
    },
    {
      title: "Sua vez: raízes",
      question: q(
        "Quais são as raízes de $P(x) = x^3 - 6x^2 + 11x - 6$? (Dica: 1 é raiz.)",
        set("1", "2", "3"),
        ["Dividindo por $(x - 1)$: $x^2 - 5x + 6$.", "Raízes de $x^2 - 5x + 6$: 2 e 3.", "Raízes: 1, 2 e 3."],
        { hint: "Divida $P(x)$ por $(x - 1)$ com Briot-Ruffini." },
      ),
      reveal: fn(["y = x³ - 6x² + 11x - 6"], view(2, 0, 70)),
    },
    {
      title: "Sua vez: Girard",
      question: q(
        "Qual é a soma das raízes de $[[a]]x^3 [[+b]]x^2 + x - 7 = 0$?",
        n("-b/a"),
        ["Soma $= -\\dfrac{b}{a} = -\\dfrac{[[b]]}{[[a]]} = [[-b/a]]$."],
        { vars: "a = {1; 2; 4; 5}\nb = -9..9 ≠ 0" },
      ),
    },
  ],
};

/* ================================================================== */
/* Matemática financeira e sequências                                  */
/* ================================================================== */

const juros: Lesson = {
  id: "juros", area: "functions", kind: "roteiro", theme: "financeira", grades: [1, 2], bncc: ["EM13MAT303", "EM13MAT203", "EM13MAT304"],
  title: "Juros simples e compostos",
  summary: "Crescimento linear contra crescimento exponencial",
  steps: [
    {
      title: "Juros simples",
      text: [
        "Nos juros simples, os juros de cada mês são calculados sempre sobre o **capital inicial**.",
        "$M = C(1 + i \\cdot t)$. Com R\\$ 1.000 a 10% ao mês, o montante cresce R\\$ 100 por mês: uma **reta**.",
        "No gráfico, os valores estão em milhares de reais e $x$ é o tempo em meses.",
      ],
      scene: fn(["y = 1 + 0,1x"], view(8, 2, 45)),
    },
    {
      title: "Juros compostos",
      text: [
        "Nos compostos, os juros de cada mês entram no cálculo do mês seguinte (**juros sobre juros**).",
        "$M = C(1 + i)^t$: o gráfico é uma **exponencial**. No começo as duas curvas quase coincidem; depois a exponencial dispara.",
      ],
      scene: fn(["y = 1 + 0,1x", "y = 1,1^x"], view(8, 2, 45)),
      note: "Pergunte à turma em que mês a diferença passa de R$ 500 (perto do 12º mês).",
    },
    {
      title: "Sua vez: juros simples",
      question: q(
        "Qual é o montante de R\\$ [[C]] aplicados a juros simples de [[j]]% ao mês durante [[t]] meses?",
        n("C*(1 + j/100*t)"),
        ["$M = C(1 + it) = [[C]] \\cdot (1 + [[j/100]] \\cdot [[t]])$", "$M = [[C*(1 + j/100*t)]]$ reais."],
        { vars: "C = {500; 1000; 2000; 5000}\nj = {1; 2; 3; 5}\nt = 2..12" },
      ),
    },
    {
      title: "Sua vez: juros compostos",
      question: q(
        "Qual é o montante de R\\$ [[C]] aplicados a juros compostos de [[j]]% ao mês durante [[t]] meses? (Arredonde aos centavos.)",
        n("C*(1 + j/100)^t"),
        ["$M = C(1 + i)^t = [[C]] \\cdot [[1 + j/100]]^{[[t]]}$", "$M \\approx [[C*(1 + j/100)^t]]$ reais."],
        { vars: "C = {1000; 2000; 5000}\nj = {2; 5; 10}\nt = 2..3" },
      ),
    },
    {
      title: "Sua vez: comparando",
      question: q(
        "Uma dívida de R\\$ 1.000 a juros compostos de 10% ao mês fica sem pagar por 2 meses. Quanto ela custa **a mais** do que custaria a juros simples?",
        n("10"),
        ["Compostos: $1000 \\cdot 1{,}1^2 = 1210$.", "Simples: $1000 \\cdot (1 + 0{,}1 \\cdot 2) = 1200$.", "Diferença: R\\$ 10 (os juros sobre os juros do 1º mês)."],
      ),
    },
  ],
};

const progressoes: Lesson = {
  id: "pa-pg", area: "functions", kind: "roteiro", theme: "algebra", grades: [1], bncc: ["EM13MAT507", "EM13MAT508"],
  title: "Progressões: PA e PG como funções",
  summary: "Termo geral, soma da PA e a ligação com funções afim e exponencial",
  steps: [
    {
      title: "Progressão aritmética",
      text: [
        "Na PA $(3, 5, 7, 9, \\dots)$ cada termo é o anterior **mais** a razão $r = 2$.",
        "Cada barra é um termo: as alturas sobem sempre o mesmo tanto.",
      ],
      scene: { module: "stats", mode: "analise", data: "1:3 2:5 3:7 4:9 5:11 6:13", title: "Termos da PA", options: { chart: "barras", ...none } },
    },
    {
      title: "PA é função afim",
      text: [
        "Termo geral: $a_n = a_1 + (n - 1)r$. Aqui: $a_n = 3 + 2(n - 1) = 2n + 1$.",
        "É a função afim $f(x) = 2x + 1$ olhada só nos inteiros positivos: os termos ficam **sobre uma reta**.",
      ],
      scene: fn(["y = 2x + 1"], view(3, 6, 40)),
    },
    {
      title: "Soma da PA",
      text: [
        "Somando o primeiro com o último, o segundo com o penúltimo... todos os pares dão o mesmo valor.",
        "$S_n = \\dfrac{(a_1 + a_n)\\, n}{2}$. Exemplo: $1 + 2 + \\dots + 100 = \\dfrac{101 \\cdot 100}{2} = 5050$.",
      ],
    },
    {
      title: "Sua vez: termo da PA",
      question: q(
        "Numa PA, $a_1 = [[a]]$ e a razão é $[[r]]$. Qual é o termo $a_{[[k]]}$?",
        n("a + (k - 1)*r"),
        ["$a_{[[k]]} = a_1 + ([[k]] - 1)r = [[a]] + [[k-1]] \\cdot ([[r]]) = [[a + (k-1)*r]]$"],
        { vars: "a = -10..20\nr = -6..9 ≠ 0\nk = 10..40" },
      ),
    },
    {
      title: "Progressão geométrica",
      text: [
        "Na PG $(2, 6, 18, 54, \\dots)$ cada termo é o anterior **vezes** a razão $q = 3$.",
        "$a_n = a_1 \\cdot q^{n-1}$: é uma **exponencial** de domínio discreto. As barras crescem cada vez mais rápido.",
      ],
      scene: { module: "stats", mode: "analise", data: "1:2 2:6 3:18 4:54 5:162", title: "Termos da PG", options: { chart: "barras", ...none } },
    },
    {
      title: "Sua vez: termo da PG",
      question: q(
        "Numa PG, $a_1 = [[a]]$ e $q = [[r]]$. Qual é o termo $a_{[[k]]}$?",
        n("a*r^(k - 1)"),
        ["$a_{[[k]]} = [[a]] \\cdot [[r]]^{[[k-1]]} = [[a*r^(k-1)]]$"],
        { vars: "a = 1..5\nr = {2; 3}\nk = 4..7" },
      ),
    },
    {
      title: "Sua vez: soma da PA",
      question: q(
        "Quanto vale a soma $1 + 2 + 3 + \\dots + [[m]]$?",
        n("m*(m + 1)/2"),
        ["$S = \\dfrac{(1 + [[m]]) \\cdot [[m]]}{2} = [[m*(m+1)/2]]$"],
        { vars: "m = {20; 30; 40; 50; 60; 80; 200}" },
      ),
    },
  ],
};

const logs: Lesson = {
  id: "log-aplicacoes", area: "functions", kind: "roteiro", theme: "funcoes", grades: [1], bncc: ["EM13MAT305", "EM13MAT403"],
  title: "Logaritmos no mundo real: pH, terremotos e som",
  summary: "Escalas logarítmicas e propriedades dos logaritmos",
  steps: [
    {
      title: "Por que escalas logarítmicas",
      text: [
        "Grandezas que variam de 0,0000001 até 10.000.000 não cabem numa régua comum. O logaritmo **conta zeros**: $\\log 1000 = 3$.",
        "O gráfico de $y = \\log x$ sobe cada vez mais devagar: multiplicar $x$ por 10 só soma 1 em $y$.",
      ],
      scene: fn(["y = log(x)"], view(5, 0.5, 60)),
    },
    {
      title: "pH",
      text: [
        "$\\text{pH} = -\\log[\\text{H}^+]$. Uma solução com $[\\text{H}^+] = 10^{-3}$ mol/L tem pH 3 (ácida).",
        "Cada ponto a menos no pH significa **10 vezes** mais acidez.",
      ],
    },
    {
      title: "Escala Richter",
      text: [
        "Na escala Richter, cada grau a mais significa uma amplitude de onda **10 vezes** maior.",
        "Um terremoto de magnitude 7 tem amplitude $10^{7-5} = 100$ vezes a de um de magnitude 5.",
      ],
    },
    {
      title: "Sua vez: pH",
      question: q(
        "Qual é o pH de uma solução com $[\\text{H}^+] = 10^{-[[k]]}$ mol/L?",
        n("k"),
        ["$\\text{pH} = -\\log 10^{-[[k]]} = -(-[[k]]) = [[k]]$"],
        { vars: "k = 2..12" },
      ),
    },
    {
      title: "Sua vez: Richter",
      question: q(
        "Quantas vezes a amplitude de um terremoto de magnitude [[m+d]] é maior que a de um de magnitude [[m]]?",
        n("10^d"),
        ["A diferença é de $[[d]]$ graus: $10^{[[d]]} = [[10^d]]$ vezes."],
        { vars: "m = 3..5\nd = 1..3" },
      ),
    },
    {
      title: "Propriedades",
      text: [
        "$\\log(ab) = \\log a + \\log b$, $\\quad \\log\\dfrac{a}{b} = \\log a - \\log b$, $\\quad \\log a^k = k \\log a$.",
        "Com $\\log 2 \\approx 0{,}30$ e $\\log 3 \\approx 0{,}48$: $\\log 6 = \\log 2 + \\log 3 \\approx 0{,}78$.",
      ],
    },
    {
      title: "Sua vez: propriedades",
      question: q(
        "Sabendo que $\\log 2 \\approx 0{,}30$, quanto vale $\\log 8$ aproximadamente?",
        n("0.9"),
        ["$\\log 8 = \\log 2^3 = 3 \\log 2 \\approx 3 \\cdot 0{,}30 = 0{,}90$"],
      ),
    },
    { title: "Mais uma: logaritmo", exercise: "logaritmo" },
  ],
};

/* ================================================================== */
/* Trigonometria                                                       */
/* ================================================================== */

const trigTriangulo: Lesson = {
  id: "trig-triangulo", area: "geometry", kind: "roteiro", theme: "trigonometria", grades: [1], bncc: ["EM13MAT308"],
  title: "Trigonometria no triângulo retângulo",
  summary: "Seno, cosseno, tangente e os ângulos notáveis",
  steps: [
    {
      title: "Catetos e hipotenusa",
      text: [
        "Olhando para o ângulo $\\alpha$: o lado **oposto** fica de frente para ele, o **adjacente** encosta nele, e a **hipotenusa** fica de frente para o ângulo reto.",
      ],
      scene: {
        module: "geometry", view: view(2.5, 1.5, 70), measures: true,
        build: () => {
          const g = geo();
          const A = g.pt("A", 0, 0), B = g.pt("B", 4, 0), C = g.pt("C", 4, 3);
          g.put("adjacente", g.P[2], { type: "segment", a: A, b: B });
          g.put("oposto", g.P[3], { type: "segment", a: B, b: C });
          g.put("hipotenusa", g.P[1], { type: "segment", a: A, b: C });
          g.put("α", g.P[4], { type: "angle", a: B, vertex: A, c: C });
          return g.objs;
        },
      },
    },
    {
      title: "As razões",
      text: [
        "$\\operatorname{sen}\\alpha = \\dfrac{\\text{oposto}}{\\text{hipotenusa}}$, $\\quad \\cos\\alpha = \\dfrac{\\text{adjacente}}{\\text{hipotenusa}}$, $\\quad \\operatorname{tg}\\alpha = \\dfrac{\\text{oposto}}{\\text{adjacente}}$.",
        "No triângulo 3-4-5: $\\operatorname{sen}\\alpha = 0{,}6$, $\\cos\\alpha = 0{,}8$ e $\\operatorname{tg}\\alpha = 0{,}75$. Arraste $C$ e veja o ângulo mudar.",
      ],
    },
    {
      title: "Ângulos notáveis",
      text: [
        "$\\operatorname{sen} 30^\\circ = \\dfrac{1}{2}$, $\\operatorname{sen} 45^\\circ = \\dfrac{\\sqrt{2}}{2}$, $\\operatorname{sen} 60^\\circ = \\dfrac{\\sqrt{3}}{2}$.",
        "Os cossenos são os mesmos valores em ordem inversa. $\\operatorname{tg} 45^\\circ = 1$.",
      ],
    },
    {
      title: "Sua vez: rampa",
      question: q(
        "Uma rampa de [[L]] m de comprimento faz um ângulo de 30° com o chão. A que altura ela chega, em metros?",
        n("L/2"),
        ["A rampa é a hipotenusa e a altura é o cateto oposto ao ângulo de 30°.", "$h = [[L]] \\cdot \\operatorname{sen} 30^\\circ = [[L]] \\cdot \\dfrac{1}{2} = [[L/2]]$ m."],
        { vars: "L = 3..20" },
      ),
    },
    {
      title: "Sua vez: altura do prédio",
      question: q(
        "De um ponto a [[d]] m de um prédio, vê-se o topo sob um ângulo de 60° com a horizontal. Qual é a altura do prédio? (Use $\\sqrt{3} \\approx 1{,}73$.)",
        n("d*1.73", 0.3),
        ["$\\operatorname{tg} 60^\\circ = \\dfrac{h}{[[d]]}$", "$h = [[d]] \\cdot \\sqrt{3} \\approx [[d*1.73]]$ m."],
        { vars: "d = 5..30" },
      ),
    },
    { title: "Mais uma: Pitágoras", exercise: "pitagoras" },
  ],
};

const ciclo: Lesson = {
  id: "ciclo", area: "functions", kind: "roteiro", theme: "trigonometria", grades: [2], bncc: ["EM13MAT306"],
  title: "Ciclo trigonométrico: seno e cosseno de qualquer ângulo",
  summary: "Radianos, quadrantes, sinais e redução ao 1º quadrante",
  steps: [
    {
      title: "O círculo de raio 1",
      text: [
        "No ciclo trigonométrico, um ângulo $\\theta$ marca um ponto $P$ na circunferência de raio 1.",
        "O **cosseno** é a coordenada $x$ de $P$ e o **seno** é a coordenada $y$. Aqui $\\theta = 50^\\circ$.",
      ],
      scene: {
        module: "geometry", view: view(0.3, 0.3, 190), measures: true,
        build: () => {
          const g = geo();
          const c = Math.cos((50 * Math.PI) / 180), s = Math.sin((50 * Math.PI) / 180);
          const O = g.pt("O", 0, 0, g.P[7]), U = g.pt("U", 1, 0, g.P[7]);
          const Pp = g.pt("P", +c.toFixed(4), +s.toFixed(4));
          const X = g.pt("cos θ", +c.toFixed(4), 0, g.P[2]), Y = g.pt("sen θ", 0, +s.toFixed(4), g.P[3]);
          g.put("ciclo", g.P[5], { type: "circle", center: O, through: U });
          g.put("r", g.P[1], { type: "segment", a: O, b: Pp });
          g.put("x", g.P[2], { type: "segment", a: Pp, b: X });
          g.put("y", g.P[3], { type: "segment", a: Pp, b: Y });
          g.put("θ", g.P[4], { type: "angle", a: U, vertex: O, c: Pp });
          return g.objs;
        },
      },
    },
    {
      title: "Radianos",
      text: [
        "Uma volta completa mede $360^\\circ = 2\\pi$ rad. Então $180^\\circ = \\pi$ rad, $90^\\circ = \\dfrac{\\pi}{2}$ e $60^\\circ = \\dfrac{\\pi}{3}$.",
        "Para converter: $\\text{rad} = \\text{graus} \\cdot \\dfrac{\\pi}{180}$.",
      ],
    },
    {
      title: "Desenrolando o ciclo",
      text: [
        "Andando no ciclo e anotando a altura de $P$, obtemos o gráfico de $y = \\operatorname{sen} x$. A coordenada $x$ de $P$ dá $y = \\cos x$.",
        "Os dois oscilam entre $-1$ e $1$ e se repetem a cada $2\\pi$.",
      ],
      scene: fn(["y = sen(x)", "y = cos(x)"], view(3, 0, 55)),
    },
    {
      title: "Sinais nos quadrantes",
      text: [
        "Seno positivo no 1º e 2º quadrantes (P acima do eixo). Cosseno positivo no 1º e 4º (P à direita).",
        "Redução: $\\operatorname{sen} 150^\\circ = \\operatorname{sen} 30^\\circ = \\dfrac{1}{2}$ e $\\cos 120^\\circ = -\\cos 60^\\circ = -\\dfrac{1}{2}$.",
      ],
    },
    {
      title: "Sua vez: radianos",
      question: q(
        "Quanto mede, em graus, o ângulo de $\\dfrac{[[k]]\\pi}{[[d]]}$ rad?",
        n("180*k/d"),
        ["$\\dfrac{[[k]]\\pi}{[[d]]} \\cdot \\dfrac{180^\\circ}{\\pi} = [[180*k/d]]^\\circ$"],
        { vars: "d = {3; 4; 6}\nk = {1; 5; 7}" },
      ),
    },
    {
      title: "Sua vez: sinais",
      question: q(
        "Em que quadrante o seno é positivo e o cosseno é negativo?",
        choice(1, "1º quadrante", "2º quadrante", "3º quadrante", "4º quadrante"),
        ["Seno positivo: $P$ acima do eixo $x$ (1º ou 2º).", "Cosseno negativo: $P$ à esquerda do eixo $y$ (2º ou 3º).", "Os dois juntos: **2º quadrante**."],
      ),
    },
    {
      title: "Sua vez: redução",
      question: q(
        "Quanto vale $\\cos 240^\\circ$?",
        n("-1/2"),
        ["$240^\\circ = 180^\\circ + 60^\\circ$ está no 3º quadrante, onde o cosseno é negativo.", "$\\cos 240^\\circ = -\\cos 60^\\circ = -\\dfrac{1}{2}$"],
      ),
    },
  ],
};

const leis: Lesson = {
  id: "leis-senos-cossenos", area: "geometry", kind: "roteiro", theme: "trigonometria", grades: [2], bncc: ["EM13MAT308"], level: "vestibular",
  title: "Lei dos senos e lei dos cossenos",
  summary: "Resolvendo triângulos quaisquer",
  steps: [
    {
      title: "Triângulos sem ângulo reto",
      text: [
        "Pitágoras só vale no triângulo retângulo. Para triângulos quaisquer, usamos duas leis.",
        "Convenção: o lado $a$ fica de frente para o ângulo $A$, e assim por diante.",
      ],
      scene: {
        module: "geometry", view: view(2.5, 1.8, 65), measures: true,
        build: () => {
          const g = geo();
          const A = g.pt("A", 0, 0), B = g.pt("B", 5, 0), C = g.pt("C", 1.5, 3.5);
          g.put("c", g.P[1], { type: "segment", a: A, b: B });
          g.put("a", g.P[2], { type: "segment", a: B, b: C });
          g.put("b", g.P[3], { type: "segment", a: C, b: A });
          g.put("Â", g.P[4], { type: "angle", a: B, vertex: A, c: C });
          return g.objs;
        },
      },
    },
    {
      title: "Lei dos cossenos",
      text: [
        "$a^2 = b^2 + c^2 - 2bc\\cos A$.",
        "Use quando conhece **dois lados e o ângulo entre eles** (ou os três lados). Se $A = 90^\\circ$, vira Pitágoras.",
      ],
    },
    {
      title: "Sua vez: lei dos cossenos",
      question: q(
        "Num triângulo, $b = [[b]]$, $c = [[c]]$ e o ângulo entre eles mede $60^\\circ$. Quanto mede o lado $a$?",
        n("sqrt(b^2 + c^2 - b*c)"),
        ["$a^2 = [[b]]^2 + [[c]]^2 - 2 \\cdot [[b]] \\cdot [[c]] \\cdot \\dfrac{1}{2} = [[b^2 + c^2 - b*c]]$", "$a = \\sqrt{[[b^2 + c^2 - b*c]]} \\approx [[sqrt(b^2 + c^2 - b*c)]]$"],
        { vars: "b = 3..9\nc = 3..9", hint: "$\\cos 60^\\circ = \\dfrac{1}{2}$" },
      ),
    },
    {
      title: "Lei dos senos",
      text: [
        "$\\dfrac{a}{\\operatorname{sen} A} = \\dfrac{b}{\\operatorname{sen} B} = \\dfrac{c}{\\operatorname{sen} C} = 2R$, em que $R$ é o raio da circunferência circunscrita.",
        "Use quando conhece **um lado e o ângulo oposto** a ele.",
      ],
    },
    {
      title: "Sua vez: raio circunscrito",
      question: q(
        "Num triângulo, o lado oposto ao ângulo de $30^\\circ$ mede [[a]] cm. Qual é o raio da circunferência circunscrita?",
        n("a"),
        ["$\\dfrac{[[a]]}{\\operatorname{sen} 30^\\circ} = 2R \\Rightarrow \\dfrac{[[a]]}{1/2} = 2R$", "$2R = [[2*a]] \\Rightarrow R = [[a]]$ cm."],
        { vars: "a = 2..15" },
      ),
    },
    {
      title: "Sua vez: lei dos senos",
      question: q(
        "Num triângulo, $A = 45^\\circ$, $B = 30^\\circ$ e $b = [[b]]$. Quanto mede $a$?",
        n("b*sqrt(2)"),
        ["$\\dfrac{a}{\\operatorname{sen} 45^\\circ} = \\dfrac{[[b]]}{\\operatorname{sen} 30^\\circ}$", "$a = [[b]] \\cdot \\dfrac{\\sqrt{2}/2}{1/2} = [[b]]\\sqrt{2} \\approx [[b*sqrt(2)]]$"],
        { vars: "b = 2..12" },
      ),
    },
  ],
};

const periodicos: Lesson = {
  id: "periodicos", area: "functions", kind: "roteiro", theme: "trigonometria", grades: [2], bncc: ["EM13MAT306"],
  title: "Fenômenos periódicos: marés e roda-gigante",
  summary: "Modelos do tipo y = a + b·cos(cx) e como ler cada parâmetro",
  steps: [
    {
      title: "A maré",
      text: [
        "A altura da maré num porto é $h(t) = 2 + 1{,}5\\cos\\left(\\dfrac{\\pi t}{6}\\right)$ metros, com $t$ em horas.",
        "Ela oscila em torno de 2 m, sobe até 3,5 m e desce até 0,5 m, repetindo-se a cada 12 horas.",
      ],
      scene: fn(["y = 2 + 1,5·cos(π·x/6)"], view(12, 2, 32)),
    },
    {
      title: "O que cada parâmetro faz",
      text: [
        "Em $y = a + b\\cos(cx)$: $a$ é o **nível médio**, $|b|$ é a **amplitude** e o **período** é $\\dfrac{2\\pi}{c}$.",
        "Máximo: $a + |b|$. Mínimo: $a - |b|$. Mexa nos parâmetros pelo painel.",
      ],
      scene: fn(["y = a + b·cos(c·x)"], view(6, 2, 40), { a: 2, b: { value: 1, min: 0.5, max: 2.5, playing: true }, c: 0.8 }),
    },
    {
      title: "Sua vez: altura máxima",
      question: q(
        "A altura de uma cadeira de roda-gigante é $h(t) = [[a]] - [[b]]\\cos\\left(\\dfrac{\\pi t}{[[m]]}\\right)$ metros. Qual é a altura máxima?",
        n("a + b"),
        ["O cosseno varia de $-1$ a $1$. O máximo acontece quando $\\cos = -1$:", "$h_{max} = [[a]] + [[b]] = [[a+b]]$ m."],
        { vars: "b = 5..15\na = b + 1..b + 3\nm = {2; 3; 5}" },
      ),
    },
    {
      title: "Sua vez: período",
      question: q(
        "Qual é o período, em minutos, da roda-gigante $h(t) = [[a]] - [[b]]\\cos\\left(\\dfrac{\\pi t}{[[m]]}\\right)$, com $t$ em minutos?",
        n("2*m"),
        ["Período $= \\dfrac{2\\pi}{\\pi/[[m]]} = [[2*m]]$ minutos (o tempo de uma volta)."],
        { vars: "b = 5..15\na = 18\nm = {2; 3; 5; 10}" },
      ),
    },
    { title: "Mais uma: amplitude e período", exercise: "trig" },
  ],
};

/* ================================================================== */
/* Geometria plana e analítica                                         */
/* ================================================================== */

const semelhanca: Lesson = {
  id: "semelhanca", area: "geometry", kind: "roteiro", theme: "plana", grades: [1], bncc: ["EM13MAT308", "EM13MAT105"],
  title: "Semelhança de triângulos e teorema de Tales",
  summary: "Paralelas, proporções e o truque da sombra",
  steps: [
    {
      title: "Uma paralela corta o triângulo",
      text: [
        "Traçando por $D$ uma paralela ao lado $BC$, formamos o triângulo $ADE$, **semelhante** a $ABC$: mesmos ângulos, lados proporcionais.",
        "Arraste $D$ ou os vértices: as razões $\\dfrac{AD}{AB}$ e $\\dfrac{AE}{AC}$ continuam iguais.",
      ],
      scene: {
        module: "geometry", view: view(3, 2, 60), measures: true,
        build: () => {
          const g = geo();
          const A = g.pt("A", 0, 0), B = g.pt("B", 6, 0), C = g.pt("C", 2, 4);
          const AB = g.put("AB", g.P[1], { type: "segment", a: A, b: B });
          const BC = g.put("BC", g.P[1], { type: "segment", a: B, b: C });
          const AC = g.put("AC", g.P[1], { type: "segment", a: A, b: C });
          void AB;
          const D = g.pt("D", 4, 0, g.P[3]);
          const r = g.put("r", g.P[3], { type: "parallel", line: BC, through: D });
          g.put("E", g.P[3], { type: "intersection", a: r, b: AC, index: 0 });
          return g.objs;
        },
      },
    },
    {
      title: "Teorema de Tales",
      text: [
        "Um feixe de retas paralelas cortado por duas transversais determina segmentos **proporcionais**.",
        "$\\dfrac{AD}{DB} = \\dfrac{AE}{EC}$",
      ],
    },
    {
      title: "Medindo com sombras",
      text: [
        "Ao mesmo tempo, os raios de sol chegam paralelos. Uma vara e um prédio formam triângulos semelhantes com suas sombras:",
        "$\\dfrac{\\text{altura do prédio}}{\\text{sombra do prédio}} = \\dfrac{\\text{altura da vara}}{\\text{sombra da vara}}$",
      ],
    },
    {
      title: "Sua vez: sombra",
      question: q(
        "Uma vara de [[v]] m projeta uma sombra de [[s]] m. No mesmo instante, a sombra de um prédio mede [[S]] m. Qual é a altura do prédio?",
        n("v*S/s"),
        ["$\\dfrac{h}{[[S]]} = \\dfrac{[[v]]}{[[s]]}$", "$h = \\dfrac{[[v]] \\cdot [[S]]}{[[s]]} = [[v*S/s]]$ m."],
        { vars: "v = {1; 2; 3}\ns = {2; 4; 5}\nS = 10..40 passo 2" },
      ),
    },
    {
      title: "Sua vez: Tales",
      question: q(
        "Duas transversais cortam três retas paralelas. Numa delas os segmentos medem [[p]] e [[r]]; na outra, o segmento correspondente ao primeiro mede [[x1]]. Quanto mede o segundo?",
        n("r*x1/p"),
        ["$\\dfrac{[[p]]}{[[r]]} = \\dfrac{[[x1]]}{x}$", "$x = \\dfrac{[[r]] \\cdot [[x1]]}{[[p]]} = [[r*x1/p]]$"],
        { vars: "p = {2; 3; 4; 5}\nr = 3..9\nx1 = p*2" },
      ),
    },
  ],
};

const areas: Lesson = {
  id: "areas", area: "geometry", kind: "roteiro", theme: "plana", grades: [1], bncc: ["EM13MAT307", "EM13MAT201"],
  title: "Áreas de figuras planas",
  summary: "Recortar e remontar: do retângulo ao trapézio e ao hexágono",
  steps: [
    {
      title: "Paralelogramo vira retângulo",
      text: [
        "Recortando o triângulo da ponta e colando do outro lado, o paralelogramo vira um **retângulo** de mesma base e altura.",
        "Por isso $A = b \\cdot h$ (e não base vezes o lado inclinado).",
      ],
      scene: {
        module: "geometry", view: view(3.5, 1.5, 60), measures: true,
        build: () => {
          const g = geo();
          const A = g.pt("A", 0, 0), B = g.pt("B", 5, 0), C = g.pt("C", 7, 3), D = g.pt("D", 2, 3);
          g.put("pol1", g.P[1], { type: "polygon", points: [A, B, C, D] });
          const H = g.pt("H", 2, 0, g.P[7]);
          g.put("h", g.P[3], { type: "segment", a: D, b: H });
          return g.objs;
        },
      },
    },
    {
      title: "Triângulo e trapézio",
      text: [
        "Dois triângulos iguais formam um paralelogramo: $A_\\triangle = \\dfrac{b \\cdot h}{2}$.",
        "Dois trapézios iguais, um deles virado, também: $A = \\dfrac{(B + b) \\cdot h}{2}$.",
      ],
      scene: {
        module: "geometry", view: view(3.5, 1.5, 60), measures: true,
        build: () => {
          const g = geo();
          const A = g.pt("A", 0, 0), B = g.pt("B", 7, 0), C = g.pt("C", 5, 3), D = g.pt("D", 1, 3);
          g.put("trapézio", g.P[2], { type: "polygon", points: [A, B, C, D] });
          return g.objs;
        },
      },
    },
    {
      title: "Sua vez: trapézio",
      question: q(
        "Um terreno tem forma de trapézio com bases de [[B]] m e [[b]] m e altura de [[h]] m. Qual é a área, em m²?",
        n("(B + b)*h/2"),
        ["$A = \\dfrac{([[B]] + [[b]]) \\cdot [[h]]}{2} = [[(B + b)*h/2]]$ m²"],
        { vars: "b = 4..12\nB = b + 2..b + 10\nh = 3..15" },
      ),
    },
    {
      title: "Hexágono regular",
      text: [
        "O hexágono regular de lado $\\ell$ se divide em **6 triângulos equiláteros**.",
        "Cada um tem área $\\dfrac{\\ell^2\\sqrt{3}}{4}$, então $A = \\dfrac{3\\ell^2\\sqrt{3}}{2}$.",
      ],
      scene: {
        module: "geometry", view: view(1, 1.7, 75),
        build: () => {
          const g = geo();
          const A = g.pt("A", 0, 0), B = g.pt("B", 2, 0);
          const vs = [A, B];
          "CDEF".split("").forEach((l, i) => vs.push(g.put(l, g.P[7], { type: "regvertex", a: A, b: B, n: 6, k: i + 3 })));
          g.put("hex", g.P[5], { type: "polygon", points: vs });
          const O = g.put("O", g.P[3], { type: "midpoint", a: A, b: vs[3] });
          vs.forEach((v, i) => g.put(`t${i}`, g.P[3], { type: "segment", a: O, b: v }));
          return g.objs;
        },
      },
    },
    {
      title: "Sua vez: hexágono",
      question: q(
        "Qual é a área de um hexágono regular de lado [[l]] cm? (Use $\\sqrt{3} \\approx 1{,}73$.)",
        n("3*l^2*1.73/2", 0.5),
        ["$A = \\dfrac{3 \\cdot [[l]]^2 \\cdot \\sqrt{3}}{2} \\approx \\dfrac{3 \\cdot [[l^2]] \\cdot 1{,}73}{2} \\approx [[3*l^2*1.73/2]]$ cm²"],
        { vars: "l = 2..10" },
      ),
    },
    { title: "Mais uma: área do triângulo", exercise: "area-triangulo" },
    { title: "Mais uma: círculo", exercise: "circulo" },
  ],
};

const regulares: Lesson = {
  id: "poligonos-regulares", area: "geometry", kind: "roteiro", theme: "plana", grades: [1], bncc: ["EM13MAT505", "EM13MAT506"],
  title: "Polígonos regulares e ladrilhamentos",
  summary: "Quais polígonos cobrem o plano e como área e perímetro crescem",
  steps: [
    {
      title: "Encaixando em volta de um ponto",
      text: [
        "Para ladrilhar o plano com um único polígono regular, os ângulos que se encontram num vértice precisam somar **360°**.",
        "Hexágonos: $3 \\cdot 120^\\circ = 360^\\circ$. Por isso os favos das abelhas são hexagonais.",
      ],
      scene: {
        module: "geometry", view: view(0, 0, 55),
        build: () => {
          const g = geo();
          const O = g.pt("O", 0, 0, g.P[7]);
          const dirs = [0, 120, 240].map((d) => (d * Math.PI) / 180);
          dirs.forEach((t, i) => {
            const B = g.pt(`B${i + 1}`, +(2 * Math.cos(t)).toFixed(4), +(2 * Math.sin(t)).toFixed(4), g.P[7]);
            const vs = [O, B];
            for (let k = 3; k <= 6; k++) vs.push(g.put("", g.P[7], { type: "regvertex", a: O, b: B, n: 6, k }));
            g.put(`hex${i + 1}`, g.P[[1, 2, 5][i]], { type: "polygon", points: vs });
          });
          return g.objs;
        },
      },
    },
    {
      title: "Quem ladrilha",
      text: [
        "O ângulo interno precisa dividir 360°: triângulo (60°), quadrado (90°) e hexágono (120°) funcionam.",
        "O pentágono (108°) não: $360 \\div 108$ não é inteiro, e sobra um buraco.",
      ],
    },
    {
      title: "Sua vez: ângulo interno",
      question: q(
        "Quanto mede o ângulo interno de um polígono regular de [[k]] lados?",
        n("180*(k - 2)/k"),
        ["$a_i = \\dfrac{(n - 2) \\cdot 180^\\circ}{n} = \\dfrac{[[k-2]] \\cdot 180^\\circ}{[[k]]} = [[180*(k-2)/k]]^\\circ$"],
        { vars: "k = {5; 8; 9; 10; 12; 15; 18; 20}" },
      ),
    },
    {
      title: "Sua vez: ladrilhamento",
      question: q(
        "Qual destes polígonos regulares **sozinho** ladrilha o plano?",
        choice(2, "Pentágono", "Octógono", "Hexágono", "Decágono"),
        ["Ângulos internos: pentágono 108°, octógono 135°, hexágono 120°, decágono 144°.", "Só 120° divide 360° (3 hexágonos por vértice)."],
      ),
    },
    {
      title: "Perímetro e área quando o lado cresce",
      text: [
        "Num quadrado de lado $x$, o perímetro $4x$ cresce **linearmente** e a área $x^2$ cresce **quadraticamente**.",
        "Dobrar o lado dobra o perímetro, mas **quadruplica** a área.",
      ],
      scene: fn(["P(x) = 4x", "A(x) = x²"], view(3, 6, 40)),
    },
    {
      title: "Sua vez: ampliação",
      question: q(
        "O lado de um hexágono regular é multiplicado por [[k]]. Por quanto fica multiplicada a área?",
        n("k^2"),
        ["Em figuras semelhantes, a área é multiplicada pelo **quadrado** da razão: $[[k]]^2 = [[k^2]]$."],
        { vars: "k = 2..5" },
      ),
    },
  ],
};

const reta: Lesson = {
  id: "reta-analitica", area: "functions", kind: "roteiro", theme: "analitica", grades: [3], bncc: ["EM13MAT401", "EM13MAT301"],
  title: "Equação da reta: inclinação, paralelas e perpendiculares",
  summary: "Coeficiente angular a partir de dois pontos e posições relativas",
  steps: [
    {
      title: "Inclinação a partir de dois pontos",
      text: [
        "Por dois pontos passa uma única reta. Seu **coeficiente angular** é $m = \\dfrac{\\Delta y}{\\Delta x} = \\dfrac{y_B - y_A}{x_B - x_A}$.",
        "Equação: $y - y_A = m(x - x_A)$. Pelos pontos $(1, 1)$ e $(3, 5)$: $m = 2$ e $y = 2x - 1$.",
      ],
      scene: fn(["y = 2x - 1"], view(2, 3, 50)),
    },
    {
      title: "Retas paralelas",
      text: ["Retas **paralelas** têm o mesmo coeficiente angular e coeficientes lineares diferentes."],
      scene: fn(["y = 2x + k", "y = 2x - 1"], view(0, 0, 45), { k: { value: -4, min: -4, max: 4, playing: true } }),
    },
    {
      title: "Retas perpendiculares",
      text: [
        "Retas **perpendiculares** têm $m_1 \\cdot m_2 = -1$: uma inclinação é a inversa com sinal trocado da outra.",
        "$y = 2x$ e $y = -\\dfrac{1}{2}x$ se cruzam em ângulo reto.",
      ],
      scene: fn(["y = 2x", "y = -x/2"], view(0, 0, 60)),
    },
    {
      title: "Sua vez: coeficiente angular",
      question: q(
        "Qual é o coeficiente angular da reta que passa por $A([[x1]], [[y1]])$ e $B([[x2]], [[y2]])$?",
        n("(y2 - y1)/(x2 - x1)"),
        ["$m = \\dfrac{[[y2]] - ([[y1]])}{[[x2]] - ([[x1]])} = \\dfrac{[[y2-y1]]}{[[x2-x1]]} = [[(y2-y1)/(x2-x1)]]$"],
        { vars: "x1 = -5..0\nx2 = 1..5\ny1 = -5..5\ny2 = -5..5" },
      ),
    },
    {
      title: "Sua vez: perpendicular",
      question: q(
        "Uma reta tem coeficiente angular $[[m]]$. Qual é o coeficiente angular de uma reta perpendicular a ela?",
        n("-1/m"),
        ["$m_1 \\cdot m_2 = -1 \\Rightarrow m_2 = -\\dfrac{1}{[[m]]} = [[-1/m]]$"],
        { vars: "m = {-4; -2; -1; 2; 3; 4; 5}" },
      ),
    },
    { title: "Mais uma: interseção", exercise: "sistema" },
    { title: "Mais uma: distância", exercise: "distancia" },
  ],
};

const notaveis: Lesson = {
  id: "pontos-notaveis", area: "geometry", kind: "roteiro", theme: "plana", grades: [1, 3], bncc: ["EM13MAT308"],
  title: "Pontos notáveis do triângulo",
  summary: "Circuncentro, baricentro e o que cada um resolve",
  steps: [
    {
      title: "Circuncentro",
      text: [
        "As **mediatrizes** dos lados se encontram num ponto $O$ que está à mesma distância dos três vértices.",
        "Ele é o centro da circunferência que passa pelos vértices. Arraste os vértices e veja.",
      ],
      scene: {
        module: "geometry", view: view(2.5, 1.5, 55),
        build: () => {
          const g = geo();
          const A = g.pt("A", 0, 0), B = g.pt("B", 5, 0), C = g.pt("C", 1.5, 3.5);
          g.put("tri", g.P[1], { type: "polygon", points: [A, B, C] });
          const m1 = g.put("m1", g.P[7], { type: "bisector", a: A, b: B });
          const m2 = g.put("m2", g.P[7], { type: "bisector", a: B, b: C });
          g.put("m3", g.P[7], { type: "bisector", a: C, b: A });
          const O = g.put("O", g.P[3], { type: "intersection", a: m1, b: m2, index: 0 });
          g.put("c", g.P[2], { type: "circle", center: O, through: A });
          return g.objs;
        },
      },
      note: "Problema clássico: onde construir uma escola à mesma distância de três vilas?",
    },
    {
      title: "Baricentro",
      text: [
        "As **medianas** ligam cada vértice ao ponto médio do lado oposto e se encontram no **baricentro** $G$, o ponto de equilíbrio do triângulo.",
        "$G$ divide cada mediana na razão $2 : 1$ (a parte maior fica do lado do vértice).",
      ],
      scene: {
        module: "geometry", view: view(2.5, 1.5, 55), measures: true,
        build: () => {
          const g = geo();
          const A = g.pt("A", 0, 0), B = g.pt("B", 5, 0), C = g.pt("C", 1.5, 3.5);
          g.put("tri", g.P[1], { type: "polygon", points: [A, B, C] });
          const Ma = g.put("Mₐ", g.P[7], { type: "midpoint", a: B, b: C });
          const Mb = g.put("M_b", g.P[7], { type: "midpoint", a: C, b: A });
          const s1 = g.put("ma", g.P[4], { type: "segment", a: A, b: Ma });
          const s2 = g.put("mb", g.P[4], { type: "segment", a: B, b: Mb });
          g.put("G", g.P[3], { type: "intersection", a: s1, b: s2, index: 0 });
          return g.objs;
        },
      },
    },
    {
      title: "Sua vez: qual ponto?",
      question: q(
        "Três cidades querem instalar uma antena à mesma distância das três. Qual ponto notável do triângulo formado por elas resolve o problema?",
        choice(1, "Baricentro", "Circuncentro", "Incentro", "Ortocentro"),
        ["O ponto equidistante dos **vértices** é o circuncentro (encontro das mediatrizes)."],
      ),
    },
    {
      title: "Sua vez: baricentro",
      question: q(
        "Uma mediana de um triângulo mede [[3*k]] cm. A que distância do vértice fica o baricentro?",
        n("2*k"),
        ["O baricentro divide a mediana em $2 : 1$ a partir do vértice.", "Distância ao vértice: $\\dfrac{2}{3} \\cdot [[3*k]] = [[2*k]]$ cm."],
        { vars: "k = 2..10" },
      ),
    },
  ],
};

const conicas: Lesson = {
  id: "conicas", area: "solids", kind: "roteiro", theme: "analitica", grades: [3], bncc: [],
  title: "Cônicas: circunferência, elipse, parábola e hipérbole",
  summary: "As curvas que aparecem ao cortar um cone duplo",
  steps: [
    {
      title: "Plano paralelo à base",
      text: ["Cortando o cone duplo com um plano **horizontal**, a seção é uma **circunferência**."],
      scene: conic(0, 1.5),
    },
    {
      title: "Inclinando um pouco: elipse",
      text: [
        "Inclinando o plano, mas menos que a geratriz, a curva se alonga numa **elipse**.",
        "Equação reduzida: $\\dfrac{x^2}{a^2} + \\dfrac{y^2}{b^2} = 1$, com eixo maior $2a$ e eixo menor $2b$.",
      ],
      scene: conic(33, 1.2),
    },
    {
      title: "Paralelo à geratriz: parábola",
      text: ["Quando o plano fica **paralelo à geratriz** do cone, a curva se abre: é uma **parábola**, a mesma das funções quadráticas."],
      scene: conic(60, 1.2),
    },
    {
      title: "Mais inclinado: hipérbole",
      text: ["Inclinando ainda mais, o plano corta as **duas folhas** do cone: surge a **hipérbole**, com dois ramos."],
      scene: conic(90, 0.8),
    },
    {
      title: "Sua vez: identificar",
      question: q(
        "Um plano corta um cone paralelamente a uma de suas geratrizes, sem passar pelo vértice. Que curva aparece?",
        choice(2, "Circunferência", "Elipse", "Parábola", "Hipérbole"),
        ["Plano paralelo à geratriz: **parábola**."],
      ),
    },
    {
      title: "Sua vez: elipse",
      question: q(
        "Qual é o comprimento do eixo maior da elipse $\\dfrac{x^2}{[[a^2]]} + \\dfrac{y^2}{[[b^2]]} = 1$?",
        n("2*a"),
        ["$a^2 = [[a^2]] \\Rightarrow a = [[a]]$ (o maior denominador).", "Eixo maior: $2a = [[2*a]]$."],
        { vars: "b = 2..5\na = b + 1..b + 4" },
      ),
    },
    { title: "Mais uma: circunferência", exercise: "circunferencia" },
  ],
};

/* ================================================================== */
/* Geometria espacial                                                  */
/* ================================================================== */

const cavalieri: Lesson = {
  id: "cavalieri", area: "solids", kind: "roteiro", theme: "espacial", grades: [2], bncc: ["EM13MAT504", "EM13MAT309"],
  title: "Princípio de Cavalieri e volume da pirâmide",
  summary: "Mesmas seções, mesmos volumes; por que a pirâmide tem 1/3 do prisma",
  steps: [
    {
      title: "Fatias iguais, volumes iguais",
      text: [
        "**Princípio de Cavalieri:** se dois sólidos de mesma altura têm, em cada nível, seções de mesma área, eles têm o mesmo volume.",
        "Uma pilha de moedas reta e outra torta têm o mesmo volume.",
      ],
      scene: { module: "solids", kind: "prisma", values: { n: 4, l: 2.5, h: 3 }, cut: { tilt: 0, position: 0.5 } },
    },
    {
      title: "Volume do prisma",
      text: ["Fatiando o prisma em camadas iguais à base: $V = A_b \\cdot h$."],
      scene: { module: "solids", kind: "prisma", values: { n: 6, l: 1.5, h: 3 }, autoRotate: true },
    },
    {
      title: "A pirâmide é um terço",
      text: [
        "Um cubo pode ser dividido em **três pirâmides iguais**, de mesma base e altura do cubo.",
        "Daí: $V_{\\text{pirâmide}} = \\dfrac{A_b \\cdot h}{3}$. O mesmo vale para cone e cilindro.",
      ],
      scene: { module: "solids", kind: "piramide", values: { n: 4, l: 3, h: 3 }, mode: "transparente", autoRotate: true },
    },
    {
      title: "Sua vez: pirâmide",
      question: q(
        "Qual é o volume de uma pirâmide de base quadrada de lado [[l]] cm e altura [[h]] cm?",
        n("l^2*h/3"),
        ["$A_b = [[l]]^2 = [[l^2]]$ cm²", "$V = \\dfrac{[[l^2]] \\cdot [[h]]}{3} = [[l^2*h/3]]$ cm³"],
        { vars: "l = 2..10\nh = {3; 6; 9; 12}" },
      ),
    },
    {
      title: "Sua vez: comparando",
      question: q(
        "Um cone e um cilindro têm a mesma base e a mesma altura. Quantos cones cheios de água enchem o cilindro?",
        n("3"),
        ["$V_{\\text{cone}} = \\dfrac{1}{3}V_{\\text{cilindro}}$: são necessários **3** cones."],
      ),
      reveal: { module: "solids", kind: "cone", values: { r: 1.8, h: 3.5 }, mode: "transparente", autoRotate: true },
    },
    { title: "Mais uma: paralelepípedo", exercise: "paralelepipedo" },
  ],
};

const posicoes: Lesson = {
  id: "posicoes-espaco", area: "solids", kind: "roteiro", theme: "espacial", grades: [2], bncc: [],
  title: "Posições relativas no espaço: retas e planos",
  summary: "Retas reversas, reta e plano, planos secantes e a diagonal do cubo",
  steps: [
    {
      title: "Retas reversas",
      text: [
        "No espaço, duas retas podem não se cruzar **e** não ser paralelas: são **reversas**. Elas não cabem num mesmo plano.",
        "Gire a cena para ver que $r$ e $s$ passam uma por cima da outra.",
      ],
      scene: spaceExample("Retas reversas"),
    },
    {
      title: "Reta e plano",
      text: ["Uma reta pode estar contida no plano, ser paralela a ele ou **furá-lo** num único ponto, como aqui."],
      scene: spaceExample("Reta furando um plano"),
    },
    {
      title: "Planos secantes",
      text: ["Dois planos não paralelos se cortam numa **reta**. O ângulo entre eles é o ângulo diedro."],
      scene: spaceExample("Planos secantes"),
    },
    {
      title: "Sua vez: arestas do cubo",
      question: q(
        "No cubo $ABCDEFGH$ (base $ABCD$ e topo $EFGH$, com $E$ acima de $A$), como são as retas $AB$ e $CG$?",
        choice(3, "Paralelas", "Concorrentes", "Coincidentes", "Reversas"),
        ["$AB$ está na base; $CG$ é uma aresta vertical que não toca $AB$.", "Elas não se cruzam e não têm a mesma direção: são **reversas**."],
      ),
      scene: space((s) => {
        const L = 3;
        const A = s.pt("A", 0, 0, 0), B = s.pt("B", L, 0, 0), C = s.pt("C", L, L, 0), D = s.pt("D", 0, L, 0);
        const E = s.pt("E", 0, 0, L), F = s.pt("F", L, 0, L), G = s.pt("G", L, L, L), H = s.pt("H", 0, L, L);
        for (const [a, b] of [[B, C], [C, D], [D, A], [E, F], [F, G], [G, H], [H, E], [A, E], [B, F], [D, H]]) s.put("", theme.text2, { type: "segment", a, b });
        s.put("AB", P[5], { type: "segment", a: A, b: B });
        s.put("CG", P[2], { type: "segment", a: C, b: G });
      }),
    },
    {
      title: "Diagonal do cubo",
      text: [
        "A diagonal do cubo de aresta $a$ sai de Pitágoras duas vezes: a diagonal da base mede $a\\sqrt{2}$ e a do cubo, $d = a\\sqrt{3}$.",
      ],
      scene: spaceExample("Cubo e sua diagonal"),
    },
    {
      title: "Sua vez: diagonal",
      question: q(
        "Qual é a diagonal de um cubo de aresta [[a]] cm?",
        n("a*sqrt(3)"),
        ["$d = a\\sqrt{3} = [[a]]\\sqrt{3} \\approx [[a*sqrt(3)]]$ cm"],
        { vars: "a = 2..12" },
      ),
    },
  ],
};

const revolucao: Lesson = {
  id: "revolucao", area: "solids", kind: "roteiro", theme: "espacial", grades: [2], bncc: ["EM13MAT309"],
  title: "Sólidos de revolução",
  summary: "Girando curvas do plano para gerar cilindro, cone, esfera e tronco",
  steps: [
    {
      title: "Girando um segmento horizontal",
      text: ["Girando o segmento $y = 2$ (de $x = 0$ a $x = 4$) em torno do eixo $x$, obtemos um **cilindro** de raio 2 e altura 4."],
      scene: revolution("y = 2", 0, 4, 300),
    },
    {
      title: "Girando um segmento inclinado",
      text: [
        "$y = \\dfrac{x}{2}$ de 0 a 4, girada em torno do eixo $x$, gera um **cone** de raio 2 e altura 4.",
        "Pense no triângulo retângulo girando em torno de um cateto.",
      ],
      scene: revolution("y = x/2", 0, 4, 300),
    },
    {
      title: "Semicircunferência: esfera",
      text: ["A semicircunferência $y = \\sqrt{4 - x^2}$ girada em torno do diâmetro gera uma **esfera** de raio 2."],
      scene: revolution("y = √(4 - x²)", -2, 2, 300),
    },
    {
      title: "Sua vez: cone girado",
      question: q(
        "Um triângulo retângulo de catetos [[r]] cm e [[h]] cm gira em torno do cateto de [[h]] cm. Qual é o volume do sólido gerado? (Responda em função de π, como 12π.)",
        n("pi*r^2*h/3"),
        ["Gera um cone de raio $[[r]]$ e altura $[[h]]$.", "$V = \\dfrac{\\pi \\cdot [[r]]^2 \\cdot [[h]]}{3} = [[r^2*h/3]]\\pi$ cm³"],
        { vars: "r = {3; 6}\nh = 2..9" },
      ),
      reveal: revolution("y = x/2", 0, 4, 360),
    },
    { title: "Mais uma: esfera", exercise: "esfera" },
    { title: "Mais uma: cilindro", exercise: "cilindro" },
  ],
};

/* ================================================================== */
/* Estatística, probabilidade e contagem                               */
/* ================================================================== */

const graficos: Lesson = {
  id: "graficos", area: "stats", kind: "roteiro", theme: "estatistica", grades: [1], bncc: ["EM13MAT102", "EM13MAT406", "EM13MAT407"],
  title: "Lendo gráficos (e gráficos que enganam)",
  summary: "Barras, setores e histogramas: qual usar e o que conferir",
  steps: [
    {
      title: "Gráfico de barras",
      text: [
        "Uma turma respondeu: como você vem para a escola? Cada barra mostra quantos alunos escolheram cada opção.",
        "Barras servem para **comparar categorias**.",
      ],
      scene: { module: "stats", mode: "analise", data: "Ônibus: 12; A pé: 8; Carro: 5; Bicicleta: 3", title: "Como vem para a escola", options: { chart: "barras", ...none } },
    },
    {
      title: "Gráfico de setores",
      text: ["O de setores mostra a **parte de cada categoria no todo**. Os ângulos são proporcionais: 12 de 28 alunos ocupam $\\dfrac{12}{28} \\cdot 360^\\circ \\approx 154^\\circ$."],
      scene: { module: "stats", mode: "analise", data: "Ônibus: 12; A pé: 8; Carro: 5; Bicicleta: 3", title: "Como vem para a escola", options: { chart: "setores", ...none } },
    },
    {
      title: "Sua vez: porcentagem",
      question: q(
        "Dos 28 alunos, 8 vêm a pé. Que porcentagem da turma é essa? (Arredonde para uma casa decimal.)",
        n("8/28*100", 0.1),
        ["$\\dfrac{8}{28} \\approx 0{,}286 = 28{,}6\\%$"],
      ),
    },
    {
      title: "Histograma",
      text: [
        "Para dados **numéricos contínuos**, como alturas, agrupamos em classes. As barras do histograma ficam encostadas.",
        "A forma mostra onde os dados se concentram e se há assimetria.",
      ],
      scene: { module: "stats", mode: "analise", data: "158 162 171 165 168 175 160 172 169 163 180 166 159 174 170 167 177 161 164 173 169 182 157 166 171 168 176 162 165 170", title: "Alturas", unit: "cm", options: { chart: "histograma", classes: 6, ...none } },
    },
    {
      title: "Gráficos que enganam",
      text: [
        "Cuidado com eixos que **não começam no zero**: uma diferença de 2% pode parecer o dobro.",
        "Confira sempre: a escala, o tamanho da amostra, a fonte e se as porcentagens somam 100%.",
      ],
    },
    {
      title: "Sua vez: escala",
      question: q(
        "Um gráfico de barras mostra as vendas de duas lojas: 980 e 1000 unidades. O eixo vertical começa em 970. O que o leitor tende a concluir?",
        choice(0, "Que a segunda loja vendeu cerca de 3 vezes mais", "Que as vendas foram praticamente iguais", "Que a primeira loja vendeu mais", "Nada, o gráfico está correto"),
        ["As barras medem $980 - 970 = 10$ e $1000 - 970 = 30$ na figura: a segunda parece **3 vezes** maior.", "Na verdade a diferença é de só 2%. O eixo truncado exagera a diferença."],
      ),
    },
  ],
};

const contagem: Lesson = {
  id: "contagem", area: "stats", kind: "roteiro", theme: "combinatoria", grades: [2], bncc: ["EM13MAT310"],
  title: "Princípio fundamental da contagem",
  summary: "Árvores, permutações, arranjos e combinações",
  steps: [
    {
      title: "Árvore de possibilidades",
      text: [
        "Lançando 3 moedas, cada lançamento dobra o número de caminhos: $2 \\cdot 2 \\cdot 2 = 8$ resultados.",
        "**Princípio multiplicativo:** se uma escolha tem $m$ opções e a seguinte tem $n$, juntas têm $m \\cdot n$.",
      ],
      scene: { module: "stats", mode: "moedas", sim: { moedas: { coins: 3, p: 0.5 } }, play: true, speed: 8 },
    },
    {
      title: "Sua vez: roupas",
      question: q(
        "Ana tem [[c]] camisetas, [[p]] calças e [[s]] pares de tênis. De quantas maneiras ela pode se vestir?",
        n("c*p*s"),
        ["Uma escolha de cada: $[[c]] \\cdot [[p]] \\cdot [[s]] = [[c*p*s]]$ maneiras."],
        { vars: "c = 3..8\np = 2..5\ns = 2..4" },
      ),
    },
    {
      title: "Permutações",
      text: [
        "De quantas maneiras 5 pessoas podem formar uma fila? $5 \\cdot 4 \\cdot 3 \\cdot 2 \\cdot 1 = 5! = 120$.",
        "Os **anagramas** de uma palavra com letras distintas também são $n!$.",
      ],
    },
    {
      title: "Sua vez: anagramas",
      question: q(
        "Quantos anagramas tem a palavra **LIVRO**?",
        n("120"),
        ["5 letras distintas: $5! = 120$."],
      ),
    },
    {
      title: "Quando a ordem não importa",
      text: [
        "Escolher 2 representantes entre 5 alunos: $5 \\cdot 4 = 20$ ordens, mas cada dupla foi contada 2 vezes.",
        "$C_{n,k} = \\dfrac{n!}{k!\\,(n-k)!}$. Aqui: $C_{5,2} = 10$ duplas.",
      ],
    },
    {
      title: "Sua vez: apertos de mão",
      question: q(
        "Numa reunião com [[m]] pessoas, cada uma cumprimenta todas as outras uma vez. Quantos apertos de mão acontecem?",
        n("m*(m - 1)/2"),
        ["Cada aperto é uma dupla: $C_{[[m]],2} = \\dfrac{[[m]] \\cdot [[m-1]]}{2} = [[m*(m-1)/2]]$."],
        { vars: "m = 5..20" },
      ),
    },
    {
      title: "Sua vez: senha",
      question: q(
        "Uma senha tem 4 dígitos (0 a 9) **todos diferentes**. Quantas senhas são possíveis?",
        n("10*9*8*7"),
        ["$10 \\cdot 9 \\cdot 8 \\cdot 7 = 5040$ (arranjo, pois a ordem importa)."],
      ),
    },
  ],
};

const condicional: Lesson = {
  id: "prob-condicional", area: "stats", kind: "roteiro", theme: "probabilidade", grades: [2], bncc: ["EM13MAT312", "EM13MAT106", "EM13MAT311"],
  title: "Probabilidade condicional e eventos independentes",
  summary: "Com e sem reposição, e como uma informação muda a probabilidade",
  steps: [
    {
      title: "Com reposição",
      text: [
        "Uma urna tem 3 bolas vermelhas e 2 azuis. Tiramos uma, **devolvemos**, e tiramos outra.",
        "A segunda retirada não depende da primeira: os eventos são **independentes**. $P(VV) = \\dfrac{3}{5} \\cdot \\dfrac{3}{5} = \\dfrac{9}{25}$.",
      ],
      scene: { module: "stats", mode: "arvore", sim: { arvore: { red: 3, blue: 2, draws: 2, replace: true, event: ["VV"] } }, play: true, speed: 4 },
    },
    {
      title: "Sem reposição",
      text: [
        "Sem devolver, a urna muda: depois de uma vermelha, restam 2 vermelhas em 4 bolas.",
        "$P(VV) = \\dfrac{3}{5} \\cdot \\dfrac{2}{4} = \\dfrac{3}{10}$. A segunda probabilidade é **condicional** à primeira.",
      ],
      scene: { module: "stats", mode: "arvore", sim: { arvore: { red: 3, blue: 2, draws: 2, replace: false, event: ["VV"] } }, play: true, speed: 4 },
    },
    {
      title: "Sua vez: duas vermelhas",
      question: q(
        "Uma urna tem [[r]] bolas vermelhas e [[b]] azuis. Retiramos duas, sem reposição. Qual é a probabilidade de as duas serem vermelhas? (Pode responder em fração.)",
        n("r*(r - 1)/((r + b)*(r + b - 1))"),
        ["$P = \\dfrac{[[r]]}{[[r+b]]} \\cdot \\dfrac{[[r-1]]}{[[r+b-1]]} = \\dfrac{[[r*(r-1)]]}{[[(r+b)*(r+b-1)]]} \\approx [[r*(r-1)/((r+b)*(r+b-1))]]$"],
        { vars: "r = 2..6\nb = 2..6" },
      ),
    },
    {
      title: "A fórmula",
      text: [
        "$P(A \\mid B) = \\dfrac{P(A \\cap B)}{P(B)}$: a probabilidade de $A$ **sabendo que** $B$ aconteceu.",
        "É como encolher o espaço amostral para os casos em que $B$ ocorreu.",
      ],
    },
    {
      title: "Sua vez: tabela",
      question: q(
        "Numa escola, 60 alunos fazem inglês, dos quais 24 também fazem espanhol. Sorteando um aluno de inglês, qual a probabilidade de ele fazer espanhol?",
        n("24/60"),
        ["O espaço amostral encolhe para os 60 alunos de inglês.", "$P = \\dfrac{24}{60} = 0{,}4 = 40\\%$"],
      ),
    },
    { title: "Mais uma: urna", exercise: "est-urna" },
  ],
};

/* ================================================================== */
/* Revisões no nível ENEM e vestibular                                 */
/* ================================================================== */

const enemFuncoes: Lesson = {
  id: "enem-funcoes", area: "mix", kind: "roteiro", theme: "funcoes", grades: [3], level: "vestibular",
  bncc: ["EM13MAT302", "EM13MAT303", "EM13MAT304", "EM13MAT404", "EM13MAT503"],
  title: "Revisão ENEM: funções e matemática financeira",
  summary: "Questões de contexto no estilo do ENEM, com resolução comentada",
  steps: [
    {
      title: "Como resolver questões de contexto",
      text: [
        "1. Sublinhe o que a questão **pergunta**. 2. Traduza o texto em uma lei: $f(x) = \\dots$ 3. Confira a unidade da resposta.",
        "Nas alternativas, elimine as absurdas antes de calcular.",
      ],
    },
    {
      title: "Questão 1: plano de celular",
      question: q(
        [
          "O plano A cobra R\\$ 40 fixos mais R\\$ 0,50 por minuto. O plano B cobra R\\$ 70 fixos com minutos ilimitados.",
          "A partir de quantos minutos mensais o plano B passa a ser mais vantajoso?",
        ],
        choice(2, "40 minutos", "50 minutos", "60 minutos", "70 minutos", "140 minutos"),
        ["$A(x) = 40 + 0{,}5x$ e $B(x) = 70$.", "$40 + 0{,}5x = 70 \\Rightarrow x = 60$. Acima de 60 minutos, B é mais barato."],
      ),
      reveal: fn(["y = 40 + 0,5x", "y = 70"], view(60, 50, 5)),
    },
    {
      title: "Questão 2: bactérias",
      question: q(
        "Uma cultura começa com 500 bactérias e dobra a cada 3 horas. Quantas bactérias haverá após 15 horas?",
        choice(3, "2.500", "5.000", "8.000", "16.000", "32.000"),
        ["Em 15 horas há $15 \\div 3 = 5$ duplicações.", "$500 \\cdot 2^5 = 500 \\cdot 32 = 16.000$."],
      ),
    },
    {
      title: "Questão 3: lucro máximo",
      question: q(
        "O lucro de uma fábrica, em milhares de reais, é $L(x) = -x^2 + 12x - 20$, em que $x$ é a quantidade produzida, em toneladas. Qual é o lucro máximo, em milhares de reais?",
        n("16"),
        ["$x_v = -\\dfrac{12}{2 \\cdot (-1)} = 6$ toneladas.", "$L(6) = -36 + 72 - 20 = 16$ mil reais."],
      ),
      reveal: fn(["y = -x² + 12x - 20"], view(6, 6, 30)),
    },
    {
      title: "Questão 4: imposto por faixas",
      question: q(
        [
          "Um imposto é calculado por faixas: até R\\$ 2.000 de renda não há imposto; sobre o que passar de R\\$ 2.000, paga-se 15%.",
          "Quanto paga quem tem renda de R\\$ [[R]]?",
        ],
        n("0.15*(R - 2000)"),
        ["Parte tributada: $[[R]] - 2000 = [[R - 2000]]$.", "Imposto: $0{,}15 \\cdot [[R-2000]] = [[0.15*(R-2000)]]$ reais."],
        { vars: "R = 2500..6000 passo 100" },
      ),
    },
    {
      title: "Questão 5: desconto ou parcelas",
      question: q(
        "Uma TV custa R\\$ 2.000 à vista com 10% de desconto, ou em 2 parcelas de R\\$ 1.000 (a primeira no ato). Qual é, aproximadamente, a taxa mensal de juros embutida no parcelamento?",
        choice(3, "5%", "10%", "11%", "25%", "50%"),
        [
          "À vista: $2000 \\cdot 0{,}9 = 1800$. Pagando 1000 no ato, fica devendo $800$.",
          "Um mês depois paga $1000$: juros de $200$ sobre $800$, ou seja, $\\dfrac{200}{800} = 25\\%$ ao mês.",
        ],
      ),
    },
  ],
};

const enemGeometria: Lesson = {
  id: "enem-geometria", area: "mix", kind: "roteiro", theme: "espacial", grades: [3], level: "vestibular",
  bncc: ["EM13MAT201", "EM13MAT307", "EM13MAT308", "EM13MAT309"],
  title: "Revisão ENEM: geometria plana e espacial",
  summary: "Escalas, áreas, volumes e semelhança em situações do dia a dia",
  steps: [
    {
      title: "Questão 1: caixa d'água",
      question: q(
        "Uma caixa d'água cilíndrica tem 2 m de diâmetro e 1,5 m de altura. Quantos litros ela comporta? (Use $\\pi \\approx 3$.)",
        choice(1, "3.000 L", "4.500 L", "6.000 L", "9.000 L", "18.000 L"),
        ["Raio: 1 m. $V = \\pi r^2 h \\approx 3 \\cdot 1 \\cdot 1{,}5 = 4{,}5$ m³.", "Como 1 m³ = 1000 L: 4.500 L."],
      ),
      reveal: { module: "solids", kind: "cilindro", values: { r: 1, h: 1.5 }, autoRotate: true },
    },
    {
      title: "Questão 2: escala",
      question: q(
        "Numa planta na escala 1 : 50, uma sala aparece como um retângulo de 8 cm por 6 cm. Qual é a área real da sala, em m²?",
        n("12"),
        ["Medidas reais: $8 \\cdot 50 = 400$ cm $= 4$ m e $6 \\cdot 50 = 300$ cm $= 3$ m.", "Área: $4 \\cdot 3 = 12$ m². (Cuidado: a área é multiplicada por $50^2$, não por 50.)"],
      ),
    },
    {
      title: "Questão 3: piso",
      question: q(
        "Quantas lajotas quadradas de 40 cm de lado são necessárias para cobrir um piso de 4 m por 6 m, sem perdas?",
        n("150"),
        ["Área do piso: $24$ m². Área da lajota: $0{,}4^2 = 0{,}16$ m².", "$24 \\div 0{,}16 = 150$ lajotas."],
      ),
    },
    {
      title: "Questão 4: maquete",
      question: q(
        "A maquete de um prédio está na escala 1 : 100. Se a maquete usa 3 L de gesso maciço, quanto concreto (em m³) um prédio maciço igual usaria?",
        choice(2, "0,3 m³", "300 L", "3.000 m³", "30.000 m³", "3 milhões de m³"),
        ["Volumes são multiplicados pelo cubo da escala: $100^3 = 1.000.000$.", "$3 \\text{ L} \\cdot 1.000.000 = 3.000.000$ L $= 3.000$ m³."],
      ),
    },
    {
      title: "Questão 5: rampa de acessibilidade",
      question: q(
        "A norma de acessibilidade recomenda inclinação máxima de 8,33% (1 m de altura para 12 m de comprimento horizontal). Qual o comprimento horizontal mínimo de uma rampa para vencer um desnível de [[h]] cm?",
        n("12*h/100"),
        ["$\\dfrac{[[h]] \\text{ cm}}{x} = \\dfrac{1}{12} \\Rightarrow x = 12 \\cdot [[h]] = [[12*h]]$ cm $= [[12*h/100]]$ m."],
        { vars: "h = {25; 50; 75; 80; 100; 120}" },
      ),
    },
    {
      title: "Questão 6: casquinha",
      question: q(
        "Uma casquinha cônica tem 4 cm de raio e 12 cm de altura e é completamente cheia de sorvete, que ainda forma uma semiesfera de 4 cm de raio no topo. Qual é o volume de sorvete, em cm³? (Responda em função de π, como 64π.)",
        n("320*pi/3"),
        ["Cone: $\\dfrac{\\pi \\cdot 16 \\cdot 12}{3} = 64\\pi$.", "Semiesfera: $\\dfrac{2}{3}\\pi \\cdot 4^3 = \\dfrac{128}{3}\\pi$.", "Total: $64\\pi + \\dfrac{128\\pi}{3} = \\dfrac{320\\pi}{3} \\approx 335$ cm³."],
      ),
    },
  ],
};

const enemEstatistica: Lesson = {
  id: "enem-estatistica", area: "mix", kind: "roteiro", theme: "estatistica", grades: [3], level: "vestibular",
  bncc: ["EM13MAT106", "EM13MAT310", "EM13MAT311", "EM13MAT312", "EM13MAT316"],
  title: "Revisão ENEM: estatística, probabilidade e contagem",
  summary: "Média, mediana, sorteios e decisões com probabilidade",
  steps: [
    {
      title: "Questão 1: média que falta",
      question: q(
        "Um aluno tirou 6, 7 e 5 nas três primeiras provas. Qual nota precisa tirar na quarta para que a média das quatro seja [[m]]?",
        n("4*m - 18"),
        ["Soma necessária: $4 \\cdot [[m]] = [[4*m]]$.", "Já tem $6 + 7 + 5 = 18$. Falta $[[4*m]] - 18 = [[4*m - 18]]$."],
        { vars: "m = {6; 6,5; 7}" },
      ),
    },
    {
      title: "Questão 2: mediana dos salários",
      question: q(
        "Os salários (em mil reais) dos 7 funcionários de uma empresa são 2, 2, 3, 3, 3, 4 e 25. Qual medida representa melhor o salário típico, e quanto ela vale?",
        choice(1, "A média, 6 mil", "A mediana, 3 mil", "A média, 3 mil", "A moda, 2 mil", "A mediana, 4 mil"),
        ["Média: $\\dfrac{42}{7} = 6$ mil, puxada pelo salário de 25 mil.", "Mediana (o 4º valor em ordem): 3 mil, que representa melhor a maioria."],
      ),
      reveal: { module: "stats", mode: "analise", data: "2 2 3 3 3 4 25", title: "Salários", unit: "mil R$", options: { chart: "pontos", ...none, mean: true, median: true } },
    },
    {
      title: "Questão 3: sorteio",
      question: q(
        "Numa rifa com números de 1 a 100, qual é a probabilidade de sortear um múltiplo de 3 ou de 5?",
        choice(2, "33%", "40%", "47%", "53%", "60%"),
        ["Múltiplos de 3: 33. De 5: 20. De 15 (contados duas vezes): 6.", "$33 + 20 - 6 = 47$, ou seja, $47\\%$."],
      ),
    },
    {
      title: "Questão 4: exame médico",
      question: q(
        [
          "Uma doença atinge 1% da população. Um exame detecta 90% dos doentes, mas dá falso positivo em 9% dos sadios.",
          "Se uma pessoa testou positivo, qual é, aproximadamente, a probabilidade de estar doente?",
        ],
        choice(0, "Cerca de 9%", "Cerca de 50%", "Cerca de 90%", "Cerca de 91%", "Cerca de 99%"),
        [
          "Em 10.000 pessoas: 100 doentes, dos quais 90 testam positivo; 9.900 sadios, dos quais 891 testam positivo.",
          "$P(\\text{doente} \\mid +) = \\dfrac{90}{90 + 891} \\approx 9\\%$. A maioria dos positivos é falso positivo porque a doença é rara.",
        ],
      ),
    },
    {
      title: "Questão 5: placas",
      question: q(
        "Placas de um condomínio têm 2 letras (de 26) seguidas de 2 algarismos (de 0 a 9), com repetição permitida. Quantas placas diferentes existem?",
        n("26^2*10^2"),
        ["$26 \\cdot 26 \\cdot 10 \\cdot 10 = 67.600$ placas."],
      ),
    },
    {
      title: "Questão 6: desvio padrão",
      question: q(
        "Dois atletas têm a mesma média de tempo numa prova, mas o desvio padrão de A é 0,8 s e o de B é 2,5 s. Para uma competição em que a regularidade importa, quem escolher?",
        choice(0, "A, porque seus tempos variam menos", "B, porque tem mais chance de um tempo excelente", "Tanto faz, as médias são iguais", "B, porque o desvio maior indica mais treino"),
        ["Desvio padrão menor significa tempos mais próximos da média: o atleta A é mais **regular**."],
      ),
    },
  ],
};

/* ================================================================== */
/* Metadados das aulas originais e o banco completo                    */
/* ================================================================== */

const META: Record<string, { theme: Theme; grades: Grade[]; bncc: string[]; level?: Level }> = {
  afim: { theme: "funcoes", grades: [1], bncc: ["EM13MAT401", "EM13MAT501", "EM13MAT302"] },
  quadratica: { theme: "funcoes", grades: [1], bncc: ["EM13MAT402", "EM13MAT302", "EM13MAT503"] },
  "exp-log": { theme: "funcoes", grades: [1], bncc: ["EM13MAT304", "EM13MAT305", "EM13MAT403"] },
  trigonometria: { theme: "trigonometria", grades: [2], bncc: ["EM13MAT306"] },
  distancia: { theme: "analitica", grades: [3], bncc: ["EM13MAT308"] },
  poligonos: { theme: "plana", grades: [1], bncc: ["EM13MAT505"] },
  circunferencia: { theme: "analitica", grades: [3], bncc: ["EM13MAT307"] },
  prismas: { theme: "espacial", grades: [2], bncc: ["EM13MAT309"] },
  redondos: { theme: "espacial", grades: [2], bncc: ["EM13MAT309", "EM13MAT504"] },
  secoes: { theme: "espacial", grades: [2], bncc: ["EM13MAT309"] },
  tendencia: { theme: "estatistica", grades: [1], bncc: ["EM13MAT316", "EM13MAT202"] },
  dispersao: { theme: "estatistica", grades: [1, 3], bncc: ["EM13MAT316", "EM13MAT407"] },
  acaso: { theme: "probabilidade", grades: [2], bncc: ["EM13MAT311", "EM13MAT312", "EM13MAT511"] },
  distribuicoes: { theme: "probabilidade", grades: [3], bncc: ["EM13MAT511", "EM13MAT312"] },
};

const NEW: Lesson[] = [
  conceito, transformacoes, otimizacao, partes, inequacoes, polinomios,
  juros, progressoes, logs,
  trigTriangulo, ciclo, leis, periodicos,
  semelhanca, areas, regulares, notaveis, reta, conicas,
  cavalieri, posicoes, revolucao,
  graficos, contagem, condicional,
  enemFuncoes, enemGeometria, enemEstatistica,
  ...CALC_LESSONS,
  ...COMPLEX_LESSONS,
];

export const BANK: Lesson[] = [...LESSONS.map((l) => ({ ...l, ...META[l.id] })), ...NEW];

export const countExercises = (l: Lesson) => l.steps.filter((s: Step) => s.exercise || s.question).length;
