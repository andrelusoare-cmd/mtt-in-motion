/**
 * Aba Animações: vídeos didáticos no estilo "matemática animada" (fundo escuro, fórmulas que se
 * escrevem, curvas que se desenham, uma fórmula que vira outra). Nesta primeira versão a pessoa
 * escolhe uma animação pronta, assiste, navega pelo roteiro e exporta em MP4.
 */
import {
  ArrowLeft, Clapperboard, Copy, Pause, Pencil, Play, Plus, RectangleHorizontal, RectangleVertical, Redo2, RotateCcw, Undo2, X,
} from "lucide-react";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Popover } from "../../components/Popover";
import { useDocument } from "../../shell/documents";
import { saveAs, type FileFilter } from "../../shell/fileio";
import { ModuleActive, TopbarActions } from "../../shell/TopbarActions";
import { useLessonMode } from "../lesson/LessonMode";
import { axesById, axesToUnits, interpolate, loadScene, timeline, toUnits, type Anim, type Obj, type Pt, type Scene } from "./engine";
import { EXAMPLES } from "./examples";
import { exportVideo, videoSize, type Quality } from "./export";
import { frameFor, px, renderScene, type Format, type Frame } from "./render";
import { EMPTY_SCENE, ObjectsPanel, ScenePanel, ScriptPanel, type EditorTab } from "./SceneEditor";
import { layoutTex, loadTexFonts } from "./tex";
import { texToText } from "../../shell/video/richText";
import "./animate.css";

const MP4: FileFilter = { name: "Vídeo MP4", extensions: ["mp4"], mime: "video/mp4" };
const WEBM: FileFilter = { name: "Vídeo WebM", extensions: ["webm"], mime: "video/webm" };

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const slug = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "animacao";

export function AnimateWorkspace() {
  const isActive = useContext(ModuleActive);
  const { presenting } = useLessonMode();
  const [exampleId, setExampleId] = useState<string | null>(EXAMPLES[0].id);
  const [scene, setSceneRaw] = useState<Scene>(EXAMPLES[0].scene);
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  /** Galeria (assistir as prontas) ou editor (montar a própria). */
  const [mode, setMode] = useState<"gallery" | "editor">("gallery");
  const [tab, setTab] = useState<EditorTab>("objetos");
  const [selected, setSelected] = useState<string | null>(null);
  const [autoBeat, setAutoBeat] = useState(true);
  /** No editor: "montagem" mostra tudo parado para posicionar; "filme" mostra o instante da linha do tempo. */
  const [look, setLook] = useState<"montagem" | "filme">("filme");
  const [hasDraft, setHasDraft] = useState(() => !!localStorage.getItem(DRAFT));

  /* ---------- Desfazer / refazer ---------- */
  const past = useRef<Scene[]>([]);
  const future = useRef<Scene[]>([]);
  const lastEdit = useRef(0);
  const lastShape = useRef("");
  const [, setHistoryTick] = useState(0);
  /** Mudança feita pela pessoa no editor (entra no desfazer; digitação seguida vira um passo só). */
  const editScene = useCallback((fn: (s: Scene) => Scene) => {
    const prev = sceneRef.current;
    const next = fn(prev);
    if (next === prev) return;
    const now = performance.now();
    // Digitar ou arrastar vira um passo só; acrescentar ou tirar coisas sempre é um passo novo
    const shape = structureKey(next);
    if (now - lastEdit.current > 700 || shape !== lastShape.current || structureKey(prev) !== shape) {
      past.current.push(prev);
      if (past.current.length > 150) past.current.shift();
    }
    lastEdit.current = now;
    lastShape.current = shape;
    future.current = [];
    sceneRef.current = next;
    setSceneRaw(next);
    saveDraft(next);
    setHistoryTick((n) => n + 1);
  }, []);
  // O rascunho do editor fica guardado no computador (só quando a pessoa muda algo)
  const saveDraft = (s: Scene) => {
    try { localStorage.setItem(DRAFT, JSON.stringify(s)); setHasDraft(true); } catch { /* sem espaço: segue sem rascunho */ }
  };
  const replaceScene = useCallback((s: Scene) => {
    past.current = [];
    future.current = [];
    sceneRef.current = s;
    setSceneRaw(s);
    setHistoryTick((n) => n + 1);
  }, []);
  const undo = () => {
    const p = past.current.pop();
    if (!p) return;
    future.current.push(sceneRef.current);
    lastEdit.current = 0;
    sceneRef.current = p;
    setSceneRaw(p);
    saveDraft(p);
    setHistoryTick((n) => n + 1);
  };
  const redo = () => {
    const f = future.current.pop();
    if (!f) return;
    past.current.push(sceneRef.current);
    lastEdit.current = 0;
    sceneRef.current = f;
    setSceneRaw(f);
    saveDraft(f);
    setHistoryTick((n) => n + 1);
  };

  const [format, setFormat] = useState<Format>("horizontal");
  const [playing, setPlaying] = useState(false);
  const [time, setTimeState] = useState(0);
  const timeRef = useRef(0);
  const setTime = useCallback((t: number) => { timeRef.current = t; setTimeState(t); }, []);
  const [fonts, setFonts] = useState(0);
  const { beats, total } = useMemo(() => timeline(scene), [scene]);

  useEffect(() => { loadTexFonts().then(() => setFonts((n) => n + 1)); }, []);

  const pick = (id: string) => {
    const ex = EXAMPLES.find((e) => e.id === id);
    if (!ex) return;
    setExampleId(id);
    replaceScene(ex.scene);
    setMode("gallery");
    setTime(0);
    setPlaying(true);
  };

  const openEditor = (s: Scene, t: EditorTab = "objetos") => {
    replaceScene(s);
    setExampleId(null);
    setMode("editor");
    setTab(t);
    setSelected(null);
    setLook(t === "objetos" ? "montagem" : "filme");
    setPlaying(false);
    setTime(0);
  };
  const editCopy = (id: string) => {
    const ex = EXAMPLES.find((e) => e.id === id);
    if (ex) openEditor({ ...structuredClone(ex.scene), title: `${ex.scene.title} (cópia)` }, "roteiro");
  };
  const openDraft = () => {
    try { openEditor(loadScene(JSON.parse(localStorage.getItem(DRAFT) ?? ""))); } catch { openEditor(EMPTY_SCENE); }
  };

  /* ---------- Prévia ---------- */
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(wrapRef.current!);
    return () => ro.disconnect();
  }, []);
  const aspect = format === "horizontal" ? 16 / 9 : 9 / 16;
  const view = useMemo(() => {
    const pad = 24;
    const w = Math.max(0, box.w - pad * 2), h = Math.max(0, box.h - pad * 2);
    const vw = Math.min(w, h * aspect);
    return { w: Math.floor(vw), h: Math.floor(vw / aspect) };
  }, [box, aspect]);

  const draw = useCallback(() => {
    const c = canvasRef.current;
    if (!c || view.w < 2) return;
    const dpr = window.devicePixelRatio || 1;
    const W = Math.round(view.w * dpr), H = Math.round(view.h * dpr);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const ctx = c.getContext("2d")!;
    const f = frameFor(W, H, format);
    const montage = mode === "editor" && look === "montagem";
    renderScene(ctx, scene, timeRef.current, f, { layout: montage });
    if (montage) drawHandles(ctx, scene, selected, f, dpr);
  }, [scene, view, format, mode, look, selected]);

  // Redesenha ao mudar cena, tamanho, formato, instante ou quando as fontes chegam
  useEffect(() => { draw(); }, [draw, time, fonts]);

  // Relógio da reprodução
  useEffect(() => {
    if (!isActive || !playing) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const t = timeRef.current + dt;
      if (t >= total) { setTime(total); setPlaying(false); return; }
      setTime(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isActive, playing, total, setTime]);

  const togglePlay = () => {
    if (!playing && timeRef.current >= total - 1e-3) setTime(0);
    setLook("filme");
    setPlaying((p) => !p);
  };
  const seek = (t: number) => { setLook("filme"); setTime(Math.min(total, Math.max(0, t))); };

  /* ---------- Arrastar objetos na prévia (montagem) ---------- */
  /** Objeto e alça sendo arrastados, e a distância entre o ponteiro e a alça (para não dar pulo). */
  const drag = useRef<{ id: string; h: number; off: [number, number] } | null>(null);
  const frameNow = (): { f: Frame; dpr: number } | null => {
    const c = canvasRef.current;
    if (!c) return null;
    return { f: frameFor(c.width, c.height, format), dpr: window.devicePixelRatio || 1 };
  };
  const toUnitsAt = (e: React.PointerEvent): [number, number] | null => {
    const fr = frameNow();
    if (!fr) return null;
    const r = canvasRef.current!.getBoundingClientRect();
    const X = (e.clientX - r.left) * fr.dpr, Y = (e.clientY - r.top) * fr.dpr;
    return [(X - fr.f.ox) / fr.f.k, (fr.f.oy - Y) / fr.f.k];
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if (mode !== "editor" || look !== "montagem") { togglePlay(); return; }
    const u = toUnitsAt(e), fr = frameNow();
    if (!u || !fr) return;
    const tol = (16 * fr.dpr) / fr.f.k;
    const hit = hitTest(scene, selected, u, tol);
    if (!hit) { setSelected(null); return; }
    setSelected(hit.id);
    if (tab !== "objetos") setTab("objetos");
    drag.current = { id: hit.id, h: hit.h, off: [hit.at[0] - u[0], hit.at[1] - u[1]] };
    (e.target as Element).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const u = toUnitsAt(e);
    if (!u) return;
    const to: [number, number] = [u[0] + d.off[0], u[1] + d.off[1]];
    editScene((s) => ({ ...s, objects: s.objects.map((o) => (o.id === d.id ? moveHandle(s, o, d.h, to) : o)) }));
  };
  const onPointerUp = () => { drag.current = null; };

  // Espaço = tocar/pausar; setas = pular de batida
  useEffect(() => {
    if (!isActive) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]")) return;
      // No modo aula, espaço e setas são do roteiro da aula
      if (mode === "editor" && (e.ctrlKey || e.metaKey) && !e.altKey) {
        const k = e.key.toLowerCase();
        if (k === "z" && !e.shiftKey) { e.preventDefault(); undoRef.current(); return; }
        if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); redoRef.current(); return; }
      }
      if (presenting || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === " ") { e.preventDefault(); togglePlayRef.current(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const t = timeRef.current;
        const starts = beats.map((b) => b.start);
        const next = e.key === "ArrowRight" ? starts.find((s) => s > t + 0.05) ?? total : [...starts].reverse().find((s) => s < t - 0.3) ?? 0;
        setPlaying(false);
        seek(next);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const togglePlayRef = useRef(togglePlay);
  togglePlayRef.current = togglePlay;
  const undoRef = useRef(undo);
  undoRef.current = undo;
  const redoRef = useRef(redo);
  redoRef.current = redo;

  const current = beats.findIndex((b) => time >= b.start && time < b.end);

  /* ---------- Exportar vídeo ---------- */
  const [exportOpen, setExportOpen] = useState(false);
  const [quality, setQuality] = useState<Quality>(1080);
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const startExport = async () => {
    setPlaying(false);
    setMessage(null);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setProgress(0);
    try {
      const { blob, ext } = await exportVideo(scene, format, quality, setProgress, ctrl.signal);
      setProgress(null);
      const saved = await saveAs(`${slug(scene.title)}-${format === "vertical" ? "vertical" : "horizontal"}`, blob, ext === "mp4" ? MP4 : WEBM);
      setMessage(saved ? `Vídeo salvo: ${saved.name}` : null);
    } catch (e) {
      setProgress(null);
      if ((e as Error)?.name !== "AbortError") setMessage("Não foi possível gerar o vídeo neste computador.");
    } finally {
      abortRef.current = null;
    }
  };

  /* ---------- Salvar / abrir ---------- */
  useDocument("animate", {
    suggestedName: () => slug(scene.title),
    serialize: () => ({ scene }),
    load: (data) => {
      const next = loadScene(data);
      const json = JSON.stringify(next);
      const ex = EXAMPLES.find((e) => JSON.stringify(loadScene(e.scene)) === json);
      if (ex) { replaceScene(next); setExampleId(ex.id); setMode("gallery"); setTime(0); setPlaying(false); }
      else openEditor(next, "roteiro");
    },
    imageSize: () => ({ width: view.w, height: view.h }),
    renderCanvas: (o) => {
      const W = Math.round(view.w * o.scale), H = Math.round(view.h * o.scale);
      const c = document.createElement("canvas");
      c.width = Math.max(1, W);
      c.height = Math.max(1, H);
      renderScene(c.getContext("2d")!, scene, timeRef.current, frameFor(c.width, c.height, format), { layout: mode === "editor" && look === "montagem" });
      return c;
    },
  });

  const size = videoSize(format, quality);

  return (
    <>
      <TopbarActions>
        {mode === "editor" && (
          <div className="an-format">
            <button className="btn ghost" title="Desfazer (Ctrl+Z)" disabled={!past.current.length} onClick={undo}><Undo2 size={15} /></button>
            <button className="btn ghost" title="Refazer (Ctrl+Y)" disabled={!future.current.length} onClick={redo}><Redo2 size={15} /></button>
          </div>
        )}
        <div className="an-format" role="group" aria-label="Formato do vídeo">
          <button className={`btn ${format === "horizontal" ? "on" : ""}`} title="Horizontal 16:9 (YouTube, aula no projetor)" onClick={() => setFormat("horizontal")}>
            <RectangleHorizontal size={15} /> 16:9
          </button>
          <button className={`btn ${format === "vertical" ? "on" : ""}`} title="Vertical 9:16 (Reels, Shorts, TikTok)" onClick={() => setFormat("vertical")}>
            <RectangleVertical size={15} /> 9:16
          </button>
        </div>
        <div className="anchor">
          <button className="btn primary" onClick={() => setExportOpen((o) => !o)}>
            <Clapperboard size={15} /> Gerar vídeo
          </button>
          <Popover open={exportOpen} onClose={() => { if (progress === null) setExportOpen(false); }} className="an-export">
            <div className="an-export-body">
              <b>Exportar em vídeo</b>
              <span className="muted">
                {format === "horizontal" ? "Horizontal 16:9" : "Vertical 9:16"} · {fmtTime(total + 0.6)} · {size.W} × {size.H}
              </span>
              <div className="an-seg">
                {([1080, 720] as Quality[]).map((q) => (
                  <button key={q} className={quality === q ? "on" : ""} disabled={progress !== null} onClick={() => setQuality(q)}>
                    {q === 1080 ? "Full HD" : "HD (mais leve)"}
                  </button>
                ))}
              </div>
              {progress === null ? (
                <button className="btn primary" onClick={startExport}><Clapperboard size={15} /> Gerar MP4</button>
              ) : (
                <div className="an-progress">
                  <div className="an-bar"><i style={{ width: `${Math.round(progress * 100)}%` }} /></div>
                  <span>{Math.round(progress * 100)}%</span>
                  <button className="btn ghost" title="Cancelar" onClick={() => abortRef.current?.abort()}><X size={14} /></button>
                </div>
              )}
              {message && <span className="an-msg">{message}</span>}
            </div>
          </Popover>
        </div>
      </TopbarActions>
      <div className="workspace animate">
        {mode === "gallery" ? (
          <aside className="sidebar an-side">
            <div className="an-create">
              <button className="btn primary" onClick={() => openEditor(EMPTY_SCENE)}><Plus size={15} /> Nova animação</button>
              {hasDraft && <button className="btn" onClick={openDraft}><Pencil size={14} /> Continuar a minha</button>}
            </div>
            <div className="section-head"><h2>Animações prontas</h2></div>
            <div className="an-gallery">
              {EXAMPLES.map((ex) => (
                <div key={ex.id} className={`an-card ${exampleId === ex.id ? "on" : ""}`} role="button" tabIndex={0}
                  onClick={() => pick(ex.id)}
                  onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(ex.id); } }}>
                  <span className="an-kicker">{ex.area}</span>
                  <span className="an-title">{ex.scene.title}</span>
                  {ex.scene.subtitle && <span className="an-sub">{ex.scene.subtitle}</span>}
                  <button className="an-card-edit" title="Abrir uma cópia no editor" onClick={(e) => { e.stopPropagation(); editCopy(ex.id); }}>
                    <Copy size={13} /> Editar cópia
                  </button>
                </div>
              ))}
            </div>
            <div className="section-head"><h2>Roteiro</h2><span className="muted an-count">{beats.length} passos</span></div>
            <ol className="an-beats">
              {scene.beats.map((b, i) => (
                <li key={i}>
                  <button className={`an-beat ${i === current ? "on" : ""} ${time >= beats[i].end ? "done" : ""}`}
                    onClick={() => { seek(beats[i].start); setPlaying(true); }}>
                    <span className="an-time">{fmtTime(beats[i].start)}</span>
                    <span className="an-what">{describeBeat(scene, b.play ?? [], b.wait)}</span>
                    {b.caption && <span className="an-cap">“{plain(b.caption)}”</span>}
                  </button>
                </li>
              ))}
            </ol>
            <div className="sidebar-spacer" />
          </aside>
        ) : (
          <aside className="sidebar an-side an-editor">
            <div className="an-editor-head">
              <button className="btn ghost" onClick={() => { setMode("gallery"); setLook("filme"); }} title="Voltar às animações prontas"><ArrowLeft size={15} /></button>
              <input className="an-title-input" value={scene.title} onChange={(e) => editScene((s) => ({ ...s, title: e.target.value }))} aria-label="Título da animação" />
            </div>
            <div className="an-tabs">
              {(["objetos", "roteiro", "cena"] as EditorTab[]).map((t) => (
                <button key={t} className={tab === t ? "on" : ""} onClick={() => { setTab(t); setPlaying(false); setLook(t === "objetos" ? "montagem" : "filme"); }}>
                  {t === "objetos" ? `Objetos (${scene.objects.length})` : t === "roteiro" ? `Roteiro (${scene.beats.length})` : "Cena"}
                </button>
              ))}
            </div>
            <div className="an-tab-body">
              {tab === "objetos" && (
                <ObjectsPanel scene={scene} setScene={(fn) => { setLook("montagem"); setPlaying(false); editScene(fn); }}
                  selected={selected} setSelected={(id) => { setSelected(id); setLook("montagem"); setPlaying(false); }}
                  autoBeat={autoBeat} setAutoBeat={setAutoBeat} />
              )}
              {tab === "roteiro" && (
                <ScriptPanel scene={scene} setScene={editScene} current={current}
                  onPick={(i) => { setPlaying(false); seek(beats[i]?.start ?? 0); setPlaying(true); }} />
              )}
              {tab === "cena" && <ScenePanel scene={scene} setScene={editScene} />}
            </div>
          </aside>
        )}
        <main className="stage an-stage">
          <div ref={wrapRef} className="an-view">
            <canvas ref={canvasRef} style={{ width: view.w, height: view.h, cursor: mode === "editor" && look === "montagem" ? "crosshair" : "pointer" }}
              onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} />
            {mode === "editor" && look === "montagem" && (
              <span className="an-badge">Montagem: tudo visível · arraste para posicionar · ▶ para assistir</span>
            )}
          </div>
          <div className="an-controls">
            <button className="btn" onClick={togglePlay} title={playing ? "Pausar (espaço)" : "Tocar (espaço)"}>
              {playing ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <button className="btn ghost" onClick={() => { setTime(0); setPlaying(true); }} title="Do começo"><RotateCcw size={15} /></button>
            <input type="range" min={0} max={total} step={1 / 30} value={time}
              onChange={(e) => { setPlaying(false); seek(Number(e.target.value)); }} aria-label="Linha do tempo" />
            <span className="an-clock">{fmtTime(time)} / {fmtTime(total)}</span>
          </div>
        </main>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Descrição do roteiro                                                */
/* ------------------------------------------------------------------ */

/** Texto legível de uma legenda/fórmula (para a lista do roteiro). */
const plain = (s: string) => s.replace(/\$([^$]*)\$/g, (_m, t: string) => texPlain(t));
const texPlain = (t: string) => texToText(t.replace(/\\(?:color|textcolor)\{[^}]*\}/g, "").replace(/\{\{([^}|]+)(\|\d+)?\}\}/g, "$1"));

function objName(o: Obj | undefined): string {
  if (!o) return "?";
  switch (o.kind) {
    case "axes": return "os eixos";
    case "graph": return `o gráfico de ${texPlain(o.expr.replace(/\*/g, ""))}`;
    case "tex": return `“${(o.text ? plain(o.tex) : texPlain(o.tex)).slice(0, 32)}”`;
    case "dot": return "o ponto";
    case "line": return o.arrow ? "a seta" : "o segmento";
    case "circle": return "o círculo";
    case "polygon": return "o polígono";
    case "area": return "a área";
    case "riemann": return "os retângulos";
  }
}

const VERB: Record<Anim["do"], string> = {
  create: "Desenhar", write: "Escrever", fadeIn: "Aparecer", fadeOut: "Sumir", move: "Mover", transform: "Transformar",
  indicate: "Destacar", param: "Variar", color: "Colorir",
};

function describeBeat(scene: Scene, play: Anim[], wait?: number): string {
  if (!play.length) return `Pausa de ${wait ?? 1} s`;
  const parts = play.map((a) => {
    if (a.do === "param") return `Variar ${a.param} até ${Number((a.value ?? 0).toFixed(2)).toString().replace(".", ",")}`;
    const o = scene.objects.find((x) => x.id === a.target);
    if (a.do === "transform" && a.into) return `Transformar ${objName(o)} em ${objName(scene.objects.find((x) => x.id === a.into))}`;
    return `${VERB[a.do]} ${objName(o)}`;
  });
  return parts.join(" · ");
}

/* ------------------------------------------------------------------ */
/* Alças de arrastar (montagem)                                        */
/* ------------------------------------------------------------------ */

const DRAFT = "mtt.animate.draft";

/** Forma da cena (quantos objetos, passos e efeitos), para separar os passos do desfazer. */
const structureKey = (s: Scene) =>
  `${s.objects.map((o) => o.id + o.kind).join(",")}|${s.beats.map((b) => (b.play ?? []).map((a) => a.do).join("+")).join(",")}|${Object.keys(s.params ?? {}).join(",")}`;

/** Pontos arrastáveis do objeto (só coordenadas numéricas; expressões ficam fixas). */
function handles(o: Obj): { p: Pt; i: number }[] {
  const pts: Pt[] = o.kind === "tex" ? [o.at ?? [0, 0]] : o.kind === "dot" ? [o.at] : o.kind === "circle" ? [o.center]
    : o.kind === "line" ? [o.from, o.to] : o.kind === "polygon" ? o.points : [];
  return pts.map((p, i) => ({ p, i })).filter(({ p }) => typeof p[0] === "number" && typeof p[1] === "number");
}

function hitTest(scene: Scene, selected: string | null, u: [number, number], tol: number): { id: string; h: number; at: [number, number] } | null {
  const params = scene.params ?? {};
  const near = (o: Obj) => {
    for (const { p, i } of handles(o)) {
      const q = toUnits(scene, o.on, p, params);
      if (Math.hypot(q[0] - u[0], q[1] - u[1]) <= tol) return i;
    }
    // Fórmula: vale clicar em qualquer parte dela
    if (o.kind === "tex" && handles(o).length) {
      const q = toUnits(scene, o.on, o.at ?? [0, 0], params);
      const L = layoutTex(interpolate(o.tex, params), { text: o.text });
      const size = o.size ?? 0.8, w = L.w * size;
      const x0 = o.align === "left" ? q[0] : o.align === "right" ? q[0] - w : q[0] - w / 2;
      if (u[0] >= x0 - tol && u[0] <= x0 + w + tol && Math.abs(u[1] - q[1]) <= ((L.h + L.d) * size) / 2 + tol) return 0;
    }
    return -1;
  };
  const found = (o: Obj, h: number) => {
    const hp = handles(o).find((x) => x.i === h)!.p;
    return { id: o.id, h, at: toUnits(scene, o.on, hp, params) };
  };
  const sel = scene.objects.find((o) => o.id === selected);
  if (sel) { const h = near(sel); if (h >= 0) return found(sel, h); }
  // De cima para baixo: o último desenhado é o que está por cima
  for (const o of [...scene.objects].reverse()) {
    const h = near(o);
    if (h >= 0) return found(o, h);
  }
  return null;
}

const snap = (v: number, step: number) => Math.round(v / step) * step;

/** Leva a alça `h` do objeto até o ponto `u` (unidades da tela), arredondando para a grade. */
function moveHandle(scene: Scene, o: Obj, h: number, u: [number, number]): Obj {
  const ax = axesById(scene, o.on);
  let p: [number, number];
  if (ax) {
    const [cx, cy] = ax.center ?? [0, 0];
    const [w0, h0] = ax.size ?? [10, 6];
    const w = w0 || 1, hh = h0 || 1;
    const x = ax.x[0] + ((u[0] - (cx - w / 2)) / w) * (ax.x[1] - ax.x[0]);
    const y = ax.y[0] + ((u[1] - (cy - hh / 2)) / hh) * (ax.y[1] - ax.y[0]);
    const sx = (ax.x[2] || 1) / 4, sy = (ax.y[2] || 1) / 4;
    p = [Number(snap(x, sx).toFixed(4)), Number(snap(y, sy).toFixed(4))];
  } else p = [Number(snap(u[0], 0.1).toFixed(2)), Number(snap(u[1], 0.1).toFixed(2))];
  switch (o.kind) {
    case "tex": return { ...o, at: p };
    case "dot": return { ...o, at: p };
    case "circle": return { ...o, center: p };
    case "line": return h === 0 ? { ...o, from: p } : { ...o, to: p };
    case "polygon": return { ...o, points: o.points.map((q, i) => (i === h ? p : q)) };
    default: return o;
  }
}

function drawHandles(ctx: CanvasRenderingContext2D, scene: Scene, selected: string | null, f: Frame, dpr: number) {
  const o = scene.objects.find((x) => x.id === selected);
  if (!o) return;
  const params = scene.params ?? {};
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "#6ee7c8";
  ctx.fillStyle = "#0c0d10";
  ctx.lineWidth = 2 * dpr;
  if (o.kind === "tex") {
    const q = px(f, toUnits(scene, o.on, o.at ?? [0, 0], params));
    const L = layoutTex(interpolate(o.tex, params), { text: o.text });
    const size = (o.size ?? 0.8) * f.k, w = L.w * size, hgt = (L.h + L.d) * size;
    const x0 = o.align === "left" ? q[0] : o.align === "right" ? q[0] - w : q[0] - w / 2;
    ctx.setLineDash([6 * dpr, 5 * dpr]);
    ctx.strokeRect(x0 - 8 * dpr, q[1] - hgt / 2 - 6 * dpr, w + 16 * dpr, hgt + 12 * dpr);
    ctx.setLineDash([]);
  }
  for (const { p } of handles(o)) {
    const q = px(f, toUnits(scene, o.on, p, params));
    ctx.beginPath();
    ctx.arc(q[0], q[1], 6 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Objetos sem alça (gráfico, eixos, área): contorno de onde estão
  if (o.kind === "axes" || ((o.kind === "graph" || o.kind === "area" || o.kind === "riemann") && axesById(scene, o.on))) {
    const ax = o.kind === "axes" ? o : axesById(scene, o.on)!;
    const a = px(f, axesToUnits(ax, ax.x[0], ax.y[1])), b = px(f, axesToUnits(ax, ax.x[1], ax.y[0]));
    ctx.setLineDash([6 * dpr, 5 * dpr]);
    ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  }
  ctx.restore();
}
