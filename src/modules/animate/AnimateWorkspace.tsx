/**
 * Aba Animações: vídeos didáticos no estilo "matemática animada" (fundo escuro, fórmulas que se
 * escrevem, curvas que se desenham, uma fórmula que vira outra). Nesta primeira versão a pessoa
 * escolhe uma animação pronta, assiste, navega pelo roteiro e exporta em MP4.
 */
import { Clapperboard, Pause, Play, RectangleHorizontal, RectangleVertical, RotateCcw, X } from "lucide-react";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Popover } from "../../components/Popover";
import { useDocument } from "../../shell/documents";
import { saveAs, type FileFilter } from "../../shell/fileio";
import { ModuleActive, TopbarActions } from "../../shell/TopbarActions";
import { useLessonMode } from "../lesson/LessonMode";
import { loadScene, timeline, type Anim, type Obj, type Scene } from "./engine";
import { EXAMPLES } from "./examples";
import { exportVideo, videoSize, type Quality } from "./export";
import { frameFor, renderScene, type Format } from "./render";
import { loadTexFonts } from "./tex";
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
  const [scene, setScene] = useState<Scene>(EXAMPLES[0].scene);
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
    setScene(ex.scene);
    setTime(0);
    setPlaying(true);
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
    renderScene(c.getContext("2d")!, scene, timeRef.current, frameFor(W, H, format));
  }, [scene, view, format]);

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
    setPlaying((p) => !p);
  };
  const seek = (t: number) => setTime(Math.min(total, Math.max(0, t)));

  // Espaço = tocar/pausar; setas = pular de batida
  useEffect(() => {
    if (!isActive) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]")) return;
      // No modo aula, espaço e setas são do roteiro da aula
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
      setScene(next);
      setExampleId(EXAMPLES.find((e) => e.scene.title === next.title)?.id ?? null);
      setTime(0);
      setPlaying(false);
    },
    imageSize: () => ({ width: view.w, height: view.h }),
    renderCanvas: (o) => {
      const W = Math.round(view.w * o.scale), H = Math.round(view.h * o.scale);
      const c = document.createElement("canvas");
      c.width = Math.max(1, W);
      c.height = Math.max(1, H);
      renderScene(c.getContext("2d")!, scene, timeRef.current, frameFor(c.width, c.height, format));
      return c;
    },
  });

  const size = videoSize(format, quality);

  return (
    <>
      <TopbarActions>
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
        <aside className="sidebar an-side">
          <div className="section-head"><h2>Animações prontas</h2></div>
          <div className="an-gallery">
            {EXAMPLES.map((ex) => (
              <button key={ex.id} className={`an-card ${exampleId === ex.id ? "on" : ""}`} onClick={() => pick(ex.id)}>
                <span className="an-kicker">{ex.area}</span>
                <span className="an-title">{ex.scene.title}</span>
                {ex.scene.subtitle && <span className="an-sub">{ex.scene.subtitle}</span>}
              </button>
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
        <main className="stage an-stage">
          <div ref={wrapRef} className="an-view">
            <canvas ref={canvasRef} style={{ width: view.w, height: view.h }} onClick={togglePlay} />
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
