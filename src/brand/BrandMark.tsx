/**
 * Marca do MTT in Motion: um "M" desenhado como o gráfico de uma função,
 * com um ponto âmbar percorrendo a curva (o "in Motion").
 * O mesmo traçado está em src-tauri/icons/source/app-icon.svg e no vídeo (compose.ts).
 */
export const MARK_PATH = "M6 23C8.2 23 8.6 9 11.5 9C14.2 9 14 17.5 16 17.5C18 17.5 17.8 9 20.5 9C23.4 9 23.8 23 26 23";
/** Onde o ponto descansa (no segundo pico), no espaço 32 × 32 da marca. */
export const MARK_DOT = { x: 20.5, y: 9, r: 2.5 };

export function BrandMark({ size = 28, tile = true }: { size?: number; tile?: boolean }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      {tile && <rect x="0.5" y="0.5" width="31" height="31" rx="9" fill="var(--surface2)" stroke="var(--border-strong)" />}
      <path d={MARK_PATH} fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" />
      <circle className="brand-dot" cx={MARK_DOT.x} cy={MARK_DOT.y} r={MARK_DOT.r} fill="var(--brand-dot)" />
    </svg>
  );
}

/** Logo completo: marca + "MTT in Motion". */
export function BrandLogo() {
  return (
    <div className="brand">
      <BrandMark />
      <span className="brand-word">MTT <em>in Motion</em></span>
    </div>
  );
}
