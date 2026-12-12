/**
 * Contas da aba Números complexos: o número z = a + bi guardado como o
 * par [a, b] (o ponto do plano de Argand-Gauss), as quatro operações,
 * forma trigonométrica, potências (De Moivre) e raízes n-ésimas.
 */
import { evaluate } from "mathjs";
import { br, fraction, snap, tex, texExact } from "../calc/math";

export type C = [number, number];

export const add = (z: C, w: C): C => [z[0] + w[0], z[1] + w[1]];
export const sub = (z: C, w: C): C => [z[0] - w[0], z[1] - w[1]];
export const mul = (z: C, w: C): C => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
export const scale = (z: C, k: number): C => [z[0] * k, z[1] * k];
export const conj = (z: C): C => [z[0], -z[1]];
export const abs = (z: C) => Math.hypot(z[0], z[1]);
export const abs2 = (z: C) => z[0] * z[0] + z[1] * z[1];
/** Argumento em [0, 2π). */
export function arg(z: C): number {
  const t = Math.atan2(z[1], z[0]);
  return t < 0 ? t + 2 * Math.PI : t;
}
export function div(z: C, w: C): C {
  const d = abs2(w);
  if (d < 1e-18) return [NaN, NaN];
  return scale(mul(z, conj(w)), 1 / d);
}
export const polar = (r: number, t: number): C => [r * Math.cos(t), r * Math.sin(t)];
export const inv = (z: C) => div([1, 0], z);
export const sq = (z: C) => mul(z, z);

/** z^n (n inteiro), pela forma trigonométrica. */
export function pow(z: C, n: number): C {
  if (n === 0) return [1, 0];
  const r = abs(z);
  if (r < 1e-15) return [0, 0];
  return clean(polar(r ** n, arg(z) * n));
}
/** z^t com expoente real (para as animações de giro), pelo ramo do argumento em (−π, π]. */
export function powReal(z: C, t: number): C {
  const r = abs(z);
  if (r < 1e-15) return [0, 0];
  return polar(r ** t, Math.atan2(z[1], z[0]) * t);
}

/** As n raízes n-ésimas de w (k = 0, 1, …, n − 1). */
export function roots(w: C, n: number): C[] {
  const r = abs(w) ** (1 / n), t = arg(w);
  return Array.from({ length: n }, (_, k) => clean(polar(r, (t + 2 * k * Math.PI) / n)));
}

/** Tira o ruído de ponto flutuante (1e-16 → 0, 2,9999999 → 3). */
export const clean = (z: C): C => [snap(Number(z[0].toFixed(10))), snap(Number(z[1].toFixed(10)))];

export const isFiniteC = (z: C) => Number.isFinite(z[0]) && Number.isFinite(z[1]);

/* ------------------------------------------------------------------ */
/* Leitura                                                             */
/* ------------------------------------------------------------------ */

/**
 * Lê o que o professor digita: "3 + 4i", "-2i", "2,5 - i", "1 + i√3",
 * "2(cos 60° + i sen 60°)", "2 cis 45°", "e^(iπ/3)". Aceita "z =" na frente.
 */
export function parseComplex(text: string): { z?: C; error?: string } {
  let s = text.trim();
  if (!s) return { error: "Digite um número, como 3 + 4i" };
  s = s.replace(/^[a-zA-Z]\s*(_?\d+)?\s*=/, "");
  s = s
    .replace(/[−–]/g, "-").replace(/·|×/g, "*").replace(/,/g, ".")
    .replace(/(\d|\bi)\s*π/g, "$1*pi").replace(/π/g, "pi").replace(/√\s*\(/g, "sqrt(").replace(/√\s*(\d+(?:\.\d+)?)/g, "sqrt($1)")
    .replace(/\bsen\b/g, "sin").replace(/\btg\b/g, "tan")
    .replace(/(\d+(?:\.\d+)?)\s*°/g, "($1 deg)")
    .replace(/cis\s*\(?([^)]+?)\)?$/, "(cos($1) + i*sin($1))")
    // "cos 60 deg" sem parênteses
    .replace(/\b(sin|cos|tan)\s+(\([^()]*\)|[\d.]+)/g, "$1($2)")
    // "i3" → "i*3", "3i" já funciona; "isqrt" → "i*sqrt"
    .replace(/\bi(?=\s*(\d|sqrt|\())/g, "i*")
    .replace(/(\))\s*(?=[\da-z(])/gi, "$1*");
  try {
    const v = evaluate(s) as unknown;
    if (typeof v === "number") return Number.isFinite(v) ? { z: clean([v, 0]) } : { error: "Esse número não é finito" };
    if (v && typeof v === "object" && "re" in v && "im" in v) {
      const c = v as { re: number; im: number };
      if (!Number.isFinite(c.re) || !Number.isFinite(c.im)) return { error: "Esse número não é finito" };
      return { z: clean([c.re, c.im]) };
    }
    return { error: "Não entendi esse número" };
  } catch {
    return { error: "Não entendi. Exemplos: 3 + 4i, 2(cos 60° + i sen 60°)" };
  }
}

/* ------------------------------------------------------------------ */
/* Escrita                                                             */
/* ------------------------------------------------------------------ */

/** "3 + 4i" (texto simples, vírgula decimal). */
export function brC(z: C, d = 3): string {
  const [a, b] = z.map((x) => snap(Number(x.toFixed(d + 2))));
  if (!Number.isFinite(a) || !Number.isFinite(b)) return "indefinido";
  const im = (k: number) => (Math.abs(Math.abs(k) - 1) < 1e-12 ? "i" : `${br(Math.abs(k), d)}i`);
  if (Math.abs(b) < 1e-12) return br(a, d);
  if (Math.abs(a) < 1e-12) return `${b < 0 ? "−" : ""}${im(b)}`;
  return `${br(a, d)} ${b < 0 ? "−" : "+"} ${im(b)}`;
}

/** Raiz exata quando o quadrado é inteiro (ou fração simples): √2, 2√3, √5/2. */
export function texSqrtOf(sq: number, d = 3): string {
  if (sq < 0) return tex(Math.sqrt(sq), d);
  const r = Math.sqrt(sq);
  if (Math.abs(r - Math.round(r)) < 1e-9) return String(Math.round(r));
  const f = fraction(sq);
  if (f && f[0] <= 400) {
    const [p, q] = f;
    const rad = (n: number): [number, number] => {
      let out = 1, inside = n;
      for (let k = Math.floor(Math.sqrt(n)); k >= 2; k--) if (inside % (k * k) === 0) { out *= k; inside /= k * k; }
      return [out, inside];
    };
    // √(p/q) = √(p·q)/q
    const [o, i] = rad(p * q);
    const g = gcdInt(o, q);
    const top = `${o / g === 1 ? "" : o / g}${i === 1 ? "" : `\\sqrt{${i}}`}` || "1";
    return q / g === 1 ? top : `\\tfrac{${top}}{${q / g}}`;
  }
  return tex(r, d);
}
const gcdInt = (a: number, b: number): number => (b ? gcdInt(b, a % b) : a || 1);

/** Parte de z em LaTeX: exata se possível (frações e raízes quadradas simples). */
export function texReal(x: number, d = 3): string {
  const v = snap(Number(x.toFixed(10)));
  const f = fraction(v);
  // 1,1 fica 1,1 (e não 11/10); 1/2, 2/3, 3/4 ficam frações
  if (f && f[1] % 5 !== 0) return texExact(v, d);
  if (f) return tex(v, d);
  const s = texSqrtOf(v * v, d);
  if (s.includes("sqrt")) return `${v < 0 ? "-" : ""}${s}`;
  return tex(v, d);
}

/** z = a + bi em LaTeX. */
export function texC(z: C, d = 3): string {
  if (!isFiniteC(z)) return "\\nexists";
  const a = snap(Number(z[0].toFixed(10))), b = snap(Number(z[1].toFixed(10)));
  const tb = texReal(Math.abs(b), d);
  const imag = tb === "1" ? "i" : tb.includes("sqrt") || tb.includes("frac") ? `${tb}\\,i` : `${tb}i`;
  if (Math.abs(b) < 1e-12) return texReal(a, d);
  if (Math.abs(a) < 1e-12) return `${b < 0 ? "-" : ""}${imag}`;
  return `${texReal(a, d)} ${b < 0 ? "-" : "+"} ${imag}`;
}

/** z entre parênteses se tiver duas partes ou for negativo. */
export const texCP = (z: C, d = 3) => {
  const t = texC(z, d);
  return /[+]|.-/.test(t) || t.startsWith("-") ? `(${t})` : t;
};

export const deg = (t: number) => (t * 180) / Math.PI;

/** Ângulo em graus, texto: "53,13°". */
export const brDeg = (t: number, d = 2) => `${br(snap(Number(deg(t).toFixed(6))), d)}°`;

/** Ângulo em LaTeX: fração de π quando é notável (π/6, 3π/4…), senão em graus. */
export function texAngle(t: number): string {
  const k = t / Math.PI;
  const f = fraction(Number(k.toFixed(9)));
  if (f && f[1] <= 12) {
    const [p, q] = f;
    if (p === 0) return "0";
    const num = `${Math.abs(p) === 1 ? "" : Math.abs(p)}\\pi`;
    return `${p < 0 ? "-" : ""}${q === 1 ? num : `\\tfrac{${num}}{${q}}`}`;
  }
  return `${tex(deg(t), 2)}^\\circ`;
}

/** Ângulo em graus em LaTeX: 60^\circ. */
export const texDeg = (t: number) => `${tex(snap(Number(deg(t).toFixed(6))), 2)}^\\circ`;

/** Forma trigonométrica: ρ(cos θ + i sen θ). */
export function texTrig(z: C, angle: (t: number) => string = texAngle): string {
  const r = abs(z);
  if (r < 1e-12) return "0";
  const rho = texSqrtOf(Number(abs2(z).toFixed(9)));
  const t = angle(arg(z));
  const body = `\\cos ${t} + i\\,\\operatorname{sen} ${t}`;
  return rho === "1" ? body : `${rho}\\left(${body}\\right)`;
}

/** Quadrante ou eixo onde está z. */
export function where(z: C): string {
  const [a, b] = z.map((x) => (Math.abs(x) < 1e-12 ? 0 : x));
  if (a === 0 && b === 0) return "origem";
  if (b === 0) return "real puro";
  if (a === 0) return "imaginário puro";
  return `${a > 0 ? (b > 0 ? "1º" : "4º") : b > 0 ? "2º" : "3º"} quadrante`;
}
