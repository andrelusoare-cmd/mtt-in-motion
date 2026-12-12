/**
 * Gravação de vídeos verticais (9:16) para Reels, Shorts e TikTok.
 * A pessoa monta a cena, escolhe título e legenda, aperta Gravar e mexe no app normalmente
 * (sliders, rotação do sólido, passos do roteiro). O vídeo sai em MP4, pronto para postar.
 */
import { Circle, Clapperboard, Film, Square, Trash2, X } from "lucide-react";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { DocumentRegistry, MODULE_NAMES, type DocumentHandler, type ModuleId } from "../documents";
import { saveAs, type FileFilter } from "../fileio";
import { composeFrame, LAYOUT_W, type FrameText, type Look } from "./compose";
import { createEncoder, type VideoEncoderHandle } from "./encoder";
import {
  currentLesson, currentSolver, onLesson, onSolver, onVideoRequest, sendLessonCommand, sendSolverCommand,
  type LessonCommand, type LessonSnapshot, type SolverSnapshot,
} from "./lessonBus";
import { plainText } from "./richText";
import { createModuleSource, type Fit } from "./sources";
import "./video.css";

const FPS = 30;

interface Settings {
  kicker: string;
  title: string;
  caption: string;
  /** Título e legenda saem do passo atual do modo aula. */
  lessonText: boolean;
  /** O vídeo conduz o roteiro sozinho, passo a passo. */
  auto: boolean;
  stepSeconds: number;
  fit: Fit;
  look: Look;
  width: 1080 | 720;
  legend: boolean;
  brand: boolean;
  /** Duração fixa em segundos (0 = até apertar Parar). */
  duration: number;
}

const DEFAULTS: Settings = {
  kicker: "", title: "", caption: "", lessonText: true, auto: false, stepSeconds: 6,
  fit: "cover", look: "escuro", width: 1080, legend: true, brand: true, duration: 0,
};

const STORE = "mtt.video.settings";
const loadSettings = (): Settings => {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORE) ?? "{}"), title: "", caption: "", kicker: "" }; }
  catch { return DEFAULTS; }
};

const MP4: FileFilter = { name: "Vídeo MP4", extensions: ["mp4"], mime: "video/mp4" };
const WEBM: FileFilter = { name: "Vídeo WebM", extensions: ["webm"], mime: "video/webm" };

const slug = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "video";

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ------------------------------------------------------------------ */
/* Textos de cada quadro                                               */
/* ------------------------------------------------------------------ */

const LETTERS = "ABCDE";

function lessonFrame(l: LessonSnapshot, s: Settings): FrameText {
  const progress = { index: l.done ? l.total : l.index, steps: l.steps };
  if (l.done || !l.step) {
    return { kicker: l.area, title: l.lessonTitle, caption: s.caption ? s.caption.split("\n") : [], progress, brand: s.brand };
  }
  const st = l.step, ex = st.exercise;
  let caption = st.text, badge: FrameText["badge"];
  if (ex) {
    if (ex.revealed) {
      caption = ex.solution;
      badge = { text: "Resolução", tone: "accent" };
    } else {
      caption = [...ex.prompt, ...(ex.options ?? []).map((o, i) => `**${LETTERS[i]})** ${o}`)];
      badge = { text: "Pause e tente resolver", tone: "amber" };
    }
  }
  return {
    kicker: `${l.area} · Passo ${l.index + 1} de ${l.total}`,
    title: st.title,
    caption,
    badge,
    progress,
    brand: s.brand,
  };
}

/** Questão do Resolver: enunciado ("pause e tente"), cada passo com a figura se desenhando e a resposta. */
function solverFrame(q: SolverSnapshot, s: Settings): FrameText {
  const n = q.steps.length;
  const kicker = q.source || "Resolver";
  // Barra de progresso: enunciado, cada passo e a resposta
  const progress = { index: q.index + 1, steps: [{ exercise: true }, ...q.steps.map(() => ({ exercise: false })), { exercise: false }] };
  if (q.index < 0) {
    return {
      kicker, title: q.title, caption: [q.statement, ...(q.choices ?? [])],
      badge: { text: "Pause e tente resolver", tone: "amber" }, progress, brand: s.brand,
    };
  }
  if (q.index >= n) {
    return { kicker, title: "Resposta", caption: [q.answer], badge: { text: "Resolução", tone: "accent" }, progress, brand: s.brand };
  }
  const st = q.steps[q.index];
  return {
    kicker: `${kicker} · Passo ${q.index + 1} de ${n}`,
    title: st.title,
    caption: st.formula ? [...st.text, `$${st.formula}$`] : st.text,
    progress,
    brand: s.brand,
  };
}

function frameText(s: Settings, lesson: LessonSnapshot | null, module: ModuleId, solver: SolverSnapshot | null = null): FrameText {
  if (lesson && s.lessonText) return lessonFrame(lesson, s);
  if (solver && module === "solver" && s.lessonText) return solverFrame(solver, s);
  return {
    kicker: s.kicker.trim() || MODULE_NAMES[module],
    title: s.title.trim() || "Título do vídeo",
    caption: s.caption.split("\n").filter((p) => p.trim()),
    brand: s.brand,
  };
}

/* ------------------------------------------------------------------ */
/* Roteiro automático                                                  */
/* ------------------------------------------------------------------ */

type Segment =
  | { duration: number; command: LessonCommand; target?: "lesson" }
  | { duration: number; command: { type: "goto"; index: number }; target: "solver" };

/** Tempo para ler o texto com calma (cerca de 3 palavras por segundo) mais uma folga. */
const readingTime = (paras: string[]) => plainText(paras.join(" ")).split(/\s+/).filter(Boolean).length / 3.2 + 1;

function planLesson(l: LessonSnapshot, s: Settings): Segment[] {
  const out: Segment[] = [];
  l.steps.forEach((step, i) => {
    const text = step.text;
    if (step.exercise) {
      // Alguns segundos a mais no enunciado: é o tempo de a pessoa pausar e pensar
      out.push({ duration: Math.max(s.stepSeconds, readingTime(text)) + 3, command: { type: "goto", index: i } });
      out.push({ duration: Math.max(s.stepSeconds, readingTime(step.solution ?? [])), command: { type: "reveal" } });
    } else {
      out.push({ duration: Math.max(s.stepSeconds, readingTime(text)), command: { type: "goto", index: i } });
    }
  });
  return out;
}

/** Resolver: enunciado com tempo para pensar, cada passo (animação + leitura) e a resposta. */
function planSolver(q: SolverSnapshot, s: Settings): Segment[] {
  const out: Segment[] = [];
  const statement = [q.statement, ...(q.choices ?? [])];
  out.push({ duration: Math.max(s.stepSeconds, readingTime(statement)) + 3, command: { type: "goto", index: -1 }, target: "solver" });
  q.steps.forEach((st, i) => {
    out.push({ duration: st.anim + Math.max(s.stepSeconds, readingTime(st.text)), command: { type: "goto", index: i }, target: "solver" });
  });
  out.push({ duration: Math.max(s.stepSeconds, readingTime([q.answer])) + 1.5, command: { type: "goto", index: q.steps.length }, target: "solver" });
  return out;
}

/* ------------------------------------------------------------------ */
/* Componente                                                          */
/* ------------------------------------------------------------------ */

type Toast = { text: string; error?: boolean } | null;

interface Recording {
  started: number;
  canvas: HTMLCanvasElement;
  encoder: VideoEncoderHandle;
  plan: Segment[] | null;
  segment: number;
  stopping: boolean;
  /** Título da questão do Resolver (nome do arquivo). */
  solverTitle?: string;
}

export function VideoRecorder({ active, open, onOpen, onClose, notify }: {
  active: ModuleId; open: boolean; onOpen: () => void; onClose: () => void; notify: (t: Toast) => void;
}) {
  const registry = useContext(DocumentRegistry);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [lesson, setLesson] = useState<LessonSnapshot | null>(currentLesson);
  const [solverQ, setSolverQ] = useState<SolverSnapshot | null>(currentSolver);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);
  const previewRef = useRef<HTMLCanvasElement>(null);

  // Valores mais recentes para o laço de desenho (que não re-renderiza)
  // A aula, quando aberta, manda nos textos; senão vale a questão aberta no Resolver
  const solver = !lesson && active === "solver" ? solverQ : null;
  const live = useRef({ settings, lesson, active, solver });
  live.current = { settings, lesson, active, solver };
  const rec = useRef<Recording | null>(null);
  // Quando o texto mudou pela última vez, por canvas (a prévia e a gravação têm relógios diferentes)
  const textKeys = useRef(new WeakMap<HTMLCanvasElement, { key: string; since: number }>());
  const source = useRef(createModuleSource());

  useEffect(() => onLesson(setLesson), []);
  useEffect(() => onSolver(setSolverQ), []);
  // Botão "Gerar vídeo" (Resolver, modo aula): abre já pronto para gravar tudo sozinho
  const openRef = useRef(onOpen);
  openRef.current = onOpen;
  useEffect(() => onVideoRequest((r) => {
    if (rec.current) return;
    setSettings((s) => ({ ...s, lessonText: true, auto: r.auto }));
    openRef.current();
  }), []);
  useEffect(() => {
    const { title, caption, kicker, ...rest } = settings;
    void title; void caption; void kicker;
    localStorage.setItem(STORE, JSON.stringify(rest));
  }, [settings]);

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setSettings((s) => ({ ...s, [k]: v }));
  const getDoc = useCallback((): DocumentHandler | null => registry.get(live.current.active)?.current ?? null, [registry]);

  /** Desenha um quadro no canvas (prévia ou gravação). */
  const draw = useCallback((canvas: HTMLCanvasElement, t: number) => {
    const { settings: s, lesson: l, active: m, solver: q } = live.current;
    const ctx = canvas.getContext("2d")!;
    const f = frameText(s, l, m, q);
    const key = `${f.title}|${f.caption.join("|")}|${f.badge?.text ?? ""}`;
    let tk = textKeys.current.get(canvas);
    if (!tk || tk.key !== key || tk.since > t) { tk = { key, since: t }; textKeys.current.set(canvas, tk); }
    const unit = canvas.width / LAYOUT_W;
    composeFrame(ctx, canvas.width, s.look, f, { t, since: t - tk.since }, (c, box) =>
      source.current(c, box, { fit: s.fit, style: s.look === "escuro" ? "tela" : "claro", legend: s.legend, unit }, getDoc()),
    );
  }, [getDoc]);

  // Prévia ao vivo enquanto a janela está aberta
  useEffect(() => {
    if (!open || recording) return;
    let raf = 0, lastDraw = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - lastDraw < 60) return;
      lastDraw = now;
      const c = previewRef.current;
      if (c) { try { draw(c, (now - t0) / 1000); } catch { /* a cena ainda está montando */ } }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [open, recording, draw]);

  useEffect(() => {
    if (!open || recording) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, recording, onClose]);

  const stop = useCallback(async (keep: boolean) => {
    const r = rec.current;
    if (!r || r.stopping) return;
    r.stopping = true;
    setRecording(false);
    if (!keep) {
      await r.encoder.cancel().catch(() => {});
      rec.current = null;
      notify({ text: "Gravação descartada." });
      return;
    }
    setSaving(true);
    try {
      const { blob, ext } = await r.encoder.finish();
      rec.current = null;
      const { settings: s, lesson: l } = live.current;
      const q = r.solverTitle;
      const base = slug(l && s.lessonText ? l.lessonTitle : q && s.lessonText ? q : s.title || "video") + "-vertical";
      const saved = await saveAs(base, blob, ext === "mp4" ? MP4 : WEBM);
      if (saved) {
        const note = ext === "webm" ? " (este sistema não grava MP4; converta antes de postar no Instagram)" : "";
        notify({ text: saved.target.kind === "download" ? `Vídeo ${saved.name} baixado${note}.` : `Vídeo salvo em ${saved.name}${note}` });
      }
    } catch (e) {
      notify({ text: `Não foi possível gravar o vídeo: ${e instanceof Error ? e.message : String(e)}`, error: true });
    } finally {
      rec.current = null;
      setSaving(false);
    }
  }, [notify]);

  const start = async () => {
    const s = live.current.settings;
    try {
      // A fonte precisa estar carregada antes do primeiro quadro
      await Promise.all(["450", "700", "750"].map((w) => document.fonts.load(`${w} 40px "Inter Variable"`))).catch(() => {});
      const canvas = document.createElement("canvas");
      canvas.width = s.width;
      canvas.height = Math.round((s.width * 16) / 9);
      draw(canvas, 0);
      const encoder = await createEncoder(canvas, FPS);
      let plan: Segment[] | null = null;
      const l = live.current.lesson, q = live.current.solver;
      if (s.auto && l && s.lessonText) plan = planLesson(l, s);
      else if (s.auto && q && s.lessonText) plan = planSolver(q, s);
      const solverPlan = !!plan && !!q && !l;
      // Já começa no enunciado, com a figura dada se desenhando no primeiro quadro
      if (solverPlan) sendSolverCommand({ type: "goto", index: -1 });
      rec.current = {
        started: performance.now(), canvas, encoder, plan, segment: solverPlan ? 0 : -1, stopping: false,
        solverTitle: q && !l ? q.title : undefined,
      };
      setElapsed(0);
      setRecording(true);
      onClose();
    } catch (e) {
      notify({ text: `Não foi possível começar a gravação: ${e instanceof Error ? e.message : String(e)}`, error: true });
    }
  };

  // Laço da gravação: um quadro a cada 1/30 s, com o tempo real (se o PC atrasar, o vídeo não acelera)
  useEffect(() => {
    if (!recording) return;
    let raf = 0, busy = false, next = 0, lastTick = 0;
    const loop = async (now: number) => {
      raf = requestAnimationFrame(loop);
      const r = rec.current;
      if (!r || r.stopping) return;
      const t = (now - r.started) / 1000;
      const s = live.current.settings;

      if (r.plan) {
        // Em qual trecho do roteiro estamos
        let acc = 0, idx = r.plan.length;
        for (let i = 0; i < r.plan.length; i++) { if (t < acc + r.plan[i].duration) { idx = i; break; } acc += r.plan[i].duration; }
        if (idx >= r.plan.length) { void stop(true); return; }
        if (idx !== r.segment) {
          r.segment = idx;
          const seg = r.plan[idx];
          if (seg.target === "solver") sendSolverCommand(seg.command);
          else sendLessonCommand(seg.command);
        }
      } else if (s.duration > 0 && t >= s.duration) {
        void stop(true);
        return;
      }

      if (now - lastTick > 250) { lastTick = now; setElapsed(t); }
      if (busy || t < next) return;
      busy = true;
      next = t + 1 / FPS - 0.004;
      try {
        draw(r.canvas, t);
        await r.encoder.frame(t);
      } catch (e) {
        console.error(e);
      } finally {
        busy = false;
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [recording, draw, stop]);

  // Atalho para parar: Ctrl+Shift+Espaço não conflita com o modo aula nem com os módulos
  useEffect(() => {
    if (!recording) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === "Space") { e.preventDefault(); void stop(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [recording, stop]);

  const r = rec.current;
  const total = r?.plan?.reduce((a, b) => a + b.duration, 0) ?? (settings.duration || 0);

  return (
    <>
      {open && !recording && (
        <SetupDialog
          settings={settings} set={set} lesson={lesson} solver={solver} active={active}
          previewRef={previewRef} onClose={onClose} onStart={start}
          sourceNote={sourceNote(getDoc())}
        />
      )}
      {(recording || saving) && (
        <div className={`rec-pill ${saving ? "saving" : ""}`} role="status">
          <span className="rec-dot" />
          {saving ? <span>Finalizando o vídeo…</span> : (
            <>
              <span className="rec-time">{fmtTime(elapsed)}{total ? ` / ${fmtTime(total)}` : ""}</span>
              {elapsed > 90 && !total && <span className="rec-warn">vídeos curtos engajam mais</span>}
              <button className="btn small primary" title="Parar e salvar (Ctrl+Shift+Espaço)" onClick={() => stop(true)}>
                <Square size={13} fill="currentColor" /> Parar e salvar
              </button>
              <button className="icon-btn" title="Descartar a gravação" onClick={() => stop(false)}><Trash2 size={15} /></button>
            </>
          )}
        </div>
      )}
    </>
  );
}

function sourceNote(doc: DocumentHandler | null): string | null {
  if (doc && !doc.unavailable && (doc.paint || doc.renderCanvas)) return null;
  return "Nesta tela o vídeo copia a imagem que aparece no app, sem redesenhar em alta resolução.";
}

/* ------------------------------------------------------------------ */
/* Janela de configuração                                              */
/* ------------------------------------------------------------------ */

const DURATIONS = [
  { value: 0, label: "Livre" },
  { value: 15, label: "15 s" },
  { value: 30, label: "30 s" },
  { value: 60, label: "60 s" },
];

function SetupDialog({ settings: s, set, lesson, solver, active, previewRef, onClose, onStart, sourceNote }: {
  settings: Settings;
  set: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
  lesson: LessonSnapshot | null;
  solver: SolverSnapshot | null;
  active: ModuleId;
  previewRef: React.RefObject<HTMLCanvasElement | null>;
  onClose: () => void;
  onStart: () => void;
  sourceNote: string | null;
}) {
  const useLesson = (!!lesson || !!solver) && s.lessonText;
  return (
    <div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal video-modal" role="dialog" aria-label="Gravar vídeo vertical">
        <div className="modal-head">
          <h2><Clapperboard size={17} /> Vídeo para Reels e Shorts</h2>
          <button className="icon-btn" title="Fechar" onClick={onClose}><X size={17} /></button>
        </div>
        <div className="video-body">
          <div className="video-preview">
            <canvas ref={previewRef} width={540} height={960} />
            <span className="video-safe" title="As redes cobrem esta faixa com botões e a descrição" />
          </div>
          <div className="video-opts">
            {lesson && (
              <>
                <div className="menu-label">Modo aula</div>
                <label className="export-check">
                  <input type="checkbox" checked={s.lessonText} onChange={(e) => set("lessonText", e.target.checked)} />
                  Título e legenda do passo atual de “{lesson.lessonTitle}”
                </label>
                {s.lessonText && (
                  <label className="export-check">
                    <input type="checkbox" checked={s.auto} onChange={(e) => set("auto", e.target.checked)} />
                    Gravar o roteiro inteiro sozinho
                  </label>
                )}
                {useLesson && s.auto && (
                  <div className="video-row">
                    <span>Tempo mínimo por passo</span>
                    <div className="seg export-seg">
                      {[4, 6, 8].map((n) => (
                        <button key={n} className={s.stepSeconds === n ? "on" : ""} onClick={() => set("stepSeconds", n)}>{n} s</button>
                      ))}
                    </div>
                  </div>
                )}
                {useLesson && s.auto && (
                  <p className="export-note">
                    Cada passo fica na tela o tempo de ler a legenda. Nos exercícios, o vídeo mostra o enunciado com
                    “Pause e tente resolver” e depois a resolução.
                  </p>
                )}
              </>
            )}

            {solver && !lesson && (
              <>
                <div className="menu-label">Resolução passo a passo</div>
                <label className="export-check">
                  <input type="checkbox" checked={s.lessonText} onChange={(e) => set("lessonText", e.target.checked)} />
                  Textos da questão “{solver.title}”
                </label>
                {s.lessonText && (
                  <label className="export-check">
                    <input type="checkbox" checked={s.auto} onChange={(e) => set("auto", e.target.checked)} />
                    Gravar a resolução inteira sozinho
                  </label>
                )}
                {useLesson && s.auto && (
                  <>
                    <div className="video-row">
                      <span>Tempo mínimo por passo</span>
                      <div className="seg export-seg">
                        {[4, 6, 8].map((n) => (
                          <button key={n} className={s.stepSeconds === n ? "on" : ""} onClick={() => set("stepSeconds", n)}>{n} s</button>
                        ))}
                      </div>
                    </div>
                    <p className="export-note">
                      O vídeo abre no enunciado com “Pause e tente resolver”, desenha a figura passo a passo com a
                      explicação de cada passo e termina na resposta. Ao terminar, ele se salva sozinho
                      (cerca de {fmtTime(planSolver(solver, s).reduce((a, b) => a + b.duration, 0))}).
                    </p>
                  </>
                )}
              </>
            )}

            {!useLesson && (
              <>
                <div className="menu-label">Textos</div>
                <input className="video-input" placeholder={`Linha de cima (ex.: ${MODULE_NAMES[active]})`} value={s.kicker} onChange={(e) => set("kicker", e.target.value)} />
                <input className="video-input big" placeholder="Título (ex.: O que o “a” faz na parábola?)" value={s.title} onChange={(e) => set("title", e.target.value)} />
                <textarea
                  className="video-input" rows={3} value={s.caption} onChange={(e) => set("caption", e.target.value)}
                  placeholder={"Legenda. Use $x^2$ para fórmulas e **negrito**.\nCada linha vira um parágrafo."}
                />
              </>
            )}

            <div className="menu-label">Enquadramento</div>
            <div className="seg export-seg">
              <button className={s.fit === "cover" ? "on" : ""} onClick={() => set("fit", "cover")}>Preencher</button>
              <button className={s.fit === "contain" ? "on" : ""} onClick={() => set("fit", "contain")}>Mostrar tudo</button>
            </div>

            <div className="menu-label">Cores</div>
            <div className="seg export-seg">
              <button className={s.look === "escuro" ? "on" : ""} onClick={() => set("look", "escuro")}>Escuro</button>
              <button className={s.look === "claro" ? "on" : ""} onClick={() => set("look", "claro")}>Claro</button>
            </div>

            {!(useLesson && s.auto) && (
              <>
                <div className="menu-label">Duração</div>
                <div className="seg export-seg">
                  {DURATIONS.map((d) => (
                    <button key={d.value} className={s.duration === d.value ? "on" : ""} onClick={() => set("duration", d.value)}>{d.label}</button>
                  ))}
                </div>
              </>
            )}

            <div className="menu-label">Qualidade</div>
            <div className="seg export-seg">
              <button className={s.width === 1080 ? "on" : ""} onClick={() => set("width", 1080)}>1080 × 1920</button>
              <button className={s.width === 720 ? "on" : ""} onClick={() => set("width", 720)}>720 × 1280</button>
            </div>

            <label className="export-check">
              <input type="checkbox" checked={s.legend} onChange={(e) => set("legend", e.target.checked)} />
              Mostrar as expressões (Funções)
            </label>
            <label className="export-check">
              <input type="checkbox" checked={s.brand} onChange={(e) => set("brand", e.target.checked)} />
              Marca MTT in Motion no topo
            </label>
            {sourceNote && <p className="export-note">{sourceNote}</p>}
          </div>
        </div>
        <div className="modal-foot">
          <span className="video-hint">
            <Film size={14} /> Depois de começar, mexa no app à vontade: sliders, rotação, passos. Tudo entra no vídeo.
          </span>
          <span className="sep" />
          <button className="btn ghost" onClick={onClose}>Cancelar</button>
          <button className="btn rec" onClick={onStart}><Circle size={13} fill="currentColor" /> Gravar</button>
        </div>
      </div>
    </div>
  );
}
