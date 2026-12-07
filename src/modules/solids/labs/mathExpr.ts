/** Expressões de duas variáveis, z = f(x, y), na notação usada em sala (sen, tg, vírgula decimal, x²). */
import { parse, type EvalFunction, type MathNode } from "mathjs";
import { normalize } from "../../../plot/expressions";

const FUNCS = new Set([
  "e", "pi", "sin", "cos", "tan", "cot", "sec", "csc", "asin", "acos", "atan", "sqrt", "cbrt", "abs", "log",
  "log10", "log2", "exp", "floor", "ceil", "round", "sign", "sinh", "cosh", "tanh", "min", "max", "mod",
]);
const PARAM_RE = /^[a-df-wA-Z]$/;

export interface Compiled2 {
  ok: boolean;
  error?: string;
  tex?: string;
  params: string[];
  evaluate?: (x: number, y: number, p: Record<string, number>) => number;
}

function toTex(node: MathNode) {
  return node.toTex({ implicit: "hide", parenthesis: "keep" })
    .replace(/\\sin/g, "\\operatorname{sen}")
    .replace(/\\tan/g, "\\operatorname{tg}")
    .replace(/\\mathrm\{log\}/g, "\\ln")
    .replace(/\\log_\{10\}/g, "\\log")
    .replace(/\\mathrm\{([a-zA-Z])\}/g, "$1")
    .replace(/~/g, "\\,")
    .replace(/(\d)\.(\d)/g, "$1{,}$2");
}

export function compileXY(text: string, lhs = "z"): Compiled2 {
  const t = text.trim();
  if (!t) return { ok: false, params: [], error: "Digite uma expressão" };
  try {
    let body = normalize(t);
    const m = body.match(/^\s*(z|f\s*\(\s*x\s*,\s*y\s*\))\s*=(.*)$/);
    if (m) body = m[2];
    body = body.replace(/(^|[^a-zA-Z0-9_])([a-df-wA-Z])\s*\(/g, "$1$2*(");
    const node = parse(body);
    const params = new Set<string>();
    const unknown = new Set<string>();
    node.traverse((n, path, parent) => {
      const s = n as unknown as { isSymbolNode?: boolean; name: string };
      if (!s.isSymbolNode) return;
      const isFn = (parent as unknown as { isFunctionNode?: boolean })?.isFunctionNode && path === "fn";
      if (isFn || FUNCS.has(s.name) || s.name === "x" || s.name === "y") return;
      if (PARAM_RE.test(s.name)) params.add(s.name);
      else unknown.add(s.name);
    });
    if (unknown.size) return { ok: false, params: [], error: `Não reconheço: ${[...unknown].join(", ")}` };
    const code: EvalFunction = node.compile();
    const scope: Record<string, number> = {};
    const ps = [...params].sort();
    const evaluate = (x: number, y: number, p: Record<string, number>) => {
      for (const k of ps) scope[k] = p[k] ?? 1;
      scope.x = x; scope.y = y;
      try {
        const r = code.evaluate(scope);
        return typeof r === "number" ? r : NaN;
      } catch { return NaN; }
    };
    return { ok: true, params: ps, evaluate, tex: `${lhs} = ${toTex(node)}` };
  } catch (e) {
    return { ok: false, params: [], error: "Não entendi a expressão" + (e instanceof Error ? ` (${e.message})` : "") };
  }
}

/** Integral numérica pela regra de Simpson (n par). */
export function simpson(f: (x: number) => number, a: number, b: number, n = 2000) {
  if (b <= a) return 0;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
