/**
 * Tokens de cor do MTT in Motion (tema escuro).
 * Fonte única de verdade: o CSS lê as variáveis aplicadas por `applyTheme()`,
 * e os renderizadores (Canvas 2D, Three.js) importam `theme` diretamente.
 */
export const theme = {
  // Superfícies
  bg: "#0a0e17",
  surface: "#111726",
  surface2: "#171f31",
  surface3: "#1f2940",
  border: "#252f46",
  borderStrong: "#34405c",

  // Texto
  text: "#e8ecf4",
  text2: "#a7b0c5",
  text3: "#6b7690",

  // Destaques
  accent: "#8b8cff",
  accentStrong: "#6d6ef7",
  accentSoft: "rgba(139, 140, 255, 0.14)",
  danger: "#ff6b81",
  success: "#3ddc97",

  // Área de desenho (gráficos 2D e cena 3D)
  plot: {
    bg: "#0c111d",
    gridMinor: "#141b2b",
    gridMajor: "#1e2840",
    axis: "#8a94ad",
    label: "#7d88a3",
    tooltipBg: "#1a2235",
    tooltipBorder: "#2e3a55",
  },

  /** Cores das curvas/objetos: vivas, mas suaves no fundo escuro. */
  palette: ["#7c9cff", "#ff6b8b", "#3ddc97", "#ffc145", "#4fd1e8", "#c084fc", "#ff8c42", "#d8dee9"],

  shadow: "0 1px 2px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.35)",
  shadowLg: "0 16px 48px rgba(0,0,0,0.55)",
} as const;

export type Theme = typeof theme;

/** Publica os tokens como variáveis CSS (--bg, --surface, --plot-bg, --palette-0...). */
export function applyTheme(t: Theme = theme) {
  const root = document.documentElement.style;
  const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
  for (const [k, v] of Object.entries(t)) {
    if (typeof v === "string") root.setProperty(`--${kebab(k)}`, v);
    else if (Array.isArray(v)) v.forEach((c, i) => root.setProperty(`--${kebab(k)}-${i}`, c));
    else for (const [k2, v2] of Object.entries(v)) root.setProperty(`--${kebab(k)}-${kebab(k2)}`, v2 as string);
  }
  document.documentElement.style.colorScheme = "dark";
}

type DeepPartial<T> = { -readonly [K in keyof T]?: T[K] extends string ? string : T[K] extends readonly unknown[] ? T[K] : DeepPartial<T[K]> };

/**
 * Executa `fn` com o tema trocado temporariamente (de forma síncrona) e depois restaura.
 * Usado pela exportação de imagens: os renderizadores leem `theme` diretamente,
 * então assim eles desenham com as cores de impressão sem precisar de outro parâmetro.
 */
export function withTheme<R>(over: DeepPartial<Theme>, fn: () => R): R {
  const target = theme as unknown as Record<string, unknown>;
  const saved: [Record<string, unknown>, string, unknown][] = [];
  const apply = (dst: Record<string, unknown>, src: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(src)) {
      if (v && typeof v === "object" && !Array.isArray(v)) apply(dst[k] as Record<string, unknown>, v as Record<string, unknown>);
      else { saved.push([dst, k, dst[k]]); dst[k] = v; }
    }
  };
  apply(target, over as Record<string, unknown>);
  try {
    return fn();
  } finally {
    for (const [dst, k, v] of saved.reverse()) dst[k] = v;
  }
}
