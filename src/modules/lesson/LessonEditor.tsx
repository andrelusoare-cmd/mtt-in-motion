/**
 * Editor de roteiros: o professor monta aulas e exercícios sem escrever código.
 * Cada passo tem texto com fórmulas, uma cena capturada de qualquer aba do app
 * e, se quiser, um exercício do app ou uma questão própria com números sorteados.
 */
import {
  ArrowDown, ArrowUp, Camera, Check, ChevronDown, ChevronRight, CircleAlert, Copy, Dices, Download, Eye, FileText, Lightbulb,
  ListChecks, Pencil, PenLine, Play, Plus, ScreenShare, Trash2, X,
} from "lucide-react";
import { useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DocumentRegistry, MODULE_NAMES } from "../../shell/documents";
import { saveAs, type FileFilter } from "../../shell/fileio";
import { BNCC, skillText } from "./bncc";
import { board, describeBoard, isEmpty, useBoard, type Board } from "./board/ink";
import { GENERATORS, newSeed, type Area, type Exercise } from "./exercises";
import { AREA_LABEL, THEMES, type Grade, type Lesson, type Step, type Theme } from "./lessons";
import { makeExercise, Rich, useLessonMode } from "./LessonMode";
import { describeScene, encodeLesson, getMyLesson, LESSON_EXT, saveMyLesson } from "./myLessons";
import { emptyQuestion, evalExpr, fill, parseVars, questionProblems, sampleVars, type Question, type QuestionAnswer } from "./questions";
import { rng } from "./exercises";
import { showScene, type AnyModule, type Scene } from "./scene";
import { brNum } from "./answer";
import "./editor.css";

const LESSON_FILTER: FileFilter = { name: "Aula do MTT in Motion", extensions: [LESSON_EXT], mime: "application/json" };

const AREA_OF: Record<Theme, Lesson["area"]> = {
  funcoes: "functions", algebra: "functions", financeira: "functions", trigonometria: "functions",
  plana: "geometry", analitica: "geometry", espacial: "solids",
  estatistica: "stats", probabilidade: "stats", combinatoria: "stats", calculo: "functions", complexos: "functions",
};

type Kind = "texto" | "gerador" | "questao";
const kindOf = (s: Step): Kind => (s.question ? "questao" : s.exercise ? "gerador" : "texto");

/** Passo aberto em cada aula (para voltar ao mesmo lugar depois de testar). */
const lastSel = new Map<string, number>();

export function LessonEditor({ initial, active }: { initial: Lesson; active: AnyModule }) {
  const { closeEditor, start } = useLessonMode();
  const registry = useContext(DocumentRegistry);
  const [lesson, setLesson] = useState<Lesson>(() => getMyLesson(initial.id) ?? initial);
  const [sel, setSel] = useState(() => Math.min(lastSel.get(initial.id) ?? 0, lesson.steps.length - 1));
  const [metaOpen, setMetaOpen] = useState(() => lesson.steps.length <= 1 && !lesson.summary);
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const toastTimer = useRef(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Salva a cada mudança: as aulas ficam no próprio computador
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    saveMyLesson(lesson);
  }, [lesson]);
  useEffect(() => { lastSel.set(lesson.id, sel); setConfirmDel(false); }, [lesson.id, sel]);

  // A lousa fica ligada ao passo aberto: o que se escreve nela é guardado no passo
  const stepCount = lesson.steps.length;
  useEffect(() => {
    const at = sel;
    board.load(lesson.steps[at]?.board, {
      owner: {
        label: `Lousa do passo ${at + 1}`,
        onChange: (b: Board) => setLesson((l) => ({ ...l, steps: l.steps.map((s, i) => (i === at ? { ...s, board: isEmpty(b) ? undefined : b } : s)) })),
      },
    });
  }, [lesson.id, sel, stepCount]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => board.load(null, { owner: null }), []);
  const boardOpen = useBoard().open;

  const flash = (text: string, error = false) => {
    setToast({ text, error });
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), error ? 6000 : 2800);
  };

  const patchLesson = (p: Partial<Lesson>) => setLesson((l) => ({ ...l, ...p }));
  const step = lesson.steps[sel];
  const patchStep = (p: Partial<Step>) => setLesson((l) => ({ ...l, steps: l.steps.map((s, i) => (i === sel ? { ...s, ...p } : s)) }));

  const capture = (): Scene | null => {
    const d = registry.get(active)?.current;
    if (!d) { flash(`A aba ${MODULE_NAMES[active]} ainda não pode ser capturada.`, true); return null; }
    if (d.unavailable) { flash(d.unavailable, true); return null; }
    try {
      const snapshot = JSON.parse(JSON.stringify(d.serialize()));
      flash(`Cena capturada da aba ${MODULE_NAMES[active]}.`);
      return { module: active, snapshot };
    } catch (e) {
      flash(`Não foi possível capturar: ${e instanceof Error ? e.message : e}`, true);
      return null;
    }
  };

  const addStep = (kind: Kind) => {
    const s: Step = kind === "texto" ? { title: `Passo ${lesson.steps.length + 1}`, text: [""] }
      : kind === "gerador" ? { title: "Sua vez", exercise: GENERATORS[0].id }
      : { title: "Sua vez", question: emptyQuestion() };
    const at = sel + 1;
    setLesson((l) => ({ ...l, steps: [...l.steps.slice(0, at), s, ...l.steps.slice(at)] }));
    setSel(at);
    setTimeout(() => bodyRef.current?.querySelector(".ed-step")?.scrollIntoView({ block: "start", behavior: "smooth" }), 30);
  };
  /** Novo passo com o que está na tela: a cena da aba aberta e a lousa atual (para montar a construção aos poucos). */
  const addFromScreen = () => {
    const scene = capture();
    if (!scene) return;
    const b = board.snapshot();
    const s: Step = { title: `Passo ${lesson.steps.length + 1}`, text: [""], scene, board: isEmpty(b) ? undefined : JSON.parse(JSON.stringify(b)) };
    const at = sel + 1;
    setLesson((l) => ({ ...l, steps: [...l.steps.slice(0, at), s, ...l.steps.slice(at)] }));
    setSel(at);
    flash(`Passo ${at + 1} criado com a aba ${MODULE_NAMES[active]}${isEmpty(b) ? "" : " e a lousa"}. Continue a construção e repita.`);
  };
  const move = (d: -1 | 1) => {
    const j = sel + d;
    if (j < 0 || j >= lesson.steps.length) return;
    setLesson((l) => { const s = [...l.steps]; [s[sel], s[j]] = [s[j], s[sel]]; return { ...l, steps: s }; });
    setSel(j);
  };
  const duplicateStep = () => {
    setLesson((l) => ({ ...l, steps: [...l.steps.slice(0, sel + 1), JSON.parse(JSON.stringify(l.steps[sel])), ...l.steps.slice(sel + 1)] }));
    setSel(sel + 1);
  };
  const removeStep = () => {
    if (lesson.steps.length === 1) { flash("A aula precisa de pelo menos um passo.", true); return; }
    if (!confirmDel) { setConfirmDel(true); return; }
    setLesson((l) => ({ ...l, steps: l.steps.filter((_, i) => i !== sel) }));
    setSel(Math.max(0, sel - 1));
  };

  const setKind = (k: Kind) => {
    if (k === kindOf(step)) return;
    if (k === "texto") patchStep({ exercise: undefined, seed: undefined, question: undefined, reveal: undefined, text: step.text?.length ? step.text : [""] });
    if (k === "gerador") patchStep({ exercise: GENERATORS[0].id, question: undefined, reveal: undefined });
    if (k === "questao") patchStep({ exercise: undefined, seed: undefined, question: emptyQuestion() });
  };

  const exportFile = async () => {
    try {
      const name = lesson.title.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "aula";
      const saved = await saveAs(name, encodeLesson(lesson), LESSON_FILTER);
      if (saved) flash(saved.target.kind === "download" ? `Arquivo ${saved.name} baixado.` : `Aula salva em ${saved.name}`);
    } catch (e) {
      flash(`Não foi possível exportar: ${e instanceof Error ? e.message : e}`, true);
    }
  };

  const problems = (s: Step) => (s.question ? questionProblems(s.question) : []);
  const broken = lesson.steps.map((s, i) => (problems(s).length ? i : -1)).filter((i) => i >= 0);

  return (
    <aside className="lesson-panel lesson-editor">
      <header className="ed-head">
        <div className="ed-badge"><Pencil size={13} /> Editor de roteiros</div>
        <div className="lp-actions">
          <button className="icon-btn" title={`Exportar arquivo .${LESSON_EXT}`} onClick={exportFile}><Download size={16} /></button>
          <button className="icon-btn" title="Fechar o editor (a aula fica salva em Minhas aulas)" onClick={closeEditor}><X size={17} /></button>
        </div>
      </header>

      <div className="ed-body" ref={bodyRef}>
        {/* ---------- Informações da aula ---------- */}
        <section className={`ed-meta ${metaOpen ? "open" : ""}`}>
          <button className="ed-meta-toggle" onClick={() => setMetaOpen(!metaOpen)}>
            {metaOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            <span className="ed-meta-title">{lesson.title || "Aula sem título"}</span>
            {!metaOpen && <span className="ed-meta-sub">{[lesson.grades?.map((g) => `${g}ª`).join(" "), THEMES.find((t) => t.id === lesson.theme)?.label, lesson.bncc?.length ? `${lesson.bncc.length} BNCC` : ""].filter(Boolean).join(" · ") || "informações da aula"}</span>}
          </button>
          {metaOpen && (
            <div className="ed-meta-body">
              <Field label="Título"><input value={lesson.title} onChange={(e) => patchLesson({ title: e.target.value })} /></Field>
              <Field label="Resumo (aparece no cartão da aula)"><input value={lesson.summary} placeholder="Ex.: Parábola, discriminante e Bhaskara" onChange={(e) => patchLesson({ summary: e.target.value })} /></Field>
              <div className="ed-row">
                <Field label="Série">
                  <div className="ed-chips">
                    {([1, 2, 3] as Grade[]).map((g) => {
                      const on = lesson.grades?.includes(g);
                      return <button key={g} className={`chip ${on ? "on" : ""}`} onClick={() => patchLesson({ grades: on ? lesson.grades!.filter((x) => x !== g) : [...(lesson.grades ?? []), g].sort() })}>{g}ª</button>;
                    })}
                  </div>
                </Field>
                <Field label="Nível">
                  <select value={lesson.level ?? "base"} onChange={(e) => patchLesson({ level: e.target.value as Lesson["level"] })}>
                    <option value="base">Conceitos</option>
                    <option value="vestibular">ENEM e vestibular</option>
                  </select>
                </Field>
              </div>
              <Field label="Tema">
                <select value={lesson.theme ?? ""} onChange={(e) => { const t = e.target.value as Theme | ""; patchLesson({ theme: t || undefined, area: t ? AREA_OF[t] : "mix" }); }}>
                  <option value="">Sem tema</option>
                  {THEMES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </Field>
              <BnccPicker value={lesson.bncc ?? []} onChange={(bncc) => patchLesson({ bncc })} />
            </div>
          )}
        </section>

        {/* ---------- Passos ---------- */}
        <section className="ed-steps">
          <div className="ed-steps-head">
            <h4>Passos</h4>
            <div className="ed-add">
              <button className="btn small" onClick={() => addStep("texto")} title="Explicação com texto e cena"><Plus size={14} /> Explicação</button>
              <button className="btn small" onClick={() => addStep("questao")} title="Exercício com correção automática"><Plus size={14} /> Exercício</button>
              <button className="btn small primary" onClick={addFromScreen} title={`Novo passo com o que está na tela agora: a aba ${MODULE_NAMES[active]} e a lousa. Monte o gráfico, escreva, clique; mude, escreva mais, clique de novo.`}><ScreenShare size={14} /> Da tela</button>
            </div>
          </div>
          <ol className="ed-list">
            {lesson.steps.map((s, i) => {
              const k = kindOf(s);
              return (
                <li key={i}>
                  <button className={`ed-item ${i === sel ? "on" : ""}`} onClick={() => setSel(i)}>
                    <span className="ed-num">{i + 1}</span>
                    {k === "texto" ? <FileText size={14} /> : <ListChecks size={14} className="ed-ex-icon" />}
                    <span className="ed-item-title">{s.title || "Sem título"}</span>
                    {s.scene && <Camera size={13} className="ed-cam" />}
                    {s.board && <PenLine size={13} className="ed-cam" />}
                    {broken.includes(i) && <CircleAlert size={14} className="ed-warn" />}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        {/* ---------- Passo aberto ---------- */}
        {step && (
          <section className="ed-step" key={sel}>
            <div className="ed-step-head">
              <span>Passo {sel + 1} de {lesson.steps.length}</span>
              <div className="ed-step-tools">
                <button className="icon-btn" title="Subir" disabled={sel === 0} onClick={() => move(-1)}><ArrowUp size={15} /></button>
                <button className="icon-btn" title="Descer" disabled={sel === lesson.steps.length - 1} onClick={() => move(1)}><ArrowDown size={15} /></button>
                <button className="icon-btn" title="Duplicar o passo" onClick={duplicateStep}><Copy size={15} /></button>
                <button className={`icon-btn ${confirmDel ? "danger" : ""}`} title={confirmDel ? "Clique de novo para apagar" : "Apagar o passo"} onClick={removeStep}>
                  <Trash2 size={15} />{confirmDel && <span className="ed-confirm">apagar?</span>}
                </button>
              </div>
            </div>

            <Field label="Título do passo"><input value={step.title} onChange={(e) => patchStep({ title: e.target.value })} /></Field>

            <div className="ed-seg" role="radiogroup" aria-label="Tipo do passo">
              {([["texto", "Explicação"], ["questao", "Questão própria"], ["gerador", "Exercício do app"]] as [Kind, string][]).map(([k, label]) => (
                <button key={k} className={kindOf(step) === k ? "on" : ""} onClick={() => setKind(k)}>{label}</button>
              ))}
            </div>

            {kindOf(step) !== "gerador" && (
              <MathArea
                label={kindOf(step) === "questao" ? "Texto antes do enunciado (opcional)" : "Texto (um parágrafo por linha)"}
                value={(step.text ?? []).join("\n")}
                onChange={(v) => patchStep({ text: v.split("\n") })}
                rows={kindOf(step) === "questao" ? 2 : 5}
                placeholder="Ex.: O gráfico de $f(x) = ax^2 + bx + c$ é uma **parábola**."
              />
            )}

            <SceneBox
              label={kindOf(step) === "texto" ? "Cena do passo" : "Cena do enunciado"}
              empty="Sem cena: continua a do passo anterior."
              scene={step.scene}
              active={active}
              onCapture={() => { const s = capture(); if (s) patchStep({ scene: s }); }}
              onClear={() => patchStep({ scene: undefined })}
            />

            <div className="ed-field">
              <span>Lousa do passo</span>
              <div className={`ed-scene ${step.board ? "has" : ""}`}>
                <div className="ed-scene-desc">
                  {step.board ? describeBoard(step.board) : "Sem lousa. Abra a lousa para escrever, desenhar setas e destacar por cima da cena: fica guardado neste passo."}
                </div>
                <div className="ed-scene-actions">
                  <button className={`btn small ${boardOpen ? "" : "primary"}`} onClick={() => (boardOpen ? board.open(false) : board.tool("pen"))}>
                    <PenLine size={14} /> {boardOpen ? "Fechar a lousa" : step.board ? "Editar a lousa" : "Escrever na lousa"}
                  </button>
                  {step.board && <button className="btn small ghost icon" onClick={() => board.clear()} title="Apagar a lousa deste passo"><X size={14} /></button>}
                </div>
              </div>
              {step.board && <div className="ed-hint">Na apresentação, a lousa se desenha sozinha. Se o passo anterior tem os mesmos traços no começo, só os novos são desenhados.</div>}
            </div>

            {kindOf(step) === "texto" && (
              <label className="ed-check">
                <input type="checkbox" checked={!!step.progressive} onChange={(e) => patchStep({ progressive: e.target.checked || undefined })} />
                Revelar o texto aos poucos (um parágrafo a cada clique em Continuar)
              </label>
            )}

            {kindOf(step) === "gerador" && <GeneratorEditor step={step} onChange={patchStep} />}
            {kindOf(step) === "questao" && step.question && (
              <QuestionEditor
                step={step}
                q={step.question}
                onChange={(q) => patchStep({ question: q })}
                reveal={
                  <SceneBox
                    label="Cena da resolução (opcional)"
                    empty="Aparece depois que o aluno acerta ou vê a resolução."
                    scene={step.reveal}
                    active={active}
                    onCapture={() => { const s = capture(); if (s) patchStep({ reveal: s }); }}
                    onClear={() => patchStep({ reveal: undefined })}
                  />
                }
              />
            )}

            <Field label="Nota para o professor (não aparece na apresentação)">
              <input value={step.note ?? ""} placeholder="Ex.: Pergunte à turma antes de mostrar a resposta." onChange={(e) => patchStep({ note: e.target.value || undefined })} />
            </Field>
          </section>
        )}
      </div>

      {toast && <div className={`ed-toast ${toast.error ? "error" : ""}`}>{toast.error ? <CircleAlert size={15} /> : <Check size={15} />} {toast.text}</div>}

      <footer className="lp-foot ed-foot">
        <span className="ed-saved"><Check size={13} /> Salva em Minhas aulas</span>
        <div className="lp-nav">
          <button className="btn" title="Apresentar a aula desde o começo" onClick={() => start(lesson, 0)}><Eye size={15} /> Do início</button>
          <button className="btn primary" title="Testar a partir deste passo" onClick={() => start(lesson, sel)}><Play size={15} /> Testar passo</button>
        </div>
      </footer>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Peças                                                               */
/* ------------------------------------------------------------------ */

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="ed-field"><span>{label}</span>{children}</label>;
}

/** Botões que escrevem matemática: valem dentro de $...$ (LaTeX). */
const MATH_KEYS: { label: string; tex: string; back?: number; title: string }[] = [
  { label: "a/b", tex: "\\dfrac{}{}", back: 3, title: "Fração" },
  { label: "x²", tex: "^{2}", title: "Potência" },
  { label: "√", tex: "\\sqrt{}", back: 1, title: "Raiz quadrada" },
  { label: "π", tex: "\\pi", title: "Pi" },
  { label: "·", tex: " \\cdot ", title: "Vezes" },
  { label: "≤", tex: " \\le ", title: "Menor ou igual" },
  { label: "≥", tex: " \\ge ", title: "Maior ou igual" },
  { label: "≠", tex: " \\neq ", title: "Diferente" },
  { label: "°", tex: "^\\circ", title: "Grau" },
  { label: "Δ", tex: "\\Delta", title: "Delta" },
  { label: "α", tex: "\\alpha", title: "Alfa" },
  { label: "θ", tex: "\\theta", title: "Teta" },
  { label: "sen", tex: "\\operatorname{sen}", title: "Seno" },
];

function MathArea({ label, value, onChange, rows = 3, placeholder, vars, scope }: {
  label: string; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string; vars?: string[];
  /** Valores sorteados, para a prévia mostrar os números no lugar de [[a]]. */
  scope?: Record<string, number>;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [focused, setFocused] = useState(false);
  const insert = (before: string, after = "", back = 0) => {
    const el = ref.current;
    if (!el) return;
    const s = el.selectionStart, e = el.selectionEnd;
    const sel = value.slice(s, e);
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    onChange(next);
    const pos = s + before.length + sel.length + (sel ? after.length : 0) - (sel ? 0 : back);
    setTimeout(() => { el.focus(); el.setSelectionRange(pos, pos); }, 0);
  };
  const lines = value.split("\n").filter((l) => l.trim());
  return (
    <div className="ed-field ed-math">
      <span>{label}</span>
      <div className="ed-toolbar" onMouseDown={(e) => e.preventDefault()}>
        <button title="Fórmula: escreva entre cifrões" onClick={() => insert("$", "$", 1)}><i>f(x)</i></button>
        <button title="Negrito" onClick={() => insert("**", "**", 2)}><b>B</b></button>
        <span className="ed-tb-sep" />
        {MATH_KEYS.map((k) => <button key={k.label} title={`${k.title} (dentro da fórmula)`} onClick={() => insert(k.tex, "", k.back ?? 0)}>{k.label}</button>)}
        {vars && vars.length > 0 && <span className="ed-tb-sep" />}
        {vars?.map((v) => <button key={v} className="ed-var" title={`Número sorteado ${v}`} onClick={() => insert(`[[${v}]]`)}>{v}</button>)}
      </div>
      <textarea
        ref={ref} rows={rows} value={value} placeholder={placeholder} spellCheck
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value)}
      />
      {(focused || lines.some((l) => l.includes("$") || l.includes("**"))) && lines.length > 0 && (
        <div className="ed-preview">{lines.map((l, i) => <p key={i}><Rich text={scope ? fill(l, scope) : l} /></p>)}</div>
      )}
    </div>
  );
}

function SceneBox({ label, empty, scene, active, onCapture, onClear }: {
  label: string; empty: string; scene?: Scene; active: AnyModule; onCapture: () => void; onClear: () => void;
}) {
  return (
    <div className="ed-field">
      <span>{label}</span>
      <div className={`ed-scene ${scene ? "has" : ""}`}>
        <div className="ed-scene-desc">{scene ? describeScene(scene) : empty}</div>
        <div className="ed-scene-actions">
          <button className="btn small primary" onClick={onCapture} title={`Guarda o que está agora na aba ${MODULE_NAMES[active]}: gráficos, construção, sólido, câmera e opções`}>
            <Camera size={14} /> {scene ? "Recapturar" : "Capturar"} {MODULE_NAMES[active]}
          </button>
          {scene && <button className="btn small ghost" onClick={() => showScene(scene)} title="Mostrar esta cena"><Eye size={14} /> Mostrar</button>}
          {scene && <button className="btn small ghost icon" onClick={onClear} title="Remover a cena"><X size={14} /></button>}
        </div>
      </div>
    </div>
  );
}

function BnccPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const list = BNCC.filter((s) => !value.includes(s.code) && fold(`${s.code} ${s.text}`).includes(fold(q)));
  return (
    <div className="ed-field">
      <span>Habilidades da BNCC</span>
      {value.length > 0 && (
        <div className="ed-bncc-on">
          {value.map((c) => (
            <span key={c} className="ed-bncc-chip" title={skillText(c)}>{c}<button onClick={() => onChange(value.filter((x) => x !== c))} title="Remover"><X size={11} /></button></span>
          ))}
        </div>
      )}
      <input value={q} placeholder="Buscar: logaritmo, EM13MAT305, volume..." onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} onChange={(e) => setQ(e.target.value)} />
      {open && (
        <div className="ed-bncc-list">
          {list.slice(0, 40).map((s) => (
            <button key={s.code} onMouseDown={(e) => e.preventDefault()} onClick={() => { onChange([...value, s.code].sort()); setQ(""); }}>
              <b>{s.code}</b> {s.text}
            </button>
          ))}
          {!list.length && <div className="ed-muted">Nenhuma habilidade encontrada.</div>}
        </div>
      )}
    </div>
  );
}

/* ---------- Exercício do app (gerador) ---------- */

const AREAS: Area[] = ["functions", "geometry", "solids", "stats"];

function GeneratorEditor({ step, onChange }: { step: Step; onChange: (p: Partial<Step>) => void }) {
  const [seed, setSeed] = useState(() => step.seed ?? newSeed());
  const ex = useMemo<Exercise | null>(() => { try { return makeExercise({ ...step, seed }, step.seed ?? seed); } catch { return null; } }, [step, seed]);
  return (
    <>
      <Field label="Exercício (os números são sorteados a cada aula)">
        <select value={step.exercise} onChange={(e) => onChange({ exercise: e.target.value, title: step.title === "Sua vez" || GENERATORS.some((g) => `Sua vez: ${g.title.toLowerCase()}` === step.title) ? `Sua vez: ${GENERATORS.find((g) => g.id === e.target.value)!.title.toLowerCase()}` : step.title })}>
          {AREAS.map((a) => (
            <optgroup key={a} label={AREA_LABEL[a]}>
              {GENERATORS.filter((g) => g.area === a).map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
            </optgroup>
          ))}
        </select>
      </Field>
      <label className="ed-check">
        <input type="checkbox" checked={step.seed !== undefined} onChange={(e) => onChange({ seed: e.target.checked ? seed : undefined })} />
        Mesmo exercício para a turma toda (números fixos)
      </label>
      {ex && <Preview ex={ex} onReroll={step.seed === undefined ? () => setSeed(newSeed()) : () => { const s = newSeed(); setSeed(s); onChange({ seed: s }); }} />}
    </>
  );
}

/* ---------- Questão própria ---------- */

const ANSWER_TYPES: { id: QuestionAnswer["type"]; label: string }[] = [
  { id: "number", label: "Número" },
  { id: "set", label: "Vários valores" },
  { id: "point", label: "Ponto (x; y)" },
  { id: "choice", label: "Alternativas" },
  { id: "open", label: "Discursiva" },
];

function QuestionEditor({ step, q, onChange, reveal }: { step: Step; q: Question; onChange: (q: Question) => void; reveal: ReactNode }) {
  const [seed, setSeed] = useState(1);
  const patch = (p: Partial<Question>) => onChange({ ...q, ...p });
  const a = q.answer;
  const setAnswer = (x: QuestionAnswer) => patch({ answer: x });
  const { defs, errors } = useMemo(() => parseVars(q.vars), [q.vars]);
  const names = defs.map((d) => d.name);
  const sample = useMemo(() => sampleVars(defs, rng(seed)), [defs, seed]);
  const problems = useMemo(() => questionProblems(q), [q]);
  const ex = useMemo(() => (problems.length ? null : makeExercise(step, seed)), [problems, step, seed]);
  const value = (e: string) => { const v = evalExpr(e, sample); return e.trim() && !Number.isNaN(v) ? `= ${brNum(v, 4)}` : ""; };

  const changeType = (t: QuestionAnswer["type"]) => {
    if (t === a.type) return;
    const first = a.type === "number" ? a.expr : a.type === "set" ? a.exprs[0] ?? "" : a.type === "point" ? a.x : "";
    setAnswer(t === "number" ? { type: "number", expr: first }
      : t === "set" ? { type: "set", exprs: first ? [first] : [] }
      : t === "point" ? { type: "point", x: first, y: "" }
      : t === "open" ? { type: "open", tex: first }
      : { type: "choice", options: ["", "", "", ""], correct: 0 });
  };

  return (
    <div className="ed-question">
      <MathArea label="Enunciado" value={q.prompt.join("\n")} onChange={(v) => patch({ prompt: v.split("\n") })} rows={3} vars={names} scope={sample}
        placeholder="Ex.: Qual é a área de um círculo de raio [[r]] cm?" />

      <div className="ed-field">
        <span>Números sorteados (opcional, uma variável por linha)</span>
        <textarea className="ed-mono" rows={Math.max(2, (q.vars ?? "").split("\n").length)} value={q.vars ?? ""} spellCheck={false}
          placeholder={"r = 2..9\nb = -5..5 ≠ 0\nk = {2; 3; 5}\nc = 2*r"}
          onChange={(e) => patch({ vars: e.target.value })} />
        <div className="ed-hint">
          <code>a = 1..9</code> sorteia um inteiro, <code>passo 0,5</code> muda o passo, <code>≠ 0</code> evita o zero,
          <code> {"{2; 3; 5}"}</code> escolhe da lista e <code>c = a*b</code> calcula. No texto, use <code>[[a]]</code>,
          <code> [[2*a]]</code> ou <code>[[+b]]</code> (com sinal, para montar expressões como $x [[+b]]$).
        </div>
        {errors.map((e) => <div key={e} className="ed-err"><CircleAlert size={13} /> {e}</div>)}
        {defs.length > 0 && !errors.length && (
          <div className="ed-sample">
            <Dices size={13} /> Exemplo: {defs.map((d) => `${d.name} = ${Number.isNaN(sample[d.name]) ? "?" : brNum(sample[d.name], 4)}`).join(" · ")}
            <button className="btn small ghost" onClick={() => setSeed((s) => s + 1)}>Sortear</button>
          </div>
        )}
      </div>

      <div className="ed-field">
        <span>Resposta</span>
        <div className="ed-seg small">
          {ANSWER_TYPES.map((t) => <button key={t.id} className={a.type === t.id ? "on" : ""} onClick={() => changeType(t.id)}>{t.label}</button>)}
        </div>
        {a.type === "number" && (
          <div className="ed-answer">
            <input className="ed-mono" value={a.expr} placeholder="Ex.: π·r²   ou   2√3   ou   3/4" onChange={(e) => setAnswer({ ...a, expr: e.target.value })} />
            <span className="ed-val">{value(a.expr)}</span>
          </div>
        )}
        {a.type === "set" && (
          <div className="ed-answer">
            <input className="ed-mono" value={a.exprs.join("; ")} placeholder="Ex.: -2; 3   (em qualquer ordem)" onChange={(e) => setAnswer({ type: "set", exprs: e.target.value.split(";").map((x) => x.trim()) })} />
            <span className="ed-val">{a.exprs.filter((x) => x.trim()).map((x) => value(x).replace("= ", "")).join("; ")}</span>
          </div>
        )}
        {a.type === "point" && (
          <div className="ed-answer two">
            <label>x <input className="ed-mono" value={a.x} onChange={(e) => setAnswer({ ...a, x: e.target.value })} /></label>
            <label>y <input className="ed-mono" value={a.y} onChange={(e) => setAnswer({ ...a, y: e.target.value })} /></label>
            <span className="ed-val">{a.x && a.y ? `(${value(a.x).replace("= ", "")}; ${value(a.y).replace("= ", "")})` : ""}</span>
          </div>
        )}
        {a.type === "open" && (
          <div className="ed-answer">
            <input className="ed-mono" value={a.tex ?? ""} placeholder="Resultado final em LaTeX (opcional), ex.: x = \\frac{3}{2}" onChange={(e) => setAnswer({ type: "open", tex: e.target.value })} />
            <span className="ed-val">o aluno resolve, vê a resolução e marca se acertou</span>
          </div>
        )}
        {a.type === "choice" && (
          <div className="ed-options">
            {a.options.map((o, i) => (
              <div key={i} className={`ed-option ${a.correct === i ? "right" : ""}`}>
                <button className="ed-letter" title="Marcar como correta" onClick={() => setAnswer({ ...a, correct: i })}>{a.correct === i ? <Check size={13} /> : String.fromCharCode(65 + i)}</button>
                <input value={o} placeholder={`Alternativa ${String.fromCharCode(65 + i)} (fórmulas entre $)`} onChange={(e) => setAnswer({ ...a, options: a.options.map((x, k) => (k === i ? e.target.value : x)) })} />
                {a.options.length > 2 && (
                  <button className="icon-btn" title="Remover" onClick={() => setAnswer({ ...a, options: a.options.filter((_, k) => k !== i), correct: a.correct > i ? a.correct - 1 : a.correct === i ? 0 : a.correct })}><X size={13} /></button>
                )}
              </div>
            ))}
            {a.options.length < 5 && <button className="btn small ghost" onClick={() => setAnswer({ ...a, options: [...a.options, ""] })}><Plus size={13} /> Alternativa</button>}
            <div className="ed-hint">Clique na letra para marcar a correta.</div>
          </div>
        )}
        {a.type !== "choice" && (
          <div className="ed-hint">
            Escreva a conta na notação do app (√, π, ², frações e as variáveis sorteadas). O aluno pode responder 2√3, 3,46 ou 12/5: o app aceita valores equivalentes.
          </div>
        )}
      </div>

      <Field label="Dica (opcional)">
        <input value={q.hint ?? ""} placeholder="Ex.: Lembre que a área do círculo é $\pi r^2$." onChange={(e) => patch({ hint: e.target.value })} />
      </Field>
      <MathArea label="Resolução (um passo por linha)" value={q.solution.join("\n")} onChange={(v) => patch({ solution: v.split("\n") })} rows={3} vars={names} scope={sample}
        placeholder="Ex.: $A = \pi \cdot [[r]]^2 = [[r^2]]\pi$ cm²" />

      {reveal}

      {problems.length > 0 ? (
        <div className="ed-problems">{problems.map((p) => <div key={p}><CircleAlert size={13} /> {p}</div>)}</div>
      ) : ex && <Preview ex={ex} onReroll={defs.some((d) => d.kind !== "formula") ? () => setSeed((s) => s + 1) : undefined} />}
    </div>
  );
}

/** Como o aluno vê o exercício (com a resposta, para o professor conferir). */
function Preview({ ex, onReroll }: { ex: Exercise; onReroll?: () => void }) {
  const a = ex.answer;
  const answer = a.type === "choice" ? `alternativa ${String.fromCharCode(65 + a.correct)}`
    : a.type === "number" ? brNum(a.value, 4)
    : a.type === "set" ? a.values.map((v) => brNum(v, 4)).join("; ")
    : a.type === "open" ? `discursiva${a.tex ? ` (${a.tex})` : ""}`
    : `(${brNum(a.x, 4)}; ${brNum(a.y, 4)})`;
  return (
    <div className="ed-preview-ex">
      <div className="ed-pv-head">
        <span><Eye size={13} /> Como o aluno vê</span>
        {onReroll && <button className="btn small ghost" onClick={onReroll}><Dices size={13} /> Outros números</button>}
      </div>
      {ex.prompt.filter((p) => p.trim()).map((p, i) => <p key={i}><Rich text={p} /></p>)}
      {a.type === "choice" && (
        <ol className="ed-pv-choices">
          {a.options.map((o, i) => <li key={i} className={i === a.correct ? "right" : ""}><b>{String.fromCharCode(65 + i)}</b> <Rich text={o} /></li>)}
        </ol>
      )}
      <div className="ed-pv-answer"><Check size={13} /> Resposta: {answer}</div>
      {ex.hint && <div className="ed-pv-hint"><Lightbulb size={13} /> <Rich text={ex.hint} /></div>}
    </div>
  );
}
