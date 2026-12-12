/**
 * Conferência das respostas dos alunos.
 * Aceita a notação de sala: vírgula decimal, frações (1/2), raízes (2√3), π (3π),
 * listas ("-1; 3", "-1 e 3", "x = -1 ou x = 3") e pares ordenados ("(2; 3)" ou "(2, 3)").
 */
import { evaluate } from "mathjs";
import { normalize } from "../../plot/expressions";

export type AnswerSpec =
  /** Um número. `tex` é como a resposta exata aparece na resolução (ex.: "50\\pi"). */
  | { type: "number"; value: number; tex?: string; tol?: number }
  /** Vários números, em qualquer ordem (ex.: as raízes). */
  | { type: "set"; values: number[]; tex?: string }
  /** Par ordenado (x, y). */
  | { type: "point"; x: number; y: number; tex?: string }
  /** Múltipla escolha: alternativas em texto com $tex$. */
  | { type: "choice"; options: string[]; correct: number }
  /** Discursiva: o aluno resolve no caderno, vê a resolução e diz se acertou. `tex` é o resultado final. */
  | { type: "open"; tex?: string };

export interface Verdict {
  ok: boolean;
  /** Mensagem curta para o aluno. */
  message: string;
}

/** Interpreta um número digitado pelo aluno. Devolve NaN se não entender. */
export function parseNumber(raw: string): number {
  let s = raw.trim().toLowerCase();
  if (!s) return NaN;
  s = s
    .replace(/^[a-z]\s*=\s*/, "") // "x = 3"
    .replace(/\s*(graus?|°|u[²³23]?|cm[²³23]?|m[²³23]?|unidades?)\s*$/, "")
    .replace(/√\s*(\d+(?:[.,]\d+)?)/g, "√($1)")
    .replace(/\bpi\b/g, "π");
  s = normalize(s).replace(/(\d)\s*(sqrt|pi)/g, "$1*$2").replace(/\)\s*(\d|sqrt|pi|\()/g, ")*$1");
  if (!/^[\d\s.+\-*/^()a-z]*$/.test(s)) return NaN;
  if (/[a-z]/.test(s.replace(/sqrt|pi/g, ""))) return NaN;
  try {
    const v = evaluate(s);
    return typeof v === "number" && Number.isFinite(v) ? v : NaN;
  } catch {
    return NaN;
  }
}

/** Separa uma lista de números: ";", " e ", " ou ", ou vírgula seguida de espaço. */
export function parseList(raw: string): number[] {
  const s = raw
    .replace(/[{}[\]]/g, " ")
    .replace(/\b[a-z]\s*[₁₂12]?\s*=\s*/gi, " ")
    .trim();
  const parts = s.split(/\s*;\s*|\s+e\s+|\s+ou\s+|,\s+|\s{2,}/).filter((p) => p.trim());
  return parts.map(parseNumber);
}

/** Interpreta um par ordenado: "(2; 3)", "(2, 3)" ou "(2,5; -1)". */
export function parsePoint(raw: string): [number, number] | null {
  const s = raw.trim().replace(/^[a-z]\s*=\s*/i, "").replace(/^\(\s*|\s*\)$/g, "");
  let parts: string[];
  if (s.includes(";")) parts = s.split(";");
  else if (/,\s/.test(s)) parts = s.split(/,\s+/);
  else parts = s.split(",");
  if (parts.length !== 2) return null;
  const x = parseNumber(parts[0]), y = parseNumber(parts[1]);
  return Number.isNaN(x) || Number.isNaN(y) ? null : [x, y];
}

/** Iguais dentro da tolerância (absoluta 0,01 ou relativa 0,5%, a maior). */
export function near(a: number, b: number, tol?: number) {
  return Math.abs(a - b) <= (tol ?? Math.max(0.01, 0.005 * Math.abs(b)));
}

export function check(spec: AnswerSpec, input: string | number): Verdict {
  switch (spec.type) {
    case "open":
      return input === "ok" ? { ok: true, message: "Boa! Resolução conferida." } : { ok: false, message: "Compare seu caminho com a resolução." };
    case "choice": {
      const ok = input === spec.correct;
      return { ok, message: ok ? "Isso mesmo!" : "Não é essa. Pense de novo." };
    }
    case "number": {
      const v = parseNumber(String(input));
      if (Number.isNaN(v)) return { ok: false, message: "Não entendi o número. Use vírgula para decimais, como 2,5, ou frações como 3/4." };
      if (near(v, spec.value, spec.tol)) return { ok: true, message: "Correto!" };
      if (spec.value !== 0 && near(-v, spec.value, spec.tol)) return { ok: false, message: "Quase: confira o sinal." };
      if (Math.abs(v - spec.value) <= Math.max(0.1, 0.03 * Math.abs(spec.value))) {
        return { ok: false, message: "Está perto. Confira as contas ou o arredondamento." };
      }
      return { ok: false, message: "Ainda não. Tente de novo." };
    }
    case "set": {
      const vs = parseList(String(input));
      if (!vs.length || vs.some(Number.isNaN)) return { ok: false, message: "Não entendi. Separe os valores com ponto e vírgula, como -1; 3." };
      const want = [...spec.values];
      let hits = 0;
      for (const v of vs) {
        const i = want.findIndex((w) => near(v, w));
        if (i >= 0) { hits++; want.splice(i, 1); }
      }
      if (hits === spec.values.length && vs.length === spec.values.length) return { ok: true, message: "Correto!" };
      if (hits === spec.values.length) return { ok: false, message: "Você encontrou todos, mas escreveu valores a mais." };
      if (hits > 0) return { ok: false, message: `Você acertou ${hits} de ${spec.values.length}. Falta encontrar o resto.` };
      if (vs.length !== spec.values.length) {
        return { ok: false, message: `Ainda não. Repare que a resposta tem ${spec.values.length} ${spec.values.length === 1 ? "valor" : "valores"}.` };
      }
      return { ok: false, message: "Ainda não. Tente de novo." };
    }
    case "point": {
      const p = parsePoint(String(input));
      if (!p) return { ok: false, message: "Escreva o ponto como (x; y), por exemplo (2; -1)." };
      const okX = near(p[0], spec.x), okY = near(p[1], spec.y);
      if (okX && okY) return { ok: true, message: "Correto!" };
      if (near(p[0], spec.y) && near(p[1], spec.x)) return { ok: false, message: "Você trocou a ordem: primeiro x, depois y." };
      if (okX) return { ok: false, message: "O x está certo. Confira o y." };
      if (okY) return { ok: false, message: "O y está certo. Confira o x." };
      return { ok: false, message: "Ainda não. Tente de novo." };
    }
  }
}

/** Número em notação brasileira para LaTeX (vírgula decimal, até 2 casas). */
export function texNum(n: number, digits = 2): string {
  const r = Math.round(n * 10 ** digits) / 10 ** digits;
  const s = (Object.is(r, -0) ? 0 : r).toString().replace(".", "{,}");
  return s.replace(/^-/, "-");
}

/** Número em notação brasileira para texto simples. */
export function brNum(n: number, digits = 2): string {
  return texNum(n, digits).replace("{,}", ",");
}
