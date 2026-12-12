/**
 * Fórmulas desenhadas direto no canvas, com as fontes do KaTeX.
 * O KaTeX só gera HTML; para animar símbolo a símbolo (escrever, transformar uma fórmula em outra)
 * precisamos de cada glifo com a sua posição. Este é um diagramador pequeno de TeX:
 * frações, potências, índices, raízes, \left( \right), \text, \color e os símbolos comuns.
 * Medidas em "em" (1 = tamanho da fonte), com a linha de base em y = 0 e y crescendo para baixo.
 */

export interface Glyph {
  kind: "glyph";
  ch: string;
  /** Família CSS (KaTeX_Main, KaTeX_Math...). */
  font: string;
  italic: boolean;
  x: number;
  y: number;
  size: number;
  /** Esticamento vertical (parênteses de \left \right). */
  sy?: number;
  color?: string;
}

/** Traço reto ou poligonal (barra de fração, sinal de raiz). */
export interface Stroke {
  kind: "path";
  pts: [number, number][];
  width: number;
  color?: string;
  /** Chave para casar traços na transformação (ex.: "frac", "sqrt"). */
  key: string;
}

export type Item = Glyph | Stroke;

export interface Layout {
  w: number;
  /** Altura acima da linha de base (positivo). */
  h: number;
  /** Profundidade abaixo da linha de base (positivo). */
  d: number;
  items: Item[];
}

/* ------------------------------------------------------------------ */
/* Medidas das fontes                                                  */
/* ------------------------------------------------------------------ */

const MAIN = "KaTeX_Main", MATH = "KaTeX_Math", SIZE1 = "KaTeX_Size1", AMS = "KaTeX_AMS";

let measureCtx: CanvasRenderingContext2D | null = null;
const metricCache = new Map<string, { w: number; h: number; d: number }>();

export const cssFont = (g: { font: string; italic: boolean }, px: number) => `${g.italic ? "italic " : ""}${px}px ${g.font}`;

function metrics(ch: string, font: string, italic: boolean) {
  const key = `${font}|${italic ? 1 : 0}|${ch}`;
  let m = metricCache.get(key);
  if (m) return m;
  measureCtx ??= document.createElement("canvas").getContext("2d")!;
  measureCtx.font = cssFont({ font, italic }, 100);
  const t = measureCtx.measureText(ch);
  m = {
    w: t.width / 100 + (italic ? 0.03 : 0),
    h: Math.max(0.45, (t.actualBoundingBoxAscent ?? 70) / 100),
    d: Math.max(0, (t.actualBoundingBoxDescent ?? 0) / 100),
  };
  metricCache.set(key, m);
  return m;
}

/** Carrega as fontes do KaTeX antes de medir (senão as larguras saem da fonte reserva). */
export async function loadTexFonts(): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  await Promise.all([
    document.fonts.load(`100px ${MAIN}`, "x"),
    document.fonts.load(`italic 100px ${MATH}`, "x"),
    document.fonts.load(`100px ${SIZE1}`, "∑"),
    document.fonts.load(`100px ${AMS}`, "ℝ"),
  ]).catch(() => undefined);
  metricCache.clear();
  layoutCache.clear();
}

/* ------------------------------------------------------------------ */
/* Símbolos                                                            */
/* ------------------------------------------------------------------ */

const GREEK: Record<string, string> = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ϵ", varepsilon: "ε", zeta: "ζ", eta: "η", theta: "θ",
  vartheta: "ϑ", iota: "ι", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", rho: "ρ", sigma: "σ",
  tau: "τ", upsilon: "υ", phi: "ϕ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
};
const UPGREEK: Record<string, string> = {
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
};
/** Operadores binários e relações (ganham espaço dos dois lados). */
const BIN: Record<string, string> = { cdot: "⋅", times: "×", div: "÷", pm: "±", mp: "∓", cup: "∪", cap: "∩", circ: "∘" };
const REL: Record<string, string> = {
  le: "≤", leq: "≤", ge: "≥", geq: "≥", neq: "≠", ne: "≠", approx: "≈", equiv: "≡", sim: "∼", cong: "≅",
  to: "→", rightarrow: "→", leftarrow: "←", Rightarrow: "⇒", Leftarrow: "⇐", iff: "⟺", implies: "⟹",
  Leftrightarrow: "⇔", in: "∈", notin: "∉", subset: "⊂", subseteq: "⊆", perp: "⊥", parallel: "∥", mapsto: "↦",
};
const ORD: Record<string, string> = {
  infty: "∞", partial: "∂", nabla: "∇", angle: "∠", triangle: "△", ell: "ℓ", emptyset: "∅", forall: "∀",
  exists: "∃", cdots: "⋯", ldots: "…", dots: "…", degree: "°", prime: "′", "%": "%", "{": "{", "}": "}", "$": "$",
  "#": "#", "&": "&", "_": "_", lbrace: "{", rbrace: "}", langle: "⟨", rangle: "⟩", vert: "|", mid: "|",
};
const BIGOP: Record<string, string> = { sum: "∑", prod: "∏", int: "∫", iint: "∬", oint: "∮" };
const NAMED_FN = new Set(["sin", "cos", "tan", "sen", "tg", "cotg", "cot", "sec", "csc", "cossec", "log", "ln", "exp", "lim", "max", "min", "arcsen", "arccos", "arctg", "det"]);
const SPACES: Record<string, number> = { ",": 0.17, ":": 0.22, ";": 0.28, " ": 0.28, quad: 1, qquad: 2, "!": -0.17 };
const BB: Record<string, string> = { R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ" };

/** Cores que podem ser usadas em \color{...}. */
export const NAMED_COLORS: Record<string, string> = {
  azul: "#58c4dd", amarelo: "#f4d345", verde: "#83c167", vermelho: "#fc6255", roxo: "#9a72ac", laranja: "#ff862f",
  rosa: "#e07ab0", branco: "#ece6e2", cinza: "#888888", turquesa: "#5cd0b3", dourado: "#c78d46", marrom: "#8b5a2b",
  blue: "#58c4dd", yellow: "#f4d345", green: "#83c167", red: "#fc6255", purple: "#9a72ac", orange: "#ff862f",
  pink: "#e07ab0", white: "#ece6e2", gray: "#888888", teal: "#5cd0b3", gold: "#c78d46",
};
export const resolveColor = (c: string | undefined, fallback: string) =>
  !c ? fallback : NAMED_COLORS[c.toLowerCase()] ?? c;

/* ------------------------------------------------------------------ */
/* Diagramação                                                         */
/* ------------------------------------------------------------------ */

interface Ctx { size: number; color?: string; text: boolean }

/** Átomo para o espaçamento: ord, bin (operador), rel (relação), open, close, punct. */
type Cls = "ord" | "bin" | "rel" | "open" | "close" | "punct" | "op";
interface Piece extends Layout { cls: Cls }

const empty = (): Piece => ({ w: 0, h: 0, d: 0, items: [], cls: "ord" });

function glyphPiece(ch: string, font: string, italic: boolean, c: Ctx, cls: Cls = "ord", scale = 1): Piece {
  const size = c.size * scale;
  const m = metrics(ch, font, italic);
  return {
    w: m.w * size, h: m.h * size, d: m.d * size, cls,
    items: [{ kind: "glyph", ch, font, italic, x: 0, y: 0, size, color: c.color }],
  };
}

function shift(items: Item[], dx: number, dy: number): Item[] {
  return items.map((it) =>
    it.kind === "glyph" ? { ...it, x: it.x + dx, y: it.y + dy } : { ...it, pts: it.pts.map(([x, y]) => [x + dx, y + dy] as [number, number]) },
  );
}

/** Junta peças em linha, com o espaçamento do TeX entre operadores. */
function hlist(pieces: Piece[], c: Ctx): Piece {
  const out: Item[] = [];
  let x = 0, h = 0, d = 0;
  let prev: Cls | null = null;
  pieces.forEach((p, i) => {
    let cls = p.cls;
    // Um "-" no começo (ou depois de um operador/abre-parênteses) é sinal, não subtração
    if (cls === "bin" && (prev === null || prev === "bin" || prev === "rel" || prev === "open" || prev === "punct" || prev === "op")) cls = "ord";
    if (cls === "bin" && (i === pieces.length - 1 || pieces[i + 1].cls === "rel" || pieces[i + 1].cls === "close")) cls = "ord";
    if (!c.text && prev) x += gap(prev, cls) * c.size;
    out.push(...shift(p.items, x, 0));
    x += p.w;
    h = Math.max(h, p.h);
    d = Math.max(d, p.d);
    prev = cls;
  });
  return { w: x, h, d, items: out, cls: pieces.length === 1 ? pieces[0].cls : "ord" };
}

function gap(a: Cls, b: Cls): number {
  if (a === "rel" || b === "rel") return 0.28;
  if (a === "bin" || b === "bin") return 0.22;
  if (a === "punct") return 0.17;
  if (a === "op" && b === "ord") return 0.17;
  return 0;
}

class Parser {
  i = 0;
  constructor(private s: string) {}

  peek() { return this.s[this.i]; }
  eof() { return this.i >= this.s.length; }

  /** Começo de \right (e não de \rightarrow). */
  atRight() { return this.s.startsWith("\\right", this.i) && !/[a-zA-Z]/.test(this.s[this.i + 6] ?? ""); }

  skipSpace() { while (this.s[this.i] === " ") this.i++; }

  readCommand(): string {
    this.i++; // barra
    let name = "";
    if (/[a-zA-Z]/.test(this.s[this.i] ?? "")) while (/[a-zA-Z]/.test(this.s[this.i] ?? "")) name += this.s[this.i++];
    else name = this.s[this.i++] ?? "";
    return name;
  }

  /** Texto cru de um grupo {…} (para \text, \color, \mathbb). */
  rawGroup(): string {
    this.skipSpace();
    if (this.s[this.i] !== "{") return this.s[this.i++] ?? "";
    let depth = 0, out = "";
    for (; this.i < this.s.length; this.i++) {
      const ch = this.s[this.i];
      if (ch === "{") { if (depth++ > 0) out += ch; continue; }
      if (ch === "}") { if (--depth === 0) { this.i++; break; } out += ch; continue; }
      out += ch;
    }
    return out;
  }

  /** Um argumento: {…} ou um único átomo. */
  arg(c: Ctx): Piece {
    this.skipSpace();
    if (this.s[this.i] === "{") {
      this.i++;
      const p = this.list(c, "}");
      this.i++;
      return p;
    }
    return this.atom(c) ?? empty();
  }

  list(c: Ctx, end?: string): Piece {
    const pieces: Piece[] = [];
    while (!this.eof() && this.s[this.i] !== end) {
      if (end === undefined && this.s[this.i] === "}") { this.i++; continue; }
      // \right encerra o grupo do \left
      if (end === "\\right" && this.atRight()) break;
      const ch = this.s[this.i];
      if (ch === "^" || ch === "_") {
        const base = pieces.pop() ?? empty();
        pieces.push(this.scripts(base, c));
        continue;
      }
      const a = this.atom(c);
      if (a) pieces.push(a);
    }
    return hlist(pieces, c);
  }

  scripts(base: Piece, c: Ctx): Piece {
    let sup: Piece | null = null, sub: Piece | null = null;
    const small: Ctx = { ...c, size: c.size * (c.size > 0.6 ? 0.7 : 0.85) };
    while (this.s[this.i] === "^" || this.s[this.i] === "_") {
      const k = this.s[this.i++];
      if (k === "^") {
        this.skipSpace();
        // x^\circ e x' viram o símbolo de grau/linha em tamanho normal
        sup = this.arg(small);
      } else sub = this.arg(small);
    }
    const items = [...base.items];
    let w = base.w, h = base.h, d = base.d;
    const x0 = base.w + 0.03 * c.size;
    let sw = 0;
    if (sup) {
      const up = Math.max(base.h - 0.25 * c.size, 0.38 * c.size) + sup.d;
      items.push(...shift(sup.items, x0, -up));
      sw = Math.max(sw, sup.w);
      h = Math.max(h, up + sup.h);
    }
    if (sub) {
      const down = Math.max(0.2 * c.size, base.d + sub.h - 0.35 * c.size);
      items.push(...shift(sub.items, x0 - (base.items.some((it) => it.kind === "glyph" && it.italic) && !sup ? 0.05 * c.size : 0), down));
      sw = Math.max(sw, sub.w);
      d = Math.max(d, down + sub.d);
    }
    w = x0 + sw + 0.03 * c.size;
    return { w, h, d, items, cls: base.cls === "op" ? "op" : "ord" };
  }

  atom(c: Ctx): Piece | null {
    const ch = this.s[this.i];
    if (ch === undefined) return null;
    if (ch === " ") {
      this.i++;
      return c.text ? glyphPiece(" ", MAIN, false, c) : null;
    }
    if (ch === "{") {
      this.i++;
      const p = this.list(c, "}");
      this.i++;
      return { ...p, cls: "ord" };
    }
    if (ch === "}") { this.i++; return null; }
    if (ch === "\\") return this.command(c);
    this.i++;
    if (c.text) return glyphPiece(ch, MAIN, false, c);
    if (ch === "~") return { ...empty(), w: 0.28 * c.size };
    if (/[a-zA-Z]/.test(ch)) return glyphPiece(ch, MATH, true, c);
    if (/[0-9.]/.test(ch)) return glyphPiece(ch, MAIN, false, c);
    if (ch === ",") return glyphPiece(",", MAIN, false, c, this.prevIsDigitComma() ? "ord" : "punct");
    if (ch === "-") return glyphPiece("−", MAIN, false, c, "bin");
    if (ch === "+") return glyphPiece("+", MAIN, false, c, "bin");
    if (ch === "*") return glyphPiece("⋅", MAIN, false, c, "bin");
    if (ch === "=" || ch === "<" || ch === ">") return glyphPiece(ch, MAIN, false, c, "rel");
    if (ch === "(" || ch === "[") return glyphPiece(ch, MAIN, false, c, "open");
    if (ch === ")" || ch === "]") return glyphPiece(ch, MAIN, false, c, "close");
    if (ch === "'") return glyphPiece("′", MAIN, false, c, "ord", 0.9);
    if (ch === ";" || ch === ":") return glyphPiece(ch, MAIN, false, c, "punct");
    if (ch === "|") return glyphPiece("|", MAIN, false, c);
    return glyphPiece(ch, MAIN, false, c);
  }

  /** "2{,}5" ou "2,5": vírgula decimal entre dígitos não ganha espaço. */
  prevIsDigitComma() {
    return /\d/.test(this.s[this.i - 2] ?? "") && /\d/.test(this.s[this.i] ?? "");
  }

  command(c: Ctx): Piece | null {
    const name = this.readCommand();
    if (name in SPACES) return { ...empty(), w: SPACES[name] * c.size };
    if (name in GREEK) return glyphPiece(GREEK[name], MATH, true, c);
    if (name in UPGREEK) return glyphPiece(UPGREEK[name], MAIN, false, c);
    if (name in BIN) return glyphPiece(BIN[name], MAIN, false, c, "bin");
    if (name in REL) return glyphPiece(REL[name], MAIN, false, c, "rel");
    if (name in ORD) return glyphPiece(ORD[name], MAIN, false, c);
    if (name in BIGOP) {
      const p = glyphPiece(BIGOP[name], SIZE1, false, c, "op", name === "int" ? 1.25 : 1.1);
      return p;
    }
    if (NAMED_FN.has(name)) {
      const word = name === "sin" ? "sen" : name === "tan" ? "tg" : name;
      const p = hlist([...word].map((l) => glyphPiece(l, MAIN, false, c)), { ...c, text: true });
      return { ...p, cls: "op" };
    }
    switch (name) {
      case "frac": case "dfrac": case "tfrac": return this.frac(c);
      case "sqrt": return this.sqrt(c);
      case "text": case "textrm": case "mathrm": case "operatorname": case "textbf": case "mathbf": {
        const raw = this.rawGroup();
        const sub = new Parser(raw);
        const p = sub.list({ ...c, text: true });
        return { ...p, cls: name === "operatorname" ? "op" : "ord" };
      }
      case "mathbb": {
        const raw = this.rawGroup();
        return glyphPiece(BB[raw] ?? raw, AMS, false, c);
      }
      case "color": case "textcolor": {
        const col = resolveColor(this.rawGroup(), c.color ?? "");
        return { ...this.arg({ ...c, color: col }), cls: "ord" };
      }
      case "left": return this.leftRight(c);
      case "right": return null;
      case "overline": case "bar": {
        const body = this.arg(c);
        const y = -body.h - 0.08 * c.size;
        return {
          ...body, h: body.h + 0.12 * c.size, cls: "ord",
          items: [...body.items, { kind: "path", pts: [[0, y], [body.w, y]], width: 0.045 * c.size, color: c.color, key: "bar" }],
        };
      }
      case "vec": case "overrightarrow": {
        const body = this.arg(c);
        const y = -body.h - 0.12 * c.size, a = 0.1 * c.size;
        return {
          ...body, h: body.h + 0.2 * c.size, cls: "ord",
          items: [...body.items, { kind: "path", pts: [[0, y], [body.w, y], [body.w - a, y - a * 0.7], [body.w, y], [body.w - a, y + a * 0.7]], width: 0.04 * c.size, color: c.color, key: "vec" }],
        };
      }
      case "displaystyle": case "limits": case "big": case "Big": case "bigl": case "bigr": return null;
      case "\\": return null;
      default:
        // Comando desconhecido: mostra o nome, para a pessoa ver o que não foi entendido
        return hlist([...name].map((l) => glyphPiece(l, MAIN, false, c)), { ...c, text: true });
    }
  }

  frac(c: Ctx): Piece {
    const inner: Ctx = { ...c, size: c.size * (c.size >= 0.99 ? 0.92 : 0.78) };
    const num = this.arg(inner), den = this.arg(inner);
    const t = 0.045 * c.size, axis = 0.25 * c.size, pad = 0.1 * c.size;
    const w = Math.max(num.w, den.w) + 2 * pad;
    const numY = -axis - t / 2 - 0.14 * c.size - num.d;
    const denY = -axis + t / 2 + 0.14 * c.size + den.h;
    return {
      w, h: -numY + num.h, d: denY + den.d, cls: "ord",
      items: [
        ...shift(num.items, (w - num.w) / 2, numY),
        { kind: "path", pts: [[0, -axis], [w, -axis]], width: t, color: c.color, key: "frac" },
        ...shift(den.items, (w - den.w) / 2, denY),
      ],
    };
  }

  sqrt(c: Ctx): Piece {
    let index: Piece | null = null;
    this.skipSpace();
    if (this.s[this.i] === "[") {
      const end = this.s.indexOf("]", this.i);
      const raw = this.s.slice(this.i + 1, end < 0 ? undefined : end);
      this.i = end < 0 ? this.s.length : end + 1;
      index = new Parser(raw).list({ ...c, size: c.size * 0.55 });
    }
    const body = this.arg(c);
    const gapTop = 0.12 * c.size, t = 0.045 * c.size;
    const top = -(body.h + gapTop);
    const bottom = body.d + 0.05 * c.size;
    const lead = 0.55 * c.size;
    const ix = index ? Math.max(0, index.w - 0.25 * c.size) : 0;
    const x0 = ix;
    // Sinal de raiz: pequeno gancho, desce até embaixo, sobe até a barra e segue por cima do radicando
    const sign: [number, number][] = [
      [x0, -0.25 * c.size], [x0 + 0.12 * c.size, -0.32 * c.size], [x0 + 0.28 * c.size, bottom],
      [x0 + lead - 0.05 * c.size, top], [x0 + lead + body.w + 0.08 * c.size, top],
    ];
    const items: Item[] = [{ kind: "path", pts: sign, width: t, color: c.color, key: "sqrt" }, ...shift(body.items, x0 + lead, 0)];
    if (index) items.push(...shift(index.items, 0, -0.45 * c.size - index.d));
    return { w: x0 + lead + body.w + 0.12 * c.size, h: -top + t, d: bottom + t, items, cls: "ord" };
  }

  leftRight(c: Ctx): Piece {
    const open = this.delim();
    const body = this.list(c, "\\right");
    let close = ".";
    if (this.atRight()) { this.i += 6; close = this.delim(); }
    const pieces: Piece[] = [];
    const stretch = (d: string, cls: Cls): Piece | null => {
      if (d === ".") return null;
      const g = glyphPiece(d, MAIN, false, c, cls);
      const need = Math.max(body.h, 0.7 * c.size) + Math.max(body.d, 0.2 * c.size) + 0.1 * c.size;
      const has = g.h + g.d;
      const sy = Math.max(1, need / Math.max(0.1, has));
      if (sy <= 1.05) return g;
      // Estica em torno do eixo matemático
      const axis = 0.25 * c.size;
      const mid = (g.d - g.h) / 2;
      const dy = -axis - mid * sy;
      return {
        ...g, h: g.h * sy - dy, d: g.d * sy + dy,
        items: g.items.map((it) => (it.kind === "glyph" ? { ...it, sy, y: dy } : it)),
      };
    };
    const o = stretch(open, "open"), cl = stretch(close, "close");
    if (o) pieces.push(o);
    pieces.push({ ...body, cls: "ord" });
    if (cl) pieces.push(cl);
    return { ...hlist(pieces, c), cls: "ord" };
  }

  delim(): string {
    this.skipSpace();
    if (this.s[this.i] === "\\") {
      const n = this.readCommand();
      return ({ "{": "{", "}": "}", lbrace: "{", rbrace: "}", langle: "⟨", rangle: "⟩", vert: "|", "|": "‖" } as Record<string, string>)[n] ?? ".";
    }
    return this.s[this.i++] ?? ".";
  }
}

const layoutCache = new Map<string, Layout>();

/** Diagrama uma fórmula TeX (em em, linha de base em 0). `text` = texto comum com $…$ para fórmulas. */
export function layoutTex(tex: string, opts: { text?: boolean } = {}): Layout {
  const key = (opts.text ? "T|" : "M|") + tex;
  const hit = layoutCache.get(key);
  if (hit) return hit;
  let out: Layout;
  try {
    const src = opts.text ? textToTex(tex) : tex;
    const p = new Parser(src).list({ size: 1, text: false });
    out = { w: p.w, h: p.h, d: p.d, items: p.items };
  } catch {
    out = { w: 0, h: 0, d: 0, items: [] };
  }
  if (layoutCache.size > 400) layoutCache.clear();
  layoutCache.set(key, out);
  return out;
}

/** "A área é $x^2$" → "\text{A área é }x^2". */
export function textToTex(s: string): string {
  return s.split(/(\$[^$]*\$)/g).filter(Boolean).map((part) =>
    part.startsWith("$") && part.endsWith("$") && part.length > 1 ? part.slice(1, -1) : `\\text{${part.replace(/[{}]/g, "")}}`,
  ).join("");
}

/** Itens na ordem de leitura (esquerda para a direita), usada na animação "Escrever". */
export function readingOrder(items: Item[]): Item[] {
  const x = (it: Item) => (it.kind === "glyph" ? it.x : Math.min(...it.pts.map((p) => p[0])));
  return [...items].sort((a, b) => x(a) - x(b));
}

/** Identidade de um item para casar símbolos iguais entre duas fórmulas. */
export const itemKey = (it: Item) => (it.kind === "glyph" ? `g:${it.ch}` : `p:${it.key}`);
