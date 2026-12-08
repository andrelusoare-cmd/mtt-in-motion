/**
 * Texto dos roteiros (com $fórmulas$ e **negrito**) convertido para desenhar no canvas do vídeo.
 * O KaTeX não desenha em canvas, então as fórmulas viram texto Unicode legível (x², √2, π, ⇒...).
 */

export interface Run {
  text: string;
  bold?: boolean;
  math?: boolean;
}

const SYMBOLS: Record<string, string> = {
  cdot: "·", times: "×", div: "÷", pm: "±", mp: "∓", Rightarrow: "⇒", Leftarrow: "⇐", rightarrow: "→", to: "→",
  leftarrow: "←", iff: "⇔", Leftrightarrow: "⇔", implies: "⇒", le: "≤", leq: "≤", ge: "≥", geq: "≥", neq: "≠", ne: "≠",
  approx: "≈", equiv: "≡", sim: "~", cong: "≅", infty: "∞", circ: "°", degree: "°", angle: "∠", triangle: "△",
  perp: "⊥", parallel: "∥", in: "∈", notin: "∉", subset: "⊂", cup: "∪", cap: "∩", emptyset: "∅", cdots: "…",
  ldots: "…", dots: "…", ell: "ℓ", partial: "∂", sum: "∑", prod: "∏", int: "∫", forall: "∀", exists: "∃",
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε", theta: "θ", lambda: "λ", mu: "μ",
  pi: "π", rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", varphi: "φ", omega: "ω", Delta: "Δ", Gamma: "Γ", Theta: "Θ",
  Lambda: "Λ", Pi: "Π", Sigma: "Σ", Phi: "Φ", Omega: "Ω",
  sin: "sen", sen: "sen", cos: "cos", tan: "tg", tg: "tg", log: "log", ln: "ln", lim: "lim", max: "máx", min: "mín",
  quad: "  ", qquad: "    ", ",": " ", ";": " ", ":": " ", "!": "", " ": " ", "{": "{", "}": "}", "%": "%", "\\": " ",
  left: "", right: "", displaystyle: "", big: "", Big: "", bigl: "", bigr: "",
};

const SUP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "+": "⁺", "-": "⁻", "−": "⁻", "=": "⁼", "(": "⁽", ")": "⁾", n: "ⁿ", i: "ⁱ", x: "ˣ", y: "ʸ", "°": "°",
};
const SUB: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎", a: "ₐ", e: "ₑ", o: "ₒ", x: "ₓ", n: "ₙ", m: "ₘ", k: "ₖ", i: "ᵢ",
};

const mapAll = (s: string, table: Record<string, string>) =>
  [...s].every((c) => c in table) ? [...s].map((c) => table[c]).join("") : null;

/** Converte uma fórmula TeX simples para texto Unicode. */
export function texToText(tex: string): string {
  let i = 0;

  const group = (): string => {
    // Lê um argumento: {…} ou um único símbolo/comando
    while (tex[i] === " ") i++;
    if (tex[i] === "{") {
      i++;
      const out = seq("}");
      i++; // fecha }
      return out;
    }
    if (tex[i] === "\\") return command();
    return tex[i++] ?? "";
  };

  const command = (): string => {
    i++; // barra
    let name = "";
    if (/[a-zA-Z]/.test(tex[i] ?? "")) while (/[a-zA-Z]/.test(tex[i] ?? "")) name += tex[i++];
    else name = tex[i++] ?? "";
    switch (name) {
      case "frac": case "dfrac": case "tfrac": {
        const a = group(), b = group();
        const wrap = (s: string) => (/^[\w²³√π.,]+$/u.test(s) ? s : `(${s})`);
        return `${wrap(a)}/${wrap(b)}`;
      }
      case "sqrt": {
        let index = "";
        if (tex[i] === "[") { const end = tex.indexOf("]", i); index = tex.slice(i + 1, end); i = end + 1; }
        const a = group();
        const root = index === "3" ? "∛" : index === "4" ? "∜" : index ? `${mapAll(index, SUP) ?? index}√` : "√";
        return /^[\w.,π]+$/u.test(a) ? root + a : `${root}(${a})`;
      }
      case "text": case "mathrm": case "textbf": case "mathbf": case "operatorname": case "mathit": case "textit":
        return group();
      case "overline": case "bar": case "vec": case "overrightarrow": case "hat": case "widehat":
        return group();
      case "mathbb": {
        const a = group();
        return ({ R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ" } as Record<string, string>)[a] ?? a;
      }
      default:
        if (!(name in SYMBOLS)) return name;
        // Funções com nome (sen, log...) precisam de um espaço antes do argumento
        return /^\p{L}{2,}$/u.test(SYMBOLS[name]) ? SYMBOLS[name] + " " : SYMBOLS[name];
    }
  };

  const seq = (end?: string): string => {
    let out = "";
    while (i < tex.length && tex[i] !== end) {
      const c = tex[i];
      if (c === "\\") out += command();
      else if (c === "{") { i++; out += seq("}"); i++; }
      else if (c === "^" || c === "_") {
        i++;
        const arg = group();
        if (c === "^" && (arg === "°" || arg === "\\circ")) { out += "°"; continue; }
        const mapped = mapAll(arg, c === "^" ? SUP : SUB);
        out += mapped ?? (c === "^" ? `^(${arg})` : `_${arg}`);
      } else if (c === "~") { out += " "; i++; }
      else { out += c === "-" ? "−" : c === "*" ? "·" : c; i++; }
    }
    return out;
  };

  return seq().replace(/\s+/g, " ").replace(/\s([,.;)])/g, "$1").trim();
}

export interface RichPart { kind: "text" | "bold" | "math"; value: string }

const ESC = "\u0001";
/**
 * Divide o texto do roteiro em trechos: $fórmula$, **negrito** e texto normal.
 * "\$" é um cifrão de verdade (R\$ 30), não o começo de uma fórmula.
 */
export function splitRich(text: string): RichPart[] {
  const back = (v: string, to: string) => v.split(ESC).join(to);
  return text.replace(/\\\$/g, ESC).split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g).filter(Boolean).map((p): RichPart =>
    p.length > 1 && p.startsWith("$") && p.endsWith("$") ? { kind: "math", value: back(p.slice(1, -1), "\\$") }
      : p.length > 4 && p.startsWith("**") && p.endsWith("**") ? { kind: "bold", value: back(p.slice(2, -2), "$") }
      : { kind: "text", value: back(p, "$") },
  );
}

/** Divide o texto do roteiro em trechos (normal, negrito, fórmula). */
export function parseRich(text: string): Run[] {
  return splitRich(text).map((p) =>
    p.kind === "math" ? { text: texToText(p.value), math: true }
      : p.kind === "bold" ? { text: p.value, bold: true }
      : { text: p.value },
  );
}

/** Texto puro (para títulos e nomes de arquivo). */
export const plainText = (text: string) => parseRich(text).map((r) => r.text).join("");
