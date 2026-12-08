import {
  ArrowDownUp, ChartBellCurve, ChartColumn, ChevronDown, Coins, Dice5, Network, Pause, Play, Plus, RotateCcw, Shuffle,
  Sparkles, Table2, Trash2, TrendingUp, X, type LucideIcon,
} from "lucide-react";
import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MathTex } from "../../components/MathTex";
import { Popover } from "../../components/Popover";
import { bool, isObj, num, oneOf, str, useDocument } from "../../shell/documents";
import { inkColor, withStyle } from "../../shell/exportStyles";
import { ModuleActive, TopbarActions } from "../../shell/TopbarActions";
import { useSceneHandler } from "../lesson/scene";
import { Slider } from "../solids/labs/ui";
import { EXAMPLES, formatCats, parseDataset, type ChartKind, type Dataset } from "./data";
import { drawData, type DataOptions, type Layout } from "./draw";
import { identity, legendBox, makeTweener, type Pen } from "./kit";
import {
  addTrials, binomialRangeP, DEFAULT_SIM, landed, llnP, LLN_EVENTS, newRuntime, normalProb, SIM_LABEL, theory, tick,
  treeEventP, treeLeaves, type Mode, type NormRegion, type Runtime, type SimConfig, type SimKind,
} from "./sim";
import { drawSim, type SimHit } from "./simDraw";
import { br, classes, decimalsOf, fstr, ftex, gaussian, sturges, summarize, tex, valueTable, type Summary } from "./stats";
import "./stats.css";

const TILES: { id: Mode; label: string; icon: LucideIcon }[] = [
  { id: "analise", label: "Análise de dados", icon: ChartColumn },
  { id: "moedas", label: "Moedas", icon: Coins },
  { id: "dados", label: "Dados de jogar", icon: Dice5 },
  { id: "lgn", label: "Grandes números", icon: TrendingUp },
  { id: "arvore", label: "Árvore", icon: Network },
  { id: "binomial", label: "Binomial", icon: ChartColumn },
  { id: "normal", label: "Normal", icon: ChartBellCurve },
];

const DEFAULT_OPTS: DataOptions = {
  chart: "pontos", classes: 6, relative: false, polygon: false, box: true,
  mean: true, median: true, mode: false, sd: false, sdKind: "pop",
};

const SPEEDS = [1, 2, 4, 8, 15, 30, 60, 120, 250, 500];

const exampleData = (i: number): Dataset => ({ title: EXAMPLES[i].title, unit: EXAMPLES[i].unit, text: EXAMPLES[i].text });

export function StatsWorkspace() {
  const isActive = useContext(ModuleActive);
  const [mode, setMode] = useState<Mode>("analise");
  const [dataset, setDataset] = useState<Dataset>(() => exampleData(0));
  const [opts, setOpts] = useState<DataOptions>(DEFAULT_OPTS);
  const [cfg, setCfg] = useState<SimConfig>(DEFAULT_SIM);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(2);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [entry, setEntry] = useState<"lista" | "tabela">("lista");
  const [, setRefresh] = useState(0);
  const runtimes = useRef<Record<SimKind, Runtime>>({
    moedas: newRuntime(), dados: newRuntime(), lgn: newRuntime(), arvore: newRuntime(), binomial: newRuntime(), normal: newRuntime(),
  });
  const simKind: SimKind | null = mode === "analise" ? null : (mode as SimKind);
  const speed = SPEEDS[speedIdx];

  const parsed = useMemo(() => parseDataset(dataset.text), [dataset.text]);
  const values = parsed.kind === "num" ? parsed.values : [];
  const cats = parsed.kind === "cat" ? parsed.cats : null;
  const summary = useMemo(() => summarize(values), [values]);
  const chart: ChartKind = cats ? (opts.chart === "setores" ? "setores" : "barras") : opts.chart === "setores" ? "pontos" : opts.chart;
  const viewOpts = useMemo(() => ({ ...opts, chart }), [opts, chart]);

  const setValues = useCallback((vs: number[]) => setDataset((d) => ({ ...d, text: vs.map((v) => br(v, 4)).join("; ") })), []);
  const setOpt = <K extends keyof DataOptions>(k: K, v: DataOptions[K]) => setOpts((o) => ({ ...o, [k]: v }));
  const setSim = <K extends SimKind>(k: K, patch: Partial<SimConfig[K]>) => setCfg((c) => ({ ...c, [k]: { ...c[k], ...patch } }));

  // Mudou o que se sorteia: recomeça a contagem daquela simulação
  const keys: Record<SimKind, string> = {
    moedas: `${cfg.moedas.coins}|${cfg.moedas.p}`,
    dados: `${cfg.dados.dice}`,
    lgn: `${cfg.lgn.event}|${cfg.lgn.p}|${cfg.lgn.runs}`,
    arvore: `${cfg.arvore.red}|${cfg.arvore.blue}|${cfg.arvore.draws}|${cfg.arvore.replace}`,
    binomial: `${cfg.binomial.n}|${cfg.binomial.p}`,
    normal: `${cfg.normal.mu}|${cfg.normal.sigma}`,
  };
  const prevKeys = useRef(keys);
  useEffect(() => {
    // "__cena": a configuração veio do modo aula, que já preparou os lançamentos
    for (const k of Object.keys(keys) as SimKind[]) if (keys[k] !== prevKeys.current[k] && prevKeys.current[k] !== "__cena") runtimes.current[k] = newRuntime();
    prevKeys.current = keys;
  });

  const reset = () => { if (simKind) runtimes.current[simKind] = newRuntime(); setRefresh((r) => r + 1); };
  const burst = (n: number) => {
    if (!simKind) return;
    addTrials(runtimes.current[simKind], simKind, cfg, n, performance.now() / 1000, speed, n === 1);
    setRefresh((r) => r + 1);
  };

  // Atualiza os números do painel enquanto a simulação roda
  useEffect(() => {
    if (!simKind || !isActive) return;
    const id = window.setInterval(() => setRefresh((r) => r + 1), 200);
    return () => clearInterval(id);
  }, [simKind, isActive]);

  /* ---------- Desenho ---------- */
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(wrapRef.current!);
    return () => ro.disconnect();
  }, []);
  const tween = useMemo(() => makeTweener(), []);
  const paintTween = useMemo(() => ({ tw: makeTweener(), last: 0 }), []);
  const [drag, setDrag] = useState<{ i: number; removing: boolean; lock: { xMin: number; xMax: number } } | null>(null);
  const layoutRef = useRef<Layout | null>(null);
  const hitRef = useRef<SimHit>({});

  const render = (pen: Pen, legend: boolean, place?: { x: number; y: number; scale: number }) => {
    if (simKind) {
      const hit = drawSim(pen, simKind, cfg, runtimes.current[simKind]);
      if (legend) legendBox(pen, simLegend(simKind, cfg, runtimes.current[simKind]), place);
      return { hit, layout: null };
    }
    const layout = drawData(pen, {
      title: dataset.title, unit: dataset.unit, values, summary, cats,
      active: drag?.i ?? null, removing: !!drag?.removing, lock: drag?.lock,
    }, viewOpts);
    if (legend) legendBox(pen, dataLegend(summary, viewOpts, cats), place);
    return { hit: {}, layout };
  };
  const renderRef = useRef(render);
  renderRef.current = render;
  const playRef = useRef({ playing, speed, simKind, cfg });
  playRef.current = { playing, speed, simKind, cfg };

  useEffect(() => {
    if (!isActive) return;
    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const { playing: pl, speed: sp, simKind: k, cfg: c } = playRef.current;
      if (k) tick(runtimes.current[k], k, c, now / 1000, Math.min(0.1, dt), sp, pl);
      const canvas = canvasRef.current, wrap = wrapRef.current;
      if (canvas && wrap && wrap.clientWidth > 0) {
        const w = wrap.clientWidth, h = wrap.clientHeight, dpr = window.devicePixelRatio || 1;
        const W = Math.round(w * dpr), H = Math.round(h * dpr);
        if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; }
        const ctx = canvas.getContext("2d")!;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        tween.frame(dt);
        const r = renderRef.current({ ctx, w, h, ink: (x) => x, t: now / 1000, tw: tween }, false);
        layoutRef.current = r.layout;
        hitRef.current = r.hit;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [isActive, tween]);

  // Troca de tela: a vista começa do zero (sem animar de um gráfico para outro)
  useEffect(() => { tween.clear(); }, [mode, chart, tween]);

  /* ---------- Mouse ---------- */
  const local = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const normalDrag = useRef<"a" | "b" | null>(null);
  const [cursor, setCursor] = useState("default");

  const dotAt = (x: number, y: number) => {
    const L = layoutRef.current;
    if (!L) return null;
    let best: number | null = null, bd = Infinity;
    for (const d of L.dots) {
      const dd = Math.hypot(d.x - x, d.y - y);
      if (dd <= d.r + 5 && dd < bd) { best = d.i; bd = dd; }
    }
    return best;
  };
  const roundTo = (v: number) => {
    const d = Math.max(decimalsOf(values), 0);
    return Number(v.toFixed(d));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const { x, y } = local(e);
    if (simKind === "arvore") {
      const leaf = hitRef.current.leaves?.find((l) => x >= l.x && x <= l.x + l.w && y >= l.y && y <= l.y + l.h);
      if (leaf) {
        const ev = cfg.arvore.event.includes(leaf.key) ? cfg.arvore.event.filter((k) => k !== leaf.key) : [...cfg.arvore.event, leaf.key];
        setSim("arvore", { event: ev });
      }
      return;
    }
    if (simKind === "normal") {
      const n = hitRef.current.normal;
      if (!n) return;
      const which = n.bx !== null && Math.abs(x - n.bx) < Math.abs(x - n.ax) ? "b" : "a";
      const hx = which === "a" ? n.ax : n.bx!;
      if (Math.abs(x - hx) < 16 || y > n.axisY - 10) {
        normalDrag.current = which;
        (e.target as Element).setPointerCapture(e.pointerId);
        moveNormal(x);
      }
      return;
    }
    if (simKind || chart !== "pontos") return;
    const L = layoutRef.current;
    if (!L) return;
    const hit = dotAt(x, y);
    if (hit !== null) {
      setDrag({ i: hit, removing: false, lock: { xMin: L.xMin, xMax: L.xMax } });
      (e.target as Element).setPointerCapture(e.pointerId);
      return;
    }
    // Clique num espaço vazio: acrescenta um valor
    if (x >= L.x0 && x <= L.x1 && y >= L.top && y <= L.axisY + 10) {
      setValues([...values, roundTo(L.vx(x))]);
    }
  };

  const moveNormal = (x: number) => {
    const n = hitRef.current.normal;
    if (!n || !normalDrag.current) return;
    const step = cfg.normal.sigma >= 5 ? 0.5 : cfg.normal.sigma >= 0.5 ? 0.05 : 0.01;
    const v = Math.round(n.vx(x) / step) * step;
    setSim("normal", { [normalDrag.current]: Number(v.toFixed(2)) });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const { x, y } = local(e);
    if (normalDrag.current) { moveNormal(x); return; }
    if (drag) {
      const L = layoutRef.current;
      if (!L) return;
      const removing = y > L.axisY + 60 || y < L.top - 40 || x < L.x0 - 40 || x > L.x1 + 40;
      const v = roundTo(Math.max(L.xMin, Math.min(L.xMax, L.vx(x))));
      if (!removing && v !== values[drag.i]) setValues(values.map((old, i) => (i === drag.i ? v : old)));
      if (removing !== drag.removing) setDrag({ ...drag, removing });
      return;
    }
    let c = "default";
    if (simKind === "arvore") c = hitRef.current.leaves?.some((l) => x >= l.x && x <= l.x + l.w && y >= l.y && y <= l.y + l.h) ? "pointer" : "default";
    else if (simKind === "normal") {
      const n = hitRef.current.normal;
      if (n && (Math.abs(x - n.ax) < 16 || (n.bx !== null && Math.abs(x - n.bx) < 16))) c = "ew-resize";
    } else if (!simKind && chart === "pontos") c = dotAt(x, y) !== null ? "grab" : layoutRef.current && y <= layoutRef.current.axisY && y >= layoutRef.current.top ? "copy" : "default";
    if (c !== cursor) setCursor(c);
  };

  const onPointerUp = () => {
    normalDrag.current = null;
    if (drag) {
      if (drag.removing) setValues(values.filter((_, i) => i !== drag.i));
      setDrag(null);
    }
  };

  /* ---------- Modo aula ---------- */
  useSceneHandler("stats", (s) => {
    setPlaying(false);
    setExamplesOpen(false);
    const m: Mode = s.mode;
    setMode(m);
    if (s.data !== undefined) setDataset({ title: s.title ?? "Dados", unit: s.unit ?? "", text: s.data });
    setOpts({ ...DEFAULT_OPTS, ...(s.options ?? {}) });
    const next: SimConfig = { ...DEFAULT_SIM };
    for (const k of Object.keys(s.sim ?? {}) as SimKind[]) (next as unknown as Record<string, unknown>)[k] = { ...DEFAULT_SIM[k], ...(s.sim![k] as object) };
    setCfg(next);
    if (m !== "analise") {
      const k = m as SimKind;
      runtimes.current[k] = newRuntime();
      prevKeys.current = { ...prevKeys.current, [k]: "__cena" };
      // Pré-roda alguns lançamentos para a cena já começar com dados
      if (s.trials) addTrials(runtimes.current[k], k, next, s.trials, 0, 1, false);
      if (s.speed) setSpeedIdx(Math.max(0, SPEEDS.findIndex((v) => v >= s.speed!)));
      if (s.play) setPlaying(true);
    }
  });

  /* ---------- Salvar / abrir / exportar ---------- */
  useDocument("stats", {
    suggestedName: () => (mode === "analise" ? (dataset.title || "estatistica").toLowerCase().replace(/[^a-z0-9à-ú]+/gi, "-") : `simulacao-${mode}`),
    serialize: () => ({ mode, dataset, options: opts, sim: cfg }),
    load: (data) => {
      if (!isObj(data)) throw new Error("O arquivo de estatística está incompleto.");
      const ds = isObj(data.dataset) ? data.dataset : {};
      const o = isObj(data.options) ? data.options : {};
      const sim = isObj(data.sim) ? data.sim : {};
      setPlaying(false);
      setMode(oneOf(data.mode, ["analise", "moedas", "dados", "lgn", "arvore", "binomial", "normal"] as const, "analise"));
      setDataset({ title: str(ds.title, "Dados"), unit: str(ds.unit, ""), text: str(ds.text, "") });
      setOpts({
        chart: oneOf(o.chart, ["histograma", "barras", "pontos", "setores"] as const, "pontos"),
        classes: Math.round(Math.max(2, Math.min(20, num(o.classes, 6)))),
        relative: bool(o.relative, false), polygon: bool(o.polygon, false), box: bool(o.box, true),
        mean: bool(o.mean, true), median: bool(o.median, true), mode: bool(o.mode, false), sd: bool(o.sd, false),
        sdKind: oneOf(o.sdKind, ["pop", "amostra"] as const, "pop"),
      });
      setCfg(loadSim(sim));
      for (const k of Object.keys(runtimes.current) as SimKind[]) runtimes.current[k] = newRuntime();
    },
    imageSize: () => ({ width: size.w, height: size.h }),
    hasLegend: true,
    paint: (ctx, o) => withStyle(o.style, () => {
      // Vídeo: chamadas seguidas animam as transições; exportação isolada desenha o estado final
      const now = performance.now() / 1000;
      paintTween.tw.frame(now - paintTween.last < 0.5 ? now - paintTween.last : 10);
      paintTween.last = now;
      // No vídeo vertical só parte da tela aparece: o gráfico é redesenhado para caber nessa parte
      let w = size.w, h = size.h, place = o.legendPlacement;
      if (place && typeof ctx.getTransform === "function") {
        const m = ctx.getTransform();
        const x0 = Math.max(0, -m.e / m.a), y0 = Math.max(0, -m.f / m.d);
        const x1 = Math.min(size.w, (ctx.canvas.width - m.e) / m.a), y1 = Math.min(size.h, (ctx.canvas.height - m.f) / m.d);
        if (x1 - x0 > 80 && y1 - y0 > 80 && (x1 - x0 < w - 1 || y1 - y0 < h - 1)) {
          ctx.translate(x0, y0);
          w = x1 - x0; h = y1 - y0;
          place = { ...place, x: place.x - x0, y: place.y - y0 };
        }
      }
      renderRef.current({ ctx, w, h, ink: (c) => inkColor(o.style, c), t: now, tw: o.style === "tela" ? paintTween.tw : identity }, o.legend, place);
    }),
  });


  return (
    <>
      <TopbarActions>
        {mode === "analise" && (
          <div className="anchor">
            <button className="btn" onClick={() => setExamplesOpen((o) => !o)}>
              <Sparkles size={15} /> Exemplos <ChevronDown size={14} />
            </button>
            <Popover open={examplesOpen} onClose={() => setExamplesOpen(false)} className="examples">
              {EXAMPLES.map((ex, i) => (
                <button key={ex.title} className="example" onClick={() => { setDataset(exampleData(i)); setOpt("chart", ex.chart); setExamplesOpen(false); setEntry("lista"); }}>
                  <span className="ex-title">{ex.title}</span>
                  <span className="ex-sub">{ex.subtitle}</span>
                </button>
              ))}
            </Popover>
          </div>
        )}
        {simKind && (
          <div className="st-player">
            <button className="sv-play" title={playing ? "Pausar (espaço)" : "Lançar sem parar (espaço)"} onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={18} /> : <Play size={18} />}
            </button>
            {simKind !== "lgn" && <button className="btn small" onClick={() => burst(1)}>+1</button>}
            <button className="btn small" onClick={() => burst(100)}>+100</button>
            <button className="btn small" onClick={() => burst(1000)}>+1000</button>
            <div className="sv-sep" />
            <span className="st-speed-label">{speed}/s</span>
            <input type="range" min={0} max={SPEEDS.length - 1} step={1} value={speedIdx} title="Velocidade (lançamentos por segundo)"
              style={{ ["--pct" as string]: `${(speedIdx / (SPEEDS.length - 1)) * 100}%` }} onChange={(e) => setSpeedIdx(Number(e.target.value))} />
            <div className="sv-sep" />
            <button className="icon-btn" title="Zerar" onClick={reset}><RotateCcw size={16} /></button>
          </div>
        )}
      </TopbarActions>

      <div className="workspace stats">
        <aside className="sidebar st-side">
          <div className="section-head"><h2>Explorar</h2></div>
          <div className="st-tiles">
            {TILES.map(({ id, label, icon: Icon }) => (
              <button key={id} className={`s-tile ${mode === id ? "on" : ""}`} onClick={() => { setMode(id); setPlaying(false); }}>
                <Icon size={18} /><span>{label}</span>
              </button>
            ))}
          </div>

          {mode === "analise" ? (
            <DataPanel
              dataset={dataset} setDataset={setDataset} parsed={parsed} summary={summary} values={values}
              opts={opts} chart={chart} setOpt={setOpt} entry={entry} setEntry={setEntry} setValues={setValues}
            />
          ) : (
            <SimPanel
              kind={simKind!} cfg={cfg} setSim={setSim} rt={runtimes.current[simKind!]}
            />
          )}
          <div className="sidebar-spacer" />
        </aside>

        <main className="stage st-stage">
          <div
            ref={wrapRef}
            className="st-canvas"
            style={{ cursor: drag ? "grabbing" : cursor }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <canvas ref={canvasRef} />
          </div>
          {!simKind && chart === "pontos" && !cats && (
            <div className="statusbar st-hintbar">
              <span className="muted">Arraste um ponto para mudar o valor · Clique no vazio para acrescentar · Arraste para fora para apagar</span>
            </div>
          )}
        </main>
      </div>
      <SpaceToPlay active={isActive && !!simKind} toggle={() => setPlaying((p) => !p)} />
    </>
  );
}

function SpaceToPlay({ active, toggle }: { active: boolean; toggle: () => void }) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      if (e.code === "Space") { e.preventDefault(); toggle(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, toggle]);
  return null;
}

/* ------------------------------------------------------------------ */
/* Painel da análise de dados                                          */
/* ------------------------------------------------------------------ */

function Check({ label, checked, onChange, color }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; color?: string }) {
  return (
    <label className="s-check st-check" style={color ? { ["--c" as string]: color } : undefined}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {color && <span className="st-dot" />}
      {label}
    </label>
  );
}

function DataPanel({ dataset, setDataset, parsed, summary, values, opts, chart, setOpt, entry, setEntry, setValues }: {
  dataset: Dataset; setDataset: (f: (d: Dataset) => Dataset) => void; parsed: ReturnType<typeof parseDataset>;
  summary: Summary | null; values: number[]; opts: DataOptions; chart: ChartKind;
  setOpt: <K extends keyof DataOptions>(k: K, v: DataOptions[K]) => void;
  entry: "lista" | "tabela"; setEntry: (e: "lista" | "tabela") => void; setValues: (v: number[]) => void;
}) {
  const cats = parsed.kind === "cat" ? parsed.cats : null;
  const n = cats ? cats.reduce((a, c) => a + c.count, 0) : values.length;
  const setText = (text: string) => setDataset((d) => ({ ...d, text }));
  const C = ["var(--palette-1)", "var(--palette-2)", "var(--palette-3)"];
  const sd = summary ? (opts.sdKind === "pop" ? summary.sdPop : summary.sdSample) : NaN;
  const variance = summary ? (opts.sdKind === "pop" ? summary.varPop : summary.varSample) : NaN;

  const randomData = () => {
    const mu = 5 + Math.round(Math.random() * 3), s = 1 + Math.random() * 1.2;
    setValues(Array.from({ length: 25 }, () => Math.max(0, Math.min(10, Math.round((mu + s * gaussian()) * 2) / 2))));
  };

  // Tabela de valores e frequências (edição)
  const rows = cats ? cats.map((c) => ({ key: c.label, label: c.label, f: c.count })) : valueTable(values).map((r) => ({ key: String(r.lo), label: br(r.lo, 4), f: r.f }));
  const commitRows = (next: { label: string; f: number }[]) => {
    if (cats) setText(formatCats(next.filter((r) => r.label.trim()).map((r) => ({ label: r.label.trim(), count: Math.max(0, Math.round(r.f)) }))));
    else setText(next.filter((r) => r.label.trim() && r.f > 0).map((r) => `${r.label.trim()}:${Math.round(r.f)}`).join("; "));
  };

  return (
    <>
      <div className="section-head"><h2>Dados</h2>
        <div className="l-switch st-entry">
          <button className={entry === "lista" ? "on" : ""} onClick={() => setEntry("lista")}>Lista</button>
          <button className={entry === "tabela" ? "on" : ""} onClick={() => setEntry("tabela")}><Table2 size={13} /> Tabela</button>
        </div>
      </div>
      <div className="st-block">
        <div className="st-row">
          <input className="st-input" value={dataset.title} placeholder="Nome (ex.: Notas da turma)" onChange={(e) => { const v = e.target.value; setDataset((d) => ({ ...d, title: v })); }} />
          <input className="st-input st-unit" value={dataset.unit} placeholder="unidade" onChange={(e) => { const v = e.target.value; setDataset((d) => ({ ...d, unit: v })); }} />
        </div>
        {entry === "lista" ? (
          <>
            <textarea
              className="sv-text st-data" rows={5} spellCheck={false} value={dataset.text}
              placeholder={"Números separados por ; ou espaço (7,5; 8; 6)\nRepetidos: 7:3 = três vezes o 7\nQualitativos: Ônibus: 12; Carro: 5"}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="st-parse">
              <span>{n ? `${n} ${cats ? "respostas em " + cats.length + " categorias" : n === 1 ? "valor" : "valores"}` : "Nenhum dado ainda"}</span>
              {parsed.bad.length > 0 && <span className="st-bad">Não entendi: {parsed.bad.slice(0, 3).join(", ")}</span>}
            </div>
          </>
        ) : (
          <TableEditor rows={rows} cats={!!cats} onCommit={commitRows} />
        )}
        <div className="st-actions">
          {!cats && <button className="btn small" title="Colocar em ordem crescente (rol)" onClick={() => setValues([...values].sort((a, b) => a - b))}><ArrowDownUp size={13} /> Ordenar</button>}
          <button className="btn small" title="Notas sorteadas de 0 a 10" onClick={randomData}><Shuffle size={13} /> Sortear</button>
          <button className="btn small ghost" onClick={() => setText("")}><Trash2 size={13} /> Limpar</button>
        </div>
      </div>

      <div className="section-head"><h2>Gráfico</h2></div>
      <div className="st-block">
        <div className="s-chips">
          {(cats ? (["barras", "setores"] as ChartKind[]) : (["pontos", "histograma", "barras"] as ChartKind[])).map((k) => (
            <button key={k} className={`s-chip ${chart === k ? "on" : ""}`} onClick={() => setOpt("chart", k)}>
              {{ pontos: "Pontos", histograma: "Histograma", barras: "Barras", setores: "Setores" }[k]}
            </button>
          ))}
        </div>
        {chart === "histograma" && (
          <>
            <Slider label="Número de classes" value={opts.classes} min={2} max={20} step={1} format={(v) => String(v)} onChange={(v) => setOpt("classes", v)} />
            <div className="st-hint">
              Amplitude de classe: <b>{br(classes(values, opts.classes).width)}</b> · {classes(values, opts.classes).rows.length} classes.
              Regra de Sturges: <button className="st-link" onClick={() => setOpt("classes", sturges(values.length))}>k ≈ {sturges(values.length)}</button>
            </div>
          </>
        )}
        {!cats && (
          <div className="st-checks">
            <Check label="Média" checked={opts.mean} onChange={(v) => setOpt("mean", v)} color={C[0]} />
            <Check label="Mediana" checked={opts.median} onChange={(v) => setOpt("median", v)} color={C[1]} />
            <Check label="Moda" checked={opts.mode} onChange={(v) => setOpt("mode", v)} color={C[2]} />
            <Check label="Média ± desvio" checked={opts.sd} onChange={(v) => setOpt("sd", v)} />
            <Check label="Boxplot" checked={opts.box} onChange={(v) => setOpt("box", v)} />
            {chart !== "pontos" && <Check label="Polígono de freq." checked={opts.polygon} onChange={(v) => setOpt("polygon", v)} />}
            {chart !== "pontos" && <Check label="Frequência em %" checked={opts.relative} onChange={(v) => setOpt("relative", v)} />}
          </div>
        )}
        {cats && <Check label="Frequência em %" checked={opts.relative} onChange={(v) => setOpt("relative", v)} />}
      </div>

      {summary && !cats && (
        <>
          <div className="section-head"><h2>Medidas</h2>
            <div className="l-switch st-entry" title="Variância e desvio padrão">
              <button className={opts.sdKind === "pop" ? "on" : ""} onClick={() => setOpt("sdKind", "pop")} title="Divide por n (população)">÷ n</button>
              <button className={opts.sdKind === "amostra" ? "on" : ""} onClick={() => setOpt("sdKind", "amostra")} title="Divide por n − 1 (amostra)">÷ (n − 1)</button>
            </div>
          </div>
          <div className="st-block">
            <div className="st-measures">
              <Measure label="Média" value={br(summary.mean, 3)} color={C[0]} />
              <Measure label="Mediana" value={br(summary.median, 3)} color={C[1]} />
              <Measure label="Moda" value={summary.modes.length ? summary.modes.map((m) => br(m)).join("; ") : "amodal"} color={C[2]} />
              <Measure label="Amplitude" value={br(summary.range, 3)} />
              <Measure label="Mínimo" value={br(summary.min, 3)} />
              <Measure label="Máximo" value={br(summary.max, 3)} />
              <Measure label="Q1" value={br(summary.q1, 3)} />
              <Measure label="Q3" value={br(summary.q3, 3)} />
              <Measure label="Interquartil" value={br(summary.iqr, 3)} />
              <Measure label="Variância" value={br(variance, 3)} />
              <Measure label="Desvio padrão" value={br(sd, 3)} />
              <Measure label="Coef. variação" value={summary.mean ? `${br((sd / Math.abs(summary.mean)) * 100, 1)}%` : "—"} />
            </div>
            <div className="st-formula"><MathTex tex={`\\bar{x} = \\dfrac{\\sum x_i}{n} = \\dfrac{${tex(summary.sum, 3)}}{${summary.n}} \\approx ${tex(summary.mean, 3)}`} /></div>
            <div className="st-formula"><MathTex tex={`${opts.sdKind === "pop" ? "\\sigma" : "s"} = \\sqrt{\\dfrac{\\sum (x_i - \\bar{x})^2}{${opts.sdKind === "pop" ? "n" : "n-1"}}} \\approx ${tex(sd, 3)}`} /></div>
            {summary.outliers.length > 0 && (
              <p className="st-hint">Valores atípicos (fora de Q1 − 1,5·AIQ e Q3 + 1,5·AIQ): <b>{summary.outliers.map((v) => br(v)).join("; ")}</b>. Compare a média com a mediana: a média é puxada pelo valor extremo.</p>
            )}
            <p className="st-hint">Quartis pelo método das metades (mediana da metade de baixo e da de cima).</p>
          </div>
        </>
      )}

      {n > 0 && (
        <>
          <div className="section-head"><h2>Tabela de frequências</h2></div>
          <FreqTable values={values} cats={cats} chart={chart} classesN={opts.classes} />
        </>
      )}
    </>
  );
}

function Measure({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="st-measure" style={color ? { ["--c" as string]: color } : undefined}>
      <span>{color && <i className="st-dot" />}{label}</span>
      <b>{value}</b>
    </div>
  );
}

function TableEditor({ rows, cats, onCommit }: { rows: { key: string; label: string; f: number }[]; cats: boolean; onCommit: (r: { label: string; f: number }[]) => void }) {
  const [draft, setDraft] = useState<{ label: string; f: string }[] | null>(null);
  const shown = draft ?? rows.map((r) => ({ label: r.label, f: String(r.f) }));
  const edit = (i: number, patch: Partial<{ label: string; f: string }>) => setDraft(shown.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const commit = (list = shown) => {
    onCommit(list.map((r) => ({ label: r.label, f: Number(r.f.replace(",", ".")) || 0 })));
    setDraft(null);
  };
  return (
    <div className="st-table-edit">
      <div className="st-te-head"><span>{cats ? "Categoria" : "Valor"}</span><span>Frequência</span><span /></div>
      {shown.map((r, i) => (
        <div key={i} className="st-te-row">
          <input value={r.label} onChange={(e) => edit(i, { label: e.target.value })} onBlur={() => commit()} onKeyDown={(e) => e.key === "Enter" && commit()} />
          <input value={r.f} inputMode="numeric" onChange={(e) => edit(i, { f: e.target.value })} onBlur={() => commit()} onKeyDown={(e) => e.key === "Enter" && commit()} />
          <button className="icon-btn" title="Apagar linha" onClick={() => commit(shown.filter((_, j) => j !== i))}><X size={14} /></button>
        </div>
      ))}
      <button className="add-row st-add" onClick={() => setDraft([...shown, { label: "", f: "1" }])}><Plus size={14} /> Linha</button>
    </div>
  );
}

function FreqTable({ values, cats, chart, classesN }: { values: number[]; cats: ReturnType<typeof parseDataset> extends infer _ ? { label: string; count: number }[] | null : never; chart: ChartKind; classesN: number }) {
  if (cats) {
    const total = cats.reduce((a, c) => a + c.count, 0);
    let acc = 0;
    return (
      <table className="st-table">
        <thead><tr><th>Categoria</th><th>f</th><th>fr</th><th>F</th></tr></thead>
        <tbody>{cats.map((c) => { acc += c.count; return <tr key={c.label}><td>{c.label}</td><td>{c.count}</td><td>{br((c.count / total) * 100, 1)}%</td><td>{acc}</td></tr>; })}</tbody>
        <tfoot><tr><td>Total</td><td>{total}</td><td>100%</td><td /></tr></tfoot>
      </table>
    );
  }
  const byClass = chart === "histograma";
  const rows = byClass ? classes(values, classesN).rows : valueTable(values);
  return (
    <table className="st-table">
      <thead><tr><th>{byClass ? "Classe" : "Valor"}</th><th>f</th><th>fr</th><th>F</th></tr></thead>
      <tbody>{rows.map((r) => (
        <tr key={r.lo}><td>{byClass ? `${br(r.lo)} ⊢ ${br(r.hi)}` : br(r.lo, 4)}</td><td>{r.f}</td><td>{br(r.fr * 100, 1)}%</td><td>{r.F}</td></tr>
      ))}</tbody>
      <tfoot><tr><td>Total</td><td>{values.length}</td><td>100%</td><td /></tr></tfoot>
    </table>
  );
}

/* ------------------------------------------------------------------ */
/* Painel das simulações                                               */
/* ------------------------------------------------------------------ */

function SimPanel({ kind, cfg, setSim, rt }: {
  kind: SimKind; cfg: SimConfig; setSim: <K extends SimKind>(k: K, p: Partial<SimConfig[K]>) => void; rt: Runtime;
}) {
  const total = kind === "lgn" ? rt.runs[0]?.n ?? 0 : kind === "normal" ? rt.samples.length : landed(rt);
  return (
    <>
      <div className="section-head"><h2>{SIM_LABEL[kind]}</h2><span className="hint">{total.toLocaleString("pt-BR")} {kind === "normal" ? "sorteios" : "lançamentos"}</span></div>
      {kind === "moedas" && <CoinPanel cfg={cfg} setSim={setSim} rt={rt} />}
      {kind === "dados" && <DicePanel cfg={cfg} setSim={setSim} rt={rt} />}
      {kind === "lgn" && <LlnPanel cfg={cfg} setSim={setSim} rt={rt} />}
      {kind === "arvore" && <TreePanel cfg={cfg} setSim={setSim} rt={rt} />}
      {kind === "binomial" && <BinomialPanel cfg={cfg} setSim={setSim} />}
      {kind === "normal" && <NormalPanel cfg={cfg} setSim={setSim} rt={rt} />}
    </>
  );
}

type PanelProps = { cfg: SimConfig; setSim: <K extends SimKind>(k: K, p: Partial<SimConfig[K]>) => void; rt: Runtime };

const pct = (v: number, d = 1) => (Number.isFinite(v) ? `${br(v * 100, d)}%` : "—");

function OutcomeTable({ labels, counts, probs }: { labels: string[]; counts: number[]; probs: number[] }) {
  const total = counts.reduce((a, b) => a + b, 0);
  return (
    <table className="st-table">
      <thead><tr><th>Resultado</th><th>f</th><th>fr</th><th>P</th></tr></thead>
      <tbody>{labels.map((l, i) => (
        <tr key={l}><td>{l}</td><td>{counts[i] ?? 0}</td><td>{total ? pct((counts[i] ?? 0) / total) : "—"}</td><td>{pct(probs[i])}</td></tr>
      ))}</tbody>
    </table>
  );
}

function CoinPanel({ cfg, setSim, rt }: PanelProps) {
  const c = cfg.moedas;
  const th = theory("moedas", cfg);
  const labels = th.map((_, k) => (c.coins === 1 ? (k ? "Cara" : "Coroa") : `${k} ${k === 1 ? "cara" : "caras"}`));
  // Uma moeda: cara primeiro, como no gráfico
  const order = c.coins === 1 ? [1, 0] : th.map((_, k) => k);
  return (
    <>
      <div className="st-block">
        <Slider label="Moedas por lançamento" value={c.coins} min={1} max={10} step={1} format={String} onChange={(v) => setSim("moedas", { coins: v })} />
        <Slider label="P(cara)" value={c.p} min={0.05} max={0.95} step={0.05} format={(v) => pct(v, 0)} onChange={(v) => setSim("moedas", { p: v })} />
        {c.p !== 0.5 && <button className="st-link" onClick={() => setSim("moedas", { p: 0.5 })}>Voltar à moeda honesta</button>}
        <p className="st-hint">
          {c.coins === 1
            ? "Em poucos lançamentos a frequência de cara varia muito. Com milhares, ela se aproxima de 50%."
            : `Com ${c.coins} moedas, o número de caras segue uma distribuição binomial: os resultados do meio são os mais prováveis, porque têm mais combinações.`}
        </p>
      </div>
      <div className="section-head"><h2>Frequências</h2></div>
      <OutcomeTable labels={order.map((k) => labels[k])} counts={order.map((k) => rt.counts[k] ?? 0)} probs={order.map((k) => th[k])} />
    </>
  );
}

function DicePanel({ cfg, setSim, rt }: PanelProps) {
  const d = cfg.dados.dice;
  const th = theory("dados", cfg);
  const sums = Array.from({ length: 5 * d + 1 }, (_, i) => i + d);
  return (
    <>
      <div className="st-block">
        <div className="s-chips">
          {[1, 2, 3].map((k) => <button key={k} className={`s-chip ${d === k ? "on" : ""}`} onClick={() => setSim("dados", { dice: k })}>{k} {k === 1 ? "dado" : "dados"}</button>)}
        </div>
        <p className="st-hint">
          {d === 1 ? "Cada face tem probabilidade 1/6 ≈ 16,7%." : d === 2
            ? "Com dois dados, a soma 7 é a mais provável: 6 dos 36 pares possíveis somam 7, e só 1 par soma 2 ou 12."
            : "Com três dados, as somas do meio (10 e 11) ficam ainda mais prováveis e o gráfico começa a lembrar um sino."}
        </p>
      </div>
      <div className="section-head"><h2>Frequências</h2></div>
      <OutcomeTable labels={sums.map(String)} counts={sums.map((s) => rt.counts[s] ?? 0)} probs={sums.map((s) => th[s])} />
    </>
  );
}

function LlnPanel({ cfg, setSim, rt }: PanelProps) {
  const c = cfg.lgn;
  const p = llnP(c);
  return (
    <div className="st-block">
      <div className="st-label">Evento observado</div>
      <div className="st-list">
        {LLN_EVENTS.map((e) => (
          <button key={e.id} className={`s-chip ${c.event === e.id ? "on" : ""}`} onClick={() => setSim("lgn", { event: e.id })}>
            {e.label}{e.id !== "custom" && ` (${pct(e.p)})`}
          </button>
        ))}
      </div>
      {c.event === "custom" && <Slider label="p" value={c.p} min={0.05} max={0.95} step={0.05} format={(v) => pct(v, 0)} onChange={(v) => setSim("lgn", { p: v })} />}
      <Slider label="Sequências ao mesmo tempo" value={c.runs} min={1} max={5} step={1} format={String} onChange={(v) => setSim("lgn", { runs: v })} />
      <Check label="Escala logarítmica no eixo das tentativas" checked={c.log} onChange={(v) => setSim("lgn", { log: v })} />
      <div className="st-measures">
        {rt.runs.slice(0, c.runs).map((r, i) => (
          <Measure key={i} label={`Sequência ${i + 1}`} value={r.n ? pct(r.hits / r.n) : "—"} color={["var(--palette-0)", "var(--palette-1)", "var(--palette-2)", "var(--palette-4)", "var(--palette-5)"][i]} />
        ))}
      </div>
      <p className="st-hint">
        Probabilidade do evento: <b>{pct(p)}</b>. No começo cada sequência oscila bastante; com muitas tentativas, todas se aproximam de {pct(p)}.
        A frequência relativa <b>tende</b> à probabilidade, mas nada garante o próximo resultado.
      </p>
    </div>
  );
}

function TreePanel({ cfg, setSim, rt }: PanelProps) {
  const c = cfg.arvore;
  const leaves = treeLeaves(c);
  const pe = treeEventP(c);
  const total = landed(rt);
  const presets: { label: string; keys: string[] }[] = [
    { label: "Mesma cor", keys: leaves.filter((l) => new Set(l.key).size === 1).map((l) => l.key) },
    { label: "Cores diferentes", keys: leaves.filter((l) => new Set(l.key).size > 1).map((l) => l.key) },
    { label: "Pelo menos uma vermelha", keys: leaves.filter((l) => l.key.includes("V")).map((l) => l.key) },
    { label: "Só vermelhas", keys: leaves.filter((l) => !l.key.includes("A")).map((l) => l.key) },
  ];
  const sel = new Set(c.event);
  const hits = leaves.reduce((s, l, i) => (sel.has(l.key) ? s + (rt.counts[i] ?? 0) : s), 0);
  return (
    <div className="st-block">
      <div className="l-row">
        <Slider label={<span style={{ color: "var(--palette-1)" }}>Vermelhas</span>} value={c.red} min={1} max={8} step={1} format={String} onChange={(v) => setSim("arvore", { red: v })} />
        <Slider label={<span style={{ color: "var(--palette-0)" }}>Azuis</span>} value={c.blue} min={1} max={8} step={1} format={String} onChange={(v) => setSim("arvore", { blue: v })} />
      </div>
      <div className="s-chips">
        {[2, 3].map((k) => <button key={k} className={`s-chip ${c.draws === k ? "on" : ""}`} onClick={() => setSim("arvore", { draws: k, event: [] })}>{k} retiradas</button>)}
      </div>
      <div className="s-chips">
        <button className={`s-chip ${!c.replace ? "on" : ""}`} onClick={() => setSim("arvore", { replace: false })}>Sem reposição</button>
        <button className={`s-chip ${c.replace ? "on" : ""}`} onClick={() => setSim("arvore", { replace: true })}>Com reposição</button>
      </div>
      <div className="st-label">Evento (ou clique nas folhas)</div>
      <div className="st-list">
        {presets.map((p) => {
          const on = p.keys.length === sel.size && p.keys.every((k) => sel.has(k));
          return <button key={p.label} className={`s-chip ${on ? "on" : ""}`} onClick={() => setSim("arvore", { event: p.keys })}>{p.label}</button>;
        })}
      </div>
      <div className="st-formula"><MathTex tex={`P(\\text{evento}) = ${leaves.filter((l) => sel.has(l.key)).map((l) => ftex(l.p)).join(" + ") || "0"}${sel.size > 1 ? ` = ${ftex(pe)}` : ""} \\approx ${tex((pe.n / pe.d) * 100, 1)}\\%`} /></div>
      {total > 0 && <p className="st-hint">Na simulação: <b>{hits}</b> de {total} ({pct(hits / total)}).</p>}
      <p className="st-hint">
        Ao longo de um caminho as probabilidades se <b>multiplicam</b> (princípio multiplicativo); caminhos diferentes do mesmo evento se <b>somam</b>.
        {!c.replace && " Sem reposição, a segunda retirada depende da primeira: a urna tem uma bola a menos."}
      </p>
      <p className="st-hint">Folhas: {leaves.map((l) => `${l.key} = ${fstr(l.p)}`).join(" · ")}</p>
    </div>
  );
}

function BinomialPanel({ cfg, setSim }: Omit<PanelProps, "rt">) {
  const c = cfg.binomial;
  const mu = c.n * c.p, sd = Math.sqrt(c.n * c.p * (1 - c.p));
  const set = (patch: Partial<typeof c>) => {
    const next = { ...c, ...patch };
    setSim("binomial", { ...patch, a: Math.min(next.a, next.n), b: Math.min(next.b, next.n) });
  };
  return (
    <div className="st-block">
      <Slider label={<><MathTex tex="n" /> <span className="s-var-label">tentativas</span></>} value={c.n} min={1} max={30} step={1} format={String} onChange={(v) => set({ n: v })} />
      <Slider label={<><MathTex tex="p" /> <span className="s-var-label">probabilidade de sucesso</span></>} value={c.p} min={0.01} max={0.99} step={0.01} format={(v) => br(v, 2)} onChange={(v) => set({ p: v })} />
      <div className="l-row">
        <Slider label="de" value={Math.min(c.a, c.b)} min={0} max={c.n} step={1} format={String} onChange={(v) => set({ a: v, b: Math.max(v, c.b) })} />
        <Slider label="até" value={Math.max(c.a, c.b)} min={0} max={c.n} step={1} format={String} onChange={(v) => set({ b: v, a: Math.min(v, c.a) })} />
      </div>
      <div className="st-formula"><MathTex tex={`P(X = k) = \\binom{${c.n}}{k} \\cdot ${tex(c.p)}^k \\cdot ${tex(1 - c.p)}^{${c.n} - k}`} /></div>
      <div className="st-measures">
        <Measure label={`P(${Math.min(c.a, c.b)} ≤ X ≤ ${Math.max(c.a, c.b)})`} value={pct(binomialRangeP(c), 2)} color="var(--palette-2)" />
        <Measure label="Média n·p" value={br(mu, 2)} color="var(--palette-1)" />
        <Measure label="Desvio padrão" value={br(sd, 3)} />
      </div>
      <Check label="Tábua de Galton" checked={c.galton} onChange={(v) => setSim("binomial", { galton: v })} />
      <Check label="Aproximação pela normal" checked={c.normal} onChange={(v) => setSim("binomial", { normal: v })} />
      <p className="st-hint">Cada bolinha faz {c.n} escolhas independentes. O número de vezes que ela vai para a direita é X, o número de sucessos.</p>
    </div>
  );
}

function NumInput({ label, value, onCommit, min }: { label: ReactNode; value: number; onCommit: (v: number) => void; min?: number }) {
  const [draft, setDraft] = useState<string | null>(null);
  useEffect(() => setDraft(null), [value]);
  const commit = () => {
    if (draft === null) return;
    const v = Number(draft.replace(",", ".").replace("−", "-"));
    if (draft.trim() && Number.isFinite(v) && (min === undefined || v >= min)) onCommit(v);
    setDraft(null);
  };
  return (
    <label className="st-num">
      <span>{label}</span>
      <input value={draft ?? br(value, 3)} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} />
    </label>
  );
}

const NORMAL_PRESETS = [
  { label: "Alturas", mu: 170, sigma: 8, unit: "cm" },
  { label: "Nota do ENEM", mu: 500, sigma: 100, unit: "pontos" },
  { label: "Padronizada", mu: 0, sigma: 1, unit: "" },
  { label: "QI", mu: 100, sigma: 15, unit: "" },
];

function NormalPanel({ cfg, setSim, rt }: PanelProps) {
  const c = cfg.normal;
  const step = c.sigma >= 5 ? 0.5 : c.sigma >= 0.5 ? 0.05 : 0.01;
  const lo = c.mu - 4 * c.sigma, hi = c.mu + 4 * c.sigma;
  const za = (c.a - c.mu) / c.sigma, zb = (c.b - c.mu) / c.sigma;
  const regions: { id: NormRegion; label: string }[] = [{ id: "entre", label: "Entre a e b" }, { id: "abaixo", label: "Abaixo de a" }, { id: "acima", label: "Acima de a" }];
  const N = rt.samples.length;
  return (
    <div className="st-block">
      <div className="st-list">
        {NORMAL_PRESETS.map((p) => (
          <button key={p.label} className={`s-chip ${c.mu === p.mu && c.sigma === p.sigma ? "on" : ""}`}
            onClick={() => setSim("normal", { mu: p.mu, sigma: p.sigma, unit: p.unit, a: p.mu - p.sigma, b: p.mu + p.sigma })}>{p.label}</button>
        ))}
      </div>
      <div className="st-row">
        <NumInput label={<MathTex tex="\mu" />} value={c.mu} onCommit={(v) => setSim("normal", { mu: v, a: v - c.sigma, b: v + c.sigma })} />
        <NumInput label={<MathTex tex="\sigma" />} value={c.sigma} min={0.0001} onCommit={(v) => v > 0 && setSim("normal", { sigma: v, a: c.mu - v, b: c.mu + v })} />
        <label className="st-num"><span>unidade</span><input value={c.unit} onChange={(e) => setSim("normal", { unit: e.target.value })} /></label>
      </div>
      <div className="s-chips">
        {regions.map((r) => <button key={r.id} className={`s-chip ${c.region === r.id ? "on" : ""}`} onClick={() => setSim("normal", { region: r.id })}>{r.label}</button>)}
      </div>
      <Slider label="a" value={Math.max(lo, Math.min(hi, c.a))} min={lo} max={hi} step={step} format={(v) => br(v, 2)} onChange={(v) => setSim("normal", { a: v })} />
      {c.region === "entre" && <Slider label="b" value={Math.max(lo, Math.min(hi, c.b))} min={lo} max={hi} step={step} format={(v) => br(v, 2)} onChange={(v) => setSim("normal", { b: v })} />}
      <div className="st-formula"><MathTex tex={`z = \\dfrac{x - \\mu}{\\sigma} \\quad z_a = ${tex(za)}${c.region === "entre" ? ` \\quad z_b = ${tex(zb)}` : ""}`} /></div>
      <div className="st-measures">
        <Measure label="Teórica" value={pct(normalProb(c), 2)} color="var(--palette-3)" />
        {N > 0 && <Measure label="Na amostra" value={pct(rt.samples.filter((v) => (c.region === "abaixo" ? v <= c.a : c.region === "acima" ? v >= c.a : v >= Math.min(c.a, c.b) && v <= Math.max(c.a, c.b))).length / N, 1)} />}
      </div>
      <Check label="Regra 68–95–99,7" checked={c.rule} onChange={(v) => setSim("normal", { rule: v })} />
      <p className="st-hint">Arraste as linhas a e b no gráfico. Aperte ▶ para sortear valores: o histograma deles vai tomando a forma do sino.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Legenda da exportação e do vídeo                                    */
/* ------------------------------------------------------------------ */

function dataLegend(s: Summary | null, o: DataOptions, cats: { label: string; count: number }[] | null) {
  if (cats) {
    const total = cats.reduce((a, c) => a + c.count, 0);
    return [{ text: `n = ${total}` }, ...cats.map((c, i) => ({ text: `${c.label}: ${c.count} (${br((c.count / total) * 100, 1)}%)`, color: inkSafe(i) }))];
  }
  if (!s) return [];
  const sd = o.sdKind === "pop" ? s.sdPop : s.sdSample;
  return [
    { text: `n = ${s.n}` },
    { text: `Média = ${br(s.mean, 2)}` },
    { text: `Mediana = ${br(s.median, 2)}` },
    { text: `Moda = ${s.modes.length ? s.modes.map((m) => br(m)).join("; ") : "amodal"}` },
    { text: `Desvio padrão = ${br(sd, 2)}` },
    { text: `Q1 = ${br(s.q1)} · Q3 = ${br(s.q3)}` },
  ];
}
const inkSafe = (i: number) => ["#7c9cff", "#ff6b8b", "#3ddc97", "#ffc145", "#4fd1e8", "#c084fc", "#ff8c42", "#d8dee9"][i % 8];

function simLegend(kind: SimKind, c: SimConfig, rt: Runtime) {
  const total = landed(rt);
  switch (kind) {
    case "moedas": return [{ text: `${total} lançamentos de ${c.moedas.coins} moeda(s)` }];
    case "dados": return [{ text: `${total} lançamentos de ${c.dados.dice} dado(s)` }];
    case "lgn": return [{ text: `p = ${pct(llnP(c.lgn))}` }, ...rt.runs.slice(0, c.lgn.runs).map((r, i) => ({ text: `Sequência ${i + 1}: ${r.n ? pct(r.hits / r.n) : "—"}` }))];
    case "arvore": { const p = treeEventP(c.arvore); return [{ text: `P(evento) = ${fstr(p)} ≈ ${pct(p.n / p.d)}` }, { text: `${total} simulações` }]; }
    case "binomial": return [{ text: `n = ${c.binomial.n}, p = ${br(c.binomial.p)}` }, { text: `P(${Math.min(c.binomial.a, c.binomial.b)} ≤ X ≤ ${Math.max(c.binomial.a, c.binomial.b)}) = ${pct(binomialRangeP(c.binomial), 2)}` }];
    case "normal": return [{ text: `μ = ${br(c.normal.mu)}, σ = ${br(c.normal.sigma)}` }, { text: `Probabilidade = ${pct(normalProb(c.normal), 2)}` }];
  }
}

/* ------------------------------------------------------------------ */
/* Leitura do arquivo                                                  */
/* ------------------------------------------------------------------ */

function loadSim(s: Record<string, unknown>): SimConfig {
  const part = (k: SimKind) => (isObj(s[k]) ? (s[k] as Record<string, unknown>) : {});
  const D = DEFAULT_SIM;
  const m = part("moedas"), d = part("dados"), l = part("lgn"), a = part("arvore"), b = part("binomial"), n = part("normal");
  const clampInt = (v: unknown, lo: number, hi: number, f: number) => Math.round(Math.max(lo, Math.min(hi, num(v, f))));
  const prob = (v: unknown, f: number) => Math.max(0.01, Math.min(0.99, num(v, f)));
  const bn = clampInt(b.n, 1, 30, D.binomial.n);
  return {
    moedas: { coins: clampInt(m.coins, 1, 10, D.moedas.coins), p: prob(m.p, D.moedas.p) },
    dados: { dice: clampInt(d.dice, 1, 3, D.dados.dice) },
    lgn: { event: oneOf(l.event, ["cara", "seis", "soma7", "custom"] as const, D.lgn.event), p: prob(l.p, D.lgn.p), runs: clampInt(l.runs, 1, 5, D.lgn.runs), log: bool(l.log, false) },
    arvore: {
      red: clampInt(a.red, 1, 8, D.arvore.red), blue: clampInt(a.blue, 1, 8, D.arvore.blue), draws: clampInt(a.draws, 2, 3, 2),
      replace: bool(a.replace, false), event: Array.isArray(a.event) ? a.event.filter((k): k is string => typeof k === "string" && /^[VA]{2,3}$/.test(k)) : D.arvore.event,
    },
    binomial: { n: bn, p: prob(b.p, D.binomial.p), a: clampInt(b.a, 0, bn, 0), b: clampInt(b.b, 0, bn, bn), normal: bool(b.normal, false), galton: bool(b.galton, true) },
    normal: {
      mu: num(n.mu, D.normal.mu), sigma: Math.max(1e-4, num(n.sigma, D.normal.sigma)), a: num(n.a, D.normal.a), b: num(n.b, D.normal.b),
      region: oneOf(n.region, ["entre", "abaixo", "acima"] as const, "entre"), rule: bool(n.rule, false), unit: str(n.unit, ""),
    },
  };
}
