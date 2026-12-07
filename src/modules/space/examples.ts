import { theme } from "../../theme/tokens";
import type { SpaceObject } from "./model";

const P = theme.palette;
export const COLORS = {
  point: P[0],
  derived: P[4],
  lines: [P[5], P[2], P[4], P[1]],
  planes: [P[0], P[4], P[2], P[5]],
  distance: P[3],
  angle: P[6],
};

let n = 0;

/** Pequeno construtor para montar exemplos com rótulos e cores fixos. */
function scene() {
  const objs: SpaceObject[] = [];
  const base = (label: string, color: string) => ({ id: `sx${n++}`, label, color, visible: true });
  return {
    build: () => objs,
    pt(label: string, x: number, y: number, z: number) {
      const o = { ...base(label, COLORS.point), type: "point" as const, x, y, z };
      objs.push(o);
      return o.id;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    put(label: string, color: string, o: Record<string, any>) {
      const full = { ...base(label, color), ...o } as unknown as SpaceObject;
      objs.push(full);
      return full.id;
    },
  };
}

export interface SpaceExample {
  title: string;
  subtitle: string;
  build: () => SpaceObject[];
}

export const SPACE_EXAMPLES: SpaceExample[] = [
  {
    title: "Distância de ponto a plano",
    subtitle: "Plano x + y + z = 4, o ponto P e sua projeção",
    build() {
      const s = scene();
      const A = s.pt("A", 4, 0, 0), B = s.pt("B", 0, 4, 0), C = s.pt("C", 0, 0, 4);
      const al = s.put("α", COLORS.planes[0], { type: "plane", a: A, b: B, c: C });
      const Pp = s.pt("P", 3, 3, 3);
      s.put("P'", COLORS.derived, { type: "foot", point: Pp, target: al });
      s.put("d1", COLORS.distance, { type: "distance", a: Pp, b: al });
      return s.build();
    },
  },
  {
    title: "Retas reversas",
    subtitle: "Não se cruzam e não são paralelas: distância e ângulo",
    build() {
      const s = scene();
      const A = s.pt("A", 3, -2, 0), B = s.pt("B", 3, 3, 0);
      const C = s.pt("C", -2, 1, 3), D = s.pt("D", 4, 3, 3);
      const r = s.put("r", COLORS.lines[0], { type: "line", a: A, b: B });
      const t = s.put("s", COLORS.lines[1], { type: "line", a: C, b: D });
      s.put("d1", COLORS.distance, { type: "distance", a: r, b: t });
      s.put("θ1", COLORS.angle, { type: "angle", a: r, b: t });
      return s.build();
    },
  },
  {
    title: "Reta furando um plano",
    subtitle: "Ponto de interseção e ângulo entre reta e plano",
    build() {
      const s = scene();
      const A = s.pt("A", -3, -3, 0), B = s.pt("B", 3, -3, 0), C = s.pt("C", -3, 3, 0);
      const al = s.put("α", COLORS.planes[0], { type: "plane", a: A, b: B, c: C });
      const Pp = s.pt("P", 3, 3, 4), Q = s.pt("Q", 0, 1, 1);
      const r = s.put("r", COLORS.lines[0], { type: "line", a: Pp, b: Q });
      s.put("I", COLORS.derived, { type: "intersection", a: r, b: al });
      s.put("P'", COLORS.derived, { type: "foot", point: Pp, target: al });
      s.put("θ1", COLORS.angle, { type: "angle", a: r, b: al });
      return s.build();
    },
  },
  {
    title: "Planos secantes",
    subtitle: "Reta de interseção e ângulo diedro",
    build() {
      const s = scene();
      const A = s.pt("A", -3, -3, 0), B = s.pt("B", 3, -3, 0), C = s.pt("C", -3, 3, 0);
      const al = s.put("α", COLORS.planes[0], { type: "plane", a: A, b: B, c: C });
      const D = s.pt("D", 0, -3, 0), E = s.pt("E", 0, 3, 0), F = s.pt("F", 3, 0, 3);
      const be = s.put("β", COLORS.planes[1], { type: "plane", a: D, b: E, c: F });
      s.put("r", COLORS.lines[0], { type: "planeMeet", a: al, b: be });
      s.put("θ1", COLORS.angle, { type: "angle", a: al, b: be });
      return s.build();
    },
  },
  {
    title: "Cubo e sua diagonal",
    subtitle: "Diagonal do cubo de aresta 3 e o ângulo com a base",
    build() {
      const s = scene();
      const L = 3;
      const A = s.pt("A", 0, 0, 0), B = s.pt("B", L, 0, 0), C = s.pt("C", L, L, 0), D = s.pt("D", 0, L, 0);
      const E = s.pt("E", 0, 0, L), F = s.pt("F", L, 0, L), G = s.pt("G", L, L, L), H = s.pt("H", 0, L, L);
      const edge = (a: string, b: string) => s.put("", theme.text2, { type: "segment", a, b });
      for (const [a, b] of [[A, B], [B, C], [C, D], [D, A], [E, F], [F, G], [G, H], [H, E], [A, E], [B, F], [C, G], [D, H]]) edge(a, b);
      const base = s.put("α", COLORS.planes[0], { type: "plane", a: A, b: B, c: C });
      const diag = s.put("d", COLORS.lines[0], { type: "segment", a: A, b: G });
      s.put("θ1", COLORS.angle, { type: "angle", a: diag, b: base });
      return s.build();
    },
  },
];
