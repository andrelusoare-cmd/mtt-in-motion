/**
 * Desenho da aba Álgebra e cálculo sobre o plano cartesiano.
 * Só usa a parte do Canvas 2D que o exportador de SVG entende (sem
 * gradientes nem recortes), então o mesmo desenho vira PNG, SVG e vídeo.
 */
import { drawFunction, drawPlane } from "../../plot/renderer";
import { toMathX, toScreenX, toScreenY, type Viewport } from "../../plot/viewport";
import { theme } from "../../theme/tokens";
import { alpha, pill, text } from "../stats/kit";
import {
  apply, br, criticalPoints, eigen, lateral, lerpMat, riemann, sideText, solveSystem, type Eq, type Fn,
} from "./math";
import type { CalcState } from "./state";

export interface Handle { id: string; x: number; y: number; r: number; cursor: string }

export interface DrawInput {
  st: CalcState;
  fn: Fn;
  eqs: (Eq | undefined)[];
  /** Alça sob o mouse (fica maior). */
  hover: string | null;
  ink: (c: string) => string;
}

const P = () => theme.palette;

export function drawCalc(ctx: CanvasRenderingContext2D, v: Viewport, input: DrawInput): Handle[] {
  const { st } = input;
  drawPlane(ctx, v, { showGrid: true, showAxes: true });
  switch (st.mode) {
    case "derivada": return drawDerivative(ctx, v, input);
    case "integral": return drawIntegral(ctx, v, input);
    case "limite": return drawLimit(ctx, v, input);
    case "matriz": return drawMatrix(ctx, v, input);
    case "sistema": return drawSystem(ctx, v, input);
  }
}

/* ---------- Peças comuns ---------- */

const X = (v: Viewport, x: number) => toScreenX(v, x);
const Y = (v: Viewport, y: number) => toScreenY(v, y);

function curve(ctx: CanvasRenderingContext2D, v: Viewport, f: (x: number) => number, color: string, dashed = false, selected = false) {
  drawFunction(ctx, v, { id: "", fn: f, color, dashed, selected });
}

export function line(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, width = 2, dash?: number[]) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.restore();
}

/** Reta y = y0 + m(x − x0) cruzando a tela toda. */
function fullLine(ctx: CanvasRenderingContext2D, v: Viewport, x0: number, y0: number, m: number, color: string, width = 2, dash?: number[]) {
  const xa = toMathX(v, -10), xb = toMathX(v, v.width + 10);
  line(ctx, X(v, xa), Y(v, y0 + m * (xa - x0)), X(v, xb), Y(v, y0 + m * (xb - x0)), color, width, dash);
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, o: { r?: number; hollow?: boolean; ring?: boolean } = {}) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  const r = o.r ?? 5;
  ctx.save();
  if (o.ring) {
    ctx.fillStyle = alpha(color, 0.2);
    ctx.beginPath(); ctx.arc(x, y, r + 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = o.hollow ? theme.plot.bg : color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function arrow(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, width = 3) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 1) return;
  const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
  const head = Math.min(14, len * 0.45);
  line(ctx, x0, y0, x1 - ux * head * 0.8, y1 - uy * head * 0.8, color, width);
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - ux * head - uy * head * 0.45, y1 - uy * head + ux * head * 0.45);
  ctx.lineTo(x1 - ux * head + uy * head * 0.45, y1 - uy * head - ux * head * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function poly(ctx: CanvasRenderingContext2D, pts: [number, number][], fill?: string, stroke?: string, width = 1.5, dash?: number[]) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) {
    ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineJoin = "round";
    if (dash) ctx.setLineDash(dash);
    ctx.stroke();
  }
  ctx.restore();
}

/** Alça arrastável no eixo x (limites de integração, ponto do limite). */
function axisHandle(ctx: CanvasRenderingContext2D, v: Viewport, x: number, label: string, color: string, hover: boolean): Handle {
  const sx = X(v, x);
  const sy = Math.max(14, Math.min(v.height - 14, Y(v, 0)));
  const w = 22, h = 22;
  ctx.save();
  if (hover) {
    ctx.fillStyle = alpha(color, 0.22);
    ctx.beginPath(); ctx.roundRect(sx - w / 2 - 5, sy - h / 2 - 5, w + 10, h + 10, 10); ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(sx - w / 2, sy - h / 2, w, h, 7); ctx.fill();
  ctx.restore();
  text(ctx, label, sx, sy + 0.5, { color: theme.plot.bg, size: 13, weight: 700, align: "center", baseline: "middle", family: `"Cambria Math", Georgia, serif` });
  return { id: label, x: sx, y: sy, r: 16, cursor: "ew-resize" };
}

/* ---------- Derivada ---------- */

function drawDerivative(ctx: CanvasRenderingContext2D, v: Viewport, { st, fn, hover, ink }: DrawInput): Handle[] {
  const d = st.der;
  if (!fn.ok) return [];
  const cF = ink(P()[0]), cT = ink(P()[3]), cD = ink(P()[1]), cS = ink(P()[4]);
  const a = d.a, fa = fn.f(a), m = fn.df(a);

  if (d.deriv) curve(ctx, v, d.trace ? (x) => (x <= a ? fn.df(x) : NaN) : fn.df, cD, true);
  curve(ctx, v, fn.f, cF);

  const handles: Handle[] = [];
  if (!Number.isFinite(fa)) return handles;
  const px = X(v, a), py = Y(v, fa);

  // Reta secante por P e Q = (a + h, f(a + h))
  if (d.secant) {
    const b = a + d.h, fb = fn.f(b);
    if (Number.isFinite(fb) && Math.abs(d.h) > 1e-12) {
      const ms = (fb - fa) / d.h;
      fullLine(ctx, v, a, fa, ms, cS, 2);
      const qx = X(v, b), qy = Y(v, fb);
      line(ctx, px, py, qx, py, alpha(cS, 0.8), 1.5, [5, 5]);
      line(ctx, qx, py, qx, qy, alpha(cS, 0.8), 1.5, [5, 5]);
      if (Math.abs(qx - px) > 24) text(ctx, `h = ${br(d.h, 3)}`, (px + qx) / 2, py + (qy < py ? 16 : -8), { color: cS, size: 12.5, weight: 600, align: "center", halo: true });
      if (Math.abs(qy - py) > 24) text(ctx, `Δy = ${br(fb - fa, 3)}`, qx + 8, (py + qy) / 2, { color: cS, size: 12.5, weight: 600, baseline: "middle", halo: true });
      dot(ctx, qx, qy, cS, { r: hover === "Q" ? 7 : 5.5, ring: hover === "Q" });
      handles.push({ id: "Q", x: qx, y: qy, r: 14, cursor: "ew-resize" });
      pill(ctx, `secante: m = ${br(ms, 4)}`, qx + (qx >= px ? 12 : -12), qy - 22, cS, { align: qx >= px ? "left" : "right" });
    }
  }

  // Reta tangente e o triângulo da inclinação
  if (d.tangent && Number.isFinite(m)) {
    fullLine(ctx, v, a, fa, m, cT, 2.5);
    if (d.triangle && !d.secant) {
      const step = v.scale >= 40 ? 1 : 10 ** Math.ceil(Math.log10(40 / v.scale));
      const x1 = X(v, a + step), y1 = Y(v, fa + m * step);
      line(ctx, px, py, x1, py, alpha(cT, 0.9), 1.5, [5, 4]);
      line(ctx, x1, py, x1, y1, alpha(cT, 0.9), 1.5, [5, 4]);
      text(ctx, br(step), (px + x1) / 2, py + (y1 < py ? 16 : -8), { color: cT, size: 12.5, weight: 600, align: "center", halo: true });
      if (Math.abs(y1 - py) > 16) text(ctx, br(m * step, 3), x1 + 7, (py + y1) / 2, { color: cT, size: 12.5, weight: 600, baseline: "middle", halo: true });
    }
  }

  if (d.critical) {
    for (const c of criticalPoints(fn, toMathX(v, 0), toMathX(v, v.width))) {
      const cx = X(v, c.x), cy = Y(v, c.y);
      const col = ink(c.kind === "inflexão" ? P()[5] : P()[2]);
      dot(ctx, cx, cy, col, { r: 5, hollow: c.kind === "inflexão" });
      if (c.kind !== "inflexão") line(ctx, cx - 34, cy, cx + 34, cy, col, 2);
      pill(ctx, `${c.kind} (${br(c.x, 2)}; ${br(c.y, 2)})`, cx, c.kind === "mínimo" ? cy + 24 : cy - 24, col, { size: 11.5 });
    }
  }

  // Ponto na curva da derivada
  if (d.deriv && Number.isFinite(m)) {
    const dy = Y(v, m);
    line(ctx, px, py, px, dy, alpha(cD, 0.55), 1.2, [3, 4]);
    dot(ctx, px, dy, cD, { r: 5 });
    text(ctx, `f'(${br(a, 2)}) = ${br(m, 3)}`, px + 10, dy + (m > fa ? -10 : 16), { color: cD, size: 12, weight: 600, halo: true });
  }

  dot(ctx, px, py, cT, { r: hover === "P" ? 8 : 6.5, ring: hover === "P" });
  handles.push({ id: "P", x: px, y: py, r: 16, cursor: "ew-resize" });
  if (d.tangent && Number.isFinite(m)) pill(ctx, `inclinação = ${br(m, 4)}`, px, py + (m > 0 ? 28 : -28), cT);
  else if (d.tangent) pill(ctx, "sem reta tangente aqui", px, py - 28, cT);
  return handles;
}

/* ---------- Integral ---------- */

/** Pontos da curva amostrados entre a e b (a cada ~2 px). */
function samples(v: Viewport, f: (x: number) => number, a: number, b: number) {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  const n = Math.max(8, Math.min(4000, Math.ceil(((hi - lo) * v.scale) / 2)));
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const x = lo + ((hi - lo) * i) / n;
    out.push([x, f(x)]);
  }
  return out;
}

function shadeArea(ctx: CanvasRenderingContext2D, v: Viewport, f: (x: number) => number, a: number, b: number, pos: string, neg: string) {
  const pts = samples(v, f, a, b);
  const y0 = Y(v, 0);
  let run: [number, number][] = [], sign = 0;
  const flush = () => {
    if (run.length > 1) {
      const shape: [number, number][] = [[X(v, run[0][0]), y0], ...run.map(([x, y]) => [X(v, x), Math.max(-5000, Math.min(5000, Y(v, y)))] as [number, number]), [X(v, run[run.length - 1][0]), y0]];
      poly(ctx, shape, sign > 0 ? pos : neg);
    }
    run = [];
  };
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    if (!Number.isFinite(y)) { flush(); sign = 0; continue; }
    const s = y >= 0 ? 1 : -1;
    if (sign && s !== sign && run.length) {
      // Fecha no ponto onde a curva cruza o eixo
      const [px, py] = run[run.length - 1];
      const xz = px + ((x - px) * py) / (py - y);
      run.push([xz, 0]);
      flush();
      run.push([xz, 0]);
    }
    sign = s;
    run.push([x, y]);
  }
  flush();
}

function drawIntegral(ctx: CanvasRenderingContext2D, v: Viewport, { st, fn, hover, ink }: DrawInput): Handle[] {
  const s = st.int;
  if (!fn.ok) return [];
  const cF = ink(P()[0]), cPos = ink(P()[2]), cNeg = ink(P()[1]), cR = ink(P()[3]), cA = ink(P()[5]);
  const showRects = s.method !== "nenhuma";
  shadeArea(ctx, v, fn.f, s.a, s.b, alpha(cPos, showRects ? 0.16 : 0.3), alpha(cNeg, showRects ? 0.16 : 0.3));

  if (showRects) {
    const { rects } = riemann(fn.f, Math.min(s.a, s.b), Math.max(s.a, s.b), s.n, s.method);
    const thin = rects.length > 80;
    for (const r of rects) {
      if (!Number.isFinite(r.h0) || !Number.isFinite(r.h1)) continue;
      const pts: [number, number][] = [[X(v, r.x0), Y(v, 0)], [X(v, r.x0), Y(v, r.h0)], [X(v, r.x1), Y(v, r.h1)], [X(v, r.x1), Y(v, 0)]];
      const col = (r.h0 + r.h1) / 2 >= 0 ? cR : cNeg;
      poly(ctx, pts, alpha(col, 0.28), thin ? undefined : col, 1.3);
    }
    if (rects.length <= 40) for (const r of rects) if (r.sample !== undefined) dot(ctx, X(v, r.sample), Y(v, r.h0), cR, { r: 3 });
  }

  // Função área A(x) = ∫ de a até x
  if (s.areaFn) {
    const x0 = toMathX(v, -4), x1 = toMathX(v, v.width + 4);
    const step = 3 / v.scale;
    const A = new Map<number, number>();
    const walk = (dir: 1 | -1, until: number) => {
      let x = s.a, acc = 0;
      A.set(Math.round((x - x0) / step), 0);
      while (dir > 0 ? x < until : x > until) {
        const nx = x + dir * step;
        const sub = (fn.f(x) + 4 * fn.f((x + nx) / 2) + fn.f(nx)) / 6;
        acc += sub * dir * step;
        x = nx;
        if (!Number.isFinite(acc)) break;
        A.set(Math.round((x - x0) / step), acc);
      }
    };
    walk(1, x1); walk(-1, x0);
    const keys = [...A.keys()].sort((p, q) => p - q);
    ctx.save();
    ctx.strokeStyle = cA; ctx.lineWidth = 2.5; ctx.setLineDash([9, 6]);
    ctx.beginPath();
    keys.forEach((k, i) => {
      const x = x0 + k * step, y = A.get(k)!;
      const sy = Math.max(-5000, Math.min(5000, Y(v, y)));
      if (i) ctx.lineTo(X(v, x), sy); else ctx.moveTo(X(v, x), sy);
    });
    ctx.stroke();
    ctx.restore();
    const Ab = A.get(Math.round((s.b - x0) / step));
    if (Ab !== undefined) {
      dot(ctx, X(v, s.b), Y(v, Ab), cA, { r: 4.5 });
      text(ctx, `A(${br(s.b, 2)}) = ${br(Ab, 3)}`, X(v, s.b) + 9, Y(v, Ab) - 9, { color: cA, size: 12, weight: 600, halo: true });
    }
  }

  curve(ctx, v, fn.f, cF);

  for (const x of [s.a, s.b]) {
    const fx = fn.f(x);
    if (Number.isFinite(fx)) line(ctx, X(v, x), Y(v, 0), X(v, x), Y(v, fx), alpha(cF, 0.8), 1.4, [5, 4]);
  }
  return [axisHandle(ctx, v, s.a, "a", cR, hover === "a"), axisHandle(ctx, v, s.b, "b", cR, hover === "b")];
}

/* ---------- Limite ---------- */

function drawLimit(ctx: CanvasRenderingContext2D, v: Viewport, { st, fn, hover, ink }: DrawInput): Handle[] {
  const s = st.lim;
  if (!fn.ok) return [axisHandle(ctx, v, s.a, "a", ink(P()[7]), hover === "a")];
  const cF = ink(P()[0]), cL = ink(P()[4]), cR = ink(P()[6]), cV = ink(P()[3]);
  const a = s.a;
  const left = lateral(fn.f, a, -1), right = lateral(fn.f, a, 1);
  const L = left.kind === "num" && right.kind === "num" && Math.abs(left.L - right.L) < 1e-4 ? left.L : null;

  line(ctx, X(v, a), 0, X(v, a), v.height, alpha(ink(P()[7]), 0.5), 1.3, [6, 6]);
  if (L !== null) {
    line(ctx, 0, Y(v, L), v.width, Y(v, L), alpha(cV, 0.7), 1.5, [7, 6]);
  }
  curve(ctx, v, fn.f, cF);

  // Os dois lados se aproximando
  const xl = a - s.h, xr = a + s.h;
  for (const [x, col, side] of [[xl, cL, -1], [xr, cR, 1]] as const) {
    const y = fn.f(x);
    if (!Number.isFinite(y)) continue;
    const sx = X(v, x), sy = Y(v, y), ay = Math.max(0, Math.min(v.height, Y(v, 0))), ax = Math.max(0, Math.min(v.width, X(v, 0)));
    if (s.guides) {
      line(ctx, sx, sy, sx, ay, alpha(col, 0.75), 1.3, [4, 4]);
      line(ctx, sx, sy, ax, sy, alpha(col, 0.75), 1.3, [4, 4]);
      text(ctx, br(y, 4), ax + (side < 0 ? -8 : 8), sy + (side < 0 ? -9 : 15), { color: col, size: 12, weight: 600, align: side < 0 ? "right" : "left", halo: true });
      text(ctx, br(x, 4), sx, ay + (side < 0 ? 22 : 38), { color: col, size: 12, weight: 600, align: "center", halo: true });
    }
    dot(ctx, sx, sy, col, { r: 6 });
    // Seta mostrando o sentido da aproximação
    const ay2 = Y(v, 0) - 14;
    const room = Math.min(30, Math.abs(X(v, a) - sx) - 6);
    if (ay2 > 10 && ay2 < v.height - 10 && room > 8) arrow(ctx, sx, ay2, sx - side * room, ay2, col, 2.2);
  }

  // O que acontece exatamente em x = a
  const fa = fn.f(a);
  if (L !== null) {
    const show = !Number.isFinite(fa) || Math.abs(fa - L) > 1e-9;
    if (show) dot(ctx, X(v, a), Y(v, L), cF, { r: 6, hollow: true });
    pill(ctx, `limite = ${br(L, 4)}`, X(v, a) + 14, Y(v, L) - 24, cV, { align: "left" });
  } else {
    // Limites laterais diferentes: uma bolinha aberta em cada altura
    if (left.kind === "num") dot(ctx, X(v, a), Y(v, left.L), cL, { r: 5.5, hollow: true });
    if (right.kind === "num") dot(ctx, X(v, a), Y(v, right.L), cR, { r: 5.5, hollow: true });
    const msg = `esq.: ${sideText(left)} · dir.: ${sideText(right)}`;
    pill(ctx, msg, X(v, a) + 14, 28, cV, { align: "left" });
  }
  if (Number.isFinite(fa)) dot(ctx, X(v, a), Y(v, fa), cF, { r: 5.5 });

  return [axisHandle(ctx, v, a, "a", ink(P()[7]), hover === "a")];
}

/* ---------- Matriz ---------- */

function shapePoints(shape: CalcState["mat"]["shape"]): [number, number][] {
  if (shape === "quadrado") return [[0, 0], [1, 0], [1, 1], [0, 1]];
  if (shape === "circulo") return Array.from({ length: 72 }, (_, i) => [Math.cos((i / 72) * Math.PI * 2), Math.sin((i / 72) * Math.PI * 2)] as [number, number]);
  // Casinha (não simétrica, para ver espelhamentos)
  return [[0, 0], [1, 0], [1, 1], [0.5, 1.6], [0, 1], [0, 0.55], [0.3, 0.55], [0.3, 0]];
}

function drawMatrix(ctx: CanvasRenderingContext2D, v: Viewport, { st, hover, ink }: DrawInput): Handle[] {
  const s = st.mat;
  const M = lerpMat(s.m, s.t);
  const cI = ink(P()[2]), cJ = ink(P()[1]), cS = ink(P()[3]), cG = ink(P()[0]), cV = ink(P()[4]), cE = ink(P()[5]);
  const T = (x: number, y: number): [number, number] => { const [u, w] = apply(M, x, y); return [X(v, u), Y(v, w)]; };

  // Grade transformada
  if (s.grid) {
    const reach = Math.ceil(Math.max(v.width, v.height) / v.scale / Math.max(0.2, Math.min(1, Math.abs(M[0] * M[3] - M[1] * M[2]) ** 0.5))) + Math.ceil(Math.hypot(v.cx, v.cy)) + 2;
    const N = Math.min(60, reach);
    for (let k = -N; k <= N; k++) {
      const w = k === 0 ? 2 : 1.1, col = alpha(cG, k === 0 ? 0.75 : 0.32);
      let [x0, y0] = T(k, -N), [x1, y1] = T(k, N);
      line(ctx, x0, y0, x1, y1, col, w);
      [x0, y0] = T(-N, k); [x1, y1] = T(N, k);
      line(ctx, x0, y0, x1, y1, col, w);
    }
  }

  // Autovetores: retas que a matriz não tira do lugar
  if (s.eigen) {
    for (const e of eigen(s.m)) {
      const [ex, ey] = e.v;
      const far = 4000 / v.scale;
      line(ctx, X(v, -ex * far), Y(v, -ey * far), X(v, ex * far), Y(v, ey * far), alpha(cE, 0.85), 1.8, [9, 6]);
      const lx = X(v, ex * 2.6), ly = Y(v, ey * 2.6);
      pill(ctx, `λ = ${br(e.lambda, 3)}`, lx, ly, cE, { size: 11.5 });
    }
  }

  // Figura original (contorno) e transformada
  const pts = shapePoints(s.shape);
  poly(ctx, pts.map(([x, y]) => [X(v, x), Y(v, y)]), undefined, alpha(theme.text3, 0.9), 1.3, [5, 4]);
  poly(ctx, pts.map(([x, y]) => T(x, y)), alpha(cS, 0.32), cS, 2);

  // Vetores da base
  const o = T(0, 0), ti = T(1, 0), tj = T(0, 1);
  arrow(ctx, o[0], o[1], ti[0], ti[1], cI, 3.2);
  arrow(ctx, o[0], o[1], tj[0], tj[1], cJ, 3.2);
  const lab = (p: [number, number], s2: string, col: string) => text(ctx, s2, p[0] + 10, p[1] - 10, { color: col, size: 15, weight: 700, halo: true, family: `"Cambria Math", Georgia, serif` });
  lab(ti, "î", cI); lab(tj, "ĵ", cJ);

  const handles: Handle[] = [];
  if (s.vector) {
    const [vx, vy] = s.v;
    arrow(ctx, X(v, 0), Y(v, 0), X(v, vx), Y(v, vy), alpha(cV, 0.45), 2.2);
    const tv = T(vx, vy);
    arrow(ctx, o[0], o[1], tv[0], tv[1], cV, 3);
    text(ctx, "v", X(v, vx) + 9, Y(v, vy) + 16, { color: alpha(cV, 0.8), size: 15, weight: 700, halo: true, family: `"Cambria Math", Georgia, serif` });
    const [mx, my] = apply(M, vx, vy);
    pill(ctx, `M·v = (${br(mx, 2)}; ${br(my, 2)})`, tv[0] + 12, tv[1] - 20, cV, { align: "left", size: 11.5 });
    dot(ctx, X(v, vx), Y(v, vy), cV, { r: hover === "v" ? 7.5 : 5.5, ring: hover === "v", hollow: true });
    handles.push({ id: "v", x: X(v, vx), y: Y(v, vy), r: 14, cursor: "grab" });
  }
  dot(ctx, ti[0], ti[1], cI, { r: hover === "i" ? 8 : 6, ring: hover === "i" });
  dot(ctx, tj[0], tj[1], cJ, { r: hover === "j" ? 8 : 6, ring: hover === "j" });
  handles.push({ id: "i", x: ti[0], y: ti[1], r: 15, cursor: "grab" }, { id: "j", x: tj[0], y: tj[1], r: 15, cursor: "grab" });

  const D = M[0] * M[3] - M[1] * M[2];
  if (s.shape === "quadrado") {
    const c = T(0.5, 0.5);
    pill(ctx, `área = ${br(Math.abs(D), 3)}`, c[0], c[1], cS, { size: 11.5 });
  }
  return handles;
}

/* ---------- Sistema ---------- */

/** Dois pontos (na tela) da reta a·x + b·y = c, cruzando a tela toda. */
export function eqSegment(v: Viewport, [a, b, c]: Eq): [number, number, number, number] | null {
  if (Math.abs(b) > 1e-12) {
    const xa = toMathX(v, -10), xb = toMathX(v, v.width + 10);
    return [X(v, xa), Y(v, (c - a * xa) / b), X(v, xb), Y(v, (c - a * xb) / b)];
  }
  if (Math.abs(a) > 1e-12) { const sx = X(v, c / a); return [sx, -10, sx, v.height + 10]; }
  return null;
}

/** Distância do ponto (px, py) da tela até a reta. */
export function distToEq(v: Viewport, eq: Eq, px: number, py: number): number {
  const seg = eqSegment(v, eq);
  if (!seg) return Infinity;
  const [x0, y0, x1, y1] = seg;
  const dx = x1 - x0, dy = y1 - y0;
  return Math.abs(dy * (px - x0) - dx * (py - y0)) / Math.hypot(dx, dy);
}

function drawSystem(ctx: CanvasRenderingContext2D, v: Viewport, { eqs, hover, ink }: DrawInput): Handle[] {
  const cols = [ink(P()[0]), ink(P()[1])];
  const [e1, e2] = eqs;
  eqs.forEach((eq, i) => {
    if (!eq) return;
    const seg = eqSegment(v, eq);
    if (!seg) return;
    const coincident = i === 1 && e1 && e2 && solveSystem(e1, e2).kind === "SPI";
    line(ctx, seg[0], seg[1], seg[2], seg[3], cols[i], hover === `L${i}` ? 4 : 2.6, coincident ? [12, 10] : undefined);
  });
  if (e1 && e2) {
    const sol = solveSystem(e1, e2);
    if (sol.kind === "SPD") {
      const sx = X(v, sol.x!), sy = Y(v, sol.y!);
      const cP = ink(P()[3]);
      line(ctx, sx, sy, sx, Y(v, 0), alpha(cP, 0.6), 1.2, [4, 4]);
      line(ctx, sx, sy, X(v, 0), sy, alpha(cP, 0.6), 1.2, [4, 4]);
      dot(ctx, sx, sy, cP, { r: 6.5, ring: true });
      pill(ctx, `(${br(sol.x!, 3)}; ${br(sol.y!, 3)})`, sx + 14, sy - 22, cP, { align: "left" });
    }
  }
  return [];
}
