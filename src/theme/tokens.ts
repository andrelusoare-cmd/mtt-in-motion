/**
 * Tokens de cor do MTT in Motion (tema escuro).
 * Fonte única de verdade: o CSS lê as variáveis aplicadas por `applyTheme()`,
 * e os renderizadores (Canvas 2D, Three.js) importam `theme` diretamente.
 */
export const theme = {
  // Superfícies: grafite neutro, quase preto (sem o azul saturado de antes)
  bg: "#0a0b0f",
  surface: "#101217",
  surface2: "#15181f",
  surface3: "#1c2029",
  border: "#22262f",
  borderStrong: "#30353f",

  // Texto
  text: "#eceef2",
  text2: "#a3a9b6",
  text3: "#6d7482",

  // Destaques: menta é a cor da marca; âmbar é o "ponto em movimento" do logo
  accent: "#6ee7c8",
  accentStrong: "#2fd4ae",
  accentSoft: "rgba(110, 231, 200, 0.12)",
  /** Texto sobre botões e selos preenchidos com a cor de destaque. */
  onAccent: "#04140f",
  brandDot: "#ffc145",
  danger: "#ff6b81",
  success: "#4ade80",

  // Área de desenho (gráficos 2D e cena 3D)
  plot: {
    bg: "#0c0d12",
    gridMinor: "#14161c",
    gridMajor: "#1e2129",
    axis: "#848b99",
    label: "#767d8b",
    tooltipBg: "#171a21",
    tooltipBorder: "#2c313b",
  },

  /** Cores das curvas/objetos: vivas, mas suaves no fundo escuro. */
  palette: ["#7c9cff", "#ff6b8b", "#3ddc97", "#ffc145", "#4fd1e8", "#c084fc", "#ff8c42", "#d8dee9"],

  shadow: "0 1px 2px rgba(0,0,0,0.45), 0 8px 24px rgba(0,0,0,0.4)",
  shadowLg: "0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03)",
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
