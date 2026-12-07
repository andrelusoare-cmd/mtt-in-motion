/** Mapeamento entre coordenadas matemáticas e pixels da tela. */
export interface Viewport {
  /** Centro da tela em coordenadas matemáticas. */
  cx: number;
  cy: number;
  /** Pixels por unidade matemática. */
  scale: number;
  width: number;
  height: number;
}

export const toScreenX = (v: Viewport, x: number) => v.width / 2 + (x - v.cx) * v.scale;
export const toScreenY = (v: Viewport, y: number) => v.height / 2 - (y - v.cy) * v.scale;
export const toMathX = (v: Viewport, px: number) => v.cx + (px - v.width / 2) / v.scale;
export const toMathY = (v: Viewport, py: number) => v.cy - (py - v.height / 2) / v.scale;

export const MIN_SCALE = 1e-4;
export const MAX_SCALE = 1e7;

/** Zoom mantendo fixo o ponto (px, py) da tela. */
export function zoomAt(v: Viewport, px: number, py: number, factor: number): Viewport {
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, v.scale * factor));
  const mx = toMathX(v, px);
  const my = toMathY(v, py);
  return {
    ...v,
    scale,
    cx: mx - (px - v.width / 2) / scale,
    cy: my + (py - v.height / 2) / scale,
  };
}

export function pan(v: Viewport, dxPx: number, dyPx: number): Viewport {
  return { ...v, cx: v.cx - dxPx / v.scale, cy: v.cy + dyPx / v.scale };
}

/**
 * Passo de grade "bonito" (1, 2 ou 5 × 10^k) para que as linhas
 * principais fiquem a pelo menos `minPx` pixels uma da outra.
 */
export function niceStep(scale: number, minPx = 80): { major: number; minor: number } {
  const raw = minPx / scale;
  const exp = Math.floor(Math.log10(raw));
  const base = 10 ** exp;
  const f = raw / base;
  let mult: number;
  let minorDiv: number;
  if (f <= 1) { mult = 1; minorDiv = 5; }
  else if (f <= 2) { mult = 2; minorDiv = 4; }
  else if (f <= 5) { mult = 5; minorDiv = 5; }
  else { mult = 10; minorDiv = 5; }
  const major = mult * base;
  return { major, minor: major / minorDiv };
}

export function formatTick(value: number, step: number): string {
  if (Math.abs(value) < step * 1e-6) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e6 || abs < 1e-4) return value.toExponential(1).replace("e+", "e");
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  return value.toFixed(decimals).replace(".", ",");
}
