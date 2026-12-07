/**
 * Modelo da geometria plana: objetos dependentes (como num caderno de construções).
 * Cada objeto guarda só como foi construído; a posição é recalculada a cada quadro,
 * então mover um ponto livre atualiza tudo o que depende dele.
 */

export type Vec = { x: number; y: number };

interface Base {
  id: string;
  label: string;
  color: string;
  visible: boolean;
}

export type GeoObject =
  | (Base & { type: "point"; x: number; y: number })
  | (Base & { type: "midpoint"; a: string; b: string })
  | (Base & { type: "intersection"; a: string; b: string; index: 0 | 1 })
  | (Base & { type: "regvertex"; a: string; b: string; n: number; k: number })
  | (Base & { type: "segment"; a: string; b: string })
  | (Base & { type: "line"; a: string; b: string })
  | (Base & { type: "ray"; a: string; b: string })
  | (Base & { type: "perpendicular"; line: string; through: string })
  | (Base & { type: "parallel"; line: string; through: string })
  | (Base & { type: "bisector"; a: string; b: string })
  | (Base & { type: "circle"; center: string; through: string })
  | (Base & { type: "polygon"; points: string[] })
  | (Base & { type: "angle"; a: string; vertex: string; c: string });

export type GeoType = GeoObject["type"];

/** Resultado geométrico de um objeto, já com coordenadas. */
export type Resolved =
  | { kind: "point"; p: Vec }
  | { kind: "linear"; sub: "segment" | "line" | "ray"; p: Vec; q: Vec }
  | { kind: "circle"; c: Vec; r: number }
  | { kind: "polygon"; pts: Vec[] }
  | { kind: "angle"; a: Vec; v: Vec; c: Vec; deg: number };

export const POINT_TYPES: GeoType[] = ["point", "midpoint", "intersection", "regvertex"];
export const LINEAR_TYPES: GeoType[] = ["segment", "line", "ray", "perpendicular", "parallel", "bisector"];
export const isPointType = (t: GeoType) => POINT_TYPES.includes(t);
export const isLinearType = (t: GeoType) => LINEAR_TYPES.includes(t);
export const isCurveType = (t: GeoType) => isLinearType(t) || t === "circle";

// ---------- Vetores ----------
export const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y });
export const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });
export const mul = (a: Vec, k: number): Vec => ({ x: a.x * k, y: a.y * k });
export const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;
export const cross = (a: Vec, b: Vec) => a.x * b.y - a.y * b.x;
export const len = (a: Vec) => Math.hypot(a.x, a.y);
export const dist = (a: Vec, b: Vec) => len(sub(a, b));
const EPS = 1e-9;

/** Dependências diretas de um objeto. */
export function deps(o: GeoObject): string[] {
  switch (o.type) {
    case "point": return [];
    case "midpoint": case "intersection": case "regvertex":
    case "segment": case "line": case "ray": case "bisector": return [o.a, o.b];
    case "perpendicular": case "parallel": return [o.line, o.through];
    case "circle": return [o.center, o.through];
    case "polygon": return o.points;
    case "angle": return [o.a, o.vertex, o.c];
  }
}

/** Todos os objetos que dependem (direta ou indiretamente) dos ids dados, incluindo eles. */
export function withDependents(objs: GeoObject[], ids: string[]): Set<string> {
  const out = new Set(ids);
  let changed = true;
  while (changed) {
    changed = false;
    for (const o of objs) {
      if (!out.has(o.id) && deps(o).some((d) => out.has(d))) { out.add(o.id); changed = true; }
    }
  }
  return out;
}

/** Pontos livres dos quais um objeto depende (para arrastar o objeto inteiro). */
export function freeAncestors(map: Map<string, GeoObject>, id: string, acc = new Set<string>()): Set<string> {
  const o = map.get(id);
  if (!o) return acc;
  if (o.type === "point") acc.add(o.id);
  else for (const d of deps(o)) freeAncestors(map, d, acc);
  return acc;
}

// ---------- Interseções ----------
export function lineLine(p1: Vec, d1: Vec, p2: Vec, d2: Vec): { p: Vec; t: number; u: number } | null {
  const den = cross(d1, d2);
  if (Math.abs(den) < EPS) return null;
  const w = sub(p2, p1);
  const t = cross(w, d2) / den;
  const u = cross(w, d1) / den;
  return { p: add(p1, mul(d1, t)), t, u };
}

export function lineCircle(p: Vec, d: Vec, c: Vec, r: number): { p: Vec; t: number }[] {
  const f = sub(p, c);
  const A = dot(d, d), B = 2 * dot(f, d), C = dot(f, f) - r * r;
  const disc = B * B - 4 * A * C;
  if (disc < -EPS || A < EPS) return [];
  const s = Math.sqrt(Math.max(0, disc));
  const ts = disc < EPS ? [-B / (2 * A)] : [(-B - s) / (2 * A), (-B + s) / (2 * A)];
  return ts.map((t) => ({ p: add(p, mul(d, t)), t }));
}

export function circleCircle(c1: Vec, r1: number, c2: Vec, r2: number): Vec[] {
  const d = dist(c1, c2);
  if (d < EPS || d > r1 + r2 + EPS || d < Math.abs(r1 - r2) - EPS) return [];
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const m = add(c1, mul(sub(c2, c1), a / d));
  const off = mul({ x: -(c2.y - c1.y) / d, y: (c2.x - c1.x) / d }, h);
  return h < EPS ? [m] : [add(m, off), sub(m, off)];
}

/** Parâmetro t está dentro do objeto linear? (segmento: 0..1, semirreta: t ≥ 0) */
const inside = (sub: "segment" | "line" | "ray", t: number) =>
  sub === "line" || (sub === "ray" ? t >= -1e-9 : t >= -1e-9 && t <= 1 + 1e-9);

export function intersect(a: Resolved, b: Resolved): Vec[] {
  if (a.kind === "linear" && b.kind === "linear") {
    const r = lineLine(a.p, sub(a.q, a.p), b.p, sub(b.q, b.p));
    return r && inside(a.sub, r.t) && inside(b.sub, r.u) ? [r.p] : [];
  }
  if (a.kind === "circle" && b.kind === "linear") return intersect(b, a);
  if (a.kind === "linear" && b.kind === "circle") {
    return lineCircle(a.p, sub(a.q, a.p), b.c, b.r).filter((h) => inside(a.sub, h.t)).map((h) => h.p);
  }
  if (a.kind === "circle" && b.kind === "circle") return circleCircle(a.c, a.r, b.c, b.r);
  return [];
}

// ---------- Resolução ----------
export function resolveAll(objs: GeoObject[]): Map<string, Resolved> {
  const map = new Map(objs.map((o) => [o.id, o]));
  const out = new Map<string, Resolved>();
  const visiting = new Set<string>();

  const pt = (id: string): Vec | null => {
    const r = get(id);
    return r?.kind === "point" ? r.p : null;
  };

  const get = (id: string): Resolved | null => {
    if (out.has(id)) return out.get(id)!;
    const o = map.get(id);
    if (!o || visiting.has(id)) return null;
    visiting.add(id);
    const r = compute(o);
    visiting.delete(id);
    if (r) out.set(id, r);
    return r;
  };

  const compute = (o: GeoObject): Resolved | null => {
    switch (o.type) {
      case "point": return { kind: "point", p: { x: o.x, y: o.y } };
      case "midpoint": {
        const a = pt(o.a), b = pt(o.b);
        return a && b ? { kind: "point", p: mul(add(a, b), 0.5) } : null;
      }
      case "intersection": {
        const a = get(o.a), b = get(o.b);
        if (!a || !b) return null;
        const hits = intersect(a, b);
        const h = hits[o.index] ?? (hits.length === 1 && o.index === 1 ? null : null);
        return h ? { kind: "point", p: h } : null;
      }
      case "regvertex": {
        // Vértice k de um polígono regular de n lados com lado AB (sentido anti-horário)
        const a = pt(o.a), b = pt(o.b);
        if (!a || !b) return null;
        let p = a, q = b;
        const ext = (2 * Math.PI) / o.n;
        for (let i = 3; i <= o.k; i++) {
          const d = sub(q, p);
          const ang = Math.atan2(d.y, d.x) + ext;
          const L = len(d);
          const nxt = { x: q.x + L * Math.cos(ang), y: q.y + L * Math.sin(ang) };
          p = q; q = nxt;
        }
        return { kind: "point", p: q };
      }
      case "segment": case "line": case "ray": {
        const a = pt(o.a), b = pt(o.b);
        return a && b && dist(a, b) > EPS ? { kind: "linear", sub: o.type, p: a, q: b } : null;
      }
      case "perpendicular": case "parallel": {
        const l = get(o.line), t = pt(o.through);
        if (l?.kind !== "linear" || !t) return null;
        const d = sub(l.q, l.p);
        const dir = o.type === "parallel" ? d : { x: -d.y, y: d.x };
        return { kind: "linear", sub: "line", p: t, q: add(t, dir) };
      }
      case "bisector": {
        const a = pt(o.a), b = pt(o.b);
        if (!a || !b || dist(a, b) < EPS) return null;
        const m = mul(add(a, b), 0.5), d = sub(b, a);
        return { kind: "linear", sub: "line", p: m, q: add(m, { x: -d.y, y: d.x }) };
      }
      case "circle": {
        const c = pt(o.center), t = pt(o.through);
        return c && t ? { kind: "circle", c, r: dist(c, t) } : null;
      }
      case "polygon": {
        const pts = o.points.map(pt);
        return pts.every(Boolean) ? { kind: "polygon", pts: pts as Vec[] } : null;
      }
      case "angle": {
        const a = pt(o.a), v = pt(o.vertex), c = pt(o.c);
        if (!a || !v || !c) return null;
        const a1 = Math.atan2(a.y - v.y, a.x - v.x), a2 = Math.atan2(c.y - v.y, c.x - v.x);
        let deg = ((a2 - a1) * 180) / Math.PI;
        deg = ((deg % 360) + 360) % 360;
        // Na escola o ângulo entre duas semirretas é o convexo (≤ 180°)
        return deg > 180 ? { kind: "angle", a: c, v, c: a, deg: 360 - deg } : { kind: "angle", a, v, c, deg };
      }
    }
  };

  for (const o of objs) get(o.id);
  return out;
}

// ---------- Medidas ----------
export function polygonArea(pts: Vec[]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) s += cross(pts[i], pts[(i + 1) % pts.length]);
  return Math.abs(s) / 2;
}

export function polygonPerimeter(pts: Vec[]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) s += dist(pts[i], pts[(i + 1) % pts.length]);
  return s;
}

/** Classificação de triângulos (por lados e por ângulos). */
export function classifyTriangle(pts: Vec[]): string {
  const [a, b, c] = [dist(pts[1], pts[2]), dist(pts[0], pts[2]), dist(pts[0], pts[1])].sort((x, y) => x - y);
  const tol = 1e-6 * c;
  const bySides = Math.abs(a - c) < tol ? "equilátero" : Math.abs(a - b) < tol || Math.abs(b - c) < tol ? "isósceles" : "escaleno";
  const diff = a * a + b * b - c * c;
  const byAngles = Math.abs(diff) < 1e-6 * c * c ? "retângulo" : diff < 0 ? "obtusângulo" : "acutângulo";
  return `Triângulo ${bySides} e ${byAngles}`;
}

export const POLYGON_NAMES: Record<number, string> = {
  3: "Triângulo", 4: "Quadrilátero", 5: "Pentágono", 6: "Hexágono", 7: "Heptágono", 8: "Octógono",
  9: "Eneágono", 10: "Decágono", 12: "Dodecágono",
};

// ---------- Rótulos ----------
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const LOWER_LINES = "rstuvwmnopq".split("");
const LOWER_SEGS = "abcdefghijkl".split("");
const CIRCLES = "cdekλμ".split("");
const GREEK = "αβγδεζηθικ".split("");

function nextFrom(pool: string[], used: Set<string>, prefix = ""): string {
  for (let round = 0; ; round++) {
    for (const s of pool) {
      const name = prefix + s + (round ? String(round) : "");
      if (!used.has(name)) return name;
    }
  }
}

export function nextLabel(objs: GeoObject[], type: GeoType): string {
  const used = new Set(objs.map((o) => o.label));
  if (isPointType(type)) return nextFrom(UPPER, used);
  if (type === "segment") return nextFrom(LOWER_SEGS, used);
  if (isLinearType(type)) return nextFrom(LOWER_LINES, used);
  if (type === "circle") return nextFrom(CIRCLES, used);
  if (type === "angle") return nextFrom(GREEK, used);
  for (let n = 1; ; n++) if (!used.has(`pol${n}`)) return `pol${n}`;
}

export const TYPE_NAMES: Record<GeoType, string> = {
  point: "Ponto",
  midpoint: "Ponto médio",
  intersection: "Interseção",
  regvertex: "Vértice",
  segment: "Segmento",
  line: "Reta",
  ray: "Semirreta",
  perpendicular: "Reta perpendicular",
  parallel: "Reta paralela",
  bisector: "Mediatriz",
  circle: "Circunferência",
  polygon: "Polígono",
  angle: "Ângulo",
};
