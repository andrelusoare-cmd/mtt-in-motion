/**
 * Lousa: o professor escreve, desenha setas e destaca por cima de qualquer aba.
 * Os traços ficam em pixels a partir do centro da área do gráfico: como os gráficos
 * também ficam centrados e mantêm a escala, a marca em volta de uma raiz continua
 * na raiz quando a janela muda (editor, apresentação, projetor).
 * Um passo de roteiro pode guardar a sua lousa, que se desenha sozinha quando o passo abre.
 */
import { useSyncExternalStore } from "react";

export type StrokeKind = "pen" | "marker" | "line" | "arrow";
export interface InkStroke { kind: StrokeKind; color: string; width: number; /** x0, y0, x1, y1... em pixels a partir do centro */ pts: number[] }
export interface InkText { kind: "text"; color: string; size: number; x: number; y: number; text: string }
export type InkItem = InkStroke | InkText;

/** Fundo da lousa: transparente (escreve sobre a aba), quadro liso ou quadriculado. */
export type BoardBg = "none" | "plain" | "grid";
export interface Board { items: InkItem[]; bg?: BoardBg }

export type Tool = "mouse" | "pen" | "marker" | "arrow" | "line" | "text" | "laser" | "eraser";

export const INK_COLORS = ["#eceef2", "#6ee7c8", "#ffc145", "#ff6b8b", "#7c9cff"];
export const INK_COLOR_NAMES = ["Giz branco", "Menta", "Amarelo", "Rosa", "Azul"];
export const PEN_SIZES = [2.5, 4.5, 8];
export const TEXT_SIZES = [20, 28, 40];

/** Quem guarda a lousa atual (o editor de roteiros guarda no passo aberto). */
export interface BoardOwner { label: string; onChange: (b: Board) => void }

interface State {
  open: boolean;
  tool: Tool;
  color: string;
  size: 0 | 1 | 2;
  bg: BoardBg;
  items: InkItem[];
  /** Itens a partir deste índice se desenham sozinhos (animação ao abrir um passo). */
  anim: { from: number; start: number } | null;
  owner: BoardOwner | null;
  past: InkItem[][];
  future: InkItem[][];
  /** A lousa abriu sozinha (passo com lousa): fecha sozinha no passo sem lousa. */
  auto: boolean;
}

let state: State = {
  open: false, tool: "pen", color: INK_COLORS[0], size: 1, bg: "none", items: [], anim: null, owner: null, past: [], future: [], auto: false,
};
const listeners = new Set<() => void>();

function set(p: Partial<State>, notifyOwner = false) {
  state = { ...state, ...p };
  listeners.forEach((l) => l());
  if (notifyOwner) state.owner?.onChange(snapshot());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const get = () => state;
export function useBoard(): State { return useSyncExternalStore(subscribe, get, get); }
export const boardState = get;

export const isEmpty = (b?: Board | null) => !b || (!b.items.length && (b.bg ?? "none") === "none");

function snapshot(): Board {
  return { items: state.items, ...(state.bg !== "none" ? { bg: state.bg } : {}) };
}

function commit(items: InkItem[]) {
  set({ items, past: [...state.past.slice(-80), state.items], future: [], anim: null }, true);
}

export const board = {
  open(on = true) {
    // Abrir a lousa já com uma ferramenta de escrita; fechar volta ao mouse
    set({ open: on, tool: on && state.tool === "mouse" ? "pen" : state.tool, auto: false });
  },
  toggle() { board.open(!state.open); },
  tool(t: Tool) { set({ tool: t, open: true, auto: false }); },
  color(c: string) { set({ color: c, tool: state.tool === "mouse" || state.tool === "eraser" || state.tool === "laser" ? "pen" : state.tool }); },
  size(s: 0 | 1 | 2) { set({ size: s }); },
  bg(bg: BoardBg) { set({ bg, open: true }, true); },
  add(item: InkItem) { commit([...state.items, item]); },
  replace(i: number, item: InkItem | null) {
    const items = item ? state.items.map((x, k) => (k === i ? item : x)) : state.items.filter((_, k) => k !== i);
    commit(items);
  },
  undo() {
    if (!state.past.length) return;
    set({ items: state.past[state.past.length - 1], past: state.past.slice(0, -1), future: [state.items, ...state.future], anim: null }, true);
  },
  redo() {
    if (!state.future.length) return;
    set({ items: state.future[0], future: state.future.slice(1), past: [...state.past, state.items], anim: null }, true);
  },
  clear() {
    if (!state.items.length && state.bg === "none") return;
    set({ items: [], bg: "none", past: [...state.past, state.items], future: [], anim: null }, true);
  },
  /** Troca a lousa inteira (passo aberto). `animateFrom`: itens a partir daí se desenham sozinhos. */
  load(b: Board | null | undefined, o: { owner?: BoardOwner | null; animateFrom?: number; show?: boolean } = {}) {
    const items = b?.items ?? [];
    const from = o.animateFrom ?? -1;
    const has = !isEmpty(b);
    // Passo com lousa: abre sozinha no "mouse" (dá para mexer no gráfico); passo sem lousa: fecha se abriu sozinha
    const autoOpen = !!o.show && has && !state.open;
    const autoClose = !has && state.auto && (o.show || o.owner === null);
    set({
      items, bg: b?.bg ?? "none", past: [], future: [],
      owner: o.owner === undefined ? state.owner : o.owner,
      anim: from >= 0 && from < items.length ? { from, start: performance.now() } : null,
      open: autoOpen ? true : autoClose ? false : state.open,
      tool: autoOpen ? "mouse" : state.tool,
      auto: autoOpen ? true : autoClose ? false : state.auto,
    });
  },
  finishAnim() { if (state.anim) set({ anim: null }); },
  snapshot,
};

/* ------------------------------------------------------------------ */
/* Geometria e desenho                                                 */
/* ------------------------------------------------------------------ */

const round = (v: number) => Math.round(v * 10) / 10;
/** Ponto da tela → coordenadas da lousa (a partir do centro). */
export const norm = (x: number, y: number, w: number, h: number) => [round(x - w / 2), round(y - h / 2)];
/** Coordenadas da lousa → ponto da tela. */
export const sx = (v: number, w: number) => v + w / 2;
export const sy = (v: number, h: number) => v + h / 2;

/** Comprimento (em pixels da tela) de um traço: base da animação. */
export function strokeLength(s: InkStroke) {
  let len = 0;
  for (let i = 2; i < s.pts.length; i += 2) len += Math.hypot(s.pts[i] - s.pts[i - 2], s.pts[i + 1] - s.pts[i - 1]);
  return len;
}

/** Comprimento "de leitura" de cada item (texto conta como um traço curto). */
export const itemLength = (it: InkItem) => (it.kind === "text" ? 220 : Math.max(30, strokeLength(it)));

/** Velocidade da animação: rápida, e nunca passa de ~3 s para a lousa inteira. */
export function animSpeed(items: InkItem[], from: number) {
  let total = 0;
  for (let i = from; i < items.length; i++) total += itemLength(items[i]);
  return Math.max(650, total / 3);
}

/** Desenha um traço; `limit` (pixels) corta o traço no meio, para a animação. */
export function drawStroke(ctx: CanvasRenderingContext2D, s: InkStroke, w: number, h: number, limit = Infinity) {
  const P: [number, number][] = [];
  for (let i = 0; i < s.pts.length; i += 2) P.push([sx(s.pts[i], w), sy(s.pts[i + 1], h)]);
  if (!P.length) return;
  // Corta no comprimento pedido
  if (limit < Infinity) {
    let acc = 0;
    for (let i = 1; i < P.length; i++) {
      const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      if (acc + d >= limit) {
        const t = d ? (limit - acc) / d : 0;
        P.splice(i + 1);
        P[i] = [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t];
        break;
      }
      acc += d;
    }
  }
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = s.color;
  ctx.fillStyle = s.color;
  const marker = s.kind === "marker";
  ctx.globalAlpha = marker ? 0.32 : 1;
  ctx.lineWidth = marker ? s.width * 4.5 : s.width;
  if (P.length === 1) {
    ctx.beginPath();
    ctx.arc(P[0][0], P[0][1], ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(P[0][0], P[0][1]);
  if (s.kind === "pen" || s.kind === "marker") {
    // Curva suave pelos pontos médios
    for (let i = 1; i < P.length - 1; i++) {
      const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2;
      ctx.quadraticCurveTo(P[i][0], P[i][1], mx, my);
    }
    ctx.lineTo(P[P.length - 1][0], P[P.length - 1][1]);
  } else {
    ctx.lineTo(P[P.length - 1][0], P[P.length - 1][1]);
  }
  ctx.stroke();
  if (s.kind === "arrow") {
    const [x0, y0] = P[P.length - 2], [x1, y1] = P[P.length - 1];
    const a = Math.atan2(y1 - y0, x1 - x0);
    const L = 10 + s.width * 2.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - L * Math.cos(a - 0.45), y1 - L * Math.sin(a - 0.45));
    ctx.lineTo(x1 - L * Math.cos(a + 0.45), y1 - L * Math.sin(a + 0.45));
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Distância (pixels) de um ponto a um traço: usada pela borracha. */
export function distToStroke(s: InkStroke, x: number, y: number, w: number, h: number) {
  let best = Infinity;
  const n = s.pts.length / 2;
  if (n === 1) return Math.hypot(sx(s.pts[0], w) - x, sy(s.pts[1], h) - y);
  for (let i = 1; i < n; i++) {
    const ax = sx(s.pts[2 * i - 2], w), ay = sy(s.pts[2 * i - 1], h), bx = sx(s.pts[2 * i], w), by = sy(s.pts[2 * i + 1], h);
    const dx = bx - ax, dy = by - ay;
    const L2 = dx * dx + dy * dy;
    const t = L2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)) : 0;
    best = Math.min(best, Math.hypot(ax + t * dx - x, ay + t * dy - y));
  }
  return best;
}

/** Desenha o fundo de quadro (liso ou quadriculado). */
export function drawBg(ctx: CanvasRenderingContext2D, bg: BoardBg, w: number, h: number) {
  if (bg === "none") return;
  ctx.fillStyle = "#14191c";
  ctx.fillRect(0, 0, w, h);
  if (bg === "grid") {
    ctx.strokeStyle = "rgba(255,255,255,0.055)";
    ctx.lineWidth = 1;
    const g = 32;
    ctx.beginPath();
    for (let x = g; x < w; x += g) { ctx.moveTo(Math.round(x) + 0.5, 0); ctx.lineTo(Math.round(x) + 0.5, h); }
    for (let y = g; y < h; y += g) { ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(w, Math.round(y) + 0.5); }
    ctx.stroke();
  }
}

/* ------------------------------------------------------------------ */
/* Validação (arquivos .mttaula)                                       */
/* ------------------------------------------------------------------ */

const num = (v: unknown) => typeof v === "number" && Number.isFinite(v);
const color = (v: unknown) => (typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v) ? v : INK_COLORS[0]);

export function sanitizeBoard(v: unknown): Board | undefined {
  if (!v || typeof v !== "object") return undefined;
  const o = v as Record<string, unknown>;
  const items: InkItem[] = [];
  for (const it of Array.isArray(o.items) ? o.items.slice(0, 2000) : []) {
    if (!it || typeof it !== "object") continue;
    const x = it as Record<string, unknown>;
    if (x.kind === "text" && typeof x.text === "string" && num(x.x) && num(x.y)) {
      items.push({ kind: "text", text: x.text.slice(0, 2000), x: x.x as number, y: x.y as number, color: color(x.color), size: num(x.size) ? Math.max(10, Math.min(96, x.size as number)) : TEXT_SIZES[1] });
    } else if ((x.kind === "pen" || x.kind === "marker" || x.kind === "line" || x.kind === "arrow") && Array.isArray(x.pts)) {
      const pts = (x.pts.filter(num) as number[]).slice(0, 20000).map((v) => Math.max(-20000, Math.min(20000, v)));
      if (pts.length >= 2 && pts.length % 2 === 0) items.push({ kind: x.kind, pts, color: color(x.color), width: num(x.width) ? Math.max(1, Math.min(40, x.width as number)) : PEN_SIZES[1] });
    }
  }
  const bg: BoardBg = o.bg === "plain" || o.bg === "grid" ? o.bg : "none";
  const b: Board = { items, ...(bg !== "none" ? { bg } : {}) };
  return isEmpty(b) ? undefined : b;
}

/** Quantos itens do começo as duas lousas têm iguais (para animar só o que é novo). */
export function sharedPrefix(a: InkItem[], b: InkItem[]) {
  let i = 0;
  while (i < a.length && i < b.length && JSON.stringify(a[i]) === JSON.stringify(b[i])) i++;
  return i;
}

export function describeBoard(b?: Board) {
  if (isEmpty(b)) return "";
  const strokes = b!.items.filter((i) => i.kind !== "text").length;
  const texts = b!.items.length - strokes;
  const parts = [
    strokes ? `${strokes} ${strokes === 1 ? "traço" : "traços"}` : "",
    texts ? `${texts} ${texts === 1 ? "texto" : "textos"}` : "",
    b!.bg === "plain" ? "quadro liso" : b!.bg === "grid" ? "quadro quadriculado" : "",
  ].filter(Boolean);
  return parts.join(" · ");
}
