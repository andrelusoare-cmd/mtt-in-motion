import { drawPlane, formatNumber } from "../../plot/renderer";
import { toScreenX, toScreenY, type Viewport } from "../../plot/viewport";
import { theme } from "../../theme/tokens";
import { dist, isPointType, mul, add, type GeoObject, type Resolved, type Vec } from "./model";

export interface DrawState {
  objects: GeoObject[];
  resolved: Map<string, Resolved>;
  hovered: string | null;
  selected: Set<string>;
  /** Objetos escolhidos na construção em andamento. */
  picked: string[];
  preview: Preview | null;
  showGrid: boolean;
  showAxes: boolean;
  showMeasures: boolean;
}

export type Preview =
  | { kind: "linear"; sub: "segment" | "line" | "ray"; p: Vec; q: Vec }
  | { kind: "circle"; c: Vec; r: number }
  | { kind: "polyline"; pts: Vec[]; closeHint: boolean }
  | { kind: "polygon"; pts: Vec[] }
  | { kind: "angle"; a: Vec; v: Vec; c: Vec };

const S = (v: Viewport, p: Vec): Vec => ({ x: toScreenX(v, p.x), y: toScreenY(v, p.y) });

/** Estende a reta pq até as bordas da tela (com folga). */
function clipToScreen(v: Viewport, p: Vec, q: Vec, sub: "line" | "ray" | "segment"): [Vec, Vec] {
  const a = S(v, p), b = S(v, q);
  if (sub === "segment") return [a, b];
  const d = { x: b.x - a.x, y: b.y - a.y };
  const L = Math.hypot(d.x, d.y) || 1;
  const far = (v.width + v.height) * 4;
  const u = { x: (d.x / L) * far, y: (d.y / L) * far };
  return [sub === "ray" ? a : { x: a.x - u.x, y: a.y - u.y }, { x: a.x + u.x, y: a.y + u.y }];
}

function glow(ctx: CanvasRenderingContext2D, color: string, on: boolean) {
  if (on) { ctx.shadowColor = color; ctx.shadowBlur = 14; } else { ctx.shadowBlur = 0; ctx.shadowColor = "transparent"; }
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, opts: { bold?: boolean; size?: number } = {}) {
  ctx.font = `${opts.bold ? 700 : 600} ${opts.size ?? 13}px 'Inter Variable', system-ui, sans-serif`;
  ctx.lineJoin = "round";
  ctx.strokeStyle = theme.plot.bg;
  ctx.lineWidth = 4;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function pill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string) {
  ctx.font = "600 11.5px 'Inter Variable', system-ui, sans-serif";
  const w = ctx.measureText(text).width + 12, h = 20;
  ctx.fillStyle = theme.plot.tooltipBg;
  ctx.strokeStyle = color + "88";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 6);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = theme.text;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 0.5);
}

export function drawGeometry(ctx: CanvasRenderingContext2D, v: Viewport, st: DrawState) {
  drawPlane(ctx, v, { showGrid: st.showGrid, showAxes: st.showAxes });
  const map = new Map(st.objects.map((o) => [o.id, o]));
  const emph = (id: string) => st.hovered === id || st.selected.has(id) || st.picked.includes(id);
  const visible = st.objects.filter((o) => o.visible && st.resolved.has(o.id));

  // Ordem: polígonos → ângulos → circunferências/retas → pontos
  const order = (o: GeoObject) => (o.type === "polygon" ? 0 : o.type === "angle" ? 1 : isPointType(o.type) ? 3 : 2);
  const sorted = [...visible].sort((a, b) => order(a) - order(b));

  for (const o of sorted) {
    const r = st.resolved.get(o.id)!;
    const on = emph(o.id);
    ctx.save();
    switch (r.kind) {
      case "polygon": {
        const pts = r.pts.map((p) => S(v, p));
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.closePath();
        ctx.fillStyle = o.color + (on ? "40" : "26");
        ctx.fill();
        glow(ctx, o.color, on);
        ctx.strokeStyle = o.color;
        ctx.lineWidth = on ? 3 : 2;
        ctx.lineJoin = "round";
        ctx.stroke();
        if (st.showMeasures) {
          glow(ctx, "", false);
          for (let i = 0; i < r.pts.length; i++) {
            const a = r.pts[i], b = r.pts[(i + 1) % r.pts.length];
            const m = S(v, mul(add(a, b), 0.5));
            pill(ctx, formatNumber(dist(a, b), 2), m.x, m.y, o.color);
          }
        }
        break;
      }
      case "angle": drawAngle(ctx, v, r.a, r.v, r.c, o.color, on, o.label); break;
      case "circle": {
        const c = S(v, r.c);
        glow(ctx, o.color, on);
        ctx.strokeStyle = o.color;
        ctx.lineWidth = on ? 3.5 : 2.5;
        ctx.beginPath(); ctx.arc(c.x, c.y, r.r * v.scale, 0, Math.PI * 2); ctx.stroke();
        break;
      }
      case "linear": {
        const [a, b] = clipToScreen(v, r.p, r.q, r.sub);
        glow(ctx, o.color, on);
        ctx.strokeStyle = o.color;
        ctx.lineWidth = on ? 3.5 : 2.5;
        ctx.lineCap = "round";
        if (o.type === "perpendicular" || o.type === "parallel" || o.type === "bisector") ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (st.showMeasures && r.sub === "segment") {
          glow(ctx, "", false);
          const m = S(v, mul(add(r.p, r.q), 0.5));
          pill(ctx, formatNumber(dist(r.p, r.q), 2), m.x, m.y, o.color);
        }
        break;
      }
      case "point": {
        const p = S(v, r.p);
        const free = o.type === "point";
        const rad = on ? 7 : free ? 5.5 : 4.5;
        if (on) {
          ctx.fillStyle = o.color + "33";
          ctx.beginPath(); ctx.arc(p.x, p.y, rad + 7, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = free ? o.color : theme.plot.bg;
        ctx.strokeStyle = free ? theme.plot.bg : o.color;
        ctx.lineWidth = free ? 2 : 2.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (free) {
          ctx.strokeStyle = o.color; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(p.x, p.y, rad + 1.5, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.textAlign = "left"; ctx.textBaseline = "bottom";
        label(ctx, o.label, p.x + 8, p.y - 6, theme.text, { bold: true });
        break;
      }
    }
    ctx.restore();
  }

  if (st.preview) drawPreview(ctx, v, st.preview);
  void map;
}

function drawAngle(ctx: CanvasRenderingContext2D, v: Viewport, a: Vec, vx: Vec, c: Vec, color: string, on: boolean, name?: string) {
  const V = S(v, vx), A = S(v, a), C = S(v, c);
  // Em tela o eixo y é invertido: o sentido anti-horário matemático vira horário
  const a1 = Math.atan2(A.y - V.y, A.x - V.x);
  const a2 = Math.atan2(C.y - V.y, C.x - V.x);
  let sweep = a1 - a2;
  sweep = ((sweep % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const deg = (sweep * 180) / Math.PI;
  const R = Math.min(34, 0.45 * Math.min(Math.hypot(A.x - V.x, A.y - V.y), Math.hypot(C.x - V.x, C.y - V.y)));
  ctx.save();
  glow(ctx, color, on);
  ctx.fillStyle = color + (on ? "55" : "38");
  ctx.strokeStyle = color;
  ctx.lineWidth = on ? 2.5 : 1.8;
  ctx.beginPath();
  if (Math.abs(deg - 90) < 0.05) {
    // Ângulo reto: quadradinho
    const s = R * 0.6;
    const u1 = { x: Math.cos(a1) * s, y: Math.sin(a1) * s }, u2 = { x: Math.cos(a2) * s, y: Math.sin(a2) * s };
    ctx.moveTo(V.x, V.y);
    ctx.lineTo(V.x + u1.x, V.y + u1.y);
    ctx.lineTo(V.x + u1.x + u2.x, V.y + u1.y + u2.y);
    ctx.lineTo(V.x + u2.x, V.y + u2.y);
    ctx.closePath();
  } else {
    ctx.moveTo(V.x, V.y);
    ctx.arc(V.x, V.y, R, a1, a1 - sweep, true);
    ctx.closePath();
  }
  ctx.fill(); ctx.stroke();
  glow(ctx, "", false);
  const mid = a1 - sweep / 2;
  const lx = V.x + Math.cos(mid) * (R + 22), ly = V.y + Math.sin(mid) * (R + 18);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  label(ctx, `${name ? name + " = " : ""}${formatNumber(deg, 1)}°`, lx, ly, color, { size: 12.5 });
  ctx.restore();
}

function drawPreview(ctx: CanvasRenderingContext2D, v: Viewport, p: Preview) {
  ctx.save();
  ctx.strokeStyle = theme.accent;
  ctx.fillStyle = theme.accentSoft;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  switch (p.kind) {
    case "linear": {
      const [a, b] = clipToScreen(v, p.p, p.q, p.sub);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      if (p.sub === "segment") {
        ctx.setLineDash([]);
        const m = S(v, mul(add(p.p, p.q), 0.5));
        pill(ctx, formatNumber(dist(p.p, p.q), 2), m.x, m.y - 16, theme.accent);
      }
      break;
    }
    case "circle": {
      const c = S(v, p.c);
      ctx.beginPath(); ctx.arc(c.x, c.y, p.r * v.scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      pill(ctx, `r = ${formatNumber(p.r, 2)}`, c.x, c.y - 16, theme.accent);
      break;
    }
    case "polyline": case "polygon": {
      const pts = p.pts.map((q) => S(v, q));
      ctx.beginPath();
      pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
      if (p.kind === "polygon") { ctx.closePath(); ctx.fill(); }
      ctx.stroke();
      if (p.kind === "polyline" && p.closeHint) {
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, 11, 0, Math.PI * 2); ctx.stroke();
      }
      break;
    }
    case "angle": ctx.setLineDash([]); drawAngle(ctx, v, p.a, p.v, p.c, theme.accent, true); break;
  }
  ctx.restore();
}
