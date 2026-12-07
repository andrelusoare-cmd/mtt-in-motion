import { useEffect, useMemo, useRef, useState } from "react";
import type { NotablePoint } from "../plot/analysis";
import { drawScene, formatPoint, PLOT_THEME, type Curve, type MarkedPoint } from "../plot/renderer";
import { pan, toMathX, toMathY, toScreenX, toScreenY, zoomAt, type Viewport } from "../plot/viewport";

interface Props {
  curves: Curve[];
  notable: (NotablePoint & { color: string })[];
  viewport: Viewport;
  showGrid: boolean;
  onViewportChange: (v: Viewport) => void;
  onSelectCurve: (id: string | null) => void;
  onCursor: (p: { x: number; y: number } | null) => void;
}

const HIT_PX = 14;

export function GraphCanvas({ curves, notable, viewport, showGrid, onViewportChange, onSelectCurve, onCursor }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const vRef = useRef(viewport);
  vRef.current = viewport;
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [mouse, setMouse] = useState<{ px: number; py: number } | null>(null);

  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      onViewportChange({ ...vRef.current, width, height });
    });
    ro.observe(wrapRef.current!);
    return () => ro.disconnect();
  }, [onViewportChange]);

  /** Curva mais próxima do cursor (na vertical), dando preferência à selecionada. */
  const hitCurve = (px: number, py: number): { curve: Curve; x: number; y: number } | null => {
    const v = vRef.current;
    const x = toMathX(v, px);
    let best: { curve: Curve; x: number; y: number; d: number } | null = null;
    for (const c of curves) {
      let y: number;
      try { y = c.fn(x); } catch { continue; }
      if (!Number.isFinite(y)) continue;
      const d = Math.abs(toScreenY(v, y) - py) - (c.selected ? 4 : 0);
      if (d < HIT_PX && (!best || d < best.d)) best = { curve: c, x, y, d };
    }
    return best;
  };

  const points = useMemo<MarkedPoint[]>(() => {
    const pts: MarkedPoint[] = notable.map((p) => ({ ...p, label: formatPoint(p.x, p.y) }));
    if (!mouse || dragging) return pts;
    // 1) Ponto notável sob o cursor
    let bestI = -1, bestD = HIT_PX;
    pts.forEach((p, i) => {
      const d = Math.hypot(toScreenX(viewport, p.x) - mouse.px, toScreenY(viewport, p.y) - mouse.py);
      if (d < bestD) { bestD = d; bestI = i; }
    });
    if (bestI >= 0) { pts[bestI] = { ...pts[bestI], active: true }; return pts; }
    // 2) Rastro sobre a curva
    const hit = hitCurve(mouse.px, mouse.py);
    if (hit) pts.push({ x: hit.x, y: hit.y, color: hit.curve.color, kind: "rastro", active: true, label: formatPoint(hit.x, hit.y) });
    return pts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notable, mouse, dragging, viewport, curves]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(viewport.width * dpr);
    canvas.height = Math.round(viewport.height * dpr);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const id = requestAnimationFrame(() => drawScene(ctx, viewport, curves, points, { showGrid, theme: PLOT_THEME }));
    return () => cancelAnimationFrame(id);
  }, [viewport, curves, points, showGrid]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015));
      onViewportChange(zoomAt(vRef.current, e.clientX - rect.left, e.clientY - rect.top, factor));
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [onViewportChange]);

  const local = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { px: e.clientX - rect.left, py: e.clientY - rect.top };
  };

  const overCurve = mouse && !dragging && points.some((p) => p.active);

  return (
    <div ref={wrapRef} className="graph-wrap">
      <canvas
        ref={canvasRef}
        style={{ cursor: dragging ? "grabbing" : overCurve ? "pointer" : "grab" }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, moved: false };
        }}
        onPointerMove={(e) => {
          const m = local(e);
          setMouse(m);
          onCursor({ x: toMathX(vRef.current, m.px), y: toMathY(vRef.current, m.py) });
          const d = drag.current;
          if (d) {
            const dx = e.clientX - d.x, dy = e.clientY - d.y;
            if (!d.moved && Math.hypot(dx, dy) < 3) return;
            if (!d.moved) { d.moved = true; setDragging(true); }
            onViewportChange(pan(vRef.current, dx, dy));
            d.x = e.clientX; d.y = e.clientY;
          }
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          setDragging(false);
          if (d && !d.moved) {
            const m = local(e);
            onSelectCurve(hitCurve(m.px, m.py)?.curve.id ?? null);
          }
        }}
        onPointerLeave={() => { setMouse(null); onCursor(null); }}
      />
    </div>
  );
}
