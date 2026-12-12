/**
 * Desenho de um quadro da animação no Canvas 2D.
 * A tela da cena mede 8 unidades de altura (14,2 de largura em 16:9), com a origem no centro
 * e y para cima. No vídeo vertical a cena ocupa a faixa do meio, com título em cima e legenda embaixo.
 */
import {
  BG, INK, axesById, layoutState, axesToUnits, colorOf, ev, fn, interpolate, mixColor, stateAt, toUnits,
  type AxesObj, type Obj, type ObjState, type Scene, type SceneState,
} from "./engine";
import { cssFont, itemKey, layoutTex, readingOrder, type Item, type Layout } from "./tex";

export type Format = "horizontal" | "vertical";

export interface Frame {
  W: number;
  H: number;
  /** Pixels por unidade. */
  k: number;
  /** Origem da cena, em pixels. */
  ox: number;
  oy: number;
  format: Format;
}

/** Largura da cena (em unidades) que precisa caber no vídeo vertical. */
const VERTICAL_UNITS = 12;

export function frameFor(W: number, H: number, format: Format): Frame {
  if (format === "vertical") return { W, H, k: W / VERTICAL_UNITS, ox: W / 2, oy: H * 0.48, format };
  return { W, H, k: H / 8, ox: W / 2, oy: H / 2, format };
}

type P = [number, number];
type Align = "center" | "left" | "right";

const YELLOW = "#f4d345";

export function renderScene(ctx: CanvasRenderingContext2D, scene: Scene, t: number, f: Frame, opts: { layout?: boolean } = {}) {
  const s = opts.layout ? layoutState(scene) : stateAt(scene, t);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, f.W, f.H);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const o of scene.objects) {
    const st = s.objs.get(o.id)!;
    if (st.opacity <= 0.001) continue;
    if (st.shown <= 0 && !st.morph) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, st.opacity);
    try {
      drawObj(ctx, scene, o, st, s, f);
    } catch {
      // Um objeto com dados ruins não derruba a cena inteira
    }
    ctx.restore();
  }
  if (f.format === "vertical") drawTitle(ctx, scene, f);
  if (s.caption) drawCaption(ctx, s.caption.text, s.caption.alpha, f);
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Ferramentas                                                         */
/* ------------------------------------------------------------------ */

export const px = (f: Frame, u: P): P => [f.ox + u[0] * f.k, f.oy - u[1] * f.k];

function polyLength(pts: P[]): number {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}

/** Desenha uma fração `frac` do comprimento total das poligonais (o traço "nascendo"). Devolve a ponta. */
function strokePartial(ctx: CanvasRenderingContext2D, polys: P[][], frac: number): { end: P; dir: P } | null {
  const total = polys.reduce((s, p) => s + polyLength(p), 0);
  let left = total * Math.min(1, Math.max(0, frac));
  let tip: { end: P; dir: P } | null = null;
  ctx.beginPath();
  for (const pts of polys) {
    if (left <= 0 || pts.length < 2) break;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const seg = Math.hypot(x1 - x0, y1 - y0);
      if (seg >= left) {
        const u = seg > 0 ? left / seg : 0;
        const end: P = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
        ctx.lineTo(end[0], end[1]);
        tip = { end, dir: [x1 - x0, y1 - y0] };
        left = 0;
        break;
      }
      ctx.lineTo(x1, y1);
      left -= seg;
      tip = { end: [x1, y1], dir: [x1 - x0, y1 - y0] };
    }
  }
  ctx.stroke();
  return tip;
}

function arrowHead(ctx: CanvasRenderingContext2D, at: P, dir: P, size: number) {
  const L = Math.hypot(dir[0], dir[1]) || 1;
  const ux = dir[0] / L, uy = dir[1] / L;
  ctx.beginPath();
  ctx.moveTo(at[0] + ux * size * 0.35, at[1] + uy * size * 0.35);
  ctx.lineTo(at[0] - ux * size + -uy * size * 0.5, at[1] - uy * size + ux * size * 0.5);
  ctx.lineTo(at[0] - ux * size - -uy * size * 0.5, at[1] - uy * size - ux * size * 0.5);
  ctx.closePath();
  ctx.fill();
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function objColor(o: Obj, st: ObjState, fallback = INK): string {
  const base = colorOf(st.color ?? o.color, fallback);
  return st.flash > 0 ? mixColor(base, YELLOW, st.flash) : base;
}

/** Pontos da curva y = f(x) nos eixos, quebrando onde sai da janela ou não existe. */
function curve(ax: AxesObj, expr: string, a: number, b: number, params: Record<string, number>, f: Frame, dx = 0, dy = 0): P[][] {
  const fx = fn(expr);
  const [y0, y1] = ax.y;
  const N = 360;
  const out: P[][] = [];
  let cur: P[] = [];
  let prev: [number, number] | null = null;
  const push = (x: number, y: number) => {
    const u = axesToUnits(ax, x, y);
    cur.push(px(f, [u[0] + dx, u[1] + dy]));
  };
  for (let i = 0; i <= N; i++) {
    const x = a + ((b - a) * i) / N;
    const y = fx(x, params);
    const ok = Number.isFinite(y) && y >= y0 && y <= y1;
    if (ok) {
      // Entrando na janela: completa até a borda
      if (!cur.length && prev && Number.isFinite(prev[1])) {
        const edge = prev[1] > y1 ? y1 : y0;
        const u = (edge - prev[1]) / (y - prev[1]);
        if (u >= 0 && u <= 1) push(prev[0] + (x - prev[0]) * u, edge);
      }
      push(x, y);
    } else if (cur.length) {
      if (prev && Number.isFinite(y)) {
        const edge = y > y1 ? y1 : y0;
        const u = (edge - prev[1]) / (y - prev[1]);
        if (u >= 0 && u <= 1) push(prev[0] + (x - prev[0]) * u, edge);
      }
      out.push(cur);
      cur = [];
    }
    prev = [x, y];
  }
  if (cur.length) out.push(cur);
  return out;
}

/* ------------------------------------------------------------------ */
/* Objetos                                                             */
/* ------------------------------------------------------------------ */

function drawObj(ctx: CanvasRenderingContext2D, scene: Scene, o: Obj, st: ObjState, s: SceneState, f: Frame) {
  const params = s.params;
  const k = f.k;
  const color = objColor(o, st);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  const pt = (p: [string | number, string | number]): P => {
    const u = toUnits(scene, o.on, p, params);
    return px(f, [u[0] + st.dx, u[1] + st.dy]);
  };
  switch (o.kind) {
    case "axes": return drawAxes(ctx, o, st, f);
    case "graph": {
      const ax = axesById(scene, o.on);
      if (!ax) return;
      const a = ev(o.from, params, ax.x[0]), b = ev(o.to, params, ax.x[1]);
      if (!(b > a)) return;
      ctx.lineWidth = (o.width ?? 0.045) * k;
      if (o.dashed) ctx.setLineDash([0.14 * k, 0.1 * k]);
      strokePartial(ctx, curve(ax, o.expr, a, b, params, f, st.dx, st.dy), st.shown);
      return;
    }
    case "dot": {
      const c = pt(o.at);
      const r = (o.r ?? 0.08) * k * (1 + 0.6 * st.flash) * (st.how === "fade" ? 1 : ease01(st.shown));
      ctx.beginPath();
      ctx.arc(c[0], c[1], Math.max(0, r), 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    case "line": {
      const a = pt(o.from), b = pt(o.to);
      ctx.lineWidth = (o.width ?? 0.04) * k;
      if (o.dashed) ctx.setLineDash([0.12 * k, 0.1 * k]);
      const tip = strokePartial(ctx, [[a, b]], st.shown);
      ctx.setLineDash([]);
      if (o.arrow && tip && Math.hypot(b[0] - a[0], b[1] - a[1]) > 2) arrowHead(ctx, tip.end, [b[0] - a[0], b[1] - a[1]], 0.22 * k);
      return;
    }
    case "circle": {
      const c = pt(o.center);
      const ax = axesById(scene, o.on);
      const r = ev(o.r, params, 1) * (ax ? (ax.size ?? [10, 6])[0] / (ax.x[1] - ax.x[0]) : 1) * k;
      const pts: P[] = [];
      for (let i = 0; i <= 120; i++) {
        const th = (i / 120) * Math.PI * 2;
        pts.push([c[0] + r * Math.cos(th), c[1] - r * Math.sin(th)]);
      }
      fillShape(ctx, pts, o.fill ?? 0, st, color);
      ctx.lineWidth = 0.04 * k;
      strokePartial(ctx, [pts], st.shown);
      return;
    }
    case "polygon": {
      const pts = o.points.map(pt);
      if (pts.length < 2) return;
      fillShape(ctx, pts, o.fill ?? 0, st, color);
      ctx.lineWidth = 0.04 * k;
      strokePartial(ctx, [[...pts, pts[0]]], st.shown);
      return;
    }
    case "area": {
      const ax = axesById(scene, o.on);
      if (!ax) return;
      const a = ev(o.from, params), b0 = ev(o.to, params);
      const b = a + (b0 - a) * (st.how === "fade" ? 1 : st.shown);
      if (!(b > a)) return;
      const fx = fn(o.expr);
      const clampY = (y: number) => Math.min(ax.y[1], Math.max(ax.y[0], Number.isFinite(y) ? y : 0));
      const base = clampY(0);
      const pts: P[] = [px(f, add(axesToUnits(ax, a, base), st))];
      for (let i = 0; i <= 160; i++) {
        const x = a + ((b - a) * i) / 160;
        pts.push(px(f, add(axesToUnits(ax, x, clampY(fx(x, params))), st)));
      }
      pts.push(px(f, add(axesToUnits(ax, b, base), st)));
      ctx.globalAlpha *= o.fill ?? 0.45;
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
      ctx.fill();
      return;
    }
    case "riemann": {
      const ax = axesById(scene, o.on);
      if (!ax) return;
      const a = ev(o.from, params), b = ev(o.to, params);
      const n = Math.max(1, Math.min(400, Math.round(ev(o.n, params, 4))));
      const w = (b - a) / n;
      const fx = fn(o.expr);
      const c2 = colorOf(o.color2 ?? "verde");
      const shownRects = st.how === "fade" ? n : st.shown * n;
      for (let i = 0; i < n; i++) {
        const grow = clamp01(shownRects - i);
        if (grow <= 0) break;
        const x = a + i * w;
        const y = fx(x, params);
        if (!Number.isFinite(y)) continue;
        const yy = Math.min(ax.y[1], Math.max(ax.y[0], y)) * ease01(grow);
        const p0 = px(f, add(axesToUnits(ax, x, 0), st)), p1 = px(f, add(axesToUnits(ax, x + w, yy), st));
        const col = n > 1 ? mixColor(color, c2, i / (n - 1)) : color;
        ctx.fillStyle = col;
        ctx.globalAlpha = st.opacity * 0.7;
        ctx.fillRect(Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.abs(p1[0] - p0[0]), Math.abs(p1[1] - p0[1]));
        if (n <= 80) {
          ctx.globalAlpha = st.opacity;
          ctx.strokeStyle = BG;
          ctx.lineWidth = Math.max(1, 0.02 * k);
          ctx.strokeRect(Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.abs(p1[0] - p0[0]), Math.abs(p1[1] - p0[1]));
        }
      }
      return;
    }
    case "tex": {
      const at = toUnits(scene, o.on, o.at ?? [0, 0], params);
      const size = o.size ?? 0.8;
      const origin = px(f, [at[0] + st.dx, at[1] + st.dy]);
      const align = o.align ?? "center";
      if (st.morph) {
        const m = st.morph;
        const A = layoutTex(interpolate(m.fromTex, params), { text: o.text });
        const B = layoutTex(interpolate(m.toTex, params), { text: m.toText });
        drawMorph(ctx, A, B, {
          from: origin, to: [origin[0] + m.toDx * k, origin[1] - m.toDy * k],
          fromSize: size * k, toSize: m.toSize * k, align, toAlign: m.toAlign,
          fromColor: color, toColor: colorOf(m.toColor), p: m.p,
        });
        return;
      }
      const L = layoutTex(interpolate(st.tex ?? o.tex, params), { text: o.text });
      const scale = 1 + 0.2 * st.flash;
      drawTex(ctx, L, origin, size * k * scale, align, color, st.how === "write" ? st.shown : 1);
      return;
    }
  }
}

const add = (u: [number, number], st: ObjState): P => [u[0] + st.dx, u[1] + st.dy];
const ease01 = (v: number) => { const u = clamp01(v); return u * u * (3 - 2 * u); };

function fillShape(ctx: CanvasRenderingContext2D, pts: P[], fill: number, st: ObjState, color: string) {
  if (fill <= 0) return;
  const a = st.how === "fade" ? 1 : clamp01((st.shown - 0.6) / 0.4);
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= fill * a;
  ctx.fillStyle = color;
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAxes(ctx: CanvasRenderingContext2D, ax: AxesObj, st: ObjState, f: Frame) {
  const k = f.k;
  const p = st.how === "fade" ? 1 : st.shown;
  const [x0, x1, xs] = ax.x, [y0, y1, ys] = ax.y;
  const ox = Math.min(x1, Math.max(x0, 0)), oy = Math.min(y1, Math.max(y0, 0));
  const U = (x: number, y: number) => px(f, add(axesToUnits(ax, x, y), st));
  const color = colorOf(st.color ?? ax.color, "#bbbbbb");
  // Malha de fundo
  if (ax.grid) {
    ctx.save();
    ctx.strokeStyle = "#29abca";
    ctx.globalAlpha *= 0.32;
    ctx.lineWidth = Math.max(1, 0.015 * k);
    const lines: P[][] = [];
    if (xs > 0) for (let x = Math.ceil(x0 / xs) * xs; x <= x1 + 1e-9; x += xs) lines.push([U(x, y0), U(x, y1)]);
    if (ys > 0) for (let y = Math.ceil(y0 / ys) * ys; y <= y1 + 1e-9; y += ys) lines.push([U(x0, y), U(x1, y)]);
    lines.forEach((l) => strokePartial(ctx, [l], p));
    ctx.restore();
  }
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 0.03 * k;
  const tx = strokePartial(ctx, [[U(x0, oy), U(x1, oy)]], p);
  const ty = strokePartial(ctx, [[U(ox, y0), U(ox, y1)]], p);
  if (p > 0.05) {
    if (tx) arrowHead(ctx, tx.end, tx.dir, 0.18 * k);
    if (ty) arrowHead(ctx, ty.end, ty.dir, 0.18 * k);
  }
  const a = clamp01((p - 0.4) / 0.6);
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.lineWidth = 0.025 * k;
  const tick = 0.08 * k;
  const numbers = ax.numbers ?? true;
  ctx.font = `${0.3 * k}px KaTeX_Main`;
  const label = (v: number) => (Math.abs(v) < 1e-9 ? "0" : Number(v.toFixed(3)).toString().replace(".", ",").replace("-", "−"));
  const fewX = Math.max(1, Math.ceil(((x1 - x0) / (xs || 1)) / 14));
  const fewY = Math.max(1, Math.ceil(((y1 - y0) / (ys || 1)) / 10));
  if (xs > 0) {
    let i = 0;
    for (let x = Math.ceil(x0 / xs) * xs; x < x1 - 1e-9; x += xs, i++) {
      if (Math.abs(x - ox) < 1e-9) continue;
      const [cx, cy] = U(x, oy);
      ctx.beginPath(); ctx.moveTo(cx, cy - tick); ctx.lineTo(cx, cy + tick); ctx.stroke();
      if (numbers && i % fewX === 0) {
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.fillText(label(x), cx, cy + tick * 1.6);
      }
    }
  }
  if (ys > 0) {
    let i = 0;
    for (let y = Math.ceil(y0 / ys) * ys; y < y1 - 1e-9; y += ys, i++) {
      if (Math.abs(y - oy) < 1e-9) continue;
      const [cx, cy] = U(ox, y);
      ctx.beginPath(); ctx.moveTo(cx - tick, cy); ctx.lineTo(cx + tick, cy); ctx.stroke();
      if (numbers && i % fewY === 0) {
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.fillText(label(y), cx - tick * 1.8, cy);
      }
    }
  }
  if (ax.labels) {
    const [lx, ly] = ax.labels;
    const ex = U(x1, oy), ey = U(ox, y1);
    if (lx) drawTex(ctx, layoutTex(lx), [ex[0] + 0.1 * k, ex[1] + 0.45 * k], 0.5 * k, "left", color, 1);
    if (ly) drawTex(ctx, layoutTex(ly), [ey[0] + 0.3 * k, ey[1] + 0.05 * k], 0.5 * k, "left", color, 1);
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Fórmulas                                                            */
/* ------------------------------------------------------------------ */

/** Canto da linha de base da fórmula para o alinhamento pedido, centrada na vertical. */
function baseOf(L: Layout, origin: P, size: number, align: "center" | "left" | "right"): P {
  const w = L.w * size;
  const x = align === "center" ? origin[0] - w / 2 : align === "right" ? origin[0] - w : origin[0];
  return [x, origin[1] + ((L.h - L.d) / 2) * size];
}

function paintItem(ctx: CanvasRenderingContext2D, it: Item, base: P, size: number, color: string, q = 1) {
  const c = it.kind === "glyph" ? colorOf(it.color || undefined, color) : colorOf(it.color || undefined, color);
  if (it.kind === "path") {
    ctx.strokeStyle = c;
    ctx.lineWidth = Math.max(1, it.width * size);
    strokePartial(ctx, [it.pts.map(([x, y]) => [base[0] + x * size, base[1] + y * size] as P)], q);
    return;
  }
  const fs = it.size * size;
  ctx.font = cssFont(it, fs);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const x = base[0] + it.x * size, y = base[1] + it.y * size;
  const draw = (fnc: "fill" | "stroke") => {
    if (it.sy && it.sy !== 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, it.sy);
      if (fnc === "fill") ctx.fillText(it.ch, 0, 0); else ctx.strokeText(it.ch, 0, 0);
      ctx.restore();
    } else if (fnc === "fill") ctx.fillText(it.ch, x, y);
    else ctx.strokeText(it.ch, x, y);
  };
  if (q >= 1) {
    ctx.fillStyle = c;
    draw("fill");
    return;
  }
  // Escrever: primeiro o contorno do símbolo vai sendo traçado, depois ele se preenche
  const L = fs * 3.2;
  ctx.save();
  ctx.strokeStyle = c;
  ctx.lineWidth = Math.max(1, fs * 0.025);
  ctx.setLineDash([L * clamp01(q / 0.7), L]);
  draw("stroke");
  ctx.restore();
  const fa = clamp01((q - 0.45) / 0.55);
  if (fa > 0) {
    ctx.save();
    ctx.globalAlpha *= fa;
    ctx.fillStyle = c;
    draw("fill");
    ctx.restore();
  }
}

export function drawTex(ctx: CanvasRenderingContext2D, L: Layout, origin: P, size: number, align: "center" | "left" | "right", color: string, shown: number) {
  const base = baseOf(L, origin, size, align);
  if (shown >= 1) {
    for (const it of L.items) paintItem(ctx, it, base, size, color);
    return;
  }
  const items = readingOrder(L.items);
  const n = items.length;
  if (!n) return;
  // Cada símbolo tem sua janela de tempo, com sobreposição (um começa antes do anterior acabar)
  const win = Math.min(1, 4 / (n + 3));
  items.forEach((it, i) => {
    const start = n > 1 ? (i / (n - 1)) * (1 - win) : 0;
    const q = clamp01((shown - start) / win);
    if (q > 0) paintItem(ctx, it, base, size, color, q);
  });
}

interface MorphOpts {
  from: P; to: P; fromSize: number; toSize: number; align: Align; toAlign: Align;
  fromColor: string; toColor: string; p: number;
}

/** Transforma uma fórmula em outra: símbolos iguais deslizam para o novo lugar, os outros somem/aparecem. */
function drawMorph(ctx: CanvasRenderingContext2D, A: Layout, B: Layout, o: MorphOpts) {
  const ba = baseOf(A, o.from, o.fromSize, o.align), bb = baseOf(B, o.to, o.toSize, o.toAlign);
  const ia = readingOrder(A.items), ib = readingOrder(B.items);
  const used = new Set<number>();
  const pairs: [Item, Item][] = [];
  const onlyB: Item[] = [];
  for (const b of ib) {
    const key = itemKey(b);
    const j = ia.findIndex((a, i) => !used.has(i) && itemKey(a) === key);
    if (j >= 0) { used.add(j); pairs.push([ia[j], b]); } else onlyB.push(b);
  }
  const onlyA = ia.filter((_, i) => !used.has(i));
  const p = o.p;
  const lerp = (a: number, b: number) => a + (b - a) * p;
  const color = mixColor(o.fromColor, o.toColor, p);
  // Os que somem
  ctx.save();
  ctx.globalAlpha *= clamp01(1 - p * 2);
  for (const it of onlyA) paintItem(ctx, it, ba, o.fromSize, o.fromColor);
  ctx.restore();
  // Os que aparecem
  ctx.save();
  ctx.globalAlpha *= clamp01((p - 0.5) * 2);
  for (const it of onlyB) paintItem(ctx, it, bb, o.toSize, o.toColor);
  ctx.restore();
  // Os que se movem: posição absoluta interpolada
  for (const [a, b] of pairs) {
    const ca = a.kind === "glyph" && a.color ? colorOf(a.color) : o.fromColor;
    const cb = b.kind === "glyph" && b.color ? colorOf(b.color) : o.toColor;
    const c = a.color || b.color ? mixColor(ca, cb, p) : color;
    if (a.kind === "glyph" && b.kind === "glyph") {
      const ax = ba[0] + a.x * o.fromSize, ay = ba[1] + a.y * o.fromSize;
      const bx = bb[0] + b.x * o.toSize, by = bb[1] + b.y * o.toSize;
      const size = lerp(a.size * o.fromSize, b.size * o.toSize);
      const it: Item = { ...b, x: lerp(ax, bx) / size, y: lerp(ay, by) / size, size: 1, sy: lerp(a.sy ?? 1, b.sy ?? 1), color: undefined };
      // paintItem multiplica por `size`; a base é (0, 0) em pixels
      ctx.save();
      paintItem(ctx, it, [0, 0], size, c);
      ctx.restore();
    } else if (a.kind === "path" && b.kind === "path") {
      const pa = a.pts.map(([x, y]) => [ba[0] + x * o.fromSize, ba[1] + y * o.fromSize] as P);
      const pb = b.pts.map(([x, y]) => [bb[0] + x * o.toSize, bb[1] + y * o.toSize] as P);
      const n = Math.max(pa.length, pb.length);
      const pts: P[] = [];
      for (let i = 0; i < n; i++) {
        const A1 = pa[Math.min(i, pa.length - 1)], B1 = pb[Math.min(i, pb.length - 1)];
        pts.push([lerp(A1[0], B1[0]), lerp(A1[1], B1[1])]);
      }
      ctx.strokeStyle = c;
      ctx.lineWidth = Math.max(1, lerp(a.width * o.fromSize, b.width * o.toSize));
      strokePartial(ctx, [pts], 1);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Título (vídeo vertical) e legenda                                   */
/* ------------------------------------------------------------------ */

function drawTitle(ctx: CanvasRenderingContext2D, scene: Scene, f: Frame) {
  const top = f.oy - 4 * f.k;
  if (scene.title) {
    const L = layoutTex(scene.title, { text: true });
    const size = Math.min(f.W * 0.075, (f.W * 0.88) / Math.max(1, L.w));
    drawTex(ctx, L, [f.W / 2, top - size * 1.6 - (scene.subtitle ? size * 0.7 : 0)], size, "center", INK, 1);
  }
  if (scene.subtitle) {
    const L = layoutTex(scene.subtitle, { text: true });
    const size = Math.min(f.W * 0.042, (f.W * 0.88) / Math.max(1, L.w));
    drawTex(ctx, L, [f.W / 2, top - size * 1.2], size, "center", "#9aa0aa", 1);
  }
}

function drawCaption(ctx: CanvasRenderingContext2D, text: string, alpha: number, f: Frame) {
  if (alpha <= 0) return;
  const vertical = f.format === "vertical";
  // Quebra a legenda em linhas que caibam na largura
  const maxW = vertical ? f.W * 0.86 : f.W * 0.8;
  const size = vertical ? f.W * 0.05 : f.k * 0.42;
  const lines = wrap(text, size, maxW);
  if (!lines.length) return;
  const lh = size * 1.35;
  const y0 = vertical ? f.oy + 4 * f.k + size * 2.2 : f.H - f.k * 0.55 - (lines.length - 1) * lh;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (!vertical) {
    const wMax = Math.max(...lines.map((l) => l.w * size));
    ctx.fillStyle = "rgba(12,13,16,0.72)";
    ctx.fillRect(f.W / 2 - wMax / 2 - size * 0.6, y0 - size * 0.95, wMax + size * 1.2, lh * lines.length + size * 0.3);
  }
  lines.forEach((l, i) => drawTex(ctx, l, [f.W / 2, y0 + i * lh], size, "center", INK, 1));
  ctx.restore();

}

/** Quebra o texto (com $fórmulas$) em linhas de no máximo maxW pixels. */
function wrap(text: string, size: number, maxW: number): Layout[] {
  // Palavra = trecho sem espaços; uma $fórmula$ grudada na pontuação ("$x$,") fica junto dela
  const words = text.match(/(?:\$[^$]*\$|[^\s$]+)+/g) ?? [];
  const lines: Layout[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && layoutTex(next, { text: true }).w * size > maxW) {
      lines.push(layoutTex(cur, { text: true }));
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(layoutTex(cur, { text: true }));
  return lines;
}
