/** O que cada clique de uma ferramenta espera. */
export type InputKind = "point" | "linear" | "plane" | "line-or-plane" | "any-geom";

export type ToolId =
  | "move" | "point" | "segment" | "line" | "plane" | "midpoint" | "parallelLine" | "perpLine"
  | "parallelPlane" | "perpPlane" | "foot" | "intersection" | "distance" | "angle" | "delete";

export interface Tool {
  id: ToolId;
  name: string;
  steps: string[];
  inputs: InputKind[];
  shortcut?: string;
  group: "edit" | "basic" | "construct" | "measure";
}

export const TOOLS: Tool[] = [
  { id: "move", name: "Mover", group: "edit", inputs: [], shortcut: "Esc",
    steps: ["Arraste um ponto para movê-lo no chão. Segure Shift para subir ou descer. Arraste o fundo para girar."] },
  { id: "point", name: "Ponto", group: "basic", inputs: ["point"], shortcut: "P",
    steps: ["Clique na grade para criar um ponto na altura escolhida."] },
  { id: "segment", name: "Segmento", group: "basic", inputs: ["point", "point"], shortcut: "S",
    steps: ["Clique no primeiro extremo.", "Clique no segundo extremo."] },
  { id: "line", name: "Reta", group: "basic", inputs: ["point", "point"], shortcut: "R",
    steps: ["Clique no primeiro ponto da reta.", "Clique no segundo ponto da reta."] },
  { id: "plane", name: "Plano por 3 pontos", group: "basic", inputs: ["point", "point", "point"], shortcut: "L",
    steps: ["Clique no primeiro ponto do plano.", "Clique no segundo ponto.", "Clique no terceiro ponto (não alinhado)."] },
  { id: "midpoint", name: "Ponto médio", group: "construct", inputs: ["point", "point"], shortcut: "M",
    steps: ["Clique no primeiro ponto.", "Clique no segundo ponto."] },
  { id: "parallelLine", name: "Reta paralela", group: "construct", inputs: ["linear", "point"],
    steps: ["Clique na reta ou segmento de referência.", "Clique no ponto por onde a paralela passa."] },
  { id: "perpLine", name: "Reta perpendicular ao plano", group: "construct", inputs: ["plane", "point"],
    steps: ["Clique no plano.", "Clique no ponto por onde a perpendicular passa."] },
  { id: "parallelPlane", name: "Plano paralelo", group: "construct", inputs: ["plane", "point"],
    steps: ["Clique no plano de referência.", "Clique no ponto por onde o novo plano passa."] },
  { id: "perpPlane", name: "Plano perpendicular à reta", group: "construct", inputs: ["linear", "point"],
    steps: ["Clique na reta.", "Clique no ponto por onde o plano passa."] },
  { id: "foot", name: "Projeção ortogonal", group: "construct", inputs: ["point", "line-or-plane"],
    steps: ["Clique no ponto que será projetado.", "Clique na reta ou no plano."] },
  { id: "intersection", name: "Interseção", group: "construct", inputs: ["line-or-plane", "line-or-plane"], shortcut: "I",
    steps: ["Clique na primeira reta ou plano.", "Clique na segunda reta ou plano."] },
  { id: "distance", name: "Distância", group: "measure", inputs: ["any-geom", "any-geom"], shortcut: "D",
    steps: ["Clique no primeiro objeto (ponto, reta ou plano).", "Clique no segundo objeto."] },
  { id: "angle", name: "Ângulo", group: "measure", inputs: ["any-geom", "any-geom"], shortcut: "A",
    steps: ["Clique numa reta, num plano, ou no 1º ponto de um ângulo ABC.", "Clique no segundo objeto.", "Clique no terceiro ponto."] },
  { id: "delete", name: "Apagar", group: "edit", inputs: [], shortcut: "Del",
    steps: ["Clique num objeto para apagá-lo (junto com o que depende dele)."] },
];

export const toolById = (id: ToolId) => TOOLS.find((t) => t.id === id)!;
