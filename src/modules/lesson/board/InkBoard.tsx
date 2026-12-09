/**
 * Camada da lousa sobre o palco das abas, com a barra de ferramentas.
 * "Mouse" deixa mexer no gráfico com a lousa visível; as outras ferramentas escrevem.
 */
import {
  Eraser, GripVertical, Grid3x3, Highlighter, MousePointer2, MoveUpRight, Pen, Redo2, Slash, Sparkles, Square, SquareDashed, Trash2, Type, Undo2, X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { Rich } from "../LessonMode";
import {
  animSpeed, board, distToStroke, drawBg, drawStroke, INK_COLOR_NAMES, INK_COLORS, itemLength, norm, PEN_SIZES, sx, sy, TEXT_SIZES, useBoard,
  type BoardBg, type InkStroke, type InkText, type Tool,
} from "./ink";
import "./board.css";

const TOOLS: { id: Tool; icon: LucideIcon; label: string }[] = [
  { id: "mouse", icon: MousePointer2, label: "Mexer no gráfico (a lousa continua visível)" },
  { id: "pen", icon: Pen, label: "Caneta" },
  { id: "marker", icon: Highlighter, label: "Marca-texto" },
  { id: "arrow", icon: MoveUpRight, label: "Seta (Shift: ângulos de 15°)" },
  { id: "line", icon: Slash, label: "Reta (Shift: ângulos de 15°)" },
  { id: "text", icon: Type, label: "Texto com fórmulas: escreva $x^2$ entre cifrões" },
  { id: "laser", icon: Sparkles, label: "Ponteiro laser (o traço some sozinho)" },
  { id: "eraser", icon: Eraser, label: "Borracha: passe sobre o traço ou o texto" },
];

const BGS: { id: BoardBg; icon: LucideIcon; label: string }[] = [
  { id: "none", icon: SquareDashed, label: "Escrever sobre a aba" },
  { id: "plain", icon: Square, label: "Quadro liso" },
  { id: "grid", icon: Grid3x3, label: "Quadro quadriculado" },
];

interface Editing { index: number | null; x: number; y: number; text: string; color: string; size: number }

export function InkBoard() {
  const st = useBoard();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draft = useRef<InkStroke | null>(null);
  const laser = useRef<{ x: number; y: number; t: number }[][]>([]);
  const erasing = useRef(false);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [textsShown, setTextsShown] = useState(Infinity);
  const [confirmClear, setConfirmClear] = useState(false);
  const [barPos, setBarPos] = useState<{ x: number; y: number } | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const dirty = useRef(true);

  // A lousa cobre a área do gráfico da aba aberta (sem os painéis laterais)
  const layerRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState({ left: 0, top: 0, w: 0, h: 0 });
  const size = { w: rect.w, h: rect.h };
  useLayoutEffect(() => {
    if (!st.open) return;
    let raf = 0;
    const measure = () => {
      raf = requestAnimationFrame(measure);
      const ws = layerRef.current?.parentElement;
      if (!ws) return;
      const stages = ws.querySelectorAll<HTMLElement>(":scope > .module:not([hidden]) main.stage");
      const target = Array.from(stages).find((el) => el.offsetWidth > 0) ?? ws;
      const a = ws.getBoundingClientRect(), b = target.getBoundingClientRect();
      const r = { left: Math.round(b.left - a.left), top: Math.round(b.top - a.top), w: Math.round(b.width), h: Math.round(b.height) };
      setRect((o) => (o.left === r.left && o.top === r.top && o.w === r.w && o.h === r.h ? o : r));
    };
    measure();
    return () => cancelAnimationFrame(raf);
  }, [st.open]);

  useEffect(() => { dirty.current = true; }, [st.items, st.bg, st.anim, size, editing]);
  useEffect(() => { if (!st.anim) setTextsShown(Infinity); }, [st.anim]);
  useEffect(() => { setConfirmClear(false); }, [st.items]);

  // Desenho: só redesenha quando algo mudou, quando anima ou com o laser
  useEffect(() => {
    if (!st.open) return;
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const c = canvasRef.current;
      const s = stRef.current;
      if (!c || !s) return;
      const now = performance.now();
      const lasering = laser.current.length > 0;
      if (!dirty.current && !s.anim && !lasering) return;
      dirty.current = false;
      const { w, h } = sizeRef.current;
      const dpr = window.devicePixelRatio || 1;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      const ctx = c.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawBg(ctx, s.bg, w, h);

      // Animação: os itens novos se desenham em sequência
      let budget = Infinity;
      if (s.anim) {
        budget = ((now - s.anim.start) / 1000) * animSpeed(s.items, s.anim.from);
      }
      let texts = 0;
      let finished = true;
      s.items.forEach((it, i) => {
        const animated = s.anim && i >= s.anim.from;
        if (animated && budget <= 0) { finished = false; return; }
        if (it.kind === "text") {
          if (animated) budget -= itemLength(it);
          texts++;
          return;
        }
        if (editingRef.current?.index === i) return;
        if (animated) {
          const L = itemLength(it);
          drawStroke(ctx, it, w, h, budget < L ? budget : Infinity);
          if (budget < L) finished = false;
          budget -= L;
        } else drawStroke(ctx, it, w, h);
      });
      if (s.anim) {
        setTextsShown(texts);
        if (finished) board.finishAnim();
      }
      if (draft.current) drawStroke(ctx, draft.current, w, h);

      // Laser: rastro que some em ~1 s
      laser.current = laser.current.filter((tr) => tr.length && now - tr[tr.length - 1].t < 1100);
      for (const tr of laser.current) {
        for (let i = 1; i < tr.length; i++) {
          const age = (now - tr[i].t) / 1100;
          if (age >= 1) continue;
          ctx.strokeStyle = `rgba(255, 82, 110, ${0.9 * (1 - age)})`;
          ctx.lineWidth = 6 * (1 - age * 0.6);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tr[i - 1].x, tr[i - 1].y);
          ctx.lineTo(tr[i].x, tr[i].y);
          ctx.stroke();
        }
        const last = tr[tr.length - 1];
        if (now - last.t < 1100) {
          ctx.fillStyle = "rgba(255, 82, 110, 0.95)";
          ctx.shadowColor = "rgba(255, 82, 110, 0.8)";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(last.x, last.y, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
      if (laser.current.length) dirty.current = true;
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [st.open]);

  // Refs para o laço de desenho
  const stRef = useRef(st); stRef.current = st;
  const sizeRef = useRef(size); sizeRef.current = size;
  const editingRef = useRef(editing); editingRef.current = editing;

  // Teclado: Ctrl+Z / Ctrl+Y desfazem na lousa; Esc volta ao mouse
  useEffect(() => {
    if (!st.open) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el?.tagName === "INPUT" || el?.tagName === "TEXTAREA" || el?.isContentEditable) return;
      const s = stRef.current;
      if (s.tool === "mouse") return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === "z" || k === "y")) {
        e.preventDefault(); e.stopImmediatePropagation();
        if (k === "y" || e.shiftKey) board.redo(); else board.undo();
      } else if (e.key === "Escape") {
        e.preventDefault(); e.stopImmediatePropagation();
        board.tool("mouse");
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [st.open]);

  if (!st.open) return null;

  const { w, h } = size;
  const local = (e: RPointerEvent | PointerEvent) => {
    const r = wrapRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const eraseAt = (x: number, y: number, target: EventTarget | null) => {
    const t = (target as HTMLElement | null)?.closest?.("[data-ink]") as HTMLElement | null;
    if (t) { board.replace(Number(t.dataset.ink), null); return; }
    const items = stRef.current.items;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.kind === "text") continue;
      const tol = Math.max(10, (it.kind === "marker" ? it.width * 4.5 : it.width) / 2 + 6);
      if (distToStroke(it, x, y, w, h) <= tol) { board.replace(i, null); return; }
    }
  };

  const snap = (x0: number, y0: number, x: number, y: number) => {
    const a = Math.round(Math.atan2(y - y0, x - x0) / (Math.PI / 12)) * (Math.PI / 12);
    const d = Math.hypot(x - x0, y - y0);
    return { x: x0 + d * Math.cos(a), y: y0 + d * Math.sin(a) };
  };

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (st.anim) board.finishAnim();
    const { x, y } = local(e);
    const tool = st.tool;
    if (tool === "text") {
      const t = (e.target as HTMLElement).closest("[data-ink]") as HTMLElement | null;
      e.preventDefault();
      if (editing) { commitText(); return; }
      if (t) {
        const i = Number(t.dataset.ink);
        const it = st.items[i] as InkText;
        setEditing({ index: i, x: it.x, y: it.y, text: it.text, color: it.color, size: it.size });
      } else {
        const [nx, ny] = norm(x, y - TEXT_SIZES[st.size] * 0.6, w, h);
        setEditing({ index: null, x: nx, y: ny, text: "", color: st.color, size: TEXT_SIZES[st.size] });
      }
      return;
    }
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    if (tool === "eraser") { erasing.current = true; eraseAt(x, y, e.target); return; }
    if (tool === "laser") { laser.current.push([{ x, y, t: performance.now() }]); dirty.current = true; return; }
    if (tool === "pen" || tool === "marker" || tool === "line" || tool === "arrow") {
      const p = norm(x, y, w, h);
      draft.current = { kind: tool, color: st.color, width: PEN_SIZES[st.size], pts: tool === "pen" || tool === "marker" ? p : [...p, ...p] };
      dirty.current = true;
    }
  };

  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const tool = st.tool;
    if (tool === "eraser" && erasing.current) {
      const { x, y } = local(e);
      eraseAt(x, y, document.elementFromPoint(e.clientX, e.clientY));
      return;
    }
    if (tool === "laser" && laser.current.length && e.buttons) {
      const tr = laser.current[laser.current.length - 1];
      const { x, y } = local(e);
      tr.push({ x, y, t: performance.now() });
      dirty.current = true;
      return;
    }
    const d = draft.current;
    if (!d) return;
    const evs = "getCoalescedEvents" in e.nativeEvent ? e.nativeEvent.getCoalescedEvents() : [];
    const list = evs.length ? evs : [e.nativeEvent];
    if (d.kind === "pen" || d.kind === "marker") {
      for (const ev of list) {
        const { x, y } = local(ev);
        const lx = sx(d.pts[d.pts.length - 2], w), ly = sy(d.pts[d.pts.length - 1], h);
        if (Math.hypot(x - lx, y - ly) < 1.5) continue;
        d.pts.push(...norm(x, y, w, h));
      }
    } else {
      let { x, y } = local(e);
      if (e.shiftKey) ({ x, y } = snap(sx(d.pts[0], w), sy(d.pts[1], h), x, y));
      const [nx, ny] = norm(x, y, w, h);
      d.pts[2] = nx; d.pts[3] = ny;
    }
    dirty.current = true;
  };

  const onUp = () => {
    erasing.current = false;
    const d = draft.current;
    draft.current = null;
    if (!d) return;
    if ((d.kind === "line" || d.kind === "arrow") && Math.hypot(d.pts[2] - d.pts[0], d.pts[3] - d.pts[1]) < 4) { dirty.current = true; return; }
    board.add(d);
  };

  const commitText = () => {
    const ed = editingRef.current;
    if (!ed) return;
    setEditing(null);
    const text = ed.text.replace(/\s+$/, "");
    const item: InkText = { kind: "text", text, x: ed.x, y: ed.y, color: ed.color, size: ed.size };
    if (ed.index === null) { if (text) board.add(item); }
    else board.replace(ed.index, text ? item : null);
  };

  const cursor = st.tool === "mouse" ? "" : st.tool === "text" ? "tool-text" : st.tool === "eraser" ? "tool-eraser" : st.tool === "laser" ? "tool-laser" : "tool-pen";
  let textCount = 0;

  return (
    <div ref={layerRef} className={`ink-layer ${st.tool === "mouse" ? "pass" : ""}`} style={{ left: rect.left, top: rect.top, width: rect.w, height: rect.h }}>
      <div
        ref={wrapRef}
        className={`ink-surface ${cursor}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <canvas ref={canvasRef} style={{ width: w, height: h }} />
        {st.items.map((it, i) => {
          if (it.kind !== "text") return null;
          textCount++;
          if (editing?.index === i) return null;
          const hidden = st.anim && i >= st.anim.from && textCount > textsShown;
          return (
            <div
              key={i}
              data-ink={i}
              className={`ink-text ${hidden ? "hidden" : ""} ${st.anim && i >= st.anim.from && !hidden ? "appear" : ""}`}
              style={{ left: sx(it.x, w), top: sy(it.y, h), color: it.color, fontSize: it.size }}
            >
              {it.text.split("\n").map((l, k) => <div key={k}>{l ? <Rich text={l} /> : " "}</div>)}
            </div>
          );
        })}
        {editing && (
          <TextEditor
            ed={editing}
            left={sx(editing.x, w)}
            top={sy(editing.y, h)}
            onChange={(text) => setEditing({ ...editing, text })}
            onCommit={commitText}
            onCancel={() => setEditing(null)}
          />
        )}
      </div>

      <div className={`ink-bar ${barPos ? "moved" : ""}`} style={barPos ? { left: barPos.x, top: barPos.y } : undefined} ref={barRef} onPointerDown={(e) => e.stopPropagation()}>
        <span
          className="ink-grip"
          aria-hidden
          title="Arraste para mover a barra (duplo clique: volta ao lugar)"
          onDoubleClick={() => setBarPos(null)}
          onPointerDown={(e) => {
            const bar = barRef.current!, wrap = wrapRef.current!;
            const r = bar.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
            const dx = e.clientX - r.left, dy = e.clientY - r.top;
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            const move = (ev: PointerEvent) => setBarPos({
              x: Math.max(0, Math.min(wr.width - r.width, ev.clientX - wr.left - dx)),
              y: Math.max(0, Math.min(wr.height - r.height, ev.clientY - wr.top - dy)),
            });
            const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", up);
          }}
        ><GripVertical size={15} /></span>
        {st.owner?.label && <span className="ink-owner" title="O que você escreve aqui fica guardado no passo e aparece na apresentação">{st.owner.label}</span>}
        <div className="ink-group">
          {TOOLS.map(({ id, icon: Icon, label }) => (
            <button key={id} className={st.tool === id ? "on" : ""} title={label} aria-label={label} onClick={() => board.tool(id)}><Icon size={17} /></button>
          ))}
        </div>
        <span className="ink-sep" />
        <div className="ink-group">
          {INK_COLORS.map((c, i) => (
            <button key={c} className={`ink-swatch ${st.color === c ? "on" : ""}`} title={INK_COLOR_NAMES[i]} aria-label={INK_COLOR_NAMES[i]} onClick={() => board.color(c)}>
              <span style={{ background: c }} />
            </button>
          ))}
        </div>
        <span className="ink-sep" />
        <div className="ink-group">
          {([0, 1, 2] as const).map((s) => (
            <button key={s} className={`ink-size ${st.size === s ? "on" : ""}`} title={["Fino", "Médio", "Grosso"][s]} onClick={() => board.size(s)}>
              <span style={{ width: 4 + s * 4, height: 4 + s * 4 }} />
            </button>
          ))}
        </div>
        <span className="ink-sep" />
        <div className="ink-group">
          {BGS.map(({ id, icon: Icon, label }) => (
            <button key={id} className={st.bg === id ? "on" : ""} title={label} aria-label={label} onClick={() => board.bg(id)}><Icon size={16} /></button>
          ))}
        </div>
        <span className="ink-sep" />
        <div className="ink-group">
          <button title="Desfazer (Ctrl+Z)" disabled={!st.past.length} onClick={() => board.undo()}><Undo2 size={17} /></button>
          <button title="Refazer (Ctrl+Y)" disabled={!st.future.length} onClick={() => board.redo()}><Redo2 size={17} /></button>
          <button
            className={confirmClear ? "danger" : ""}
            title={confirmClear ? "Clique de novo para apagar tudo" : "Apagar a lousa"}
            disabled={!st.items.length && st.bg === "none"}
            onClick={() => { if (confirmClear) { board.clear(); setConfirmClear(false); } else setConfirmClear(true); }}
          >
            <Trash2 size={16} />{confirmClear && <span className="ink-confirm">apagar tudo?</span>}
          </button>
          <button title="Fechar a lousa (os traços ficam guardados)" onClick={() => board.open(false)}><X size={17} /></button>
        </div>
      </div>
    </div>
  );
}

function TextEditor({ ed, left, top, onChange, onCommit, onCancel }: {
  ed: Editing; left: number; top: number; onChange: (t: string) => void; onCommit: () => void; onCancel: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
    el.style.width = "auto";
    el.style.width = `${Math.max(160, Math.min(900, el.scrollWidth + 12))}px`;
  }, [ed.text]);
  return (
    <div className="ink-editor" style={{ left, top }} onPointerDown={(e) => e.stopPropagation()}>
      <textarea
        ref={ref}
        value={ed.text}
        rows={1}
        spellCheck
        placeholder="Escreva... use $x^2$ para fórmulas"
        style={{ color: ed.color, fontSize: ed.size }}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onCommit}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Escape") { e.preventDefault(); onCancel(); }
          else if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onCommit(); }
        }}
      />
      <div className="ink-editor-hint">Enter confirma · Shift+Enter nova linha · fórmulas entre $ $</div>
    </div>
  );
}
