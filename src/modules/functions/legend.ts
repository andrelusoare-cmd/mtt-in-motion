import { formatNumber, formatPoint } from "../../plot/renderer";
import { toScreenX, toScreenY, type Viewport } from "../../plot/viewport";
import { theme } from "../../theme/tokens";

export interface LegendItem {
  text: string;
  color: string;
  dashed: boolean;
}

/** Quadro com as expressões no canto da imagem exportada (útil na lousa e em provas). */
export function drawLegend(
  ctx: CanvasRenderingContext2D, items: LegendItem[], params: { name: string; value: number }[],
  place: { x: number; y: number; scale: number } = { x: 14, y: 14, scale: 1 },
) {
  const lines = items.filter((i) => i.text.trim());
  const paramText = params.map((p) => `${p.name} = ${formatNumber(p.value, 2)}`).join("    ");
  if (!lines.length && !paramText) return;
  const font = "600 14px 'Inter Variable', system-ui, sans-serif";
  const small = "500 12.5px 'Inter Variable', system-ui, sans-serif";
  const pad = 12, row = 24, swatch = 24, gap = 10;
  ctx.save();
  ctx.translate(place.x, place.y);
  ctx.scale(place.scale, place.scale);
  ctx.font = font;
  let w = Math.max(0, ...lines.map((l) => ctx.measureText(l.text).width + swatch + gap));
  ctx.font = small;
  if (paramText) w = Math.max(w, ctx.measureText(paramText).width);
  const h = lines.length * row + (paramText ? row - 2 : 0);
  const x = 0, y = 0;
  ctx.fillStyle = theme.plot.bg + "ee";
  ctx.strokeStyle = theme.plot.tooltipBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w + pad * 2, h + pad * 2 - 6, 8);
  ctx.fill(); ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  lines.forEach((l, i) => {
    const cy = y + pad + i * row + row / 2 - 3;
    ctx.strokeStyle = l.color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.setLineDash(l.dashed ? [6, 5] : []);
    ctx.beginPath(); ctx.moveTo(x + pad, cy); ctx.lineTo(x + pad + swatch, cy); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = font;
    ctx.fillStyle = theme.text;
    ctx.fillText(l.text, x + pad + swatch + gap, cy);
  });
  if (paramText) {
    ctx.font = small;
    ctx.fillStyle = theme.text2;
    ctx.fillText(paramText, x + pad, y + pad + lines.length * row + row / 2 - 5);
  }
  ctx.restore();
}

/** Coordenadas escritas ao lado de cada ponto marcado. */
export function drawPointLabels(ctx: CanvasRenderingContext2D, v: Viewport, pts: { x: number; y: number; color: string }[]) {
  ctx.save();
  ctx.font = "600 12.5px 'Inter Variable', system-ui, sans-serif";
  ctx.textAlign = "left"; ctx.textBaseline = "bottom";
  ctx.lineJoin = "round";
  for (const p of pts) {
    const sx = toScreenX(v, p.x), sy = toScreenY(v, p.y);
    if (sx < 0 || sx > v.width || sy < 0 || sy > v.height) continue;
    const text = formatPoint(p.x, p.y);
    const w = ctx.measureText(text).width;
    const x = sx + 8 + w > v.width - 4 ? sx - 8 - w : sx + 8;
    ctx.strokeStyle = theme.plot.bg; ctx.lineWidth = 4;
    ctx.strokeText(text, x, sy - 6);
    ctx.fillStyle = p.color;
    ctx.fillText(text, x, sy - 6);
  }
  ctx.restore();
}
