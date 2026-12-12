/**
 * Motor das animações didáticas (estilo "vídeo de matemática" com fundo escuro).
 * Uma cena tem objetos (eixos, gráficos, fórmulas, pontos, figuras) e um roteiro de "batidas":
 * cada batida toca uma ou mais animações ao mesmo tempo (desenhar, escrever, transformar...).
 * O estado em qualquer instante t é recalculado do zero (`stateAt`), então dá para
 * voltar, pular e exportar quadro a quadro com o mesmo resultado.
 */
import { parse, type EvalFunction } from "mathjs";
import { compileExpression, normalize } from "../../plot/expressions";
import { resolveColor } from "./tex";

/** Número fixo ou expressão com os parâmetros da cena (ex.: "a^2", "2*t"). */
export type Num = number | string;
export type Pt = [Num, Num];

interface Base {
  id: string;
  /** Nome (azul, amarelo...) ou #hex. */
  color?: string;
  /** Eixos onde as coordenadas são medidas. Sem isso, a medida é a unidade da tela (8 de altura). */
  on?: string;
}

export interface AxesObj extends Base {
  kind: "axes";
  x: [number, number, number];
  y: [number, number, number];
  center?: [number, number];
  size?: [number, number];
  numbers?: boolean;
  /** Malha de fundo (plano cartesiano quadriculado). */
  grid?: boolean;
  /** Rótulos dos eixos, em TeX. */
  labels?: [string, string];
}
export interface GraphObj extends Base { kind: "graph"; expr: string; from?: Num; to?: Num; width?: number; dashed?: boolean }
export interface TexObj extends Base { kind: "tex"; tex: string; at?: Pt; size?: number; align?: "center" | "left" | "right"; text?: boolean }
export interface DotObj extends Base { kind: "dot"; at: Pt; r?: number }
export interface LineObj extends Base { kind: "line"; from: Pt; to: Pt; dashed?: boolean; arrow?: boolean; width?: number }
export interface CircleObj extends Base { kind: "circle"; center: Pt; r: Num; fill?: number }
export interface PolygonObj extends Base { kind: "polygon"; points: Pt[]; fill?: number }
export interface AreaObj extends Base { kind: "area"; expr: string; from: Num; to: Num; fill?: number }
export interface RiemannObj extends Base { kind: "riemann"; expr: string; from: Num; to: Num; n: Num; color2?: string }

export type Obj = AxesObj | GraphObj | TexObj | DotObj | LineObj | CircleObj | PolygonObj | AreaObj | RiemannObj;
export type ObjKind = Obj["kind"];

export type AnimKind = "create" | "write" | "fadeIn" | "fadeOut" | "move" | "transform" | "indicate" | "param" | "color";
export type Rate = "smooth" | "linear" | "rush";

export interface Anim {
  do: AnimKind;
  target?: string;
  /** Duração em segundos (padrão depende do tipo). */
  dur?: number;
  /** Atraso dentro da batida. */
  delay?: number;
  rate?: Rate;
  /** move: destino (unidades da tela, ou dos eixos do objeto). */
  to?: [number, number];
  /** move: deslocamento; fadeIn/fadeOut: direção em que entra/sai. */
  by?: [number, number];
  /** transform: nova fórmula no mesmo lugar. */
  tex?: string;
  /** transform: vira outra fórmula da cena (que aparece no lugar dela). */
  into?: string;
  /** param: nome e valor final. */
  param?: string;
  value?: number;
  /** color: nova cor. */
  color?: string;
}

export interface Beat {
  play?: Anim[];
  /** Pausa (segundos) quando não há animação, ou depois delas. */
  wait?: number;
  /** Legenda que aparece embaixo a partir desta batida ("" apaga). Aceita $fórmulas$. */
  caption?: string;
}

export interface Scene {
  title: string;
  subtitle?: string;
  params?: Record<string, number>;
  objects: Obj[];
  beats: Beat[];
}

/* ------------------------------------------------------------------ */
/* Tempo                                                               */
/* ------------------------------------------------------------------ */

const DEFAULT_DUR: Record<AnimKind, number> = {
  create: 1.6, write: 1.6, fadeIn: 0.9, fadeOut: 0.8, move: 1.2, transform: 1.6, indicate: 1, param: 2.5, color: 0.8,
};

export const animDur = (a: Anim) => (a.delay ?? 0) + (a.dur ?? DEFAULT_DUR[a.do]);

export function beatDur(b: Beat): number {
  const play = (b.play ?? []).reduce((m, a) => Math.max(m, animDur(a)), 0);
  return play + (b.wait ?? (play ? 0 : 1));
}

export interface Timed { start: number; end: number }

export function timeline(scene: Scene): { beats: Timed[]; total: number } {
  let t = 0;
  const beats = scene.beats.map((b) => {
    const start = t;
    t += beatDur(b);
    return { start, end: t };
  });
  return { beats, total: t };
}

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
/** Suavização em S: começa e termina devagar (o movimento "natural" dos vídeos de matemática). */
export function ease(t: number, rate: Rate = "smooth"): number {
  const u = Math.min(1, Math.max(0, t));
  if (rate === "linear") return u;
  if (rate === "rush") return 1 - (1 - u) * (1 - u);
  const k = 10, e = sigmoid(-k / 2);
  return Math.min(1, Math.max(0, (sigmoid(k * (u - 0.5)) - e) / (1 - 2 * e)));
}

/* ------------------------------------------------------------------ */
/* Expressões                                                          */
/* ------------------------------------------------------------------ */

const numCache = new Map<string, EvalFunction | null>();

/** Avalia um número ou uma expressão com os parâmetros (a, t, n...). */
export function ev(v: Num | undefined, params: Record<string, number>, fallback = 0): number {
  if (typeof v === "number") return v;
  if (v === undefined || v === "") return fallback;
  let code = numCache.get(v);
  if (code === undefined) {
    try { code = parse(normalize(v)).compile(); } catch { code = null; }
    numCache.set(v, code);
  }
  if (!code) return fallback;
  try {
    const r = code.evaluate({ ...params });
    return typeof r === "number" && Number.isFinite(r) ? r : fallback;
  } catch {
    return fallback;
  }
}

type Fx = (x: number, p: Record<string, number>) => number;
const fnCache = new Map<string, Fx>();
export function fn(expr: string): Fx {
  let f = fnCache.get(expr);
  if (!f) {
    const c = compileExpression(expr);
    f = c.kind === "function" && c.evaluate ? c.evaluate : () => NaN;
    fnCache.set(expr, f);
  }
  return f;
}

/** Troca {{expr}} pelo valor atual (ex.: "a = {{a}}" → "a = 1{,}5"). */
export function interpolate(tex: string, params: Record<string, number>): string {
  return tex.replace(/\{\{([^}]+)\}\}/g, (_m, e: string) => {
    const [expr, digits] = e.split("|");
    return fmt(ev(expr.trim(), params, NaN), digits ? Number(digits) : 2);
  });
}

export function fmt(v: number, digits = 2): string {
  if (!Number.isFinite(v)) return "?";
  const r = Number(v.toFixed(digits));
  const s = (Object.is(r, -0) ? 0 : r).toString().replace(".", "{,}");
  return s.startsWith("-") ? "-" + s.slice(1) : s;
}

/* ------------------------------------------------------------------ */
/* Estado em um instante                                               */
/* ------------------------------------------------------------------ */

export interface Morph {
  fromTex: string;
  toTex: string;
  /** Deslocamento do destino em relação à origem (unidades da tela). */
  toDx: number;
  toDy: number;
  toSize: number;
  toColor?: string;
  toAlign: "center" | "left" | "right";
  toText?: boolean;
  p: number;
}

export interface ObjState {
  /** Quanto do objeto já foi desenhado/escrito (0 a 1). */
  shown: number;
  /** Como apareceu: "write" desenha o contorno dos símbolos antes de preencher. */
  how: "create" | "write" | "fade";
  opacity: number;
  dx: number;
  dy: number;
  color?: string;
  /** Destaque (0 a 1): aumenta e fica amarelo. */
  flash: number;
  /** Deslocamento deixado por um "sumir" com direção (desfeito quando o objeto volta). */
  outDx: number;
  outDy: number;
  tex?: string;
  morph?: Morph;
}

export interface SceneState {
  objs: Map<string, ObjState>;
  params: Record<string, number>;
  caption: { text: string; alpha: number } | null;
}

const fresh = (o: Obj): ObjState => ({ shown: 0, how: "create", opacity: 1, dx: 0, dy: 0, flash: 0, outDx: 0, outDy: 0, tex: o.kind === "tex" ? o.tex : undefined });

/** Ponto de referência do objeto (para "mover até"), em unidades da tela. */
export function anchorOf(scene: Scene, o: Obj, params: Record<string, number>): [number, number] {
  const p = o.kind === "tex" ? o.at ?? [0, 0] : o.kind === "dot" ? o.at : o.kind === "circle" ? o.center : o.kind === "line" ? o.from : null;
  if (!p) return [0, 0];
  return toUnits(scene, o.on, p, params);
}

export function axesById(scene: Scene, id: string | undefined): AxesObj | undefined {
  if (!id) return undefined;
  const a = scene.objects.find((o) => o.id === id);
  return a?.kind === "axes" ? a : undefined;
}

/** Converte coordenadas dos eixos para unidades da tela. */
export function axesToUnits(ax: AxesObj, x: number, y: number): [number, number] {
  const [cx, cy] = ax.center ?? [0, 0];
  const [w, h] = ax.size ?? [10, 6];
  return [
    cx - w / 2 + ((x - ax.x[0]) / (ax.x[1] - ax.x[0] || 1)) * w,
    cy - h / 2 + ((y - ax.y[0]) / (ax.y[1] - ax.y[0] || 1)) * h,
  ];
}

export function toUnits(scene: Scene, on: string | undefined, p: Pt, params: Record<string, number>): [number, number] {
  const x = ev(p[0], params), y = ev(p[1], params);
  const ax = axesById(scene, on);
  return ax ? axesToUnits(ax, x, y) : [x, y];
}

/** Tudo visível, na posição inicial: a vista do editor para montar a cena. */
export function layoutState(scene: Scene): SceneState {
  const objs = new Map<string, ObjState>();
  for (const o of scene.objects) objs.set(o.id, { ...fresh(o), shown: 1 });
  return { objs, params: { ...(scene.params ?? {}) }, caption: null };
}

export function stateAt(scene: Scene, t: number): SceneState {
  const objs = new Map<string, ObjState>();
  for (const o of scene.objects) objs.set(o.id, fresh(o));
  const params: Record<string, number> = { ...(scene.params ?? {}) };
  let caption: SceneState["caption"] = null;
  let start = 0;
  for (const b of scene.beats) {
    if (t < start) break;
    if (b.caption !== undefined) caption = b.caption.trim() ? { text: b.caption, alpha: ease((t - start) / 0.5) } : null;
    for (const a of b.play ?? []) {
      const local = t - start - (a.delay ?? 0);
      if (local < 0) continue;
      const d = a.dur ?? DEFAULT_DUR[a.do];
      apply(scene, objs, params, a, ease(d > 0 ? local / d : 1, a.rate));
    }
    start += beatDur(b);
  }
  return { objs, params, caption };
}

function apply(scene: Scene, objs: Map<string, ObjState>, params: Record<string, number>, a: Anim, e: number) {
  if (a.do === "param") {
    if (!a.param) return;
    const from = params[a.param] ?? 0;
    params[a.param] = from + ((a.value ?? from) - from) * e;
    return;
  }
  const st = a.target ? objs.get(a.target) : undefined;
  const obj = a.target ? scene.objects.find((o) => o.id === a.target) : undefined;
  if (!st || !obj) return;
  switch (a.do) {
    case "create":
    case "write":
      comeBack(st);
      st.shown = e;
      st.opacity = 1;
      st.how = a.do === "write" || obj.kind === "tex" ? "write" : "create";
      break;
    case "fadeIn": {
      comeBack(st);
      st.shown = 1;
      st.how = "fade";
      st.opacity = e;
      const [bx, by] = a.by ?? [0, 0];
      st.dx -= bx * (1 - e);
      st.dy -= by * (1 - e);
      break;
    }
    case "fadeOut": {
      st.opacity *= 1 - e;
      const [bx, by] = a.by ?? [0, 0];
      st.dx += bx * e;
      st.dy += by * e;
      st.outDx += bx * e;
      st.outDy += by * e;
      break;
    }
    case "move": {
      if (a.to) {
        const [ax, ay] = anchorOf(scene, obj, params);
        const ax2 = axesById(scene, obj.on);
        const [tx, ty] = ax2 ? axesToUnits(ax2, a.to[0], a.to[1]) : a.to;
        st.dx += (tx - ax - st.dx) * e;
        st.dy += (ty - ay - st.dy) * e;
      } else if (a.by) {
        st.dx += a.by[0] * e;
        st.dy += a.by[1] * e;
      }
      break;
    }
    case "indicate":
      st.flash = Math.max(st.flash, Math.sin(Math.PI * e));
      break;
    case "color": {
      const to = a.color ?? "amarelo";
      st.color = e >= 1 ? to : mixColor(st.color ?? obj.color ?? "branco", to, e);
      break;
    }
    case "transform": {
      if (obj.kind !== "tex") break;
      const fromTex = st.tex ?? obj.tex;
      if (a.into) {
        const other = scene.objects.find((o) => o.id === a.into);
        const ost = objs.get(a.into ?? "");
        if (!other || other.kind !== "tex" || !ost) break;
        const [fx, fy] = anchorOf(scene, obj, params);
        const [tx, ty] = anchorOf(scene, other, params);
        if (e >= 1) {
          st.morph = undefined;
          st.opacity = 0;
          ost.shown = 1;
          ost.opacity = 1;
          ost.how = "write";
        } else {
          st.morph = {
            fromTex, toTex: ost.tex ?? other.tex, toDx: tx + ost.dx - (fx + st.dx), toDy: ty + ost.dy - (fy + st.dy),
            toSize: other.size ?? 0.8, toColor: ost.color ?? other.color, toAlign: other.align ?? "center", toText: other.text, p: e,
          };
        }
      } else if (a.tex !== undefined) {
        if (e >= 1) { st.tex = a.tex; st.morph = undefined; }
        else st.morph = { fromTex, toTex: a.tex, toDx: 0, toDy: 0, toSize: obj.size ?? 0.8, toColor: st.color ?? obj.color, toAlign: obj.align ?? "center", toText: obj.text, p: e };
      }
      break;
    }
  }
}

/** Objeto voltando à cena: desfaz o deslocamento de um "sumir" anterior. */
function comeBack(st: ObjState) {
  st.dx -= st.outDx;
  st.dy -= st.outDy;
  st.outDx = 0;
  st.outDy = 0;
}

/* ------------------------------------------------------------------ */
/* Cores                                                               */
/* ------------------------------------------------------------------ */

export const INK = "#ece6e2";
export const BG = "#0c0d10";

export const colorOf = (c: string | undefined, fallback = INK) => resolveColor(c, fallback);

function rgb(c: string): [number, number, number] {
  const h = colorOf(c).replace("#", "");
  const full = h.length === 3 ? [...h].map((x) => x + x).join("") : h.padEnd(6, "0");
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0) as [number, number, number];
}

export function mixColor(a: string, b: string, t: number): string {
  const A = rgb(a), B = rgb(b);
  const m = A.map((v, i) => Math.round(v + (B[i] - v) * Math.min(1, Math.max(0, t))));
  return "#" + m.map((v) => v.toString(16).padStart(2, "0")).join("");
}

/* ------------------------------------------------------------------ */
/* Validação de arquivos                                               */
/* ------------------------------------------------------------------ */

const ANIMS: AnimKind[] = ["create", "write", "fadeIn", "fadeOut", "move", "transform", "indicate", "param", "color"];
const RATES: Rate[] = ["smooth", "linear", "rush"];

type R = Record<string, unknown>;
const isRec = (v: unknown): v is R => !!v && typeof v === "object" && !Array.isArray(v);
const fin = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isNum = (v: unknown): v is Num => fin(v) || typeof v === "string";
const isPt = (v: unknown): v is Pt => Array.isArray(v) && v.length === 2 && v.every(isNum);
const isPair = (v: unknown): v is [number, number] => Array.isArray(v) && v.length === 2 && v.every(fin);
const isRange = (v: unknown): v is [number, number, number] => Array.isArray(v) && v.length === 3 && v.every(fin) && v[1] > v[0];
const optStr = (v: unknown) => (typeof v === "string" ? v : undefined);
const optFin = (v: unknown) => (fin(v) ? v : undefined);

/** Campos obrigatórios de cada tipo de objeto (o que faltar invalida só aquele objeto). */
function validObj(o: R): boolean {
  if (typeof o.id !== "string") return false;
  if (o.color !== undefined && typeof o.color !== "string") return false;
  if (o.on !== undefined && typeof o.on !== "string") return false;
  switch (o.kind) {
    case "axes": return isRange(o.x) && isRange(o.y) && (o.center === undefined || isPair(o.center)) && (o.size === undefined || isPair(o.size));
    case "graph": return typeof o.expr === "string" && (o.from === undefined || isNum(o.from)) && (o.to === undefined || isNum(o.to));
    case "tex": return typeof o.tex === "string" && (o.at === undefined || isPt(o.at)) && (o.size === undefined || fin(o.size));
    case "dot": return isPt(o.at);
    case "line": return isPt(o.from) && isPt(o.to);
    case "circle": return isPt(o.center) && isNum(o.r);
    case "polygon": return Array.isArray(o.points) && o.points.every(isPt);
    case "area": return typeof o.expr === "string" && isNum(o.from) && isNum(o.to);
    case "riemann": return typeof o.expr === "string" && isNum(o.from) && isNum(o.to) && isNum(o.n);
    default: return false;
  }
}

function cleanAnim(a: R): Anim | null {
  if (!ANIMS.includes(a.do as AnimKind)) return null;
  return {
    do: a.do as AnimKind,
    target: optStr(a.target), dur: optFin(a.dur), delay: optFin(a.delay),
    rate: RATES.includes(a.rate as Rate) ? (a.rate as Rate) : undefined,
    to: isPair(a.to) ? a.to : undefined, by: isPair(a.by) ? a.by : undefined,
    tex: optStr(a.tex), into: optStr(a.into), param: optStr(a.param), value: optFin(a.value), color: optStr(a.color),
  };
}

/** Confere a estrutura de uma cena salva. Lança Error com mensagem amigável. */
export function loadScene(data: unknown): Scene {
  const bad = () => new Error("O arquivo não tem uma animação válida.");
  if (!isRec(data)) throw bad();
  const scene = isRec(data.scene) ? data.scene : data;
  if (!Array.isArray(scene.objects) || !Array.isArray(scene.beats)) throw bad();
  const objects = scene.objects.filter((o): o is Obj => isRec(o) && validObj(o));
  const beats: Beat[] = scene.beats.filter(isRec).map((b) => ({
    play: Array.isArray(b.play) ? b.play.filter(isRec).map(cleanAnim).filter((a): a is Anim => !!a) : undefined,
    wait: optFin(b.wait),
    caption: optStr(b.caption),
  }));
  const params: Record<string, number> = {};
  if (isRec(scene.params)) for (const [k, v] of Object.entries(scene.params)) if (fin(v)) params[k] = v;
  return {
    title: optStr(scene.title) ?? "Animação",
    subtitle: optStr(scene.subtitle),
    params,
    objects,
    beats,
  };
}
