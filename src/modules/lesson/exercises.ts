/**
 * Geradores de exercícios com resposta verificada.
 * Cada gerador recebe um sorteador com semente, então "Outro parecido" cria
 * números novos e a mesma semente sempre gera o mesmo exercício.
 * Textos: parágrafos com fórmulas entre $...$ e **negrito**.
 */
import type { AnswerSpec } from "./answer";
import { brNum, texNum } from "./answer";
import { geo, type Scene } from "./scene";
import { STATS_GENERATORS } from "./statsExercises";

export type Area = "functions" | "geometry" | "solids" | "stats";

export interface Exercise {
  prompt: string[];
  answer: AnswerSpec;
  hint: string;
  solution: string[];
  /** Cena mostrada junto com o enunciado. */
  scene?: Scene;
  /** Cena mostrada depois do acerto (ou ao ver a resolução). */
  reveal?: Scene;
  placeholder?: string;
}

export interface ExerciseGen {
  id: string;
  area: Area;
  title: string;
  make: (r: Rng) => Exercise;
}

/* ---------- Sorteio com semente ---------- */

export interface Rng {
  (): number;
  int(a: number, b: number): number;
  nz(a: number, b: number): number;
  pick<T>(xs: readonly T[]): T;
}

export function rng(seed: number): Rng {
  let s = seed >>> 0 || 1;
  const next = (() => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }) as Rng;
  next.int = (a, b) => a + Math.floor(next() * (b - a + 1));
  next.nz = (a, b) => { let v = 0; while (v === 0) v = next.int(a, b); return v; };
  next.pick = (xs) => xs[Math.floor(next() * xs.length)];
  return next;
}

export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

/* ---------- Formatação ---------- */

/** Polinômio a partir dos coeficientes (maior grau primeiro), em LaTeX ou na notação do app. */
export function poly(cs: number[], mode: "tex" | "app" = "tex"): string {
  const deg = cs.length - 1;
  let out = "";
  cs.forEach((c, i) => {
    const p = deg - i;
    if (c === 0) return;
    const abs = Math.abs(c);
    const coef = abs === 1 && p > 0 ? "" : mode === "tex" ? texNum(abs) : brNum(abs);
    const v = p === 0 ? "" : p === 1 ? "x" : mode === "tex" ? `x^{${p}}` : p === 2 ? "x²" : `x^${p}`;
    out += out ? ` ${c < 0 ? "-" : "+"} ${coef}${v}` : `${c < 0 ? "-" : ""}${coef}${v}`;
  });
  return out || "0";
}

const t = texNum;
/** Número entre parênteses quando negativo, para substituições: 3·(−2). */
const tp = (n: number) => (n < 0 ? `(${t(n)})` : t(n));
/** Ponto em LaTeX: (2, -1) ou (2{,}5;\ 1) quando há decimais. */
const tpt = (x: number, y: number) =>
  Number.isInteger(x) && Number.isInteger(y) ? `(${t(x)},\\ ${t(y)})` : `(${t(x)};\\ ${t(y)})`;
/** k·π em LaTeX, com fração quando preciso. */
function piTex(num: number, den = 1): string {
  const g = gcd(Math.abs(num), den);
  const n = num / g, d = den / g;
  const coef = d === 1 ? (n === 1 ? "" : t(n)) : `\\dfrac{${n}}{${d}}`;
  return `${coef}\\pi`;
}
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

const blankPlane: Scene = { module: "functions", expressions: [""] };
const fview = (cx: number, cy: number, scale = 45) => ({ cx, cy, scale });

/* ------------------------------------------------------------------ */
/* Funções                                                             */
/* ------------------------------------------------------------------ */

const afimRaiz: ExerciseGen = {
  id: "afim-raiz", area: "functions", title: "Zero da função afim",
  make: (r) => {
    const a = r.nz(-4, 4), x0 = r.int(-5, 5), b = -a * x0;
    return {
      prompt: [`Qual é o zero (a raiz) da função $f(x) = ${poly([a, b])}$?`],
      answer: { type: "number", value: x0 },
      hint: "O zero é o valor de $x$ que faz $f(x) = 0$. Iguale a expressão a zero e isole o $x$.",
      solution: [
        `$${poly([a, b])} = 0$`,
        `$${t(a)}x = ${t(-b)}$`,
        `$x = \\dfrac{${t(-b)}}{${t(a)}} = ${t(x0)}$`,
        "No gráfico, é o ponto onde a reta corta o eixo $x$.",
      ],
      scene: blankPlane,
      reveal: { module: "functions", expressions: [`f(x) = ${poly([a, b], "app")}`], view: fview(x0, 0) },
    };
  },
};

const afimCoef: ExerciseGen = {
  id: "afim-coef", area: "functions", title: "Coeficiente angular",
  make: (r) => {
    const a = r.nz(-3, 3), b = r.int(-3, 3), x1 = r.int(-3, 0), x2 = x1 + r.int(1, 3);
    const y1 = a * x1 + b, y2 = a * x2 + b;
    const g = geo();
    const A = g.pt("A", x1, y1), B = g.pt("B", x2, y2);
    return {
      prompt: [`Uma reta passa pelos pontos $A${tpt(x1, y1)}$ e $B${tpt(x2, y2)}$. Qual é o coeficiente angular $a$ dessa reta?`],
      answer: { type: "number", value: a },
      hint: "O coeficiente angular é a variação de $y$ dividida pela variação de $x$: $a = \\dfrac{\\Delta y}{\\Delta x}$.",
      solution: [
        `$a = \\dfrac{y_B - y_A}{x_B - x_A} = \\dfrac{${t(y2)} - ${tp(y1)}}{${t(x2)} - ${tp(x1)}} = \\dfrac{${t(y2 - y1)}}{${t(x2 - x1)}} = ${t(a)}$`,
        a > 0 ? "Como $a > 0$, a reta é crescente." : "Como $a < 0$, a reta é decrescente.",
      ],
      scene: { module: "geometry", build: () => g.objs.filter((o) => o.id === A || o.id === B), view: fview((x1 + x2) / 2, (y1 + y2) / 2, 45) },
      reveal: { module: "functions", expressions: [`y = ${poly([a, b], "app")}`], view: fview((x1 + x2) / 2, (y1 + y2) / 2) },
    };
  },
};

function quadRoots(r: Rng) {
  let r1 = r.int(-5, 4), r2 = r.int(r1 + 1, 5);
  if (r2 - r1 > 7) r2 = r1 + r.int(1, 6);
  const k = r.pick([1, 1, -1, 2]);
  return { r1, r2, k, cs: [k, -k * (r1 + r2), k * r1 * r2] };
}

const quadRaizes: ExerciseGen = {
  id: "quad-raizes", area: "functions", title: "Raízes da quadrática",
  make: (r) => {
    const { r1, r2, cs } = quadRoots(r);
    const [a, b, c] = cs, D = b * b - 4 * a * c, sq = Math.sqrt(D);
    return {
      prompt: [`Encontre as raízes de $f(x) = ${poly(cs)}$.`],
      answer: { type: "set", values: [r1, r2] },
      placeholder: "Ex.: -1; 3",
      hint: "Use Bhaskara: $\\Delta = b^2 - 4ac$ e $x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$. Separe as respostas com ponto e vírgula.",
      solution: [
        `$a = ${t(a)},\\ b = ${t(b)},\\ c = ${t(c)}$`,
        `$\\Delta = ${tp(b)}^2 - 4 \\cdot ${tp(a)} \\cdot ${tp(c)} = ${t(D)}$`,
        `$x = \\dfrac{${t(-b)} \\pm ${t(sq)}}{${t(2 * a)}}$, então $x_1 = ${t(Math.min(r1, r2))}$ e $x_2 = ${t(Math.max(r1, r2))}$.`,
        "No gráfico, as raízes são os pontos onde a parábola corta o eixo $x$.",
      ],
      scene: blankPlane,
      reveal: { module: "functions", expressions: [`f(x) = ${poly(cs, "app")}`], view: fview((r1 + r2) / 2, 0, 40) },
    };
  },
};

const quadVertice: ExerciseGen = {
  id: "quad-vertice", area: "functions", title: "Vértice da parábola",
  make: (r) => {
    const a = r.pick([1, -1, 2, -2]), h = r.int(-4, 4), k = r.int(-5, 5);
    const cs = [a, -2 * a * h, a * h * h + k];
    return {
      prompt: [`Quais são as coordenadas do vértice da parábola $y = ${poly(cs)}$?`],
      answer: { type: "point", x: h, y: k },
      placeholder: "Ex.: (2; -1)",
      hint: "$x_v = -\\dfrac{b}{2a}$. Depois, substitua $x_v$ na função para achar $y_v$.",
      solution: [
        `$x_v = -\\dfrac{${tp(cs[1])}}{2 \\cdot ${tp(a)}} = ${t(h)}$`,
        `$y_v = ${t(a)}\\cdot${tp(h)}^2 ${cs[1] < 0 ? "-" : "+"} ${t(Math.abs(cs[1]))}\\cdot${tp(h)} ${cs[2] < 0 ? "-" : "+"} ${t(Math.abs(cs[2]))} = ${t(k)}$`,
        `Vértice: $V${tpt(h, k)}$. Como $a ${a > 0 ? "> 0" : "< 0"}$, é um ponto de ${a > 0 ? "mínimo" : "máximo"}.`,
      ],
      scene: blankPlane,
      reveal: { module: "functions", expressions: [`y = ${poly(cs, "app")}`], view: fview(h, k / 2, 40) },
    };
  },
};

const quadDelta: ExerciseGen = {
  id: "quad-delta", area: "functions", title: "Quantas raízes reais?",
  make: (r) => {
    const kind = r.int(0, 2);
    let cs: number[];
    if (kind === 2) cs = quadRoots(r).cs;
    else if (kind === 1) { const x0 = r.int(-3, 3), a = r.pick([1, -1]); cs = [a, -2 * a * x0, a * x0 * x0]; }
    else { const a = r.pick([1, -1, 2]), h = r.int(-3, 3), k = r.int(1, 4) * Math.sign(a); cs = [a, -2 * a * h, a * h * h + k]; }
    const [a, b, c] = cs, D = b * b - 4 * a * c;
    return {
      prompt: [`Quantas raízes reais tem a função $f(x) = ${poly(cs)}$?`],
      answer: { type: "choice", options: ["Nenhuma raiz real", "Uma raiz real (dupla)", "Duas raízes reais diferentes"], correct: kind },
      hint: "Calcule o discriminante $\\Delta = b^2 - 4ac$ e veja o sinal dele.",
      solution: [
        `$\\Delta = ${tp(b)}^2 - 4 \\cdot ${tp(a)} \\cdot ${tp(c)} = ${t(D)}$`,
        D > 0 ? "$\\Delta > 0$: duas raízes reais diferentes. A parábola corta o eixo $x$ em dois pontos."
          : D === 0 ? "$\\Delta = 0$: uma raiz dupla. A parábola só encosta no eixo $x$."
          : "$\\Delta < 0$: nenhuma raiz real. A parábola não toca o eixo $x$.",
      ],
      scene: blankPlane,
      reveal: { module: "functions", expressions: [`f(x) = ${poly(cs, "app")}`], view: fview(-b / (2 * a), 0, 40) },
    };
  },
};

const valorFuncao: ExerciseGen = {
  id: "valor", area: "functions", title: "Valor numérico",
  make: (r) => {
    const cs = [r.nz(-3, 3), r.int(-5, 5), r.int(-6, 6)], n = r.int(-3, 3);
    const v = cs[0] * n * n + cs[1] * n + cs[2];
    return {
      prompt: [`Dada $f(x) = ${poly(cs)}$, calcule $f(${t(n)})$.`],
      answer: { type: "number", value: v },
      hint: `Troque cada $x$ por $${tp(n)}$ e faça as contas, começando pela potência.`,
      solution: [
        `$f(${t(n)}) = ${t(cs[0])}\\cdot${tp(n)}^2 ${cs[1] < 0 ? "-" : "+"} ${t(Math.abs(cs[1]))}\\cdot${tp(n)} ${cs[2] < 0 ? "-" : "+"} ${t(Math.abs(cs[2]))}$`,
        `$f(${t(n)}) = ${t(cs[0] * n * n)} ${cs[1] * n < 0 ? "-" : "+"} ${t(Math.abs(cs[1] * n))} ${cs[2] < 0 ? "-" : "+"} ${t(Math.abs(cs[2]))} = ${t(v)}$`,
      ],
      reveal: { module: "functions", expressions: [`f(x) = ${poly(cs, "app")}`], view: fview(n, v / 2, 35) },
    };
  },
};

const exponencial: ExerciseGen = {
  id: "exponencial", area: "functions", title: "Equação exponencial",
  make: (r) => {
    const b = r.pick([2, 2, 3, 5]), x = r.int(1, b === 2 ? 6 : b === 3 ? 4 : 3), N = b ** x;
    return {
      prompt: [`Resolva a equação $${b}^x = ${N}$.`],
      answer: { type: "number", value: x },
      hint: `Escreva $${N}$ como uma potência de base $${b}$.`,
      solution: [`$${N} = ${b}^{${x}}$`, `$${b}^x = ${b}^{${x}} \\Rightarrow x = ${x}$`],
    };
  },
};

const logaritmo: ExerciseGen = {
  id: "logaritmo", area: "functions", title: "Logaritmo",
  make: (r) => {
    const b = r.pick([2, 3, 10]), x = r.int(b === 10 ? -2 : -1, b === 2 ? 6 : b === 3 ? 4 : 4);
    const argTex = x >= 0 ? t(b ** x) : `\\dfrac{1}{${b ** -x}}`;
    const lg = b === 10 ? "\\log" : `\\log_{${b}}`;
    return {
      prompt: [`Calcule $${lg} ${argTex}$.`],
      answer: { type: "number", value: x },
      hint: `$${lg} N = x$ significa $${b}^x = N$. Qual expoente leva $${b}$ até esse número?`,
      solution: [
        `$${lg} ${argTex} = x \\iff ${b}^x = ${argTex}$`,
        `Como $${b}^{${x}} = ${argTex}$, a resposta é $${t(x)}$.`,
      ],
    };
  },
};

const trigPeriodo: ExerciseGen = {
  id: "trig", area: "functions", title: "Amplitude e período",
  make: (r) => {
    const A = r.pick([1, 2, 3]), B = r.pick([1, 2, 3, 4]), fn = r.pick(["sen", "cos"]);
    const askPeriod = r() < 0.6;
    const f = `${A === 1 ? "" : A}${fn === "sen" ? "\\operatorname{sen}" : "\\cos"}(${B === 1 ? "" : B}x)`;
    const app = `y = ${A === 1 ? "" : A + "·"}${fn}(${B === 1 ? "" : B + "·"}x)`;
    return {
      prompt: [`Na função $y = ${f}$, qual é ${askPeriod ? "o **período**" : "a **amplitude**"}?`],
      answer: askPeriod ? { type: "number", value: (2 * Math.PI) / B, tex: piTex(2, B) } : { type: "number", value: A },
      placeholder: askPeriod ? "Ex.: π/2" : undefined,
      hint: askPeriod ? "Em $y = a\\operatorname{sen}(bx)$, o período é $\\dfrac{2\\pi}{b}$. Pode escrever π na resposta." : "A amplitude é o quanto a curva sobe acima do eixo central: em $y = a\\operatorname{sen}(bx)$, vale $|a|$.",
      solution: askPeriod
        ? [`$P = \\dfrac{2\\pi}{${B}} = ${piTex(2, B)}$`, "É o comprimento de uma onda completa no gráfico."]
        : [`A amplitude é $|${A}| = ${A}$: a curva vai de $${-A}$ até $${A}$.`],
      reveal: { module: "functions", expressions: [app], view: fview(Math.PI / B * 1.5, 0, 55) },
    };
  },
};

const sistema: ExerciseGen = {
  id: "sistema", area: "functions", title: "Interseção de retas",
  make: (r) => {
    const p = r.int(-3, 3), q = r.int(-3, 3), a1 = r.nz(-3, 3);
    let a2 = r.nz(-3, 3);
    while (a2 === a1) a2 = r.nz(-3, 3);
    const b1 = q - a1 * p, b2 = q - a2 * p;
    return {
      prompt: [`Em que ponto as retas $y = ${poly([a1, b1])}$ e $y = ${poly([a2, b2])}$ se encontram?`],
      answer: { type: "point", x: p, y: q },
      placeholder: "Ex.: (1; 2)",
      hint: "No ponto de encontro, os dois $y$ são iguais. Iguale as expressões e ache o $x$; depois calcule o $y$.",
      solution: [
        `$${poly([a1, b1])} = ${poly([a2, b2])}$`,
        `$${t(a1 - a2)}x = ${t(b2 - b1)} \\Rightarrow x = ${t(p)}$`,
        `$y = ${t(a1)}\\cdot${tp(p)} ${b1 < 0 ? "-" : "+"} ${t(Math.abs(b1))} = ${t(q)}$`,
        `As retas se cruzam em $${tpt(p, q)}$.`,
      ],
      scene: blankPlane,
      reveal: { module: "functions", expressions: [`y = ${poly([a1, b1], "app")}`, `y = ${poly([a2, b2], "app")}`], view: fview(p, q) },
    };
  },
};

/* ------------------------------------------------------------------ */
/* Geometria plana                                                     */
/* ------------------------------------------------------------------ */

const TRIPLES: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]];

const distancia: ExerciseGen = {
  id: "distancia", area: "geometry", title: "Distância entre pontos",
  make: (r) => {
    const [dx, dy, d] = r.pick(TRIPLES.slice(0, 4));
    const sx = r.pick([1, -1]), sy = r.pick([1, -1]);
    const x1 = -sx * r.int(0, 2), y1 = -sy * r.int(0, 2), x2 = x1 + sx * dx, y2 = y1 + sy * dy;
    const build = (full: boolean) => () => {
      const g = geo();
      const A = g.pt("A", x1, y1), B = g.pt("B", x2, y2);
      g.put("d", g.P[1], { type: "segment", a: A, b: B });
      if (full) {
        const C = g.pt("C", x2, y1, g.P[7]);
        g.put("Δx", g.P[2], { type: "segment", a: A, b: C });
        g.put("Δy", g.P[3], { type: "segment", a: C, b: B });
      }
      return g.objs;
    };
    const view = fview((x1 + x2) / 2, (y1 + y2) / 2, 45);
    return {
      prompt: [`Qual é a distância entre os pontos $A${tpt(x1, y1)}$ e $B${tpt(x2, y2)}$?`],
      answer: { type: "number", value: d },
      hint: "Monte um triângulo retângulo com catetos $\\Delta x$ e $\\Delta y$ e use Pitágoras: $d = \\sqrt{\\Delta x^2 + \\Delta y^2}$.",
      solution: [
        `$\\Delta x = ${t(x2)} - ${tp(x1)} = ${t(x2 - x1)}$ e $\\Delta y = ${t(y2)} - ${tp(y1)} = ${t(y2 - y1)}$`,
        `$d = \\sqrt{${tp(x2 - x1)}^2 + ${tp(y2 - y1)}^2} = \\sqrt{${dx * dx + dy * dy}} = ${d}$`,
      ],
      scene: { module: "geometry", build: build(false), view },
      reveal: { module: "geometry", build: build(true), measures: true, view },
    };
  },
};

const pontoMedio: ExerciseGen = {
  id: "ponto-medio", area: "geometry", title: "Ponto médio",
  make: (r) => {
    const x1 = r.int(-4, 2), y1 = r.int(-3, 3), x2 = x1 + r.int(1, 3) * 2, y2 = r.int(-3, 4);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const build = (full: boolean) => () => {
      const g = geo();
      const A = g.pt("A", x1, y1), B = g.pt("B", x2, y2);
      g.put("s", g.P[1], { type: "segment", a: A, b: B });
      if (full) g.put("M", g.P[3], { type: "midpoint", a: A, b: B });
      return g.objs;
    };
    const view = fview(mx, my, 50);
    return {
      prompt: [`Qual é o ponto médio $M$ do segmento de extremos $A${tpt(x1, y1)}$ e $B${tpt(x2, y2)}$?`],
      answer: { type: "point", x: mx, y: my },
      placeholder: "Ex.: (1; 2,5)",
      hint: "O ponto médio é a média das coordenadas: $M = \\left(\\dfrac{x_A + x_B}{2},\\ \\dfrac{y_A + y_B}{2}\\right)$.",
      solution: [
        `$x_M = \\dfrac{${t(x1)} + ${tp(x2)}}{2} = ${t(mx)}$`,
        `$y_M = \\dfrac{${t(y1)} + ${tp(y2)}}{2} = ${t(my)}$`,
        `$M${tpt(mx, my)}$`,
      ],
      scene: { module: "geometry", build: build(false), view },
      reveal: { module: "geometry", build: build(true), view },
    };
  },
};

const pitagoras: ExerciseGen = {
  id: "pitagoras", area: "geometry", title: "Teorema de Pitágoras",
  make: (r) => {
    const [ca, cb, hc] = r.pick(TRIPLES);
    const askHyp = r() < 0.5;
    const build = (full: boolean) => () => {
      const g = geo();
      const A = g.pt("A", 0, 0), B = g.pt("B", ca, 0), C = g.pt("C", 0, cb);
      g.put("pol1", g.P[1], { type: "polygon", points: [A, B, C] });
      g.put("α", g.P[3], { type: "angle", a: B, vertex: A, c: C });
      if (full) g.put("BC", g.P[2], { type: "segment", a: B, b: C });
      return g.objs;
    };
    const view = fview(ca / 2, cb / 2, 300 / Math.max(ca, cb, 4));
    return {
      prompt: askHyp
        ? [`Um triângulo retângulo tem catetos de medidas $${t(ca)}$ e $${t(cb)}$. Quanto mede a hipotenusa?`]
        : [`Num triângulo retângulo, a hipotenusa mede $${t(hc)}$ e um dos catetos mede $${t(ca)}$. Quanto mede o outro cateto?`],
      answer: { type: "number", value: askHyp ? hc : cb },
      hint: "Teorema de Pitágoras: $a^2 = b^2 + c^2$, em que $a$ é a hipotenusa (o lado oposto ao ângulo reto).",
      solution: askHyp
        ? [`$a^2 = ${t(ca)}^2 + ${t(cb)}^2 = ${t(ca * ca)} + ${t(cb * cb)} = ${t(hc * hc)}$`, `$a = \\sqrt{${t(hc * hc)}} = ${t(hc)}$`]
        : [`$${t(hc)}^2 = ${t(ca)}^2 + c^2$`, `$c^2 = ${t(hc * hc)} - ${t(ca * ca)} = ${t(cb * cb)}$`, `$c = \\sqrt{${t(cb * cb)}} = ${t(cb)}$`],
      scene: { module: "geometry", build: build(false), view },
      reveal: { module: "geometry", build: build(true), measures: true, view },
    };
  },
};

function regularPolygon(n: number, side: number, withAngle: boolean) {
  return () => {
    const g = geo();
    const A = g.pt("A", 0, 0), B = g.pt("B", side, 0);
    const vs = [A, B];
    const names = "CDEFGHIJKLMN";
    for (let k = 3; k <= n; k++) vs.push(g.put(names[k - 3], g.P[7], { type: "regvertex", a: A, b: B, n, k }));
    g.put("pol1", g.P[5], { type: "polygon", points: vs });
    if (withAngle) g.put("α", g.P[3], { type: "angle", a: vs[2], vertex: vs[1], c: vs[0] });
    return g.objs;
  };
}
const polyView = (n: number, side: number) => {
  const R = side / (2 * Math.sin(Math.PI / n));
  const apo = side / (2 * Math.tan(Math.PI / n));
  return fview(side / 2, apo, 220 / R);
};
const POLY_NAME: Record<number, string> = {
  3: "triângulo", 4: "quadrado", 5: "pentágono", 6: "hexágono", 7: "heptágono", 8: "octógono",
  9: "eneágono", 10: "decágono", 11: "undecágono", 12: "dodecágono",
};

const somaAngulos: ExerciseGen = {
  id: "soma-angulos", area: "geometry", title: "Soma dos ângulos internos",
  make: (r) => {
    const n = r.int(5, 12), S = (n - 2) * 180;
    const name = n === 4 ? "quadrilátero" : POLY_NAME[n];
    return {
      prompt: [`Qual é a soma dos ângulos internos de um ${name} (polígono de $${n}$ lados), em graus?`],
      answer: { type: "number", value: S },
      hint: "Escolha um vértice e trace as diagonais que saem dele: o polígono fica dividido em $n - 2$ triângulos, cada um com $180^\\circ$.",
      solution: [`$S = (n - 2) \\cdot 180^\\circ = (${n} - 2) \\cdot 180^\\circ = ${S}^\\circ$`],
      scene: { module: "geometry", build: regularPolygon(n, 2, false), view: polyView(n, 2) },
    };
  },
};

const anguloRegular: ExerciseGen = {
  id: "angulo-regular", area: "geometry", title: "Ângulo interno do polígono regular",
  make: (r) => {
    const n = r.pick([3, 4, 5, 6, 8, 9, 10, 12]), ai = ((n - 2) * 180) / n;
    return {
      prompt: [`Quanto mede cada ângulo interno de um ${POLY_NAME[n]} regular, em graus?`],
      answer: { type: "number", value: ai },
      hint: "Calcule a soma dos ângulos internos, $(n - 2) \\cdot 180^\\circ$, e divida pelo número de ângulos, que são todos iguais.",
      solution: [
        `$S = (${n} - 2) \\cdot 180^\\circ = ${(n - 2) * 180}^\\circ$`,
        `$a_i = \\dfrac{${(n - 2) * 180}^\\circ}{${n}} = ${t(ai)}^\\circ$`,
      ],
      scene: { module: "geometry", build: regularPolygon(n, 2, false), view: polyView(n, 2) },
      reveal: { module: "geometry", build: regularPolygon(n, 2, true), view: polyView(n, 2) },
    };
  },
};

const areaTriangulo: ExerciseGen = {
  id: "area-triangulo", area: "geometry", title: "Área do triângulo",
  make: (r) => {
    const x0 = r.int(-3, 0), y0 = r.int(-2, 0), b = r.int(2, 6), h = r.int(2, 5), s = r.int(-1, b + 1);
    const area = (b * h) / 2;
    const build = (full: boolean) => () => {
      const g = geo();
      const A = g.pt("A", x0, y0), B = g.pt("B", x0 + b, y0), C = g.pt("C", x0 + s, y0 + h);
      g.put("pol1", g.P[1], { type: "polygon", points: [A, B, C] });
      if (full) {
        const H = g.pt("H", x0 + s, y0, g.P[7]);
        g.put("h", g.P[3], { type: "segment", a: C, b: H });
      }
      return g.objs;
    };
    const view = fview(x0 + b / 2, y0 + h / 2, 50);
    return {
      prompt: [`Qual é a área do triângulo de vértices $A${tpt(x0, y0)}$, $B${tpt(x0 + b, y0)}$ e $C${tpt(x0 + s, y0 + h)}$?`],
      answer: { type: "number", value: area },
      hint: "O lado $AB$ é horizontal: use-o como base. A altura é a distância de $C$ até a reta $AB$.",
      solution: [
        `Base: $AB = ${t(x0 + b)} - ${tp(x0)} = ${b}$. Altura: $h = ${t(y0 + h)} - ${tp(y0)} = ${h}$.`,
        `$A = \\dfrac{b \\cdot h}{2} = \\dfrac{${b} \\cdot ${h}}{2} = ${t(area)}$`,
      ],
      scene: { module: "geometry", build: build(false), view },
      reveal: { module: "geometry", build: build(true), view },
    };
  },
};

const circCentroRaio: ExerciseGen = {
  id: "circunferencia", area: "geometry", title: "Equação da circunferência",
  make: (r) => {
    const a = r.int(-3, 3), b = r.int(-3, 3), R = r.int(1, 4);
    const askCenter = r() < 0.5;
    const term = (v: string, c: number) => (c === 0 ? `${v}^2` : `(${v} ${c > 0 ? "-" : "+"} ${Math.abs(c)})^2`);
    const eq = `${term("x", a)} + ${term("y", b)} = ${R * R}`;
    const build = () => {
      const g = geo();
      const O = g.pt("O", a, b), P = g.pt("P", a + R, b, g.P[7]);
      g.put("c", g.P[2], { type: "circle", center: O, through: P });
      g.put("r", g.P[3], { type: "segment", a: O, b: P });
      return g.objs;
    };
    return {
      prompt: [`A circunferência $\\lambda$ tem equação $${eq}$. ${askCenter ? "Quais são as coordenadas do centro?" : "Quanto mede o raio?"}`],
      answer: askCenter ? { type: "point", x: a, y: b } : { type: "number", value: R },
      placeholder: askCenter ? "Ex.: (2; -1)" : undefined,
      hint: "Compare com a forma reduzida $(x - a)^2 + (y - b)^2 = r^2$: o centro é $(a, b)$ e o lado direito é o raio ao quadrado.",
      solution: askCenter
        ? [`Na forma $(x - a)^2 + (y - b)^2 = r^2$, temos $a = ${t(a)}$ e $b = ${t(b)}$. ${a < 0 ? ` Atenção ao sinal: $x + ${-a}$ é o mesmo que $x - (${a})$.` : ""}`, `Centro: $O${tpt(a, b)}$.`]
        : [`$r^2 = ${R * R}$, então $r = \\sqrt{${R * R}} = ${R}$.`],
      scene: { module: "geometry", build: () => [], view: fview(a, b, 45) },
      reveal: { module: "geometry", build, measures: true, view: fview(a, b, 45) },
    };
  },
};

const circulo: ExerciseGen = {
  id: "circulo", area: "geometry", title: "Comprimento e área do círculo",
  make: (r) => {
    const R = r.int(1, 6), askArea = r() < 0.5;
    const build = () => {
      const g = geo();
      const O = g.pt("O", 0, 0), P = g.pt("P", R, 0, g.P[7]);
      g.put("c", g.P[2], { type: "circle", center: O, through: P });
      g.put("r", g.P[3], { type: "segment", a: O, b: P });
      return g.objs;
    };
    return {
      prompt: [`Um círculo tem raio $${R}$. Qual é ${askArea ? "a sua **área**" : "o **comprimento** da circunferência"}? Pode responder em função de π (como $5\\pi$) ou com o valor aproximado.`],
      answer: askArea ? { type: "number", value: Math.PI * R * R, tex: piTex(R * R) } : { type: "number", value: 2 * Math.PI * R, tex: piTex(2 * R) },
      placeholder: "Ex.: 9π",
      hint: askArea ? "Área do círculo: $A = \\pi r^2$." : "Comprimento da circunferência: $C = 2\\pi r$.",
      solution: askArea
        ? [`$A = \\pi \\cdot ${R}^2 = ${piTex(R * R)} \\approx ${t(Math.PI * R * R)}$`]
        : [`$C = 2\\pi \\cdot ${R} = ${piTex(2 * R)} \\approx ${t(2 * Math.PI * R)}$`],
      scene: { module: "geometry", build, view: fview(0, 0, 200 / R) },
    };
  },
};

/* ------------------------------------------------------------------ */
/* Sólidos                                                             */
/* ------------------------------------------------------------------ */

const cubo: ExerciseGen = {
  id: "cubo", area: "solids", title: "Cubo",
  make: (r) => {
    const a = r.int(1, 5), ask = r.pick(["volume", "area", "diagonal"] as const);
    const scene: Scene = { module: "solids", kind: "cubo", values: { a }, mode: ask === "diagonal" ? "transparente" : "solido" };
    const q = { volume: "o volume", area: "a área total", diagonal: "a diagonal" }[ask];
    return {
      prompt: [`Um cubo tem aresta $a = ${a}$. Qual é ${q} dele?`],
      answer: ask === "volume" ? { type: "number", value: a ** 3 }
        : ask === "area" ? { type: "number", value: 6 * a * a }
        : { type: "number", value: a * Math.sqrt(3), tex: `${a === 1 ? "" : a}\\sqrt{3}` },
      placeholder: ask === "diagonal" ? "Ex.: 2√3" : undefined,
      hint: { volume: "$V = a^3$", area: "O cubo tem 6 faces quadradas iguais: $A_t = 6a^2$.", diagonal: "$d = a\\sqrt{3}$. Pode escrever √ na resposta." }[ask],
      solution: [{
        volume: `$V = ${a}^3 = ${a ** 3}$`,
        area: `$A_t = 6 \\cdot ${a}^2 = ${6 * a * a}$`,
        diagonal: `$d = ${a}\\sqrt{3} \\approx ${t(a * Math.sqrt(3))}$`,
      }[ask]],
      scene,
    };
  },
};

const paralelepipedo: ExerciseGen = {
  id: "paralelepipedo", area: "solids", title: "Paralelepípedo",
  make: (r) => {
    const a = r.int(2, 6), b = r.int(1, 5), c = r.int(1, 5), ask = r.pick(["volume", "area", "diagonal"] as const);
    const D2 = a * a + b * b + c * c;
    const sq = Math.sqrt(D2);
    return {
      prompt: [`Um paralelepípedo reto-retângulo tem dimensões $${a}$, $${b}$ e $${c}$. Qual é ${{ volume: "o volume", area: "a área total", diagonal: "a diagonal" }[ask]}?`],
      answer: ask === "volume" ? { type: "number", value: a * b * c }
        : ask === "area" ? { type: "number", value: 2 * (a * b + a * c + b * c) }
        : { type: "number", value: sq, tex: Number.isInteger(sq) ? `${sq}` : `\\sqrt{${D2}}` },
      placeholder: ask === "diagonal" ? "Ex.: √29" : undefined,
      hint: { volume: "$V = a \\cdot b \\cdot c$", area: "São 3 pares de faces retangulares: $A_t = 2(ab + ac + bc)$.", diagonal: "$d = \\sqrt{a^2 + b^2 + c^2}$" }[ask],
      solution: [{
        volume: `$V = ${a} \\cdot ${b} \\cdot ${c} = ${a * b * c}$`,
        area: `$A_t = 2(${a * b} + ${a * c} + ${b * c}) = ${2 * (a * b + a * c + b * c)}$`,
        diagonal: `$d = \\sqrt{${a}^2 + ${b}^2 + ${c}^2} = \\sqrt{${D2}}${Number.isInteger(sq) ? ` = ${sq}` : ` \\approx ${t(sq)}`}$`,
      }[ask]],
      scene: { module: "solids", kind: "paralelepipedo", values: { a, b, c }, mode: ask === "diagonal" ? "transparente" : "solido" },
    };
  },
};

const cilindro: ExerciseGen = {
  id: "cilindro", area: "solids", title: "Cilindro",
  make: (r) => {
    const R = r.int(1, 3), h = r.int(2, 6), askV = r() < 0.6;
    return {
      prompt: [`Um cilindro reto tem raio da base $${R}$ e altura $${h}$. Qual é ${askV ? "o volume" : "a área lateral"}? Pode responder em função de π.`],
      answer: askV ? { type: "number", value: Math.PI * R * R * h, tex: piTex(R * R * h) } : { type: "number", value: 2 * Math.PI * R * h, tex: piTex(2 * R * h) },
      placeholder: "Ex.: 12π",
      hint: askV ? "Volume do cilindro: área da base vezes a altura, $V = \\pi r^2 h$." : "Planificada, a lateral é um retângulo de base $2\\pi r$ e altura $h$.",
      solution: askV
        ? [`$V = \\pi \\cdot ${R}^2 \\cdot ${h} = ${piTex(R * R * h)} \\approx ${t(Math.PI * R * R * h)}$`]
        : [`$A_\\ell = 2\\pi \\cdot ${R} \\cdot ${h} = ${piTex(2 * R * h)} \\approx ${t(2 * Math.PI * R * h)}$`],
      scene: { module: "solids", kind: "cilindro", values: { r: R, h }, mode: askV ? "solido" : "planificacao" },
    };
  },
};

const cone: ExerciseGen = {
  id: "cone", area: "solids", title: "Cone",
  make: (r) => {
    if (r() < 0.45) {
      const [R, h, g] = r.pick([[3, 4, 5], [1.5, 2, 2.5], [2.4, 1.8, 3], [1.2, 1.6, 2]] as const);
      return {
        prompt: [`Um cone reto tem raio da base $${t(R)}$ e altura $${t(h)}$. Quanto mede a geratriz $g$?`],
        answer: { type: "number", value: g },
        hint: "Altura, raio e geratriz formam um triângulo retângulo, com a geratriz como hipotenusa: $g^2 = r^2 + h^2$.",
        solution: [`$g^2 = ${t(R)}^2 + ${t(h)}^2 = ${t(R * R)} + ${t(h * h)} = ${t(g * g)}$`, `$g = ${t(g)}$`],
        scene: { module: "solids", kind: "cone", values: { r: R, h }, mode: "transparente" },
      };
    }
    const R = r.int(1, 3), h = r.pick([3, 6]);
    const k = (R * R * h) / 3;
    return {
      prompt: [`Um cone reto tem raio da base $${R}$ e altura $${h}$. Qual é o volume? Pode responder em função de π.`],
      answer: { type: "number", value: Math.PI * k, tex: piTex(k) },
      placeholder: "Ex.: 4π",
      hint: "O cone tem um terço do volume do cilindro de mesma base e altura: $V = \\dfrac{\\pi r^2 h}{3}$.",
      solution: [`$V = \\dfrac{\\pi \\cdot ${R}^2 \\cdot ${h}}{3} = ${piTex(k)} \\approx ${t(Math.PI * k)}$`],
      scene: { module: "solids", kind: "cone", values: { r: R, h } },
    };
  },
};

const esfera: ExerciseGen = {
  id: "esfera", area: "solids", title: "Esfera",
  make: (r) => {
    const R = r.int(1, 3), askV = r() < 0.5;
    return {
      prompt: [`Uma esfera tem raio $${R}$. Qual é ${askV ? "o volume" : "a área da superfície"}? Pode responder em função de π.`],
      answer: askV ? { type: "number", value: (4 / 3) * Math.PI * R ** 3, tex: piTex(4 * R ** 3, 3) } : { type: "number", value: 4 * Math.PI * R * R, tex: piTex(4 * R * R) },
      placeholder: askV ? "Ex.: 32π/3" : "Ex.: 16π",
      hint: askV ? "$V = \\dfrac{4}{3}\\pi r^3$" : "$A = 4\\pi r^2$",
      solution: askV
        ? [`$V = \\dfrac{4}{3}\\pi \\cdot ${R}^3 = ${piTex(4 * R ** 3, 3)} \\approx ${t((4 / 3) * Math.PI * R ** 3)}$`]
        : [`$A = 4\\pi \\cdot ${R}^2 = ${piTex(4 * R * R)} \\approx ${t(4 * Math.PI * R * R)}$`],
      scene: { module: "solids", kind: "esfera", values: { r: R }, autoRotate: true },
    };
  },
};

const NAMES: Record<number, string> = { 3: "triangular", 4: "quadrangular", 5: "pentagonal", 6: "hexagonal", 7: "heptagonal", 8: "octogonal", 9: "eneagonal", 10: "decagonal" };

const euler: ExerciseGen = {
  id: "euler", area: "solids", title: "Vértices, arestas e faces",
  make: (r) => {
    const n = r.int(3, 10), prism = r() < 0.5, ask = r.pick(["V", "A", "F"] as const);
    const V = prism ? 2 * n : n + 1, A = prism ? 3 * n : 2 * n, F = prism ? n + 2 : n + 1;
    const solid = prism ? `prisma ${NAMES[n]}` : `pirâmide ${NAMES[n]}`;
    const what = { V: "vértices", A: "arestas", F: "faces" }[ask];
    return {
      prompt: [`${ask === "V" ? "Quantos" : "Quantas"} **${what}** tem ${prism ? "um" : "uma"} ${solid}?`],
      answer: { type: "number", value: { V, A, F }[ask] },
      hint: prism
        ? `A base tem $${n}$ lados. Um prisma tem duas bases iguais ligadas por faces laterais.`
        : `A base tem $${n}$ lados. Uma pirâmide tem uma base e um vértice no topo ligado a todos os vértices da base.`,
      solution: prism
        ? [`$V = 2n = ${V}$, $A = 3n = ${A}$, $F = n + 2 = ${F}$`, `Relação de Euler: $V - A + F = ${V} - ${A} + ${F} = 2$.`]
        : [`$V = n + 1 = ${V}$, $A = 2n = ${A}$, $F = n + 1 = ${F}$`, `Relação de Euler: $V - A + F = ${V} - ${A} + ${F} = 2$.`],
      scene: { module: "solids", kind: prism ? "prisma" : "piramide", values: { n, l: prism ? 1.5 : 2.5, h: 3 }, mode: "aramado", autoRotate: true },
    };
  },
};

const areaLateralPrisma: ExerciseGen = {
  id: "area-lateral", area: "solids", title: "Área lateral do prisma",
  make: (r) => {
    const n = r.int(3, 8), l = r.int(1, 3), h = r.int(2, 6);
    return {
      prompt: [`Um prisma ${NAMES[n]} regular tem aresta da base $${l}$ e altura $${h}$. Qual é a área lateral?`],
      answer: { type: "number", value: n * l * h },
      hint: "Veja a planificação: a lateral é formada por retângulos iguais, um para cada lado da base.",
      solution: [`São $${n}$ retângulos de $${l} \\times ${h}$:`, `$A_\\ell = n \\cdot \\ell \\cdot h = ${n} \\cdot ${l} \\cdot ${h} = ${n * l * h}$`],
      scene: { module: "solids", kind: "prisma", values: { n, l, h }, mode: "planificacao" },
    };
  },
};

const SECTION_CASES = [
  { kind: "cubo", values: { a: 3 }, tilt: 0, text: "Um cubo é cortado por um plano paralelo à base.", answer: "Quadrado", why: "Todo corte paralelo à base de um prisma reproduz a base. A base do cubo é um quadrado." },
  { kind: "prisma", values: { n: 6, l: 1.5, h: 3 }, tilt: 0, text: "Um prisma hexagonal regular é cortado por um plano paralelo à base.", answer: "Hexágono", why: "O corte paralelo à base de um prisma é uma cópia da base." },
  { kind: "piramide", values: { n: 3, l: 3, h: 3 }, tilt: 0, text: "Uma pirâmide de base triangular é cortada por um plano paralelo à base.", answer: "Triângulo", why: "O corte é uma redução da base: um triângulo semelhante a ela." },
  { kind: "cilindro", values: { r: 1.5, h: 3.5 }, tilt: 0, text: "Um cilindro é cortado por um plano paralelo à base.", answer: "Círculo", why: "O corte paralelo à base de um cilindro é um círculo de mesmo raio." },
  { kind: "cilindro", values: { r: 1.5, h: 4 }, tilt: 90, text: "Um cilindro é cortado por um plano vertical que passa pelo seu eixo.", answer: "Retângulo", why: "É a seção meridiana: um retângulo de lados $2r$ e $h$." },
  { kind: "cilindro", values: { r: 1.5, h: 5 }, tilt: 30, text: "Um cilindro é cortado por um plano inclinado que não toca as bases.", answer: "Elipse", why: "O plano inclinado corta a superfície lateral numa curva oval fechada: uma elipse." },
  { kind: "cone", values: { r: 1.8, h: 3.5 }, tilt: 90, text: "Um cone é cortado por um plano vertical que passa pelo vértice e pelo centro da base.", answer: "Triângulo", why: "É a seção meridiana do cone: um triângulo isósceles de base $2r$ e altura $h$." },
  { kind: "esfera", values: { r: 2 }, tilt: 35, text: "Uma esfera é cortada por um plano inclinado qualquer.", answer: "Círculo", why: "Qualquer corte plano de uma esfera é um círculo." },
] as const;
const SECTION_OPTIONS = ["Triângulo", "Quadrado", "Retângulo", "Hexágono", "Círculo", "Elipse"];

const secoes: ExerciseGen = {
  id: "secoes", area: "solids", title: "Seções planas",
  make: (r) => {
    const c = r.pick(SECTION_CASES);
    const others = SECTION_OPTIONS.filter((o) => o !== c.answer);
    const opts = [c.answer as string];
    while (opts.length < 4) { const o = r.pick(others); if (!opts.includes(o)) opts.push(o); }
    opts.sort(() => r() - 0.5);
    const base = { module: "solids" as const, kind: c.kind, values: { ...c.values } };
    return {
      prompt: [c.text, "Que figura aparece no corte?"],
      answer: { type: "choice", options: opts, correct: opts.indexOf(c.answer) },
      hint: "Imagine o plano atravessando o sólido. Que curva ou que polígono ele desenha na superfície?",
      solution: [c.why],
      scene: { ...base, mode: "transparente" },
      reveal: { ...base, cut: { tilt: c.tilt, position: 0.5 } },
    };
  },
};

/* ------------------------------------------------------------------ */

export const GENERATORS: ExerciseGen[] = [
  afimRaiz, afimCoef, valorFuncao, quadRaizes, quadVertice, quadDelta, sistema, exponencial, logaritmo, trigPeriodo,
  distancia, pontoMedio, pitagoras, somaAngulos, anguloRegular, areaTriangulo, circCentroRaio, circulo,
  cubo, paralelepipedo, cilindro, cone, esfera, euler, areaLateralPrisma, secoes,
  ...STATS_GENERATORS,
];

export const genById = (id: string) => GENERATORS.find((g) => g.id === id)!;
