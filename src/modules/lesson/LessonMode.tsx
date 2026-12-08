import {
  ArrowLeft, ArrowRight, Box, ChartColumn, Check, ChevronLeft, ChevronRight, Dices, Eye, GraduationCap, Lightbulb, LineChart,
  ListChecks, Maximize2, Minimize2, PanelLeftClose, PanelLeftOpen, Presentation, RefreshCw, RotateCcw, Shapes, Shuffle,
  Sparkles, X, type LucideIcon,
} from "lucide-react";
import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MathTex } from "../../components/MathTex";
import { check, type Verdict } from "./answer";
import { genById, newSeed, rng, type Area, type Exercise } from "./exercises";
import { AREA_LABEL, buildList, LESSONS, LISTS, type Lesson, type ListDef, type Step } from "./lessons";
import { showScene, type Scene } from "./scene";
import { handleLessonCommands, publishLesson, type LessonCommand } from "../../shell/video/lessonBus";
import "./lesson.css";

/* ------------------------------------------------------------------ */
/* Estado compartilhado (casca do app + painel)                         */
/* ------------------------------------------------------------------ */

interface LessonCtx {
  lesson: Lesson | null;
  /** Muda a cada aula aberta (para recomeçar o painel do zero). */
  run: number;
  libraryOpen: boolean;
  presenting: boolean;
  showPanels: boolean;
  /** Há um exercício sem resposta na tela: os painéis dos módulos ficam ocultos para não entregar a resposta. */
  quiz: boolean;
  setQuiz: (on: boolean) => void;
  openLibrary: () => void;
  closeLibrary: () => void;
  start: (l: Lesson) => void;
  close: () => void;
  setPresenting: (on: boolean) => void;
  setShowPanels: (on: boolean) => void;
}

const Ctx = createContext<LessonCtx | null>(null);
export const useLessonMode = () => useContext(Ctx)!;

const inTauri = () => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

/** Tela cheia de verdade: janela do Tauri no app desktop, Fullscreen API no navegador. */
async function setFullscreen(on: boolean) {
  if (inTauri()) {
    try {
      const { getCurrentWindow } = await import("@tauri-apps/api/window");
      await getCurrentWindow().setFullscreen(on);
      return;
    } catch { /* cai para a API do navegador */ }
  }
  try {
    if (on && !document.fullscreenElement) await document.documentElement.requestFullscreen();
    if (!on && document.fullscreenElement) await document.exitFullscreen();
  } catch { /* sem tela cheia: o modo apresentação continua funcionando na janela */ }
}

export function LessonProvider({ children }: { children: ReactNode }) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [run, setRun] = useState(0);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [presenting, setPresentingRaw] = useState(false);
  const [showPanels, setShowPanels] = useState(false);
  const [quiz, setQuiz] = useState(false);

  const setPresenting = useCallback((on: boolean) => {
    setPresentingRaw(on);
    setShowPanels(false);
    void setFullscreen(on);
  }, []);

  // No navegador, Esc sai da tela cheia sozinho: acompanha isso
  useEffect(() => {
    const onFs = () => { if (!document.fullscreenElement && !inTauri()) setPresentingRaw(false); };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const value = useMemo<LessonCtx>(() => ({
    lesson, run, libraryOpen, presenting, showPanels, quiz, setQuiz,
    openLibrary: () => setLibraryOpen(true),
    closeLibrary: () => setLibraryOpen(false),
    start: (l) => { setLesson(l); setRun((r) => r + 1); setLibraryOpen(false); },
    close: () => { setLesson(null); setQuiz(false); if (presenting) setPresenting(false); },
    setPresenting,
    setShowPanels,
  }), [lesson, run, libraryOpen, presenting, showPanels, quiz, setPresenting]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Botão da barra superior. */
export function LessonLauncher() {
  const { lesson, openLibrary, presenting, setPresenting } = useLessonMode();
  return (
    <div className="lesson-launch">
      <button className={`btn ${lesson ? "" : "primary"}`} onClick={openLibrary} title="Roteiros de aula e listas de exercícios">
        <GraduationCap size={16} /> <span className="ll-label">Modo aula</span>
      </button>
      {lesson && (
        <button className="btn ghost icon" title={presenting ? "Sair da apresentação (Esc)" : "Apresentar em tela cheia"} onClick={() => setPresenting(!presenting)}>
          {presenting ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Texto com fórmulas                                                  */
/* ------------------------------------------------------------------ */

export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("$") && p.endsWith("$") && p.length > 1 ? <MathTex key={i} tex={p.slice(1, -1)} />
          : p.startsWith("**") ? <b key={i}>{p.slice(2, -2)}</b>
          : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  );
}

const AREA_ICON: Record<Area | "mix", LucideIcon> = { functions: LineChart, geometry: Shapes, solids: Box, stats: ChartColumn, mix: Shuffle };

/* ------------------------------------------------------------------ */
/* Biblioteca                                                          */
/* ------------------------------------------------------------------ */

export function LessonLibrary() {
  const { libraryOpen, closeLibrary, start, setPresenting } = useLessonMode();
  const [tab, setTab] = useState<"roteiros" | "listas">("roteiros");
  const [present, setPresent] = useState(false);

  useEffect(() => {
    if (!libraryOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeLibrary();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [libraryOpen, closeLibrary]);

  if (!libraryOpen) return null;

  const begin = (l: Lesson) => { start(l); if (present) setPresenting(true); };
  const areas: Area[] = ["functions", "geometry", "solids", "stats"];

  return (
    <div className="lesson-backdrop" onPointerDown={(e) => e.target === e.currentTarget && closeLibrary()}>
      <div className="lesson-library" role="dialog" aria-label="Modo aula">
        <header>
          <div className="ll-title">
            <div className="ll-icon"><GraduationCap size={20} /></div>
            <div>
              <h2>Modo aula</h2>
              <p>Roteiros passo a passo para apresentar e exercícios com correção na hora.</p>
            </div>
          </div>
          <button className="icon-btn" title="Fechar (Esc)" onClick={closeLibrary}><X size={18} /></button>
        </header>

        <div className="ll-bar">
          <div className="tabs">
            <button className={`tab ${tab === "roteiros" ? "on" : ""}`} onClick={() => setTab("roteiros")}><Presentation size={15} /> Roteiros de aula</button>
            <button className={`tab ${tab === "listas" ? "on" : ""}`} onClick={() => setTab("listas")}><ListChecks size={15} /> Listas de exercícios</button>
          </div>
          <label className="ll-present">
            <input type="checkbox" checked={present} onChange={(e) => setPresent(e.target.checked)} />
            Começar em tela cheia
          </label>
        </div>

        <div className="ll-body">
          {tab === "roteiros" ? areas.map((a) => {
            const Icon = AREA_ICON[a];
            return (
              <section key={a}>
                <h3><Icon size={15} /> {AREA_LABEL[a]}</h3>
                <div className="ll-grid">
                  {LESSONS.filter((l) => l.area === a).map((l) => {
                    const ex = l.steps.filter((s) => s.exercise).length;
                    return (
                      <button key={l.id} className={`ll-card area-${a}`} onClick={() => begin(l)}>
                        <span className="ll-card-title">{l.title}</span>
                        <span className="ll-card-sub">{l.summary}</span>
                        <span className="ll-card-meta">{l.steps.length} passos · {ex} {ex === 1 ? "exercício" : "exercícios"}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          }) : (
            <section>
              <p className="ll-help">
                Cada lista sorteia 8 exercícios com números novos. Os alunos respondem e o app confere na hora,
                aceitando vírgula decimal, frações, raízes (√) e π.
              </p>
              <div className="ll-grid">
                {LISTS.map((d: ListDef) => {
                  const Icon = AREA_ICON[d.area];
                  return (
                    <button key={d.id} className={`ll-card area-${d.area}`} onClick={() => begin(buildList(d))}>
                      <span className="ll-card-title"><Icon size={15} /> {d.title}</span>
                      <span className="ll-card-sub">{d.summary}</span>
                      <span className="ll-card-meta"><Dices size={13} /> 8 exercícios sorteados</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Painel da aula                                                      */
/* ------------------------------------------------------------------ */

interface ExState {
  seed: number;
  input: string;
  choice: number | null;
  attempts: number;
  solved: boolean;
  revealed: boolean;
  hint: boolean;
  feedback: Verdict | null;
}

const freshEx = (seed: number): ExState => ({ seed, input: "", choice: null, attempts: 0, solved: false, revealed: false, hint: false, feedback: null });

function initialStates(l: Lesson): Record<number, ExState> {
  const out: Record<number, ExState> = {};
  l.steps.forEach((s, i) => { if (s.exercise) out[i] = freshEx(s.seed ?? newSeed()); });
  return out;
}

const makeExercise = (s: Step, st: ExState): Exercise => genById(s.exercise!).make(rng(st.seed));

export function LessonPanel() {
  const { lesson, run } = useLessonMode();
  return lesson ? <LessonPlayer key={run} lesson={lesson} /> : null;
}

function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const { close, presenting, setPresenting, showPanels, setShowPanels, openLibrary, start, setQuiz } = useLessonMode();
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [states, setStates] = useState<Record<number, ExState>>(() => initialStates(lesson));
  const bodyRef = useRef<HTMLDivElement>(null);

  const exercises = useMemo(() => {
    const m = new Map<number, Exercise>();
    lesson.steps.forEach((s, i) => { if (s.exercise && states[i]) m.set(i, makeExercise(s, states[i])); });
    return m;
  }, [lesson, states]);

  /** Cena que vale num passo: a do próprio passo ou a mais recente antes dele. */
  const sceneFor = useCallback((i: number): Scene | undefined => {
    for (let k = i; k >= 0; k--) {
      const s = lesson.steps[k];
      const ex = exercises.get(k);
      if (ex) {
        const st = states[k];
        if (k === i && (st?.solved || st?.revealed) && ex.reveal) return ex.reveal;
        if (ex.scene) return ex.scene;
        if (k === i) continue;
      }
      if (s.scene) return s.scene;
    }
    return undefined;
  }, [lesson, exercises, states]);

  // Mostra a cena ao trocar de passo (ou ao sortear outro exercício)
  const seedKey = states[index]?.seed;
  useEffect(() => {
    if (done) return;
    const sc = sceneFor(index);
    if (sc) showScene(sc);
    bodyRef.current?.scrollTo({ top: 0 });
  }, [lesson, index, seedKey, done]); // eslint-disable-line react-hooks/exhaustive-deps

  // Esconde os painéis do módulo enquanto o exercício não foi respondido
  const pending = !done && !!lesson.steps[index]?.exercise && !states[index]?.solved && !states[index]?.revealed;
  useEffect(() => { setQuiz(pending); }, [pending, setQuiz]);
  useEffect(() => () => setQuiz(false), [setQuiz]);

  const total = lesson.steps.length;
  const go = useCallback((d: number) => {
    if (done) { if (d < 0) setDone(false); return; }
    const n = index + d;
    if (n >= total) setDone(true);
    else if (n >= 0) setIndex(n);
  }, [index, total, done]);

  // Teclado: passador de slides (PageUp/PageDown) sempre; setas e espaço na apresentação
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el?.tagName === "INPUT" || el?.tagName === "TEXTAREA" || el?.isContentEditable) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "PageDown" || (presenting && (e.key === "ArrowRight" || e.key === " "))) { e.preventDefault(); go(1); }
      else if (e.key === "PageUp" || (presenting && e.key === "ArrowLeft")) { e.preventDefault(); go(-1); }
      else if (presenting && e.key === "Escape") setPresenting(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, presenting, setPresenting]);

  const step = lesson.steps[index];
  const ex = exercises.get(index);
  const st = states[index];
  const patch = (p: Partial<ExState>) => setStates((s) => ({ ...s, [index]: { ...s[index], ...p } }));


  // Publica o passo atual para as legendas do vídeo (Reels/Shorts)
  useEffect(() => {
    const opts = ex?.answer.type === "choice" ? ex.answer.options : undefined;
    publishLesson({
      lessonTitle: lesson.title,
      area: AREA_LABEL[lesson.area],
      index, total, done,
      steps: lesson.steps.map((s, i) => {
        const e = exercises.get(i);
        const choices = e?.answer.type === "choice" ? e.answer.options : [];
        return e
          ? { title: s.title, exercise: true, text: [...e.prompt, ...choices], solution: e.solution }
          : { title: s.title, exercise: false, text: [s.title, ...(s.text ?? [])] };
      }),
      step: done ? null : {
        title: step.title,
        text: step.text ?? [],
        exercise: ex && st ? { prompt: ex.prompt, options: opts, solution: ex.solution, revealed: st.solved || st.revealed } : undefined,
      },
    });
  }, [lesson, exercises, index, total, done, step, ex, st]);
  useEffect(() => () => publishLesson(null), []);

  // Comandos do gravador quando ele conduz o roteiro sozinho
  const commandRef = useRef<(c: LessonCommand) => void>(() => {});
  commandRef.current = (c) => {
    if (c.type === "goto") { setDone(false); setIndex(Math.max(0, Math.min(total - 1, c.index))); }
    else if (c.type === "finish") setDone(true);
    else if (c.type === "reveal" && ex && st && !st.solved && !st.revealed) {
      patch({ revealed: true });
      if (ex.reveal) showScene(ex.reveal);
    }
  };
  useEffect(() => {
    handleLessonCommands((c) => commandRef.current(c));
    return () => handleLessonCommands(null);
  }, []);

  const exIdx = lesson.steps.map((s, i) => (s.exercise ? i : -1)).filter((i) => i >= 0);
  const solved = exIdx.filter((i) => states[i]?.solved).length;
  const AreaIcon = AREA_ICON[lesson.area];

  const restart = () => {
    if (lesson.kind === "lista") {
      const def = LISTS.find((d) => d.id === lesson.id);
      if (def) { start(buildList(def)); return; }
    }
    setStates(initialStates(lesson));
    setIndex(0);
    setDone(false);
  };

  return (
    <aside className={`lesson-panel ${presenting ? "big" : ""}`}>
      <header className="lp-head">
        <div className={`lp-area area-${lesson.area}`}><AreaIcon size={13} /> {AREA_LABEL[lesson.area]}</div>
        <div className="lp-actions">
          {presenting && (
            <button className="icon-btn" title={showPanels ? "Esconder os painéis" : "Mostrar os painéis do módulo"} onClick={() => setShowPanels(!showPanels)}>
              {showPanels ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
            </button>
          )}
          <button className="icon-btn" title="Mostrar de novo a cena deste passo" onClick={() => { const sc = sceneFor(index); if (sc) showScene(sc); }}>
            <RotateCcw size={16} />
          </button>
          <button className="icon-btn" title={presenting ? "Sair da apresentação (Esc)" : "Apresentar em tela cheia"} onClick={() => setPresenting(!presenting)}>
            {presenting ? <Minimize2 size={17} /> : <Presentation size={17} />}
          </button>
          <button className="icon-btn" title="Fechar a aula" onClick={close}><X size={17} /></button>
        </div>
      </header>
      <h2 className="lp-title">{lesson.title}</h2>

      <nav className="lp-steps" aria-label="Passos">
        {lesson.steps.map((s, i) => {
          const es = states[i];
          const cls = [
            i === index && !done ? "on" : "",
            s.exercise ? "ex" : "",
            es?.solved ? "ok" : es?.revealed ? "seen" : "",
          ].join(" ");
          return <button key={i} className={cls} title={s.title} onClick={() => { setDone(false); setIndex(i); }} />;
        })}
      </nav>

      <div className="lp-body" ref={bodyRef}>
        {done ? (
          <Summary lesson={lesson} states={states} onGo={(i) => { setDone(false); setIndex(i); }} />
        ) : (
          <>
            <div className="lp-count">Passo {index + 1} de {total}</div>
            <h3 className="lp-step-title">{step.title}</h3>
            {step.text?.map((p, i) => <p key={i} className="lp-p"><Rich text={p} /></p>)}
            {ex && st && (
              <ExerciseBox
                key={`${index}-${st.seed}`}
                ex={ex}
                st={st}
                onPatch={patch}
                onReveal={() => ex.reveal && showScene(ex.reveal)}
                onAnother={() => patch(freshEx(newSeed()))}
              />
            )}
            {step.note && !presenting && <p className="lp-note"><Lightbulb size={14} /> <span><Rich text={step.note} /></span></p>}
          </>
        )}
      </div>

      <footer className="lp-foot">
        {exIdx.length > 0 && (
          <div className="lp-score" title="Exercícios resolvidos">
            <Check size={14} /> {solved}/{exIdx.length}
          </div>
        )}
        <div className="lp-nav">
          <button className={`btn ${done ? "icon" : ""}`} title="Anterior" disabled={index === 0 && !done} onClick={() => go(-1)}>
            <ChevronLeft size={16} />{!done && " Anterior"}
          </button>
          {done ? (
            <>
              <button className="btn" onClick={restart}><RefreshCw size={15} /> Refazer</button>
              <button className="btn primary" onClick={openLibrary}><Sparkles size={15} /> Outra aula</button>
            </>
          ) : (
            <button className="btn primary" onClick={() => go(1)}>
              {index === total - 1 ? <>Concluir <Check size={16} /></> : <>Próximo <ChevronRight size={16} /></>}
            </button>
          )}
        </div>
      </footer>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Exercício                                                           */
/* ------------------------------------------------------------------ */

function ExerciseBox({ ex, st, onPatch, onReveal, onAnother }: {
  ex: Exercise; st: ExState; onPatch: (p: Partial<ExState>) => void; onReveal: () => void; onAnother: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const finished = st.solved || st.revealed;

  const verify = (value: string | number) => {
    if (finished) return;
    if (typeof value === "string" && !value.trim()) { inputRef.current?.focus(); return; }
    const v = check(ex.answer, value);
    onPatch({ attempts: st.attempts + 1, feedback: v, solved: v.ok });
    if (v.ok) onReveal();
  };

  const answerTex = (() => {
    const a = ex.answer;
    if (a.type === "choice") return null;
    if (a.tex) return a.tex;
    const n = (x: number) => (Math.round(x * 100) / 100).toString().replace(".", "{,}");
    if (a.type === "number") return n(a.value);
    if (a.type === "set") return [...a.values].sort((p, q) => p - q).map(n).join(";\\ ");
    return Number.isInteger(a.x) && Number.isInteger(a.y) ? `(${n(a.x)},\\ ${n(a.y)})` : `(${n(a.x)};\\ ${n(a.y)})`;
  })();

  return (
    <div className={`ex-box ${st.solved ? "solved" : ""}`}>
      <div className="ex-label">
        <ListChecks size={14} /> Exercício
        {!finished && <span className="ex-hidden-note" title="Os painéis mostram medidas e raízes; eles voltam depois da resposta">painéis ocultos até a resposta</span>}
      </div>
      {ex.prompt.map((p, i) => <p key={i} className="ex-prompt"><Rich text={p} /></p>)}

      {ex.answer.type === "choice" ? (
        <div className="ex-choices">
          {ex.answer.options.map((o, i) => {
            const picked = st.choice === i;
            const right = finished && ex.answer.type === "choice" && i === ex.answer.correct;
            return (
              <button
                key={i}
                className={`ex-choice ${picked ? "picked" : ""} ${right ? "right" : ""} ${picked && st.feedback && !st.feedback.ok ? "wrong" : ""}`}
                disabled={finished}
                onClick={() => { onPatch({ choice: i }); verify(i); }}
              >
                <span className="ex-letter">{String.fromCharCode(65 + i)}</span> <Rich text={o} />
              </button>
            );
          })}
        </div>
      ) : (
        <form className="ex-answer" onSubmit={(e) => { e.preventDefault(); verify(st.input); }}>
          <input
            ref={inputRef}
            value={st.input}
            disabled={finished}
            placeholder={ex.placeholder ?? "Sua resposta"}
            onChange={(e) => onPatch({ input: e.target.value, feedback: st.feedback?.ok ? st.feedback : null })}
            spellCheck={false}
            autoComplete="off"
          />
          <button className="btn primary" type="submit" disabled={finished}>Verificar</button>
        </form>
      )}

      {st.feedback && (
        <div className={`ex-feedback ${st.feedback.ok ? "ok" : "bad"}`}>
          {st.feedback.ok ? <Check size={16} /> : <X size={16} />}
          <span>{st.feedback.message}{st.feedback.ok && st.attempts > 1 ? ` (${st.attempts} tentativas)` : ""}</span>
        </div>
      )}

      {st.hint && !finished && <div className="ex-hint"><Lightbulb size={15} /> <span><Rich text={ex.hint} /></span></div>}

      {finished && (
        <div className="ex-solution">
          <div className="ex-sol-title">Resolução{answerTex ? <> · resposta <MathTex tex={answerTex} /></> : null}</div>
          {ex.solution.map((s, i) => <p key={i}><Rich text={s} /></p>)}
        </div>
      )}

      <div className="ex-tools">
        {!finished && !st.hint && <button className="btn small ghost" onClick={() => onPatch({ hint: true })}><Lightbulb size={14} /> Dica</button>}
        {!finished && st.attempts > 0 && (
          <button className="btn small ghost" onClick={() => { onPatch({ revealed: true }); onReveal(); }}><Eye size={14} /> Ver resolução</button>
        )}
        <button className="btn small ghost" onClick={onAnother} title="Mesmo tipo de exercício, com outros números"><Dices size={14} /> Outro parecido</button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Resumo final                                                        */
/* ------------------------------------------------------------------ */

function Summary({ lesson, states, onGo }: { lesson: Lesson; states: Record<number, ExState>; onGo: (i: number) => void }) {
  const ex = lesson.steps.map((s, i) => ({ s, i, st: states[i] })).filter((x) => x.s.exercise);
  const solved = ex.filter((x) => x.st?.solved).length;
  const first = ex.filter((x) => x.st?.solved && x.st.attempts === 1).length;
  return (
    <div className="lp-summary">
      <div className="lp-trophy"><GraduationCap size={28} /></div>
      <h3>Fim {lesson.kind === "lista" ? "da lista" : "do roteiro"}!</h3>
      {ex.length > 0 ? (
        <>
          <p className="lp-big">{solved} de {ex.length} exercícios resolvidos</p>
          <p className="lp-p">{first} {first === 1 ? "certo" : "certos"} de primeira.</p>
          <ul className="lp-results">
            {ex.map(({ s, i, st }) => (
              <li key={i}>
                <button onClick={() => onGo(i)}>
                  <span className={`dot ${st?.solved ? "ok" : st?.revealed ? "seen" : ""}`}>
                    {st?.solved ? <Check size={12} /> : st?.revealed ? <Eye size={12} /> : null}
                  </span>
                  <span className="name">{s.title}</span>
                  <span className="meta">
                    {st?.solved ? (st.attempts === 1 ? "de primeira" : `${st.attempts} tentativas`) : st?.revealed ? "viu a resolução" : "não respondido"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : <p className="lp-p">Use "Refazer" para começar de novo ou escolha outra aula.</p>}
      <p className="lp-keys"><ArrowLeft size={13} /> <ArrowRight size={13} /> navegam na apresentação · PageUp/PageDown funcionam com passador de slides</p>
    </div>
  );
}
