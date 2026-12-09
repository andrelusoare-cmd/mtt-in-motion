/**
 * Estado da aba Álgebra e cálculo (o mesmo que vai para o arquivo .mtt e
 * para as cenas do modo aula), valores iniciais e exemplos prontos.
 */
import { bool, isObj, num, oneOf, str } from "../../shell/documents";
import type { Mat, Riemann } from "./math";

export type Mode = "derivada" | "integral" | "limite" | "matriz" | "sistema";
export const MODES: Mode[] = ["derivada", "integral", "limite", "matriz", "sistema"];

export interface View { cx: number; cy: number; scale: number }

export type Shape = "quadrado" | "casinha" | "circulo";

/** Animações (não vão para o arquivo, mas uma cena de aula pode pedir uma). */
export type Anim = "percorrer" | "h0" | "refinar" | "aproximar" | "aplicar";

export interface CalcState {
  mode: Mode;
  views: Record<Mode, View>;
  der: { expr: string; a: number; tangent: boolean; secant: boolean; h: number; deriv: boolean; trace: boolean; critical: boolean; triangle: boolean };
  int: { expr: string; a: number; b: number; method: Riemann; n: number; areaFn: boolean };
  lim: { expr: string; a: number; h: number; guides: boolean };
  mat: { m: Mat; t: number; shape: Shape; grid: boolean; eigen: boolean; vector: boolean; v: [number, number] };
  sys: { eqs: [string, string]; steps: boolean };
}

export const DEFAULT_VIEWS: Record<Mode, View> = {
  derivada: { cx: 0, cy: 0, scale: 60 },
  integral: { cx: 2, cy: 2, scale: 60 },
  limite: { cx: 1, cy: 1.5, scale: 80 },
  matriz: { cx: 1.2, cy: 0.9, scale: 100 },
  sistema: { cx: 1.5, cy: 1.5, scale: 50 },
};

export const DEFAULT_STATE: CalcState = {
  mode: "derivada",
  views: DEFAULT_VIEWS,
  der: { expr: "f(x) = x³/3 - x", a: -1.6, tangent: true, secant: false, h: 1, deriv: false, trace: false, critical: false, triangle: true },
  int: { expr: "f(x) = 0,5x² - x + 1", a: 0, b: 4, method: "meio", n: 6, areaFn: false },
  lim: { expr: "f(x) = (x² - 1)/(x - 1)", a: 1, h: 0.5, guides: true },
  mat: { m: [1, 1, 0, 1], t: 1, shape: "casinha", grid: true, eigen: false, vector: false, v: [1, 2] },
  sys: { eqs: ["x + y = 5", "2x - y = 1"], steps: true },
};

export interface Example { title: string; subtitle: string; patch: Partial<CalcState>; view?: View; play?: Anim }

const der = (expr: string, extra: Partial<CalcState["der"]> = {}) => ({ der: { ...DEFAULT_STATE.der, expr, ...extra } });
const int = (expr: string, a: number, b: number, extra: Partial<CalcState["int"]> = {}) => ({ int: { ...DEFAULT_STATE.int, expr, a, b, ...extra } });
const lim = (expr: string, a: number, extra: Partial<CalcState["lim"]> = {}) => ({ lim: { ...DEFAULT_STATE.lim, expr, a, ...extra } });
const mat = (m: Mat, extra: Partial<CalcState["mat"]> = {}) => ({ mat: { ...DEFAULT_STATE.mat, m, ...extra } });
const sys = (e1: string, e2: string) => ({ sys: { eqs: [e1, e2] as [string, string], steps: true } });

const R = Math.SQRT1_2;

export const EXAMPLES: Record<Mode, Example[]> = {
  derivada: [
    { title: "Cúbica", subtitle: "Máximo, mínimo e inflexão", patch: der("f(x) = x³/3 - x", { critical: true, deriv: true }), view: { cx: 0, cy: 0, scale: 60 } },
    { title: "Parábola", subtitle: "A derivada de x² é 2x", patch: der("f(x) = x²", { a: 1, deriv: true, trace: true }), view: { cx: 0, cy: 1.5, scale: 60 } },
    { title: "Da secante à tangente", subtitle: "Faça h tender a zero", patch: der("f(x) = x²", { a: 1, secant: true, h: 2, triangle: false }), view: { cx: 1.5, cy: 3, scale: 55 }, play: "h0" },
    { title: "Seno", subtitle: "A derivada do seno é o cosseno", patch: der("f(x) = sen(x)", { a: 0, deriv: true, trace: true }), view: { cx: 3, cy: 0, scale: 55 }, play: "percorrer" },
    { title: "Exponencial", subtitle: "eˣ é a própria derivada", patch: der("f(x) = e^x", { a: 0, deriv: true }), view: { cx: 0, cy: 2, scale: 60 } },
    { title: "Módulo", subtitle: "Bico: sem derivada em x = 0", patch: der("f(x) = abs(x)", { a: 0.0001, deriv: true }), view: { cx: 0, cy: 1, scale: 60 } },
  ],
  integral: [
    { title: "Somas de Riemann", subtitle: "Retângulos que se aproximam da área", patch: int("f(x) = 0,5x² - x + 1", 0, 4, { method: "meio", n: 4 }), view: { cx: 2, cy: 2, scale: 60 }, play: "refinar" },
    { title: "Área com sinal", subtitle: "Abaixo do eixo conta negativo", patch: int("f(x) = sen(x)", 0, 6.2832, { method: "nenhuma" }), view: { cx: 3.1, cy: 0, scale: 60 } },
    { title: "Velocidade e distância", subtitle: "v(t) = 2t: a área é o deslocamento", patch: int("f(x) = 2x", 0, 3, { method: "nenhuma" }), view: { cx: 2, cy: 3, scale: 55 } },
    { title: "Função área", subtitle: "A(x) cresce onde f é positiva", patch: int("f(x) = x² - 2", -2, 2, { method: "nenhuma", areaFn: true }), view: { cx: 0, cy: 0, scale: 60 } },
    { title: "Trapézios", subtitle: "Comparando com os retângulos", patch: int("f(x) = 1/x", 1, 4, { method: "trapezio", n: 3 }), view: { cx: 2.5, cy: 0.8, scale: 100 } },
  ],
  limite: [
    { title: "Buraco no gráfico", subtitle: "(x² − 1)/(x − 1) perto de 1", patch: lim("f(x) = (x² - 1)/(x - 1)", 1), view: { cx: 1, cy: 1.5, scale: 80 }, play: "aproximar" },
    { title: "sen(x)/x", subtitle: "O limite fundamental", patch: lim("f(x) = sen(x)/x", 0), view: { cx: 0, cy: 0.5, scale: 80 }, play: "aproximar" },
    { title: "Limites laterais diferentes", subtitle: "|x|/x salta em 0", patch: lim("f(x) = abs(x)/x", 0), view: { cx: 0, cy: 0, scale: 80 } },
    { title: "Assíntota vertical", subtitle: "1/x² cresce sem parar", patch: lim("f(x) = 1/x²", 0), view: { cx: 0, cy: 2, scale: 60 } },
    { title: "1/x", subtitle: "+∞ de um lado, −∞ do outro", patch: lim("f(x) = 1/x", 0), view: { cx: 0, cy: 0, scale: 60 } },
    { title: "O número e", subtitle: "(1 + x)^(1/x) com x → 0", patch: lim("f(x) = (1 + x)^(1/x)", 0), view: { cx: 0, cy: 2, scale: 80 } },
  ],
  matriz: [
    { title: "Cisalhamento", subtitle: "Desliza sem mudar a área", patch: mat([1, 1, 0, 1]), play: "aplicar" },
    { title: "Rotação de 45°", subtitle: "Gira sem deformar", patch: mat([R, -R, R, R]), play: "aplicar" },
    { title: "Rotação de 90°", subtitle: "î vai para ĵ", patch: mat([0, -1, 1, 0]), play: "aplicar" },
    { title: "Ampliação", subtitle: "Homotetia de razão 2: área × 4", patch: mat([2, 0, 0, 2], { shape: "quadrado" }), play: "aplicar" },
    { title: "Reflexão no eixo y", subtitle: "Determinante negativo", patch: mat([-1, 0, 0, 1]), play: "aplicar" },
    { title: "Esticar um eixo", subtitle: "Autovetores nos eixos", patch: mat([2, 0, 0, 0.5], { shape: "circulo", eigen: true }), play: "aplicar" },
    { title: "Determinante zero", subtitle: "O plano vira uma reta", patch: mat([1, 2, 0.5, 1]), play: "aplicar" },
    { title: "Autovetores", subtitle: "Retas que não giram", patch: mat([2, 1, 1, 2], { shape: "quadrado", eigen: true, vector: true, v: [1, -0.5] }), play: "aplicar" },
  ],
  sistema: [
    { title: "Uma solução", subtitle: "Retas concorrentes (SPD)", patch: sys("x + y = 5", "2x - y = 1"), view: { cx: 1.5, cy: 1.5, scale: 50 } },
    { title: "Nenhuma solução", subtitle: "Retas paralelas (SI)", patch: sys("x + 2y = 4", "2x + 4y = 2"), view: { cx: 1.5, cy: 1, scale: 50 } },
    { title: "Infinitas soluções", subtitle: "Retas coincidentes (SPI)", patch: sys("x - y = 1", "3x - 3y = 3"), view: { cx: 1.5, cy: 0.5, scale: 50 } },
    { title: "Problema: bicicletas e carros", subtitle: "20 veículos e 56 rodas", patch: sys("x + y = 20", "2x + 4y = 56"), view: { cx: 12, cy: 9, scale: 22 } },
    { title: "Problema: ingressos", subtitle: "Inteira R$ 20, meia R$ 10", patch: sys("x + y = 50", "20x + 10y = 700"), view: { cx: 22, cy: 22, scale: 11 } },
  ],
};

/** Lê um estado salvo ou uma cena (campos ausentes ficam com o padrão). */
export function loadState(data: unknown, base: CalcState = DEFAULT_STATE): CalcState {
  if (!isObj(data)) throw new Error("O arquivo de álgebra e cálculo está incompleto.");
  const o = (k: string) => (isObj(data[k]) ? (data[k] as Record<string, unknown>) : {});
  const d = o("der"), i = o("int"), l = o("lim"), m = o("mat"), s = o("sys"), vs = o("views");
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
  const mm = Array.isArray(m.m) && m.m.length === 4 ? (m.m.map((x, k) => num(x, B.mat.m[k])) as Mat) : B.mat.m;
  const vv = Array.isArray(m.v) && m.v.length === 2 ? ([num(m.v[0], 1), num(m.v[1], 2)] as [number, number]) : B.mat.v;
  const eqs = Array.isArray(s.eqs) && s.eqs.length === 2 ? ([str(s.eqs[0], ""), str(s.eqs[1], "")] as [string, string]) : B.sys.eqs;
  return {
    mode,
    views,
    der: {
      expr: str(d.expr, B.der.expr), a: num(d.a, B.der.a), tangent: bool(d.tangent, B.der.tangent), secant: bool(d.secant, B.der.secant),
      h: num(d.h, B.der.h), deriv: bool(d.deriv, B.der.deriv), trace: bool(d.trace, B.der.trace), critical: bool(d.critical, B.der.critical),
      triangle: bool(d.triangle, B.der.triangle),
    },
    int: {
      expr: str(i.expr, B.int.expr), a: num(i.a, B.int.a), b: num(i.b, B.int.b),
      method: oneOf(i.method, ["nenhuma", "esquerda", "direita", "meio", "trapezio"] as const, B.int.method),
      n: Math.round(Math.max(1, Math.min(500, num(i.n, B.int.n)))), areaFn: bool(i.areaFn, B.int.areaFn),
    },
    lim: { expr: str(l.expr, B.lim.expr), a: num(l.a, B.lim.a), h: Math.max(1e-6, Math.min(4, num(l.h, B.lim.h))), guides: bool(l.guides, B.lim.guides) },
    mat: {
      m: mm, t: Math.max(0, Math.min(1, num(m.t, B.mat.t))), shape: oneOf(m.shape, ["quadrado", "casinha", "circulo"] as const, B.mat.shape),
      grid: bool(m.grid, B.mat.grid), eigen: bool(m.eigen, B.mat.eigen), vector: bool(m.vector, B.mat.vector), v: vv,
    },
    sys: { eqs, steps: bool(s.steps, B.sys.steps) },
  };
}

export const ANIMS: Anim[] = ["percorrer", "h0", "refinar", "aproximar", "aplicar"];
