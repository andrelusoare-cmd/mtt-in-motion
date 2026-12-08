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
