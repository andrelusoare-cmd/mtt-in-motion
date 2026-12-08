/**
 * Desenho animado do resolvedor. Cada objeto tem um "progresso" de 0 a 1:
 * segmentos crescem, circunferências são traçadas como com compasso,
 * pontos surgem com um pulso e regiões se preenchem aos poucos.
 */
import { drawPlane, formatNumber } from "../../plot/renderer";
import { toScreenX, toScreenY, type Viewport } from "../../plot/viewport";
import { theme } from "../../theme/tokens";
import { add, dist, len, mul, sub, type Vec } from "../geometry/model";
import { colorOf, type Shape } from "./engine";
import type { ScriptObject } from "./script";

export interface SolverDrawState {
  objects: ScriptObject[];
  shapes: Map<string, Shape>;
  /** Progresso de cada objeto visível (0 a 1). Ausente = invisível. */
  reveal: Map<string, number>;
  /** Objetos em destaque; vazio = nenhum destaque. */
  focus: Set<string>;
  /** Fase do pulso de destaque (segundos). */
  time: number;
  hovered: string | null;
  showGrid: boolean;
  showAxes: boolean;
}

const S = (v: Viewport, p: Vec): Vec => ({ x: toScreenX(v, p.x), y: toScreenY(v, p.y) });
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

function textOut(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, size = 14, weight = 700) {
  ctx.font = `${weight} ${size}px 'Inter Variable', system-ui, sans-serif`;
  ctx.lineJoin = "round";
  ctx.strokeStyle = theme.plot.bg;
  ctx.lineWidth = 4;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function pill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string) {
  ctx.font = "600 12.5px 'Inter Variable', system-ui, sans-serif";
  const w = ctx.measureText(text).width + 14, h = 22;
  ctx.fillStyle = theme.plot.tooltipBg;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = theme.text;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 0.5);
}

/** Corta uma reta/semirreta nas bordas da tela. */
function screenLine(v: Viewport, s: Extract<Shape, { kind: "linear" }>): [Vec, Vec] {
  const a = S(v, s.p), b = S(v, s.q);
  if (s.sub === "segment") return [a, b];
  const d = sub(b, a), L = len(d) || 1, far = (v.width + v.height) * 3;
  const u = mul(d, far / L);
  return [s.sub === "ray" ? a : sub(a, u), add(a, u)];
}

const SUB = "₀₁₂₃₄₅₆₇₈₉";
/** "O1" vira "O₁", como no caderno. */
const subscript = (s: string) => (/^[A-Za-zα-ω]+'*\d+$/.test(s) ? s.replace(/\d/g, (d) => SUB[+d]) : s);

/** Rótulo do objeto (padrão: o id, só para pontos). */
const labelOf = (o: ScriptObject) =>
  subscript(o.label !== undefined ? o.label : ["point", "midpoint", "along", "polar", "intersection", "foot", "reflect", "rotate", "center"].includes(o.type) ? o.id : "");

export function drawSolver(ctx: CanvasRenderingContext2D, v: Viewport, st: SolverDrawState) {
  drawPlane(ctx, v, { showGrid: st.showGrid, showAxes: st.showAxes });
  const pulse = 0.5 + 0.5 * Math.sin(st.time * 4);
  const order = (s: Shape) => (s.kind === "polygon" ? 0 : s.kind === "angle" ? 1 : s.kind === "point" ? 4 : s.kind === "text" || s.kind === "measure" ? 5 : 2);
  const list = st.objects
    .map((o, i) => ({ o, i, s: st.shapes.get(o.id), k: st.reveal.get(o.id) }))
    .filter((x): x is { o: ScriptObject; i: number; s: Shape; k: number } => !!x.s && x.k !== undefined && x.k > 0)
    .sort((a, b) => order(a.s) - order(b.s));

  // Pontos que já têm rótulo desenhado, para afastar os textos
  for (const { o, i, s, k } of list) {
    const color = colorOf(o, s.kind === "point" ? (o.type === "point" ? 0 : 3) : [1, 2, 4, 5, 6][i % 5]);
    const focused = st.focus.has(o.id) || st.hovered === o.id;
    const dim = st.focus.size > 0 && !focused;
    const t = ease(k);
    ctx.save();
    ctx.globalAlpha = dim ? (s.kind === "point" ? 0.6 : 0.28) : 1;
    if (focused) { ctx.shadowColor = color; ctx.shadowBlur = 10 + 10 * pulse; }
    const width = focused ? 3.6 : 2.4;
    ctx.setLineDash(o.dashed ? [8, 7] : []);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    switch (s.kind) {
      case "linear": {
        const [a, b] = screenLine(v, s);
        // Segmento cresce de A para B; retas crescem do meio para as pontas
        const from = s.sub === "segment" || s.sub === "ray" ? a : mul(add(a, b), 0.5);
        const p0 = s.sub === "line" ? add(from, mul(sub(a, from), t)) : a;
        const p1 = add(from, mul(sub(b, from), t));
        ctx.strokeStyle = color; ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        const lab = labelOf(o);
        if (lab && t > 0.9 && s.sub === "segment") {
          const m = S(v, mul(add(s.p, s.q), 0.5)), d = sub(b, a), n = mul({ x: -d.y, y: d.x }, 14 / (len(d) || 1));
          ctx.shadowBlur = 0; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          textOut(ctx, lab, m.x + n.x, m.y + n.y, color, 14, 600);
        }
        break;
      }
      case "circle": case "arc": {
        const c = S(v, s.c), r = s.r * v.scale;
        ctx.strokeStyle = color; ctx.lineWidth = width;
        ctx.beginPath();
        if (s.kind === "circle") {
          ctx.arc(c.x, c.y, r, 0, -Math.PI * 2 * t, true);
        } else {
          let span = s.a1 - s.a0;
          span = ((span % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
          ctx.arc(c.x, c.y, r, -s.a0, -(s.a0 + span * t), true);
        }
        ctx.stroke();
        if (t < 1 && s.kind === "circle") {
          // "Compasso": raio que gira enquanto a circunferência é traçada
          const ang = -Math.PI * 2 * t;
          ctx.globalAlpha *= 0.6; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + r * Math.cos(ang), c.y + r * Math.sin(ang)); ctx.stroke();
        }
        const lab = labelOf(o);
        if (lab && t > 0.9) { ctx.shadowBlur = 0; ctx.textAlign = "left"; textOut(ctx, lab, c.x + r * 0.72 + 6, c.y - r * 0.72 - 6, color, 14, 600); }
        break;
      }
      case "polygon": {
        const pts = s.pts.map((p) => S(v, p));
        ctx.beginPath();
        pts.forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.closePath();
        ctx.globalAlpha *= t;
        if (s.fill) { ctx.fillStyle = color + (focused ? Math.round(0x22 + 0x22 * pulse).toString(16) : "24"); ctx.fill(); }
        ctx.strokeStyle = color; ctx.lineWidth = width;
        ctx.stroke();
        break;
      }
      case "angle": drawAngle(ctx, v, s, color, focused, o, t); break;
      case "measure": {
        const a = S(v, s.p), b = S(v, s.q), d = sub(b, a), L = len(d) || 1;
        const n = mul({ x: d.y, y: -d.x }, 1 / L);
        const off = 22;
        const A = add(a, mul(n, off)), B = add(a, add(mul(n, off), mul(d, t)));
        ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.globalAlpha *= 0.9;
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
        for (const [P, Q] of [[a, A], [add(a, mul(d, t)), B]]) { ctx.beginPath(); ctx.moveTo(P.x + n.x * 6, P.y + n.y * 6); ctx.lineTo(Q.x + n.x * 6, Q.y + n.y * 6); ctx.stroke(); }
        if (t > 0.8 && o.type === "measure") {
          const m = add(mul(add(A, B), 0.5), mul(n, 4));
          ctx.shadowBlur = 0;
          pill(ctx, o.text ?? formatNumber(dist(s.p, s.q), 3), m.x, m.y, color);
        }
        break;
      }
      case "ticks": {
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.globalAlpha *= t;
        for (const [p, q] of s.segs) {
          const a = S(v, p), b = S(v, q), m = mul(add(a, b), 0.5), d = sub(b, a), L = len(d) || 1;
          const u = mul(d, 1 / L), n = { x: -u.y, y: u.x };
          for (let j = 0; j < s.count; j++) {
            const c = add(m, mul(u, (j - (s.count - 1) / 2) * 6));
            ctx.beginPath(); ctx.moveTo(c.x - n.x * 7, c.y - n.y * 7); ctx.lineTo(c.x + n.x * 7, c.y + n.y * 7); ctx.stroke();
          }
        }
        break;
      }
      case "text": {
        const p = S(v, s.p);
        ctx.globalAlpha *= t; ctx.shadowBlur = 0; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        textOut(ctx, o.type === "text" ? o.text : "", p.x, p.y, color, 14, 600);
        break;
      }
      case "point": {
        const p = S(v, s.p);
        const free = !!o.free;
        // Surge com um pequeno "estouro" (passa um pouco do tamanho e volta)
        const pop = k < 1 ? 1 + 0.6 * Math.sin(Math.PI * Math.min(1, k * 1.2)) : 1;
        const rad = (focused ? 6.5 : 5) * pop * Math.min(1, k * 2);
        if (focused) { ctx.fillStyle = color + "33"; ctx.beginPath(); ctx.arc(p.x, p.y, rad + 6 + 4 * pulse, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = free ? color : theme.plot.bg;
        ctx.strokeStyle = free ? theme.plot.bg : color;
        ctx.lineWidth = free ? 2 : 2.5;
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (free) { ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, rad + 1.5, 0, Math.PI * 2); ctx.stroke(); }
        const lab = labelOf(o);
        if (lab) {
          ctx.shadowBlur = 0; ctx.globalAlpha *= Math.min(1, k * 1.5);
          ctx.textAlign = "left"; ctx.textBaseline = "bottom";
          textOut(ctx, lab, p.x + 8, p.y - 6, theme.text, 15);
        }
        break;
      }
    }
    ctx.restore();
  }
}

function drawAngle(ctx: CanvasRenderingContext2D, v: Viewport, s: Extract<Shape, { kind: "angle" }>, color: string, on: boolean, o: ScriptObject, t: number) {
  const V = S(v, s.v), A = S(v, s.a), C = S(v, s.c);
  let a1 = Math.atan2(A.y - V.y, A.x - V.x), a2 = Math.atan2(C.y - V.y, C.x - V.x);
  let sweep = ((a2 - a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
  if (sweep > Math.PI) { [a1, a2] = [a2, a1]; sweep = 2 * Math.PI - sweep; }
  const R = Math.min(36, 0.42 * Math.min(dist(A, V), dist(C, V)));
  ctx.fillStyle = color + (on ? "55" : "33");
  ctx.strokeStyle = color;
  ctx.lineWidth = on ? 2.4 : 1.8;
  ctx.beginPath();
  if (Math.abs(s.deg - 90) < 0.05) {
    const q = R * 0.55 * t;
    const u1 = { x: Math.cos(a1) * q, y: Math.sin(a1) * q }, u2 = { x: Math.cos(a2) * q, y: Math.sin(a2) * q };
    ctx.moveTo(V.x, V.y); ctx.lineTo(V.x + u1.x, V.y + u1.y); ctx.lineTo(V.x + u1.x + u2.x, V.y + u1.y + u2.y); ctx.lineTo(V.x + u2.x, V.y + u2.y);
    ctx.closePath();
  } else {
    ctx.moveTo(V.x, V.y);
    ctx.arc(V.x, V.y, R, a1, a1 + sweep * t);
    ctx.closePath();
  }
  ctx.fill(); ctx.stroke();
  const mode = o.type === "angle" ? o.show ?? "value" : "none";
  if (mode === "none" || t < 0.8) return;
  const name = o.label ?? "";
  const value = `${formatNumber(s.deg, 1)}°`;
  const text = mode === "label" ? name : mode === "both" && name ? `${name} = ${value}` : value;
  if (!text) return;
  const mid = a1 + sweep / 2;
  ctx.shadowBlur = 0;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  textOut(ctx, text, V.x + Math.cos(mid) * (R + 20), V.y + Math.sin(mid) * (R + 16), color, 13, 600);
}
