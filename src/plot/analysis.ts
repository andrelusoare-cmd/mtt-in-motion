/** Pontos notáveis de uma função, achados numericamente no intervalo visível. */
export type PointKind = "raiz" | "intercepto" | "máximo" | "mínimo" | "interseção";

export interface NotablePoint {
  x: number;
  y: number;
  kind: PointKind;
}

type Fn = (x: number) => number;

function bisect(f: Fn, a: number, b: number, fa: number): number {
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    const fm = f(m);
    if (!Number.isFinite(fm)) return NaN;
    if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m;
  }
  return (a + b) / 2;
}

function goldenExtremum(f: Fn, a: number, b: number, max: boolean): number {
  const g = (Math.sqrt(5) - 1) / 2;
  const s = max ? -1 : 1;
  let c = b - g * (b - a), d = a + g * (b - a);
  for (let i = 0; i < 60; i++) {
    if (s * f(c) < s * f(d)) b = d; else a = c;
    c = b - g * (b - a); d = a + g * (b - a);
  }
  return (a + b) / 2;
}

/** Arredonda valores que estão muito perto de números "redondos" (ex.: 2.9999999 → 3). */
export function snap(v: number, tol: number): number {
  const r = Math.round(v * 1e6) / 1e6;
  return Math.abs(r - v) < tol ? r : v;
}

export function findNotablePoints(f: Fn, xMin: number, xMax: number, samples = 1200): NotablePoint[] {
  const out: NotablePoint[] = [];
  const dx = (xMax - xMin) / samples;
  const tol = dx * 1e-3;
  const safe = (x: number) => { try { return f(x); } catch { return NaN; } };

  const y0 = safe(0);
  if (xMin <= 0 && 0 <= xMax && Number.isFinite(y0)) out.push({ x: 0, y: snap(y0, 1e-9), kind: "intercepto" });

  let px = xMin, py = safe(px);
  let ppy = NaN;
  for (let i = 1; i <= samples; i++) {
    const x = xMin + i * dx;
    const y = safe(x);
    if (Number.isFinite(py) && Number.isFinite(y)) {
      // Raiz: troca de sinal sem salto (evita assíntotas como 1/x)
      if (py === 0) {
        out.push({ x: snap(px, tol), y: 0, kind: "raiz" });
      } else if (Math.sign(py) !== Math.sign(y) && y !== 0) {
        const r = bisect(safe, px, x, py);
        const near = Math.abs(safe(r));
        if (Number.isFinite(r) && near < Math.max(1e-6, (Math.abs(py) + Math.abs(y)) * 0.01)) {
          out.push({ x: snap(r, tol), y: 0, kind: "raiz" });
        }
      }
      // Extremo local: a derivada troca de sinal
      if (Number.isFinite(ppy)) {
        const d1 = py - ppy, d2 = y - py;
        if (d1 > 0 && d2 < 0 || d1 < 0 && d2 > 0) {
          const isMax = d1 > 0;
          const ex = goldenExtremum(safe, px - dx, x, isMax);
          const ey = safe(ex);
          const jumpy = Math.abs(d1) > 1e3 * dx || Math.abs(d2) > 1e3 * dx;
          if (Number.isFinite(ey) && !jumpy) out.push({ x: snap(ex, tol * 10), y: snap(ey, 1e-7), kind: isMax ? "máximo" : "mínimo" });
        }
      }
    }
    ppy = py; px = x; py = y;
  }
  // Remove duplicados (ex.: raiz em x = 0 que também é intercepto)
  return out.filter((p, i) => out.findIndex((q) => Math.abs(q.x - p.x) < dx && Math.abs(q.y - p.y) < 1e-6) === i);
}

/** Pontos onde f e g se encontram (raízes de f − g), no intervalo visível. */
export function findIntersections(f: Fn, g: Fn, xMin: number, xMax: number, samples = 1200): NotablePoint[] {
  const h = (x: number) => f(x) - g(x);
  return findNotablePoints(h, xMin, xMax, samples)
    .filter((p) => p.kind === "raiz")
    .map((p) => ({ x: p.x, y: snap(f(p.x), 1e-9), kind: "interseção" as const }));
}
