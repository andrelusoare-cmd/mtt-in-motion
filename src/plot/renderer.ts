import { formatTick, niceStep, toMathX, toScreenX, toScreenY, type Viewport } from "./viewport";

export interface Curve {
  fn: (x: number) => number;
  color: string;
  width?: number;
}

export function drawScene(ctx: CanvasRenderingContext2D, v: Viewport, curves: Curve[]) {
  ctx.clearRect(0, 0, v.width, v.height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, v.width, v.height);
  drawGrid(ctx, v);
  for (const c of curves) drawFunction(ctx, v, c);
}

function drawGrid(ctx: CanvasRenderingContext2D, v: Viewport) {
  const { major, minor } = niceStep(v.scale);
  const xMin = toMathX(v, 0);
  const xMax = toMathX(v, v.width);
  const yMax = v.cy + v.height / 2 / v.scale;
  const yMin = v.cy - v.height / 2 / v.scale;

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
  lines(minor, "#f1f5f9");
  lines(major, "#dbe3ec");

  // Eixos
  const ax = toScreenX(v, 0);
  const ay = toScreenY(v, 0);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (ax >= 0 && ax <= v.width) { ctx.moveTo(ax, 0); ctx.lineTo(ax, v.height); }
  if (ay >= 0 && ay <= v.height) { ctx.moveTo(0, ay); ctx.lineTo(v.width, ay); }
  ctx.stroke();

  // Rótulos: grudam na borda quando o eixo sai da tela
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillStyle = "#475569";
  const labelY = Math.min(Math.max(ay + 4, 4), v.height - 16);
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let x = Math.ceil(xMin / major) * major; x <= xMax; x += major) {
    if (Math.abs(x) < major * 1e-6) continue;
    const px = toScreenX(v, x);
    const t = formatTick(x, major);
    halo(ctx, t, px, labelY);
  }
  const labelX = Math.min(Math.max(ax - 6, 30), v.width - 6);
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let y = Math.ceil(yMin / major) * major; y <= yMax; y += major) {
    if (Math.abs(y) < major * 1e-6) continue;
    const py = toScreenY(v, y);
    halo(ctx, formatTick(y, major), labelX, py);
  }
  if (ax >= 0 && ax <= v.width && ay >= 0 && ay <= v.height) {
    ctx.textAlign = "right"; ctx.textBaseline = "top";
    halo(ctx, "0", ax - 4, ay + 4);
  }
}

function halo(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 3;
  ctx.strokeText(text, x, y);
  ctx.restore();
  ctx.fillText(text, x, y);
}

/**
 * Amostra 1 ponto por pixel e quebra a linha em descontinuidades
 * (assíntotas de 1/x, tan(x)...) ou fora do domínio (sqrt de negativo).
 */
function drawFunction(ctx: CanvasRenderingContext2D, v: Viewport, c: Curve) {
  ctx.strokeStyle = c.color;
  ctx.lineWidth = c.width ?? 2.5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  let pen = false;
  let prevPy = 0;
  const jump = v.height * 2;
  for (let px = -1; px <= v.width + 1; px += 0.5) {
    let y: number;
    try { y = c.fn(toMathX(v, px)); } catch { y = NaN; }
    if (!Number.isFinite(y)) { pen = false; continue; }
    const py = toScreenY(v, y);
    if (pen && Math.abs(py - prevPy) > jump) pen = false;
    const clamped = Math.max(-jump, Math.min(v.height + jump, py));
    if (pen) ctx.lineTo(px, clamped); else ctx.moveTo(px, clamped);
    pen = true;
    prevPy = py;
  }
  ctx.stroke();
}
