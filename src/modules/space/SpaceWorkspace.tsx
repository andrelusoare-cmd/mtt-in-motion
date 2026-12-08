import {
  ArrowDown, ArrowUp, Axis3d, ChevronDown, Eye, EyeOff, Grid3x3, Home, Magnet, MoreVertical, Plus, Redo2,
  Rotate3d, Sparkles, SquareDashedBottom, Trash2, Undo2,
} from "lucide-react";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MathTex } from "../../components/MathTex";
import { Popover } from "../../components/Popover";
import { bool, isObj, num, str, useDocument } from "../../shell/documents";
import { inkColor } from "../../shell/exportStyles";
import { readView } from "../../shell/sceneExport";
import { ModuleActive, TopbarActions } from "../../shell/TopbarActions";
import { theme } from "../../theme/tokens";
import { describe } from "./describe";
import { COLORS, SPACE_EXAMPLES } from "./examples";
import {
  add as vadd, deps, freeAncestors, isLinearType, LINEAR_TYPES, MEASURE_TYPES, PLANE_TYPES, POINT_TYPES, isMeasureType, isPlaneType, isPointType, nextLabel, resolveAll, sub,
  v3, withDependents, type Geom, type SpaceObject, type SpaceType, type V3,
} from "./model";
import { SpaceScene, type Preview } from "./SpaceScene";
import { SpaceToolIcon } from "./SpaceToolIcon";
import { TOOLS, toolById, type InputKind, type ToolId } from "./tools";
import "../geometry/geometry.css";
import "./space.css";

let uid = 1;
const newId = () => `s${uid++}`;

function colorFor(objs: SpaceObject[], type: SpaceType): string {
  if (type === "point") return COLORS.point;
  if (isPointType(type)) return COLORS.derived;
  if (type === "distance") return COLORS.distance;
  if (isMeasureType(type)) return COLORS.angle;
  if (isPlaneType(type)) return COLORS.planes[objs.filter((o) => isPlaneType(o.type)).length % COLORS.planes.length];
  return COLORS.lines[objs.filter((o) => isLinearType(o.type)).length % COLORS.lines.length];
}

/** Lê "A = (1; 2; 3)", "(1, 2, 3)", "1 2 3" ou "1,5; 2; -3". */
export function parsePointInput(text: string): { label?: string; p: V3 } | null {
  let s = text.trim();
  let label: string | undefined;
  const m = s.match(/^([A-Za-zÀ-ú][\w']*)\s*=\s*(.*)$/);
  if (m) { label = m[1]; s = m[2]; }
  s = s.replace(/^[([{]\s*|\s*[)\]}]$/g, "").trim();
  let parts: string[];
  if (s.includes(";")) parts = s.split(";").map((x) => x.trim().replace(",", "."));
  else if (/\s/.test(s) && !/,\s/.test(s)) parts = s.split(/\s+/).map((x) => x.replace(",", "."));
  else parts = s.split(",").map((x) => x.trim());
  if (parts.length !== 3 || parts.some((x) => x === "")) return null;
  const nums = parts.map(Number);
  if (nums.some((x) => !Number.isFinite(x))) return null;
  return { label, p: v3(nums[0], nums[1], nums[2]) };
}

export function SpaceWorkspace() {
  const active = useContext(ModuleActive);

  // ---------- Estado com histórico (desfazer/refazer) ----------
  const [objects, setObjects] = useState<SpaceObject[]>(() => SPACE_EXAMPLES[0].build());
  const past = useRef<SpaceObject[][]>([]);
  const future = useRef<SpaceObject[][]>([]);
  const [, force] = useState(0);
  const commit = useCallback((next: SpaceObject[] | ((o: SpaceObject[]) => SpaceObject[])) => {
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
    setObjects(prev); setPicked([]); force((x) => x + 1);
  };
  const redo = () => {
    const nxt = future.current.pop();
    if (!nxt) return;
    past.current.push(objects);
    setObjects(nxt); force((x) => x + 1);
  };

  const [tool, setToolRaw] = useState<ToolId>("move");
  const [picked, setPicked] = useState<string[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [cursor, setCursor] = useState<V3 | null>(null);
  const [mouseP, setMouseP] = useState<V3 | null>(null);
  const [workZ, setWorkZ] = useState(0);
  const [opts, setOpts] = useState({ grid: true, axes: true, snap: true, drops: true, spin: false });
  const [flash, setFlash] = useState<string | null>(null);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [newPoint, setNewPoint] = useState("");
  const [newPointErr, setNewPointErr] = useState(false);

  const setTool = (t: ToolId) => { setToolRaw(t); setPicked([]); setFlash(null); };

  const resolved = useMemo(() => resolveAll(objects), [objects]);
  const byId = useMemo(() => new Map(objects.map((o) => [o.id, o])), [objects]);
  const labelOf = useCallback((id: string) => byId.get(id)?.label ?? "?", [byId]);
  const geomOf = (id: string): Geom | null => { const r = resolved.get(id); return r && r.kind !== "measure" ? r : null; };
  const posOf = (id: string) => { const r = geomOf(id); return r?.kind === "point" ? r.p : null; };

  // ---------- Cena ----------
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SpaceScene | null>(null);
  useEffect(() => {
    const s = new SpaceScene(hostRef.current!);
    sceneRef.current = s;
    return () => { s.dispose(); sceneRef.current = null; };
  }, []);
  useEffect(() => { sceneRef.current?.setActive(active); }, [active]);
  useEffect(() => { sceneRef.current?.setGrid(opts.grid); }, [opts.grid]);
  useEffect(() => { sceneRef.current?.setAxes(opts.axes); }, [opts.axes]);
  useEffect(() => { sceneRef.current?.setAutoRotate(opts.spin); }, [opts.spin]);

  const snap = (x: number) => (opts.snap ? Math.round(x) : Math.round(x * 100) / 100);
  const snapV = (p: V3): V3 => v3(snap(p.x), snap(p.y), snap(p.z));

  // ---------- Entradas de cada ferramenta ----------
  const accepts = (kind: InputKind | "any") => (o: SpaceObject) => {
    switch (kind) {
      case "point": return isPointType(o.type);
      case "linear": return isLinearType(o.type);
      case "plane": return isPlaneType(o.type);
      case "line-or-plane": return isLinearType(o.type) || isPlaneType(o.type);
      case "any-geom": return !isMeasureType(o.type);
      case "any": return true;
      default: return false;
    }
  };

  const currentInput = (): InputKind | "any" | null => {
    if (tool === "move" || tool === "delete") return "any";
    if (tool === "angle" && picked.length > 0) {
      const first = byId.get(picked[0]);
      return first && isPointType(first.type) ? "point" : "line-or-plane";
    }
    return toolById(tool).inputs[picked.length] ?? null;
  };
  const inputCount = () => {
    if (tool === "angle" && picked.length > 0) {
      const first = byId.get(picked[0]);
      return first && isPointType(first.type) ? 3 : 2;
    }
    return toolById(tool).inputs.length;
  };

  const hitTest = (px: number, py: number, accept: (o: SpaceObject) => boolean) => sceneRef.current?.hitTest(px, py, accept) ?? [];

  const addObj = (list: SpaceObject[], o: Record<string, unknown> & { type: SpaceType }, label?: string): SpaceObject[] => {
    const full = { ...o, id: newId(), label: label ?? nextLabel(list, o.type), color: colorFor(list, o.type), visible: true } as SpaceObject;
    return [...list, full];
  };

  /** Ponto existente sob o cursor ou um novo ponto livre na grade de trabalho. */
  const pointAt = (px: number, py: number, list: SpaceObject[]): { id: string; objs: SpaceObject[] } | null => {
    const h = hitTest(px, py, accepts("point"))[0];
    if (h) return { id: h.id, objs: list };
    const p = sceneRef.current?.onHorizontal(px, py, workZ);
    if (!p) return null;
    const q = snapV(p);
    const objs = addObj(list, { type: "point", x: q.x, y: q.y, z: workZ });
    return { id: objs[objs.length - 1].id, objs };
  };

  const build = (ids: string[], list: SpaceObject[]): SpaceObject[] => {
    const [a, b, c] = ids;
    const distinct = new Set(ids).size === ids.length;
    if (!distinct) { setFlash("Escolha objetos diferentes."); return list; }
    let next: SpaceObject[] = list;
    switch (tool) {
      case "segment": case "line": next = addObj(list, { type: tool, a, b }); break;
      case "midpoint": next = addObj(list, { type: "midpoint", a, b }); break;
      case "plane": next = addObj(list, { type: "plane", a, b, c }); break;
      case "parallelLine": next = addObj(list, { type: "parallelLine", line: a, through: b }); break;
      case "perpLine": next = addObj(list, { type: "perpLine", plane: a, through: b }); break;
      case "parallelPlane": next = addObj(list, { type: "parallelPlane", plane: a, through: b }); break;
      case "perpPlane": next = addObj(list, { type: "perpPlane", line: a, through: b }); break;
      case "foot": next = addObj(list, { type: "foot", point: a, target: b }); break;
      case "intersection": {
        const both = [a, b].every((id) => isPlaneType(byId.get(id)!.type));
        next = addObj(list, both ? { type: "planeMeet", a, b } : { type: "intersection", a, b });
        break;
      }
      case "distance": next = addObj(list, { type: "distance", a, b }); break;
      case "angle":
        next = ids.length === 3 ? addObj(list, { type: "angle3", a, vertex: b, c }) : addObj(list, { type: "angle", a, b });
        break;
    }
    if (next === list) return list;
    // Não deixa criar algo indefinido logo de cara (ex.: retas que não se cruzam)
    const made = next[next.length - 1];
    const r = resolveAll(next).get(made.id);
    if (!r) {
      setFlash(
        tool === "intersection" ? "Esses objetos não se cruzam (são paralelos ou reversos)." :
        tool === "plane" ? "Os três pontos estão alinhados: não determinam um plano." :
        tool === "angle" ? "Não dá para medir esse ângulo." : "Não foi possível construir com esses objetos.",
      );
      return list;
    }
    return next;
  };

  const removeObjects = (ids: string[]) => {
    const gone = withDependents(objects, ids);
    commit(objects.filter((o) => !gone.has(o.id)));
    setSelected(null); setHovered(null);
  };

  const handleClick = (px: number, py: number) => {
    setFlash(null);
    if (tool === "move") { setSelected(hitTest(px, py, () => true)[0]?.id ?? null); return; }
    if (tool === "delete") {
      const h = hitTest(px, py, () => true)[0];
      if (h) removeObjects([h.id]);
      return;
    }
    const kind = currentInput();
    if (!kind) return;
    let list = objects;
    let id: string;
    if (kind === "point" && !(tool === "angle" && picked.length === 0)) {
      const r = pointAt(px, py, objects);
      if (!r) return;
      ({ id, objs: list } = r);
    } else {
      const h = hitTest(px, py, accepts(kind))[0];
      if (!h) {
        setFlash(
          kind === "linear" ? "Clique sobre uma reta ou segmento." :
          kind === "plane" ? "Clique sobre um plano." :
          kind === "line-or-plane" ? "Clique sobre uma reta ou um plano." : "Clique sobre um ponto, reta ou plano.",
        );
        return;
      }
      id = h.id;
    }
    const ids = [...picked, id];
    if (ids.length >= inputCount()) {
      const built = build(ids, list);
      if (built !== objects) commit(built);
      setPicked([]);
      if (tool === "point" && built !== objects) setSelected(id);
    } else {
      if (list !== objects) commit(list);
      setPicked(ids);
    }
  };

  // ---------- Ponteiro ----------
  const drag = useRef<{
    sx: number; sy: number; moved: boolean; ids: string[]; start: Map<string, V3>;
    anchor: V3 | null; base: V3; before: SpaceObject[];
  } | null>(null);
  const down = useRef<{ x: number; y: number } | null>(null);

  const local = (e: React.PointerEvent) => {
    const r = hostRef.current!.getBoundingClientRect();
    return { px: e.clientX - r.left, py: e.clientY - r.top };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const { px, py } = local(e);
    down.current = { x: px, y: py };
    if (tool !== "move") return;
    // Só pontos e retas são arrastados; os planos ficam livres para girar a vista
    const h = hitTest(px, py, (o) => !isMeasureType(o.type)).find((x) => x.rank < 2);
    if (!h) return;
    const free = [...freeAncestors(byId, h.id)];
    if (!free.length) return;
    // Segura o objeto: a câmera não gira enquanto arrasta
    sceneRef.current!.controls.enabled = false;
    const start = new Map(free.map((id) => { const o = byId.get(id) as Extract<SpaceObject, { type: "point" }>; return [id, v3(o.x, o.y, o.z)]; }));
    const base = start.get(h.id) ?? start.get(free[0])!;
    drag.current = { sx: px, sy: py, moved: false, ids: free, start, anchor: sceneRef.current!.onHorizontal(px, py, base.z), base, before: objects };
    setSelected(h.id);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const { px, py } = local(e);
    const s = sceneRef.current;
    if (!s) return;
    const d = drag.current;
    if (d) {
      if (!d.moved && Math.hypot(px - d.sx, py - d.sy) < 3) return;
      d.moved = true;
      let delta: V3;
      if (e.shiftKey) {
        const z = snap(s.onVertical(px, py, d.base));
        delta = v3(0, 0, z - d.base.z);
      } else {
        const p = s.onHorizontal(px, py, d.base.z);
        if (!p || !d.anchor) return;
        const raw = sub(p, d.anchor);
        const target = vadd(d.base, raw);
        delta = v3(snap(target.x) - d.base.x, snap(target.y) - d.base.y, 0);
      }
      setObjects((objs) => objs.map((o) => {
        const st = d.start.get(o.id);
        return st && o.type === "point" ? { ...o, x: st.x + delta.x, y: st.y + delta.y, z: st.z + delta.z } : o;
      }));
      return;
    }
    const kind = currentInput();
    const h = kind ? hitTest(px, py, accepts(kind))[0] : undefined;
    setHovered(h?.id ?? null);
    const wantsPoint = kind === "point" && !(tool === "angle" && picked.length === 0);
    const onGrid = s.onHorizontal(px, py, workZ);
    const ghost = onGrid ? snapV(v3(onGrid.x, onGrid.y, workZ)) : null;
    if (ghost) ghost.z = workZ;
    setCursor(wantsPoint && !h ? ghost : null);
    setMouseP(h && isPointType(byId.get(h.id)!.type) ? posOf(h.id) : ghost);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const s = sceneRef.current;
    if (s) s.controls.enabled = true;
    const d = drag.current;
    drag.current = null;
    const start = down.current;
    down.current = null;
    if (d?.moved) { past.current.push(d.before); future.current = []; force((x) => x + 1); return; }
    if (!start || e.button !== 0) return;
    const { px, py } = local(e);
    if (Math.hypot(px - start.x, py - start.y) < 5) handleClick(px, py);
  };

  // ---------- Prévia ----------
  const preview = useMemo<Preview | null>(() => {
    if (!mouseP || !picked.length) return null;
    const a = geomOf(picked[0]);
    if (!a) return null;
    const m = mouseP;
    switch (tool) {
      case "segment": case "line": case "midpoint":
        return a.kind === "point" ? { kind: "linear", sub: tool === "line" ? "line" : "segment", a: a.p, b: m } : null;
      case "plane": {
        if (a.kind !== "point") return null;
        if (picked.length === 1) return { kind: "linear", sub: "segment", a: a.p, b: m };
        const b = posOf(picked[1]);
        return b ? { kind: "triangle", pts: [a.p, b, m] } : null;
      }
      case "parallelLine": return a.kind === "linear" ? { kind: "linear", sub: "line", a: m, b: vadd(m, a.d) } : null;
      case "perpLine": return a.kind === "plane" ? { kind: "linear", sub: "line", a: m, b: vadd(m, a.n) } : null;
      case "parallelPlane": return a.kind === "plane" ? { kind: "plane", p: m, n: a.n } : null;
      case "perpPlane": return a.kind === "linear" ? { kind: "plane", p: m, n: a.d } : null;
      case "angle": {
        if (a.kind !== "point") return null;
        if (picked.length === 1) return { kind: "linear", sub: "segment", a: a.p, b: m };
        const v = posOf(picked[1]);
        return v ? { kind: "triangle", pts: [a.p, v, m] } : null;
      }
      default: return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mouseP, picked, tool, resolved]);

  useEffect(() => {
    sceneRef.current?.draw({
      objects, resolved, hovered, selected, picked, preview, cursor: tool === "move" ? null : cursor, workZ, showDrops: opts.drops,
    });
  }, [objects, resolved, hovered, selected, picked, preview, cursor, workZ, opts.drops, tool]);

  // ---------- Teclado ----------
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if ((e.ctrlKey || e.metaKey) && k === "y") { e.preventDefault(); redo(); return; }
      if (e.key === "Escape") { setTool("move"); return; }
      if ((e.key === "Delete" || e.key === "Backspace") && selected) { removeObjects([selected]); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); setWorkZ((z) => Math.min(20, z + 1)); return; }
      if (e.key === "ArrowDown") { e.preventDefault(); setWorkZ((z) => Math.max(-20, z - 1)); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = TOOLS.find((t) => t.shortcut?.toLowerCase() === k);
      if (t) setTool(t.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // ---------- Ações ----------
  const updateObj = (id: string, patch: Partial<SpaceObject>) =>
    commit((l) => l.map((o) => (o.id === id ? ({ ...o, ...patch } as SpaceObject) : o)));

  // ---------- Salvar / abrir / exportar ----------
  useDocument("space", {
    suggestedName: () => "geometria-espacial",
    serialize: () => ({ objects, workZ, options: opts, camera: sceneRef.current?.getCamera() ?? null }),
    load: (data) => {
      if (!isObj(data) || !Array.isArray(data.objects)) throw new Error("O arquivo de geometria espacial está incompleto.");
      const loaded = parseSpaceObjects(data.objects);
      for (const o of loaded) { const m = /^s(\d+)$/.exec(o.id); if (m) uid = Math.max(uid, Number(m[1]) + 1); }
      const o = isObj(data.options) ? data.options : {};
      commit(loaded);
      setTool("move"); setSelected(null); setHovered(null);
      setWorkZ(Math.round(Math.min(20, Math.max(-20, num(data.workZ, 0)))));
      setOpts({ grid: bool(o.grid, true), axes: bool(o.axes, true), snap: bool(o.snap, true), drops: bool(o.drops, true), spin: false });
      const view = readView(data.camera);
      if (view) sceneRef.current?.setCamera(view);
    },
    imageSize: () => ({ width: hostRef.current?.clientWidth ?? 1, height: hostRef.current?.clientHeight ?? 1 }),
    renderCanvas: (o) => sceneRef.current!.snapshot({
      objects: objects.map((x) => ({ ...x, color: inkColor(o.style, x.color) })),
      resolved, hovered: null, selected: null, picked: [], preview: null, cursor: null, workZ, showDrops: opts.drops,
    }, o.scale, o.style),
  });

  const loadExample = (i: number) => {
    commit(SPACE_EXAMPLES[i].build());
    setTool("move"); setSelected(null); setExamplesOpen(false); setWorkZ(0);
    setTimeout(() => sceneRef.current?.home(), 0);
  };

  const submitPoint = () => {
    const r = parsePointInput(newPoint);
    if (!r) { setNewPointErr(true); return; }
    const used = new Set(objects.map((o) => o.label));
    const label = r.label && !used.has(r.label) ? r.label : undefined;
    const next = addObj(objects, { type: "point", x: r.p.x, y: r.p.y, z: r.p.z }, label);
    commit(next);
    setSelected(next[next.length - 1].id);
    setNewPoint(""); setNewPointErr(false);
  };

  // ---------- Interface ----------
  const toolInfo = toolById(tool);
  const stepIdx = Math.min(picked.length, toolInfo.steps.length - 1);
  let stepText = toolInfo.steps[stepIdx];
  if (tool === "angle" && picked.length > 0) {
    const threePts = currentInput() === "point";
    stepText = threePts
      ? picked.length === 1 ? "Clique no vértice do ângulo." : "Clique no terceiro ponto."
      : "Clique na segunda reta ou plano.";
  }
  const wantsPoint = currentInput() === "point" && !(tool === "angle" && picked.length === 0);
  const groups = ["edit", "basic", "construct", "measure"] as const;
  const sel = selected ? byId.get(selected) : undefined;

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
            {SPACE_EXAMPLES.map((ex, i) => (
              <button key={ex.title} className="example" onClick={() => loadExample(i)}>
                <span className="ex-title">{ex.title}</span>
                <span className="ex-sub">{ex.subtitle}</span>
              </button>
            ))}
          </Popover>
        </div>
        <button className="btn ghost" title="Começar do zero" onClick={() => { commit([]); setSelected(null); setTool("point"); setWorkZ(0); }}>
          <Trash2 size={15} /> Limpar
        </button>
      </TopbarActions>

      <div className="workspace">
        <aside className="sidebar sp-side">
          <div className="section-head"><h2>Novo ponto</h2><span className="hint">por coordenadas</span></div>
          <form className="sp-new" onSubmit={(e) => { e.preventDefault(); submitPoint(); }}>
            <input
              className={newPointErr ? "err" : ""}
              value={newPoint}
              placeholder="A = (1; 2; 3)"
              onChange={(e) => { setNewPoint(e.target.value); setNewPointErr(false); }}
              spellCheck={false}
            />
            <button className="btn primary small" type="submit"><Plus size={14} /> Criar</button>
          </form>
          {newPointErr && <p className="sp-err">Escreva três números, como (1; 2; 3) ou 1 2 3.</p>}

          <div className="section-head">
            <h2>Objetos</h2>
            <span className="hint">{objects.length} {objects.length === 1 ? "objeto" : "objetos"}</span>
          </div>
          {objects.length === 0 && (
            <div className="empty">
              <p>Escolha uma ferramenta na barra acima do desenho e clique na grade para construir no espaço.</p>
              <p className="muted">Dica: <kbd>P</kbd> ponto, <kbd>R</kbd> reta, <kbd>L</kbd> plano, <kbd>D</kbd> distância, <kbd>A</kbd> ângulo. Use <kbd>↑</kbd> <kbd>↓</kbd> para subir ou descer a grade.</p>
            </div>
          )}
          <ol className="geo-list">
            {objects.map((o) => {
              const r = resolved.get(o.id);
              const desc = describe(o, r, labelOf);
              const isFree = o.type === "point";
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
                    {isFree && desc.tex ? (
                      <div className="geo-tex compact"><MathTex tex={desc.tex} /></div>
                    ) : (
                      <>
                        <div className="geo-title">{o.label && <span className="geo-label">{o.label}</span>}{desc.title}</div>
                        {desc.tex && <div className="geo-tex"><MathTex tex={desc.tex} /></div>}
                      </>
                    )}
                    {desc.formula && selected === o.id && <div className="geo-tex sp-formula"><MathTex tex={desc.formula} /></div>}
                    {desc.facts.length > 0 && (
                      <div className="facts">
                        {desc.facts.map((m) => <span key={m.label} className="fact"><b>{m.label}</b> {m.value}</span>)}
                      </div>
                    )}
                    {isFree && sel?.id === o.id && sel.type === "point" && (
                      <div className="sp-coords" onClick={(e) => e.stopPropagation()}>
                        {(["x", "y", "z"] as const).map((k) => (
                          <label key={k}>
                            <span>{k}</span>
                            <input
                              type="number" step={opts.snap ? 1 : 0.1} value={sel[k]}
                              onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && e.target.value !== "") updateObj(o.id, { [k]: v } as Partial<SpaceObject>); }}
                            />
                          </label>
                        ))}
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
          <div className="sidebar-spacer" />
        </aside>

        <main className="stage sp-stage">
          <div
            ref={hostRef}
            className={`sp-canvas ${tool === "move" ? (hovered ? "grab" : "") : tool === "delete" ? (hovered ? "pointer" : "") : "cross"}`}
            onPointerDownCapture={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUpCapture={onPointerUp}
            onPointerLeave={() => { if (!drag.current) { setCursor(null); setMouseP(null); setHovered(null); } }}
          />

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
                    <SpaceToolIcon id={t.id} />
                  </button>
                ))}
              </div>
            ))}
          </div>

          <div className={`step-hint ${flash ? "warn" : ""}`}>
            <span className="step-tool"><SpaceToolIcon id={tool} size={16} /> {toolInfo.name}</span>
            <span className="step-text">{flash ?? stepText}</span>
            {picked.length > 0 && <button className="step-cancel" onClick={() => setPicked([])}>Cancelar</button>}
          </div>

          <div className="toolbar-v">
            <button title="Vista inicial (3D)" onClick={() => sceneRef.current?.home("persp")}><Home size={17} /></button>
            <button title="Ver de cima (plano xy)" onClick={() => sceneRef.current?.home("top")}><SquareDashedBottom size={17} /></button>
            <button title="Girar sozinho" className={opts.spin ? "on" : ""} onClick={() => setOpts((o) => ({ ...o, spin: !o.spin }))}><Rotate3d size={17} /></button>
            <div className="tb-sep" />
            <button title="Grade" className={opts.grid ? "on" : ""} onClick={() => setOpts((o) => ({ ...o, grid: !o.grid }))}><Grid3x3 size={17} /></button>
            <button title="Eixos x, y, z" className={opts.axes ? "on" : ""} onClick={() => setOpts((o) => ({ ...o, axes: !o.axes }))}><Axis3d size={17} /></button>
            <button title="Linhas de chamada (projeção dos pontos no chão)" className={opts.drops ? "on" : ""} onClick={() => setOpts((o) => ({ ...o, drops: !o.drops }))}><ArrowDown size={17} /></button>
            <button title="Grade magnética (coordenadas inteiras)" className={opts.snap ? "on" : ""} onClick={() => setOpts((o) => ({ ...o, snap: !o.snap }))}><Magnet size={17} /></button>
          </div>

          <div className={`sp-height ${workZ !== 0 ? "up" : ""} ${wantsPoint ? "hot" : ""}`}>
            <span className="sp-height-label">Altura da grade</span>
            <button title="Descer a grade (↓)" onClick={() => setWorkZ((z) => Math.max(-20, z - 1))}><ArrowDown size={14} /></button>
            <b>z = {workZ}</b>
            <button title="Subir a grade (↑)" onClick={() => setWorkZ((z) => Math.min(20, z + 1))}><ArrowUp size={14} /></button>
            {workZ !== 0 && <button className="sp-zero" onClick={() => setWorkZ(0)}>chão</button>}
          </div>

          <div className="statusbar sp-status">
            <span className="muted">Arrastar: girar · Roda: zoom · Botão direito: mover a vista</span>
          </div>
        </main>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Leitura de arquivos                                                 */
/* ------------------------------------------------------------------ */

const SPACE_TYPES: SpaceType[] = [...POINT_TYPES, ...LINEAR_TYPES, ...PLANE_TYPES, ...MEASURE_TYPES];

/** Confere os objetos vindos de um arquivo (tipos conhecidos e referências válidas). */
function parseSpaceObjects(raw: unknown[]): SpaceObject[] {
  const out: SpaceObject[] = [];
  const ids = new Set<string>();
  for (const r of raw) {
    if (!isObj(r) || typeof r.id !== "string" || ids.has(r.id) || !SPACE_TYPES.includes(r.type as SpaceType)) {
      throw new Error("O arquivo de geometria espacial tem um objeto que não foi reconhecido.");
    }
    const o = { ...r, label: str(r.label, ""), color: str(r.color, theme.palette[0]), visible: bool(r.visible, true) } as SpaceObject;
    if (o.type === "point" && ![o.x, o.y, o.z].every((v) => Number.isFinite(v))) throw new Error(`O ponto ${o.label} não tem coordenadas válidas.`);
    ids.add(o.id);
    out.push(o);
  }
  for (const o of out) {
    if (deps(o).some((d) => typeof d !== "string" || !ids.has(d))) throw new Error(`O objeto ${o.label || o.id} depende de algo que não está no arquivo.`);
  }
  return out;
}
