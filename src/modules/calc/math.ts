/**
 * Contas da aba Álgebra e cálculo: derivadas (simbólicas pelo math.js, com
 * reserva numérica), integrais e somas de Riemann, limites laterais,
 * matrizes 2×2 como transformações do plano e sistemas lineares 2×2.
 */
import { derivative, parse, simplify, type MathNode } from "mathjs";
import { compileExpression, normalize, toTex } from "../../plot/expressions";

/* ------------------------------------------------------------------ */
/* Números                                                             */
/* ------------------------------------------------------------------ */

/** Número com vírgula decimal, sem zeros sobrando. */
export function br(n: number, d = 3): string {
  if (Number.isNaN(n)) return "—";
  if (n === Infinity) return "+∞";
  if (n === -Infinity) return "−∞";
  if (Math.abs(n) < 1e-10) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e6 || abs < 1e-4) return n.toExponential(2).replace(".", ",").replace("e+", "e").replace("-", "−");
  return String(Number(n.toFixed(d))).replace(".", ",").replace("-", "−");
}

/** Número para LaTeX. */
export const tex = (n: number, d = 3) => br(n, d).replace(",", "{,}").replace("−", "-").replace("+∞", "+\\infty").replace("−∞", "-\\infty");

/** Fração simples (denominador até 12) que vale n, se houver. */
export function fraction(n: number): [number, number] | null {
  if (!Number.isFinite(n)) return null;
  for (let d = 1; d <= 12; d++) {
    const p = Math.round(n * d);
    if (Math.abs(p / d - n) < 1e-9) {
      const g = gcd(Math.abs(p), d);
      return [p / g, d / g];
    }
  }
  return null;
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a || 1);

/** Valor exato em LaTeX quando é uma fração simples; senão, aproximado. */
export function texExact(n: number, d = 3): string {
  const f = fraction(n);
  if (!f) return tex(n, d);
  const [p, q] = f;
  if (q === 1) return String(p);
  return `${p < 0 ? "-" : ""}\\tfrac{${Math.abs(p)}}{${q}}`;
}

/** Termo "± k·x" de uma expressão (k = coeficiente, v = letra; v vazio = termo independente). */
export function texTerm(k: number, v: string, first: boolean): string {
  if (Math.abs(k) < 1e-12) return first && !v ? "0" : "";
  const sign = k < 0 ? "-" : first ? "" : "+";
  const abs = Math.abs(k);
  const body = v && Math.abs(abs - 1) < 1e-12 ? v : `${texExact(abs)}${v}`;
  return `${first ? sign : ` ${sign} `}${body}`;
}

/** a·x + b·y (+ ...) em LaTeX, pulando os termos nulos. */
export function texLinear(terms: [number, string][]): string {
  let out = "";
  for (const [k, v] of terms) {
    const t = texTerm(k, v, out === "");
    out += t;
  }
  return out || "0";
}

/* ------------------------------------------------------------------ */
/* Funções digitadas                                                   */
/* ------------------------------------------------------------------ */

export interface Fn {
  ok: boolean;
  f: (x: number) => number;
  tex?: string;
  error?: string;
  /** Derivada: simbólica quando possível. */
  df: (x: number) => number;
  dtex?: string;
  /** A derivada simbólica tem constantes arredondadas (ex.: ln 2 ≈ 0,6931). */
  dApprox?: boolean;
  d2f: (x: number) => number;
}

const NAN = () => NaN;

/** Derivada numérica (diferença central). */
export const numDeriv = (f: (x: number) => number) => (x: number) => {
  const h = 1e-5 * Math.max(1, Math.abs(x));
  return (f(x + h) - f(x - h)) / (2 * h);
};

function bodyOf(text: string): string {
  let body = normalize(text.trim());
  const m = body.match(/^\s*(y|[a-zA-Z]\s*\(\s*x\s*\))\s*=(.*)$/);
  if (m) body = m[2];
  return body.replace(/(^|[^a-zA-Z0-9_])([a-df-wzA-Z])\s*\(/g, "$1$2*(");
}

/** Arredonda constantes longas (0.6931471805599453 → 0.6931). */
function tidy(node: MathNode): { node: MathNode; approx: boolean } {
  let approx = false;
  const out = node.transform((n) => {
    const c = n as unknown as { isConstantNode?: boolean; value: unknown };
    if (c.isConstantNode && typeof c.value === "number" && !Number.isInteger(c.value) && String(c.value).length > 7) {
      approx = true;
      return parse(String(Number(c.value.toFixed(4))));
    }
    return n;
  });
  return { node: out, approx };
}

const cache = new Map<string, Fn>();

/** Lê "f(x) = ...", "y = ..." ou só a expressão. Sem parâmetros: só x. */
export function compileFn(text: string): Fn {
  const hit = cache.get(text);
  if (hit) return hit;
  const c = compileExpression(text);
  let out: Fn;
  if (c.kind !== "function") {
    out = { ok: false, f: NAN, df: NAN, d2f: NAN, error: c.kind === "empty" ? "Digite uma função de x" : c.error };
  } else if (c.params.length) {
    out = { ok: false, f: NAN, df: NAN, d2f: NAN, error: `Use números no lugar de ${c.params.join(", ")} (aqui a única letra é x)` };
  } else {
    const f = (x: number) => { try { return c.evaluate!(x, {}); } catch { return NaN; } };
    let df = numDeriv(f), dtex: string | undefined, dApprox = false, d2f = numDeriv(df);
    try {
      const d = simplify(derivative(bodyOf(text), "x"));
      const t = tidy(d);
      dtex = toTex(t.node);
      dApprox = t.approx;
      const code = d.compile();
      const scope = { x: 0 };
      df = (x: number) => { scope.x = x; try { const r = code.evaluate(scope); return typeof r === "number" ? r : NaN; } catch { return NaN; } };
      try {
        const code2 = derivative(d, "x").compile();
        d2f = (x: number) => { scope.x = x; try { const r = code2.evaluate(scope); return typeof r === "number" ? r : NaN; } catch { return NaN; } };
      } catch { d2f = numDeriv(df); }
    } catch { /* fica a numérica */ }
    out = { ok: true, f, tex: c.tex!.replace(/^y=/, "f(x)="), df, dtex, dApprox, d2f };
  }
  if (cache.size > 200) cache.clear();
  cache.set(text, out);
  return out;
}

/* ------------------------------------------------------------------ */
/* Derivada                                                            */
/* ------------------------------------------------------------------ */

export interface Critical { x: number; y: number; kind: "máximo" | "mínimo" | "inflexão" }

/** Pontos críticos (f' = 0 com troca de sinal) e de inflexão (f'' troca de sinal) no intervalo. */
export function criticalPoints(fn: Fn, x0: number, x1: number): Critical[] {
  const out: Critical[] = [];
  const N = 600;
  const scan = (g: (x: number) => number, onRoot: (x: number, before: number, after: number) => void) => {
    let px = x0 + ((x1 - x0) * 0.3183) / N, pv = g(px);
    for (let i = 1; i <= N; i++) {
      // Deslocado por uma fração irracional para não cair exatamente numa raiz
      const x = x0 + ((x1 - x0) * (i + 0.3183)) / N, v = g(x);
      if (Number.isFinite(pv) && Number.isFinite(v) && pv * v < 0) {
        let lo = px, hi = x, flo = pv;
        for (let k = 0; k < 50; k++) {
          const m = (lo + hi) / 2, fm = g(m);
          if (!Number.isFinite(fm)) break;
          if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; }
        }
        const r = (lo + hi) / 2;
        // Descarta saltos (assíntotas): o valor perto da raiz precisa ser pequeno
        const scale = Math.max(Math.abs(pv), Math.abs(v));
        if (Math.abs(g(r)) < 1e-3 * Math.max(1, scale)) onRoot(r, pv, v);
      }
      px = x; pv = v;
    }
  };
  scan(fn.df, (x, b) => { const y = fn.f(x); if (Number.isFinite(y)) out.push({ x, y, kind: b > 0 ? "máximo" : "mínimo" }); });
  scan(fn.d2f, (x) => { const y = fn.f(x); if (Number.isFinite(y) && Number.isFinite(fn.df(x))) out.push({ x, y, kind: "inflexão" }); });
  return out.map((p) => ({ ...p, x: snap(p.x), y: snap(p.y) }));
}

/** Arredonda resíduos numéricos (1.9999999 → 2). */
export const snap = (v: number) => (Math.abs(v - Math.round(v)) < 1e-7 ? Math.round(v) : Math.abs(v) < 1e-9 ? 0 : v);

/* ------------------------------------------------------------------ */
/* Integral                                                            */
/* ------------------------------------------------------------------ */

export type Riemann = "nenhuma" | "esquerda" | "direita" | "meio" | "trapezio";

export const RIEMANN_LABEL: Record<Riemann, string> = {
  nenhuma: "Nenhuma", esquerda: "Esquerda", direita: "Direita", meio: "Ponto médio", trapezio: "Trapézios",
};

/** Integral definida (Simpson composto). NaN se a função não está definida em todo o intervalo. */
export function integrate(f: (x: number) => number, a: number, b: number, n = 2000): number {
  if (a === b) return 0;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  const v = (s * h) / 3;
  return Number.isFinite(v) ? (Math.abs(v) < 1e-8 ? 0 : v) : NaN;
}

/** Área geométrica (integral de |f|). */
export const areaAbs = (f: (x: number) => number, a: number, b: number) => integrate((x) => Math.abs(f(x)), a, b);

export interface Rect { x0: number; x1: number; h0: number; h1: number; sample?: number }

/** Retângulos (ou trapézios) da soma de Riemann e o valor da soma. */
export function riemann(f: (x: number) => number, a: number, b: number, n: number, kind: Riemann): { rects: Rect[]; sum: number } {
  if (kind === "nenhuma" || a === b) return { rects: [], sum: NaN };
  const dx = (b - a) / n;
  const rects: Rect[] = [];
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const x0 = a + i * dx, x1 = x0 + dx;
    if (kind === "trapezio") {
      const h0 = f(x0), h1 = f(x1);
      rects.push({ x0, x1, h0, h1 });
      sum += ((h0 + h1) / 2) * dx;
    } else {
      const s = kind === "esquerda" ? x0 : kind === "direita" ? x1 : (x0 + x1) / 2;
      const h = f(s);
      rects.push({ x0, x1, h0: h, h1: h, sample: s });
      sum += h * dx;
    }
  }
  return { rects, sum: Number.isFinite(sum) ? sum : NaN };
}

/* ------------------------------------------------------------------ */
/* Limite                                                              */
/* ------------------------------------------------------------------ */

export type Side = { kind: "num"; L: number } | { kind: "inf"; sign: 1 | -1 } | { kind: "none" };

/** Limite lateral estimado numericamente (side = -1: pela esquerda, 1: pela direita). */
export function lateral(f: (x: number) => number, a: number, side: -1 | 1): Side {
  const hs = [1e-3, 1e-4, 1e-5, 1e-6, 1e-7];
  const ys = hs.map((h) => f(a + side * h * Math.max(1, Math.abs(a))));
  if (ys.slice(-3).some((y) => !Number.isFinite(y))) {
    const last = ys[ys.length - 1];
    if (last === Infinity || last === -Infinity) return { kind: "inf", sign: last > 0 ? 1 : -1 };
    return { kind: "none" };
  }
  const [, , y3, y4, y5] = ys;
  if (Math.abs(y5) > 1e5 && Math.abs(y5) > Math.abs(y4) * 5 && Math.sign(y4) === Math.sign(y5)) return { kind: "inf", sign: y5 > 0 ? 1 : -1 };
  const tol = 2e-4 * (1 + Math.abs(y5));
  if (Math.abs(y5 - y4) < tol && Math.abs(y4 - y3) < 10 * tol) return { kind: "num", L: niceLimit(y5) };
  return { kind: "none" };
}

/** Limpa o valor estimado: inteiros, frações simples e múltiplos de π, e. */
function niceLimit(v: number): number {
  const r = Math.round(v);
  if (Math.abs(v - r) < 1e-4) return r;
  const f = fraction(Number(v.toFixed(5)));
  if (f && Math.abs(f[0] / f[1] - v) < 1e-4) return f[0] / f[1];
  for (const c of [Math.PI, Math.E, Math.LN2, Math.SQRT2]) {
    const k = Math.round((v / c) * 4) / 4;
    if (k && Math.abs(k * c - v) < 1e-4) return k * c;
  }
  return v;
}

export const sideText = (s: Side) => (s.kind === "num" ? br(s.L, 4) : s.kind === "inf" ? (s.sign > 0 ? "+∞" : "−∞") : "não existe");
export const sideTex = (s: Side) => (s.kind === "num" ? texNice(s.L) : s.kind === "inf" ? (s.sign > 0 ? "+\\infty" : "-\\infty") : "\\nexists");

/** Valor em LaTeX: fração simples, múltiplo de π ou e, ou decimal. */
export function texNice(v: number): string {
  const f = fraction(v);
  if (f) return texExact(v);
  for (const [c, t] of [[Math.PI, "\\pi"], [Math.E, "e"]] as const) {
    const k = v / c;
    const fk = fraction(k);
    if (fk && fk[1] <= 4 && Math.abs(fk[0]) <= 8) {
      const [p, q] = fk;
      const num = `${Math.abs(p) === 1 ? "" : Math.abs(p)}${t}`;
      return `${p < 0 ? "-" : ""}${q === 1 ? num : `\\tfrac{${num}}{${q}}`}`;
    }
  }
  return tex(v, 4);
}

/* ------------------------------------------------------------------ */
/* Matrizes 2×2                                                        */
/* ------------------------------------------------------------------ */

/** [a, b, c, d] = | a b | / | c d |. Colunas: imagens de î = (a, c) e ĵ = (b, d). */
export type Mat = [number, number, number, number];

export const det = ([a, b, c, d]: Mat) => a * d - b * c;
export const apply = ([a, b, c, d]: Mat, x: number, y: number): [number, number] => [a * x + b * y, c * x + d * y];
export const lerpMat = (m: Mat, t: number): Mat => [1 + (m[0] - 1) * t, m[1] * t, m[2] * t, 1 + (m[3] - 1) * t];
export function inverse(m: Mat): Mat | null {
  const D = det(m);
  if (Math.abs(D) < 1e-12) return null;
  const [a, b, c, d] = m;
  return [d / D, -b / D, -c / D, a / D];
}

export interface Eigen { lambda: number; v: [number, number] }

/** Autovalores reais e autovetores (unitários). */
export function eigen(m: Mat): Eigen[] {
  const [a, b, c, d] = m;
  const tr = a + d, D = det(m);
  const disc = tr * tr - 4 * D;
  if (disc < -1e-12) return [];
  const s = Math.sqrt(Math.max(0, disc));
  const ls = s < 1e-9 ? [tr / 2] : [(tr + s) / 2, (tr - s) / 2];
  const out: Eigen[] = [];
  for (const l of ls) {
    let v: [number, number];
    if (Math.abs(b) > 1e-12) v = [b, l - a];
    else if (Math.abs(c) > 1e-12) v = [l - d, c];
    else {
      // Matriz diagonal: os eixos (os dois, se o autovalor é duplo)
      if (ls.length === 1) { out.push({ lambda: l, v: [1, 0] }, { lambda: l, v: [0, 1] }); continue; }
      v = Math.abs(l - a) < 1e-12 ? [1, 0] : [0, 1];
    }
    const n = Math.hypot(v[0], v[1]);
    out.push({ lambda: snap(l), v: [v[0] / n, v[1] / n] });
  }
  return out;
}

/** Descrição em palavras do que a matriz faz com o plano. */
export function describeMatrix(m: Mat): string[] {
  const [a, b, c, d] = m;
  const D = det(m);
  const near = (x: number, y: number) => Math.abs(x - y) < 1e-6;
  const out: string[] = [];
  if (near(a, 1) && near(b, 0) && near(c, 0) && near(d, 1)) return ["É a **identidade**: nada se move."];
  const orth = near(a * a + c * c, 1) && near(b * b + d * d, 1) && near(a * b + c * d, 0);
  if (orth && near(D, 1)) {
    const ang = (Math.atan2(c, a) * 180) / Math.PI;
    out.push(`É uma **rotação** de ${br(ang, 1)}° em torno da origem: distâncias e áreas não mudam.`);
  } else if (orth && near(D, -1)) {
    const ang = (Math.atan2(c, a) * 90) / Math.PI;
    out.push(`É uma **reflexão** na reta que passa pela origem com inclinação de ${br(ang, 1)}°.`);
  } else if (near(b, 0) && near(c, 0)) {
    out.push(near(a, d) ? `É uma **homotetia** (ampliação) de razão ${br(a)}.` : `Estica o eixo x por ${br(a)} e o eixo y por ${br(d)}.`);
  } else if ((near(a, 1) && near(d, 1)) && (near(b, 0) || near(c, 0))) {
    out.push(`É um **cisalhamento**: ${near(c, 0) ? "as retas horizontais deslizam" : "as retas verticais deslizam"}, e a área não muda.`);
  }
  if (near(D, 0)) out.push("Como $\\det = 0$, o plano inteiro é **achatado** numa reta (ou num ponto): a matriz não tem inversa.");
  else {
    out.push(`As áreas são multiplicadas por $|\\det| = ${tex(Math.abs(D))}$.`);
    if (D < 0) out.push("O determinante é negativo: a figura sai **espelhada** (a orientação se inverte).");
  }
  return out;
}

export const texMat = (m: Mat, d = 3) =>
  `\\begin{pmatrix} ${texNice2(m[0], d)} & ${texNice2(m[1], d)} \\\\ ${texNice2(m[2], d)} & ${texNice2(m[3], d)} \\end{pmatrix}`;
const texNice2 = (v: number, d: number) => (fraction(v) ? texExact(v) : tex(v, d));

/* ------------------------------------------------------------------ */
/* Sistemas lineares 2×2                                               */
/* ------------------------------------------------------------------ */

/** a·x + b·y = c */
export type Eq = [number, number, number];

/** Lê "2x + 3y = 7" (qualquer equação do 1º grau em x e y). */
export function parseLinear(text: string): { eq?: Eq; error?: string } {
  const t = text.trim();
  if (!t) return { error: "Digite uma equação" };
  const parts = normalize(t).split("=");
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return { error: "Use um sinal de igual (ex.: 2x + 3y = 7)" };
  try {
    const node = parse(`(${parts[0]}) - (${parts[1]})`);
    const unknown = new Set<string>();
    node.traverse((n) => {
      const s = n as unknown as { isSymbolNode?: boolean; name: string };
      if (s.isSymbolNode && s.name !== "x" && s.name !== "y" && s.name !== "pi" && s.name !== "e") unknown.add(s.name);
    });
    if (unknown.size) return { error: `Só x e y podem aparecer (achei ${[...unknown].join(", ")})` };
    const code = node.compile();
    const g = (x: number, y: number) => Number(code.evaluate({ x, y }));
    const k = g(0, 0), a = g(1, 0) - k, b = g(0, 1) - k;
    // Confere se é linear
    for (const [x, y] of [[2.3, -1.7], [-3.1, 4.2], [7, 5]]) {
      if (Math.abs(g(x, y) - (a * x + b * y + k)) > 1e-6 * (1 + Math.abs(g(x, y)))) return { error: "A equação precisa ser do 1º grau (sem x², xy...)" };
    }
    if (!Number.isFinite(a + b + k)) return { error: "Não entendi a equação" };
    if (Math.abs(a) < 1e-12 && Math.abs(b) < 1e-12) return { error: "A equação precisa ter x ou y" };
    return { eq: [snap(a), snap(b), snap(-k)] };
  } catch {
    return { error: "Não entendi a equação" };
  }
}

/** Escreve a equação de volta em texto (ao arrastar a reta). */
export function formatLinear([a, b, c]: Eq): string {
  const term = (k: number, v: string, first: boolean) => {
    if (Math.abs(k) < 1e-12) return "";
    const abs = Math.abs(k);
    const num = abs === 1 && v ? "" : br(abs, 3);
    return `${k < 0 ? (first ? "-" : " - ") : first ? "" : " + "}${num}${v}`;
  };
  const lhs = term(a, "x", true);
  const rest = term(b, "y", lhs === "");
  return `${lhs}${rest} = ${br(c, 3).replace("−", "-")}`;
}

export const texEq = ([a, b, c]: Eq) => `${texLinear([[a, "x"], [b, "y"]])} = ${texExact(c)}`;

export type SystemKind = "SPD" | "SPI" | "SI";

export interface SystemSolution {
  kind: SystemKind;
  D: number;
  Dx: number;
  Dy: number;
  x?: number;
  y?: number;
}

export function solveSystem([a1, b1, c1]: Eq, [a2, b2, c2]: Eq): SystemSolution {
  const D = a1 * b2 - a2 * b1, Dx = c1 * b2 - c2 * b1, Dy = a1 * c2 - a2 * c1;
  const eps = 1e-9 * (1 + Math.abs(a1) + Math.abs(b1) + Math.abs(a2) + Math.abs(b2));
  if (Math.abs(D) > eps) return { kind: "SPD", D, Dx, Dy, x: snap(Dx / D), y: snap(Dy / D) };
  // Retas paralelas: coincidentes se os termos também forem proporcionais
  return { kind: Math.abs(Dx) < 1e-9 && Math.abs(Dy) < 1e-9 ? "SPI" : "SI", D, Dx, Dy };
}

export const SYSTEM_LABEL: Record<SystemKind, string> = {
  SPD: "Possível e determinado",
  SPI: "Possível e indeterminado",
  SI: "Impossível",
};
