import { formatNumber } from "../../plot/renderer";
import {
  classifyTriangle, dist, polygonArea, polygonPerimeter, POLYGON_NAMES, TYPE_NAMES,
  type GeoObject, type Resolved, type Vec,
} from "./model";

const n = (v: number, d = 2) => formatNumber(Math.abs(v) < 1e-9 ? 0 : v, d);
/** Número em LaTeX com vírgula decimal. */
const t = (v: number, d = 2) => n(v, d).replace(",", "{,}");

export interface Measure {
  label: string;
  value: string;
}

export interface Description {
  /** Nome do tipo (ex.: "Segmento", "Triângulo"). */
  title: string;
  /** Linha principal em LaTeX (coordenadas, equação). */
  tex?: string;
  measures: Measure[];
}

/** Equação reduzida (ou geral, se vertical) de uma reta por dois pontos. */
export function lineTex(p: Vec, q: Vec): { reduced: string; general: string } {
  let a = q.y - p.y, b = p.x - q.x;
  let c = -(a * p.x + b * p.y);
  // Normaliza para coeficientes "bonitos" quando possível
  const k = Math.abs(b) > 1e-9 ? b : a;
  a /= k; b /= k; c /= k;
  const general = generalTex(a, b, c);
  if (Math.abs(b) < 1e-9) return { reduced: `x = ${t(-c / a)}`, general };
  const m = -a / b, q0 = -c / b;
  const mx = Math.abs(m) < 1e-9 ? "" : Math.abs(m - 1) < 1e-9 ? "x" : Math.abs(m + 1) < 1e-9 ? "-x" : `${t(m)}x`;
  const cst = Math.abs(q0) < 1e-9 ? (mx ? "" : "0") : mx ? (q0 > 0 ? ` + ${t(q0)}` : ` - ${t(-q0)}`) : t(q0);
  return { reduced: `y = ${mx}${cst}`, general };
}

function generalTex(a: number, b: number, c: number): string {
  // Tenta deixar coeficientes inteiros (multiplica por até 12)
  for (let k = 1; k <= 12; k++) {
    const [A, B, C] = [a * k, b * k, c * k];
    if ([A, B, C].every((v) => Math.abs(v - Math.round(v)) < 1e-6)) { a = Math.round(A); b = Math.round(B); c = Math.round(C); break; }
  }
  if (a < 0 || (a === 0 && b < 0)) { a = -a; b = -b; c = -c; }
  const term = (coef: number, v: string, first: boolean) => {
    if (Math.abs(coef) < 1e-9) return "";
    const sign = coef < 0 ? (first ? "-" : " - ") : first ? "" : " + ";
    const abs = Math.abs(coef);
    const num = v && Math.abs(abs - 1) < 1e-9 ? "" : t(abs);
    return sign + num + v;
  };
  let s = term(a, "x", true);
  s += term(b, "y", !s);
  s += term(c, "", !s);
  return `${s} = 0`;
}

export function circleTex(c: Vec, r: number): string {
  const part = (v: string, k: number) => (Math.abs(k) < 1e-9 ? `${v}^2` : `(${v} ${k > 0 ? "-" : "+"} ${t(Math.abs(k))})^2`);
  return `${part("x", c.x)} + ${part("y", c.y)} = ${t(r * r)}`;
}

export function describe(o: GeoObject, r: Resolved | undefined, labelOf: (id: string) => string): Description {
  const base = TYPE_NAMES[o.type];
  if (!r) return { title: base, measures: [{ label: "Situação", value: "indefinido nesta posição" }] };
  switch (r.kind) {
    case "point": {
      const how =
        o.type === "midpoint" ? `Ponto médio de ${labelOf(o.a)}${labelOf(o.b)}` :
        o.type === "intersection" ? `Interseção de ${labelOf(o.a)} e ${labelOf(o.b)}` : base;
      return { title: how, tex: `${o.label} = (${t(r.p.x)};\\ ${t(r.p.y)})`, measures: [] };
    }
    case "linear": {
      const eq = lineTex(r.p, r.q);
      const ms: Measure[] = [];
      if (o.type === "segment") ms.push({ label: "Comprimento", value: n(dist(r.p, r.q), 3) });
      const d = { x: r.q.x - r.p.x, y: r.q.y - r.p.y };
      if (Math.abs(d.x) > 1e-9) ms.push({ label: "Coef. angular", value: n(d.y / d.x, 3) });
      ms.push({ label: "Inclinação", value: `${n(((Math.atan2(d.y, d.x) * 180) / Math.PI + 180) % 180, 1)}°` });
      const title =
        o.type === "segment" ? `Segmento ${labelOf(o.a)}${labelOf(o.b)}` :
        o.type === "perpendicular" ? `Perpendicular a ${labelOf(o.line)} por ${labelOf(o.through)}` :
        o.type === "parallel" ? `Paralela a ${labelOf(o.line)} por ${labelOf(o.through)}` :
        o.type === "bisector" ? `Mediatriz de ${labelOf(o.a)}${labelOf(o.b)}` :
        o.type === "line" ? `Reta ${labelOf(o.a)}${labelOf(o.b)}` :
        o.type === "ray" ? `Semirreta ${labelOf(o.a)}${labelOf(o.b)}` : base;
      return { title, tex: `${o.label}\\colon\\ ${eq.reduced}`, measures: [...ms, { label: "Eq. geral", value: eq.general.replace(/\{,\}/g, ",") }] };
    }
    case "circle":
      return {
        title: o.type === "circle" ? `Circunferência de centro ${labelOf(o.center)}` : base,
        tex: circleTex(r.c, r.r),
        measures: [
          { label: "Raio", value: n(r.r, 3) },
          { label: "Comprimento", value: n(2 * Math.PI * r.r, 3) },
          { label: "Área", value: n(Math.PI * r.r * r.r, 3) },
        ],
      };
    case "polygon": {
      const k = r.pts.length;
      const title = k === 3 ? classifyTriangle(r.pts) : POLYGON_NAMES[k] ?? `Polígono de ${k} lados`;
      return {
        title,
        tex: o.type === "polygon" ? o.points.map(labelOf).join("") : undefined,
        measures: [
          { label: "Área", value: n(polygonArea(r.pts), 3) },
          { label: "Perímetro", value: n(polygonPerimeter(r.pts), 3) },
        ],
      };
    }
    case "angle":
      return {
        title: o.type === "angle" ? `Ângulo ${labelOf(o.a)}${labelOf(o.vertex)}${labelOf(o.c)}` : base,
        tex: `${o.label} = ${t(r.deg, 1)}^\\circ`,
        measures: [{
          label: "Tipo",
          value: Math.abs(r.deg - 90) < 0.05 ? "reto" : Math.abs(r.deg - 180) < 0.05 ? "raso" : r.deg < 90 ? "agudo" : r.deg < 180 ? "obtuso" : "côncavo",
        }],
      };
  }
}
