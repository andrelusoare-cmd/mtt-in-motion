import { theme } from "../theme/tokens";
import type { NotablePoint } from "./analysis";
import { formatTick, niceStep, toMathX, toScreenX, toScreenY, type Viewport } from "./viewport";

export interface Curve {
  id: string;
  fn: (x: number) => number;
  color: string;
  dashed?: boolean;
  selected?: boolean;
}

export interface MarkedPoint {
  x: number;
  y: number;
  color: string;
  label?: string;
  /** Ponto em destaque (sob o cursor). */
  active?: boolean;
  kind?: NotablePoint["kind"] | "rastro";
}

export interface SceneOptions {
  showGrid: boolean;
  theme: Theme;
}

export interface Theme {
  bg: string;
  minor: string;
  major: string;
  axis: string;
  label: string;
}

/** Cores do plano lidas do tema atual (pode estar trocado por `withTheme` durante uma exportação). */
export const plotTheme = (): Theme => ({
  bg: theme.plot.bg,
  minor: theme.plot.gridMinor,
  major: theme.plot.gridMajor,
  axis: theme.plot.axis,
  label: theme.plot.label,
});

export const PLOT_THEME: Theme = plotTheme();

export function drawScene(
  ctx: CanvasRenderingContext2D,
  v: Viewport,
  curves: Curve[],
  points: MarkedPoint[],
  opts: SceneOptions,
) {
  const t = opts.theme;
  drawPlane(ctx, v, { showGrid: opts.showGrid, showAxes: true, theme: t });
  // Curvas não selecionadas primeiro, a selecionada por cima
  for (const c of curves) if (!c.selected) drawFunction(ctx, v, c);
  for (const c of curves) if (c.selected) drawFunction(ctx, v, c);
  for (const p of points) drawPoint(ctx, v, p);
  const active = points.find((p) => p.active && p.label);
  if (active) drawTooltip(ctx, v, active);
}

/** Fundo, grade e eixos: base comum para Funções e Geometria. */
export function drawPlane(
  ctx: CanvasRenderingContext2D,
  v: Viewport,
  opts: { showGrid: boolean; showAxes: boolean; theme?: Theme; axisLabels?: [string, string] },
) {
  const t = opts.theme ?? plotTheme();
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, v.width, v.height);
  if (opts.showGrid) drawGrid(ctx, v, t);
  if (opts.showAxes) drawAxes(ctx, v, t, opts.axisLabels);
}

function drawGrid(ctx: CanvasRenderingContext2D, v: Viewport, t: Theme) {
  const { major, minor } = niceStep(v.scale);
  const xMin = toMathX(v, 0), xMax = toMathX(v, v.width);
  const yMax = v.cy + v.height / 2 / v.scale, yMin = v.cy - v.height / 2 / v.scale;
  const lines = (step: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = Math.ceil(xMin / step) * step; x <= xMax; x += step) {
      const px = Math.round(toScreenX(v, x)) + 0.5;
      ctx.moveTo(px, 0); ctx.lineTo(px, v.height);
    }
    for (let y = Math.ceil(yMin / step) * step; y <= yMax; y += step) {
      const py = Math.round(toScreenY(v, y)) + 0.5;
      ctx.moveTo(0, py); ctx.lineTo(v.width, py);
    }
    ctx.stroke();
  };
  lines(minor, t.minor);
  lines(major, t.major);
}

function drawAxes(ctx: CanvasRenderingContext2D, v: Viewport, t: Theme, names: [string, string] = ["x", "y"]) {
  const { major } = niceStep(v.scale);
  const xMin = toMathX(v, 0), xMax = toMathX(v, v.width);
  const yMax = v.cy + v.height / 2 / v.scale, yMin = v.cy - v.height / 2 / v.scale;
  const ax = toScreenX(v, 0), ay = toScreenY(v, 0);
  const axisXVisible = ay >= 0 && ay <= v.height;
  const axisYVisible = ax >= 0 && ax <= v.width;

  ctx.strokeStyle = t.axis;
  ctx.fillStyle = t.axis;
  ctx.lineWidth = 1.5;
  if (axisXVisible) {
    ctx.beginPath(); ctx.moveTo(0, ay); ctx.lineTo(v.width - 2, ay); ctx.stroke();
    arrow(ctx, v.width - 2, ay, 0);
    ctx.font = "italic 600 15px 'Cambria Math', 'STIX Two Math', Georgia, serif";
    ctx.textAlign = "right"; ctx.textBaseline = "bottom";
    ctx.fillText(names[0], v.width - 8, ay - 8);
  }
  if (axisYVisible) {
    ctx.beginPath(); ctx.moveTo(ax, v.height); ctx.lineTo(ax, 2); ctx.stroke();
    arrow(ctx, ax, 2, -Math.PI / 2);
    ctx.font = "italic 600 15px 'Cambria Math', 'STIX Two Math', Georgia, serif";
    ctx.textAlign = "left"; ctx.textBaseline = "top";
    ctx.fillText(names[1], ax + 10, 6);
  }

  ctx.font = "500 11.5px 'Inter Variable', system-ui, sans-serif";
  ctx.fillStyle = t.label;
  const labelY = Math.min(Math.max(ay + 6, 6), v.height - 20);
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (let x = Math.ceil(xMin / major) * major; x <= xMax; x += major) {
    if (Math.abs(x) < major * 1e-6) continue;
    const px = toScreenX(v, x);
    if (px > v.width - 24) continue;
    halo(ctx, formatTick(x, major), px, labelY, t.bg);
  }
  const labelX = Math.min(Math.max(ax - 7, 36), v.width - 8);
  ctx.textAlign = "right"; ctx.textBaseline = "middle";
  for (let y = Math.ceil(yMin / major) * major; y <= yMax; y += major) {
    if (Math.abs(y) < major * 1e-6) continue;
    const py = toScreenY(v, y);
    if (py < 24) continue;
    halo(ctx, formatTick(y, major), labelX, py, t.bg);
  }
  if (axisXVisible && axisYVisible) {
    ctx.textAlign = "right"; ctx.textBaseline = "top";
    halo(ctx, "0", ax - 6, ay + 6, t.bg);
  }
}

function arrow(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-9, -4.5); ctx.lineTo(-9, 4.5); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function halo(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, bg: string) {
  ctx.save();
  ctx.strokeStyle = bg; ctx.lineWidth = 4; ctx.lineJoin = "round";
  ctx.strokeText(text, x, y);
  ctx.restore();
  ctx.fillText(text, x, y);
}

/**
 * Amostra 2 pontos por pixel e quebra a linha em descontinuidades
 * (assíntotas de 1/x, tg(x)...) ou fora do domínio (raiz de negativo).
 */
export function drawFunction(ctx: CanvasRenderingContext2D, v: Viewport, c: Curve) {
  ctx.save();
  ctx.strokeStyle = c.color;
  ctx.lineWidth = c.selected ? 3.5 : 2.5;
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (c.dashed) ctx.setLineDash([10, 8]);
  if (c.selected) { ctx.shadowColor = c.color + "99"; ctx.shadowBlur = 12; }
  ctx.beginPath();
  let pen = false, prevPy = 0;
  const jump = v.height * 2;
  for (let px = -1; px <= v.width + 1; px += 0.5) {
    let y: number;
    try { y = c.fn(toMathX(v, px)); } catch { y = NaN; }
    if (!Number.isFinite(y)) { pen = false; continue; }
    const py = toScreenY(v, y);
    if (pen && Math.abs(py - prevPy) > jump) pen = false;
    const clamped = Math.max(-jump, Math.min(v.height + jump, py));
    if (pen) ctx.lineTo(px, clamped); else ctx.moveTo(px, clamped);
    pen = true; prevPy = py;
  }
  ctx.stroke();
  ctx.restore();
}

function drawPoint(ctx: CanvasRenderingContext2D, v: Viewport, p: MarkedPoint) {
  const sx = toScreenX(v, p.x), sy = toScreenY(v, p.y);
  if (sx < -10 || sx > v.width + 10 || sy < -10 || sy > v.height + 10) return;
  ctx.save();
  const r = p.active ? 6.5 : p.kind === "rastro" ? 5.5 : 4.5;
  if (p.active) {
    ctx.fillStyle = p.color + "33";
    ctx.beginPath(); ctx.arc(sx, sy, r + 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = p.kind === "rastro" ? p.color : theme.plot.bg;
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawTooltip(ctx: CanvasRenderingContext2D, v: Viewport, p: MarkedPoint) {
  const sx = toScreenX(v, p.x), sy = toScreenY(v, p.y);
  const title = p.kind && p.kind !== "rastro" ? p.kind[0].toUpperCase() + p.kind.slice(1) : "";
  ctx.save();
  ctx.font = "600 13px 'Inter Variable', system-ui, sans-serif";
  const w1 = ctx.measureText(p.label!).width;
  ctx.font = "500 11px 'Inter Variable', system-ui, sans-serif";
  const w2 = title ? ctx.measureText(title).width : 0;
  const w = Math.max(w1, w2) + 20, h = title ? 44 : 28;
  let bx = sx + 14, by = sy - h - 12;
  if (bx + w > v.width - 8) bx = sx - w - 14;
  if (by < 8) by = sy + 14;
  ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.fillStyle = theme.plot.tooltipBg;
  roundRect(ctx, bx, by, w, h, 8); ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = theme.plot.tooltipBorder; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = p.color;
  ctx.fillRect(bx, by + 8, 3, h - 16);
  ctx.textAlign = "left"; ctx.textBaseline = "top";
  if (title) {
    ctx.fillStyle = theme.text3;
    ctx.fillText(title, bx + 11, by + 7);
  }
  ctx.font = "600 13px 'Inter Variable', system-ui, sans-serif";
  ctx.fillStyle = theme.text;
  ctx.fillText(p.label!, bx + 11, by + (title ? 23 : 7));
  ctx.restore();
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function formatNumber(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return "—";
  if (Math.abs(n) < 1e-10) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e6 || abs < 1e-4) return n.toExponential(2).replace(".", ",").replace("e+", "e");
  return String(Number(n.toFixed(digits))).replace(".", ",");
}

export const formatPoint = (x: number, y: number) => `(${formatNumber(x)}; ${formatNumber(y)})`;
