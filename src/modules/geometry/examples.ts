import { theme } from "../../theme/tokens";
import type { GeoObject } from "./model";

const P = theme.palette;
let n = 0;

/** Pequeno construtor para montar exemplos com rótulos e cores fixos. */
function scene() {
  const objs: GeoObject[] = [];
  const base = (label: string, color: string) => ({ id: `ex${n++}`, label, color, visible: true });
  const api = {
    objs,
    pt(label: string, x: number, y: number) { const o = { ...base(label, P[0]), type: "point" as const, x, y }; objs.push(o); return o.id; },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    put(label: string, color: string, o: Record<string, any>) {
      const full = { ...base(label, color), ...o } as unknown as GeoObject;
      objs.push(full);
      return full.id;
    },
  };
  return api;
}

export interface GeoExample {
  title: string;
  subtitle: string;
  build: () => GeoObject[];
}

export const GEO_EXAMPLES: GeoExample[] = [
  {
    title: "Triângulo retângulo",
    subtitle: "Teorema de Pitágoras: 3² + 4² = 5²",
    build: () => {
      const s = scene();
      const A = s.pt("A", 0, 0), B = s.pt("B", 4, 0), C = s.pt("C", 0, 3);
      s.put("pol1", P[1], { type: "polygon", points: [A, B, C] });
      s.put("α", P[3], { type: "angle", a: B, vertex: A, c: C });
      s.put("β", P[2], { type: "angle", a: C, vertex: B, c: A });
      return s.objs;
    },
  },
  {
    title: "Circuncentro",
    subtitle: "Mediatrizes se encontram no centro da circunferência circunscrita",
    build: () => {
      const s = scene();
      const A = s.pt("A", -1, -1), B = s.pt("B", 5, 0), C = s.pt("C", 1, 4);
      s.put("pol1", P[1], { type: "polygon", points: [A, B, C] });
      const r = s.put("r", P[4], { type: "bisector", a: A, b: B });
      const t = s.put("t", P[4], { type: "bisector", a: B, b: C });
      s.put("u", P[4], { type: "bisector", a: A, b: C });
      const O = s.put("O", P[3], { type: "intersection", a: r, b: t, index: 0 });
      s.put("c", P[2], { type: "circle", center: O, through: A });
      return s.objs;
    },
  },
  {
    title: "Hexágono regular",
    subtitle: "Ângulos internos de 120°",
    build: () => {
      const s = scene();
      const A = s.pt("A", 0, -1), B = s.pt("B", 3, -1);
      const vs = [A, B];
      "CDEF".split("").forEach((l, i) => vs.push(s.put(l, P[7], { type: "regvertex", a: A, b: B, n: 6, k: i + 3 })));
      s.put("pol1", P[5], { type: "polygon", points: vs });
      s.put("α", P[3], { type: "angle", a: vs[0], vertex: vs[1], c: vs[2] });
      return s.objs;
    },
  },
  {
    title: "Retas paralelas e perpendiculares",
    subtitle: "Coeficientes angulares m e −1/m",
    build: () => {
      const s = scene();
      const A = s.pt("A", -2, -1), B = s.pt("B", 2, 1), C = s.pt("C", 1, 4);
      const r = s.put("r", P[1], { type: "line", a: A, b: B });
      s.put("s", P[2], { type: "parallel", line: r, through: C });
      s.put("t", P[4], { type: "perpendicular", line: r, through: C });
      return s.objs;
    },
  },
  {
    title: "Reta e circunferência",
    subtitle: "Posições relativas: secante, tangente, exterior",
    build: () => {
      const s = scene();
      const O = s.pt("O", 1, 1), R = s.pt("R", 4, 1);
      const c = s.put("c", P[2], { type: "circle", center: O, through: R });
      const A = s.pt("A", -3, -2), B = s.pt("B", 6, 3);
      const r = s.put("r", P[1], { type: "line", a: A, b: B });
      s.put("P", P[3], { type: "intersection", a: r, b: c, index: 0 });
      s.put("Q", P[3], { type: "intersection", a: r, b: c, index: 1 });
      return s.objs;
    },
  },
];
