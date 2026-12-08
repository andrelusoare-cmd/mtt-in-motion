/**
 * Roteiro de resolução: o formato que descreve uma questão de geometria resolvida.
 * Ele é escrito à mão (exemplos) ou por um modelo de IA a partir do enunciado,
 * e o app o transforma em figura + passos animados.
 *
 * Regras do formato (as mesmas que a IA recebe em prompt.ts):
 *  - Cada objeto tem um `id` único (de preferência o rótulo: "A", "M", "AB", "c1").
 *  - Objetos que aparecem no `show` de algum passo começam escondidos;
 *    os outros formam a figura do enunciado e aparecem desde o início.
 *  - Números podem ser escritos como expressões ("2*sqrt(3)", "pi/6").
 */

export type Num = number | string;
export type Ref = string;

interface Base {
  id: string;
  /** Rótulo desenhado (padrão: o id, para pontos). Use "" para não rotular. */
  label?: string;
  /** Índice da paleta (0 a 7) ou cor CSS. */
  color?: number | string;
  dashed?: boolean;
  /** Pontos livres podem ser arrastados pelo aluno. */
  free?: boolean;
}

export type ScriptObject =
  // ---- Pontos ----
  | (Base & { type: "point"; x: Num; y: Num })
  | (Base & { type: "midpoint"; of: [Ref, Ref] })
  | (Base & { type: "along"; from: Ref; to: Ref; t: Num })
  | (Base & { type: "polar"; center: Ref; r: Num; deg: Num })
  | (Base & { type: "intersection"; of: [Ref, Ref]; index?: 0 | 1; not?: Ref })
  | (Base & { type: "foot"; from: Ref; to: Ref })
  | (Base & { type: "reflect"; p: Ref; over: Ref })
  | (Base & { type: "rotate"; p: Ref; center: Ref; deg: Num })
  | (Base & { type: "center"; of: Ref[]; kind: "circumcenter" | "incenter" | "centroid" | "orthocenter" })
  // ---- Linhas ----
  | (Base & { type: "segment"; a: Ref; b: Ref })
  | (Base & { type: "line"; a: Ref; b: Ref })
  | (Base & { type: "ray"; a: Ref; b: Ref })
  | (Base & { type: "perpendicular"; line: Ref; through: Ref })
  | (Base & { type: "parallel"; line: Ref; through: Ref })
  | (Base & { type: "perpBisector"; a: Ref; b: Ref })
  | (Base & { type: "angleBisector"; a: Ref; vertex: Ref; c: Ref })
  | (Base & { type: "tangent"; circle: Ref; at: Ref })
  // ---- Curvas e regiões ----
  | (Base & { type: "circle"; center: Ref; through?: Ref; r?: Num })
  | (Base & { type: "circumcircle"; of: [Ref, Ref, Ref] })
  | (Base & { type: "incircle"; of: [Ref, Ref, Ref] })
  | (Base & { type: "arc"; center: Ref; from: Ref; to: Ref })
  | (Base & { type: "polygon"; points: Ref[]; fill?: boolean })
  // ---- Anotações ----
  | (Base & { type: "angle"; a: Ref; vertex: Ref; c: Ref; show?: "value" | "label" | "both" | "none" })
  | (Base & { type: "measure"; a: Ref; b: Ref; text?: string })
  | (Base & { type: "ticks"; segments: Ref[]; count?: 1 | 2 | 3 })
  | (Base & { type: "text"; at: Ref | [Num, Num]; text: string });

export type ObjType = ScriptObject["type"];

export interface Check {
  /** Medida tirada da figura, ex.: "dist(A,B)", "angle(B,A,C)", "area(A,B,C)". */
  expr: string;
  /** Valor que a resolução afirma, ex.: "2*sqrt(3)". */
  equals: string;
  /** Como a afirmação aparece para o aluno (texto com $...$). */
  label?: string;
}

export interface Step {
  title: string;
  /** Parágrafos; fórmulas entre $...$ e destaques entre **...**. */
  text: string[];
  /** Fórmula principal do passo, em LaTeX, mostrada grande sobre a figura. */
  formula?: string;
  /** Objetos que aparecem neste passo (animados, na ordem dada). */
  show?: Ref[];
  /** Objetos que somem neste passo. */
  hide?: Ref[];
  /** Objetos em destaque (os demais ficam esmaecidos). */
  focus?: Ref[];
  /** Conferências numéricas feitas na figura. */
  checks?: Check[];
}

export interface SolutionScript {
  version: 1;
  title: string;
  /** Origem, ex.: "ITA 2015". */
  source?: string;
  /** Enunciado (texto com $...$). */
  statement: string;
  /** Opções de múltipla escolha, se houver. */
  choices?: string[];
  objects: ScriptObject[];
  steps: Step[];
  answer: { text: string; check?: Check };
  /** Observação de honestidade: quando a figura é só ilustrativa (ex.: fora de escala). */
  note?: string;
}

/* ------------------------------------------------------------------ */
/* Validação: transforma o JSON vindo de fora num roteiro confiável    */
/* ------------------------------------------------------------------ */

const REFS: Partial<Record<ObjType, string[]>> = {
  midpoint: ["of"], along: ["from", "to"], polar: ["center"], intersection: ["of", "not"], foot: ["from", "to"],
  reflect: ["p", "over"], rotate: ["p", "center"], center: ["of"],
  segment: ["a", "b"], line: ["a", "b"], ray: ["a", "b"], perpendicular: ["line", "through"], parallel: ["line", "through"],
  perpBisector: ["a", "b"], angleBisector: ["a", "vertex", "c"], tangent: ["circle", "at"],
  circle: ["center", "through"], circumcircle: ["of"], incircle: ["of"], arc: ["center", "from", "to"], polygon: ["points"],
  angle: ["a", "vertex", "c"], measure: ["a", "b"], ticks: ["segments"], text: ["at"],
};

const TYPES = new Set<string>(Object.keys(REFS).concat("point"));

/** Ids de que um objeto depende. */
export function refsOf(o: ScriptObject): string[] {
  const out: string[] = [];
  for (const k of REFS[o.type] ?? []) {
    const v = (o as unknown as Record<string, unknown>)[k];
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) for (const x of v) if (typeof x === "string") out.push(x);
  }
  return out;
}

export class ScriptError extends Error {}

/** Confere a estrutura do roteiro. Lança ScriptError com uma lista legível de problemas. */
export function validateScript(raw: unknown): SolutionScript {
  const problems: string[] = [];
  const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
  if (!isObj(raw)) throw new ScriptError("O roteiro não é um objeto JSON.");
  const s = raw as Record<string, unknown>;
  if (typeof s.title !== "string") problems.push("Falta o título (title).");
  if (typeof s.statement !== "string") problems.push("Falta o enunciado (statement).");
  if (!Array.isArray(s.objects)) problems.push("Falta a lista de objetos (objects).");
  if (!Array.isArray(s.steps) || !s.steps.length) problems.push("Falta a lista de passos (steps).");
  if (!isObj(s.answer) || typeof s.answer.text !== "string") problems.push("Falta a resposta (answer.text).");
  if (problems.length) throw new ScriptError(problems.join("\n"));

  const objects = s.objects as unknown[];
  const ids = new Set<string>();
  objects.forEach((o, i) => {
    if (!isObj(o) || typeof o.id !== "string" || typeof o.type !== "string") { problems.push(`Objeto nº ${i + 1} sem id ou type.`); return; }
    if (!TYPES.has(o.type)) problems.push(`Objeto "${o.id}": tipo desconhecido "${o.type}".`);
    if (ids.has(o.id)) problems.push(`Id repetido: "${o.id}".`);
    ids.add(o.id);
  });
  // Referências só para objetos já declarados (garante que não haja ciclos)
  const seen = new Set<string>();
  for (const o of objects as ScriptObject[]) {
    if (!o || typeof o.id !== "string") continue;
    for (const r of refsOf(o)) if (!seen.has(r)) problems.push(`Objeto "${o.id}" usa "${r}", que ${ids.has(r) ? "só é declarado depois" : "não existe"}.`);
    seen.add(o.id);
  }
  (s.steps as unknown[]).forEach((st, i) => {
    if (!isObj(st) || typeof st.title !== "string") { problems.push(`Passo ${i + 1} sem título.`); return; }
    if (typeof st.text === "string") st.text = [st.text];
    if (!Array.isArray(st.text)) st.text = [];
    for (const k of ["show", "hide", "focus"] as const) {
      const list = st[k];
      if (list === undefined) continue;
      if (!Array.isArray(list)) { problems.push(`Passo ${i + 1}: "${k}" deve ser uma lista.`); continue; }
      for (const r of list) if (!ids.has(r as string)) problems.push(`Passo ${i + 1}: "${k}" cita "${r}", que não existe.`);
    }
  });
  if (problems.length) throw new ScriptError(problems.join("\n"));
  return { version: 1, ...(s as object) } as SolutionScript;
}

/** Acha o JSON numa resposta de texto (com ou sem bloco ```json). */
export function extractJson(text: string): unknown {
  const fence = /```(?:json)?\s*([\s\S]*?)```/g;
  let best: string | null = null;
  for (let m; (m = fence.exec(text)); ) if (!best || m[1].length > best.length) best = m[1];
  const body = best ?? text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  try {
    return JSON.parse(body);
  } catch (e) {
    throw new ScriptError(`Não consegui ler o JSON da resposta (${(e as Error).message}).`);
  }
}
