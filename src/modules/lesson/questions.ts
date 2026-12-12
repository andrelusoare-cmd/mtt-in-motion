/**
 * Questões escritas pelo professor no editor de roteiros.
 *
 * Os números podem ser sorteados: o professor declara variáveis
 * ("a = 2..9", "b = -5..5 ≠ 0", "r = {2; 3; 5}", "c = a·b") e usa [[a]], [[a·b]]
 * ou [[+b]] (com sinal, para montar expressões) no enunciado, nas alternativas
 * e na resolução. A resposta é uma conta na notação do app ("π·r²", "2√3", "a/b").
 */
import { evaluate, parse } from "mathjs";
import { normalize } from "../../plot/expressions";
import type { AnswerSpec } from "./answer";
import { texNum } from "./answer";
import { rng, type Exercise, type Rng } from "./exercises";
import type { Scene } from "./scene";

export type QuestionAnswer =
  | { type: "number"; expr: string; tol?: number }
  | { type: "set"; exprs: string[] }
  | { type: "point"; x: string; y: string }
  | { type: "choice"; options: string[]; correct: number }
  | { type: "open"; tex?: string };

export interface Question {
  prompt: string[];
  /** Uma variável por linha. */
  vars?: string;
  answer: QuestionAnswer;
  hint?: string;
  solution: string[];
}

/* ------------------------------------------------------------------ */
/* Variáveis                                                           */
/* ------------------------------------------------------------------ */

export type VarDef =
  /** min e max podem ser contas com as variáveis anteriores ("b + 1..b + 4"). */
  | { name: string; kind: "range"; min: string; max: string; step: number; nonzero: boolean }
  | { name: string; kind: "list"; values: number[] }
  | { name: string; kind: "formula"; expr: string };

const NAME = /^[a-zA-Zα-ωΑ-Ω][a-zA-Z0-9_]*$/;
const RESERVED = new Set(["e", "pi", "x", "y", "i", "sen", "cos", "tg", "log", "ln", "sqrt"]);

/** Converte a notação de sala para uma conta que o math.js entende. */
export function toMath(expr: string): string {
  return normalize(
    expr
      .replace(/√\s*([\d.,]+|[a-zA-Z]\w*)/g, "√($1)")
      .replace(/(\d),(\d)/g, "$1.$2"),
  ).replace(/(\d)\s*(sqrt|pi)/g, "$1*$2");
}

const toNumber = (s: string) => Number(s.trim().replace(",", ".").replace("−", "-"));

/** Lê as definições de variáveis. Devolve também os erros, linha a linha. */
export function parseVars(text = ""): { defs: VarDef[]; errors: string[] } {
  const defs: VarDef[] = [];
  const errors: string[] = [];
  text.split(/\n|;(?![^{]*\})/).map((l) => l.trim()).filter(Boolean).forEach((line) => {
    const m = /^([^=]+)=(.+)$/.exec(line);
    const name = m?.[1].trim() ?? "";
    if (!m || !NAME.test(name)) { errors.push(`"${line}": escreva como a = 1..9`); return; }
    if (RESERVED.has(name)) { errors.push(`"${name}" é reservado (use outra letra)`); return; }
    if (defs.some((d) => d.name === name)) { errors.push(`"${name}" foi definida duas vezes`); return; }
    const body = m[2].trim();
    const range = /^(.+?)\s*\.\.\s*(.+?)(?:\s*(?:passo|step)\s*([\d.,]+))?\s*((?:≠|!=|<>)\s*0)?$/i.exec(body);
    if (range) {
      const step = range[3] ? toNumber(range[3]) : 1;
      const known = Object.fromEntries(defs.map((d) => [d.name, 1]));
      const lo = evalExpr(range[1], known), hi = evalExpr(range[2], known);
      if (Number.isNaN(lo) || Number.isNaN(hi) || !(step > 0)) { errors.push(`"${line}": intervalo inválido`); return; }
      if (Math.abs(hi - lo) / step > 10000) { errors.push(`"${line}": passo pequeno demais`); return; }
      defs.push({ name, kind: "range", min: range[1], max: range[2], step, nonzero: !!range[4] });
      return;
    }
    const list = /^\{(.+)\}$/.exec(body);
    if (list) {
      const values = list[1].split(/;|\s+/).filter(Boolean).map(toNumber);
      if (!values.length || values.some((v) => !Number.isFinite(v))) { errors.push(`"${line}": lista inválida (separe com ;)`); return; }
      defs.push({ name, kind: "list", values });
      return;
    }
    defs.push({ name, kind: "formula", expr: body });
  });
  return { defs, errors };
}

/** Sorteia os valores das variáveis (as fórmulas usam as anteriores). */
export function sampleVars(defs: VarDef[], r: Rng): Record<string, number> {
  const scope: Record<string, number> = {};
  for (const d of defs) {
    if (d.kind === "range") {
      const lo = evalExpr(d.min, scope), hi = evalExpr(d.max, scope);
      if (Number.isNaN(lo) || Number.isNaN(hi) || hi < lo) { scope[d.name] = NaN; continue; }
      const n = Math.floor((hi - lo) / d.step + 1e-9);
      let v = 0;
      for (let k = 0; k < 50; k++) {
        v = round(lo + r.int(0, n) * d.step);
        if (!d.nonzero || v !== 0) break;
      }
      if (d.nonzero && v === 0) v = lo !== 0 ? lo : hi;
      scope[d.name] = v;
    } else if (d.kind === "list") scope[d.name] = r.pick(d.values);
    else scope[d.name] = evalExpr(d.expr, scope);
  }
  return scope;
}

const round = (v: number) => Math.round(v * 1e9) / 1e9;

/** Valor de uma conta com as variáveis sorteadas. NaN se não der para calcular. */
export function evalExpr(expr: string, scope: Record<string, number> = {}): number {
  try {
    const v = evaluate(toMath(expr), { ...scope });
    return typeof v === "number" && Number.isFinite(v) ? round(v) : typeof v === "boolean" ? Number(v) : NaN;
  } catch {
    return NaN;
  }
}

/** Escreve a resposta exata em LaTeX quando ela não usa variáveis (ex.: 2\sqrt{3}). */
function exactTex(expr: string, value: number, hasVars: boolean): string | undefined {
  if (hasVars || /^\s*-?[\d.,]+\s*$/.test(expr)) return undefined;
  try {
    return parse(toMath(expr)).toTex({ implicit: "hide", parenthesis: "auto" })
      .replace(/\\cdot\s*\\pi/g, "\\pi").replace(/\\cdot\s*\\sqrt/g, "\\sqrt")
      .replace(/(\d)\.(\d)/g, "$1{,}$2").replace(/\\frac\{-/g, "-\\frac{") + (Math.abs(value) > 0 && !Number.isInteger(value) ? ` \\approx ${texNum(value)}` : "");
  } catch {
    return undefined;
  }
}

/** Respostas com π viram "16π ≈ 50,27" quando o múltiplo de π é simples. */
function piTex(expr: string, value: number): string | undefined {
  if (!/π|pi/.test(expr) || value === 0) return undefined;
  for (const d of [1, 2, 3, 4, 6]) {
    const k = (value / Math.PI) * d;
    if (Math.abs(k - Math.round(k)) < 1e-6) {
      const n = Math.round(k);
      const coef = Math.abs(n) === 1 ? (n < 0 ? "-" : "") : String(n);
      return (d === 1 ? `${coef}\\pi` : `\\dfrac{${coef}\\pi}{${d}}`) + ` \\approx ${texNum(value)}`;
    }
  }
  return undefined;
}

/* ------------------------------------------------------------------ */
/* Substituição no texto                                               */
/* ------------------------------------------------------------------ */

/** Troca [[conta]] pelo valor. Dentro de $...$ usa a vírgula do LaTeX. */
export function fill(text: string, scope: Record<string, number>): string {
  let math = false;
  let out = "";
  const re = /\\\$|\$|\[\[([^\]]+)\]\]/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    out += text.slice(last, m.index);
    last = re.lastIndex;
    if (m[0] === "\\$") { out += m[0]; continue; }
    if (m[0] === "$") { math = !math; out += "$"; continue; }
    let e = m[1].trim();
    const signed = e.startsWith("+");
    if (signed) e = e.slice(1);
    const v = evalExpr(e, scope);
    if (Number.isNaN(v)) { out += "?"; continue; }
    if (signed && v === 0) { out = out.trimEnd(); continue; }
    const n = texNum(Math.abs(v));
    // Coeficiente 1 antes de uma letra some: "1x" vira "x", "-1x" vira "-x"
    const coef = Math.abs(v) === 1 && /^\s?[a-zA-Z\\(]/.test(text.slice(last)) && !/^\s?\\(cdot|dfrac|frac|quad|Rightarrow|approx|le|ge|text)/.test(text.slice(last));
    const body = coef ? "" : math ? n : n.replace("{,}", ",");
    if (signed) out += v < 0 ? `- ${body}` : `+ ${body}`;
    else out += v < 0 ? (math ? `-${body}` : `−${body}`) : body;
  }
  return out + text.slice(last);
}

/* ------------------------------------------------------------------ */
/* Questão → exercício do modo aula                                    */
/* ------------------------------------------------------------------ */

export const hasRandom = (q: Question) => parseVars(q.vars).defs.some((d) => d.kind !== "formula");

export function makeQuestion(q: Question, r: Rng, scene?: Scene, reveal?: Scene): Exercise {
  const { defs } = parseVars(q.vars);
  const scope = sampleVars(defs, r);
  const hasVars = defs.length > 0;
  const f = (t: string) => fill(t, scope);
  let answer: AnswerSpec;
  const a = q.answer;
  if (a.type === "number") {
    const value = evalExpr(a.expr, scope);
    answer = { type: "number", value, tex: exactTex(a.expr, value, hasVars) ?? piTex(a.expr, value), tol: a.tol };
  } else if (a.type === "set") {
    answer = { type: "set", values: a.exprs.map((e) => evalExpr(e, scope)).filter((v) => !Number.isNaN(v)) };
  } else if (a.type === "point") {
    answer = { type: "point", x: evalExpr(a.x, scope), y: evalExpr(a.y, scope) };
  } else if (a.type === "open") {
    answer = { type: "open", tex: a.tex ? f(a.tex) : undefined };
  } else {
    answer = { type: "choice", options: a.options.map(f), correct: a.correct };
  }
  return {
    prompt: q.prompt.map(f),
    answer,
    hint: q.hint ? f(q.hint) : "Releia o enunciado e anote os dados antes de calcular.",
    solution: q.solution.length ? q.solution.map(f) : ["O professor não escreveu a resolução desta questão."],
    scene,
    reveal,
    placeholder: a.type === "point" ? "(x; y)" : a.type === "set" ? "valores separados por ;" : undefined,
  };
}

/** Problemas que impedem a questão de funcionar (mostrados no editor). */
export function questionProblems(q: Question): string[] {
  const out: string[] = [];
  const { defs, errors } = parseVars(q.vars);
  out.push(...errors);
  if (!q.prompt.some((p) => p.trim())) out.push("Escreva o enunciado.");
  // Confere com alguns sorteios se a resposta sempre dá um número
  const tries = defs.some((d) => d.kind !== "formula") ? 6 : 1;
  const bad = new Set<string>();
  for (let k = 0; k < tries; k++) {
    const r = rng(k * 7919 + 1);
    const scope = sampleVars(defs, r);
    for (const d of defs) if (Number.isNaN(scope[d.name])) bad.add(`Não consegui calcular a variável ${d.name}.`);
    const a = q.answer;
    const exprs = a.type === "number" ? [a.expr] : a.type === "set" ? a.exprs : a.type === "point" ? [a.x, a.y] : [];
    for (const e of exprs) if (Number.isNaN(evalExpr(e, scope))) bad.add(e.trim() ? `A resposta "${e}" não deu um número.` : "Preencha a resposta.");
  }
  out.push(...bad);
  if (q.answer.type === "choice") {
    if (q.answer.options.filter((o) => o.trim()).length < 2) out.push("Escreva pelo menos duas alternativas.");
    if (!q.answer.options[q.answer.correct]?.trim()) out.push("Marque a alternativa correta.");
  }
  if (q.answer.type === "set" && !q.answer.exprs.some((e) => e.trim())) out.push("Escreva pelo menos um valor da resposta.");
  return out;
}

export const emptyQuestion = (): Question => ({
  prompt: [""],
  answer: { type: "number", expr: "" },
  hint: "",
  solution: [""],
});
