import { compile, parse, type EvalFunction } from "mathjs";

export interface Expression {
  id: string;
  text: string;
  color: string;
  visible: boolean;
}

export interface CompiledExpression {
  kind: "function" | "empty" | "error";
  /** y = f(x) */
  fn?: (x: number) => number;
  error?: string;
}

/** Converte notação usada em sala (sen, tg, vírgula decimal, ²) para math.js. */
export function normalize(input: string): string {
  return input
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/·|×/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/\bsen\b/g, "sin")
    .replace(/\btg\b/g, "tan")
    .replace(/\bcotg\b/g, "cot")
    .replace(/\bcossec\b/g, "csc")
    .replace(/\bln\b/g, "log")
    .replace(/\blog\b(?!\s*\()/g, "log10");
}

export function compileExpression(text: string): CompiledExpression {
  const trimmed = text.trim();
  if (!trimmed) return { kind: "empty" };
  try {
    let body = normalize(trimmed);
    // Aceita "y = ...", "f(x) = ..." ou só a expressão.
    const m = body.match(/^\s*(?:y|[a-zA-Z]\s*\(\s*x\s*\))\s*=(.*)$/);
    if (m) body = m[1];
    const node = parse(body);
    const unknown = new Set<string>();
    node.traverse((n) => {
      const sym = n as unknown as { isSymbolNode?: boolean; name?: string };
      if (sym.isSymbolNode && sym.name && !["x", "e", "pi"].includes(sym.name)) {
        // Funções conhecidas (sin, sqrt...) aparecem como SymbolNode dentro de FunctionNode;
        // só reclamamos de símbolos que não existem no math.js.
        try { compile(sym.name).evaluate({}); } catch { unknown.add(sym.name); }
      }
    });
    if (unknown.size) {
      return { kind: "error", error: `Variável desconhecida: ${[...unknown].join(", ")}` };
    }
    const code: EvalFunction = node.compile();
    const scope = { x: 0 };
    const fn = (x: number) => {
      scope.x = x;
      const r = code.evaluate(scope);
      return typeof r === "number" ? r : NaN;
    };
    return { kind: "function", fn };
  } catch (e) {
    return { kind: "error", error: "Não entendi a expressão" + (e instanceof Error ? `: ${e.message}` : "") };
  }
}

export const PALETTE = ["#2563eb", "#dc2626", "#16a34a", "#9333ea", "#ea580c", "#0891b2", "#db2777", "#65a30d"];
