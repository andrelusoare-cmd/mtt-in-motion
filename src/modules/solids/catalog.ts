/**
 * Catálogo dos sólidos: parâmetros, geometria (em coordenadas do mundo, eixo y para cima,
 * base apoiada em y = 0) e medidas com as fórmulas usadas no ensino médio.
 */
import * as THREE from "three";

export type SolidKind = "cubo" | "paralelepipedo" | "prisma" | "piramide" | "cilindro" | "cone" | "esfera";

export interface ParamDef {
  key: string;
  /** Nome em LaTeX (ex.: "a", "h", "n"). */
  tex: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  integer?: boolean;
}

export interface SolidInfo {
  kind: SolidKind;
  name: string;
  family: "poliedro" | "corpo redondo";
  params: ParamDef[];
}

export const SOLIDS: SolidInfo[] = [
  { kind: "cubo", name: "Cubo", family: "poliedro", params: [
    { key: "a", tex: "a", label: "aresta", min: 0.5, max: 5, step: 0.1, value: 2.5 },
  ] },
  { kind: "paralelepipedo", name: "Paralelepípedo", family: "poliedro", params: [
    { key: "a", tex: "a", label: "comprimento", min: 0.5, max: 6, step: 0.1, value: 4 },
    { key: "b", tex: "b", label: "largura", min: 0.5, max: 6, step: 0.1, value: 2.5 },
    { key: "c", tex: "c", label: "altura", min: 0.5, max: 6, step: 0.1, value: 2 },
  ] },
  { kind: "prisma", name: "Prisma", family: "poliedro", params: [
    { key: "n", tex: "n", label: "lados da base", min: 3, max: 10, step: 1, value: 6, integer: true },
    { key: "l", tex: "\\ell", label: "aresta da base", min: 0.5, max: 4, step: 0.1, value: 1.5 },
    { key: "h", tex: "h", label: "altura", min: 0.5, max: 6, step: 0.1, value: 3 },
  ] },
  { kind: "piramide", name: "Pirâmide", family: "poliedro", params: [
    { key: "n", tex: "n", label: "lados da base", min: 3, max: 10, step: 1, value: 4, integer: true },
    { key: "l", tex: "\\ell", label: "aresta da base", min: 0.5, max: 5, step: 0.1, value: 3 },
    { key: "h", tex: "h", label: "altura", min: 0.5, max: 6, step: 0.1, value: 3 },
  ] },
  { kind: "cilindro", name: "Cilindro", family: "corpo redondo", params: [
    { key: "r", tex: "r", label: "raio da base", min: 0.3, max: 3, step: 0.1, value: 1.5 },
    { key: "h", tex: "h", label: "altura", min: 0.5, max: 6, step: 0.1, value: 3.5 },
  ] },
  { kind: "cone", name: "Cone", family: "corpo redondo", params: [
    { key: "r", tex: "r", label: "raio da base", min: 0.3, max: 3, step: 0.1, value: 1.8 },
    { key: "h", tex: "h", label: "altura", min: 0.5, max: 6, step: 0.1, value: 3.5 },
  ] },
  { kind: "esfera", name: "Esfera", family: "corpo redondo", params: [
    { key: "r", tex: "r", label: "raio", min: 0.3, max: 3, step: 0.1, value: 2 },
  ] },
];

export const solidInfo = (k: SolidKind) => SOLIDS.find((s) => s.kind === k)!;
export const defaultValues = (k: SolidKind) =>
  Object.fromEntries(solidInfo(k).params.map((p) => [p.key, p.value])) as Record<string, number>;

export type FaceRole = "base" | "topo" | "lateral";

/** Poliedro convexo: faces com vértices em ordem (sentido anti-horário visto de fora). */
export interface Polyhedron {
  type: "poly";
  vertices: THREE.Vector3[];
  faces: { idx: number[]; role: FaceRole }[];
  /** Polígono da base (em y = 0), usado pela planificação. */
  base: THREE.Vector3[];
  /** "prisma" ou "piramide": define como a planificação é montada. */
  shape: "prisma" | "piramide";
  height: number;
}

export interface RoundSolid {
  type: "round";
  shape: "cilindro" | "cone" | "esfera";
  r: number;
  h: number;
}

export type SolidModel = Polyhedron | RoundSolid;

function regularPolygon(n: number, side: number): THREE.Vector3[] {
  const R = side / (2 * Math.sin(Math.PI / n));
  // Uma aresta fica voltada para a frente (+z), como nos livros.
  return Array.from({ length: n }, (_, i) => {
    const t = Math.PI / 2 + Math.PI / n + (2 * Math.PI * i) / n;
    return new THREE.Vector3(R * Math.cos(t), 0, R * Math.sin(t));
  });
}

function rectangle(a: number, b: number): THREE.Vector3[] {
  return [
    new THREE.Vector3(a / 2, 0, b / 2), new THREE.Vector3(-a / 2, 0, b / 2),
    new THREE.Vector3(-a / 2, 0, -b / 2), new THREE.Vector3(a / 2, 0, -b / 2),
  ];
}

/** Garante que cada face esteja orientada para fora (sólidos convexos). */
function orientFaces(p: Polyhedron): Polyhedron {
  const center = new THREE.Vector3();
  p.vertices.forEach((v) => center.add(v));
  center.divideScalar(p.vertices.length);
  for (const f of p.faces) {
    const [a, b, c] = f.idx.map((i) => p.vertices[i]);
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
    const fc = new THREE.Vector3();
    f.idx.forEach((i) => fc.add(p.vertices[i]));
    fc.divideScalar(f.idx.length);
    if (n.dot(fc.sub(center)) < 0) f.idx.reverse();
  }
  return p;
}

function prism(base: THREE.Vector3[], h: number): Polyhedron {
  const n = base.length;
  const top = base.map((v) => v.clone().setY(h));
  const faces: Polyhedron["faces"] = [
    { idx: base.map((_, i) => i), role: "base" },
    { idx: top.map((_, i) => n + i), role: "topo" },
    ...base.map((_, i) => ({ idx: [i, (i + 1) % n, n + ((i + 1) % n), n + i], role: "lateral" as const })),
  ];
  return orientFaces({ type: "poly", vertices: [...base, ...top], faces, base, shape: "prisma", height: h });
}

function pyramid(base: THREE.Vector3[], h: number): Polyhedron {
  const n = base.length;
  const apex = new THREE.Vector3(0, h, 0);
  const faces: Polyhedron["faces"] = [
    { idx: base.map((_, i) => i), role: "base" },
    ...base.map((_, i) => ({ idx: [i, (i + 1) % n, n], role: "lateral" as const })),
  ];
  return orientFaces({ type: "poly", vertices: [...base, apex], faces, base, shape: "piramide", height: h });
}

export function buildModel(kind: SolidKind, v: Record<string, number>): SolidModel {
  switch (kind) {
    case "cubo": return prism(rectangle(v.a, v.a), v.a);
    case "paralelepipedo": return prism(rectangle(v.a, v.b), v.c);
    case "prisma": return prism(regularPolygon(Math.round(v.n), v.l), v.h);
    case "piramide": return pyramid(regularPolygon(Math.round(v.n), v.l), v.h);
    case "cilindro": return { type: "round", shape: "cilindro", r: v.r, h: v.h };
    case "cone": return { type: "round", shape: "cone", r: v.r, h: v.h };
    case "esfera": return { type: "round", shape: "esfera", r: v.r, h: 2 * v.r };
  }
}

/* ------------------------------------------------------------------ */
/* Medidas                                                            */
/* ------------------------------------------------------------------ */

export interface Measure {
  label: string;
  /** Fórmula em LaTeX. */
  tex: string;
  value: number;
  unit: "u" | "u²" | "u³" | "";
}

const POLY_NAMES: Record<number, string> = {
  3: "triangular", 4: "quadrangular", 5: "pentagonal", 6: "hexagonal",
  7: "heptagonal", 8: "octogonal", 9: "eneagonal", 10: "decagonal",
};

export function fullName(kind: SolidKind, v: Record<string, number>): string {
  const n = Math.round(v.n);
  if (kind === "prisma") return `Prisma ${POLY_NAMES[n]} regular`;
  if (kind === "piramide") return `Pirâmide ${POLY_NAMES[n]} regular`;
  if (kind === "cilindro") return "Cilindro circular reto";
  if (kind === "cone") return "Cone circular reto";
  return solidInfo(kind).name;
}

export function measures(kind: SolidKind, v: Record<string, number>): Measure[] {
  const { PI, sqrt, tan } = Math;
  switch (kind) {
    case "cubo": {
      const a = v.a;
      return [
        { label: "Área da face", tex: "A_f = a^2", value: a * a, unit: "u²" },
        { label: "Área total", tex: "A_t = 6a^2", value: 6 * a * a, unit: "u²" },
        { label: "Diagonal", tex: "d = a\\sqrt{3}", value: a * sqrt(3), unit: "u" },
        { label: "Volume", tex: "V = a^3", value: a ** 3, unit: "u³" },
      ];
    }
    case "paralelepipedo": {
      const { a, b, c } = v;
      return [
        { label: "Área total", tex: "A_t = 2(ab + ac + bc)", value: 2 * (a * b + a * c + b * c), unit: "u²" },
        { label: "Diagonal", tex: "d = \\sqrt{a^2 + b^2 + c^2}", value: sqrt(a * a + b * b + c * c), unit: "u" },
        { label: "Volume", tex: "V = a \\cdot b \\cdot c", value: a * b * c, unit: "u³" },
      ];
    }
    case "prisma": {
      const n = Math.round(v.n), l = v.l, h = v.h;
      const Ab = (n * l * l) / (4 * tan(PI / n));
      return [
        { label: "Área da base", tex: "A_b = \\dfrac{n\\,\\ell^2}{4\\tan(180^\\circ/n)}", value: Ab, unit: "u²" },
        { label: "Área lateral", tex: "A_\\ell = n \\cdot \\ell \\cdot h", value: n * l * h, unit: "u²" },
        { label: "Área total", tex: "A_t = A_\\ell + 2A_b", value: n * l * h + 2 * Ab, unit: "u²" },
        { label: "Volume", tex: "V = A_b \\cdot h", value: Ab * h, unit: "u³" },
      ];
    }
    case "piramide": {
      const n = Math.round(v.n), l = v.l, h = v.h;
      const Ab = (n * l * l) / (4 * tan(PI / n));
      const ap = l / (2 * tan(PI / n));
      const m = sqrt(h * h + ap * ap);
      return [
        { label: "Apótema da base", tex: "a_b = \\dfrac{\\ell}{2\\tan(180^\\circ/n)}", value: ap, unit: "u" },
        { label: "Apótema da pirâmide", tex: "m = \\sqrt{h^2 + a_b^2}", value: m, unit: "u" },
        { label: "Área da base", tex: "A_b = \\dfrac{n \\cdot \\ell \\cdot a_b}{2}", value: Ab, unit: "u²" },
        { label: "Área lateral", tex: "A_\\ell = \\dfrac{n \\cdot \\ell \\cdot m}{2}", value: (n * l * m) / 2, unit: "u²" },
        { label: "Área total", tex: "A_t = A_\\ell + A_b", value: (n * l * m) / 2 + Ab, unit: "u²" },
        { label: "Volume", tex: "V = \\dfrac{A_b \\cdot h}{3}", value: (Ab * h) / 3, unit: "u³" },
      ];
    }
    case "cilindro": {
      const { r, h } = v;
      return [
        { label: "Área da base", tex: "A_b = \\pi r^2", value: PI * r * r, unit: "u²" },
        { label: "Área lateral", tex: "A_\\ell = 2\\pi r h", value: 2 * PI * r * h, unit: "u²" },
        { label: "Área total", tex: "A_t = 2\\pi r (r + h)", value: 2 * PI * r * (r + h), unit: "u²" },
        { label: "Volume", tex: "V = \\pi r^2 h", value: PI * r * r * h, unit: "u³" },
      ];
    }
    case "cone": {
      const { r, h } = v;
      const g = sqrt(r * r + h * h);
      return [
        { label: "Geratriz", tex: "g = \\sqrt{r^2 + h^2}", value: g, unit: "u" },
        { label: "Área da base", tex: "A_b = \\pi r^2", value: PI * r * r, unit: "u²" },
        { label: "Área lateral", tex: "A_\\ell = \\pi r g", value: PI * r * g, unit: "u²" },
        { label: "Área total", tex: "A_t = \\pi r (r + g)", value: PI * r * (r + g), unit: "u²" },
        { label: "Volume", tex: "V = \\dfrac{\\pi r^2 h}{3}", value: (PI * r * r * h) / 3, unit: "u³" },
      ];
    }
    case "esfera": {
      const { r } = v;
      return [
        { label: "Área da superfície", tex: "A = 4\\pi r^2", value: 4 * PI * r * r, unit: "u²" },
        { label: "Volume", tex: "V = \\dfrac{4}{3}\\pi r^3", value: (4 / 3) * PI * r ** 3, unit: "u³" },
      ];
    }
  }
}

/** Vértices, arestas e faces (relação de Euler) para poliedros. */
export function eulerCounts(model: SolidModel) {
  if (model.type !== "poly") return null;
  const edges = new Set<string>();
  for (const f of model.faces) {
    f.idx.forEach((a, i) => {
      const b = f.idx[(i + 1) % f.idx.length];
      edges.add(a < b ? `${a}-${b}` : `${b}-${a}`);
    });
  }
  return { V: model.vertices.length, A: edges.size, F: model.faces.length };
}
