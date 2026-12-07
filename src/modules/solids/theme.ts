/** Cores da cena 3D, derivadas dos tokens do tema escuro (src/theme/tokens.ts). */
import { theme } from "../../theme/tokens";

const [blue, rose, green, amber, cyan, violet, orange] = theme.palette;

export const THEME3D = {
  edge: theme.text,
  hiddenEdge: theme.text2,
  guide: theme.text2,
  vertex: theme.text,
  grid: theme.plot.gridMajor,
  section: amber,
  sectionEdge: "#ffe2a3",
  plane: theme.accent,
  axisX: rose,
  axisY: green,
  axisZ: blue,
};

/** Cores para o sólido (o âmbar fica reservado para a seção do plano de corte). */
export const SOLID_COLORS = [blue, cyan, green, violet, rose, orange];
