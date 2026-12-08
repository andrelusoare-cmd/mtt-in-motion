/**
 * Ferramentas de desenho comuns aos gráficos da aba Estatística.
 * Só usa a parte da API do Canvas 2D que o exportador de SVG entende
 * (sem gradientes nem recortes), então o mesmo desenho vira PNG, SVG e vídeo.
 */
import { theme } from "../../theme/tokens";

export interface Pen {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Converte uma cor da paleta para o estilo de exportação. */
  ink: (c: string) => string;
  /** Tempo atual, em segundos (animações). */
  t: number;
  /** Valor suavizado: anima a transição entre `target`s sucessivos com a mesma chave. Na exportação devolve o próprio alvo. */
  tw: (key: string, target: number, from?: number) => number;
}

export const FONT = `"Inter Variable", system-ui, -apple-system, "Segoe UI", sans-serif`;
export const MATH = `"Cambria Math", "STIX Two Math", Georgia, serif`;
export const font = (size: number, weight = 500, family = FONT) => `${weight} ${size}px ${family}`;

export const P = () => theme.palette;

/** Cor com transparência (#rrggbb + alfa). */
export function alpha(color: string, a: number): string {
  const m = color.match(/^#([0-9a-f]{6})$/i);
  if (!m) return color;
  return color + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, "0");
}

export function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, o: {
  color?: string; size?: number; weight?: number; align?: CanvasTextAlign; baseline?: CanvasTextBaseline; family?: string; halo?: boolean;
} = {}) {
  ctx.font = font(o.size ?? 12, o.weight ?? 500, o.family);
  ctx.textAlign = o.align ?? "left";
  ctx.textBaseline = o.baseline ?? "alphabetic";
  if (o.halo) {
    ctx.lineJoin = "round";
    ctx.lineWidth = 4;
    ctx.strokeStyle = theme.plot.bg;
    ctx.strokeText(s, x, y);
  }
  ctx.fillStyle = o.color ?? theme.text;
  ctx.fillText(s, x, y);
}

export function textWidth(ctx: CanvasRenderingContext2D, s: string, size = 12, weight = 500, family = FONT) {
  ctx.font = font(size, weight, family);
  return ctx.measureText(s).width;
}

/** Etiqueta com fundo arredondado. */
export function pill(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, color: string, o: { size?: number; align?: "left" | "center" | "right"; solid?: boolean } = {}) {
  const size = o.size ?? 12;
  const w = textWidth(ctx, s, size, 600) + 14, h = size + 9;
  const x0 = o.align === "left" ? x : o.align === "right" ? x - w : x - w / 2;
  ctx.beginPath();
  ctx.roundRect(x0, y - h / 2, w, h, h / 2);
  ctx.fillStyle = o.solid ? color : theme.plot.tooltipBg;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = color;
  ctx.stroke();
  text(ctx, s, x0 + w / 2, y + 0.5, { color: o.solid ? theme.plot.bg : color, size, weight: 600, align: "center", baseline: "middle" });
  return { x0, w, h };
}

/** Marcas "redondas" do eixo entre min e max. */
export function niceTicks(min: number, max: number, approx = 6): number[] {
  if (!(max > min)) return [min];
  const raw = (max - min) / approx;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  const step = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
  const out: number[] = [];
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  return out;
}

export function fillBg(pen: Pen) {
  const { ctx, w, h } = pen;
  ctx.fillStyle = theme.plot.bg;
  ctx.fillRect(0, 0, w, h);
}

/** Linha horizontal da grade com o rótulo à esquerda. */
export function gridY(pen: Pen, y: number, x0: number, x1: number, label: string) {
  const { ctx } = pen;
  ctx.strokeStyle = theme.plot.gridMajor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x0, Math.round(y) + 0.5);
  ctx.lineTo(x1, Math.round(y) + 0.5);
  ctx.stroke();
  text(ctx, label, x0 - 8, y, { color: theme.plot.label, size: 11.5, align: "right", baseline: "middle" });
}

export function axisLine(pen: Pen, x0: number, x1: number, y: number, width = 1.4) {
  const { ctx } = pen;
  ctx.strokeStyle = theme.plot.axis;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x1, y);
  ctx.stroke();
}

/** Título no canto superior esquerdo do gráfico. */
export function header(pen: Pen, title: string, sub?: string) {
  const { ctx } = pen;
  text(ctx, title, 24, 30, { size: 16, weight: 650 });
  if (sub) {
    const w = textWidth(ctx, title, 16, 650);
    text(ctx, sub, 24 + w + 12, 30, { size: 13, color: theme.text3 });
  }
}

/** Caixa de legenda (exportação e vídeo): linhas de texto com um marcador de cor opcional. */
export function legendBox(pen: Pen, lines: { text: string; color?: string }[], place?: { x: number; y: number; scale: number }) {
  if (!lines.length) return;
  const { ctx } = pen;
  const s = place?.scale ?? 1;
  ctx.save();
  ctx.translate(place?.x ?? 16, place?.y ?? 52);
  ctx.scale(s, s);
  const w = Math.max(...lines.map((l) => textWidth(ctx, l.text, 13, 500))) + (lines.some((l) => l.color) ? 40 : 26);
  const h = lines.length * 21 + 14;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 10);
  ctx.fillStyle = alpha(theme.plot.tooltipBg.startsWith("#") ? theme.plot.tooltipBg : "#1a2235", 0.94);
  ctx.fill();
  ctx.strokeStyle = theme.plot.tooltipBorder;
  ctx.lineWidth = 1;
  ctx.stroke();
  lines.forEach((l, i) => {
    const y = 18 + i * 21;
    let x = 13;
    if (l.color) {
      ctx.beginPath();
      ctx.roundRect(x, y - 5, 10, 10, 3);
      ctx.fillStyle = l.color;
      ctx.fill();
      x += 18;
    }
    text(ctx, l.text, x, y, { size: 13, baseline: "middle" });
  });
  ctx.restore();
}

/** Suavizador para as animações de transição (um por gráfico na tela). */
export function makeTweener() {
  const vals = new Map<string, number>();
  let dt = 0;
  const fn = (key: string, target: number, from?: number) => {
    if (!Number.isFinite(target)) return target;
    let cur = vals.get(key);
    if (cur === undefined || !Number.isFinite(cur)) {
      if (from === undefined) { vals.set(key, target); return target; }
      cur = from;
    }
    const k = 1 - Math.exp(-dt * 10);
    const v = Math.abs(target - cur) < 1e-6 * (1 + Math.abs(target)) ? target : cur + (target - cur) * k;
    vals.set(key, v);
    return v;
  };
  fn.frame = (seconds: number) => { dt = Math.min(0.1, seconds); };
  fn.clear = () => vals.clear();
  return fn;
}

export const identity = (_k: string, v: number, _from?: number) => v;
