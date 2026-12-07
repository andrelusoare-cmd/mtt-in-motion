import { useCallback, useMemo, useState } from "react";
import { ExpressionPanel } from "./components/ExpressionPanel";
import { GraphCanvas } from "./components/GraphCanvas";
import { compileExpression, PALETTE, type Expression } from "./plot/expressions";
import type { Curve } from "./plot/renderer";
import { zoomAt, type Viewport } from "./plot/viewport";
import "./styles.css";

let nextId = 1;
const newExpr = (text: string, index: number): Expression => ({
  id: String(nextId++),
  text,
  color: PALETTE[index % PALETTE.length],
  visible: true,
});

const HOME: Pick<Viewport, "cx" | "cy" | "scale"> = { cx: 0, cy: 0, scale: 50 };

export default function App() {
  const [expressions, setExpressions] = useState<Expression[]>(() => [
    newExpr("y = x² - 2x - 3", 0),
    newExpr("y = 2x + 1", 1),
    newExpr("sen(x)", 2),
  ]);
  const [viewport, setViewport] = useState<Viewport>({ ...HOME, width: 800, height: 600 });
  const onViewportChange = useCallback((v: Viewport) => setViewport(v), []);

  const compiled = useMemo(
    () => new Map(expressions.map((e) => [e.id, compileExpression(e.text)])),
    [expressions],
  );

  const curves = useMemo<Curve[]>(
    () =>
      expressions.flatMap((e) => {
        const c = compiled.get(e.id);
        return e.visible && c?.kind === "function" && c.fn ? [{ fn: c.fn, color: e.color }] : [];
      }),
    [expressions, compiled],
  );

  const zoomCenter = (f: number) => setViewport((v) => zoomAt(v, v.width / 2, v.height / 2, f));

  return (
    <div className="app">
      <ExpressionPanel
        expressions={expressions}
        compiled={compiled}
        onChange={(id, patch) => setExpressions((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)))}
        onAdd={() => setExpressions((xs) => [...xs, newExpr("", xs.length)])}
        onRemove={(id) => setExpressions((xs) => xs.filter((x) => x.id !== id))}
      />
      <main className="stage">
        <GraphCanvas curves={curves} viewport={viewport} onViewportChange={onViewportChange} />
        <div className="zoom-controls">
          <button title="Aproximar" onClick={() => zoomCenter(1.5)}>+</button>
          <button title="Afastar" onClick={() => zoomCenter(1 / 1.5)}>−</button>
          <button title="Voltar à origem" onClick={() => setViewport((v) => ({ ...v, ...HOME }))}>⌂</button>
        </div>
      </main>
    </div>
  );
}
