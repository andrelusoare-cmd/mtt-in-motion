/**
 * Estado da aba Números complexos (o mesmo que vai para o arquivo .mtt e
 * para as cenas do modo aula), valores iniciais e exemplos prontos.
 */
import { bool, isObj, num, oneOf } from "../../shell/documents";
import { polar, type C } from "./math";

export type Mode = "plano" | "operacoes" | "potencias" | "raizes" | "transformacoes";
export const MODES: Mode[] = ["plano", "operacoes", "potencias", "raizes", "transformacoes"];

export type Op = "soma" | "subtracao" | "produto" | "divisao";
export const OPS: Op[] = ["soma", "subtracao", "produto", "divisao"];
export type Fz = "mult" | "soma" | "conj" | "quadrado" | "inverso";
export const FZS: Fz[] = ["mult", "soma", "conj", "quadrado", "inverso"];
export type Figure = "casinha" | "grade" | "circulo";
export const FIGURES: Figure[] = ["casinha", "grade", "circulo"];

export interface View { cx: number; cy: number; scale: number }

/** Animações (não vão para o arquivo, mas uma cena de aula pode pedir uma). */
export type Anim = "girar" | "aplicar" | "elevar";
export const ANIMS: Anim[] = ["girar", "aplicar", "elevar"];

export interface ComplexState {
  mode: Mode;
  views: Record<Mode, View>;
  plano: { z: C; parts: boolean; angle: boolean; conj: boolean; opp: boolean; circle: boolean };
  ops: { z: C; w: C; op: Op; t: number };
  pot: { z: C; n: number; spiral: boolean; unit: boolean };
  rai: { w: C; n: number; polygon: boolean };
  tra: { f: Fz; c: C; figure: Figure; t: number };
}

export const DEFAULT_VIEWS: Record<Mode, View> = {
  plano: { cx: 2, cy: 2, scale: 95 },
  operacoes: { cx: 2, cy: 1.5, scale: 90 },
  potencias: { cx: 0, cy: 0, scale: 110 },
  raizes: { cx: 0, cy: 0, scale: 110 },
  transformacoes: { cx: 0.3, cy: 1, scale: 110 },
};

export const DEFAULT_STATE: ComplexState = {
  mode: "plano",
  views: DEFAULT_VIEWS,
  plano: { z: [3, 4], parts: true, angle: true, conj: false, opp: false, circle: false },
  ops: { z: [3, 1], w: [1, 2], op: "soma", t: 1 },
  pot: { z: [1.1, 0.4], n: 8, spiral: true, unit: true },
  rai: { w: [1, 0], n: 6, polygon: true },
  tra: { f: "mult", c: [1, 1], figure: "casinha", t: 1 },
};

export interface Example { title: string; subtitle: string; patch: Partial<ComplexState>; view?: View; play?: Anim }

const plano = (z: C, extra: Partial<ComplexState["plano"]> = {}) => ({ plano: { ...DEFAULT_STATE.plano, z, ...extra } });
const ops = (z: C, w: C, op: Op) => ({ ops: { z, w, op, t: 1 } });
const pot = (z: C, n: number, extra: Partial<ComplexState["pot"]> = {}) => ({ pot: { ...DEFAULT_STATE.pot, z, n, ...extra } });
const rai = (w: C, n: number) => ({ rai: { w, n, polygon: true } });
const tra = (f: Fz, c: C, figure: Figure = "casinha") => ({ tra: { f, c, figure, t: 1 } });
const S3 = Math.sqrt(3);
const P = (r: number, graus: number) => polar(r, (graus * Math.PI) / 180).map((x) => Number(x.toFixed(12))) as C;

export const EXAMPLES: Record<Mode, Example[]> = {
  plano: [
    { title: "z = 3 + 4i", subtitle: "Módulo 5: o triângulo 3, 4, 5", patch: plano([3, 4]), view: { cx: 2, cy: 2, scale: 95 } },
    { title: "z = 1 + i√3", subtitle: "Argumento de 60°", patch: plano([1, S3]), view: { cx: 0.5, cy: 0.8, scale: 130 } },
    { title: "Imaginário puro", subtitle: "z = 2i fica no eixo imaginário", patch: plano([0, 2]), view: { cx: 0.5, cy: 1, scale: 100 } },
    { title: "Real puro", subtitle: "Os reais são o eixo horizontal", patch: plano([-3, 0]), view: { cx: -1, cy: 0.5, scale: 80 } },
    { title: "3º quadrante", subtitle: "z = −2 − 2i: argumento de 225°", patch: plano([-2, -2]), view: { cx: -0.8, cy: -0.8, scale: 90 } },
    { title: "Conjugado e oposto", subtitle: "Reflexão no eixo real e na origem", patch: plano([2, 1.5], { conj: true, opp: true, angle: false }), view: { cx: 0, cy: 0, scale: 80 } },
    { title: "Mesmo módulo", subtitle: "Gire z sobre a circunferência", patch: plano([2, 0], { circle: true }), view: { cx: 0, cy: 0, scale: 90 }, play: "girar" },
  ],
  operacoes: [
    { title: "Soma", subtitle: "A regra do paralelogramo", patch: ops([3, 1], [1, 2], "soma"), view: { cx: 2, cy: 1.5, scale: 70 }, play: "aplicar" },
    { title: "Subtração", subtitle: "z − w liga a ponta de w à de z", patch: ops([3, 2], [1, -1], "subtracao"), view: { cx: 1.5, cy: 1, scale: 70 }, play: "aplicar" },
    { title: "Multiplicar por i", subtitle: "Gira 90° no sentido anti-horário", patch: ops([3, 1], [0, 1], "produto"), view: { cx: 0.5, cy: 1.5, scale: 80 }, play: "aplicar" },
    { title: "Produto", subtitle: "Módulos multiplicam, ângulos somam", patch: ops([2, 1], [1, 1], "produto"), view: { cx: 1, cy: 1.8, scale: 80 }, play: "aplicar" },
    { title: "(1 + i)² = 2i", subtitle: "Ao quadrado, o ângulo dobra", patch: ops([1, 1], [1, 1], "produto"), view: { cx: 0.5, cy: 1, scale: 120 }, play: "aplicar" },
    { title: "Divisão", subtitle: "Multiplicando pelo conjugado", patch: ops([1, 7], [3, 1], "divisao"), view: { cx: 1.5, cy: 3, scale: 55 }, play: "aplicar" },
  ],
  potencias: [
    { title: "Potências de i", subtitle: "i, −1, −i, 1: o ciclo de 4", patch: pot([0, 1], 8), view: { cx: 0, cy: 0, scale: 150 }, play: "elevar" },
    { title: "Espiral que cresce", subtitle: "|z| > 1: as potências se afastam", patch: pot(P(1.12, 30), 16), view: { cx: 0, cy: 0, scale: 60 }, play: "elevar" },
    { title: "Espiral que encolhe", subtitle: "|z| < 1: as potências vão para 0", patch: pot(P(0.88, 40), 16), view: { cx: 0, cy: 0, scale: 160 }, play: "elevar" },
    { title: "(1 + i)⁸ = 16", subtitle: "Fórmula de De Moivre", patch: pot([1, 1], 8), view: { cx: 2, cy: 2, scale: 22 }, play: "elevar" },
    { title: "z⁶ = 1", subtitle: "Com |z| = 1 e 60°, volta ao início", patch: pot(P(1, 60), 6), view: { cx: 0, cy: 0, scale: 150 }, play: "elevar" },
  ],
  raizes: [
    { title: "Raízes cúbicas de 1", subtitle: "Triângulo equilátero", patch: rai([1, 0], 3), view: { cx: 0, cy: 0, scale: 150 } },
    { title: "Raízes sextas de 1", subtitle: "Hexágono regular", patch: rai([1, 0], 6), view: { cx: 0, cy: 0, scale: 150 } },
    { title: "Raízes quadradas de −4", subtitle: "2i e −2i", patch: rai([-4, 0], 2), view: { cx: -1, cy: 0, scale: 70 } },
    { title: "Raízes quartas de 16", subtitle: "2, 2i, −2 e −2i", patch: rai([16, 0], 4), view: { cx: 0, cy: 0, scale: 55 } },
    { title: "Raízes cúbicas de 8i", subtitle: "Módulo 2, a primeira em 30°", patch: rai([0, 8], 3), view: { cx: 0, cy: 0.5, scale: 60 } },
  ],
  transformacoes: [
    { title: "Multiplicar por i", subtitle: "Rotação de 90°", patch: tra("mult", [0, 1]), view: { cx: 0, cy: 0.6, scale: 90 }, play: "aplicar" },
    { title: "Multiplicar por 1 + i", subtitle: "Gira 45° e amplia √2", patch: tra("mult", [1, 1]), view: { cx: 0, cy: 0.8, scale: 80 }, play: "aplicar" },
    { title: "Multiplicar por 2", subtitle: "Homotetia de razão 2", patch: tra("mult", [2, 0]), view: { cx: 0.6, cy: 1, scale: 70 }, play: "aplicar" },
    { title: "Somar c", subtitle: "Translação", patch: tra("soma", [2, 1]), view: { cx: 1.4, cy: 1, scale: 70 }, play: "aplicar" },
    { title: "Conjugado", subtitle: "Reflexão no eixo real", patch: tra("conj", [1, 0]), view: { cx: 0.5, cy: 0, scale: 90 }, play: "aplicar" },
    { title: "z²", subtitle: "Dobra os ângulos, eleva os módulos", patch: tra("quadrado", [1, 0], "grade"), view: { cx: 0, cy: 0, scale: 70 }, play: "aplicar" },
    { title: "1/z", subtitle: "Inversão no círculo unitário", patch: tra("inverso", [1, 0], "grade"), view: { cx: 0, cy: 0, scale: 90 }, play: "aplicar" },
  ],
};

const cx = (v: unknown, base: C): C => (Array.isArray(v) && v.length === 2 ? [num(v[0], base[0]), num(v[1], base[1])] : base);

/** Lê um estado salvo ou uma cena (campos ausentes ficam com o padrão). */
export function loadState(data: unknown, base: ComplexState = DEFAULT_STATE): ComplexState {
  if (!isObj(data)) throw new Error("O arquivo de números complexos está incompleto.");
  const o = (k: string) => (isObj(data[k]) ? (data[k] as Record<string, unknown>) : {});
  const p = o("plano"), op = o("ops"), pt = o("pot"), r = o("rai"), t = o("tra"), vs = o("views");
  const mode = oneOf(data.mode, MODES, base.mode);
  const views = { ...base.views };
  for (const k of MODES) {
    const v = isObj(vs[k]) ? (vs[k] as Record<string, unknown>) : null;
    if (v) views[k] = { cx: num(v.cx, views[k].cx), cy: num(v.cy, views[k].cy), scale: Math.max(1, num(v.scale, views[k].scale)) };
  }
  // Atalho das cenas: "view" vale para o modo da cena
  if (isObj(data.view)) {
    const v = data.view;
    views[mode] = { cx: num(v.cx, views[mode].cx), cy: num(v.cy, views[mode].cy), scale: Math.max(1, num(v.scale, views[mode].scale)) };
  }
  const B = base;
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  return {
    mode,
    views,
    plano: {
      z: cx(p.z, B.plano.z), parts: bool(p.parts, B.plano.parts), angle: bool(p.angle, B.plano.angle),
      conj: bool(p.conj, B.plano.conj), opp: bool(p.opp, B.plano.opp), circle: bool(p.circle, B.plano.circle),
    },
    ops: { z: cx(op.z, B.ops.z), w: cx(op.w, B.ops.w), op: oneOf(op.op, OPS, B.ops.op), t: clamp(num(op.t, B.ops.t), 0, 1) },
    pot: { z: cx(pt.z, B.pot.z), n: Math.round(clamp(num(pt.n, B.pot.n), 1, 24)), spiral: bool(pt.spiral, B.pot.spiral), unit: bool(pt.unit, B.pot.unit) },
    rai: { w: cx(r.w, B.rai.w), n: Math.round(clamp(num(r.n, B.rai.n), 2, 12)), polygon: bool(r.polygon, B.rai.polygon) },
    tra: { f: oneOf(t.f, FZS, B.tra.f), c: cx(t.c, B.tra.c), figure: oneOf(t.figure, FIGURES, B.tra.figure), t: clamp(num(t.t, B.tra.t), 0, 1) },
  };
}
