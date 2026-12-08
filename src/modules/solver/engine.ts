/**
 * Motor do resolvedor: calcula as posições de todos os objetos do roteiro
 * e confere numericamente o que cada passo afirma, medindo a própria figura.
 */
import { all, create } from "mathjs";
import { theme } from "../../theme/tokens";
import { add, circleCircle, cross, dist, dot, len, lineCircle, lineLine, mul, sub, type Vec } from "../geometry/model";
import type { Check, Num, ScriptObject, SolutionScript } from "./script";

export type Shape =
  | { kind: "point"; p: Vec }
  | { kind: "linear"; sub: "segment" | "line" | "ray"; p: Vec; q: Vec }
  | { kind: "circle"; c: Vec; r: number }
  | { kind: "arc"; c: Vec; r: number; a0: number; a1: number }
  | { kind: "polygon"; pts: Vec[]; fill: boolean }
  | { kind: "angle"; a: Vec; v: Vec; c: Vec; deg: number }
  | { kind: "measure"; p: Vec; q: Vec }
  | { kind: "ticks"; segs: [Vec, Vec][]; count: number }
  | { kind: "text"; p: Vec };

const math = create(all, {});
const EPS = 1e-12;

/** Avalia um número que pode vir como expressão ("2*sqrt(3)"). */
export function evalNum(v: Num | undefined, scope: Record<string, unknown> = {}): number {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return NaN;
  try {
    const r = math.evaluate(v.replace(/√/g, "sqrt").replace(/π/g, "pi").replace(/·/g, "*"), scope);
    return typeof r === "number" ? r : Number(r);
  } catch {
    return NaN;
  }
}

export function colorOf(o: ScriptObject, fallback: number): string {
  const c = o.color;
  if (typeof c === "number") return theme.palette[((c % 8) + 8) % 8];
  if (typeof c === "string" && c) return c;
  return theme.palette[fallback];
}

/** Ponto + direção de uma forma linear. */
const dirOf = (s: Shape) => (s.kind === "linear" ? sub(s.q, s.p) : null);

function circumcenter(a: Vec, b: Vec, c: Vec): Vec | null {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < EPS) return null;
  const a2 = dot(a, a), b2 = dot(b, b), c2 = dot(c, c);
  return {
    x: (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d,
    y: (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d,
  };
}

function incenter(A: Vec, B: Vec, C: Vec): { c: Vec; r: number } | null {
  const a = dist(B, C), b = dist(A, C), c = dist(A, B), p = a + b + c;
  if (p < EPS) return null;
  const ctr = mul(add(add(mul(A, a), mul(B, b)), mul(C, c)), 1 / p);
  const area = Math.abs(cross(sub(B, A), sub(C, A))) / 2;
  return { c: ctr, r: (2 * area) / p };
}

/** Interseções tratando segmentos e semirretas como retas inteiras (construções usam prolongamentos). */
function intersectAll(a: Shape, b: Shape): Vec[] {
  const circ = (s: Shape) => (s.kind === "circle" || s.kind === "arc" ? { c: s.c, r: s.r } : null);
  if (a.kind === "linear" && b.kind === "linear") {
    const r = lineLine(a.p, sub(a.q, a.p), b.p, sub(b.q, b.p));
    return r ? [r.p] : [];
  }
  if (a.kind === "linear" && circ(b)) { const k = circ(b)!; return lineCircle(a.p, sub(a.q, a.p), k.c, k.r).map((h) => h.p); }
  if (circ(a) && b.kind === "linear") return intersectAll(b, a);
  if (circ(a) && circ(b)) { const k1 = circ(a)!, k2 = circ(b)!; return circleCircle(k1.c, k1.r, k2.c, k2.r); }
  return [];
}

/** Calcula todas as formas. Objetos que não se resolvem (dados impossíveis) ficam de fora. */
export function resolveScript(objs: ScriptObject[], moved: Record<string, Vec> = {}): Map<string, Shape> {
  const out = new Map<string, Shape>();
  const pt = (id: string): Vec | null => { const s = out.get(id); return s?.kind === "point" ? s.p : null; };
  const N = (v: Num | undefined) => evalNum(v);

  for (const o of objs) {
    let s: Shape | null = null;
    try {
      s = compute(o);
    } catch {
      s = null;
    }
    if (s) out.set(o.id, s);
  }
  return out;

  function compute(o: ScriptObject): Shape | null {
    const P = (p: Vec | null): Shape | null => (p && Number.isFinite(p.x) && Number.isFinite(p.y) ? { kind: "point", p } : null);
    switch (o.type) {
      case "point": return P(moved[o.id] ?? { x: N(o.x), y: N(o.y) });
      case "midpoint": { const a = pt(o.of[0]), b = pt(o.of[1]); return a && b ? P(mul(add(a, b), 0.5)) : null; }
      case "along": { const a = pt(o.from), b = pt(o.to); return a && b ? P(add(a, mul(sub(b, a), N(o.t)))) : null; }
      case "polar": {
        const c = pt(o.center), r = N(o.r), t = (N(o.deg) * Math.PI) / 180;
        return c ? P({ x: c.x + r * Math.cos(t), y: c.y + r * Math.sin(t) }) : null;
      }
      case "intersection": {
        const a = out.get(o.of[0]), b = out.get(o.of[1]);
        if (!a || !b) return null;
        let hits = intersectAll(a, b);
        if (o.not) {
          const n = pt(o.not);
          if (n) { const far = hits.filter((h) => dist(h, n) > 1e-6); hits = far.length ? far : hits; hits.sort((x, y) => dist(y, n) - dist(x, n)); }
        }
        return P(hits[o.index ?? 0] ?? null);
      }
      case "foot": {
        const p = pt(o.from), l = out.get(o.to);
        const d = l && dirOf(l);
        if (!p || !l || l.kind !== "linear" || !d) return null;
        const t = dot(sub(p, l.p), d) / dot(d, d);
        return P(add(l.p, mul(d, t)));
      }
      case "reflect": {
        const p = pt(o.p), over = out.get(o.over);
        if (!p || !over) return null;
        if (over.kind === "point") return P(sub(mul(over.p, 2), p));
        if (over.kind !== "linear") return null;
        const d = sub(over.q, over.p);
        const f = add(over.p, mul(d, dot(sub(p, over.p), d) / dot(d, d)));
        return P(sub(mul(f, 2), p));
      }
      case "rotate": {
        const p = pt(o.p), c = pt(o.center), t = (N(o.deg) * Math.PI) / 180;
        if (!p || !c) return null;
        const v = sub(p, c);
        return P(add(c, { x: v.x * Math.cos(t) - v.y * Math.sin(t), y: v.x * Math.sin(t) + v.y * Math.cos(t) }));
      }
      case "center": {
        const ps = o.of.map(pt);
        if (ps.some((p) => !p)) return null;
        const [A, B, C] = ps as Vec[];
        switch (o.kind) {
          case "centroid": return P(mul((ps as Vec[]).reduce(add, { x: 0, y: 0 }), 1 / ps.length));
          case "circumcenter": return P(circumcenter(A, B, C));
          case "incenter": return P(incenter(A, B, C)?.c ?? null);
          case "orthocenter": { const O = circumcenter(A, B, C); return O ? P(sub(add(add(A, B), C), mul(O, 2))) : null; }
        }
        return null;
      }
      case "segment": case "line": case "ray": {
        const a = pt(o.a), b = pt(o.b);
        return a && b && dist(a, b) > EPS ? { kind: "linear", sub: o.type, p: a, q: b } : null;
      }
      case "perpendicular": case "parallel": {
        const l = out.get(o.line), t = pt(o.through);
        const d = l && dirOf(l);
        if (!d || !t) return null;
        const dir = o.type === "parallel" ? d : { x: -d.y, y: d.x };
        return { kind: "linear", sub: "line", p: t, q: add(t, dir) };
      }
      case "perpBisector": {
        const a = pt(o.a), b = pt(o.b);
        if (!a || !b || dist(a, b) < EPS) return null;
        const m = mul(add(a, b), 0.5), d = sub(b, a);
        return { kind: "linear", sub: "line", p: m, q: add(m, { x: -d.y, y: d.x }) };
      }
      case "angleBisector": {
        const a = pt(o.a), v = pt(o.vertex), c = pt(o.c);
        if (!a || !v || !c) return null;
        const u1 = sub(a, v), u2 = sub(c, v);
        const d = add(mul(u1, 1 / len(u1)), mul(u2, 1 / len(u2)));
        if (len(d) < EPS) return null;
        return { kind: "linear", sub: "ray", p: v, q: add(v, mul(d, Math.max(len(u1), len(u2)) / len(d))) };
      }
      case "tangent": {
        const k = out.get(o.circle), t = pt(o.at);
        if (!k || !t || (k.kind !== "circle" && k.kind !== "arc")) return null;
        const r = sub(t, k.c);
        return { kind: "linear", sub: "line", p: t, q: add(t, { x: -r.y, y: r.x }) };
      }
      case "circle": {
        const c = pt(o.center);
        if (!c) return null;
        const through = o.through ? pt(o.through) : null;
        const r = through ? dist(c, through) : N(o.r);
        return Number.isFinite(r) && r > 0 ? { kind: "circle", c, r } : null;
      }
      case "circumcircle": {
        const [A, B, C] = o.of.map(pt);
        const c = A && B && C ? circumcenter(A, B, C) : null;
        return c ? { kind: "circle", c, r: dist(c, A!) } : null;
      }
      case "incircle": {
        const [A, B, C] = o.of.map(pt);
        const k = A && B && C ? incenter(A, B, C) : null;
        return k ? { kind: "circle", c: k.c, r: k.r } : null;
      }
      case "arc": {
        const c = pt(o.center), f = pt(o.from), t = pt(o.to);
        if (!c || !f || !t) return null;
        return { kind: "arc", c, r: dist(c, f), a0: Math.atan2(f.y - c.y, f.x - c.x), a1: Math.atan2(t.y - c.y, t.x - c.x) };
      }
      case "polygon": {
        const pts = o.points.map(pt);
        return pts.every(Boolean) ? { kind: "polygon", pts: pts as Vec[], fill: o.fill !== false } : null;
      }
      case "angle": {
        const a = pt(o.a), v = pt(o.vertex), c = pt(o.c);
        if (!a || !v || !c) return null;
        return { kind: "angle", a, v, c, deg: angleDeg(a, v, c) };
      }
      case "measure": { const a = pt(o.a), b = pt(o.b); return a && b ? { kind: "measure", p: a, q: b } : null; }
      case "ticks": {
        const segs: [Vec, Vec][] = [];
        for (const id of o.segments) { const s = out.get(id); if (s?.kind === "linear") segs.push([s.p, s.q]); }
        return segs.length ? { kind: "ticks", segs, count: o.count ?? 1 } : null;
      }
      case "text": {
        if (typeof o.at === "string") { const p = pt(o.at); return p ? { kind: "text", p } : null; }
        return P({ x: N(o.at[0]), y: N(o.at[1]) }) ? { kind: "text", p: { x: N(o.at[0]), y: N(o.at[1]) } } : null;
      }
    }
  }
}

/** Ângulo convexo AVC em graus. */
export function angleDeg(a: Vec, v: Vec, c: Vec): number {
  const u = sub(a, v), w = sub(c, v);
  return (Math.atan2(Math.abs(cross(u, w)), dot(u, w)) * 180) / Math.PI;
}

/* ------------------------------------------------------------------ */
/* Medidas e conferências                                              */
/* ------------------------------------------------------------------ */

type RefVal = { __ref: string };

/** Funções de medida disponíveis nas conferências. */
function measureScope(shapes: Map<string, Shape>): Record<string, unknown> {
  const get = (r: unknown): Shape => {
    const id = (r as RefVal)?.__ref;
    const s = id ? shapes.get(id) : undefined;
    if (!s) throw new Error(`objeto ${id ?? "?"} indefinido`);
    return s;
  };
  const P = (r: unknown): Vec => { const s = get(r); if (s.kind !== "point") throw new Error("não é ponto"); return s.p; };
  const pts = (args: unknown[]): Vec[] => {
    if (args.length === 1) { const s = get(args[0]); if (s.kind === "polygon") return s.pts; }
    return args.map(P);
  };
  const scope: Record<string, unknown> = {
    dist: (a: unknown, b: unknown) => {
      const sa = get(a), sb = get(b);
      if (sa.kind === "point" && sb.kind === "point") return dist(sa.p, sb.p);
      const [p, l] = sa.kind === "point" ? [sa.p, sb] : [P(b), sa];
      if (l.kind === "linear") { const d = sub(l.q, l.p); return Math.abs(cross(d, sub(p, l.p))) / len(d); }
      if (l.kind === "circle") return Math.abs(dist(p, l.c) - l.r);
      throw new Error("dist: tipos incompatíveis");
    },
    length: (s: unknown) => { const x = get(s); if (x.kind === "linear") return dist(x.p, x.q); if (x.kind === "circle") return 2 * Math.PI * x.r; throw new Error("length"); },
    angle: (a: unknown, v?: unknown, c?: unknown) => {
      if (v === undefined) { const s = get(a); if (s.kind === "angle") return s.deg; throw new Error("angle"); }
      return angleDeg(P(a), P(v), P(c));
    },
    area: (...args: unknown[]) => {
      if (args.length === 1) { const s = get(args[0]); if (s.kind === "circle") return Math.PI * s.r * s.r; }
      const ps = pts(args);
      let t = 0;
      for (let i = 0; i < ps.length; i++) t += cross(ps[i], ps[(i + 1) % ps.length]);
      return Math.abs(t) / 2;
    },
    perimeter: (...args: unknown[]) => {
      const ps = pts(args);
      let t = 0;
      for (let i = 0; i < ps.length; i++) t += dist(ps[i], ps[(i + 1) % ps.length]);
      return t;
    },
    radius: (k: unknown) => { const s = get(k); if (s.kind === "circle" || s.kind === "arc") return s.r; throw new Error("radius"); },
    x: (p: unknown) => P(p).x,
    y: (p: unknown) => P(p).y,
  };
  for (const id of shapes.keys()) if (!(id in scope) && /^[A-Za-z_][A-Za-z0-9_']*$/.test(id)) scope[id] = { __ref: id } satisfies RefVal;
  return scope;
}

export interface CheckResult {
  check: Check;
  measured: number;
  claimed: number;
  ok: boolean;
  error?: string;
}

export function runCheck(check: Check, shapes: Map<string, Shape>): CheckResult {
  const scope = measureScope(shapes);
  let measured = NaN, claimed = NaN, error: string | undefined;
  try {
    measured = Number(math.evaluate(check.expr.replace(/√/g, "sqrt").replace(/π/g, "pi"), { ...scope }));
  } catch (e) {
    error = `não consegui medir ${check.expr}: ${(e as Error).message}`;
  }
  claimed = evalNum(check.equals, { ...scope });
  if (!error && !Number.isFinite(claimed)) error = `não entendi o valor ${check.equals}`;
  const ok = !error && Number.isFinite(measured) && Math.abs(measured - claimed) <= 1e-3 * Math.max(1, Math.abs(claimed));
  return { check, measured, claimed, ok, error };
}

/** Todas as conferências do roteiro, por passo (o último índice é a resposta). */
export function runAllChecks(script: SolutionScript, shapes = resolveScript(script.objects)): CheckResult[][] {
  const res = script.steps.map((s) => (s.checks ?? []).map((c) => runCheck(c, shapes)));
  res.push(script.answer.check ? [runCheck(script.answer.check, shapes)] : []);
  return res;
}

/** Objetos do roteiro que não puderam ser construídos. */
export function unresolved(script: SolutionScript, shapes: Map<string, Shape>): string[] {
  return script.objects.filter((o) => !shapes.has(o.id)).map((o) => o.id);
}

/** Retângulo que contém a figura (em coordenadas matemáticas). */
export function bounds(shapes: Map<string, Shape>, ids?: Iterable<string>): { x0: number; y0: number; x1: number; y1: number } | null {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const addP = (p: Vec) => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); };
  const list = ids ? [...ids].map((i) => shapes.get(i)).filter(Boolean) as Shape[] : [...shapes.values()];
  for (const s of list) {
    if (s.kind === "point" || s.kind === "text") addP(s.p);
    else if (s.kind === "circle" || s.kind === "arc") { addP(sub(s.c, { x: s.r, y: s.r })); addP(add(s.c, { x: s.r, y: s.r })); }
    else if (s.kind === "polygon") s.pts.forEach(addP);
    else if (s.kind === "linear" && s.sub === "segment") { addP(s.p); addP(s.q); }
  }
  return Number.isFinite(x0) ? { x0, y0, x1, y1 } : null;
}
