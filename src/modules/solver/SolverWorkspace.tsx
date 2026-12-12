import katex from "katex";
import {
  AlertTriangle, Check, ChevronDown, ChevronLeft, ChevronRight, Clapperboard, ClipboardCopy, ExternalLink, Grid3x3, Home, Pause, Play,
  RotateCcw, SkipBack, Sparkles, Wand2, X,
} from "lucide-react";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Popover } from "../../components/Popover";
import { pan, toScreenX, toScreenY, toMathX, toMathY, zoomAt, type Viewport } from "../../plot/viewport";
import { isObj, useDocument } from "../../shell/documents";
import { openExternal } from "../../shell/openExternal";
import { inkColor, withStyle } from "../../shell/exportStyles";
import { ModuleActive, TopbarActions } from "../../shell/TopbarActions";
import { handleSolverCommands, publishSolver, requestVideo } from "../../shell/video/lessonBus";
import { dist, type Vec } from "../geometry/model";
import { Rich } from "../lesson/LessonMode";
import { drawSolver } from "./draw";
import { bounds, colorOf, resolveScript, runAllChecks, unresolved, type CheckResult } from "./engine";
import { SOLVED_EXAMPLES } from "./examples";
import { buildFixRequest, buildRequest } from "./prompt";
import { extractJson, ScriptError, validateScript, type SolutionScript } from "./script";
import "./solver.css";

/** Duração da animação de cada objeto e intervalo entre objetos do mesmo passo (s). */
const DUR = 0.9;
const STAGGER = 0.45;
const CLAUDE_URL = "https://claude.ai/new";

const now = () => performance.now() / 1000;

/** Objetos visíveis em cada passo (o índice steps.length é a tela da resposta). */
function visibleAt(script: SolutionScript, index: number): Set<string> {
  const revealed = new Set(script.steps.flatMap((s) => s.show ?? []));
  const vis = new Set(script.objects.map((o) => o.id).filter((id) => !revealed.has(id)));
  const last = Math.min(index, script.steps.length - 1);
  for (let i = 0; i <= last; i++) {
    for (const id of script.steps[i].hide ?? []) vis.delete(id);
    for (const id of script.steps[i].show ?? []) vis.add(id);
  }
  return vis;
}

function DisplayTex({ tex }: { tex: string }) {
  const html = useMemo(() => {
    try { return katex.renderToString(tex, { throwOnError: false, displayMode: true }); } catch { return tex; }
  }, [tex]);
  return <div className="sv-formula-tex" dangerouslySetInnerHTML={{ __html: html }} />;
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Alguns ambientes bloqueiam a área de transferência: cai no método antigo
    const ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export function SolverWorkspace() {
  const isActive = useContext(ModuleActive);
  const [script, setScript] = useState<SolutionScript>(SOLVED_EXAMPLES[0]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [moved, setMoved] = useState<Record<string, Vec>>({});
  const [mode, setMode] = useState<"solve" | "new">("solve");
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [grid, setGrid] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [viewport, setViewport] = useState<Viewport>({ cx: 4, cy: 2, scale: 50, width: 800, height: 600 });

  // Novo exercício (copiar e colar pelo claude.ai)
  const [statement, setStatement] = useState("");
  const [reply, setReply] = useState("");
  const [problems, setProblems] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const shapes = useMemo(() => resolveScript(script.objects, moved), [script, moved]);
  /** Conferências sempre na figura original (com os dados do enunciado). */
  const original = useMemo(() => resolveScript(script.objects), [script]);
  const checks = useMemo(() => runAllChecks(script, original), [script, original]);
  const missing = useMemo(() => unresolved(script, original), [script, original]);
  const failed = useMemo(() => checks.flat().filter((c) => !c.ok), [checks]);

  const total = script.steps.length; // índice total = tela da resposta
  // index -1 = tela do enunciado (só a figura dada; usada no vídeo antes do passo 1)
  const step = index >= 0 && index < total ? script.steps[index] : null;
  const visible = useMemo(() => visibleAt(script, index), [script, index]);
  const focus = useMemo(() => new Set(step?.focus ?? []), [step]);

  const flash = (t: string) => { setToast(t); window.setTimeout(() => setToast((x) => (x === t ? null : x)), 2600); };

  // ---------- Animação de entrada dos objetos ----------
  const starts = useRef(new Map<string, number>());
  const prevVisible = useRef<Set<string>>(new Set());
  useEffect(() => {
    const t0 = now();
    const order = step?.show ?? [];
    let j = 0;
    const next = new Map<string, number>();
    const fresh = [...visible].filter((id) => !prevVisible.current.has(id));
    // Os que aparecem neste passo seguem a ordem de "show"; os demais entram juntos no começo
    fresh.sort((a, b) => (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999));
    for (const id of visible) next.set(id, starts.current.get(id) ?? -1e9);
    for (const id of fresh) next.set(id, t0 + (order.includes(id) ? STAGGER * j++ : 0));
    starts.current = next;
    prevVisible.current = visible;
  }, [visible, step]);

  // Ao trocar de roteiro, tudo recomeça (a figura do enunciado é desenhada aos poucos)
  const fitRef = useRef<() => void>(() => {});
  const userView = useRef(false);
  const loadScript = useCallback((s: SolutionScript, at = 0) => {
    prevVisible.current = new Set();
    starts.current = new Map();
    setScript(s); setIndex(Math.max(0, Math.min(s.steps.length, at))); setMoved({}); setPlaying(false); setMode("solve");
    userView.current = false;
    requestAnimationFrame(() => fitRef.current());
  }, []);

  // ---------- Vista ----------
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setViewport((v) => ({ ...v, width: e.contentRect.width, height: e.contentRect.height })));
    ro.observe(wrapRef.current!);
    return () => ro.disconnect();
  }, []);

  const fit = useCallback(() => {
    setViewport((v) => {
      const b = bounds(original);
      if (!b || !v.width) return v;
      const w = Math.max(b.x1 - b.x0, 1), h = Math.max(b.y1 - b.y0, 1);
      // Folga embaixo para a fórmula e os controles, em cima para o título
      const scale = Math.min((v.width - 120) / w, (v.height - 260) / h);
      return { ...v, scale, cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2 - 40 / scale };
    });
  }, [original]);
  fitRef.current = fit;
  // Enquadra sozinho enquanto o aluno não mexer na vista (a aba começa escondida, com tamanho zero)
  useEffect(() => {
    if (!userView.current && viewport.width > 0 && viewport.height > 0) fit();
  }, [viewport.width, viewport.height, fit]);

  // ---------- Laço de desenho ----------
  const stateRef = useRef({ viewport, shapes, focus, hovered, grid, script });
  stateRef.current = { viewport, shapes, focus, hovered, grid, script };
  useEffect(() => {
    if (!isActive) return;
    let raf = 0;
    const frame = () => {
      const { viewport: v, shapes: sh, focus: fo, hovered: hv, grid: gr, script: sc } = stateRef.current;
      const canvas = canvasRef.current;
      if (canvas && v.width && v.height) {
        const dpr = window.devicePixelRatio || 1;
        const W = Math.round(v.width * dpr), H = Math.round(v.height * dpr);
        if (canvas.width !== W || canvas.height !== H) {
          canvas.width = W; canvas.height = H;
          canvas.style.width = `${v.width}px`; canvas.style.height = `${v.height}px`;
        }
        const ctx = canvas.getContext("2d")!;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const t = now();
        const reveal = new Map<string, number>();
        for (const [id, s] of starts.current) reveal.set(id, Math.max(0, Math.min(1, (t - s) / DUR)));
        drawSolver(ctx, v, { objects: sc.objects, shapes: sh, reveal, focus: fo, time: t, hovered: hv, showGrid: gr, showAxes: gr });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [isActive]);

  // ---------- Vídeo para Reels/Shorts ----------
  // Publica a questão aberta para o gravador montar legendas e conduzir os passos sozinho
  useEffect(() => {
    if (!isActive || mode !== "solve") { publishSolver(null); return; }
    publishSolver({
      title: script.title, source: script.source, statement: script.statement, choices: script.choices,
      steps: script.steps.map((st) => ({ title: st.title, text: st.text, formula: st.formula, anim: (st.show?.length ?? 0) * STAGGER + DUR })),
      answer: script.answer.text, index,
    });
  }, [isActive, mode, script, index]);
  useEffect(() => () => publishSolver(null), []);
  useEffect(() => {
    if (!isActive) return;
    handleSolverCommands((c) => {
      if (c.type !== "goto") return;
      setPlaying(false); setMode("solve");
      if (c.index < 0) {
        // Volta ao enunciado: a figura dada é desenhada de novo, do zero
        const base = visibleAt(script, -1), t0 = now();
        prevVisible.current = base;
        starts.current = new Map([...base].map((id) => [id, t0]));
      }
      setIndex(Math.max(-1, Math.min(total, c.index)));
    });
    return () => handleSolverCommands(null);
  }, [isActive, total, script]);

  // ---------- Reprodução automática ----------
  useEffect(() => {
    if (!playing) return;
    if (index >= total) { setPlaying(false); return; }
    const anim = (step?.show?.length ?? 0) * STAGGER + DUR;
    const words = (step?.text.join(" ").length ?? 0) / 18; // ~18 caracteres por segundo
    const id = window.setTimeout(() => setIndex((i) => Math.min(total, i + 1)), (anim + Math.max(3, Math.min(12, words))) * 1000);
    return () => window.clearTimeout(id);
  }, [playing, index, total, step]);

  const go = (i: number) => { setIndex(Math.max(0, Math.min(total, i))); };

  // Atalhos: setas e espaço
  useEffect(() => {
    if (!isActive || mode !== "solve") return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") { setIndex((i) => Math.min(total, i + 1)); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { setIndex((i) => Math.max(0, i - 1)); e.preventDefault(); }
      else if (e.key === " ") { setPlaying((p) => !p); e.preventDefault(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isActive, mode, total]);

  // ---------- Mouse: arrastar pontos livres, mover e ampliar a vista ----------
  const drag = useRef<{ kind: "pan" | "point"; id?: string; x: number; y: number } | null>(null);
  const hitFree = (px: number, py: number): string | null => {
    let best: string | null = null, bd = 13;
    for (const o of script.objects) {
      if (!o.free || o.type !== "point" || !visible.has(o.id)) continue;
      const s = shapes.get(o.id);
      if (s?.kind !== "point") continue;
      const d = dist({ x: toScreenX(viewport, s.p.x), y: toScreenY(viewport, s.p.y) }, { x: px, y: py });
      if (d < bd) { bd = d; best = o.id; }
    }
    return best;
  };
  const local = (e: React.PointerEvent | React.WheelEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onDown = (e: React.PointerEvent) => {
    const m = local(e);
    const id = hitFree(m.x, m.y);
    drag.current = id ? { kind: "point", id, ...m } : { kind: "pan", ...m };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const m = local(e);
    const d = drag.current;
    if (!d) { setHovered(hitFree(m.x, m.y)); return; }
    if (d.kind === "pan") { userView.current = true; setViewport((v) => pan(v, m.x - d.x, m.y - d.y)); drag.current = { ...d, ...m }; }
    else setMoved((mv) => ({ ...mv, [d.id!]: { x: toMathX(viewport, m.x), y: toMathY(viewport, m.y) } }));
  };
  const onUp = () => { drag.current = null; };
  const onWheel = (e: React.WheelEvent) => {
    const m = local(e);
    userView.current = true;
    setViewport((v) => zoomAt(v, m.x, m.y, Math.exp(-e.deltaY * 0.0015)));
  };

  // ---------- Novo exercício ----------
  const copyRequest = async () => {
    const ok = await copyText(buildRequest(statement));
    flash(ok ? "Pedido copiado. Cole no claude.ai (pode anexar a foto da questão)." : "Não consegui copiar. Tente de novo.");
  };
  const build = () => {
    setProblems([]);
    try {
      const s = validateScript(extractJson(reply));
      loadScript(s);
      setReply("");
    } catch (e) {
      const msg = e instanceof ScriptError ? e.message : `Erro inesperado: ${(e as Error).message}`;
      setProblems(msg.split("\n"));
    }
  };
  const copyFix = async () => {
    const ok = await copyText(buildFixRequest(problems.length ? problems : missing.map((id) => `O objeto "${id}" não pôde ser construído (dados impossíveis ou referência errada).`), failed));
    flash(ok ? "Pedido de correção copiado. Cole na mesma conversa do claude.ai." : "Não consegui copiar.");
  };

  // ---------- Salvar / exportar ----------
  useDocument("solver", {
    suggestedName: () => script.title.toLowerCase().normalize("NFD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 40) || "resolucao",
    serialize: () => ({ script }),
    load: (data) => {
      if (!isObj(data)) throw new Error("O arquivo do resolvedor está incompleto.");
      // "step": abre num passo (roteiros do modo aula acompanham a resolução passo a passo).
      // Se o roteiro já está aberto, só troca de passo, sem redesenhar a figura do começo.
      const at = typeof data.step === "number" ? data.step : 0;
      if (typeof data.step === "number" && JSON.stringify(data.script) === JSON.stringify(script)) {
        setPlaying(false); setMode("solve"); go(at);
        return;
      }
      try { loadScript(validateScript(data.script), at); } catch (e) { throw new Error(`Roteiro inválido: ${(e as Error).message}`); }
    },
    imageSize: () => ({ width: viewport.width, height: viewport.height }),
    paintFrame: (ctx, w, h, o) => withStyle(o.style, () => {
      // Enquadra a figura inteira (com o que ainda vai aparecer) na caixa do vídeo, com traços e rótulos maiores
      const k = 1.7 * o.unit, vw = w / k, vh = h / k;
      const b = bounds(original);
      let v: Viewport = { ...viewport, width: vw, height: vh };
      if (b) {
        const bw = Math.max(b.x1 - b.x0, 1), bh = Math.max(b.y1 - b.y0, 1);
        const scale = Math.min((vw - 70) / bw, (vh - 70) / bh);
        v = { width: vw, height: vh, scale, cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2 };
      }
      const t = now();
      const reveal = new Map<string, number>();
      for (const [id, st] of starts.current) reveal.set(id, Math.max(0, Math.min(1, (t - st) / DUR)));
      ctx.save();
      ctx.scale(k, k);
      drawSolver(ctx, v, {
        objects: script.objects.map((x, i) => ({ ...x, color: inkColor(o.style, colorOf(x, [1, 2, 4, 5, 6][i % 5])) })),
        shapes: original, reveal, focus, time: t, hovered: null, showGrid: grid, showAxes: grid,
      });
      ctx.restore();
    }),
    paint: (ctx, o) => withStyle(o.style, () =>
      drawSolver(ctx, viewport, {
        objects: script.objects.map((x, i) => ({ ...x, color: inkColor(o.style, colorOf(x, [1, 2, 4, 5, 6][i % 5])) })),
        shapes, reveal: new Map([...visible].map((id) => [id, 1])), focus, time: 0, hovered: null, showGrid: grid, showAxes: grid,
      }),
    ),
  });

  const stepChecks = (i: number): CheckResult[] => checks[i] ?? [];
  const answerCheck = checks[total]?.[0];
  const movedAny = Object.keys(moved).length > 0;

  return (
    <>
      <TopbarActions>
        <div className="anchor">
          <button className="btn" onClick={() => setExamplesOpen((o) => !o)}>
            <Sparkles size={15} /> Exemplos <ChevronDown size={14} />
          </button>
          <Popover open={examplesOpen} onClose={() => setExamplesOpen(false)} className="examples">
            {SOLVED_EXAMPLES.map((ex) => (
              <button key={ex.title} className="example" onClick={() => { loadScript(ex); setExamplesOpen(false); }}>
                <span className="ex-title">{ex.title}</span>
                <span className="ex-sub">{ex.source}</span>
              </button>
            ))}
          </Popover>
        </div>
        <button className={`btn ${mode === "new" ? "primary" : ""}`} onClick={() => setMode((m) => (m === "new" ? "solve" : "new"))}>
          <Wand2 size={15} /> Nova questão
        </button>
      </TopbarActions>

      <div className="workspace">
        <aside className="sidebar sv-side">
          {mode === "new" ? (
            <div className="sv-new">
              <div className="sv-new-head">
                <h2>Resolver uma questão nova</h2>
                <button className="icon-btn" title="Voltar" onClick={() => setMode("solve")}><X size={16} /></button>
              </div>
              <p className="sv-muted">
                O Claude resolve e monta o roteiro; o app desenha, anima e <b>confere a resposta medindo a figura</b>. Usa a sua conta do claude.ai, sem custo extra.
              </p>
              <ol className="sv-howto">
                <li>
                  <span className="sv-num">1</span>
                  <div>
                    <b>Escreva o enunciado</b> (ou deixe em branco e anexe a foto da questão no claude.ai).
                    <textarea
                      className="sv-text" rows={6} value={statement} onChange={(e) => setStatement(e.target.value)}
                      placeholder="Ex.: Num triângulo ABC, AB = 6, AC = 8 e o ângulo A mede 60°. Calcule o raio da circunferência circunscrita."
                    />
                  </div>
                </li>
                <li>
                  <span className="sv-num">2</span>
                  <div>
                    <b>Copie o pedido e cole numa conversa nova do claude.ai.</b>
                    <div className="sv-row">
                      <button className="btn primary" onClick={copyRequest}><ClipboardCopy size={15} /> Copiar pedido</button>
                      <button className="btn" onClick={() => openExternal(CLAUDE_URL)}><ExternalLink size={15} /> Abrir claude.ai</button>
                    </div>
                  </div>
                </li>
                <li>
                  <span className="sv-num">3</span>
                  <div>
                    <b>Cole aqui a resposta inteira do Claude.</b>
                    <textarea className="sv-text mono" rows={7} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="```json { ... } ```" />
                    <button className="btn primary sv-wide" disabled={!reply.trim()} onClick={build}><Play size={15} /> Montar a resolução</button>
                  </div>
                </li>
              </ol>
              {problems.length > 0 && (
                <div className="sv-alert">
                  <div className="sv-alert-head"><AlertTriangle size={15} /> O roteiro veio com problemas</div>
                  <ul>{problems.slice(0, 8).map((p) => <li key={p}>{p}</li>)}</ul>
                  <button className="btn small" onClick={copyFix}><ClipboardCopy size={14} /> Copiar pedido de correção</button>
                </div>
              )}
            </div>
          ) : (
            <div className="sv-solve">
              <div className="sv-head">
                {script.source && <span className="sv-source">{script.source}</span>}
                <h2>{script.title}</h2>
                <p className="sv-statement"><Rich text={script.statement} /></p>
                {script.choices && <ul className="sv-choices">{script.choices.map((c) => <li key={c}><Rich text={c} /></li>)}</ul>}
                {script.note && <p className="sv-note"><Rich text={script.note} /></p>}
              </div>

              {(failed.length > 0 || missing.length > 0) && (
                <div className="sv-alert">
                  <div className="sv-alert-head"><AlertTriangle size={15} /> A figura não confirma tudo</div>
                  <p>
                    {missing.length > 0 && <>Não foi possível construir: {missing.join(", ")}. </>}
                    {failed.length > 0 && <>{failed.length} {failed.length === 1 ? "afirmação não bate" : "afirmações não batem"} com a medida da figura. Confira antes de usar em aula.</>}
                  </p>
                  <button className="btn small" onClick={copyFix}><ClipboardCopy size={14} /> Copiar pedido de correção</button>
                </div>
              )}

              <ol className="sv-steps">
                {script.steps.map((s, i) => {
                  const cs = stepChecks(i);
                  const bad = cs.some((c) => !c.ok);
                  return (
                    <li key={i} className={`sv-step ${i === index ? "on" : ""} ${i < index ? "done" : ""}`}>
                      <button className="sv-step-head" onClick={() => go(i)}>
                        <span className={`sv-step-n ${bad ? "bad" : ""}`}>{i + 1}</span>
                        <span className="sv-step-title">{s.title}</span>
                      </button>
                      {i === index && (
                        <div className="sv-step-body">
                          {s.text.map((p, k) => <p key={k}><Rich text={p} /></p>)}
                          {cs.length > 0 && (
                            <div className="sv-checks">
                              {cs.map((c, k) => (
                                <span key={k} className={`sv-check ${c.ok ? "ok" : "bad"}`} title={`Medido na figura: ${c.check.expr} = ${Number.isFinite(c.measured) ? c.measured.toFixed(4) : "?"}`}>
                                  {c.ok ? <Check size={12} /> : <AlertTriangle size={12} />}
                                  {c.check.label ? <Rich text={c.check.label} /> : c.check.expr}
                                  <em>{c.ok ? "confere na figura" : `figura: ${Number.isFinite(c.measured) ? c.measured.toFixed(3) : "?"}`}</em>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
                <li className={`sv-step answer ${index === total ? "on" : ""}`}>
                  <button className="sv-step-head" onClick={() => go(total)}>
                    <span className="sv-step-n">✓</span>
                    <span className="sv-step-title">Resposta</span>
                  </button>
                  {index === total && (
                    <div className="sv-step-body">
                      <p className="sv-answer"><Rich text={script.answer.text} /></p>
                      {answerCheck && (
                        <span className={`sv-check ${answerCheck.ok ? "ok" : "bad"}`}>
                          {answerCheck.ok ? <Check size={12} /> : <AlertTriangle size={12} />}
                          <em>{answerCheck.ok ? "a resposta confere com a medida da figura" : "a resposta NÃO confere com a figura"}</em>
                        </span>
                      )}
                    </div>
                  )}
                </li>
              </ol>
            </div>
          )}
        </aside>

        <div className="canvas-wrap sv-canvas" ref={wrapRef}>
          <canvas
            ref={canvasRef}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={() => setHovered(null)} onWheel={onWheel}
            style={{ cursor: hovered ? "grab" : "default" }}
          />
          <div className="sv-top">
            <span className="sv-top-step">{index < 0 ? "Enunciado" : index < total ? `Passo ${index + 1} de ${total}` : "Resposta"}</span>
            <span className="sv-top-title">{step ? step.title : script.title}</span>
          </div>
          {(step?.formula || index === total) && (
            <div className="sv-formula" key={`${script.title}-${index}`}>
              {step?.formula ? <DisplayTex tex={step.formula} /> : <div className="sv-formula-answer"><Rich text={script.answer.text} /></div>}
            </div>
          )}
          <div className="sv-player">
            <button className="icon-btn" title="Do começo" onClick={() => { setPlaying(false); go(0); }}><SkipBack size={16} /></button>
            <button className="icon-btn" title="Passo anterior (←)" disabled={index === 0} onClick={() => go(index - 1)}><ChevronLeft size={18} /></button>
            <button className="sv-play" title="Reproduzir (espaço)" onClick={() => { if (index >= total) go(0); setPlaying((p) => !p); }}>
              {playing ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button className="icon-btn" title="Próximo passo (→)" disabled={index >= total} onClick={() => go(index + 1)}><ChevronRight size={18} /></button>
            <div className="sv-dots">
              {Array.from({ length: total + 1 }, (_, i) => (
                <button key={i} className={`sv-dot ${i === index ? "on" : ""} ${i < index ? "done" : ""}`} onClick={() => go(i)} title={i < total ? script.steps[i].title : "Resposta"} />
              ))}
            </div>
            <span className="sv-sep" />
            <button className={`icon-btn ${grid ? "on" : ""}`} title="Malha e eixos" onClick={() => setGrid((g) => !g)}><Grid3x3 size={16} /></button>
            <button className="icon-btn" title="Enquadrar a figura" onClick={fit}><Home size={16} /></button>
            <button className="btn small sv-video" title="Gerar um vídeo vertical (Reels, Shorts) com a resolução se desenhando passo a passo" onClick={() => requestVideo({ auto: true })}>
              <Clapperboard size={14} /> Gerar vídeo
            </button>
            {movedAny && <button className="icon-btn" title="Restaurar a figura do enunciado" onClick={() => setMoved({})}><RotateCcw size={16} /></button>}
          </div>
          {movedAny && <div className="sv-moved">Você mudou a figura: as relações gerais continuam valendo, mas os números do enunciado não. <button onClick={() => setMoved({})}>Restaurar</button></div>}
          {toast && <div className="sv-toast">{toast}</div>}
        </div>
      </div>
    </>
  );
}

