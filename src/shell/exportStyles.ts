/**
 * Estilos de exportação de imagens: o tema escuro da tela, um tema claro para
 * imprimir ou projetar em fundo branco, e preto e branco para provas fotocopiadas.
 */
import { theme, withTheme } from "../theme/tokens";

export type ExportStyle = "tela" | "claro" | "pb";

export const EXPORT_STYLES: { id: ExportStyle; label: string; hint: string }[] = [
  { id: "tela", label: "Como na tela", hint: "Fundo escuro, cores vivas" },
  { id: "claro", label: "Fundo branco", hint: "Para imprimir ou colar em slides" },
  { id: "pb", label: "Preto e branco", hint: "Para provas fotocopiadas" },
];

const LIGHT = {
  text: "#151b29",
  text2: "#3d465c",
  text3: "#6b7385",
  accent: "#4f46e5",
  accentSoft: "rgba(79, 70, 229, 0.12)",
  plot: {
    bg: "#ffffff",
    gridMinor: "#eef1f6",
    gridMajor: "#d4dae5",
    axis: "#2a3142",
    label: "#4b5468",
    tooltipBg: "#ffffff",
    tooltipBorder: "#c9d0dd",
  },
};

const BW = {
  ...LIGHT,
  text: "#000000",
  accent: "#000000",
  accentSoft: "rgba(0, 0, 0, 0.1)",
  plot: { ...LIGHT.plot, gridMinor: "#f0f0f0", gridMajor: "#d6d6d6", axis: "#000000", label: "#333333" },
};

/** Versões mais escuras da paleta do app, legíveis em papel branco. */
const ON_WHITE: Record<string, string> = {
  "#7c9cff": "#2f5be0",
  "#ff6b8b": "#d4214a",
  "#3ddc97": "#0b8f57",
  "#ffc145": "#b57a00",
  "#4fd1e8": "#0a8aa3",
  "#c084fc": "#8a3ad6",
  "#ff8c42": "#d1590a",
  "#d8dee9": "#4a5368",
};

/** Converte a cor de um objeto para o estilo escolhido. */
export function inkColor(style: ExportStyle, color: string): string {
  if (style === "tela") return color;
  if (style === "pb") return "#000000";
  return ON_WHITE[color.toLowerCase()] ?? color;
}

/** Desenha com as cores do estilo escolhido (troca o tema só durante `fn`). */
export function withStyle<R>(style: ExportStyle, fn: () => R): R {
  if (style === "tela") return fn();
  return withTheme(style === "pb" ? BW : LIGHT, fn);
}

/** Cor de fundo do estilo. */
export const styleBackground = (style: ExportStyle) => (style === "tela" ? theme.plot.bg : "#ffffff");
