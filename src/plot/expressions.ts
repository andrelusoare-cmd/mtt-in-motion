import { theme } from "../theme/tokens";
import { parse, type EvalFunction, type MathNode } from "mathjs";

export type LineStyle = "solid" | "dashed";

export interface Expression {
  id: string;
  text: string;
  color: string;
  visible: boolean;
  lineStyle: LineStyle;
}

export interface CompiledExpression {
  kind: "function" | "empty" | "error";
  /** Avalia y = f(x) com os parâmetros atuais. */
  evaluate?: (x: number, params: Record<string, number>) => number;
  /** Parâmetros livres usados (a, b, k...). */
  params: string[];
  /** Fórmula formatada em LaTeX para exibição. */
  tex?: string;
  error?: string;
}

const KNOWN = new Set([
  "x", "e", "pi", "sin", "cos", "tan", "cot", "sec", "csc", "asin", "acos", "atan",
  "sqrt", "cbrt", "abs", "log", "log10", "log2", "exp", "floor", "ceil", "round", "sign",
  "nthRoot", "sinh", "cosh", "tanh", "min", "max", "mod",
]);

/** Nomes que o aluno pode usar como parâmetro (letras isoladas, com ou sem índice). */
const PARAM_RE = /^[a-df-wzA-Z](_?\d)?$/;

/** Converte a notação usada em sala (sen, tg, vírgula decimal, ²) para math.js. */
export function normalize(input: string): string {
  return input
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/·|×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/\bsen\b/g, "sin")
    .replace(/\btg\b/g, "tan")
    .replace(/\bcotg\b/g, "cot")
    .replace(/\bcossec\b/g, "csc")
    .replace(/\barcsen\b/g, "asin")
    .replace(/\barccos\b/g, "acos")
    .replace(/\barctg\b/g, "atan")
    .replace(/\blog\b(?!\s*\(.*,)/g, "log10")
    .replace(/\bln\b/g, "log")
    // "x(x - 1)" é produto, não chamada de função (math.js leria x como função).
    .replace(/\bx\s*\(/g, "x*(");
}

export function toTex(node: MathNode): string {
  return node
    .toTex({ implicit: "hide", parenthesis: "keep" })
    .replace(/\\sin\\left/g, "\\operatorname{sen}\\!\\left")
    .replace(/\\tan\\left/g, "\\operatorname{tg}\\!\\left")
    .replace(/\\sin/g, "\\operatorname{sen}")
    .replace(/\\tan/g, "\\operatorname{tg}")
    .replace(/\\log_\{10\}/g, "\\log")
    .replace(/\\cdot/g, "\\cdot ")
    .replace(/\\mathrm\{log\}/g, "\\ln")
    .replace(/\\ln_\{10\}/g, "\\log")
    .replace(/\\mathrm\{([a-zA-Z])\}/g, "$1")
    .replace(/~/g, "\\,")
    .replace(/(\d)\.(\d)/g, "$1{,}$2")
    .replace(/\\frac\{1\}\{\\left\((.*?)\\right\)\}/g, "\\frac{1}{$1}");
}

export function compileExpression(text: string): CompiledExpression {
  const trimmed = text.trim();
  if (!trimmed) return { kind: "empty", params: [] };
  try {
    let body = normalize(trimmed);
    let lhs = "y";
    // Aceita "y = ...", "f(x) = ..." ou só a expressão.
    const m = body.match(/^\s*(y|[a-zA-Z]\s*\(\s*x\s*\))\s*=(.*)$/);
    if (m) { lhs = m[1].replace(/\s/g, ""); body = m[2]; }
    if (!body.trim()) return { kind: "empty", params: [] };
    // "a(x - h)" significa a·(x - h), não uma função chamada a.
    body = body.replace(/(^|[^a-zA-Z0-9_])([a-df-wzA-Z])\s*\(/g, "$1$2*(");
    const node = parse(body);
    const params = new Set<string>();
    const unknown = new Set<string>();
    node.traverse((n, path, parent) => {
      const s = n as unknown as { isSymbolNode?: boolean; name: string };
      if (!s.isSymbolNode) return;
      const isFnName = (parent as unknown as { isFunctionNode?: boolean })?.isFunctionNode && path === "fn";
      if (isFnName || KNOWN.has(s.name)) return;
      if (PARAM_RE.test(s.name)) params.add(s.name);
      else unknown.add(s.name);
    });
    if (unknown.size) {
      return { kind: "error", params: [], error: `Não reconheço: ${[...unknown].join(", ")}` };
    }
    const code: EvalFunction = node.compile();
    const scope: Record<string, number> = { x: 0 };
    const evaluate = (x: number, p: Record<string, number>) => {
      for (const k of params) scope[k] = p[k] ?? 1;
      scope.x = x;
      const r = code.evaluate(scope);
      return typeof r === "number" ? r : NaN;
    };
    const lhsTex = lhs === "y" ? "y" : lhs.replace(/\(x\)/, "(x)");
    return { kind: "function", evaluate, params: [...params].sort(), tex: `${lhsTex}=${toTex(node)}` };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    return { kind: "error", params: [], error: "Não entendi a expressão" + (msg ? ` (${msg})` : "") };
  }
}

export const PALETTE: readonly string[] = theme.palette;

export interface Example {
  title: string;
  subtitle: string;
  lines: string[];
}

export const EXAMPLES: Example[] = [
  { title: "Função afim", subtitle: "Coeficiente angular e linear", lines: ["y = a·x + b"] },
  { title: "Função quadrática", subtitle: "Raízes, vértice e concavidade", lines: ["y = a·x² + b·x + c"] },
  { title: "Forma canônica", subtitle: "Translação da parábola", lines: ["y = a(x - h)² + k"] },
  { title: "Exponencial e logaritmo", subtitle: "Funções inversas", lines: ["y = 2^x", "y = log2(x)", "y = x"] },
  { title: "Trigonometria", subtitle: "Amplitude, período e fase", lines: ["y = a·sen(b·x + c)", "y = cos(x)"] },
  { title: "Módulo", subtitle: "Reflexão no eixo x", lines: ["y = abs(x - 2) - 1"] },
  { title: "Função racional", subtitle: "Assíntotas", lines: ["y = 1/(x - 1) + 2"] },
  { title: "Sistema linear", subtitle: "Ponto de encontro de duas retas", lines: ["y = 2x - 1", "y = -x + 5"] },
];
