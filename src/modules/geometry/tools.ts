import type { GeoType } from "./model";

/** O que cada clique de uma ferramenta espera. */
export type InputKind = "point" | "linear" | "curve" | "segment-or-point";

export type ToolId =
  | "move" | "point" | "segment" | "line" | "ray" | "polygon" | "regular" | "circle"
  | "midpoint" | "perpendicular" | "parallel" | "bisector" | "intersection" | "angle" | "delete";

export interface Tool {
  id: ToolId;
  name: string;
  /** Instrução mostrada para cada passo. */
  steps: string[];
  inputs: InputKind[];
  shortcut?: string;
  group: "basic" | "lines" | "shapes" | "construct" | "measure" | "edit";
}

export const TOOLS: Tool[] = [
  { id: "move", name: "Mover", group: "edit", inputs: [], shortcut: "Esc",
    steps: ["Arraste pontos livres ou figuras inteiras. Arraste o fundo para mover a vista."] },
  { id: "point", name: "Ponto", group: "basic", inputs: ["point"], shortcut: "P",
    steps: ["Clique no plano para criar um ponto."] },
  { id: "segment", name: "Segmento", group: "lines", inputs: ["point", "point"], shortcut: "S",
    steps: ["Clique no primeiro extremo do segmento.", "Clique no segundo extremo."] },
  { id: "line", name: "Reta", group: "lines", inputs: ["point", "point"], shortcut: "R",
    steps: ["Clique no primeiro ponto da reta.", "Clique no segundo ponto da reta."] },
  { id: "ray", name: "Semirreta", group: "lines", inputs: ["point", "point"],
    steps: ["Clique na origem da semirreta.", "Clique num ponto que dá a direção."] },
  { id: "polygon", name: "Polígono", group: "shapes", inputs: [], shortcut: "G",
    steps: ["Clique nos vértices, um por um. Clique de novo no primeiro para fechar."] },
  { id: "regular", name: "Polígono regular", group: "shapes", inputs: ["point", "point"],
    steps: ["Clique no primeiro vértice.", "Clique no segundo vértice (define o lado)."] },
  { id: "circle", name: "Circunferência", group: "shapes", inputs: ["point", "point"], shortcut: "C",
    steps: ["Clique no centro.", "Clique num ponto da circunferência (define o raio)."] },
  { id: "midpoint", name: "Ponto médio", group: "construct", inputs: ["segment-or-point", "point"], shortcut: "M",
    steps: ["Clique num segmento ou no primeiro ponto.", "Clique no segundo ponto."] },
  { id: "perpendicular", name: "Perpendicular", group: "construct", inputs: ["linear", "point"],
    steps: ["Clique na reta ou segmento de referência.", "Clique no ponto por onde a perpendicular passa."] },
  { id: "parallel", name: "Paralela", group: "construct", inputs: ["linear", "point"],
    steps: ["Clique na reta ou segmento de referência.", "Clique no ponto por onde a paralela passa."] },
  { id: "bisector", name: "Mediatriz", group: "construct", inputs: ["segment-or-point", "point"],
    steps: ["Clique num segmento ou no primeiro ponto.", "Clique no segundo ponto."] },
  { id: "intersection", name: "Interseção", group: "construct", inputs: ["curve", "curve"], shortcut: "I",
    steps: ["Clique na primeira reta, segmento ou circunferência.", "Clique no segundo objeto."] },
  { id: "angle", name: "Ângulo", group: "measure", inputs: ["point", "point", "point"], shortcut: "A",
    steps: ["Clique num ponto do primeiro lado.", "Clique no vértice.", "Clique num ponto do segundo lado."] },
  { id: "delete", name: "Apagar", group: "edit", inputs: [], shortcut: "Del",
    steps: ["Clique num objeto para apagá-lo (junto com o que depende dele)."] },
];

export const toolById = (id: ToolId) => TOOLS.find((t) => t.id === id)!;

/** Tipo de objeto que cada ferramenta cria (para escolher cor/rótulo). */
export const TOOL_CREATES: Partial<Record<ToolId, GeoType>> = {
  point: "point", segment: "segment", line: "line", ray: "ray", polygon: "polygon", regular: "polygon",
  circle: "circle", midpoint: "midpoint", perpendicular: "perpendicular", parallel: "parallel",
  bisector: "bisector", intersection: "intersection", angle: "angle",
};
