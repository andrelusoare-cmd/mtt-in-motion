/**
 * Matemática da aba Estatística e probabilidade: leitura dos dados, medidas,
 * tabela de frequências e as distribuições (binomial e normal).
 * Tudo puro, sem desenho, para ser usado também pelos exercícios do modo aula.
 */

/* ------------------------------------------------------------------ */
/* Leitura dos dados                                                   */
/* ------------------------------------------------------------------ */

export interface ParseResult {
  values: number[];
  /** Pedaços que não são números (para avisar o professor). */
  bad: string[];
}

/**
 * Lê uma lista de números na notação de sala: separados por ";", espaço ou quebra de linha,
 * com vírgula decimal ("7,5"). "7:3" ou "7x3" quer dizer o valor 7 repetido 3 vezes.
 */
export function parseData(text: string): ParseResult {
  const values: number[] = [], bad: string[] = [];
  // Sem ";" e com vírgulas seguidas de espaço ("1, 2, 3"): a vírgula é separador
  const commaList = !text.includes(";") && /\d,\s+\d/.test(text) && !/\d,\d/.test(text);
  const tokens = text.split(commaList ? /[;,\s]+/ : /[;\s]+/).filter(Boolean);
  for (const tok of tokens) {
    const m = tok.match(/^(.+?)(?:[:x×*](\d+))?$/i);
    const v = toNumber(m?.[1] ?? tok);
    const rep = m?.[2] ? Number(m[2]) : 1;
    if (!Number.isFinite(v) || rep < 0 || rep > 5000) { bad.push(tok); continue; }
    for (let i = 0; i < rep; i++) values.push(v);
  }
  return { values, bad };
}

export const toNumber = (s: string) => {
  const t = s.trim().replace(/−/g, "-").replace(",", ".");
  return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
};

/** Casas decimais usadas nos dados (0 a 2), para arredondar valores arrastados. */
export function decimalsOf(values: number[]): number {
  let d = 0;
  for (const v of values) {
    const s = String(v);
    const i = s.indexOf(".");
    if (i >= 0) d = Math.max(d, s.length - i - 1);
  }
  return Math.min(2, d);
}

/** Lista para mostrar no campo de texto: "7; 8,5; 6". */
export const formatList = (values: number[]) => values.map((v) => br(v, 4)).join("; ");

/** Número com vírgula decimal. */
export function br(n: number, d = 2): string {
  if (!Number.isFinite(n)) return "—";
  if (Math.abs(n) < 1e-12) return "0";
  return String(Number(n.toFixed(d))).replace(".", ",");
}

/** Número em LaTeX com vírgula decimal. */
export const tex = (n: number, d = 2) => br(n, d).replace(",", "{,}");

/* ------------------------------------------------------------------ */
/* Medidas                                                             */
/* ------------------------------------------------------------------ */

export interface Summary {
  n: number;
  sum: number;
  mean: number;
  median: number;
  /** Valores mais frequentes. Vazio se nenhum valor se repete (amodal). */
  modes: number[];
  modeCount: number;
  min: number;
  max: number;
  range: number;
  q1: number;
  q3: number;
  iqr: number;
  /** Variância populacional (divide por n) e amostral (divide por n − 1). */
  varPop: number;
  varSample: number;
  sdPop: number;
  sdSample: number;
  /** Valores fora de [Q1 − 1,5·AIQ, Q3 + 1,5·AIQ]. */
  outliers: number[];
  /** Menor e maior valor dentro das cercas (as pontas dos "bigodes"). */
  whiskerLo: number;
  whiskerHi: number;
}

export function medianOf(sorted: number[]): number {
  const n = sorted.length;
  if (!n) return NaN;
  const h = Math.floor(n / 2);
  return n % 2 ? sorted[h] : (sorted[h - 1] + sorted[h]) / 2;
}

/**
 * Quartis pelo método das metades, o mais usado nos livros do ensino médio:
 * Q1 é a mediana da metade de baixo e Q3 a da metade de cima (sem a mediana quando n é ímpar).
 */
export function quartiles(sorted: number[]): [number, number, number] {
  const n = sorted.length;
  if (n === 0) return [NaN, NaN, NaN];
  if (n === 1) return [sorted[0], sorted[0], sorted[0]];
  const h = Math.floor(n / 2);
  const lower = sorted.slice(0, h), upper = sorted.slice(n % 2 ? h + 1 : h);
  return [medianOf(lower), medianOf(sorted), medianOf(upper)];
}

export function summarize(values: number[]): Summary | null {
  const n = values.length;
  if (!n) return null;
  const s = [...values].sort((a, b) => a - b);
  const sum = s.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const ss = s.reduce((a, v) => a + (v - mean) ** 2, 0);
  const counts = new Map<number, number>();
  for (const v of s) counts.set(v, (counts.get(v) ?? 0) + 1);
  const modeCount = Math.max(...counts.values());
  const modes = modeCount > 1 ? [...counts].filter(([, c]) => c === modeCount).map(([v]) => v) : [];
  const [q1, median, q3] = quartiles(s);
  const iqr = q3 - q1;
  const lo = q1 - 1.5 * iqr, hi = q3 + 1.5 * iqr;
  const inside = s.filter((v) => v >= lo - 1e-9 && v <= hi + 1e-9);
  return {
    n, sum, mean, median, modes, modeCount,
    min: s[0], max: s[n - 1], range: s[n - 1] - s[0],
    q1, q3, iqr,
    varPop: ss / n, varSample: n > 1 ? ss / (n - 1) : NaN,
    sdPop: Math.sqrt(ss / n), sdSample: n > 1 ? Math.sqrt(ss / (n - 1)) : NaN,
    outliers: s.filter((v) => v < lo - 1e-9 || v > hi + 1e-9),
    whiskerLo: inside[0] ?? s[0], whiskerHi: inside[inside.length - 1] ?? s[n - 1],
  };
}

/* ------------------------------------------------------------------ */
/* Tabela de frequências                                               */
/* ------------------------------------------------------------------ */

export interface FreqRow {
  /** Classe [lo, hi[ ou valor isolado (lo = hi). */
  lo: number;
  hi: number;
  f: number;
  fr: number;
  /** Frequência acumulada. */
  F: number;
}

/** Passo "redondo" (1, 2, 2,5 ou 5 vezes uma potência de 10) perto de `raw`. */
export function niceStep(raw: number): number {
  if (!(raw > 0)) return 1;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}

/** Número de classes sugerido pela regra de Sturges: k ≈ 1 + 3,3·log n. */
export const sturges = (n: number) => Math.max(3, Math.min(12, Math.round(1 + 3.3 * Math.log10(Math.max(1, n)))));

/** Classes de mesma amplitude que cobrem os dados, com limites redondos. */
export function classes(values: number[], target: number): { start: number; width: number; rows: FreqRow[] } {
  const n = values.length;
  if (!n) return { start: 0, width: 1, rows: [] };
  const min = Math.min(...values), max = Math.max(...values);
  const width = max > min ? niceStep((max - min) / Math.max(1, target)) : 1;
  const start = Math.floor(min / width + 1e-9) * width;
  const k = Math.max(1, Math.floor((max - start) / width + 1e-9) + 1);
  const f = new Array(k).fill(0);
  for (const v of values) f[Math.min(k - 1, Math.floor((v - start) / width + 1e-9))]++;
  let acc = 0;
  const rows = f.map((fi, i) => {
    acc += fi;
    return { lo: start + i * width, hi: start + (i + 1) * width, f: fi, fr: fi / n, F: acc };
  });
  return { start, width, rows };
}

/** Frequência de cada valor (dados discretos). */
export function valueTable(values: number[]): FreqRow[] {
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  let acc = 0;
  return [...counts].sort((a, b) => a[0] - b[0]).map(([v, f]) => {
    acc += f;
    return { lo: v, hi: v, f, fr: f / values.length, F: acc };
  });
}

/* ------------------------------------------------------------------ */
/* Distribuições                                                        */
/* ------------------------------------------------------------------ */

export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  k = Math.min(k, n - k);
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return Math.round(c);
}

export const binomialPmf = (n: number, p: number, k: number) => choose(n, k) * p ** k * (1 - p) ** (n - k);

export const binomialAll = (n: number, p: number) => Array.from({ length: n + 1 }, (_, k) => binomialPmf(n, p, k));

/** Função de erro (Abramowitz e Stegun 7.1.26, erro < 1,5·10⁻⁷). */
export function erf(x: number): number {
  const s = Math.sign(x);
  x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}

export const normalPdf = (x: number, mu: number, sigma: number) =>
  Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI));

export const normalCdf = (x: number, mu: number, sigma: number) => 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));

/** Distribuição da soma de `dice` dados de 6 faces: índice = soma. */
export function diceSumDist(dice: number): number[] {
  let dist = [1];
  for (let d = 0; d < dice; d++) {
    const next = new Array(dist.length + 6).fill(0);
    dist.forEach((p, s) => { for (let f = 1; f <= 6; f++) next[s + f] += p / 6; });
    dist = next;
  }
  return dist;
}

/** Sorteio normal (Box–Muller). */
export function gaussian(rand: () => number = Math.random): number {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

/* ------------------------------------------------------------------ */
/* Frações (árvore de probabilidades)                                  */
/* ------------------------------------------------------------------ */

export interface Frac { n: number; d: number }

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const frac = (n: number, d: number): Frac => {
  if (d === 0) return { n: 0, d: 1 };
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
};
export const fmul = (a: Frac, b: Frac) => frac(a.n * b.n, a.d * b.d);
export const fadd = (a: Frac, b: Frac) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
export const fval = (a: Frac) => a.n / a.d;
export const fstr = (a: Frac) => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`);
export const ftex = (a: Frac) => (a.d === 1 ? String(a.n) : `\\tfrac{${a.n}}{${a.d}}`);
