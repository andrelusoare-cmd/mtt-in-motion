import {
  Axis3d, ChevronDown, Eye, EyeOff, Grid3x3, Home, Magnet, Minus, MoreVertical, Plus, Redo2, Ruler, Sparkles, Trash2, Undo2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MathTex } from "../../components/MathTex";
import { Popover } from "../../components/Popover";
import { formatNumber } from "../../plot/renderer";
import { niceStep, pan, toMathX, toMathY, toScreenX, toScreenY, zoomAt, type Viewport } from "../../plot/viewport";
import { bool, isObj, num, str, useDocument } from "../../shell/documents";
import { inkColor, withStyle } from "../../shell/exportStyles";
import { TopbarActions } from "../../shell/TopbarActions";
import { useSceneHandler } from "../lesson/scene";
import { theme } from "../../theme/tokens";
import { describe } from "./describe";
import { drawGeometry, type Preview } from "./draw";
import { GEO_EXAMPLES } from "./examples";
import {
  deps, dist, freeAncestors, intersect, isCurveType, isLinearType, isPointType, nextLabel, resolveAll, withDependents,
  type GeoObject, type GeoType, type Resolved, type Vec,
} from "./model";
import { ToolIcon } from "./ToolIcon";
import { TOOLS, toolById, type InputKind, type ToolId } from "./tools";
import "./geometry.css";

const HOME: Pick<Viewport, "cx" | "cy" | "scale"> = { cx: 2, cy: 1, scale: 55 };
const POINT_HIT = 11;
const CURVE_HIT = 8;

let uid = 1;
const newId = () => `g${uid++}`;

/** Cor padrão de cada tipo de objeto. */
function colorFor(objs: GeoObject[], type: GeoType): string {
  if (type === "point") return theme.palette[0];
  if (isPointType(type)) return theme.palette[3];
  const cycle = [1, 2, 4, 5, 6];
  const count = objs.filter((o) => !isPointType(o.type)).length;
  return theme.palette[cycle[count % cycle.length]];
}

type Hit = { id: string; d: number; kind: "point" | "curve" | "area" };

export function GeometryWorkspace() {
  // ---------- Estado com histórico (desfazer/refazer) ----------
  const [objects, setObjects] = useState<GeoObject[]>(() => GEO_EXAMPLES[0].build());
  const past = useRef<GeoObject[][]>([]);
  const future = useRef<GeoObject[][]>([]);
  const [, force] = useState(0);
  const commit = useCallback((next: GeoObject[] | ((o: GeoObject[]) => GeoObject[])) => {
    setObjects((cur) => {
      const n = typeof next === "function" ? next(cur) : next;
      past.current.push(cur);
      if (past.current.length > 200) past.current.shift();
      future.current = [];
      return n;
    });
    force((x) => x + 1);
  }, []);
  const undo = () => {
    const prev = past.current.pop();
    if (!prev) return;
    future.current.push(objects);
    setObjects(prev); setPicked([]); setPolyPts([]); force((x) => x + 1);
  };
  const redo = () => {
    const nxt = future.current.pop();
    if (!nxt) return;
    past.current.push(objects);
    setObjects(nxt); force((x) => x + 1);
  };

  const [tool, setToolRaw] = useState<ToolId>("move");
  const [regularN, setRegularN] = useState(6);
  const [picked, setPicked] = useState<string[]>([]);
  const [polyPts, setPolyPts] = useState<string[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [viewport, setViewport] = useState<Viewport>({ ...HOME, width: 800, height: 600 });
  const [opts, setOpts] = useState({ grid: true, axes: true, snap: true, measures: false });
  const [mouse, setMouse] = useState<Vec | null>(null);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const setTool = (t: ToolId) => { setToolRaw(t); setPicked([]); setPolyPts([]); };

  const resolved = useMemo(() => resolveAll(objects), [objects]);
  const byId = useMemo(() => new Map(objects.map((o) => [o.id, o])), [objects]);
  const labelOf = useCallback((id: string) => byId.get(id)?.label ?? "?", [byId]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const vRef = useRef(viewport);
  vRef.current = viewport;

  // ---------- Coordenadas ----------
  const snapStep = niceStep(viewport.scale, 40).major;
  const toMath = (px: number, py: number): Vec => ({ x: toMathX(viewport, px), y: toMathY(viewport, py) });
  const snapV = (p: Vec): Vec =>
    opts.snap ? { x: Math.round(p.x / snapStep) * snapStep, y: Math.round(p.y / snapStep) * snapStep } : p;
  const toScreen = (p: Vec) => ({ x: toScreenX(viewport, p.x), y: toScreenY(viewport, p.y) });

  // ---------- Teste de clique ----------
  const hitTest = (px: number, py: number, accept: (o: GeoObject) => boolean = () => true): Hit[] => {
    const hits: Hit[] = [];
    const m = { x: px, y: py };
    for (const o of objects) {
      if (!o.visible || !accept(o)) continue;
      const r = resolved.get(o.id);
      if (!r) continue;
      if (r.kind === "point") {
        const d = dist(toScreen(r.p), m);
        if (d < POINT_HIT) hits.push({ id: o.id, d, kind: "point" });
      } else if (r.kind === "linear") {
        const a = toScreen(r.p), b = toScreen(r.q);
        const ab = { x: b.x - a.x, y: b.y - a.y };
        let t = ((m.x - a.x) * ab.x + (m.y - a.y) * ab.y) / (ab.x * ab.x + ab.y * ab.y);
        if (r.sub === "segment") t = Math.max(0, Math.min(1, t));
        if (r.sub === "ray") t = Math.max(0, t);
        const d = dist({ x: a.x + ab.x * t, y: a.y + ab.y * t }, m);
        if (d < CURVE_HIT) hits.push({ id: o.id, d, kind: "curve" });
      } else if (r.kind === "circle") {
        const d = Math.abs(dist(toScreen(r.c), m) - r.r * viewport.scale);
        if (d < CURVE_HIT) hits.push({ id: o.id, d, kind: "curve" });
      } else if (r.kind === "polygon") {
        const pts = r.pts.map(toScreen);
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          if ((pts[i].y > m.y) !== (pts[j].y > m.y) && m.x < ((pts[j].x - pts[i].x) * (m.y - pts[i].y)) / (pts[j].y - pts[i].y) + pts[i].x) inside = !inside;
        }
        // Borda do polígono conta como "curva"
        let edge = Infinity;
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          const ab = { x: b.x - a.x, y: b.y - a.y };
          const t = Math.max(0, Math.min(1, ((m.x - a.x) * ab.x + (m.y - a.y) * ab.y) / (ab.x * ab.x + ab.y * ab.y || 1)));
          edge = Math.min(edge, dist({ x: a.x + ab.x * t, y: a.y + ab.y * t }, m));
        }
        if (edge < CURVE_HIT) hits.push({ id: o.id, d: edge + 2, kind: "curve" });
        else if (inside) hits.push({ id: o.id, d: 50, kind: "area" });
      } else if (r.kind === "angle") {
        const d = dist(toScreen(r.v), m);
        if (d < 36 && d > 6) hits.push({ id: o.id, d: 40 + d, kind: "area" });
      }
    }
    const rank = { point: 0, curve: 1, area: 2 };
    return hits.sort((a, b) => rank[a.kind] - rank[b.kind] || a.d - b.d);
  };

  const accepts = (kind: InputKind | "any" | "polygon-point") => (o: GeoObject) => {
    switch (kind) {
      case "point": case "polygon-point": return isPointType(o.type);
      case "linear": return isLinearType(o.type);
      case "curve": return isCurveType(o.type);
      case "segment-or-point": return isPointType(o.type) || o.type === "segment";
      case "any": return true;
    }
  };

  const currentInput = (): InputKind | "any" | "polygon-point" | null => {
    if (tool === "move" || tool === "delete") return "any";
    if (tool === "polygon") return "polygon-point";
    return toolById(tool).inputs[picked.length] ?? null;
  };

  // ---------- Criação de pontos ----------
  /** Usa um ponto existente sob o cursor, uma interseção de duas curvas, ou cria um ponto livre. */
  const pointAt = (px: number, py: number, list: GeoObject[]): { id: string; objs: GeoObject[] } => {
    const pHit = hitTest(px, py, (o) => isPointType(o.type))[0];
    if (pHit) return { id: pHit.id, objs: list };
    const curves = hitTest(px, py, (o) => isCurveType(o.type));
    if (curves.length >= 2) {
      const [a, b] = curves;
      const ra = resolved.get(a.id)!, rb = resolved.get(b.id)!;
      const pts = intersect(ra, rb);
      const m = { x: px, y: py };
      let best = -1, bd = 14;
      pts.forEach((p, i) => { const d = dist(toScreen(p), m); if (d < bd) { bd = d; best = i; } });
      if (best >= 0) {
        const o: GeoObject = { id: newId(), type: "intersection", a: a.id, b: b.id, index: best as 0 | 1, label: nextLabel(list, "intersection"), color: colorFor(list, "intersection"), visible: true };
        return { id: o.id, objs: [...list, o] };
      }
    }
    const p = snapV(toMath(px, py));
    const o: GeoObject = { id: newId(), type: "point", x: p.x, y: p.y, label: nextLabel(list, "point"), color: colorFor(list, "point"), visible: true };
    return { id: o.id, objs: [...list, o] };
  };

  const add = (list: GeoObject[], o: Omit<GeoObject, "id" | "label" | "color" | "visible">): GeoObject[] => {
    const full = { ...o, id: newId(), label: nextLabel(list, o.type as GeoType), color: colorFor(list, o.type as GeoType), visible: true } as GeoObject;
    return [...list, full];
  };

  /** Termina a construção quando todos os passos foram dados. */
  const build = (ids: string[], list: GeoObject[]): GeoObject[] => {
    const [a, b, c] = ids;
    switch (tool) {
      case "segment": case "line": case "ray":
        return a === b ? list : add(list, { type: tool, a, b } as never);
      case "circle":
        return a === b ? list : add(list, { type: "circle", center: a, through: b } as never);
      case "midpoint": return a === b ? list : add(list, { type: "midpoint", a, b } as never);
      case "bisector": return a === b ? list : add(list, { type: "bisector", a, b } as never);
      case "perpendicular": case "parallel":
        return add(list, { type: tool, line: a, through: b } as never);
      case "angle":
        return new Set([a, b, c]).size < 3 ? list : add(list, { type: "angle", a, vertex: b, c } as never);
      case "regular": {
        if (a === b) return list;
        let l = list;
        const verts = [a, b];
        for (let k = 3; k <= regularN; k++) {
          l = add(l, { type: "regvertex", a, b, n: regularN, k } as never);
          verts.push(l[l.length - 1].id);
        }
        return add(l, { type: "polygon", points: verts } as never);
      }
      case "intersection": {
        if (a === b) return list;
        const hits = intersect(resolved.get(a)!, resolved.get(b)!);
        if (!hits.length) { setFlash("Esses objetos não se cruzam na posição atual."); return list; }
        let l = list;
        hits.forEach((_, i) => { l = add(l, { type: "intersection", a, b, index: i } as never); });
        return l;
      }
      default: return list;
    }
  };

  const handleClick = (px: number, py: number) => {
    setFlash(null);
    if (tool === "move") {
      setSelected(hitTest(px, py)[0]?.id ?? null);
      return;
    }
    if (tool === "delete") {
      const h = hitTest(px, py)[0];
      if (h) removeObjects([h.id]);
      return;
    }
    if (tool === "polygon") {
      const first = polyPts[0];
      const pHit = hitTest(px, py, (o) => isPointType(o.type))[0];
      if (first && pHit?.id === first) {
        if (polyPts.length >= 3) commit((l) => add(l, { type: "polygon", points: polyPts } as never));
        setPolyPts([]);
        return;
      }
      const { id, objs } = pointAt(px, py, objects);
      if (objs !== objects) commit(objs);
      setPolyPts((ps) => [...ps, id]);
      return;
    }
    const inputs = toolById(tool).inputs;
    const kind = inputs[picked.length];
    let list = objects;
    let id: string | null = null;

    if (kind === "point") {
      ({ id, objs: list } = pointAt(px, py, objects));
    } else if (kind === "segment-or-point") {
      const pHit = hitTest(px, py, (o) => isPointType(o.type))[0];
      const sHit = hitTest(px, py, (o) => o.type === "segment")[0];
      if (!pHit && sHit) {
        const s = byId.get(sHit.id) as Extract<GeoObject, { type: "segment" }>;
        commit(build([s.a, s.b], objects));
        setPicked([]);
        return;
      }
      ({ id, objs: list } = pointAt(px, py, objects));
    } else {
      const h = hitTest(px, py, accepts(kind))[0];
      if (!h) {
        setFlash(kind === "linear" ? "Clique sobre uma reta ou segmento." : "Clique sobre uma reta, segmento ou circunferência.");
        return;
      }
      id = h.id;
    }
    const ids = [...picked, id!];
    if (ids.length === inputs.length) {
      const built = build(ids, list);
      if (built !== objects) commit(built);
      setPicked([]);
      if (tool === "point" && built !== objects) setSelected(id);
    } else {
      if (list !== objects) commit(list);
      setPicked(ids);
    }
  };

  const removeObjects = (ids: string[]) => {
    const gone = withDependents(objects, ids);
    commit(objects.filter((o) => !gone.has(o.id)));
    setSelected(null); setHovered(null);
  };

  // ---------- Pré-visualização ----------
  const preview = useMemo<Preview | null>(() => {
    if (!mouse) return null;
    const pos = (id: string) => { const r = resolved.get(id); return r?.kind === "point" ? r.p : null; };
    const m = (() => {
      const sx = toScreenX(viewport, mouse.x), sy = toScreenY(viewport, mouse.y);
      const h = hitTest(sx, sy, (o) => isPointType(o.type))[0];
      return h ? pos(h.id)! : snapV(mouse);
    })();
    if (tool === "polygon" && polyPts.length) {
      const pts = polyPts.map(pos).filter(Boolean) as Vec[];
      const firstS = toScreen(pts[0]);
      const closeHint = polyPts.length >= 3 && dist(firstS, toScreen(m)) < POINT_HIT;
      return { kind: "polyline", pts: [...pts, m], closeHint };
    }
    if (!picked.length) return null;
    const a = pos(picked[0]);
    switch (tool) {
      case "segment": case "line": case "ray": return a ? { kind: "linear", sub: tool, p: a, q: m } : null;
      case "circle": return a ? { kind: "circle", c: a, r: dist(a, m) } : null;
      case "regular": {
        if (!a) return null;
        const pts = [a, m];
        for (let k = 3; k <= regularN; k++) {
          const p = pts[pts.length - 2], q = pts[pts.length - 1];
          const ang = Math.atan2(q.y - p.y, q.x - p.x) + (2 * Math.PI) / regularN;
          const L = dist(p, q);
          pts.push({ x: q.x + L * Math.cos(ang), y: q.y + L * Math.sin(ang) });
        }
        return { kind: "polygon", pts };
      }
      case "angle": {
        if (picked.length === 1) return a ? { kind: "linear", sub: "segment", p: a, q: m } : null;
        const v = pos(picked[1]);
        return a && v ? { kind: "angle", a, v, c: m } : null;
      }
      case "perpendicular": case "parallel": {
        const l = resolved.get(picked[0]);
        if (l?.kind !== "linear") return null;
        const d = { x: l.q.x - l.p.x, y: l.q.y - l.p.y };
        const dir = tool === "parallel" ? d : { x: -d.y, y: d.x };
        return { kind: "linear", sub: "line", p: m, q: { x: m.x + dir.x, y: m.y + dir.y } };
      }
      default: return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mouse, tool, picked, polyPts, resolved, viewport, regularN, opts.snap]);

  // ---------- Desenho ----------
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setViewport((v) => ({ ...v, width: e.contentRect.width, height: e.contentRect.height })));
    ro.observe(wrapRef.current!);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    if (!viewport.width || !viewport.height) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(viewport.width * dpr);
    canvas.height = Math.round(viewport.height * dpr);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const id = requestAnimationFrame(() =>
      drawGeometry(ctx, viewport, {
        objects, resolved, hovered, selected: new Set(selected ? [selected] : []),
        picked: [...picked, ...polyPts], preview,
        showGrid: opts.grid, showAxes: opts.axes, showMeasures: opts.measures,
      }),
    );
    return () => cancelAnimationFrame(id);
  }, [viewport, objects, resolved, hovered, selected, picked, polyPts, preview, opts]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      setViewport((v) => zoomAt(v, e.clientX - rect.left, e.clientY - rect.top, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015))));
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, []);

  // ---------- Arrastar ----------
  const drag = useRef<{
    sx: number; sy: number; moved: boolean; mode: "pan" | "move";
    ids: string[]; start: Map<string, Vec>; anchor: Vec; before: GeoObject[];
  } | null>(null);

  const local = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { px: e.clientX - r.left, py: e.clientY - r.top };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const { px, py } = local(e);
    let mode: "pan" | "move" = "pan";
    let ids: string[] = [];
    if (tool === "move") {
      const h = hitTest(px, py)[0];
      if (h) {
        const free = freeAncestors(byId, h.id);
        if (free.size) { mode = "move"; ids = [...free]; setSelected(h.id); }
      }
    }
    const start = new Map(ids.map((id) => { const o = byId.get(id) as Extract<GeoObject, { type: "point" }>; return [id, { x: o.x, y: o.y }]; }));
    drag.current = { sx: px, sy: py, moved: false, mode, ids, start, anchor: toMath(px, py), before: objects };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const { px, py } = local(e);
    const m = toMath(px, py);
    setMouse(m);
    const d = drag.current;
    if (d) {
      if (!d.moved && Math.hypot(px - d.sx, py - d.sy) < 3) return;
      d.moved = true;
      if (d.mode === "pan") {
        setViewport((v) => pan(v, px - d.sx, py - d.sy));
        d.sx = px; d.sy = py;
      } else {
        // Move os pontos livres; o ponto agarrado gruda na malha e os outros acompanham
        const raw = { x: m.x - d.anchor.x, y: m.y - d.anchor.y };
        const first = d.start.get(d.ids[0])!;
        const target = snapV({ x: first.x + raw.x, y: first.y + raw.y });
        const delta = d.ids.length === 1 ? { x: target.x - first.x, y: target.y - first.y } : (opts.snap ? { x: Math.round(raw.x / snapStep) * snapStep, y: Math.round(raw.y / snapStep) * snapStep } : raw);
        setObjects((objs) => objs.map((o) => {
          const s = d.start.get(o.id);
          return s && o.type === "point" ? { ...o, x: s.x + delta.x, y: s.y + delta.y } : o;
        }));
      }
      return;
    }
    const kind = currentInput();
    const h = kind ? hitTest(px, py, accepts(kind))[0] : undefined;
    setHovered(h?.id ?? null);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.moved && d.mode === "move") {
      past.current.push(d.before); future.current = []; force((x) => x + 1);
    }
    if (!d.moved) { const { px, py } = local(e); handleClick(px, py); }
  };

  // ---------- Teclado ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (wrapRef.current?.offsetParent === null) return; // aba não está visível
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if ((e.ctrlKey || e.metaKey) && k === "y") { e.preventDefault(); redo(); return; }
      if (e.key === "Escape") { setTool("move"); setFlash(null); return; }
      if ((e.key === "Delete" || e.key === "Backspace") && selected) { removeObjects([selected]); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = TOOLS.find((t) => t.shortcut?.toLowerCase() === k);
      if (t) setTool(t.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // ---------- Vista ----------
  const animRef = useRef(0);
  const animateTo = (target: Partial<Viewport>) => {
    cancelAnimationFrame(animRef.current);
    const from = viewport, start = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 280), e = 1 - (1 - k) ** 3;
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
  const zoomBy = (f: number) => { const z = zoomAt(viewport, viewport.width / 2, viewport.height / 2, f); animateTo({ cx: z.cx, cy: z.cy, scale: z.scale }); };

  const loadExample = (i: number) => {
    commit(GEO_EXAMPLES[i].build());
    setTool("move"); setSelected(null); setExamplesOpen(false);
    animateTo(HOME);
  };

  // Modo aula: mostra a construção pedida pelo roteiro
  useSceneHandler("geometry", (s) => {
    commit(s.objects ? structuredClone(s.objects) : s.build?.() ?? []);
    setTool("move"); setSelected(null); setExamplesOpen(false);
    setOpts((o) => ({ ...o, measures: !!s.measures }));
    animateTo(s.view ?? HOME);
  });

  // ---------- Interface ----------
  const toolInfo = toolById(tool);
  const stepText = tool === "polygon"
    ? polyPts.length >= 3 ? "Clique em mais vértices, ou no primeiro vértice para fechar o polígono." : toolInfo.steps[0]
    : toolInfo.steps[Math.min(picked.length, toolInfo.steps.length - 1)];
  const groups = ["edit", "basic", "lines", "shapes", "construct", "measure"] as const;

  const updateObj = (id: string, patch: Partial<GeoObject>) =>
    commit((l) => l.map((o) => (o.id === id ? ({ ...o, ...patch } as GeoObject) : o)));

  const listed = objects;

  // ---------- Salvar / abrir / exportar ----------
  useDocument("geometry", {
    suggestedName: () => "geometria",
    serialize: () => ({
      objects,
      view: { cx: viewport.cx, cy: viewport.cy, scale: viewport.scale },
      options: opts,
    }),
    load: (data) => {
      if (!isObj(data) || !Array.isArray(data.objects)) throw new Error("O arquivo de geometria está incompleto.");
      const loaded = parseObjects(data.objects);
      // Novos objetos não podem repetir os identificadores dos que vieram do arquivo
      for (const o of loaded) { const m = /^g(\d+)$/.exec(o.id); if (m) uid = Math.max(uid, Number(m[1]) + 1); }
      const o = isObj(data.options) ? data.options : {};
      const view = isObj(data.view) ? data.view : {};
      cancelAnimationFrame(animRef.current);
      commit(loaded);
      setTool("move"); setSelected(null); setHovered(null);
      setOpts({ grid: bool(o.grid, true), axes: bool(o.axes, true), snap: bool(o.snap, true), measures: bool(o.measures, false) });
      setViewport((v) => ({ ...v, cx: num(view.cx, HOME.cx), cy: num(view.cy, HOME.cy), scale: Math.max(1e-6, num(view.scale, HOME.scale)) }));
    },
    imageSize: () => ({ width: viewport.width, height: viewport.height }),
    paint: (ctx, o) => withStyle(o.style, () =>
      drawGeometry(ctx, viewport, {
        objects: objects.map((x) => ({ ...x, color: inkColor(o.style, x.color) })),
        resolved, hovered: null, selected: new Set(), picked: [], preview: null,
        showGrid: opts.grid, showAxes: opts.axes, showMeasures: opts.measures,
      }),
    ),
  });

  return (
    <>
      <TopbarActions>
        <button className="btn ghost icon" title="Desfazer (Ctrl+Z)" disabled={!past.current.length} onClick={undo}><Undo2 size={16} /></button>
        <button className="btn ghost icon" title="Refazer (Ctrl+Y)" disabled={!future.current.length} onClick={redo}><Redo2 size={16} /></button>
        <div className="anchor">
          <button className="btn" onClick={() => setExamplesOpen((o) => !o)}>
            <Sparkles size={15} /> Exemplos <ChevronDown size={14} />
          </button>
          <Popover open={examplesOpen} onClose={() => setExamplesOpen(false)} className="examples">
            {GEO_EXAMPLES.map((ex, i) => (
              <button key={ex.title} className="example" onClick={() => loadExample(i)}>
                <span className="ex-title">{ex.title}</span>
                <span className="ex-sub">{ex.subtitle}</span>
              </button>
            ))}
          </Popover>
        </div>
        <button className="btn ghost" title="Começar do zero" onClick={() => { commit([]); setSelected(null); setTool("point"); }}>
          <Trash2 size={15} /> Limpar
        </button>
      </TopbarActions>

      <div className="workspace">
        <aside className="sidebar">
          <div className="section-head">
            <h2>Objetos</h2>
            <span className="hint">{objects.length} {objects.length === 1 ? "objeto" : "objetos"}</span>
          </div>
          {listed.length === 0 && (
            <div className="empty">
              <p>Escolha uma ferramenta na barra acima do desenho e clique no plano para construir.</p>
              <p className="muted">Dica: aperte <kbd>P</kbd> para ponto, <kbd>S</kbd> para segmento, <kbd>C</kbd> para circunferência.</p>
            </div>
          )}
          <ol className="geo-list">
            {listed.map((o) => {
              const r = resolved.get(o.id);
              const desc = describe(o, r, labelOf);
              return (
                <li
                  key={o.id}
                  className={`geo-item ${selected === o.id ? "selected" : ""} ${hovered === o.id ? "hover" : ""} ${o.visible ? "" : "hidden-curve"} ${r ? "" : "undef"}`}
                  style={{ ["--c" as string]: o.color }}
                  onMouseEnter={() => setHovered(o.id)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => setSelected(o.id)}
                >
                  <button className="vis" title={o.visible ? "Ocultar" : "Mostrar"} onClick={(e) => { e.stopPropagation(); updateObj(o.id, { visible: !o.visible }); }}>
                    {o.visible ? <span className="dot" /> : <EyeOff size={13} />}
                  </button>
                  <div className="geo-main">
                    {o.type === "point" && desc.tex ? (
                      <div className="geo-tex compact"><MathTex tex={desc.tex} /></div>
                    ) : (
                      <>
                        <div className="geo-title"><span className="geo-label">{o.label}</span>{desc.title}</div>
                        {desc.tex && <div className="geo-tex"><MathTex tex={desc.tex} /></div>}
                      </>
                    )}
                    {desc.measures.length > 0 && (
                      <div className="facts">
                        {desc.measures.map((m) => <span key={m.label} className="fact"><b>{m.label}</b> {m.value}</span>)}
                      </div>
                    )}
                  </div>
                  <div className="card-actions">
                    <button className="icon-btn" title="Opções" onClick={(e) => { e.stopPropagation(); setMenuFor(menuFor === o.id ? null : o.id); }}>
                      <MoreVertical size={16} />
                    </button>
                    <Popover open={menuFor === o.id} onClose={() => setMenuFor(null)} className="card-menu">
                      <div className="menu-label">Cor</div>
                      <div className="swatches">
                        {theme.palette.map((c) => (
                          <button key={c} className={`swatch ${c === o.color ? "on" : ""}`} style={{ background: c }} onClick={() => updateObj(o.id, { color: c })} />
                        ))}
                      </div>
                      <div className="menu-sep" />
                      <button className="menu-item" onClick={() => { updateObj(o.id, { visible: !o.visible }); setMenuFor(null); }}>
                        {o.visible ? <EyeOff size={15} /> : <Eye size={15} />} {o.visible ? "Ocultar" : "Mostrar"}
                      </button>
                      <button className="menu-item danger" onClick={() => { removeObjects([o.id]); setMenuFor(null); }}>
                        <Trash2 size={15} /> Apagar
                      </button>
                    </Popover>
                  </div>
                </li>
              );
            })}
          </ol>
        </aside>

        <main className="stage">
          <div ref={wrapRef} className="graph-wrap">
            <canvas
              ref={canvasRef}
              className={`geo-canvas tool-${tool}`}
              style={{ cursor: drag.current?.moved ? "grabbing" : tool === "move" ? (hovered ? "grab" : "default") : tool === "delete" ? (hovered ? "pointer" : "default") : "crosshair" }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={() => { setMouse(null); setHovered(null); }}
            />
          </div>

          <div className="tool-palette">
            {groups.map((g, gi) => (
              <div key={g} className="tool-group">
                {gi > 0 && <span className="tool-sep" />}
                {TOOLS.filter((t) => t.group === g).map((t) => (
                  <button
                    key={t.id}
                    className={`tool ${tool === t.id ? "on" : ""}`}
                    onClick={() => setTool(t.id)}
                    data-tip={t.name + (t.shortcut ? ` (${t.shortcut})` : "")}
                  >
                    <ToolIcon id={t.id} />
                  </button>
                ))}
              </div>
            ))}
          </div>

          <div className={`step-hint ${flash ? "warn" : ""}`}>
            <span className="step-tool"><ToolIcon id={tool} size={16} /> {toolInfo.name}</span>
            <span className="step-text">{flash ?? stepText}</span>
            {tool === "regular" && (
              <span className="stepper">
                <button onClick={() => setRegularN((n) => Math.max(3, n - 1))}><Minus size={13} /></button>
                <b>{regularN}</b> lados
                <button onClick={() => setRegularN((n) => Math.min(20, n + 1))}><Plus size={13} /></button>
              </span>
            )}
            {(picked.length > 0 || polyPts.length > 0) && (
              <button className="step-cancel" onClick={() => { setPicked([]); setPolyPts([]); }}>Cancelar</button>
            )}
          </div>

          <div className="toolbar-v">
            <button title="Aproximar" onClick={() => zoomBy(1.6)}><Plus size={18} /></button>
            <button title="Afastar" onClick={() => zoomBy(1 / 1.6)}><Minus size={18} /></button>
            <button title="Voltar à vista inicial" onClick={() => animateTo(HOME)}><Home size={17} /></button>
            <div className="tb-sep" />
            <button title="Grade" className={opts.grid ? "on" : ""} onClick={() => setOpts((o) => ({ ...o, grid: !o.grid }))}><Grid3x3 size={17} /></button>
            <button title="Eixos" className={opts.axes ? "on" : ""} onClick={() => setOpts((o) => ({ ...o, axes: !o.axes }))}><Axis3d size={17} /></button>
            <button title="Grudar pontos na malha" className={opts.snap ? "on" : ""} onClick={() => setOpts((o) => ({ ...o, snap: !o.snap }))}><Magnet size={17} /></button>
            <button title="Mostrar medidas dos lados" className={opts.measures ? "on" : ""} onClick={() => setOpts((o) => ({ ...o, measures: !o.measures }))}><Ruler size={17} /></button>
          </div>

          <div className="statusbar">
            {mouse ? (
              <span className="coord">x = {formatNumber(mouse.x, 2)} &nbsp; y = {formatNumber(mouse.y, 2)}</span>
            ) : (
              <span className="coord muted">Esc: voltar a Mover · Del: apagar · Ctrl+Z: desfazer</span>
            )}
          </div>
        </main>
      </div>
    </>
  );
}

export type { Resolved };

/* ------------------------------------------------------------------ */
/* Leitura de arquivos                                                 */
/* ------------------------------------------------------------------ */

const GEO_TYPES: GeoType[] = [
  "point", "midpoint", "intersection", "regvertex", "segment", "line", "ray",
  "perpendicular", "parallel", "bisector", "circle", "polygon", "angle",
];

/** Confere os objetos vindos de um arquivo (tipos conhecidos e referências válidas). */
function parseObjects(raw: unknown[]): GeoObject[] {
  const out: GeoObject[] = [];
  const ids = new Set<string>();
  for (const r of raw) {
    if (!isObj(r) || typeof r.id !== "string" || ids.has(r.id) || !GEO_TYPES.includes(r.type as GeoType)) {
      throw new Error("O arquivo de geometria tem um objeto que não foi reconhecido.");
    }
    const o = {
      ...r,
      label: str(r.label, ""),
      color: str(r.color, theme.palette[0]),
      visible: bool(r.visible, true),
    } as GeoObject;
    if (o.type === "point" && !(Number.isFinite(o.x) && Number.isFinite(o.y))) throw new Error(`O ponto ${o.label} não tem coordenadas válidas.`);
    if (o.type === "polygon" && !Array.isArray(o.points)) throw new Error(`O polígono ${o.label} está incompleto.`);
    ids.add(o.id);
    out.push(o);
  }
  for (const o of out) {
    if (deps(o).some((d) => typeof d !== "string" || !ids.has(d))) throw new Error(`O objeto ${o.label || o.id} depende de algo que não está no arquivo.`);
  }
  return out;
}
