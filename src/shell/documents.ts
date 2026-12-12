/**
 * Ponte entre a barra superior (menu Arquivo) e os módulos.
 * Cada módulo registra um "documento" que sabe se salvar, se abrir e se desenhar como imagem.
 */
import { createContext, useContext, useEffect, useRef, type Context, type RefObject } from "react";
import type { ExportStyle } from "./exportStyles";

export type ModuleId = "functions" | "geometry" | "solids" | "space" | "solver" | "stats" | "calc" | "complex" | "animate";

export const MODULE_NAMES: Record<ModuleId, string> = {
  functions: "Funções",
  geometry: "Geometria plana",
  solids: "Sólidos 3D",
  space: "Geometria espacial",
  solver: "Resolver",
  stats: "Estatística",
  calc: "Álgebra e cálculo",
  complex: "Números complexos",
  animate: "Animações",
};

export interface ImageOptions {
  style: ExportStyle;
  /** Multiplicador de resolução (2 = o dobro de pixels da tela). */
  scale: number;
  /** Incluir a legenda (ex.: as expressões das funções). */
  legend: boolean;
  /** Marcar os pontos notáveis com as coordenadas. */
  points: boolean;
  /** Onde e em que tamanho desenhar a legenda (o vídeo vertical recorta as laterais). Padrão: canto superior esquerdo. */
  legendPlacement?: { x: number; y: number; scale: number };
}

export interface DocumentHandler {
  /** Parte da aba que está aberta (ex.: o laboratório). Cada parte guarda o seu próprio arquivo. */
  variant?(): string;
  /** Nome sugerido para arquivos novos, sem extensão. */
  suggestedName(): string;
  /** Estado da construção em JSON puro. */
  serialize(): unknown;
  /** Carrega um estado salvo. Lança um Error com mensagem amigável se algo estiver errado. */
  load(data: unknown): void;
  /** Tamanho da área de desenho, em pixels de tela. */
  imageSize(): { width: number; height: number };
  /** Desenho 2D (usado tanto para o PNG quanto para o SVG). */
  paint?(ctx: CanvasRenderingContext2D, opts: ImageOptions): void;
  /**
   * Quadro do vídeo vertical: o módulo enquadra o próprio desenho numa caixa de w × h pixels
   * (com a animação em andamento). `unit` = pixels do vídeo por pixel de layout (1 em 1080 × 1920).
   */
  paintFrame?(ctx: CanvasRenderingContext2D, w: number, h: number, opts: { style: ExportStyle; unit: number }): void;
  /** Desenho que só existe como imagem (cena 3D). */
  renderCanvas?(opts: ImageOptions): HTMLCanvasElement;
  /** O módulo tem algo para mostrar como legenda. */
  hasLegend?: boolean;
  /** Se preenchido, salvar e exportar ficam bloqueados na tela atual, com esta explicação. */
  unavailable?: string;
  /** O módulo tem pontos notáveis que podem ser marcados. */
  hasPoints?: boolean;
}

export const DocumentRegistry = createContext<Map<ModuleId, RefObject<DocumentHandler>>>(new Map());

/** Registra o documento do módulo. O handler pode mudar a cada render (sempre usa o mais recente). */
export function useDocument(id: ModuleId, handler: DocumentHandler) {
  useRegisteredDocument(DocumentRegistry, id, handler);
}

/** Registra um documento num registro qualquer (ex.: os laboratórios dentro da aba Sólidos). */
export function useRegisteredDocument<K>(ctx: Context<Map<K, RefObject<DocumentHandler>>>, id: K, handler: DocumentHandler) {
  const registry = useContext(ctx);
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    registry.set(id, ref);
    return () => { registry.delete(id); };
  }, [registry, id]);
}

/* ------------------------------------------------------------------ */
/* Formato do arquivo (.mtt)                                           */
/* ------------------------------------------------------------------ */

export const FILE_EXT = "mtt";
const APP = "mtt-in-motion";
const VERSION = 1;

export interface MttFile {
  app: typeof APP;
  version: number;
  module: ModuleId;
  savedAt: string;
  data: unknown;
}

export function encodeFile(module: ModuleId, data: unknown): string {
  const file: MttFile = { app: APP, version: VERSION, module, savedAt: new Date().toISOString(), data };
  return JSON.stringify(file, null, 2);
}

export function decodeFile(text: string): MttFile {
  let f: Partial<MttFile>;
  try {
    f = JSON.parse(text);
  } catch {
    throw new Error("Este arquivo não é uma construção do MTT in Motion (não foi possível ler o conteúdo).");
  }
  if (!f || typeof f !== "object" || f.app !== APP) throw new Error("Este arquivo não é uma construção do MTT in Motion.");
  if (typeof f.version !== "number" || f.version > VERSION) {
    throw new Error("Este arquivo foi salvo por uma versão mais nova do MTT in Motion. Atualize o programa para abri-lo.");
  }
  if (!f.module || !(f.module in MODULE_NAMES)) throw new Error("O arquivo não diz a qual módulo pertence.");
  return f as MttFile;
}

/* ------------------------------------------------------------------ */
/* Pequenos validadores usados pelos módulos ao abrir arquivos         */
/* ------------------------------------------------------------------ */

export const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
export const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
export const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
export const str = (v: unknown, fallback: string) => (typeof v === "string" ? v : fallback);
export function oneOf<T extends string>(v: unknown, options: readonly T[], fallback: T): T {
  return options.includes(v as T) ? (v as T) : fallback;
}
