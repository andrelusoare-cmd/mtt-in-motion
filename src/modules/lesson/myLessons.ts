/**
 * "Minhas aulas": roteiros criados ou duplicados pelo professor.
 * Ficam guardados no próprio computador (armazenamento local do app) e podem
 * ser exportados num arquivo .mttaula para levar a outra máquina ou passar a um colega.
 */
import { useSyncExternalStore } from "react";
import { sanitizeBoard } from "./board/ink";
import { genById } from "./exercises";
import type { Grade, Lesson, Level, Step, Theme } from "./lessons";
import { THEMES } from "./lessons";
import type { Question, QuestionAnswer } from "./questions";
import { isSnapshot, type Scene } from "./scene";
import { MODULE_NAMES, type ModuleId } from "../../shell/documents";

const KEY = "mtt-in-motion:minhas-aulas:v1";
export const LESSON_EXT = "mttaula";

let cache: Lesson[] | null = null;
const listeners = new Set<() => void>();

function read(): Lesson[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    cache = Array.isArray(list) ? list.map((l) => { try { return sanitizeLesson(l); } catch { return null; } }).filter((l): l is Lesson => !!l) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(list: Lesson[]) {
  cache = list;
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* armazenamento cheio: fica só na memória */ }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function useMyLessons(): Lesson[] {
  return useSyncExternalStore(subscribe, read, read);
}

export function getMyLesson(id: string) { return read().find((l) => l.id === id); }

/** Salva (cria ou substitui pelo id). */
export function saveMyLesson(l: Lesson) {
  const now = new Date().toISOString();
  const saved: Lesson = { ...l, custom: { createdAt: l.custom?.createdAt ?? now, updatedAt: now, from: l.custom?.from } };
  const list = read();
  const i = list.findIndex((x) => x.id === l.id);
  write(i >= 0 ? list.map((x, k) => (k === i ? saved : x)) : [saved, ...list]);
  return saved;
}

export function deleteMyLesson(id: string) { write(read().filter((l) => l.id !== id)); }

const newId = () => `minha-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

/** Cena em JSON puro (as construções de geometria do banco viram objetos prontos). */
export function plainScene(s: Scene | undefined): Scene | undefined {
  if (!s) return undefined;
  if (!isSnapshot(s) && s.module === "geometry" && s.build) {
    const { build, ...rest } = s;
    return JSON.parse(JSON.stringify({ ...rest, objects: build() }));
  }
  return JSON.parse(JSON.stringify(s));
}

/** Cópia editável de qualquer aula (do banco ou das minhas). */
export function duplicate(l: Lesson, titleSuffix = " (cópia)"): Lesson {
  const now = new Date().toISOString();
  return {
    ...JSON.parse(JSON.stringify({ ...l, steps: [] })),
    id: newId(),
    kind: "roteiro",
    title: l.title + titleSuffix,
    steps: l.steps.map((s) => ({ ...JSON.parse(JSON.stringify({ ...s, scene: undefined, reveal: undefined })), scene: plainScene(s.scene), reveal: plainScene(s.reveal) })),
    custom: { createdAt: now, updatedAt: now, from: l.custom ? l.custom.from : l.id },
  };
}

export function blankLesson(): Lesson {
  const now = new Date().toISOString();
  return {
    id: newId(), area: "mix", kind: "roteiro", title: "Nova aula", summary: "", grades: [], bncc: [], theme: undefined, level: "base",
    steps: [{ title: "Introdução", text: [""] }],
    custom: { createdAt: now, updatedAt: now },
  };
}

/* ------------------------------------------------------------------ */
/* Arquivo .mttaula                                                    */
/* ------------------------------------------------------------------ */

export function encodeLesson(l: Lesson): string {
  return JSON.stringify({ app: "mtt-in-motion", kind: "aula", version: 1, savedAt: new Date().toISOString(), lesson: l }, null, 2);
}

export function decodeLesson(text: string): Lesson {
  let f: unknown;
  try { f = JSON.parse(text); } catch { throw new Error("Este arquivo não é uma aula do MTT in Motion."); }
  const o = f as Record<string, unknown>;
  if (!o || o.app !== "mtt-in-motion" || o.kind !== "aula") throw new Error("Este arquivo não é uma aula do MTT in Motion (.mttaula).");
  if (typeof o.version !== "number" || o.version > 1) throw new Error("Esta aula foi salva por uma versão mais nova do MTT in Motion.");
  const l = sanitizeLesson(o.lesson);
  // Uma aula importada vira uma aula nova (não sobrescreve a de mesmo id)
  return { ...l, id: newId() };
}

/* ------------------------------------------------------------------ */
/* Validação (arquivos de outras pessoas e dados antigos)              */
/* ------------------------------------------------------------------ */

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const MODULES = Object.keys(MODULE_NAMES) as ModuleId[];

function sanitizeScene(v: unknown): Scene | undefined {
  if (!isObj(v) || !MODULES.includes(v.module as ModuleId)) return undefined;
  if ("snapshot" in v) return { module: v.module as ModuleId, snapshot: v.snapshot };
  if (v.module === "geometry") return Array.isArray(v.objects) ? (v as unknown as Scene) : undefined;
  if (v.module === "functions" && !Array.isArray(v.expressions)) return undefined;
  if (v.module === "solids" && typeof v.kind !== "string") return undefined;
  if (v.module === "stats" && typeof v.mode !== "string") return undefined;
  if (v.module === "space" || v.module === "solver") return undefined;
  return v as unknown as Scene;
}

function sanitizeAnswer(v: unknown): QuestionAnswer {
  if (!isObj(v)) return { type: "number", expr: "" };
  switch (v.type) {
    case "set": return { type: "set", exprs: strs(v.exprs) };
    case "point": return { type: "point", x: str(v.x), y: str(v.y) };
    case "open": return { type: "open", ...(str(v.tex) ? { tex: str(v.tex) } : {}) };
    case "choice": {
      const options = strs(v.options);
      const c = typeof v.correct === "number" ? Math.max(0, Math.min(options.length - 1, Math.round(v.correct))) : 0;
      return { type: "choice", options, correct: c };
    }
    default: return { type: "number", expr: str(v.expr), ...(typeof v.tol === "number" ? { tol: v.tol } : {}) };
  }
}

function sanitizeQuestion(v: unknown): Question | undefined {
  if (!isObj(v)) return undefined;
  return { prompt: strs(v.prompt), vars: str(v.vars), answer: sanitizeAnswer(v.answer), hint: str(v.hint), solution: strs(v.solution) };
}

function sanitizeStep(v: unknown): Step {
  if (!isObj(v)) return { title: "Passo" };
  const ex = typeof v.exercise === "string" && genById(v.exercise) ? v.exercise : undefined;
  return {
    title: str(v.title, "Passo"),
    text: strs(v.text),
    scene: sanitizeScene(v.scene),
    exercise: ex,
    seed: ex && typeof v.seed === "number" ? v.seed : undefined,
    question: ex ? undefined : sanitizeQuestion(v.question),
    reveal: sanitizeScene(v.reveal),
    note: typeof v.note === "string" && v.note ? v.note : undefined,
    board: sanitizeBoard(v.board),
    progressive: v.progressive === true ? true : undefined,
  };
}

export function sanitizeLesson(v: unknown): Lesson {
  if (!isObj(v) || !Array.isArray(v.steps)) throw new Error("A aula está incompleta.");
  const grades = (Array.isArray(v.grades) ? v.grades : []).filter((g): g is Grade => g === 1 || g === 2 || g === 3);
  const theme = THEMES.some((t) => t.id === v.theme) ? (v.theme as Theme) : undefined;
  const area = ["functions", "geometry", "solids", "stats", "mix"].includes(v.area as string) ? (v.area as Lesson["area"]) : "mix";
  const c = isObj(v.custom) ? v.custom : {};
  const steps = v.steps.map(sanitizeStep);
  return {
    id: str(v.id) || newId(),
    area, kind: "roteiro",
    title: str(v.title, "Aula sem título"),
    summary: str(v.summary),
    grades, theme,
    bncc: strs(v.bncc).filter((b) => /^EM13MAT\d{3}$/.test(b)),
    level: (v.level === "vestibular" ? "vestibular" : "base") as Level,
    steps: steps.length ? steps : [{ title: "Passo 1", text: [""] }],
    custom: { createdAt: str(c.createdAt, new Date().toISOString()), updatedAt: str(c.updatedAt, new Date().toISOString()), from: typeof c.from === "string" ? c.from : undefined },
  };
}

/** Descrição curta de uma cena (para o editor). */
export function describeScene(s: Scene): string {
  const mod = MODULE_NAMES[s.module as ModuleId] ?? s.module;
  if (isSnapshot(s)) {
    const d = s.snapshot as Record<string, unknown> | null;
    if (s.module === "functions" && d && Array.isArray(d.expressions)) {
      const xs = (d.expressions as { text?: string }[]).map((e) => e.text).filter(Boolean);
      return `${mod}: ${xs.join(" · ") || "plano vazio"}`;
    }
    if (s.module === "solids" && d && typeof d.lab === "string") {
      const labs: Record<string, string> = { solidos: "construtor de sólidos", revolucao: "laboratório de revolução", superficies: "laboratório de superfícies", conicas: "laboratório de cônicas" };
      return `${mod}: ${labs[d.lab] ?? d.lab}`;
    }
    if ((s.module === "geometry" || s.module === "space") && d && Array.isArray(d.objects)) return `${mod}: ${d.objects.length} objetos`;
    if (s.module === "stats" && d && typeof d.mode === "string") {
      const ds = d.dataset as { title?: string } | undefined;
      return `${mod}: ${d.mode === "analise" ? ds?.title ?? "dados" : `simulação (${d.mode})`}`;
    }
    if (s.module === "solver" && d && isObj(d.script)) return `${mod}: ${str((d.script as Record<string, unknown>).title, "questão")}`;
    return mod;
  }
  switch (s.module) {
    case "functions": return `${mod}: ${s.expressions.filter(Boolean).join(" · ")}`;
    case "geometry": return `${mod}: ${(s.objects ?? s.build?.() ?? []).length} objetos`;
    case "solids": return `${mod}: ${s.kind}${s.mode ? ` (${s.mode})` : ""}`;
    case "stats": return `${mod}: ${s.mode === "analise" ? s.title ?? "dados" : `simulação (${s.mode})`}`;
  }
}
