import { useEffect, useRef, useState } from "react";
import { drawScene, type Curve } from "../plot/renderer";
import { pan, toMathX, toMathY, zoomAt, type Viewport } from "../plot/viewport";

interface Props {
  curves: Curve[];
  viewport: Viewport;
  onViewportChange: (v: Viewport) => void;
}

export function GraphCanvas({ curves, viewport, onViewportChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const vRef = useRef(viewport);
  vRef.current = viewport;
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  // Ajusta o tamanho do canvas ao container (com suporte a telas retina)
  useEffect(() => {
    const wrap = wrapRef.current!;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      onViewportChange({ ...vRef.current, width, height });
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [onViewportChange]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = viewport.width * dpr;
    canvas.height = viewport.height * dpr;
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const id = requestAnimationFrame(() => drawScene(ctx, viewport, curves));
    return () => cancelAnimationFrame(id);
  }, [viewport, curves]);

  // Zoom com roda do mouse / pinça no trackpad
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

  return (
    <div ref={wrapRef} className="graph-wrap">
      <canvas
        ref={canvasRef}
        className={drag.current ? "dragging" : ""}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          const rect = canvasRef.current!.getBoundingClientRect();
          const px = e.clientX - rect.left, py = e.clientY - rect.top;
          setCursor({ x: toMathX(vRef.current, px), y: toMathY(vRef.current, py) });
          if (drag.current) {
            onViewportChange(pan(vRef.current, e.clientX - drag.current.x, e.clientY - drag.current.y));
            drag.current = { x: e.clientX, y: e.clientY };
          }
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => setCursor(null)}
      />
      {cursor && (
        <div className="coords">
          ({cursor.x.toFixed(2).replace(".", ",")}; {cursor.y.toFixed(2).replace(".", ",")})
        </div>
      )}
    </div>
  );
}
