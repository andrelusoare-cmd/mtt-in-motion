/**
 * Modelo da geometria espacial: pontos, retas e planos no espaço, construídos uns a partir dos outros.
 * Como na geometria plana, cada objeto guarda só como foi construído; as posições são recalculadas
 * a cada mudança, então mover um ponto livre atualiza tudo o que depende dele.
 *
 * Coordenadas matemáticas: x e y no chão, z para cima (convenção dos livros do ensino médio).
 */

export type V3 = { x: number; y: number; z: number };

interface Base {
  id: string;
  label: string;
  color: string;
  visible: boolean;
}

export type SpaceObject =
  // Pontos
  | (Base & { type: "point"; x: number; y: number; z: number })
  | (Base & { type: "midpoint"; a: string; b: string })
  | (Base & { type: "foot"; point: string; target: string })
  | (Base & { type: "intersection"; a: string; b: string })
  // Retas e segmentos
  | (Base & { type: "segment"; a: string; b: string })
  | (Base & { type: "line"; a: string; b: string })
  | (Base & { type: "parallelLine"; line: string; through: string })
  | (Base & { type: "perpLine"; plane: string; through: string })
  | (Base & { type: "planeMeet"; a: string; b: string })
  // Planos
  | (Base & { type: "plane"; a: string; b: string; c: string })
  | (Base & { type: "parallelPlane"; plane: string; through: string })
  | (Base & { type: "perpPlane"; line: string; through: string })
  // Medidas
  | (Base & { type: "distance"; a: string; b: string })
  | (Base & { type: "angle"; a: string; b: string })
  | (Base & { type: "angle3"; a: string; vertex: string; c: string });

export type SpaceType = SpaceObject["type"];

export type Linear = { kind: "linear"; sub: "segment" | "line"; p: V3; d: V3 };
export type PlaneR = { kind: "plane"; p: V3; n: V3; center: V3 };
export type PointR = { kind: "point"; p: V3 };
export type Geom = PointR | Linear | PlaneR;

export interface Measure {
  kind: "measure";
  what: "distance" | "angle";
  value: number;
  /** Posição relativa dos dois objetos (ex.: "reversas"). */
  relation: string;
  /** Fórmula com os números substituídos (LaTeX), quando houver uma de ensino médio. */
  formula?: string;
  /** Segmento que realiza a distância (pés da perpendicular comum). */
  from?: V3;
  to?: V3;
  /** Arco do ângulo: vértice e as duas direções. */
  arc?: { v: V3; u1: V3; u2: V3 };
  /** Retas auxiliares tracejadas (projeção, paralela transportada...). */
  guides?: [V3, V3][];
}

export type Resolved = Geom | Measure;

export const POINT_TYPES: SpaceType[] = ["point", "midpoint", "foot", "intersection"];
export const LINEAR_TYPES: SpaceType[] = ["segment", "line", "parallelLine", "perpLine", "planeMeet"];
export const PLANE_TYPES: SpaceType[] = ["plane", "parallelPlane", "perpPlane"];
export const MEASURE_TYPES: SpaceType[] = ["distance", "angle", "angle3"];
export const isPointType = (t: SpaceType) => POINT_TYPES.includes(t);
export const isLinearType = (t: SpaceType) => LINEAR_TYPES.includes(t);
export const isPlaneType = (t: SpaceType) => PLANE_TYPES.includes(t);
export const isMeasureType = (t: SpaceType) => MEASURE_TYPES.includes(t);

// ---------- Vetores ----------
export const v3 = (x: number, y: number, z: number): V3 => ({ x, y, z });
export const add = (a: V3, b: V3): V3 => v3(a.x + b.x, a.y + b.y, a.z + b.z);
export const sub = (a: V3, b: V3): V3 => v3(a.x - b.x, a.y - b.y, a.z - b.z);
export const mul = (a: V3, k: number): V3 => v3(a.x * k, a.y * k, a.z * k);
export const dot = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: V3, b: V3): V3 => v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export const len = (a: V3) => Math.hypot(a.x, a.y, a.z);
export const dist = (a: V3, b: V3) => len(sub(a, b));
export const norm = (a: V3): V3 => { const l = len(a); return l < 1e-12 ? v3(0, 0, 0) : mul(a, 1 / l); };
export const lerp = (a: V3, b: V3, t: number) => add(a, mul(sub(b, a), t));
const EPS = 1e-9;
const TOL = 1e-6;

/** Um vetor qualquer perpendicular a n. */
export function perpTo(n: V3): V3 {
  const a = Math.abs(n.x) < 0.9 ? v3(1, 0, 0) : v3(0, 1, 0);
  return norm(cross(n, a));
}

/** Base do plano com o primeiro vetor horizontal (quando possível), para desenhar o plano "deitado". */
export function planeBasis(n: V3): [V3, V3] {
  const h = cross(v3(0, 0, 1), n);
  const u = len(h) > 1e-6 ? norm(h) : v3(1, 0, 0);
  return [u, norm(cross(n, u))];
}

// ---------- Dependências ----------
export function deps(o: SpaceObject): string[] {
  switch (o.type) {
    case "point": return [];
    case "midpoint": case "intersection": case "segment": case "line": case "planeMeet":
    case "distance": case "angle": return [o.a, o.b];
    case "foot": return [o.point, o.target];
    case "parallelLine": return [o.line, o.through];
    case "perpLine": case "parallelPlane": return [o.plane, o.through];
    case "perpPlane": return [o.line, o.through];
    case "plane": return [o.a, o.b, o.c];
    case "angle3": return [o.a, o.vertex, o.c];
  }
}

export function withDependents(objs: SpaceObject[], ids: string[]): Set<string> {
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

export function freeAncestors(map: Map<string, SpaceObject>, id: string, acc = new Set<string>()): Set<string> {
  const o = map.get(id);
  if (!o) return acc;
  if (o.type === "point") acc.add(o.id);
  else for (const d of deps(o)) freeAncestors(map, d, acc);
  return acc;
}

// ---------- Projeções e interseções ----------
export function projectToLine(p: V3, l: Linear): V3 {
  const t = dot(sub(p, l.p), l.d) / dot(l.d, l.d);
  return add(l.p, mul(l.d, t));
}

export function projectToPlane(p: V3, pl: PlaneR): V3 {
  return sub(p, mul(pl.n, dot(sub(p, pl.p), pl.n)));
}

/** Interseção reta × plano (parâmetro t na reta). */
export function linePlane(l: Linear, pl: PlaneR): { p: V3; t: number } | null {
  const den = dot(l.d, pl.n);
  if (Math.abs(den) < EPS * len(l.d)) return null;
  const t = dot(sub(pl.p, l.p), pl.n) / den;
  return { p: add(l.p, mul(l.d, t)), t };
}

/** Pontos mais próximos entre dois objetos lineares (segmentos ficam limitados a [0, 1]). */
export function closestLinear(a: Linear, b: Linear): { pa: V3; pb: V3; s: number; t: number } {
  const d1 = a.d, d2 = b.d, r = sub(a.p, b.p);
  const A = dot(d1, d1), E = dot(d2, d2), F = dot(d2, r), C = dot(d1, r), B = dot(d1, d2);
  const clampA = (x: number) => (a.sub === "segment" ? Math.min(1, Math.max(0, x)) : x);
  const clampB = (x: number) => (b.sub === "segment" ? Math.min(1, Math.max(0, x)) : x);
  const den = A * E - B * B;
  let s = Math.abs(den) > EPS * A * E ? clampA((B * F - C * E) / den) : 0;
  let t = (B * s + F) / E;
  // Ajuste alternado (para segmentos, que ficam presos aos extremos)
  for (let i = 0; i < 40; i++) {
    t = clampB(t);
    s = clampA((B * t - C) / A);
    t = clampB((B * s + F) / E);
  }
  return { pa: add(a.p, mul(d1, s)), pb: add(b.p, mul(d2, t)), s, t };
}

const parallelVec = (a: V3, b: V3) => len(cross(norm(a), norm(b))) < TOL;
const inside = (l: Linear, t: number) => l.sub === "line" || (t >= -TOL && t <= 1 + TOL);

/** Interseção de dois objetos (ponto). */
export function intersectPoint(a: Geom, b: Geom): V3 | null {
  if (a.kind === "plane" && b.kind === "linear") return intersectPoint(b, a);
  if (a.kind === "linear" && b.kind === "plane") {
    const h = linePlane(a, b);
    return h && inside(a, h.t) ? h.p : null;
  }
  if (a.kind === "linear" && b.kind === "linear") {
    if (parallelVec(a.d, b.d)) return null;
    const c = closestLinear({ ...a, sub: "line" }, { ...b, sub: "line" });
    if (dist(c.pa, c.pb) > 1e-6 * Math.max(1, len(c.pa))) return null;
    return inside(a, c.s) && inside(b, c.t) ? c.pa : null;
  }
  return null;
}

/** Reta de interseção de dois planos. */
export function planePlane(a: PlaneR, b: PlaneR): Linear | null {
  const d = cross(a.n, b.n);
  if (len(d) < TOL) return null;
  // Ponto da reta mais próximo da origem (coordenadas mais "limpas" na equação)
  const d1 = dot(a.n, a.p), d2 = dot(b.n, b.p);
  const p = mul(add(mul(cross(b.n, d), d1), mul(cross(d, a.n), d2)), 1 / dot(d, d));
  return { kind: "linear", sub: "line", p, d: norm(d) };
}

// ---------- Resolução ----------
const asLine = (l: Linear): Linear => ({ ...l, sub: "line" });

export function resolveAll(objs: SpaceObject[]): Map<string, Resolved> {
  const out = new Map<string, Resolved>();
  const g = (id: string): Geom | null => { const r = out.get(id); return r && r.kind !== "measure" ? r : null; };
  const pt = (id: string) => { const r = g(id); return r?.kind === "point" ? r.p : null; };
  const lin = (id: string) => { const r = g(id); return r?.kind === "linear" ? r : null; };
  const pla = (id: string) => { const r = g(id); return r?.kind === "plane" ? r : null; };

  const plane = (p: V3, n: V3, center: V3): PlaneR | null => {
    const nn = norm(n);
    return len(nn) < 0.5 ? null : { kind: "plane", p, n: nn, center };
  };

  for (const o of objs) {
    let r: Resolved | null = null;
    switch (o.type) {
      case "point": r = { kind: "point", p: v3(o.x, o.y, o.z) }; break;
      case "midpoint": {
        const a = pt(o.a), b = pt(o.b);
        if (a && b) r = { kind: "point", p: lerp(a, b, 0.5) };
        break;
      }
      case "foot": {
        const p = pt(o.point), t = g(o.target);
        if (p && t?.kind === "linear") r = { kind: "point", p: projectToLine(p, t) };
        if (p && t?.kind === "plane") r = { kind: "point", p: projectToPlane(p, t) };
        break;
      }
      case "intersection": {
        const a = g(o.a), b = g(o.b);
        const p = a && b ? intersectPoint(a, b) : null;
        if (p) r = { kind: "point", p };
        break;
      }
      case "segment": case "line": {
        const a = pt(o.a), b = pt(o.b);
        if (a && b && dist(a, b) > EPS) r = { kind: "linear", sub: o.type, p: a, d: sub(b, a) };
        break;
      }
      case "parallelLine": {
        const l = lin(o.line), p = pt(o.through);
        if (l && p) r = { kind: "linear", sub: "line", p, d: norm(l.d) };
        break;
      }
      case "perpLine": {
        const pl = pla(o.plane), p = pt(o.through);
        if (pl && p) r = { kind: "linear", sub: "line", p, d: pl.n };
        break;
      }
      case "planeMeet": {
        const a = pla(o.a), b = pla(o.b);
        if (a && b) r = planePlane(a, b);
        break;
      }
      case "plane": {
        const a = pt(o.a), b = pt(o.b), c = pt(o.c);
        if (a && b && c) {
          const n = cross(sub(b, a), sub(c, a));
          if (len(n) > 1e-9 * Math.max(1, dist(a, b) * dist(a, c))) r = plane(a, n, mul(add(add(a, b), c), 1 / 3));
        }
        break;
      }
      case "parallelPlane": {
        const pl = pla(o.plane), p = pt(o.through);
        if (pl && p) r = plane(p, pl.n, p);
        break;
      }
      case "perpPlane": {
        const l = lin(o.line), p = pt(o.through);
        if (l && p) r = plane(p, l.d, p);
        break;
      }
      case "distance": {
        const a = g(o.a), b = g(o.b);
        if (a && b) r = measureDistance(a, b);
        break;
      }
      case "angle": {
        const a = g(o.a), b = g(o.b);
        if (a && b) r = measureAngle(a, b);
        break;
      }
      case "angle3": {
        const a = pt(o.a), v = pt(o.vertex), c = pt(o.c);
        if (a && v && c && dist(a, v) > EPS && dist(c, v) > EPS) {
          const u1 = norm(sub(a, v)), u2 = norm(sub(c, v));
          const deg = (Math.acos(Math.max(-1, Math.min(1, dot(u1, u2)))) * 180) / Math.PI;
          r = { kind: "measure", what: "angle", value: deg, relation: angleType(deg), arc: { v, u1, u2 } };
        }
        break;
      }
    }
    if (r) out.set(o.id, r);
  }
  return out;
}

export function angleType(deg: number) {
  if (Math.abs(deg) < 0.05) return "nulo";
  if (Math.abs(deg - 90) < 0.05) return "reto";
  if (Math.abs(deg - 180) < 0.05) return "raso";
  return deg < 90 ? "agudo" : "obtuso";
}

// ---------- Posições relativas ----------
const onLine = (p: V3, l: Linear) => dist(p, projectToLine(p, l)) < TOL * Math.max(1, len(p));
const onPlane = (p: V3, pl: PlaneR) => Math.abs(dot(sub(p, pl.p), pl.n)) < TOL * Math.max(1, len(p));
const perpVec = (a: V3, b: V3) => Math.abs(dot(norm(a), norm(b))) < TOL;

export function relation(a: Geom, b: Geom): string {
  const ka = a.kind, kb = b.kind;
  if (ka === "point" && kb === "point") return dist(a.p, b.p) < TOL ? "pontos coincidentes" : "pontos distintos";
  if (ka === "point" && kb === "linear") return onLine(a.p, b) ? "o ponto pertence à reta" : "o ponto não pertence à reta";
  if (ka === "point" && kb === "plane") return onPlane(a.p, b) ? "o ponto pertence ao plano" : "o ponto não pertence ao plano";
  if (ka === "linear" && kb === "linear") {
    if (parallelVec(a.d, b.d)) return onLine(b.p, a) ? "retas coincidentes" : "retas paralelas";
    const c = closestLinear(asLine(a), asLine(b));
    const meet = dist(c.pa, c.pb) < TOL * Math.max(1, len(c.pa));
    if (meet) return perpVec(a.d, b.d) ? "retas concorrentes e perpendiculares" : "retas concorrentes";
    return perpVec(a.d, b.d) ? "retas reversas e ortogonais" : "retas reversas";
  }
  if (ka === "linear" && kb === "plane") {
    if (perpVec(a.d, b.n)) return onPlane(a.p, b) ? "a reta está contida no plano" : "a reta é paralela ao plano";
    return parallelVec(a.d, b.n) ? "a reta é perpendicular ao plano" : "a reta é secante ao plano (oblíqua)";
  }
  if (ka === "plane" && kb === "plane") {
    if (parallelVec(a.n, b.n)) return onPlane(b.p, a) ? "planos coincidentes" : "planos paralelos";
    return perpVec(a.n, b.n) ? "planos secantes e perpendiculares" : "planos secantes";
  }
  return relation(b, a);
}

// ---------- Distâncias ----------
const tn = (v: number, d = 2) => {
  const s = String(Number((Math.abs(v) < 1e-9 ? 0 : v).toFixed(d)));
  return s.replace(".", "{,}");
};
const paren = (v: number) => (v < -1e-9 ? `(${tn(v)})` : tn(v));

/** Coeficientes "bonitos" (inteiros, quando der) da equação do plano ax + by + cz = d. */
export function planeCoefs(pl: PlaneR): { a: number; b: number; c: number; d: number } {
  let n = pl.n;
  // Tenta escalar para inteiros pequenos
  const comps = [n.x, n.y, n.z].map(Math.abs).filter((x) => x > 1e-6);
  const minC = Math.min(...comps);
  let best: V3 | null = null;
  for (let k = 1; k <= 12 && !best; k++) {
    const m = mul(n, k / minC);
    const ok = [m.x, m.y, m.z].every((x) => Math.abs(x - Math.round(x)) < 1e-4);
    const dd = dot(m, pl.p);
    if (ok && Math.abs(dd - Math.round(dd * 100) / 100) < 1e-4) best = v3(Math.round(m.x), Math.round(m.y), Math.round(m.z));
  }
  n = best ?? mul(n, 1 / minC);
  // Primeiro coeficiente não nulo positivo
  const first = [n.x, n.y, n.z].find((x) => Math.abs(x) > 1e-6) ?? 1;
  if (first < 0) n = mul(n, -1);
  return { a: n.x, b: n.y, c: n.z, d: dot(n, pl.p) };
}

export function measureDistance(a: Geom, b: Geom): Measure {
  const rel = relation(a, b);
  const m = (from: V3, to: V3, formula?: string): Measure =>
    ({ kind: "measure", what: "distance", value: dist(from, to), relation: rel, from, to, formula });

  if (a.kind !== "point" && b.kind === "point") return { ...measureDistance(b, a), relation: rel };
  if (a.kind === "plane" && b.kind === "linear") return { ...measureDistance(b, a), relation: rel };

  if (a.kind === "point" && b.kind === "point") {
    const [p, q] = [a.p, b.p];
    const f = `d = \\sqrt{(${tn(q.x)} - ${paren(p.x)})^2 + (${tn(q.y)} - ${paren(p.y)})^2 + (${tn(q.z)} - ${paren(p.z)})^2}`;
    return m(p, q, f);
  }
  if (a.kind === "point" && b.kind === "linear") {
    let f = projectToLine(a.p, b);
    if (b.sub === "segment") {
      const t = Math.min(1, Math.max(0, dot(sub(a.p, b.p), b.d) / dot(b.d, b.d)));
      f = add(b.p, mul(b.d, t));
    }
    return m(a.p, f);
  }
  if (a.kind === "point" && b.kind === "plane") {
    const c = planeCoefs(b);
    const p = a.p;
    const f = `d = \\dfrac{|${tn(c.a)}\\cdot${paren(p.x)} + ${paren(c.b)}\\cdot${paren(p.y)} + ${paren(c.c)}\\cdot${paren(p.z)} - ${paren(c.d)}|}{\\sqrt{${paren(c.a)}^2 + ${paren(c.b)}^2 + ${paren(c.c)}^2}}`;
    return m(p, projectToPlane(p, b), f);
  }
  if (a.kind === "linear" && b.kind === "linear") {
    const c = closestLinear(a, b);
    return m(c.pa, c.pb);
  }
  if (a.kind === "linear" && b.kind === "plane") {
    const h = linePlane(a, b);
    if (h && inside(a, h.t)) return m(h.p, h.p);
    // Paralela (ou segmento que não chega ao plano): menor distância de um extremo
    const ends = a.sub === "segment" ? [a.p, add(a.p, a.d)] : [a.p];
    const dists = ends.map((p) => Math.abs(dot(sub(p, b.p), b.n)));
    const p = ends[dists.indexOf(Math.min(...dists))];
    return m(p, projectToPlane(p, b));
  }
  if (a.kind === "plane" && b.kind === "plane") {
    if (!parallelVec(a.n, b.n)) {
      const l = planePlane(a, b)!;
      return m(l.p, l.p);
    }
    return m(a.center, projectToPlane(a.center, b));
  }
  return { kind: "measure", what: "distance", value: NaN, relation: rel };
}

// ---------- Ângulos ----------
const deg = (rad: number) => (rad * 180) / Math.PI;

export function measureAngle(a: Geom, b: Geom): Measure | null {
  if (a.kind === "point" || b.kind === "point") return null;
  const rel = relation(a, b);
  if (a.kind === "plane" && b.kind === "linear") return measureAngle(b, a);

  if (a.kind === "linear" && b.kind === "linear") {
    const u = norm(a.d), w = norm(b.d);
    const c = Math.abs(dot(u, w));
    const value = deg(Math.acos(Math.min(1, c)));
    const f = `\\cos\\theta = \\dfrac{|\\vec u\\cdot\\vec v|}{|\\vec u|\\,|\\vec v|} = ${tn(c, 3)}`;
    if (value < 0.05) return { kind: "measure", what: "angle", value: 0, relation: rel, formula: f };
    const cl = closestLinear(asLine(a), asLine(b));
    const v = cl.pa;
    const w2 = dot(u, w) < 0 ? mul(w, -1) : w;
    const guides: [V3, V3][] = [];
    // Retas reversas: transporta uma paralela de b até a
    if (dist(cl.pa, cl.pb) > TOL) guides.push([sub(v, mul(w2, 3)), add(v, mul(w2, 3))], [cl.pa, cl.pb]);
    return { kind: "measure", what: "angle", value, relation: rel, formula: f, arc: { v, u1: u, u2: w2 }, guides };
  }
  if (a.kind === "linear" && b.kind === "plane") {
    const u = norm(a.d);
    const s = Math.abs(dot(u, b.n));
    const value = deg(Math.asin(Math.min(1, s)));
    const f = `\\sin\\theta = \\dfrac{|\\vec u\\cdot\\vec n|}{|\\vec u|\\,|\\vec n|} = ${tn(s, 3)}`;
    if (value < 0.05) return { kind: "measure", what: "angle", value: 0, relation: rel, formula: f };
    const h = linePlane(asLine(a), b)!;
    const v = h.p;
    const ud = dot(u, b.n) > 0 ? u : mul(u, -1);
    let proj = sub(ud, mul(b.n, dot(ud, b.n)));
    if (len(proj) < 1e-6) proj = perpTo(b.n);
    proj = norm(proj);
    const guides: [V3, V3][] = [[sub(v, mul(proj, 2)), add(v, mul(proj, 3))]];
    // Projeção de um ponto da reta sobre o plano
    const q = add(v, mul(ud, 2));
    guides.push([q, projectToPlane(q, b)]);
    return { kind: "measure", what: "angle", value, relation: rel, formula: f, arc: { v, u1: ud, u2: proj }, guides };
  }
  if (a.kind === "plane" && b.kind === "plane") {
    const c = Math.abs(dot(a.n, b.n));
    const value = deg(Math.acos(Math.min(1, c)));
    const f = `\\cos\\theta = \\dfrac{|\\vec n_1\\cdot\\vec n_2|}{|\\vec n_1|\\,|\\vec n_2|} = ${tn(c, 3)}`;
    if (value < 0.05) return { kind: "measure", what: "angle", value: 0, relation: rel, formula: f };
    // Ângulo diedro: num ponto da interseção, as direções perpendiculares à aresta dentro de cada plano
    const l = planePlane(a, b)!;
    // Vértice do arco: o ponto da aresta mais perto dos dois planos desenhados
    const v = projectToLine(lerp(a.center, b.center, 0.5), l);
    let u1 = norm(cross(l.d, a.n));
    let u2 = norm(cross(l.d, b.n));
    // Escolhe os sentidos que apontam para os "centros" e dá o ângulo agudo
    if (dot(u1, sub(a.center, v)) < 0) u1 = mul(u1, -1);
    if (dot(u2, sub(b.center, v)) < 0) u2 = mul(u2, -1);
    if (dot(u1, u2) < 0) u2 = mul(u2, -1);
    const guides: [V3, V3][] = [[v, add(v, mul(u1, 2.2))], [v, add(v, mul(u2, 2.2))]];
    return { kind: "measure", what: "angle", value, relation: rel, formula: f, arc: { v, u1, u2 }, guides };
  }
  return null;
}

// ---------- Rótulos ----------
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const LINES = ["r", "s", "t", "u", "v", "w"];
const SEGS = ["a", "b", "c", "e", "f", "g", "h", "k", "m"];
const PLANES = ["α", "β", "γ", "δ", "π", "σ", "ω"];

function nextFrom(list: string[], used: Set<string>) {
  for (let n = 0; ; n++) {
    for (const l of list) {
      const name = n === 0 ? l : `${l}${n}`;
      if (!used.has(name)) return name;
    }
  }
}

export function nextLabel(objs: SpaceObject[], type: SpaceType): string {
  const used = new Set(objs.map((o) => o.label));
  if (isPointType(type)) return nextFrom(UPPER, used);
  if (type === "segment") return nextFrom(SEGS, used);
  if (isLinearType(type)) return nextFrom(LINES, used);
  if (isPlaneType(type)) return nextFrom(PLANES, used);
  if (type === "distance") return nextFrom(["d"], new Set([...used, "d"]));
  return nextFrom(["θ"], new Set([...used, "θ"]));
}

export const TYPE_NAMES: Record<SpaceType, string> = {
  point: "Ponto",
  midpoint: "Ponto médio",
  foot: "Projeção ortogonal",
  intersection: "Interseção",
  segment: "Segmento",
  line: "Reta",
  parallelLine: "Reta paralela",
  perpLine: "Reta perpendicular ao plano",
  planeMeet: "Interseção de planos",
  plane: "Plano",
  parallelPlane: "Plano paralelo",
  perpPlane: "Plano perpendicular à reta",
  distance: "Distância",
  angle: "Ângulo",
  angle3: "Ângulo",
};
