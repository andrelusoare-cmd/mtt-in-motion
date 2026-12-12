/**
 * Cenas do modo aula: um roteiro ou exercício pede que um módulo mostre algo
 * (funções, uma construção de geometria, um sólido), e o módulo obedece.
 * Os módulos ficam sempre montados, então basta cada um registrar seu tratador.
 */
import { useEffect, useRef } from "react";
import { theme } from "../../theme/tokens";
import type { GeoObject } from "../geometry/model";
import type { SolidKind } from "../solids/catalog";
import type { ViewMode } from "../solids/SolidScene";
import type { ChartKind } from "../stats/data";
import type { DataOptions } from "../stats/draw";
import type { Mode as StatsMode, SimConfig } from "../stats/sim";

export interface View2D { cx: number; cy: number; scale: number }

export interface FunctionsScene {
  module: "functions";
  /** Uma expressão por linha, na notação do app (ex.: "y = x² - 4"). */
  expressions: string[];
  /** Valores iniciais dos parâmetros (sliders). */
  params?: Record<string, number | { value: number; min?: number; max?: number; step?: number; playing?: boolean }>;
  view?: View2D;
}

export interface GeometryScene {
  module: "geometry";
  /** Monta os objetos (roteiros escritos no código). */
  build?: () => GeoObject[];
  /** Objetos prontos (roteiros do editor, que precisam virar JSON). */
  objects?: GeoObject[];
  /** Mostra os comprimentos dos lados. */
  measures?: boolean;
  view?: View2D;
}

export interface SolidsScene {
  module: "solids";
  kind: SolidKind;
  values?: Record<string, number>;
  mode?: ViewMode;
  /** Plano de corte (inclinação em graus, posição de 0 a 1). Ausente: sem corte. */
  cut?: { tilt: number; position: number };
  autoRotate?: boolean;
}

export interface StatsScene {
  module: "stats";
  /** "analise" (dados) ou uma simulação: moedas, dados, lgn, arvore, binomial, normal. */
  mode: StatsMode;
  /** Dados na notação do app ("7; 8,5; 6" ou "Ônibus: 12; Carro: 5"). */
  data?: string;
  title?: string;
  unit?: string;
  /** Opções do gráfico (o que fica oculto num exercício para não entregar a resposta). */
  options?: Partial<DataOptions> & { chart?: ChartKind };
  sim?: { [K in keyof SimConfig]?: Partial<SimConfig[K]> };
  /** Lançamentos já feitos quando a cena aparece. */
  trials?: number;
  /** Começa lançando sozinho, nesta velocidade (lançamentos por segundo). */
  play?: boolean;
  speed?: number;
}

/**
 * Cena capturada pelo editor de roteiros: o estado completo de uma aba,
 * no mesmo formato do arquivo .mtt (funciona em todas as abas, inclusive
 * Geometria espacial, Resolver e os laboratórios de sólidos).
 */
export interface SnapshotScene {
  module: AnyModule;
  snapshot: unknown;
}

export type AnyModule = "functions" | "geometry" | "solids" | "space" | "solver" | "stats" | "calc" | "complex" | "animate";

export type ModuleScene = FunctionsScene | GeometryScene | SolidsScene | StatsScene;
export type Scene = ModuleScene | SnapshotScene;
export type ModuleId = ModuleScene["module"];

export const isSnapshot = (s: Scene): s is SnapshotScene => "snapshot" in s;

type Handler = (s: Scene) => void;
const handlers = new Map<ModuleId, (s: ModuleScene) => void>();
const listeners = new Set<Handler>();
let snapshotLoader: ((module: AnyModule, data: unknown) => void) | null = null;

/** A casca do app ensina como carregar um estado salvo em qualquer aba. */
export function setSnapshotLoader(fn: typeof snapshotLoader) { snapshotLoader = fn; }

/** Mostra a cena no módulo certo (e avisa a casca para trocar de aba). */
export function showScene(s: Scene) {
  if (isSnapshot(s)) {
    try { snapshotLoader?.(s.module, s.snapshot); } catch (e) { console.warn("Cena capturada inválida", e); }
  } else handlers.get(s.module)?.(s);
  listeners.forEach((l) => l(s));
}

/** Observa todas as cenas mostradas (usado pela casca para trocar de aba). */
export function onScene(l: Handler) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

/** Registra o tratador de cenas de um módulo. A função pode mudar a cada render. */
export function useSceneHandler<M extends ModuleId>(module: M, fn: (s: Extract<ModuleScene, { module: M }>) => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    const h = (s: ModuleScene) => ref.current(s as Extract<ModuleScene, { module: M }>);
    handlers.set(module, h);
    return () => { if (handlers.get(module) === h) handlers.delete(module); };
  }, [module]);
}

/* ---------- Construtor de cenas de geometria ---------- */

let uid = 0;
/** Monta objetos de geometria com rótulos e cores fixos. */
export function geo() {
  const objs: GeoObject[] = [];
  const P = theme.palette;
  const base = (label: string, color: string) => ({ id: `aula${uid++}`, label, color, visible: true });
  return {
    objs,
    P,
    pt(label: string, x: number, y: number, color: string = P[0]) {
      const o = { ...base(label, color), type: "point" as const, x, y };
      objs.push(o);
      return o.id;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    put(label: string, color: string, o: Record<string, any>) {
      objs.push({ ...base(label, color), ...o } as unknown as GeoObject);
      return objs[objs.length - 1].id;
    },
  };
}
