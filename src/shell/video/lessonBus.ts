/**
 * Canal entre o modo aula e o gravador de vídeo.
 * O painel da aula publica o passo atual (para as legendas) e obedece a comandos
 * (ir a um passo, mostrar a resolução) quando o vídeo grava o roteiro sozinho.
 */

export interface LessonSnapshot {
  lessonTitle: string;
  area: string;
  index: number;
  total: number;
  done: boolean;
  /** Todos os passos, com o texto que cada um mostra (para o vídeo calcular o tempo de leitura). */
  steps: { title: string; exercise: boolean; text: string[]; solution?: string[] }[];
  step: {
    title: string;
    text: string[];
    /** Enunciado, alternativas e resolução, se o passo for um exercício. */
    exercise?: { prompt: string[]; options?: string[]; solution: string[]; revealed: boolean };
  } | null;
}

export type LessonCommand = { type: "goto"; index: number } | { type: "reveal" } | { type: "finish" };

let current: LessonSnapshot | null = null;
const listeners = new Set<(s: LessonSnapshot | null) => void>();
let commandHandler: ((c: LessonCommand) => void) | null = null;

export function publishLesson(s: LessonSnapshot | null) {
  current = s;
  listeners.forEach((l) => l(s));
}

export const currentLesson = () => current;

export function onLesson(l: (s: LessonSnapshot | null) => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

/** O painel da aula registra quem executa os comandos. */
export function handleLessonCommands(h: ((c: LessonCommand) => void) | null) {
  commandHandler = h;
}

export function sendLessonCommand(c: LessonCommand) {
  commandHandler?.(c);
}

/* ------------------------------------------------------------------ */
/* Resolver: a resolução passo a passo vira vídeo                      */
/* ------------------------------------------------------------------ */

/**
 * O Resolver publica a questão aberta (enquanto a aba está ativa) e obedece a "ir ao passo".
 * O índice -1 é a tela do enunciado (só a figura dada), e steps.length é a resposta.
 */
export interface SolverSnapshot {
  title: string;
  source?: string;
  statement: string;
  choices?: string[];
  steps: { title: string; text: string[]; formula?: string; /** Segundos que a animação do passo leva. */ anim: number }[];
  answer: string;
  index: number;
}

export type SolverCommand = { type: "goto"; index: number };

let solver: SolverSnapshot | null = null;
const solverListeners = new Set<(s: SolverSnapshot | null) => void>();
let solverHandler: ((c: SolverCommand) => void) | null = null;

export function publishSolver(s: SolverSnapshot | null) {
  solver = s;
  solverListeners.forEach((l) => l(s));
}
export const currentSolver = () => solver;
export function onSolver(l: (s: SolverSnapshot | null) => void) {
  solverListeners.add(l);
  return () => { solverListeners.delete(l); };
}
export function handleSolverCommands(h: ((c: SolverCommand) => void) | null) {
  solverHandler = h;
}
export function sendSolverCommand(c: SolverCommand) {
  solverHandler?.(c);
}

/* ------------------------------------------------------------------ */
/* Abrir o gravador de qualquer lugar (botão "Gerar vídeo")            */
/* ------------------------------------------------------------------ */

/** Abre a janela do vídeo já pronta para gravar a resolução/roteiro inteiro sozinho. */
export interface VideoRequest { auto: boolean }
const openers = new Set<(r: VideoRequest) => void>();
export function onVideoRequest(l: (r: VideoRequest) => void) {
  openers.add(l);
  return () => { openers.delete(l); };
}
export function requestVideo(r: VideoRequest = { auto: true }) {
  openers.forEach((l) => l(r));
}
