import { formatNumber } from "../../plot/renderer";
import {
  angleType, len, mul, planeCoefs, TYPE_NAMES, type Resolved, type SpaceObject, type V3,
} from "./model";

const n = (v: number, d = 2) => formatNumber(Math.abs(v) < 1e-9 ? 0 : v, d);
/** Número em LaTeX com vírgula decimal. */
export const t = (v: number, d = 2) => n(v, d).replace(",", "{,}");
export const triple = (p: V3) => `(${t(p.x)};\\ ${t(p.y)};\\ ${t(p.z)})`;
/** Rótulo em LaTeX (letras gregas já vêm como caracteres; índices viram subscritos). */
export const lab = (s: string) => s.replace(/^(\D+)(\d+)$/, "$1_{$2}");

export interface Fact { label: string; value: string }
export interface Description {
  title: string;
  tex?: string;
  formula?: string;
  facts: Fact[];
}

/** Vetor diretor com coordenadas inteiras pequenas, quando possível. */
export function niceVector(d: V3): V3 {
  const comps = [d.x, d.y, d.z].map(Math.abs).filter((x) => x > 1e-6 * len(d));
  const minC = Math.min(...comps);
  for (let k = 1; k <= 12; k++) {
    const m = mul(d, k / minC);
    if ([m.x, m.y, m.z].every((x) => Math.abs(x - Math.round(x)) < 1e-4)) {
      const r = { x: Math.round(m.x), y: Math.round(m.y), z: Math.round(m.z) };
      const first = [r.x, r.y, r.z].find((x) => x !== 0) ?? 1;
      return first < 0 ? mul(r, -1) : r;
    }
  }
  return mul(d, 1 / len(d));
}

/** a·x + b·y + c·z = d, sem termos nulos e sem coeficiente 1. */
export function planeTex(a: number, b: number, c: number, d: number): string {
  const terms: string[] = [];
  for (const [k, v] of [[a, "x"], [b, "y"], [c, "z"]] as [number, string][]) {
    if (Math.abs(k) < 1e-9) continue;
    const abs = Math.abs(k);
    const coef = Math.abs(abs - 1) < 1e-9 ? "" : t(abs);
    const sign = k < 0 ? "-" : terms.length ? "+" : "";
    terms.push(`${sign}${terms.length ? " " : ""}${coef}${v}`);
  }
  return `${terms.join(" ")} = ${t(d)}`;
}

export function describe(o: SpaceObject, r: Resolved | undefined, labelOf: (id: string) => string): Description {
  const L = (id: string) => labelOf(id);
  const base = TYPE_NAMES[o.type];
  if (!r) {
    const why =
      o.type === "intersection" ? "os objetos não se cruzam nesta posição" :
      o.type === "planeMeet" ? "os planos são paralelos" :
      o.type === "plane" ? "os três pontos estão alinhados" : "indefinido nesta posição";
    return { title: base, facts: [{ label: "Situação", value: why }] };
  }
  switch (r.kind) {
    case "point": {
      const title =
        o.type === "midpoint" ? `Ponto médio de ${L(o.a)}${L(o.b)}` :
        o.type === "foot" ? `Projeção de ${L(o.point)} em ${L(o.target)}` :
        o.type === "intersection" ? `Interseção de ${L(o.a)} e ${L(o.b)}` : base;
      return { title, tex: `${lab(o.label)} = ${triple(r.p)}`, facts: [] };
    }
    case "linear": {
      const dir = niceVector(r.d);
      const title =
        o.type === "segment" ? `Segmento ${L(o.a)}${L(o.b)}` :
        o.type === "line" ? `Reta ${L(o.a)}${L(o.b)}` :
        o.type === "parallelLine" ? `Paralela a ${L(o.line)} por ${L(o.through)}` :
        o.type === "perpLine" ? `Perpendicular a ${L(o.plane)} por ${L(o.through)}` :
        o.type === "planeMeet" ? `Interseção de ${L(o.a)} e ${L(o.b)}` : base;
      const facts: Fact[] = [];
      if (o.type === "segment") facts.push({ label: "Comprimento", value: n(len(r.d), 3) });
      facts.push({ label: "Vetor diretor", value: `(${n(dir.x)}; ${n(dir.y)}; ${n(dir.z)})` });
      if (Math.abs(r.d.z) < 1e-9) facts.push({ label: "Posição", value: "horizontal" });
      else if (Math.hypot(r.d.x, r.d.y) < 1e-9) facts.push({ label: "Posição", value: "vertical" });
      const tex = o.type === "segment"
        ? `${o.label ? `${lab(o.label)} = ` : ""}\\overline{${L(o.a)}${L(o.b)}}`
        : `${lab(o.label)}\\colon (x;\\ y;\\ z) = ${triple(r.p)} + \\lambda\\,${triple(dir)}`;
      return { title, tex, facts };
    }
    case "plane": {
      const c = planeCoefs(r);
      const title =
        o.type === "plane" ? `Plano ${L(o.a)}${L(o.b)}${L(o.c)}` :
        o.type === "parallelPlane" ? `Paralelo a ${L(o.plane)} por ${L(o.through)}` :
        o.type === "perpPlane" ? `Perpendicular a ${L(o.line)} por ${L(o.through)}` : base;
      const facts: Fact[] = [{ label: "Vetor normal", value: `(${n(c.a)}; ${n(c.b)}; ${n(c.c)})` }];
      if (Math.abs(r.n.x) < 1e-9 && Math.abs(r.n.y) < 1e-9) facts.push({ label: "Posição", value: "horizontal" });
      else if (Math.abs(r.n.z) < 1e-9) facts.push({ label: "Posição", value: "vertical" });
      return { title, tex: `${lab(o.label)}\\colon ${planeTex(c.a, c.b, c.c, c.d)}`, facts };
    }
    case "measure": {
      if (o.type === "distance") {
        return {
          title: `Distância entre ${L(o.a)} e ${L(o.b)}`,
          tex: `d(${lab(L(o.a))},\\ ${lab(L(o.b))}) = ${t(r.value, 3)}`,
          formula: r.formula,
          facts: [{ label: "Posição", value: r.relation }],
        };
      }
      if (o.type === "angle") {
        return {
          title: `Ângulo entre ${L(o.a)} e ${L(o.b)}`,
          tex: `${lab(o.label)} = ${t(r.value, 1)}^\\circ`,
          formula: r.formula,
          facts: [{ label: "Posição", value: r.relation }, { label: "Tipo", value: angleType(r.value) }],
        };
      }
      if (o.type === "angle3") {
        return {
          title: `Ângulo ${L(o.a)}${L(o.vertex)}${L(o.c)}`,
          tex: `${lab(o.label)} = ${L(o.a)}\\hat{${L(o.vertex)}}${L(o.c)} = ${t(r.value, 1)}^\\circ`,
          facts: [{ label: "Tipo", value: r.relation }],
        };
      }
      return { title: base, facts: [] };
    }
  }
}
