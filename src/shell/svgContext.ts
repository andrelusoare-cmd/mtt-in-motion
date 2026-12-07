/**
 * Um "contexto de canvas" que, em vez de pintar pixels, grava SVG.
 * Implementa o subconjunto da API do Canvas 2D usado pelos renderizadores do app
 * (src/plot/renderer.ts e src/modules/geometry/draw.ts), assim a mesma função de
 * desenho gera tanto o PNG quanto um SVG vetorial, que fica nítido em qualquer
 * tamanho e pode ser editado no Word, Inkscape etc.
 */

type Matrix = [number, number, number, number, number, number];

interface State {
  fillStyle: string;
  strokeStyle: string;
  lineWidth: number;
  lineCap: CanvasLineCap;
  lineJoin: CanvasLineJoin;
  lineDash: number[];
  font: string;
  textAlign: CanvasTextAlign;
  textBaseline: CanvasTextBaseline;
  globalAlpha: number;
  m: Matrix;
}

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];
const n = (x: number) => (Math.abs(x) < 1e-9 ? "0" : String(Math.round(x * 100) / 100));
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Converte cores do canvas (#rgb, #rrggbbaa, rgba()) para cor + opacidade aceitas por qualquer leitor de SVG. */
function paint(c: string): { color: string; opacity: number } {
  const s = c.trim().toLowerCase();
  if (s === "transparent" || s === "none" || s === "") return { color: "none", opacity: 0 };
  let m = /^#([0-9a-f]{8})$/.exec(s);
  if (m) return { color: "#" + m[1].slice(0, 6), opacity: parseInt(m[1].slice(6), 16) / 255 };
  m = /^#([0-9a-f]{4})$/.exec(s);
  if (m) return { color: "#" + m[1].slice(0, 3), opacity: parseInt(m[1][3] + m[1][3], 16) / 255 };
  m = /^rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)$/.exec(s);
  if (m) return { color: `rgb(${m[1]},${m[2]},${m[3]})`, opacity: Number(m[4]) };
  return { color: c, opacity: 1 };
}

function parseFont(font: string) {
  const m = /^\s*((?:italic|oblique|normal)\s+)?((?:bold|bolder|lighter|normal|\d{3})\s+)?([\d.]+)px\s+(.+)$/i.exec(font);
  if (!m) return { style: "normal", weight: "normal", size: 10, family: "sans-serif" };
  return { style: (m[1] ?? "normal").trim(), weight: (m[2] ?? "normal").trim(), size: Number(m[3]), family: m[4].replace(/"/g, "'") };
}

export class SvgContext {
  private parts: string[] = [];
  private d: string[] = [];
  private cur: [number, number] | null = null;
  private start: [number, number] | null = null;
  private st: State = {
    fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, lineCap: "butt", lineJoin: "miter", lineDash: [],
    font: "10px sans-serif", textAlign: "start", textBaseline: "alphabetic", globalAlpha: 1, m: [...IDENTITY],
  };
  private stack: State[] = [];
  private measurer = document.createElement("canvas").getContext("2d")!;
  readonly width: number;
  readonly height: number;
  // Sombras são ignoradas no SVG (só enfeitam a tela)
  shadowColor = "transparent";
  shadowBlur = 0;
  shadowOffsetX = 0;
  shadowOffsetY = 0;
  lineDashOffset = 0;
  miterLimit = 10;
  imageSmoothingEnabled = true;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  /** Visto pelos renderizadores como um CanvasRenderingContext2D comum. */
  asContext(): CanvasRenderingContext2D {
    return new Proxy(this, {
      get(target, prop, receiver) {
        if (prop in target) {
          const v = Reflect.get(target, prop, receiver);
          return typeof v === "function" ? v.bind(target) : v;
        }
        // Método que o SVG não precisa reproduzir: ignora em vez de quebrar a exportação
        return () => undefined;
      },
      set(target, prop, value) {
        return Reflect.set(target, prop, value);
      },
    }) as unknown as CanvasRenderingContext2D;
  }

  toString(background?: string): string {
    const bg = background ? `<rect width="100%" height="100%" fill="${esc(background)}"/>` : "";
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}">\n${bg}${this.parts.join("\n")}\n</svg>\n`;
  }

  // ---------- Estado ----------
  get fillStyle() { return this.st.fillStyle; }
  set fillStyle(v: string) { this.st.fillStyle = String(v); }
  get strokeStyle() { return this.st.strokeStyle; }
  set strokeStyle(v: string) { this.st.strokeStyle = String(v); }
  get lineWidth() { return this.st.lineWidth; }
  set lineWidth(v: number) { this.st.lineWidth = v; }
  get lineCap() { return this.st.lineCap; }
  set lineCap(v: CanvasLineCap) { this.st.lineCap = v; }
  get lineJoin() { return this.st.lineJoin; }
  set lineJoin(v: CanvasLineJoin) { this.st.lineJoin = v; }
  get font() { return this.st.font; }
  set font(v: string) { this.st.font = v; }
  get textAlign() { return this.st.textAlign; }
  set textAlign(v: CanvasTextAlign) { this.st.textAlign = v; }
  get textBaseline() { return this.st.textBaseline; }
  set textBaseline(v: CanvasTextBaseline) { this.st.textBaseline = v; }
  get globalAlpha() { return this.st.globalAlpha; }
  set globalAlpha(v: number) { this.st.globalAlpha = v; }

  save() { this.stack.push({ ...this.st, lineDash: [...this.st.lineDash], m: [...this.st.m] as Matrix }); }
  restore() { const s = this.stack.pop(); if (s) this.st = s; }
  setLineDash(d: number[]) { this.st.lineDash = [...d]; }
  getLineDash() { return [...this.st.lineDash]; }

  // ---------- Transformações ----------
  setTransform(a: number | DOMMatrix2DInit = 1, b = 0, c = 0, d = 1, e = 0, f = 0) {
    if (typeof a === "object") { const t = a; this.st.m = [t.a ?? 1, t.b ?? 0, t.c ?? 0, t.d ?? 1, t.e ?? 0, t.f ?? 0]; return; }
    this.st.m = [a, b, c, d, e, f];
  }
  resetTransform() { this.st.m = [...IDENTITY]; }
  transform(a: number, b: number, c: number, d: number, e: number, f: number) {
    const [A, B, C, D, E, F] = this.st.m;
    this.st.m = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F];
  }
  translate(x: number, y: number) { this.transform(1, 0, 0, 1, x, y); }
  scale(x: number, y: number) { this.transform(x, 0, 0, y, 0, 0); }
  rotate(t: number) { const c = Math.cos(t), s = Math.sin(t); this.transform(c, s, -s, c, 0, 0); }

  private tp(x: number, y: number): [number, number] {
    const [a, b, c, d, e, f] = this.st.m;
    return [a * x + c * y + e, b * x + d * y + f];
  }
  private get unit() { const [a, b, c, d] = this.st.m; return Math.sqrt(Math.abs(a * d - b * c)) || 1; }

  // ---------- Caminhos ----------
  beginPath() { this.d = []; this.cur = null; this.start = null; }
  moveTo(x: number, y: number) {
    const p = this.tp(x, y);
    this.d.push(`M${n(p[0])} ${n(p[1])}`);
    this.cur = p; this.start = p;
  }
  lineTo(x: number, y: number) {
    if (!this.cur) { this.moveTo(x, y); return; }
    const p = this.tp(x, y);
    this.d.push(`L${n(p[0])} ${n(p[1])}`);
    this.cur = p;
  }
  closePath() {
    if (!this.cur) return;
    this.d.push("Z");
    this.cur = this.start;
  }
  rect(x: number, y: number, w: number, h: number) {
    this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath();
  }
  roundRect(x: number, y: number, w: number, h: number, radii: number | number[] = 0) {
    const r = Math.min(Array.isArray(radii) ? Number(radii[0] ?? 0) : radii, Math.abs(w) / 2, Math.abs(h) / 2);
    if (r <= 0) { this.rect(x, y, w, h); return; }
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
  }
  arc(x: number, y: number, r: number, a0: number, a1: number, ccw = false) {
    const TAU = Math.PI * 2;
    let sweep = ccw ? a0 - a1 : a1 - a0;
    const full = sweep >= TAU - 1e-9;
    if (!full) sweep = ((sweep % TAU) + TAU) % TAU;
    const at = (a: number) => this.tp(x + r * Math.cos(a), y + r * Math.sin(a));
    const p0 = at(a0);
    if (this.cur) this.d.push(`L${n(p0[0])} ${n(p0[1])}`);
    else { this.d.push(`M${n(p0[0])} ${n(p0[1])}`); this.start = p0; }
    const R = n(r * this.unit), flag = ccw ? 0 : 1;
    if (full) {
      // Um círculo inteiro precisa de dois arcos em SVG
      const mid = at(a0 + (ccw ? -Math.PI : Math.PI));
      this.d.push(`A${R} ${R} 0 0 ${flag} ${n(mid[0])} ${n(mid[1])}`, `A${R} ${R} 0 0 ${flag} ${n(p0[0])} ${n(p0[1])}`);
      this.cur = p0;
      return;
    }
    const p1 = at(ccw ? a0 - sweep : a0 + sweep);
    this.d.push(`A${R} ${R} 0 ${sweep > Math.PI ? 1 : 0} ${flag} ${n(p1[0])} ${n(p1[1])}`);
    this.cur = p1;
  }
  ellipse(x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw = false) {
    // Aproximação por segmentos (não é usada hoje pelos renderizadores)
    const steps = 64, TAU = Math.PI * 2;
    let sweep = ccw ? a0 - a1 : a1 - a0;
    if (sweep < TAU) sweep = ((sweep % TAU) + TAU) % TAU;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (ccw ? -1 : 1) * (sweep * i) / steps;
      const ex = rx * Math.cos(a), ey = ry * Math.sin(a);
      const px = x + ex * Math.cos(rot) - ey * Math.sin(rot), py = y + ex * Math.sin(rot) + ey * Math.cos(rot);
      if (i === 0 && !this.cur) this.moveTo(px, py); else this.lineTo(px, py);
    }
  }
  arcTo(x1: number, y1: number, x2: number, y2: number, r: number) {
    if (!this.cur) { this.moveTo(x1, y1); return; }
    // Ponto atual de volta no sistema local (as transformações usadas aqui são só translação/rotação/escala)
    const inv = this.invert();
    const [x0, y0] = inv(this.cur[0], this.cur[1]);
    const v1 = [x0 - x1, y0 - y1], v2 = [x2 - x1, y2 - y1];
    const l1 = Math.hypot(v1[0], v1[1]), l2 = Math.hypot(v2[0], v2[1]);
    if (!l1 || !l2 || !r) { this.lineTo(x1, y1); return; }
    const cos = (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2);
    const ang = Math.acos(Math.max(-1, Math.min(1, cos)));
    if (ang < 1e-6 || Math.abs(ang - Math.PI) < 1e-6) { this.lineTo(x1, y1); return; }
    const t = r / Math.tan(ang / 2);
    const pA = [x1 + (v1[0] / l1) * t, y1 + (v1[1] / l1) * t];
    const pB = [x1 + (v2[0] / l2) * t, y1 + (v2[1] / l2) * t];
    this.lineTo(pA[0], pA[1]);
    const cross = v1[0] * v2[1] - v1[1] * v2[0];
    const end = this.tp(pB[0], pB[1]);
    const R = n(r * this.unit);
    this.d.push(`A${R} ${R} 0 0 ${cross < 0 ? 1 : 0} ${n(end[0])} ${n(end[1])}`);
    this.cur = end;
  }
  private invert() {
    const [a, b, c, d, e, f] = this.st.m;
    const det = a * d - b * c || 1;
    return (x: number, y: number): [number, number] => [(d * (x - e) - c * (y - f)) / det, (-b * (x - e) + a * (y - f)) / det];
  }

  // ---------- Pintura ----------
  private strokeAttrs() {
    const s = this.st, p = paint(s.strokeStyle), u = this.unit;
    const op = p.opacity * s.globalAlpha;
    let a = `fill="none" stroke="${esc(p.color)}" stroke-width="${n(s.lineWidth * u)}"`;
    if (op < 1) a += ` stroke-opacity="${n(op)}"`;
    if (s.lineCap !== "butt") a += ` stroke-linecap="${s.lineCap}"`;
    if (s.lineJoin !== "miter") a += ` stroke-linejoin="${s.lineJoin}"`;
    if (s.lineDash.length) a += ` stroke-dasharray="${s.lineDash.map((x) => n(x * u)).join(" ")}"`;
    return { attrs: a, visible: p.color !== "none" && op > 0 };
  }
  private fillAttrs() {
    const p = paint(this.st.fillStyle), op = p.opacity * this.st.globalAlpha;
    return { attrs: `fill="${esc(p.color)}"${op < 1 ? ` fill-opacity="${n(op)}"` : ""}`, visible: p.color !== "none" && op > 0 };
  }
  fill() {
    const f = this.fillAttrs();
    if (f.visible && this.d.length) this.parts.push(`<path d="${this.d.join("")}" ${f.attrs}/>`);
  }
  stroke() {
    const s = this.strokeAttrs();
    if (s.visible && this.d.length) this.parts.push(`<path d="${this.d.join("")}" ${s.attrs}/>`);
  }
  fillRect(x: number, y: number, w: number, h: number) {
    const saved = [this.d, this.cur, this.start] as const;
    this.beginPath(); this.rect(x, y, w, h); this.fill();
    [this.d, this.cur, this.start] = saved as unknown as [string[], [number, number] | null, [number, number] | null];
  }
  strokeRect(x: number, y: number, w: number, h: number) {
    const saved = [this.d, this.cur, this.start] as const;
    this.beginPath(); this.rect(x, y, w, h); this.stroke();
    [this.d, this.cur, this.start] = saved as unknown as [string[], [number, number] | null, [number, number] | null];
  }
  clearRect() { /* o SVG começa vazio */ }

  // ---------- Texto ----------
  measureText(text: string): TextMetrics {
    this.measurer.font = this.st.font;
    return this.measurer.measureText(text);
  }
  private text(text: string, x: number, y: number, paintAttrs: string) {
    const f = parseFont(this.st.font);
    const anchor = { left: "start", start: "start", center: "middle", right: "end", end: "end" }[this.st.textAlign] ?? "start";
    // Ajuste manual da linha de base (dominant-baseline não é bem suportado por todos os editores)
    const dy = { top: 0.8, hanging: 0.8, middle: 0.35, alphabetic: 0, ideographic: -0.2, bottom: -0.22 }[this.st.textBaseline] ?? 0;
    const [a, b, c, d, e, g] = this.st.m;
    const plain = a === 1 && b === 0 && c === 0 && d === 1;
    const [px, py] = plain ? [x + e, y + g] : [x, y];
    const tr = plain ? "" : ` transform="matrix(${[a, b, c, d, e, g].map(n).join(" ")})"`;
    this.parts.push(
      `<text x="${n(px)}" y="${n(py + dy * f.size)}" font-family="${esc(f.family)}" font-size="${n(f.size)}"` +
      `${f.weight !== "normal" ? ` font-weight="${f.weight}"` : ""}${f.style !== "normal" ? ` font-style="${f.style}"` : ""}` +
      ` text-anchor="${anchor}"${tr} ${paintAttrs}>${esc(text)}</text>`,
    );
  }
  fillText(text: string, x: number, y: number) {
    const f = this.fillAttrs();
    if (f.visible) this.text(text, x, y, f.attrs);
  }
  strokeText(text: string, x: number, y: number) {
    const s = this.strokeAttrs();
    if (s.visible) this.text(text, x, y, s.attrs);
  }
}
