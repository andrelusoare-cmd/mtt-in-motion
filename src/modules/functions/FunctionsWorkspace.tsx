import { ChevronDown, Grid3x3, Home, Keyboard, Minus, Plus, Sparkles, Trash2 } from "lucide-react";
import { createRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ExpressionCard } from "../../components/ExpressionCard";
import { GraphCanvas } from "../../components/GraphCanvas";
import { MathKeypad } from "../../components/MathKeypad";
import { ParamSlider, type Param } from "../../components/ParamSlider";
import { Popover } from "../../components/Popover";
import { findIntersections, findNotablePoints } from "../../plot/analysis";
import { compileExpression, EXAMPLES, PALETTE, type Expression } from "../../plot/expressions";
import { drawScene, formatNumber, plotTheme, type Curve } from "../../plot/renderer";
import { toMathX, toMathY, zoomAt, type Viewport } from "../../plot/viewport";
import { bool, isObj, num, oneOf, str, useDocument } from "../../shell/documents";
import { inkColor, withStyle } from "../../shell/exportStyles";
import { TopbarActions } from "../../shell/TopbarActions";
import { useSceneHandler } from "../lesson/scene";
import { drawLegend, drawPointLabels } from "./legend";

let nextId = 1;
const newExpr = (text: string, index: number): Expression => ({
  id: String(nextId++),
  text,
  color: PALETTE[index % PALETTE.length],
  visible: true,
  lineStyle: "solid",
});

const HOME: Pick<Viewport, "cx" | "cy" | "scale"> = { cx: 0, cy: 0, scale: 50 };
const newParam = (name: string): Param => ({ name, value: 1, min: -5, max: 5, step: 0.1, playing: false, dir: 1 });

export function FunctionsWorkspace() {
  const [expressions, setExpressions] = useState<Expression[]>(() => [
    newExpr("y = x² - 2x - 3", 0),
    newExpr("y = a·x + 1", 1),
  ]);
  const [params, setParams] = useState<Record<string, Param>>({});
  const [selectedId, setSelectedId] = useState<string | null>(expressions[0].id);
  const [viewport, setViewport] = useState<Viewport>({ ...HOME, width: 800, height: 600 });
  const [showGrid, setShowGrid] = useState(true);
  const [showKeypad, setShowKeypad] = useState(true);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const inputRefs = useRef(new Map<string, React.RefObject<HTMLInputElement | null>>());
  const lastFocused = useRef<string | null>(null);
  const onViewportChange = useCallback((v: Viewport) => setViewport(v), []);

  const refFor = (id: string) => {
    if (!inputRefs.current.has(id)) inputRefs.current.set(id, createRef<HTMLInputElement>());
    return inputRefs.current.get(id)!;
  };
  const focusExpr = (id: string) => setTimeout(() => refFor(id).current?.focus(), 0);

  const compiled = useMemo(
    () => new Map(expressions.map((e) => [e.id, compileExpression(e.text)])),
    [expressions],
  );

  // Cria um controle deslizante para cada parâmetro novo que aparecer nas expressões
  const usedParams = useMemo(() => {
    const s = new Set<string>();
    for (const c of compiled.values()) c.params.forEach((p) => s.add(p));
    return [...s].sort();
  }, [compiled]);
  useEffect(() => {
    setParams((ps) => {
      const missing = usedParams.filter((n) => !ps[n]);
      if (!missing.length) return ps;
      const next = { ...ps };
      for (const n of missing) next[n] = newParam(n);
      return next;
    });
  }, [usedParams]);

  const paramValues = useMemo(
    () => Object.fromEntries(Object.values(params).map((p) => [p.name, p.value])),
    [params],
  );

  // Animação dos parâmetros (vai e volta entre mínimo e máximo)
  const anyPlaying = Object.values(params).some((p) => p.playing && usedParams.includes(p.name));
  useEffect(() => {
    if (!anyPlaying) return;
    let raf = 0, last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      setParams((ps) => {
        const next = { ...ps };
        for (const p of Object.values(ps)) {
          if (!p.playing) continue;
          const speed = (p.max - p.min) / 4; // percorre o intervalo em 4 s
          let v = p.value + p.dir * speed * dt, dir = p.dir;
          if (v >= p.max) { v = p.max; dir = -1; }
          if (v <= p.min) { v = p.min; dir = 1; }
          next[p.name] = { ...p, value: v, dir };
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anyPlaying]);

  const curves = useMemo<Curve[]>(
    () =>
      expressions.flatMap((e) => {
        const c = compiled.get(e.id);
        if (!e.visible || c?.kind !== "function" || !c.evaluate) return [];
        const ev = c.evaluate;
        return [{
          id: e.id,
          fn: (x: number) => ev(x, paramValues),
          color: e.color,
          dashed: e.lineStyle === "dashed",
          selected: e.id === selectedId,
        }];
      }),
    [expressions, compiled, paramValues, selectedId],
  );

  const xMin = toMathX(viewport, 0), xMax = toMathX(viewport, viewport.width);
  const yMin = toMathY(viewport, viewport.height), yMax = toMathY(viewport, 0);
  const selectedCurve = curves.find((c) => c.selected);
  const notable = useMemo(
    () => {
      if (!selectedCurve) return [];
      const own = findNotablePoints(selectedCurve.fn, xMin, xMax);
      const cross = curves
        .filter((c) => c !== selectedCurve)
        .flatMap((c) => findIntersections(selectedCurve.fn, c.fn, xMin, xMax, 600))
        .filter((p) => p.y >= yMin && p.y <= yMax);
      return [...own, ...cross];
    },
    [selectedCurve, curves, xMin, xMax, yMin, yMax],
  );
  const notableColored = useMemo(
    () => notable.slice(0, 40).map((p) => ({ ...p, color: selectedCurve!.color })),
    [notable, selectedCurve],
  );

  // Zoom animado pelos botões
  const animRef = useRef(0);
  const animateTo = (target: Partial<Viewport>) => {
    cancelAnimationFrame(animRef.current);
    const from = viewport, start = performance.now(), dur = 280;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / dur), e = 1 - (1 - k) ** 3;
      setViewport((v) => ({
        ...v,
        cx: from.cx + ((target.cx ?? from.cx) - from.cx) * e,
        cy: from.cy + ((target.cy ?? from.cy) - from.cy) * e,
        scale: from.scale * ((target.scale ?? from.scale) / from.scale) ** e,
      }));
      if (k < 1) animRef.current = requestAnimationFrame(step);
    };
    animRef.current = requestAnimationFrame(step);
  };
  const zoomBy = (f: number) => {
    const z = zoomAt(viewport, viewport.width / 2, viewport.height / 2, f);
    animateTo({ cx: z.cx, cy: z.cy, scale: z.scale });
  };

  const update = (id: string, patch: Partial<Expression>) =>
    setExpressions((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const addAfter = (id: string | null, text = "") => {
    const used = new Set(expressions.map((x) => x.color));
    const free = PALETTE.findIndex((c) => !used.has(c));
    const e = newExpr(text, free >= 0 ? free : expressions.length);
    setExpressions((xs) => {
      const i = id ? xs.findIndex((x) => x.id === id) : xs.length - 1;
      return [...xs.slice(0, i + 1), e, ...xs.slice(i + 1)];
    });
    setSelectedId(e.id);
    focusExpr(e.id);
  };

  const remove = (id: string) => {
    const i = expressions.findIndex((x) => x.id === id);
    const rest = expressions.filter((x) => x.id !== id);
    setExpressions(rest);
    const neighbor = rest[Math.max(0, i - 1)];
    setSelectedId(neighbor?.id ?? null);
    if (neighbor) focusExpr(neighbor.id);
  };

  const insertText = (text: string, back: number) => {
    let id = lastFocused.current;
    if (!id || !expressions.some((e) => e.id === id)) id = expressions[expressions.length - 1]?.id ?? null;
    if (!id) { addAfter(null, text); return; }
    const input = refFor(id).current;
    const cur = expressions.find((e) => e.id === id)!.text;
    const s = input?.selectionStart ?? cur.length, en = input?.selectionEnd ?? cur.length;
    update(id, { text: cur.slice(0, s) + text + cur.slice(en) });
    const pos = s + text.length - back;
    setTimeout(() => { input?.focus(); input?.setSelectionRange(pos, pos); }, 0);
  };

  const loadExample = (lines: string[]) => {
    const xs = lines.map((l, i) => newExpr(l, i));
    setExpressions(xs);
    setParams({});
    setSelectedId(xs[0].id);
    setExamplesOpen(false);
    animateTo(HOME);
  };

  // Modo aula: mostra as expressões e parâmetros pedidos pelo roteiro
  useSceneHandler("functions", (s) => {
    const xs = s.expressions.map((l, i) => newExpr(l, i));
    const ps: Record<string, Param> = {};
    for (const [name, v] of Object.entries(s.params ?? {})) {
      ps[name] = { ...newParam(name), ...(typeof v === "number" ? { value: v } : v) };
    }
    setExpressions(xs);
    setParams(ps);
    setSelectedId(xs[0]?.id ?? null);
    setExamplesOpen(false);
    animateTo(s.view ?? HOME);
  });

  const activeParams = usedParams.map((n) => params[n]).filter(Boolean);

  // ---------- Salvar / abrir / exportar ----------
  useDocument("functions", {
    suggestedName: () => "funcoes",
    serialize: () => ({
      expressions: expressions.map(({ text, color, visible, lineStyle }) => ({ text, color, visible, lineStyle })),
      params: Object.values(params).map(({ name, value, min, max, step }) => ({ name, value, min, max, step })),
      view: { cx: viewport.cx, cy: viewport.cy, scale: viewport.scale },
      showGrid,
    }),
    load: (data) => {
      if (!isObj(data) || !Array.isArray(data.expressions)) throw new Error("O arquivo de funções está incompleto.");
      const xs = data.expressions.filter(isObj).map((e, i) => ({
        ...newExpr(str(e.text, ""), i),
        color: str(e.color, PALETTE[i % PALETTE.length]),
        visible: bool(e.visible, true),
        lineStyle: oneOf(e.lineStyle, ["solid", "dashed"] as const, "solid"),
      }));
      if (!xs.length) xs.push(newExpr("", 0));
      const ps: Record<string, Param> = {};
      for (const p of Array.isArray(data.params) ? data.params.filter(isObj) : []) {
        const name = str(p.name, "");
        if (!name) continue;
        const base = newParam(name);
        const min = num(p.min, base.min), max = num(p.max, base.max);
        ps[name] = { ...base, min, max: max > min ? max : min + 1, step: num(p.step, base.step), value: num(p.value, base.value) };
      }
      const view = isObj(data.view) ? data.view : {};
      cancelAnimationFrame(animRef.current);
      setExpressions(xs);
      setParams(ps);
      setSelectedId(xs[0].id);
      setShowGrid(bool(data.showGrid, true));
      setViewport((v) => ({ ...v, cx: num(view.cx, HOME.cx), cy: num(view.cy, HOME.cy), scale: Math.max(1e-6, num(view.scale, HOME.scale)) }));
    },
    imageSize: () => ({ width: viewport.width, height: viewport.height }),
    hasLegend: true,
    hasPoints: true,
    paint: (ctx, o) => withStyle(o.style, () => {
      const ink = curves.map((c) => ({ ...c, selected: false, color: inkColor(o.style, c.color) }));
      const pts = o.points ? notableColored.map((p) => ({ ...p, color: inkColor(o.style, p.color) })) : [];
      drawScene(ctx, viewport, ink, pts, { showGrid, theme: plotTheme() });
      if (o.points) drawPointLabels(ctx, viewport, pts);
      if (o.legend) {
        const shown = expressions.filter((e) => e.visible && compiled.get(e.id)?.kind === "function");
        drawLegend(
          ctx,
          shown.map((e) => ({ text: e.text, color: inkColor(o.style, e.color), dashed: e.lineStyle === "dashed" })),
          activeParams.map((p) => ({ name: p.name, value: p.value })),
          o.legendPlacement,
        );
      }
    }),
  });

  return (
    <>
      <TopbarActions>
          <div className="anchor">
            <button className="btn" onClick={() => setExamplesOpen((o) => !o)}>
              <Sparkles size={15} /> Exemplos <ChevronDown size={14} />
            </button>
            <Popover open={examplesOpen} onClose={() => setExamplesOpen(false)} className="examples">
              {EXAMPLES.map((ex) => (
                <button key={ex.title} className="example" onClick={() => loadExample(ex.lines)}>
                  <span className="ex-title">{ex.title}</span>
                  <span className="ex-sub">{ex.subtitle}</span>
                  <span className="ex-lines">{ex.lines.map((l) => <code key={l}>{l}</code>)}</span>
                </button>
              ))}
          </Popover>
        </div>
        <button className="btn ghost" title="Começar do zero" onClick={() => loadExample([""])}>
          <Trash2 size={15} /> Limpar
        </button>
      </TopbarActions>

      <div className="workspace">
        <aside className="sidebar">
          <div className="section-head">
            <h2>Expressões</h2>
            <button className="btn small primary" onClick={() => addAfter(expressions[expressions.length - 1]?.id ?? null)}>
              <Plus size={14} /> Nova
            </button>
          </div>
          <ol className="cards">
            {expressions.map((e, i) => (
              <ExpressionCard
                key={e.id}
                ref={refFor(e.id)}
                index={i}
                expr={e}
                compiled={compiled.get(e.id)}
                selected={e.id === selectedId}
                notable={e.id === selectedId ? notable : []}
                onChange={(patch) => update(e.id, patch)}
                onFocus={() => { setSelectedId(e.id); lastFocused.current = e.id; }}
                onEnter={() => addAfter(e.id)}
                onRemove={() => remove(e.id)}
                onDuplicate={() => addAfter(e.id, e.text)}
                onBackspaceEmpty={() => expressions.length > 1 && remove(e.id)}
              />
            ))}
          </ol>
          <button className="add-row" onClick={() => addAfter(expressions[expressions.length - 1]?.id ?? null)}>
            <Plus size={15} /> Adicionar expressão
          </button>

          {activeParams.length > 0 && (
            <>
              <div className="section-head">
                <h2>Parâmetros</h2>
                <span className="hint">arraste ou aperte ▶ para animar</span>
              </div>
              <div className="params">
                {activeParams.map((p) => (
                  <ParamSlider
                    key={p.name}
                    param={p}
                    onChange={(patch) => setParams((ps) => ({ ...ps, [p.name]: { ...ps[p.name], ...patch } }))}
                  />
                ))}
              </div>
            </>
          )}

          <div className="sidebar-spacer" />
          <div className="keypad-wrap">
            <button className="keypad-toggle" onClick={() => setShowKeypad((s) => !s)}>
              <Keyboard size={15} /> Teclado matemático
              <ChevronDown size={14} className={showKeypad ? "rot" : ""} />
            </button>
            {showKeypad && <MathKeypad onInsert={insertText} />}
          </div>
        </aside>

        <main className="stage">
          <GraphCanvas
            curves={curves}
            notable={notableColored}
            viewport={viewport}
            showGrid={showGrid}
            onViewportChange={onViewportChange}
            onSelectCurve={(id) => id && setSelectedId(id)}
            onCursor={setCursor}
          />
          <div className="toolbar-v">
            <button title="Aproximar" onClick={() => zoomBy(1.6)}><Plus size={18} /></button>
            <button title="Afastar" onClick={() => zoomBy(1 / 1.6)}><Minus size={18} /></button>
            <div className="tb-sep" />
            <button title="Voltar à origem" onClick={() => animateTo(HOME)}><Home size={17} /></button>
            <button title="Mostrar/ocultar grade" className={showGrid ? "on" : ""} onClick={() => setShowGrid((g) => !g)}>
              <Grid3x3 size={17} />
            </button>
          </div>
          <div className="statusbar">
            {cursor ? (
              <span className="coord">x = {formatNumber(cursor.x, 2)} &nbsp; y = {formatNumber(cursor.y, 2)}</span>
            ) : (
              <span className="coord muted">Passe o mouse sobre uma curva para ver seus pontos</span>
            )}
            <span className="sep" />
            <span className="muted">Roda do mouse: zoom · Arrastar: mover · Clique na curva: selecionar</span>
          </div>
        </main>
      </div>
    </>
  );
}
