/**
 * Desenho da aba Números complexos sobre o plano de Argand-Gauss.
 * Só usa a parte do Canvas 2D que o exportador de SVG entende (sem
 * gradientes nem recortes), então o mesmo desenho vira PNG, SVG e vídeo.
 */
import { drawPlane } from "../../plot/renderer";
import { toScreenX, toScreenY, type Viewport } from "../../plot/viewport";
import { theme } from "../../theme/tokens";
import { arrow, dot, line, poly } from "../calc/draw";
import { br } from "../calc/math";
import { alpha, pill, text } from "../stats/kit";
import {
  abs, add, arg, brC, brDeg, conj, inv, isFiniteC, mul, polar, pow, powReal, roots, scale, sq, sub, type C,
} from "./math";
import type { ComplexState, Figure, Fz } from "./state";

export interface Handle { id: string; x: number; y: number; r: number; cursor: string }

export interface DrawInput {
  st: ComplexState;
  /** Alça sob o mouse (fica maior). */
  hover: string | null;
  ink: (c: string) => string;
  /** Potências: quantas já apareceram na animação (fração = a espiral andando). */
  shown?: number | null;
}

const P = () => theme.palette;
const MATHF = `"Cambria Math", "STIX Two Math", Georgia, serif`;
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const SUB = "₀₁₂₃₄₅₆₇₈₉";
export const sup = (n: number) => String(n).split("").map((d) => SUP[+d]).join("");
export const subs = (n: number) => String(n).split("").map((d) => SUB[+d]).join("");

export function drawComplex(ctx: CanvasRenderingContext2D, v: Viewport, input: DrawInput): Handle[] {
  drawPlane(ctx, v, { showGrid: true, showAxes: true, axisLabels: ["Re", "Im"] });
  switch (input.st.mode) {
    case "plano": return drawArgand(ctx, v, input);
    case "operacoes": return drawOps(ctx, v, input);
    case "potencias": return drawPowers(ctx, v, input);
    case "raizes": return drawRoots(ctx, v, input);
    case "transformacoes": return drawMap(ctx, v, input);
  }
}

/* ---------- Peças comuns ---------- */

const S = (v: Viewport, z: C): [number, number] => [toScreenX(v, z[0]), toScreenY(v, z[1])];

function vec(ctx: CanvasRenderingContext2D, v: Viewport, from: C, to: C, color: string, width = 3) {
  const a = S(v, from), b = S(v, to);
  arrow(ctx, a[0], a[1], b[0], b[1], color, width);
}

function seg(ctx: CanvasRenderingContext2D, v: Viewport, from: C, to: C, color: string, width = 1.4, dash: number[] | null = [5, 4]) {
  const a = S(v, from), b = S(v, to);
  line(ctx, a[0], a[1], b[0], b[1], color, width, dash ?? undefined);
}

function circle(ctx: CanvasRenderingContext2D, v: Viewport, r: number, color: string, dash: number[] = [6, 5], width = 1.4) {
  const [ox, oy] = S(v, [0, 0]);
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
  ctx.beginPath(); ctx.arc(ox, oy, Math.max(0, r * v.scale), 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

/** Arco do ângulo t0 → t1 (radianos, anti-horário) com raio em pixels, preenchido de leve. */
function angleArc(ctx: CanvasRenderingContext2D, v: Viewport, t0: number, t1: number, rpx: number, color: string, label?: string, fill = true) {
  const [ox, oy] = S(v, [0, 0]);
  if (Math.abs(t1 - t0) < 1e-6 || rpx < 4) return;
  ctx.save();
  if (fill) {
    ctx.fillStyle = alpha(color, 0.16);
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.arc(ox, oy, rpx, -t0, -t1, t1 > t0); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ox, oy, rpx, -t0, -t1, t1 > t0); ctx.stroke();
  ctx.restore();
  if (label) {
    const m = (t0 + t1) / 2, cm = Math.cos(m);
    const align = cm > 0.35 ? "left" : cm < -0.35 ? "right" : "center";
    text(ctx, label, ox + cm * (rpx + 8), oy - Math.sin(m) * (rpx + 12), { color, size: 13, weight: 700, align, baseline: "middle", halo: true });
  }
}

function handleDot(ctx: CanvasRenderingContext2D, v: Viewport, id: string, z: C, color: string, hover: string | null, hollow = false): Handle {
  const [x, y] = S(v, z);
  dot(ctx, x, y, color, { r: hover === id ? 8 : 6.5, ring: hover === id, hollow });
  return { id, x, y, r: 16, cursor: "grab" };
}

function name(ctx: CanvasRenderingContext2D, v: Viewport, z: C, s: string, color: string, dx = 10, dy = -12) {
  const [x, y] = S(v, z);
  text(ctx, s, x + dx, y + dy, { color, size: 16, weight: 700, halo: true, family: MATHF, align: dx < 0 ? "right" : "left" });
}

/** Etiqueta "z = 3 + 4i" ao lado do ponto, para fora da origem. */
function tag(ctx: CanvasRenderingContext2D, v: Viewport, z: C, s: string, color: string, size = 12) {
  const [x, y] = S(v, z);
  const right = z[0] >= 0;
  pill(ctx, s, x + (right ? 16 : -16), y + (z[1] >= 0 ? -20 : 22), color, { align: right ? "left" : "right", size });
}

/* ---------- Plano de Argand-Gauss ---------- */

function drawArgand(ctx: CanvasRenderingContext2D, v: Viewport, { st, hover, ink }: DrawInput): Handle[] {
  const s = st.plano, z = s.z;
  const cZ = ink(P()[0]), cRe = ink(P()[2]), cIm = ink(P()[1]), cA = ink(P()[3]), cC = ink(P()[6]), cO = ink(P()[4]);
  const r = abs(z), t = arg(z);
  if (s.circle && r > 1e-9) circle(ctx, v, r, alpha(ink(P()[7]), 0.55));

  if (s.parts) {
    seg(ctx, v, z, [z[0], 0], alpha(cIm, 0.8));
    seg(ctx, v, z, [0, z[1]], alpha(cRe, 0.8));
    seg(ctx, v, [0, 0], [z[0], 0], cRe, 4, null);
    seg(ctx, v, [0, 0], [0, z[1]], cIm, 4, null);
    const [ax, ay] = S(v, [z[0], 0]), [bx, by] = S(v, [0, z[1]]);
    if (Math.abs(z[0]) > 1e-9) text(ctx, `a = ${br(z[0], 2)}`, ax, ay + (z[1] >= 0 ? 24 : -14), { color: cRe, size: 13, weight: 700, align: "center", baseline: "middle", halo: true });
    if (Math.abs(z[1]) > 1e-9) text(ctx, `b = ${br(z[1], 2)}`, bx + (z[0] >= 0 ? -10 : 10), by, { color: cIm, size: 13, weight: 700, align: z[0] >= 0 ? "right" : "left", baseline: "middle", halo: true });
  }

  if (s.conj) {
    const zc = conj(z);
    seg(ctx, v, z, zc, alpha(cC, 0.6), 1.3, [3, 4]);
    vec(ctx, v, [0, 0], zc, alpha(cC, 0.85), 2.4);
    dot(ctx, ...S(v, zc), cC, { r: 5 });
    name(ctx, v, zc, "z̄", cC, 10, 18);
    tag(ctx, v, zc, `z̄ = ${brC(zc, 2)}`, cC, 11.5);
  }
  if (s.opp) {
    const zo = scale(z, -1);
    seg(ctx, v, z, zo, alpha(cO, 0.5), 1.3, [3, 4]);
    vec(ctx, v, [0, 0], zo, alpha(cO, 0.85), 2.4);
    dot(ctx, ...S(v, zo), cO, { r: 5 });
    name(ctx, v, zo, "−z", cO, -10, 18);
    tag(ctx, v, zo, `−z = ${brC(zo, 2)}`, cO, 11.5);
  }

  if (s.angle && r > 1e-9) angleArc(ctx, v, 0, t, Math.min(46, r * v.scale * 0.45), cA, `θ = ${brDeg(t, 1)}`);
  vec(ctx, v, [0, 0], z, cZ, 3.2);
  if (r > 1e-9) {
    // |z| no meio do vetor, afastado para o lado de fora
    const [mx, my] = S(v, scale(z, 0.5));
    const nx = -Math.sin(t), ny = -Math.cos(t);
    const side = z[0] * z[1] >= 0 ? -1 : 1;
    pill(ctx, `|z| = ${br(r, 3)}`, mx + nx * 20 * side, my + ny * 20 * side, cZ, { size: 11.5 });
  }
  const h = handleDot(ctx, v, "z", z, cZ, hover);
  tag(ctx, v, z, `z = ${brC(z, 2)}`, cZ);
  return [h];
}

/* ---------- Operações ---------- */

export function opResult(st: ComplexState, t = st.ops.t): C {
  const { z, w, op } = st.ops;
  switch (op) {
    case "soma": return add(z, scale(w, t));
    case "subtracao": return sub(z, scale(w, t));
    case "produto": return mul(z, powReal(w, t));
    case "divisao": return abs(w) < 1e-12 ? [NaN, NaN] : mul(z, powReal(w, -t));
  }
}

export const OP_SIGN: Record<ComplexState["ops"]["op"], string> = { soma: "+", subtracao: "−", produto: "·", divisao: "÷" };

function drawOps(ctx: CanvasRenderingContext2D, v: Viewport, { st, hover, ink }: DrawInput): Handle[] {
  const { z, w, op, t } = st.ops;
  const cZ = ink(P()[0]), cW = ink(P()[1]), cR = ink(P()[3]);
  const res = opResult(st);
  const final = opResult(st, 1);
  const O: C = [0, 0];

  if (op === "soma" || op === "subtracao") {
    const ww = op === "soma" ? w : scale(w, -1);
    if (op === "subtracao") {
      vec(ctx, v, O, ww, alpha(cW, 0.4), 2.2);
      name(ctx, v, ww, "−w", alpha(cW, 0.7), ww[0] >= 0 ? 10 : -10, 18);
    }
    if (t > 0.999 && isFiniteC(final)) {
      poly(ctx, [S(v, O), S(v, z), S(v, final), S(v, ww)], alpha(cR, 0.1));
      seg(ctx, v, ww, final, alpha(cZ, 0.7));
      if (op === "subtracao") seg(ctx, v, w, z, alpha(cR, 0.85), 2, [7, 5]);
    }
    seg(ctx, v, z, res, alpha(cW, 0.85), 2.4, [7, 5]);
  } else if (isFiniteC(final)) {
    circle(ctx, v, 1, alpha(ink(P()[7]), 0.35));
    // Caminho que z percorre ao ser girado e esticado
    const pts: [number, number][] = [];
    for (let k = 0; k <= 60; k++) pts.push(S(v, opResult(st, (t * k) / 60)));
    ctx.save();
    ctx.strokeStyle = alpha(cR, 0.75); ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    ctx.restore();
    const R = (k: number) => Math.min(v.width, v.height) * 0.02 * k;
    const tz = Math.atan2(z[1], z[0]), tw = Math.atan2(w[1], w[0]);
    angleArc(ctx, v, 0, tz, Math.max(22, R(3)), alpha(cZ, 0.9), "α", false);
    angleArc(ctx, v, 0, tw, Math.max(32, R(4.4)), alpha(cW, 0.9), "β", false);
    if (t > 0.001) angleArc(ctx, v, tz, tz + (op === "produto" ? 1 : -1) * tw * t, Math.max(44, R(6)), cR, op === "produto" ? "+β" : "−β");
  }

  vec(ctx, v, O, z, cZ, 3);
  vec(ctx, v, O, w, cW, 3);
  if (isFiniteC(res)) {
    vec(ctx, v, O, res, cR, 3.4);
    dot(ctx, ...S(v, res), cR, { r: 5.5 });
    const label = `z ${OP_SIGN[op]} w`;
    if (t > 0.999) tag(ctx, v, res, `${label} = ${brC(res, 2)}`, cR);
    else name(ctx, v, res, label, cR);
  }
  const hz = handleDot(ctx, v, "z", z, cZ, hover), hw = handleDot(ctx, v, "w", w, cW, hover);
  name(ctx, v, z, "z", cZ, z[0] >= 0 ? 12 : -12);
  name(ctx, v, w, "w", cW, w[0] >= 0 ? 12 : -12);
  return [hz, hw];
}

/* ---------- Potências ---------- */

function drawPowers(ctx: CanvasRenderingContext2D, v: Viewport, { st, hover, ink, shown }: DrawInput): Handle[] {
  const { z, n, spiral, unit } = st.pot;
  const cZ = ink(P()[0]), cP = ink(P()[3]), cU = ink(P()[7]);
  const upto = Math.max(0, Math.min(n, shown ?? n));
  const r = abs(z), t = Math.atan2(z[1], z[0]);
  const at = (k: number): C => (r < 1e-15 ? [0, 0] : polar(r ** k, t * k));
  if (unit) circle(ctx, v, 1, alpha(cU, 0.45));

  // Caminho 1 → z → z² → …
  const pts: [number, number][] = [];
  if (spiral) {
    const steps = Math.ceil(upto * 24);
    for (let k = 0; k <= steps; k++) pts.push(S(v, at((upto * k) / Math.max(1, steps))));
  } else {
    for (let k = 0; k <= Math.floor(upto); k++) pts.push(S(v, pow(z, k)));
    if (upto % 1) { const a = pow(z, Math.floor(upto)), b = pow(z, Math.floor(upto) + 1), f = upto % 1; pts.push(S(v, add(a, scale(sub(b, a), f)))); }
  }
  ctx.save();
  ctx.strokeStyle = alpha(cP, 0.7); ctx.lineWidth = 2; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  ctx.restore();

  const last = Math.floor(upto + 1e-9);
  const k0 = Math.max(0, last - 40);
  for (let k = k0; k <= last; k++) {
    const p = pow(z, k);
    if (!isFiniteC(p)) continue;
    const [x, y] = S(v, p);
    if (x < -50 || y < -50 || x > v.width + 50 || y > v.height + 50) continue;
    dot(ctx, x, y, k === 0 ? cU : cP, { r: k === last ? 6 : 4.2 });
    if (k >= 2 || k === 0) {
      const dir = Math.atan2(p[1], p[0]);
      text(ctx, k === 0 ? "1" : `z${sup(k)}`, x + Math.cos(dir) * 16, y - Math.sin(dir) * 16, { color: k === 0 ? cU : cP, size: 13, weight: 700, align: "center", baseline: "middle", halo: true, family: MATHF });
    }
  }
  const zl = pow(z, last);
  if (last >= 2 && isFiniteC(zl)) {
    vec(ctx, v, [0, 0], zl, cP, 3);
    tag(ctx, v, zl, `z${sup(last)} = ${brC(zl, 2)}`, cP);
  }
  if (r > 1e-9) angleArc(ctx, v, 0, arg(z), Math.min(40, r * v.scale * 0.45), cZ, `θ = ${brDeg(arg(z), 1)}`);
  vec(ctx, v, [0, 0], z, cZ, 3);
  const h = handleDot(ctx, v, "z", z, cZ, hover);
  name(ctx, v, z, "z", cZ, z[0] >= 0 ? 12 : -12);
  return [h];
}

/* ---------- Raízes ---------- */

function drawRoots(ctx: CanvasRenderingContext2D, v: Viewport, { st, hover, ink }: DrawInput): Handle[] {
  const { w, n, polygon } = st.rai;
  const cW = ink(P()[3]), cR = ink(P()[0]), cA = ink(P()[5]);
  const rs = roots(w, n);
  const rr = abs(w) ** (1 / n);
  if (rr > 1e-9) circle(ctx, v, rr, alpha(ink(P()[7]), 0.5));
  if (polygon && n >= 3) poly(ctx, rs.map((p) => S(v, p)), alpha(cR, 0.14), cR, 2);
  if (polygon && n === 2) seg(ctx, v, rs[0], rs[1], cR, 2, null);
  vec(ctx, v, [0, 0], w, alpha(cW, 0.8), 2.4);
  const tw = arg(w);
  if (abs(w) > 1e-9) {
    angleArc(ctx, v, 0, tw, Math.max(20, Math.min(60, rr * v.scale * 0.32)), alpha(cW, 0.9), undefined, false);
    if (n >= 2) angleArc(ctx, v, tw / n, tw / n + (2 * Math.PI) / n, Math.max(26, rr * v.scale * 0.5), cA, `${br(360 / n, 2)}°`);
  }
  rs.forEach((p, k) => {
    vec(ctx, v, [0, 0], p, alpha(cR, 0.9), 2.2);
    dot(ctx, ...S(v, p), cR, { r: 5.5 });
    const [x, y] = S(v, p);
    const dir = Math.atan2(p[1], p[0]);
    text(ctx, `w${subs(k)}`, x + Math.cos(dir) * 20, y - Math.sin(dir) * 20, { color: cR, size: 15, weight: 700, align: "center", baseline: "middle", halo: true, family: MATHF });
  });
  const h = handleDot(ctx, v, "w", w, cW, hover, true);
  tag(ctx, v, w, `w = ${brC(w, 2)}`, cW);
  return [h];
}

/* ---------- Transformações ---------- */

export function applyF(f: Fz, c: C, z: C): C {
  switch (f) {
    case "mult": return mul(z, c);
    case "soma": return add(z, c);
    case "conj": return conj(z);
    case "quadrado": return sq(z);
    case "inverso": return inv(z);
  }
}

/** Ponto a meio caminho: multiplicação gira e estica aos poucos; as outras andam em linha reta. */
function between(f: Fz, c: C, z: C, t: number): C {
  if (t >= 1) return applyF(f, c, z);
  if (f === "mult") return mul(z, powReal(c, t));
  if (f === "soma") return add(z, scale(c, t));
  const fz = applyF(f, c, z);
  if (!isFiniteC(fz)) return t < 0.001 ? z : [NaN, NaN];
  return add(z, scale(sub(fz, z), t));
}

/** Figuras como listas de linhas (bem amostradas, para as curvas do z² e do 1/z). */
function figureLines(fig: Figure): { pts: C[]; closed: boolean; tone: number }[] {
  const sample = (a: C, b: C, k = 40): C[] => Array.from({ length: k }, (_, i) => add(a, scale(sub(b, a), i / k)));
  if (fig === "circulo") {
    return [{ pts: Array.from({ length: 160 }, (_, i) => add([1.2, 0.6], polar(0.5, (i / 160) * Math.PI * 2))), closed: true, tone: 3 }];
  }
  if (fig === "grade") {
    const out: { pts: C[]; closed: boolean; tone: number }[] = [];
    for (let k = -4; k <= 4; k++) {
      const c = k / 2;
      out.push({ pts: Array.from({ length: 241 }, (_, i) => [c, -2 + (4 * i) / 240] as C), closed: false, tone: 0 });
      out.push({ pts: Array.from({ length: 241 }, (_, i) => [-2 + (4 * i) / 240, c] as C), closed: false, tone: 1 });
    }
    return out;
  }
  const house: C[] = [[0, 0], [1, 0], [1, 1], [0.5, 1.6], [0, 1], [0, 0.55], [0.3, 0.55], [0.3, 0]].map(([x, y]) => [x + 0.3, y + 0.2] as C);
  const pts: C[] = [];
  house.forEach((p, i) => pts.push(...sample(p, house[(i + 1) % house.length])));
  return [{ pts, closed: true, tone: 3 }];
}

function strokeBroken(ctx: CanvasRenderingContext2D, v: Viewport, pts: C[], closed: boolean, color: string, width: number, dash?: number[], fill?: string) {
  const sp = pts.map((p) => (isFiniteC(p) ? S(v, p) : null));
  if (closed && sp.every(Boolean) && fill) poly(ctx, sp as [number, number][], fill);
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = "round";
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  let pen = false;
  const all = closed ? [...sp, sp[0]] : sp;
  let prev: [number, number] | null = null;
  for (const p of all) {
    const far = !p || Math.abs(p[0]) > 2e4 || Math.abs(p[1]) > 2e4;
    if (far || (prev && Math.hypot(p![0] - prev[0], p![1] - prev[1]) > Math.max(v.width, v.height) * 0.6)) { pen = false; prev = far ? null : p; if (!far) { ctx.moveTo(p![0], p![1]); pen = true; } continue; }
    if (pen) ctx.lineTo(p![0], p![1]); else { ctx.moveTo(p![0], p![1]); pen = true; }
    prev = p;
  }
  ctx.stroke();
  ctx.restore();
}

function drawMap(ctx: CanvasRenderingContext2D, v: Viewport, { st, hover, ink }: DrawInput): Handle[] {
  const { f, c, figure, t } = st.tra;
  const cC = ink(P()[5]), cU = ink(P()[7]);
  const tones = [ink(P()[0]), ink(P()[1]), ink(P()[2]), ink(P()[3])];
  if (f === "inverso") circle(ctx, v, 1, alpha(cU, 0.6), [6, 5], 1.6);
  if (f === "conj") seg(ctx, v, [-1e4 / v.scale + v.cx, 0], [1e4 / v.scale + v.cx, 0], alpha(cC, 0.6), 2.4, [10, 6]);
  const lines = figureLines(figure);
  for (const l of lines) strokeBroken(ctx, v, l.pts, l.closed, alpha(figure === "grade" ? tones[l.tone] : theme.text3, figure === "grade" ? 0.22 : 0.9), 1.3, [5, 4]);
  for (const l of lines) {
    const img = l.pts.map((p) => between(f, c, p, t));
    const col = tones[l.tone];
    strokeBroken(ctx, v, img, l.closed, figure === "grade" ? alpha(col, 0.85) : col, figure === "grade" ? 1.6 : 2.2, undefined, figure === "grade" ? undefined : alpha(col, 0.3));
  }
  // Um ponto de referência e o seu caminho
  const ref: C = figure === "circulo" ? [1.7, 0.6] : figure === "grade" ? [1, 1] : [1.3, 1.2];
  const path: [number, number][] = [];
  for (let k = 0; k <= 40; k++) { const p = between(f, c, ref, (t * k) / 40); if (isFiniteC(p)) path.push(S(v, p)); }
  ctx.save(); ctx.strokeStyle = alpha(theme.text, 0.55); ctx.lineWidth = 1.3; ctx.setLineDash([3, 4]);
  ctx.beginPath(); path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
  dot(ctx, ...S(v, ref), theme.text2, { r: 4.5, hollow: true });
  name(ctx, v, ref, "z", theme.text2, 8, -10);
  const fr = between(f, c, ref, t);
  if (isFiniteC(fr)) {
    dot(ctx, ...S(v, fr), theme.text, { r: 4.5 });
    if (t > 0.999) name(ctx, v, fr, "f(z)", theme.text, 8, -10);
  }

  const handles: Handle[] = [];
  if (f === "mult" || f === "soma") {
    vec(ctx, v, [0, 0], c, cC, 2.8);
    handles.push(handleDot(ctx, v, "c", c, cC, hover));
    tag(ctx, v, c, `c = ${brC(c, 2)}`, cC);
  }
  return handles;
}

