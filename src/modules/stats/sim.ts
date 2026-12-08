/**
 * Simulações de probabilidade: configurações (salvas no arquivo) e o estado em execução
 * (contagens, objetos animados), que avança a cada quadro sem passar pelo React.
 */
import { binomialAll, diceSumDist, fadd, frac, fmul, fval, gaussian, normalCdf, type Frac } from "./stats";

export type SimKind = "moedas" | "dados" | "lgn" | "arvore" | "binomial" | "normal";
/** "analise": análise de dados; os demais são as simulações ("dados" = dados de jogar). */
export type Mode = "analise" | SimKind;

export interface CoinCfg { coins: number; p: number }
export interface DiceCfg { dice: number }
export type LlnEvent = "cara" | "seis" | "soma7" | "custom";
export interface LlnCfg { event: LlnEvent; p: number; runs: number; log: boolean }
export interface TreeCfg { red: number; blue: number; draws: number; replace: boolean; /** Folhas do evento escolhido (ex.: "VA"). */ event: string[] }
export interface BinCfg { n: number; p: number; a: number; b: number; normal: boolean; galton: boolean }
export type NormRegion = "entre" | "abaixo" | "acima";
export interface NormCfg { mu: number; sigma: number; a: number; b: number; region: NormRegion; rule: boolean; unit: string }

export interface SimConfig {
  moedas: CoinCfg;
  dados: DiceCfg;
  lgn: LlnCfg;
  arvore: TreeCfg;
  binomial: BinCfg;
  normal: NormCfg;
}

export const DEFAULT_SIM: SimConfig = {
  moedas: { coins: 1, p: 0.5 },
  dados: { dice: 2 },
  lgn: { event: "cara", p: 0.3, runs: 3, log: false },
  arvore: { red: 3, blue: 2, draws: 2, replace: false, event: ["VA", "AV"] },
  binomial: { n: 10, p: 0.5, a: 4, b: 6, normal: false, galton: true },
  normal: { mu: 170, sigma: 8, a: 162, b: 178, region: "entre", rule: false, unit: "cm" },
};

export const SIM_LABEL: Record<SimKind, string> = {
  moedas: "Moedas",
  dados: "Dados",
  lgn: "Lei dos grandes números",
  arvore: "Árvore de probabilidades",
  binomial: "Distribuição binomial",
  normal: "Distribuição normal",
};

export const LLN_EVENTS: { id: LlnEvent; label: string; p: number }[] = [
  { id: "cara", label: "Cara numa moeda", p: 1 / 2 },
  { id: "seis", label: "Face 6 num dado", p: 1 / 6 },
  { id: "soma7", label: "Soma 7 em dois dados", p: 1 / 6 },
  { id: "custom", label: "Evento com probabilidade p", p: 0.3 },
];

export const llnP = (c: LlnCfg) => (c.event === "custom" ? c.p : LLN_EVENTS.find((e) => e.id === c.event)!.p);

/* ------------------------------------------------------------------ */
/* Probabilidades teóricas                                             */
/* ------------------------------------------------------------------ */

/** Resultados possíveis e suas probabilidades, para comparar com as frequências. */
export function theory(kind: SimKind, c: SimConfig): number[] {
  switch (kind) {
    case "moedas": return binomialAll(c.moedas.coins, c.moedas.p);
    case "dados": return diceSumDist(c.dados.dice);
    case "binomial": return binomialAll(c.binomial.n, c.binomial.p);
    case "arvore": return treeLeaves(c.arvore).map((l) => fval(l.p));
    default: return [];
  }
}

/* ---------- Árvore (urna com bolas vermelhas e azuis) ---------- */

export interface TreeLeaf {
  /** Sequência de cores: "VAV". */
  key: string;
  p: Frac;
  /** Probabilidade de cada ramo do caminho. */
  branch: Frac[];
}

/** Probabilidade de sair vermelha (V) ou azul (A) depois do caminho `prefix`. */
export function branchProb(c: TreeCfg, prefix: string, color: "V" | "A"): Frac {
  let r = c.red, b = c.blue;
  if (!c.replace) for (const ch of prefix) ch === "V" ? r-- : b--;
  const total = r + b;
  if (total <= 0) return frac(0, 1);
  return frac(Math.max(0, color === "V" ? r : b), total);
}

export function treeLeaves(c: TreeCfg): TreeLeaf[] {
  const leaves: TreeLeaf[] = [];
  const walk = (prefix: string, p: Frac, branch: Frac[]) => {
    if (prefix.length === c.draws) { leaves.push({ key: prefix, p, branch }); return; }
    for (const col of ["V", "A"] as const) {
      const q = branchProb(c, prefix, col);
      walk(prefix + col, fmul(p, q), [...branch, q]);
    }
  };
  walk("", frac(1, 1), []);
  return leaves;
}

export function treeEventP(c: TreeCfg): Frac {
  return treeLeaves(c).filter((l) => c.event.includes(l.key)).reduce((a, l) => fadd(a, l.p), frac(0, 1));
}

/* ------------------------------------------------------------------ */
/* Estado em execução                                                  */
/* ------------------------------------------------------------------ */

/** Objeto em movimento: moeda girando, bolinha descendo a árvore ou a tábua de Galton. */
export interface Flight {
  /** Resultado já sorteado (índice do resultado). */
  outcome: number;
  /** Detalhes do sorteio: faces das moedas/dados, decisões esquerda/direita, cores da árvore, valor da normal. */
  detail: number[];
  t0: number;
  dur: number;
}

export interface LlnRun { n: number; hits: number; path: [number, number][] }

export interface Runtime {
  trials: number;
  counts: number[];
  flights: Flight[];
  /** Último resultado completo (moedas e dados mostram as faces). */
  last: Flight | null;
  runs: LlnRun[];
  samples: number[];
  /** Resto fracionário de lançamentos a fazer (velocidade × tempo). */
  carry: number;
}

export const newRuntime = (): Runtime => ({ trials: 0, counts: [], flights: [], last: null, runs: [], samples: [], carry: 0 });

const MAX_FLIGHTS = 80;
const MAX_SAMPLES = 50000;

/** Duração da animação de um lançamento, menor quando a velocidade é alta. */
const flightDur = (kind: SimKind, speed: number) => {
  const base = kind === "binomial" ? 1.6 : kind === "arvore" ? 1.5 : kind === "normal" ? 0.8 : 0.75;
  return Math.max(0.25, Math.min(base, (base * 3) / Math.max(1, speed)));
};

/** Sorteia um lançamento. */
function draw(kind: SimKind, c: SimConfig, rand: () => number): { outcome: number; detail: number[] } {
  switch (kind) {
    case "moedas": {
      const d = Array.from({ length: c.moedas.coins }, () => (rand() < c.moedas.p ? 1 : 0) as number);
      return { outcome: d.reduce((a, b) => a + b, 0), detail: d };
    }
    case "dados": {
      const d = Array.from({ length: c.dados.dice }, () => 1 + Math.floor(rand() * 6));
      return { outcome: d.reduce((a, b) => a + b, 0), detail: d };
    }
    case "binomial": {
      const d = Array.from({ length: c.binomial.n }, () => (rand() < c.binomial.p ? 1 : 0) as number);
      return { outcome: d.reduce((a, b) => a + b, 0), detail: d };
    }
    case "arvore": {
      let prefix = "";
      for (let i = 0; i < c.arvore.draws; i++) prefix += rand() < fval(branchProb(c.arvore, prefix, "V")) ? "V" : "A";
      const idx = treeLeaves(c.arvore).findIndex((l) => l.key === prefix);
      return { outcome: idx, detail: [...prefix].map((ch) => (ch === "V" ? 1 : 0)) };
    }
    case "normal": {
      const v = c.normal.mu + c.normal.sigma * gaussian(rand);
      return { outcome: 0, detail: [v] };
    }
    case "lgn": return { outcome: 0, detail: [] };
  }
}

function llnHit(c: LlnCfg, rand: () => number): boolean {
  switch (c.event) {
    case "cara": return rand() < 0.5;
    case "seis": return Math.floor(rand() * 6) === 5;
    case "soma7": return 2 + Math.floor(rand() * 6) + Math.floor(rand() * 6) === 7;
    case "custom": return rand() < c.p;
  }
}

function land(rt: Runtime, kind: SimKind, f: Flight) {
  rt.trials++;
  if (kind === "normal") {
    if (rt.samples.length < MAX_SAMPLES) rt.samples.push(f.detail[0]);
    return;
  }
  while (rt.counts.length <= f.outcome) rt.counts.push(0);
  rt.counts[f.outcome]++;
}

/**
 * Faz `count` lançamentos. Com `animate`, os últimos viram objetos em movimento
 * (contam ao chegar); os demais contam na hora.
 */
export function addTrials(rt: Runtime, kind: SimKind, c: SimConfig, count: number, now: number, speed: number, animate: boolean, rand: () => number = Math.random) {
  if (kind === "lgn") {
    const runs = Math.max(1, c.lgn.runs);
    while (rt.runs.length < runs) rt.runs.push({ n: 0, hits: 0, path: [] });
    for (const run of rt.runs.slice(0, runs)) {
      for (let i = 0; i < count; i++) {
        run.n++;
        if (llnHit(c.lgn, rand)) run.hits++;
        // Guarda todos os pontos no começo e cada vez menos depois (o gráfico fica leve)
        if (run.n <= 300 || run.n % Math.ceil(run.n / 300) === 0) run.path.push([run.n, run.hits / run.n]);
      }
    }
    rt.trials = rt.runs[0].n;
    return;
  }
  const dur = flightDur(kind, speed);
  const anim = animate ? Math.min(count, kind === "moedas" || kind === "dados" ? 1 : MAX_FLIGHTS) : 0;
  for (let i = 0; i < count; i++) {
    const { outcome, detail } = draw(kind, c, rand);
    const f: Flight = { outcome, detail, t0: now, dur };
    if (i >= count - anim) {
      if (kind === "moedas" || kind === "dados") {
        // Só um lançamento na mesa: o anterior conta antes de o novo começar
        for (const g of rt.flights) land(rt, kind, g);
        rt.flights = [f];
        rt.last = f;
      } else {
        rt.flights.push(f);
        if (rt.flights.length > MAX_FLIGHTS) land(rt, kind, rt.flights.shift()!);
      }
    } else {
      land(rt, kind, f);
      if (kind === "moedas" || kind === "dados") rt.last = { ...f, t0: -1e9 };
    }
  }
}

/** Conta os objetos que já chegaram. */
export function settle(rt: Runtime, kind: SimKind, now: number) {
  const keep: Flight[] = [];
  for (const f of rt.flights) {
    if (now - f.t0 >= f.dur) land(rt, kind, f);
    else keep.push(f);
  }
  rt.flights = keep;
}

/** Avança a simulação em `dt` segundos, na velocidade dada (lançamentos por segundo). */
export function tick(rt: Runtime, kind: SimKind, c: SimConfig, now: number, dt: number, speed: number, playing: boolean) {
  settle(rt, kind, now);
  if (!playing) return;
  rt.carry += dt * speed;
  const k = Math.floor(rt.carry);
  if (k > 0) {
    rt.carry -= k;
    addTrials(rt, kind, c, Math.min(k, 5000), now, speed, true);
  }
}

/* ------------------------------------------------------------------ */
/* Números para mostrar                                                */
/* ------------------------------------------------------------------ */

export function normalProb(c: NormCfg): number {
  const { mu, sigma, a, b } = c;
  if (c.region === "abaixo") return normalCdf(a, mu, sigma);
  if (c.region === "acima") return 1 - normalCdf(a, mu, sigma);
  return normalCdf(Math.max(a, b), mu, sigma) - normalCdf(Math.min(a, b), mu, sigma);
}

export function inRegion(c: NormCfg, v: number): boolean {
  if (c.region === "abaixo") return v <= c.a;
  if (c.region === "acima") return v >= c.a;
  return v >= Math.min(c.a, c.b) && v <= Math.max(c.a, c.b);
}

export function binomialRangeP(c: BinCfg): number {
  const all = binomialAll(c.n, c.p);
  const lo = Math.min(c.a, c.b), hi = Math.max(c.a, c.b);
  return all.reduce((s, p, k) => (k >= lo && k <= hi ? s + p : s), 0);
}

/** Total de contagens (sem os objetos ainda em movimento). */
export const landed = (rt: Runtime) => rt.counts.reduce((a, b) => a + b, 0);
