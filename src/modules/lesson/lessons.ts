/**
 * Roteiros de aula: sequências de passos que mostram uma cena no módulo certo
 * e intercalam explicações com exercícios verificados.
 * Textos: parágrafos com fórmulas entre $...$ e **negrito**.
 */
import { GENERATORS, newSeed, type Area } from "./exercises";
import { geo, type Scene } from "./scene";

export interface Step {
  title: string;
  text?: string[];
  scene?: Scene;
  /** Exercício (id do gerador). */
  exercise?: string;
  /** Semente fixa: o mesmo exercício para a turma toda. */
  seed?: number;
  /** Sugestão para o professor (aparece discreta). */
  note?: string;
}

export interface Lesson {
  id: string;
  area: Area | "mix";
  title: string;
  summary: string;
  kind: "roteiro" | "lista";
  steps: Step[];
}

export const AREA_LABEL: Record<Area | "mix", string> = { functions: "Funções", geometry: "Geometria plana", solids: "Sólidos", mix: "Revisão" };

const view = (cx: number, cy: number, scale = 50) => ({ cx, cy, scale });

/* ---------- Funções ---------- */

const afim: Lesson = {
  id: "afim", area: "functions", kind: "roteiro",
  title: "Função afim: o papel de a e b",
  summary: "Coeficiente angular, coeficiente linear e zero da função",
  steps: [
    {
      title: "A função afim",
      text: [
        "Uma função afim tem a forma $f(x) = ax + b$, com $a$ e $b$ números reais.",
        "O gráfico é sempre uma **reta**. Vamos descobrir o que cada coeficiente faz com ela.",
      ],
      scene: { module: "functions", expressions: ["y = a·x + b"], params: { a: 1, b: 0 } },
    },
    {
      title: "O coeficiente angular a",
      text: [
        "Repare na reta enquanto $a$ muda. Ele controla a **inclinação**.",
        "Se $a > 0$, a reta sobe (função crescente). Se $a < 0$, ela desce (decrescente). Se $a = 0$, fica horizontal.",
      ],
      scene: { module: "functions", expressions: ["y = a·x + b"], params: { a: { value: -3, min: -3, max: 3, playing: true }, b: 0 } },
      note: "Pergunte à turma o que acontece quando a passa por zero antes de comentar.",
    },
    {
      title: "O coeficiente linear b",
      text: [
        "Agora é $b$ que muda. A reta **sobe e desce** sem mudar a inclinação.",
        "O valor de $b$ é onde a reta corta o eixo $y$, porque $f(0) = a \\cdot 0 + b = b$.",
      ],
      scene: { module: "functions", expressions: ["y = a·x + b"], params: { a: 2, b: { value: -4, min: -4, max: 4, playing: true } } },
    },
    {
      title: "O zero da função",
      text: [
        "O **zero** (ou raiz) é o $x$ em que $f(x) = 0$: o ponto onde a reta corta o eixo $x$.",
        "Para $f(x) = 2x - 4$: $2x - 4 = 0 \\Rightarrow x = 2$. Clique na reta para ver o ponto marcado.",
      ],
      scene: { module: "functions", expressions: ["f(x) = 2x - 4"], view: view(2, 0) },
    },
    { title: "Sua vez: zero da função", exercise: "afim-raiz" },
    { title: "Sua vez: coeficiente angular", exercise: "afim-coef" },
    {
      title: "Resumo",
      text: [
        "$a$: inclinação. $a > 0$ crescente, $a < 0$ decrescente.",
        "$b$: ponto de corte no eixo $y$.",
        "Zero: $x = -\\dfrac{b}{a}$, ponto de corte no eixo $x$.",
      ],
      scene: { module: "functions", expressions: ["y = 2x - 4", "y = -x + 2", "y = 0,5x + 1"], view: view(1, 0) },
    },
  ],
};

const quadratica: Lesson = {
  id: "quadratica", area: "functions", kind: "roteiro",
  title: "Função quadrática: raízes, vértice e concavidade",
  summary: "Parábola, discriminante e Bhaskara",
  steps: [
    {
      title: "A parábola",
      text: [
        "A função quadrática tem a forma $f(x) = ax^2 + bx + c$, com $a \\neq 0$. O gráfico é uma **parábola**.",
      ],
      scene: { module: "functions", expressions: ["y = x² - 2x - 3"], view: view(1, -1, 45) },
    },
    {
      title: "Concavidade",
      text: [
        "Veja o que $a$ faz: se $a > 0$, a concavidade é **para cima** (a parábola \"sorri\"). Se $a < 0$, é **para baixo**.",
        "Quanto maior $|a|$, mais fechada fica a parábola.",
      ],
      scene: { module: "functions", expressions: ["y = a·x²"], params: { a: { value: -3, min: -3, max: 3, playing: true } } },
    },
    {
      title: "O termo c",
      text: ["Como na função afim, $f(0) = c$: a parábola corta o eixo $y$ no ponto $(0, c)$."],
      scene: { module: "functions", expressions: ["y = x² - 2x + c"], params: { c: { value: -4, min: -4, max: 4, playing: true } }, view: view(1, 0, 45) },
    },
    {
      title: "Discriminante",
      text: [
        "As raízes saem da fórmula de Bhaskara: $x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$, com $\\Delta = b^2 - 4ac$.",
        "Veja a parábola subir: com $\\Delta > 0$ ela corta o eixo $x$ duas vezes; com $\\Delta = 0$ só encosta; com $\\Delta < 0$ não toca.",
      ],
      scene: { module: "functions", expressions: ["y = x² - 2x + c"], params: { c: { value: -3, min: -3, max: 3, playing: true } }, view: view(1, 0, 45) },
    },
    { title: "Sua vez: quantas raízes?", exercise: "quad-delta" },
    { title: "Sua vez: raízes", exercise: "quad-raizes" },
    {
      title: "O vértice",
      text: [
        "O vértice é o ponto mais baixo (se $a > 0$) ou mais alto (se $a < 0$) da parábola.",
        "$x_v = -\\dfrac{b}{2a}$ e $y_v = -\\dfrac{\\Delta}{4a}$. O vértice fica exatamente no meio das raízes.",
      ],
      scene: { module: "functions", expressions: ["y = -x² + 4x - 1"], view: view(2, 1, 45) },
    },
    { title: "Sua vez: vértice", exercise: "quad-vertice" },
  ],
};

const expLog: Lesson = {
  id: "exp-log", area: "functions", kind: "roteiro",
  title: "Exponencial e logaritmo",
  summary: "Crescimento, decrescimento e funções inversas",
  steps: [
    {
      title: "Função exponencial",
      text: [
        "Em $f(x) = b^x$ (com $b > 0$ e $b \\neq 1$), o $x$ está no **expoente**.",
        "Se $b > 1$, a função cresce cada vez mais rápido. Se $0 < b < 1$, ela decresce. Repare que $b^0 = 1$: todas passam por $(0, 1)$.",
      ],
      scene: { module: "functions", expressions: ["y = b^x"], params: { b: { value: 0.3, min: 0.2, max: 3, playing: true } }, view: view(0, 2, 60) },
    },
    { title: "Sua vez: equação exponencial", exercise: "exponencial" },
    {
      title: "Logaritmo",
      text: [
        "O logaritmo responde: **a que expoente** devo elevar a base para obter o número?",
        "$\\log_2 8 = 3$ porque $2^3 = 8$.",
      ],
      scene: { module: "functions", expressions: ["y = log2(x)"], view: view(3, 0, 60) },
    },
    {
      title: "Funções inversas",
      text: [
        "$y = 2^x$ e $y = \\log_2 x$ são **inversas**: uma desfaz a outra.",
        "Os gráficos são simétricos em relação à reta $y = x$, como num espelho.",
      ],
      scene: { module: "functions", expressions: ["y = 2^x", "y = log2(x)", "y = x"], view: view(1, 1, 55) },
    },
    { title: "Sua vez: logaritmo", exercise: "logaritmo" },
  ],
};

const trigonometria: Lesson = {
  id: "trigonometria", area: "functions", kind: "roteiro",
  title: "Trigonometria: amplitude e período",
  summary: "Como a e b deformam a senoide",
  steps: [
    {
      title: "A senoide",
      text: ["$y = \\operatorname{sen}(x)$ oscila entre $-1$ e $1$ e se repete a cada $2\\pi \\approx 6{,}28$."],
      scene: { module: "functions", expressions: ["y = sen(x)"], view: view(3, 0, 55) },
    },
    {
      title: "Amplitude",
      text: ["Em $y = a\\operatorname{sen}(x)$, o $a$ estica a curva na vertical. A **amplitude** é $|a|$."],
      scene: { module: "functions", expressions: ["y = a·sen(x)", "y = sen(x)"], params: { a: { value: 0.5, min: 0.5, max: 3, playing: true } }, view: view(3, 0, 50) },
    },
    {
      title: "Período",
      text: [
        "Em $y = \\operatorname{sen}(bx)$, o $b$ comprime a curva na horizontal.",
        "O **período** passa a ser $P = \\dfrac{2\\pi}{b}$: com $b = 2$, a onda se repete a cada $\\pi$.",
      ],
      scene: { module: "functions", expressions: ["y = sen(b·x)", "y = sen(x)"], params: { b: { value: 0.5, min: 0.5, max: 4, playing: true } }, view: view(3, 0, 50) },
    },
    { title: "Sua vez", exercise: "trig" },
    { title: "Mais uma", exercise: "trig" },
  ],
};

/* ---------- Geometria ---------- */

const distanciaLesson: Lesson = {
  id: "distancia", area: "geometry", kind: "roteiro",
  title: "Distância entre pontos e ponto médio",
  summary: "Pitágoras no plano cartesiano",
  steps: [
    {
      title: "Dois pontos no plano",
      text: ["Como medir a distância entre $A(1, 1)$ e $B(5, 4)$ sem régua?"],
      scene: {
        module: "geometry", view: view(3, 2.5),
        build: () => { const g = geo(); const A = g.pt("A", 1, 1), B = g.pt("B", 5, 4); g.put("d", g.P[1], { type: "segment", a: A, b: B }); return g.objs; },
      },
    },
    {
      title: "Um triângulo escondido",
      text: [
        "Andando só na horizontal e depois só na vertical, chegamos de $A$ a $B$ formando um **triângulo retângulo**.",
        "Os catetos medem $\\Delta x = 5 - 1 = 4$ e $\\Delta y = 4 - 1 = 3$.",
      ],
      scene: {
        module: "geometry", view: view(3, 2.5), measures: true,
        build: () => {
          const g = geo();
          const A = g.pt("A", 1, 1), B = g.pt("B", 5, 4), C = g.pt("C", 5, 1, g.P[7]);
          g.put("d", g.P[1], { type: "segment", a: A, b: B });
          g.put("Δx", g.P[2], { type: "segment", a: A, b: C });
          g.put("Δy", g.P[3], { type: "segment", a: C, b: B });
          g.put("α", g.P[3], { type: "angle", a: B, vertex: C, c: A });
          return g.objs;
        },
      },
    },
    {
      title: "A fórmula da distância",
      text: [
        "Por Pitágoras: $d^2 = \\Delta x^2 + \\Delta y^2$, ou seja, $d = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$.",
        "Aqui: $d = \\sqrt{16 + 9} = 5$. Arraste os pontos e veja as medidas mudarem.",
      ],
    },
    { title: "Sua vez: distância", exercise: "distancia" },
    {
      title: "Ponto médio",
      text: ["O ponto médio fica no meio do caminho: suas coordenadas são as **médias** das coordenadas dos extremos.", "$M = \\left(\\dfrac{x_A + x_B}{2},\\ \\dfrac{y_A + y_B}{2}\\right)$"],
      scene: {
        module: "geometry", view: view(1, 1),
        build: () => { const g = geo(); const A = g.pt("A", -2, -1), B = g.pt("B", 4, 3); g.put("s", g.P[1], { type: "segment", a: A, b: B }); g.put("M", g.P[3], { type: "midpoint", a: A, b: B }); return g.objs; },
      },
    },
    { title: "Sua vez: ponto médio", exercise: "ponto-medio" },
  ],
};

const poligonos: Lesson = {
  id: "poligonos", area: "geometry", kind: "roteiro",
  title: "Ângulos dos polígonos",
  summary: "Soma dos ângulos internos e polígonos regulares",
  steps: [
    {
      title: "Triângulo: 180°",
      text: ["Em todo triângulo, a soma dos ângulos internos é $180^\\circ$. Mova os vértices e confira."],
      scene: {
        module: "geometry", view: view(2, 1.5, 60),
        build: () => {
          const g = geo();
          const A = g.pt("A", 0, 0), B = g.pt("B", 5, 0), C = g.pt("C", 1.5, 3.5);
          g.put("pol1", g.P[1], { type: "polygon", points: [A, B, C] });
          g.put("α", g.P[3], { type: "angle", a: B, vertex: A, c: C });
          g.put("β", g.P[2], { type: "angle", a: C, vertex: B, c: A });
          g.put("γ", g.P[4], { type: "angle", a: A, vertex: C, c: B });
          return g.objs;
        },
      },
    },
    {
      title: "Dividindo em triângulos",
      text: [
        "Num polígono de $n$ lados, as diagonais que saem de um vértice o dividem em $n - 2$ triângulos.",
        "Por isso: $S = (n - 2) \\cdot 180^\\circ$. No hexágono: $S = 4 \\cdot 180^\\circ = 720^\\circ$.",
      ],
      scene: {
        module: "geometry", view: view(1, 1.7, 85),
        build: () => {
          const g = geo();
          const A = g.pt("A", 0, 0), B = g.pt("B", 2, 0);
          const vs = [A, B];
          "CDEF".split("").forEach((l, i) => vs.push(g.put(l, g.P[7], { type: "regvertex", a: A, b: B, n: 6, k: i + 3 })));
          g.put("pol1", g.P[5], { type: "polygon", points: vs });
          for (const k of [2, 3, 4]) g.put(`d${k}`, g.P[3], { type: "segment", a: A, b: vs[k] });
          return g.objs;
        },
      },
    },
    { title: "Sua vez: soma dos ângulos", exercise: "soma-angulos" },
    {
      title: "Polígonos regulares",
      text: [
        "Num polígono **regular**, todos os lados e todos os ângulos são iguais.",
        "Cada ângulo interno mede $a_i = \\dfrac{(n - 2) \\cdot 180^\\circ}{n}$. No hexágono regular: $\\dfrac{720^\\circ}{6} = 120^\\circ$.",
      ],
      scene: {
        module: "geometry", view: view(1, 1.7, 85),
        build: () => {
          const g = geo();
          const A = g.pt("A", 0, 0), B = g.pt("B", 2, 0);
          const vs = [A, B];
          "CDEF".split("").forEach((l, i) => vs.push(g.put(l, g.P[7], { type: "regvertex", a: A, b: B, n: 6, k: i + 3 })));
          g.put("pol1", g.P[5], { type: "polygon", points: vs });
          g.put("α", g.P[3], { type: "angle", a: vs[2], vertex: vs[1], c: vs[0] });
          return g.objs;
        },
      },
    },
    { title: "Sua vez: ângulo interno", exercise: "angulo-regular" },
  ],
};

const circunferencia: Lesson = {
  id: "circunferencia", area: "geometry", kind: "roteiro",
  title: "Circunferência: equação, área e comprimento",
  summary: "Centro, raio e a equação reduzida",
  steps: [
    {
      title: "O que é uma circunferência",
      text: ["É o conjunto dos pontos que estão à mesma distância $r$ (o **raio**) de um ponto fixo $O$ (o **centro**)."],
      scene: {
        module: "geometry", view: view(2, 1), measures: true,
        build: () => {
          const g = geo();
          const O = g.pt("O", 2, 1), P = g.pt("P", 5, 1, g.P[7]);
          g.put("c", g.P[2], { type: "circle", center: O, through: P });
          g.put("r", g.P[3], { type: "segment", a: O, b: P });
          return g.objs;
        },
      },
    },
    {
      title: "Equação reduzida",
      text: [
        "Usando a distância entre pontos, um ponto $(x, y)$ está na circunferência quando $(x - a)^2 + (y - b)^2 = r^2$, em que $(a, b)$ é o centro.",
        "Nesta figura: $(x - 2)^2 + (y - 1)^2 = 9$. Cuidado com os sinais: $x - 2$ indica centro em $x = 2$.",
      ],
    },
    { title: "Sua vez: equação", exercise: "circunferencia" },
    {
      title: "Comprimento e área",
      text: ["Comprimento da circunferência: $C = 2\\pi r$.", "Área do círculo: $A = \\pi r^2$."],
    },
    { title: "Sua vez: área ou comprimento", exercise: "circulo" },
  ],
};

/* ---------- Sólidos ---------- */

const prismas: Lesson = {
  id: "prismas", area: "solids", kind: "roteiro",
  title: "Prismas, pirâmides e a relação de Euler",
  summary: "Vértices, arestas, faces e planificação",
  steps: [
    {
      title: "O prisma",
      text: ["Um prisma tem **duas bases** iguais e paralelas, ligadas por faces laterais que são paralelogramos (retângulos, se o prisma é reto)."],
      scene: { module: "solids", kind: "prisma", values: { n: 6, l: 1.5, h: 3 }, autoRotate: true },
    },
    {
      title: "Contando os elementos",
      text: [
        "No modo aramado fica fácil contar. No prisma hexagonal: $V = 12$ vértices, $A = 18$ arestas e $F = 8$ faces.",
        "Em geral, com base de $n$ lados: $V = 2n$, $A = 3n$, $F = n + 2$.",
      ],
      scene: { module: "solids", kind: "prisma", values: { n: 6, l: 1.5, h: 3 }, mode: "aramado" },
    },
    {
      title: "Relação de Euler",
      text: [
        "Para todo poliedro convexo: $V - A + F = 2$.",
        "No prisma hexagonal: $12 - 18 + 8 = 2$. Na pirâmide quadrangular: $5 - 8 + 5 = 2$.",
      ],
      scene: { module: "solids", kind: "piramide", values: { n: 4, l: 3, h: 3 }, mode: "aramado", autoRotate: true },
    },
    { title: "Sua vez: Euler", exercise: "euler" },
    {
      title: "Planificação",
      text: [
        "Abrindo o prisma, vemos as duas bases e um retângulo para cada lado da base.",
        "Por isso a área lateral é $A_\\ell = n \\cdot \\ell \\cdot h$ e a área total é $A_t = A_\\ell + 2A_b$.",
      ],
      scene: { module: "solids", kind: "prisma", values: { n: 5, l: 1.5, h: 3 }, mode: "planificacao" },
    },
    { title: "Sua vez: área lateral", exercise: "area-lateral" },
  ],
};

const redondos: Lesson = {
  id: "redondos", area: "solids", kind: "roteiro",
  title: "Cilindro, cone e esfera: volumes",
  summary: "Do cilindro ao cone e à esfera",
  steps: [
    {
      title: "Cilindro",
      text: ["Como no prisma, o volume é **área da base vezes altura**: $V = \\pi r^2 h$."],
      scene: { module: "solids", kind: "cilindro", values: { r: 1.5, h: 3.5 }, autoRotate: true },
    },
    {
      title: "Planificação do cilindro",
      text: ["A lateral vira um retângulo de base $2\\pi r$ (o contorno da base) e altura $h$: $A_\\ell = 2\\pi r h$."],
      scene: { module: "solids", kind: "cilindro", values: { r: 1.2, h: 3 }, mode: "planificacao" },
    },
    { title: "Sua vez: cilindro", exercise: "cilindro" },
    {
      title: "Cone",
      text: [
        "O cone tem **um terço** do volume do cilindro de mesma base e altura: $V = \\dfrac{\\pi r^2 h}{3}$.",
        "A geratriz $g$, o raio e a altura formam um triângulo retângulo: $g^2 = r^2 + h^2$.",
      ],
      scene: { module: "solids", kind: "cone", values: { r: 1.8, h: 3.5 }, mode: "transparente", autoRotate: true },
    },
    { title: "Sua vez: cone", exercise: "cone" },
    {
      title: "Esfera",
      text: ["Volume: $V = \\dfrac{4}{3}\\pi r^3$. Área da superfície: $A = 4\\pi r^2$."],
      scene: { module: "solids", kind: "esfera", values: { r: 2 }, autoRotate: true },
    },
    { title: "Sua vez: esfera", exercise: "esfera" },
  ],
};

const secoes: Lesson = {
  id: "secoes", area: "solids", kind: "roteiro",
  title: "Seções planas dos sólidos",
  summary: "O que aparece quando cortamos um sólido",
  steps: [
    {
      title: "Cortando um cubo",
      text: ["Um plano paralelo à base corta o cubo num **quadrado** igual à base."],
      scene: { module: "solids", kind: "cubo", values: { a: 3 }, cut: { tilt: 0, position: 0.5 } },
    },
    {
      title: "Inclinando o plano",
      text: [
        "Inclinando o plano, a seção muda de forma: pode virar retângulo, triângulo, pentágono ou até **hexágono**.",
        "Use o painel do sólido para mexer na inclinação e na posição do corte.",
      ],
      scene: { module: "solids", kind: "cubo", values: { a: 3 }, cut: { tilt: 35, position: 0.5 } },
      note: "Mostre os painéis para a turma ver os controles do plano de corte.",
    },
    {
      title: "Cilindro",
      text: ["Paralelo à base: **círculo**. Inclinado: **elipse**. Vertical pelo eixo: **retângulo**."],
      scene: { module: "solids", kind: "cilindro", values: { r: 1.5, h: 5 }, cut: { tilt: 30, position: 0.5 } },
    },
    {
      title: "Cone e as cônicas",
      text: [
        "Cortando o cone com planos cada vez mais inclinados aparecem o **círculo**, a **elipse**, a **parábola** e a **hipérbole**.",
        "Por isso essas curvas se chamam **cônicas**.",
      ],
      scene: { module: "solids", kind: "cone", values: { r: 1.8, h: 3.5 }, cut: { tilt: 40, position: 0.5 } },
    },
    { title: "Sua vez", exercise: "secoes" },
    { title: "Mais uma", exercise: "secoes" },
  ],
};

export const LESSONS: Lesson[] = [afim, quadratica, expLog, trigonometria, distanciaLesson, poligonos, circunferencia, prismas, redondos, secoes];

/* ---------- Listas de exercícios (sorteadas na hora) ---------- */

export interface ListDef { id: string; area: Area | "mix"; title: string; summary: string }

export const LISTS: ListDef[] = [
  { id: "lista-functions", area: "functions", title: "Lista de funções", summary: "Afim, quadrática, exponencial, logaritmo e trigonometria" },
  { id: "lista-geometry", area: "geometry", title: "Lista de geometria plana", summary: "Distâncias, ângulos, áreas e circunferência" },
  { id: "lista-solids", area: "solids", title: "Lista de sólidos", summary: "Volumes, áreas, Euler e seções" },
  { id: "lista-mix", area: "mix", title: "Revisão geral", summary: "Um pouco de tudo, para revisar antes da prova" },
];

/** Monta uma lista com `count` exercícios sorteados, sem repetir o tipo enquanto der. */
export function buildList(def: ListDef, count = 8): Lesson {
  const pool = GENERATORS.filter((g) => def.area === "mix" || g.area === def.area);
  const seed = newSeed();
  const order = [...pool].sort((a, b) => ((hash(a.id) ^ seed) % 997) - ((hash(b.id) ^ seed) % 997));
  const steps: Step[] = Array.from({ length: count }, (_, i) => {
    const g = order[i % order.length];
    return { title: `Exercício ${i + 1}: ${g.title}`, exercise: g.id, seed: seed + i * 7919 };
  });
  return { id: def.id, area: def.area, kind: "lista", title: def.title, summary: def.summary, steps };
}

function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}
