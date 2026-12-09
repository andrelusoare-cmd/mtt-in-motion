import {
  ChevronDown, Grid2x2, Infinity as InfinityIcon, Pause, Play, Sigma, Sparkles, SquareFunction, Spline, Waypoints, type LucideIcon,
} from "lucide-react";
import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MathTex } from "../../components/MathTex";
import { Popover } from "../../components/Popover";
import { pan, toMathX, toMathY, zoomAt, type Viewport } from "../../plot/viewport";
import { useDocument } from "../../shell/documents";
import { inkColor, withStyle } from "../../shell/exportStyles";
import { ModuleActive, TopbarActions } from "../../shell/TopbarActions";
import { Rich } from "../lesson/LessonMode";
import { ExprField, Slider } from "../solids/labs/ui";
import { legendBox } from "../stats/kit";
import "../stats/stats.css";
import "./calc.css";
import { drawCalc, distToEq, type Handle } from "./draw";
import {
  areaAbs, br, compileFn, describeMatrix, det, eigen, formatLinear, integrate, inverse, lateral, parseLinear, riemann,
  RIEMANN_LABEL, sideTex, sideText, snap, solveSystem, SYSTEM_LABEL, tex, texEq, texExact, texLinear, texMat, texTerm,
  type Eq, type Mat, type Riemann,
} from "./math";
import { ANIMS, DEFAULT_STATE, EXAMPLES, loadState, type Anim, type CalcState, type Mode, type Shape, type View } from "./state";

const TILES: { id: Mode; label: string; icon: LucideIcon }[] = [
  { id: "derivada", label: "Derivada", icon: Spline },
  { id: "integral", label: "Integral", icon: Sigma },
  { id: "limite", label: "Limite", icon: InfinityIcon },
  { id: "matriz", label: "Matrizes", icon: Grid2x2 },
  { id: "sistema", label: "Sistemas", icon: Waypoints },
];

const ANIM_LABEL: Record<Anim, string> = {
  percorrer: "Percorrer a curva", h0: "h → 0", refinar: "Refinar", aproximar: "Aproximar", aplicar: "Aplicar a matriz",
};
const MODE_ANIM: Record<Mode, Anim | null> = { derivada: "percorrer", integral: "refinar", limite: "aproximar", matriz: "aplicar", sistema: null };

type AnimState = { kind: Anim; time: number; dir: number } | null;

export function CalcWorkspace() {
  const isActive = useContext(ModuleActive);
  const [st, setSt] = useState<CalcState>(DEFAULT_STATE);
  const [anim, setAnimState] = useState<AnimState>(null);
  // O laço de desenho lê a animação daqui: trocar de cena a para na hora, sem esperar o próximo render
  const animRef = useRef<AnimState>(null);
  const setAnim = useCallback((a: AnimState) => { animRef.current = a; setAnimState(a); }, []);
  const pendingPlay = useRef<number | undefined>(undefined);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [hover, setHover] = useState<string | null>(null);
  const mode = st.mode;

  const setPart = useCallback(<K extends "der" | "int" | "lim" | "mat" | "sys">(k: K, p: Partial<CalcState[K]>) =>
    setSt((s) => ({ ...s, [k]: { ...s[k], ...p } })), []);
  const setView = useCallback((v: View) => setSt((s) => ({ ...s, views: { ...s.views, [s.mode]: v } })), []);

  const expr = mode === "derivada" ? st.der.expr : mode === "integral" ? st.int.expr : st.lim.expr;
  const fn = useMemo(() => compileFn(expr), [expr]);
  const parsedEqs = useMemo(() => st.sys.eqs.map(parseLinear), [st.sys.eqs]);
  const eqs = parsedEqs.map((p) => p.eq);

  const viewport: Viewport = { ...st.views[mode], width: size.w, height: size.h };
  const vpRef = useRef(viewport);
  vpRef.current = viewport;

  /* ---------- Animações ---------- */
  const startAnim = (kind: Anim) => {
    if (kind === "h0") setPart("der", { secant: true, h: Math.abs(st.der.h) < 0.05 ? 2 : st.der.h });
    if (kind === "refinar") setPart("int", { method: st.int.method === "nenhuma" ? "meio" : st.int.method, n: 1 });
    if (kind === "aproximar") setPart("lim", { h: 1 });
    if (kind === "aplicar") setPart("mat", { t: 0 });
    setAnim({ kind, time: 0, dir: 1 });
  };
  const toggleAnim = (kind: Anim) => (anim?.kind === kind ? setAnim(null) : startAnim(kind));

  const stepAnim = (dt: number) => {
    const a = animRef.current;
    if (!a) return;
    const time = a.time + dt;
    switch (a.kind) {
      case "percorrer": {
        const v = vpRef.current;
        const lo = toMathX(v, 50), hi = toMathX(v, v.width - 50);
        let x = st.der.a + a.dir * ((hi - lo) / 7) * dt, dir = a.dir;
        if (x > hi) { x = hi; dir = -1; }
        if (x < lo) { x = lo; dir = 1; }
        setPart("der", { a: x });
        setAnim({ ...a, time, dir });
        return;
      }
      case "h0": {
        const h = st.der.h * Math.exp(-dt * 1.6);
        if (Math.abs(h) < 0.001) { setPart("der", { h: Math.sign(h) * 0.001, tangent: true }); setAnim(null); return; }
        setPart("der", { h });
        break;
      }
      case "refinar": {
        const steps = Math.floor(time / 0.8);
        const n = Math.min(256, 2 ** steps);
        if (n !== st.int.n) setPart("int", { n });
        if (n >= 256) { setAnim(null); return; }
        break;
      }
      case "aproximar": {
        const h = Math.max(1e-4, Math.exp(-time * 2.2));
        setPart("lim", { h });
        if (h <= 1e-4) { setAnim(null); return; }
        break;
      }
      case "aplicar": {
        const u = Math.min(1, time / 1.8);
        setPart("mat", { t: u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2 });
        if (u >= 1) { setAnim(null); return; }
        break;
      }
    }
    setAnim({ ...a, time });
  };
  const stepRef = useRef(stepAnim);
  stepRef.current = stepAnim;

  // Trocar de modo para a animação do modo anterior
  useEffect(() => {
    const a = animRef.current;
    if (a && MODE_ANIM[mode] !== a.kind && !(mode === "derivada" && a.kind === "h0")) setAnim(null);
  }, [mode, setAnim]);

  /* ---------- Desenho ---------- */
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handlesRef = useRef<Handle[]>([]);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(wrapRef.current!);
    return () => ro.disconnect();
  }, []);

  const drawInput = { st, fn, eqs, hover, ink: (c: string) => c };
  const drawRef = useRef(drawInput);
  drawRef.current = drawInput;

  useEffect(() => {
    if (!isActive) return;
    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      stepRef.current(dt);
      const canvas = canvasRef.current, v = vpRef.current;
      if (canvas && v.width > 0) {
        const dpr = window.devicePixelRatio || 1;
        const W = Math.round(v.width * dpr), H = Math.round(v.height * dpr);
        if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; canvas.style.width = `${v.width}px`; canvas.style.height = `${v.height}px`; }
        const ctx = canvas.getContext("2d")!;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        handlesRef.current = drawCalc(ctx, v, drawRef.current);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [isActive]);

  /* ---------- Mouse ---------- */
  const drag = useRef<{ kind: "pan"; x: number; y: number } | { kind: "handle"; id: string } | null>(null);
  const [cursor, setCursor] = useState("grab");

  const local = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const hitHandle = (x: number, y: number): string | null => {
    let best: string | null = null, bd = Infinity;
    for (const h of handlesRef.current) {
      const d = Math.hypot(h.x - x, h.y - y);
      if (d <= h.r && d < bd) { best = h.id; bd = d; }
    }
    if (best) return best;
    if (mode === "sistema") {
      let li = -1, ld = 9;
      eqs.forEach((eq, i) => { if (eq) { const d = distToEq(vpRef.current, eq, x, y); if (d < ld) { ld = d; li = i; } } });
      if (li >= 0) return `L${li}`;
    }
    return null;
  };

  /** Arredonda para a grade quando perto dela (a menos de 7 px), senão para `fine`. */
  const snapTo = (val: number, grid: number, fine: number) => {
    const g = Math.round(val / grid) * grid;
    if (Math.abs(g - val) * vpRef.current.scale < 7) return snap(g);
    return snap(Math.round(val / fine) * fine);
  };

  const moveHandle = (id: string, x: number, y: number) => {
    const v = vpRef.current;
    const mx = toMathX(v, x), my = toMathY(v, y);
    const fine = 10 ** Math.floor(Math.log10(40 / v.scale)) / 2;
    switch (mode) {
      case "derivada":
        if (id === "P") setPart("der", { a: snapTo(mx, 0.5, fine / 5) });
        if (id === "Q") { const h = snapTo(mx, 0.5, fine / 5) - st.der.a; setPart("der", { h: Math.abs(h) < 1e-3 ? (h < 0 ? -1e-3 : 1e-3) : h }); }
        break;
      case "integral":
        if (id === "a") setPart("int", { a: snapTo(mx, 1, fine) });
        if (id === "b") setPart("int", { b: snapTo(mx, 1, fine) });
        break;
      case "limite":
        if (id === "a") setPart("lim", { a: snapTo(mx, 0.25, 0.25) });
        break;
      case "matriz": {
        const px = snapTo(mx, 0.5, fine), py = snapTo(my, 0.5, fine);
        const m = [...st.mat.m] as Mat;
        if (id === "i") { m[0] = px; m[2] = py; }
        if (id === "j") { m[1] = px; m[3] = py; }
        if (id === "v") { setPart("mat", { v: [snapTo(mx, 0.5, fine), snapTo(my, 0.5, fine)] }); break; }
        setPart("mat", { m, t: 1 });
        break;
      }
      case "sistema": {
        const i = Number(id.slice(1));
        const eq = eqs[i];
        if (!eq) break;
        const [a, b] = eq;
        let c = a * mx + b * my;
        c = Number.isInteger(a) && Number.isInteger(b) ? Math.round(c) : Math.round(c * 10) / 10;
        if (c === eq[2]) break;
        const next = [...st.sys.eqs] as [string, string];
        next[i] = formatLinear([a, b, c]);
        setPart("sys", { eqs: next });
        break;
      }
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const { x, y } = local(e);
    (e.target as Element).setPointerCapture(e.pointerId);
    const h = hitHandle(x, y);
    if (h) {
      drag.current = { kind: "handle", id: h };
      if (anim && anim.kind !== "h0") setAnim(null);
      if (h === "i" || h === "j") setAnim(null);
      moveHandle(h, x, y);
      return;
    }
    drag.current = { kind: "pan", x: e.clientX, y: e.clientY };
    setCursor("grabbing");
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const { x, y } = local(e);
    const d = drag.current;
    if (d?.kind === "handle") { moveHandle(d.id, x, y); return; }
    if (d?.kind === "pan") {
      setView(viewOnly(pan(vpRef.current, e.clientX - d.x, e.clientY - d.y)));
      d.x = e.clientX; d.y = e.clientY;
      return;
    }
    const h = hitHandle(x, y);
    if (h !== hover) setHover(h);
    const c = h ? handlesRef.current.find((k) => k.id === h)?.cursor ?? (mode === "sistema" ? "move" : "grab") : "grab";
    if (c !== cursor) setCursor(c);
  };
  const onPointerUp = () => {
    drag.current = null;
    setCursor(hover ? cursor : "grab");
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015));
      setView(viewOnly(zoomAt(vpRef.current, e.clientX - r.left, e.clientY - r.top, factor)));
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [setView]);

  /* ---------- Exemplos e cenas ---------- */
  const pickExample = (i: number) => {
    const ex = EXAMPLES[mode][i];
    setSt((s) => ({ ...s, ...ex.patch, views: ex.view ? { ...s.views, [mode]: ex.view } : s.views }));
    setExamplesOpen(false);
    setAnim(null);
    clearTimeout(pendingPlay.current);
    if (ex.play) pendingPlay.current = window.setTimeout(() => startAnimFor(ex.play!), 350);
  };
  // As animações começam a partir do estado já trocado (depois do render)
  const startAnimRef = useRef(startAnim);
  startAnimRef.current = startAnim;
  const startAnimFor = (k: Anim) => startAnimRef.current(k);

  /* ---------- Salvar / abrir / exportar ---------- */
  const legend = (): { text: string; color?: string }[] => legendLines(st, fn, eqs);
  useDocument("calc", {
    suggestedName: () => ({ derivada: "derivada", integral: "integral", limite: "limite", matriz: "matriz", sistema: "sistema-linear" })[mode],
    serialize: () => st,
    load: (data) => {
      const next = loadState(data);
      setSt(next);
      setAnim(null);
      clearTimeout(pendingPlay.current);
      const play = (data as Record<string, unknown>).play;
      if (typeof play === "string" && (ANIMS as string[]).includes(play)) pendingPlay.current = window.setTimeout(() => startAnimFor(play as Anim), 400);
    },
    imageSize: () => ({ width: size.w, height: size.h }),
    hasLegend: true,
    paint: (ctx, o) => withStyle(o.style, () => {
      drawCalc(ctx, vpRef.current, { st, fn, eqs, hover: null, ink: (c) => inkColor(o.style, c) });
      if (o.legend) legendBox({ ctx, w: size.w, h: size.h, ink: (c) => inkColor(o.style, c), t: 0, tw: (_k, v) => v }, legend().map((l) => ({ ...l, color: l.color && inkColor(o.style, l.color) })), o.legendPlacement ?? { x: 16, y: 16, scale: 1 });
    }),
  });

  const modeAnim = MODE_ANIM[mode];

  return (
    <>
      <TopbarActions>
        <div className="anchor">
          <button className="btn" onClick={() => setExamplesOpen((o) => !o)}>
            <Sparkles size={15} /> Exemplos <ChevronDown size={14} />
          </button>
          <Popover open={examplesOpen} onClose={() => setExamplesOpen(false)} className="examples">
            {EXAMPLES[mode].map((ex, i) => (
              <button key={ex.title} className="example" onClick={() => pickExample(i)}>
                <span className="ex-title">{ex.title}</span>
                <span className="ex-sub">{ex.subtitle}</span>
              </button>
            ))}
          </Popover>
        </div>
        {modeAnim && (
          <button className={`btn ${anim?.kind === modeAnim ? "on" : ""}`} onClick={() => toggleAnim(modeAnim)}>
            {anim?.kind === modeAnim ? <Pause size={15} /> : <Play size={15} />} {ANIM_LABEL[modeAnim]}
          </button>
        )}
        {mode === "derivada" && st.der.secant && (
          <button className={`btn ${anim?.kind === "h0" ? "on" : ""}`} onClick={() => toggleAnim("h0")}>
            {anim?.kind === "h0" ? <Pause size={15} /> : <Play size={15} />} h → 0
          </button>
        )}
      </TopbarActions>

      <div className="workspace calc">
        <aside className="sidebar st-side cc-side">
          <div className="section-head"><h2>Explorar</h2></div>
          <div className="st-tiles cc-tiles">
            {TILES.map(({ id, label, icon: Icon }) => (
              <button key={id} className={`s-tile ${mode === id ? "on" : ""}`} onClick={() => setSt((s) => ({ ...s, mode: id }))}>
                <Icon size={18} /><span>{label}</span>
              </button>
            ))}
          </div>
          {mode === "derivada" && <DerivativePanel st={st} set={(p) => setPart("der", p)} fn={fn} />}
          {mode === "integral" && <IntegralPanel st={st} set={(p) => setPart("int", p)} fn={fn} refine={() => toggleAnim("refinar")} refining={anim?.kind === "refinar"} />}
          {mode === "limite" && <LimitPanel st={st} set={(p) => setPart("lim", p)} fn={fn} />}
          {mode === "matriz" && <MatrixPanel st={st} set={(p) => setPart("mat", p)} />}
          {mode === "sistema" && (
            <SystemPanel st={st} set={(p) => setPart("sys", p)} parsed={parsedEqs}
              toMatrix={(m) => { setSt((s) => ({ ...s, mode: "matriz", mat: { ...s.mat, m, t: 0 } })); clearTimeout(pendingPlay.current); pendingPlay.current = window.setTimeout(() => startAnimFor("aplicar"), 300); }} />
          )}
          <div className="sidebar-spacer" />
        </aside>

        <main className="stage st-stage">
          <div ref={wrapRef} className="st-canvas" style={{ cursor }}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
            onPointerLeave={() => { if (!drag.current) setHover(null); }}>
            <canvas ref={canvasRef} />
          </div>
          <div className="statusbar st-hintbar"><span className="muted">{HINT[mode]}</span></div>
        </main>
      </div>
    </>
  );
}

const viewOnly = (v: Viewport): View => ({ cx: v.cx, cy: v.cy, scale: v.scale });

const HINT: Record<Mode, string> = {
  derivada: "Arraste o ponto pela curva · Arraste o fundo para mover · Roda do mouse: zoom",
  integral: "Arraste a e b no eixo x · Arraste o fundo para mover · Roda do mouse: zoom",
  limite: "Arraste a no eixo x · Use “Aproximar” para chegar perto de a",
  matriz: "Arraste as pontas de î e ĵ para mudar a matriz",
  sistema: "Arraste uma reta para deslocá-la (muda o termo independente)",
};

function legendLines(st: CalcState, fn: ReturnType<typeof compileFn>, eqs: (Eq | undefined)[]): { text: string; color?: string }[] {
  const P = ["#7c9cff", "#ff6b8b", "#3ddc97", "#ffc145", "#4fd1e8", "#c084fc", "#ff8c42", "#d8dee9"];
  const fx = (e: string) => (e.includes("=") ? e : `f(x) = ${e}`);
  switch (st.mode) {
    case "derivada": {
      const d = st.der, m = fn.df(d.a);
      const out = [{ text: fx(d.expr), color: P[0] }, { text: `a = ${br(d.a, 3)}   f'(a) = ${br(m, 4)}`, color: P[3] }];
      if (d.deriv) out.push({ text: "f'(x) (tracejada)", color: P[1] });
      return out;
    }
    case "integral": {
      const s = st.int;
      const out = [{ text: fx(s.expr), color: P[0] }, { text: `Integral de ${br(s.a)} a ${br(s.b)} = ${br(integrate(fn.f, s.a, s.b), 4)}`, color: P[2] }];
      if (s.method !== "nenhuma") out.push({ text: `${RIEMANN_LABEL[s.method]}, n = ${s.n}: soma = ${br(riemann(fn.f, Math.min(s.a, s.b), Math.max(s.a, s.b), s.n, s.method).sum * (s.b < s.a ? -1 : 1), 4)}`, color: P[3] });
      return out;
    }
    case "limite": {
      const l = st.lim, left = lateral(fn.f, l.a, -1), right = lateral(fn.f, l.a, 1);
      return [{ text: fx(l.expr), color: P[0] }, { text: `x → ${br(l.a)}⁻: ${sideText(left)}`, color: P[4] }, { text: `x → ${br(l.a)}⁺: ${sideText(right)}`, color: P[6] }];
    }
    case "matriz": {
      const m = st.mat.m;
      return [{ text: `M = [${br(m[0])}  ${br(m[1])} ; ${br(m[2])}  ${br(m[3])}]`, color: P[3] }, { text: `det M = ${br(det(m), 3)}` }];
    }
    case "sistema": {
      const out: { text: string; color?: string }[] = st.sys.eqs.map((e, i) => ({ text: e, color: P[i] }));
      if (eqs[0] && eqs[1]) {
        const s = solveSystem(eqs[0], eqs[1]);
        out.push({ text: s.kind === "SPD" ? `Solução: (${br(s.x!)}; ${br(s.y!)})` : SYSTEM_LABEL[s.kind], color: P[3] });
      }
      return out;
    }
  }
}

/* ------------------------------------------------------------------ */
/* Peças dos painéis                                                   */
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

function Measure({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="st-measure" style={color ? { ["--c" as string]: color } : undefined}>
      <span>{color && <i className="st-dot" />}{label}</span>
      <b>{value}</b>
    </div>
  );
}

const C = (i: number) => `var(--palette-${i})`;

function FnField({ value, onChange, fn }: { value: string; onChange: (v: string) => void; fn: ReturnType<typeof compileFn> }) {
  return <ExprField value={value} onChange={onChange} tex={fn.tex} error={fn.ok ? undefined : fn.error} placeholder="f(x) = x² - 2x" />;
}

/** Campo numérico que aceita vírgula e só confirma números válidos. */
function NumField({ value, onChange, label, color }: { value: number; onChange: (v: number) => void; label?: string; color?: string }) {
  const [text, setText] = useState(br(value, 4).replace("−", "-"));
  const [focus, setFocus] = useState(false);
  useEffect(() => { if (!focus) setText(br(value, 4).replace("−", "-")); }, [value, focus]);
  return (
    <label className="cc-num" style={color ? { ["--c" as string]: color } : undefined}>
      {label && <span>{label}</span>}
      <input value={text} inputMode="decimal" spellCheck={false}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        onChange={(e) => {
          setText(e.target.value);
          const s = e.target.value.trim().replace(",", ".").replace("−", "-");
          if (/^-?\d*\.?\d+(e-?\d+)?$/.test(s) || /^-?\d+\.?$/.test(s)) onChange(Number(s));
          else if (/^-?\d+\/\d+$/.test(s)) { const [p, q] = s.split("/").map(Number); if (q) onChange(p / q); }
        }} />
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Derivada                                                            */
/* ------------------------------------------------------------------ */

function DerivativePanel({ st, set, fn }: { st: CalcState; set: (p: Partial<CalcState["der"]>) => void; fn: ReturnType<typeof compileFn> }) {
  const d = st.der;
  const fa = fn.f(d.a), m = fn.df(d.a), m2 = fn.d2f(d.a);
  const q = fa - m * d.a;
  const fb = fn.f(d.a + d.h);
  const ms = (fb - fa) / d.h;
  const behavior = !Number.isFinite(m) ? "sem derivada" : Math.abs(m) < 1e-6 ? "nem sobe nem desce" : m > 0 ? "crescente" : "decrescente";
  const concav = !Number.isFinite(m2) || Math.abs(m2) < 1e-6 ? "—" : m2 > 0 ? "para cima" : "para baixo";
  const hLog = Math.log10(Math.abs(d.h));
  return (
    <>
      <div className="section-head"><h2>Função</h2></div>
      <div className="st-block">
        <FnField value={d.expr} onChange={(expr) => set({ expr })} fn={fn} />
        {fn.ok && (
          <div className="cc-formula cc-deriv">
            {fn.dtex ? <MathTex tex={`f'(x) ${fn.dApprox ? "\\approx" : "="} ${fn.dtex.replace(/(\d)\.(\d)/g, "$1{,}$2")}`} /> : <span className="st-hint">f'(x) calculada numericamente</span>}
          </div>
        )}
        <Slider label={<>Ponto <i>a</i></>} value={d.a} min={-10} max={10} step={0.01} format={(v) => br(v, 2)} onChange={(a) => set({ a })} />
      </div>

      <div className="section-head"><h2>Mostrar</h2></div>
      <div className="st-block">
        <div className="st-checks">
          <Check label="Reta tangente" checked={d.tangent} onChange={(tangent) => set({ tangent })} color={C(3)} />
          <Check label="Triângulo" checked={d.triangle} onChange={(triangle) => set({ triangle })} />
          <Check label="Reta secante" checked={d.secant} onChange={(secant) => set({ secant })} color={C(4)} />
          <Check label="Gráfico de f′" checked={d.deriv} onChange={(deriv) => set({ deriv })} color={C(1)} />
          {d.deriv && <Check label="Rastro de f′" checked={d.trace} onChange={(trace) => set({ trace })} />}
          <Check label="Máx., mín. e inflexão" checked={d.critical} onChange={(critical) => set({ critical })} color={C(2)} />
        </div>
        {d.secant && (
          <>
            <Slider label={<>Distância <i>h</i> (escala log)</>} value={hLog} min={-3} max={0.6} step={0.01} format={() => br(d.h, 4)} onChange={(v) => set({ h: Math.sign(d.h || 1) * 10 ** v })} />
            <div className="st-actions">
              <button className="btn small" onClick={() => set({ h: -d.h })}>Trocar o lado (h = {br(-d.h, 3)})</button>
            </div>
          </>
        )}
      </div>

      {fn.ok && (
        <>
          <div className="section-head"><h2>No ponto</h2></div>
          <div className="st-block">
            <div className="st-measures">
              <Measure label="f(a)" value={br(fa, 4)} color={C(0)} />
              <Measure label="f′(a)" value={br(m, 4)} color={C(3)} />
              <Measure label="f″(a)" value={br(m2, 3)} />
              <Measure label="Função" value={behavior} />
              <Measure label="Concavidade" value={concav} />
              {d.secant && <Measure label="Secante" value={br(ms, 4)} color={C(4)} />}
            </div>
            {d.secant && (
              <div className="cc-formula"><MathTex tex={`m_{\\text{sec}} = \\dfrac{f(a+h) - f(a)}{h} = \\dfrac{${tex(fb, 3)} - ${tex(fa, 3).replace(/^-/, "(-") + (fa < 0 ? ")" : "")}}{${tex(d.h, 4)}} \\approx ${tex(ms, 4)}`} /></div>
            )}
            {Number.isFinite(m) && (
              <div className="cc-formula"><MathTex tex={`\\text{tangente: } y = ${texLinear([[snap(m), "x"], [snap(q), ""]])}`} /></div>
            )}
            <p className="st-hint">
              {d.secant
                ? <>Quando <b>h</b> diminui, Q escorrega até P e a secante gira até virar a tangente: <MathTex tex="f'(a) = \lim_{h \to 0} \frac{f(a+h)-f(a)}{h}" />.</>
                : <>A derivada <b>f′(a)</b> é a inclinação da reta tangente: a taxa de variação instantânea de f em a. Positiva, a função cresce; negativa, decresce; zero, é candidata a máximo ou mínimo.</>}
            </p>
          </div>
        </>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Integral                                                            */
/* ------------------------------------------------------------------ */

function IntegralPanel({ st, set, fn, refine, refining }: {
  st: CalcState; set: (p: Partial<CalcState["int"]>) => void; fn: ReturnType<typeof compileFn>; refine: () => void; refining: boolean;
}) {
  const s = st.int;
  const lo = Math.min(s.a, s.b), hi = Math.max(s.a, s.b), sign = s.b < s.a ? -1 : 1;
  const I = integrate(fn.f, s.a, s.b);
  const A = areaAbs(fn.f, lo, hi);
  const R = riemann(fn.f, lo, hi, s.n, s.method);
  const S = R.sum * sign;
  const dx = (hi - lo) / s.n;
  const methods: Riemann[] = ["nenhuma", "esquerda", "direita", "meio", "trapezio"];
  return (
    <>
      <div className="section-head"><h2>Função</h2></div>
      <div className="st-block">
        <FnField value={s.expr} onChange={(expr) => set({ expr })} fn={fn} />
        <div className="cc-two">
          <NumField label="de a =" value={s.a} onChange={(a) => set({ a })} />
          <NumField label="até b =" value={s.b} onChange={(b) => set({ b })} />
        </div>
        <Check label={<>Função área <MathTex tex="A(x) = \int_a^x f(t)\,dt" /></>} checked={s.areaFn} onChange={(areaFn) => set({ areaFn })} color={C(5)} />
      </div>

      <div className="section-head"><h2>Soma de Riemann</h2></div>
      <div className="st-block">
        <div className="s-chips cc-chips">
          {methods.map((k) => <button key={k} className={`s-chip ${s.method === k ? "on" : ""}`} onClick={() => set({ method: k })}>{RIEMANN_LABEL[k]}</button>)}
        </div>
        {s.method !== "nenhuma" && (
          <>
            <Slider label={<>Número de {s.method === "trapezio" ? "trapézios" : "retângulos"} <i>n</i></>} value={s.n} min={1} max={200} step={1} format={(v) => String(v)} onChange={(n) => set({ n })} />
            <div className="st-actions">
              <button className={`btn small ${refining ? "on" : ""}`} onClick={refine}>{refining ? <Pause size={13} /> : <Play size={13} />} Dobrar n até 256</button>
            </div>
          </>
        )}
      </div>

      {fn.ok && (
        <>
          <div className="section-head"><h2>Resultados</h2></div>
          <div className="st-block">
            <div className="st-measures">
              <Measure label="Integral" value={br(I, 4)} color={C(2)} />
              <Measure label="Área geométrica" value={br(A, 4)} />
              {s.method !== "nenhuma" && <Measure label={`Soma (n = ${s.n})`} value={br(S, 4)} color={C(3)} />}
              {s.method !== "nenhuma" && <Measure label="Erro" value={br(Math.abs(S - I), 4)} />}
            </div>
            <div className="cc-formula"><MathTex tex={`\\int_{${tex(s.a, 2)}}^{${tex(s.b, 2)}} f(x)\\,dx \\approx ${tex(I, 4)}`} /></div>
            {s.method !== "nenhuma" && (
              <div className="cc-formula"><MathTex tex={s.method === "trapezio"
                ? `S_{${s.n}} = \\sum \\tfrac{f(x_{i-1}) + f(x_i)}{2}\\,\\Delta x \\approx ${tex(S, 4)}`
                : `S_{${s.n}} = \\sum_{i=1}^{${s.n}} f(x_i^*)\\,\\Delta x \\approx ${tex(S, 4)}`} /></div>
            )}
            {s.method !== "nenhuma" && (
              <div className="cc-formula"><MathTex tex={`\\Delta x = \\dfrac{b - a}{n} = \\dfrac{${tex(hi - lo, 3)}}{${s.n}} \\approx ${tex(dx, 4)}`} /></div>
            )}
            {!Number.isFinite(I) && <p className="st-hint">A função não está definida em todo o intervalo (ou cresce sem limite): a integral não pode ser calculada assim.</p>}
            <p className="st-hint">
              A integral soma <b>f(x)·Δx</b> com retângulos cada vez mais finos. As partes <b style={{ color: C(1) }}>abaixo do eixo x</b> entram com sinal negativo; por isso a integral pode ser menor que a área geométrica.
            </p>
          </div>
        </>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Limite                                                              */
/* ------------------------------------------------------------------ */

function LimitPanel({ st, set, fn }: { st: CalcState; set: (p: Partial<CalcState["lim"]>) => void; fn: ReturnType<typeof compileFn> }) {
  const l = st.lim;
  const left = lateral(fn.f, l.a, -1), right = lateral(fn.f, l.a, 1);
  const same = left.kind === "num" && right.kind === "num" ? Math.abs(left.L - right.L) < 1e-4
    : left.kind === "inf" && right.kind === "inf" && left.sign === right.sign;
  const fa = fn.f(l.a);
  const at = `x \\to ${tex(l.a, 3)}`;
  const hs = [1, 0.1, 0.01, 0.001, 0.0001];
  return (
    <>
      <div className="section-head"><h2>Função</h2></div>
      <div className="st-block">
        <FnField value={l.expr} onChange={(expr) => set({ expr })} fn={fn} />
        <div className="cc-two">
          <NumField label="x tende a" value={l.a} onChange={(a) => set({ a })} />
        </div>
        <Slider label={<>Distância <i>h</i> até a</>} value={Math.log10(l.h)} min={-4} max={0.3} step={0.01} format={() => br(l.h, 5)} onChange={(v) => set({ h: 10 ** v })} />
        <Check label="Linhas até os eixos" checked={l.guides} onChange={(guides) => set({ guides })} />
      </div>

      {fn.ok && (
        <>
          <div className="section-head"><h2>Limites</h2></div>
          <div className="st-block">
            <div className="cc-formula"><MathTex tex={`\\lim_{${at}^-} f(x) = ${sideTex(left)}`} /></div>
            <div className="cc-formula"><MathTex tex={`\\lim_{${at}^+} f(x) = ${sideTex(right)}`} /></div>
            <div className="cc-formula cc-big">
              <MathTex tex={same ? `\\lim_{${at}} f(x) = ${sideTex(left)}` : `\\lim_{${at}} f(x) \\text{ não existe}`} />
            </div>
            <p className="st-hint">
              {!Number.isFinite(fa) ? <>Em <b>x = {br(l.a)}</b> a função nem está definida, mas o limite olha só para os valores <b>perto</b> de {br(l.a)}.</>
                : <>Em <b>x = {br(l.a)}</b>, f vale <b>{br(fa, 4)}</b>{same && left.kind === "num" ? (Math.abs(fa - left.L) < 1e-6 ? ": igual ao limite (f é contínua aqui)." : ", diferente do limite.") : "."}</>}
              {!same && left.kind !== "none" && right.kind !== "none" && " Os limites laterais são diferentes, então o limite não existe."}
              {(left.kind === "none" || right.kind === "none") && " Perto de a os valores oscilam sem se aproximar de um número."}
            </p>
          </div>

          <div className="section-head"><h2>Tabela</h2></div>
          <table className="st-table cc-table">
            <thead><tr><th style={{ color: C(4) }}>x (esq.)</th><th style={{ color: C(4) }}>f(x)</th><th style={{ color: C(6) }}>x (dir.)</th><th style={{ color: C(6) }}>f(x)</th></tr></thead>
            <tbody>
              {hs.map((h) => (
                <tr key={h}>
                  <td>{br(l.a - h, 4)}</td><td>{br(fn.f(l.a - h), 5)}</td>
                  <td>{br(l.a + h, 4)}</td><td>{br(fn.f(l.a + h), 5)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Matrizes                                                            */
/* ------------------------------------------------------------------ */

function MatrixPanel({ st, set }: { st: CalcState; set: (p: Partial<CalcState["mat"]>) => void }) {
  const s = st.mat;
  const m = s.m;
  const D = det(m), inv = inverse(m), eig = eigen(m);
  const setEntry = (k: number, v: number) => { const n = [...m] as Mat; n[k] = v; set({ m: n, t: 1 }); };
  const shapes: { id: Shape; label: string }[] = [{ id: "casinha", label: "Casinha" }, { id: "quadrado", label: "Quadrado" }, { id: "circulo", label: "Círculo" }];
  return (
    <>
      <div className="section-head"><h2>Matriz</h2></div>
      <div className="st-block">
        <div className="cc-matrix">
          <span className="cc-bracket">(</span>
          <div className="cc-mgrid">
            <NumField value={m[0]} onChange={(v) => setEntry(0, v)} color={C(2)} />
            <NumField value={m[1]} onChange={(v) => setEntry(1, v)} color={C(1)} />
            <NumField value={m[2]} onChange={(v) => setEntry(2, v)} color={C(2)} />
            <NumField value={m[3]} onChange={(v) => setEntry(3, v)} color={C(1)} />
          </div>
          <span className="cc-bracket">)</span>
        </div>
        <p className="st-hint">A 1ª coluna é para onde vai <b style={{ color: C(2) }}>î = (1, 0)</b>; a 2ª, para onde vai <b style={{ color: C(1) }}>ĵ = (0, 1)</b>.</p>
        <Slider label="Transformação aplicada" value={s.t} min={0} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} onChange={(t) => set({ t })} />
        <div className="s-chips">
          {shapes.map((x) => <button key={x.id} className={`s-chip ${s.shape === x.id ? "on" : ""}`} onClick={() => set({ shape: x.id })}>{x.label}</button>)}
        </div>
        <div className="st-checks">
          <Check label="Grade transformada" checked={s.grid} onChange={(grid) => set({ grid })} color={C(0)} />
          <Check label="Autovetores" checked={s.eigen} onChange={(e) => set({ eigen: e })} color={C(5)} />
          <Check label="Vetor v e M·v" checked={s.vector} onChange={(vector) => set({ vector })} color={C(4)} />
        </div>
      </div>

      <div className="section-head"><h2>O que ela faz</h2></div>
      <div className="st-block">
        <div className="st-measures">
          <Measure label="det M" value={br(D, 4)} color={C(3)} />
          <Measure label="Traço" value={br(m[0] + m[3], 4)} />
          <Measure label="Autovalores" value={eig.length ? [...new Set(eig.map((e) => br(e.lambda, 3)))].join("; ") : "não reais"} color={C(5)} />
        </div>
        <div className="cc-formula"><MathTex tex={`\\det ${texMat(m)} = ${texExact(m[0])}\\cdot ${paren(m[3])} - ${paren(m[1])}\\cdot ${paren(m[2])} = ${texExact(D)}`} /></div>
        {inv && <div className="cc-formula"><MathTex tex={`M^{-1} = ${texMat(inv, 3)}`} /></div>}
        {describeMatrix(m).map((t, i) => <p key={i} className="st-hint"><Rich text={t} /></p>)}
        {s.vector && <div className="cc-formula"><MathTex tex={`M\\cdot\\begin{pmatrix}${texExact(s.v[0])}\\\\${texExact(s.v[1])}\\end{pmatrix} = \\begin{pmatrix}${texExact(m[0] * s.v[0] + m[1] * s.v[1])}\\\\${texExact(m[2] * s.v[0] + m[3] * s.v[1])}\\end{pmatrix}`} /></div>}
      </div>
    </>
  );
}

const paren = (v: number) => (v < 0 ? `(${texExact(v)})` : texExact(v));

/* ------------------------------------------------------------------ */
/* Sistemas                                                            */
/* ------------------------------------------------------------------ */

function SystemPanel({ st, set, parsed, toMatrix }: {
  st: CalcState; set: (p: Partial<CalcState["sys"]>) => void; parsed: { eq?: Eq; error?: string }[]; toMatrix: (m: Mat) => void;
}) {
  const s = st.sys;
  const [e1, e2] = parsed.map((p) => p.eq);
  const sol = e1 && e2 ? solveSystem(e1, e2) : null;
  const setEq = (i: number, v: string) => { const n = [...s.eqs] as [string, string]; n[i] = v; set({ eqs: n }); };
  return (
    <>
      <div className="section-head"><h2>Equações</h2></div>
      <div className="st-block">
        {[0, 1].map((i) => (
          <div key={i} className="cc-eq" style={{ ["--c" as string]: C(i) }}>
            <ExprField value={s.eqs[i]} onChange={(v) => setEq(i, v)} tex={parsed[i].eq ? texEq(parsed[i].eq!) : undefined} error={parsed[i].error} placeholder="2x + 3y = 7" />
          </div>
        ))}
        {sol && (
          <div className={`cc-kind cc-${sol.kind}`}>
            <b>{sol.kind}</b> {SYSTEM_LABEL[sol.kind]}
            <span>{sol.kind === "SPD" ? "retas concorrentes: uma solução" : sol.kind === "SPI" ? "retas coincidentes: infinitas soluções" : "retas paralelas: nenhuma solução"}</span>
          </div>
        )}
      </div>

      {sol && e1 && e2 && (
        <>
          <div className="section-head"><h2>Resolução</h2>
            <div className="l-switch st-entry">
              <button className={s.steps ? "on" : ""} onClick={() => set({ steps: true })}>Escalonamento</button>
              <button className={!s.steps ? "on" : ""} onClick={() => set({ steps: false })}>Cramer</button>
            </div>
          </div>
          <div className="st-block">
            <div className="cc-formula"><MathTex tex={`\\begin{cases} ${texEq(e1)} \\\\ ${texEq(e2)} \\end{cases}`} /></div>
            {s.steps ? <Elimination e1={e1} e2={e2} /> : <Cramer e1={e1} e2={e2} />}
            <button className="btn small" onClick={() => toMatrix([e1[0], e1[1], e2[0], e2[1]])}>
              <SquareFunction size={13} /> Ver o sistema como transformação
            </button>
            <p className="st-hint">O sistema é <MathTex tex="M \cdot (x, y) = (c_1, c_2)" />. Ele tem uma única solução exatamente quando <MathTex tex="\det M \neq 0" />.</p>
          </div>
        </>
      )}
    </>
  );
}

function Cramer({ e1, e2 }: { e1: Eq; e2: Eq }) {
  const s = solveSystem(e1, e2);
  const d = (a: number, b: number, c: number, e: number) => `\\begin{vmatrix} ${texExact(a)} & ${texExact(b)} \\\\ ${texExact(c)} & ${texExact(e)} \\end{vmatrix}`;
  return (
    <>
      <div className="cc-formula"><MathTex tex={`D = ${d(e1[0], e1[1], e2[0], e2[1])} = ${texExact(s.D)}`} /></div>
      <div className="cc-formula"><MathTex tex={`D_x = ${d(e1[2], e1[1], e2[2], e2[1])} = ${texExact(s.Dx)}`} /></div>
      <div className="cc-formula"><MathTex tex={`D_y = ${d(e1[0], e1[2], e2[0], e2[2])} = ${texExact(s.Dy)}`} /></div>
      {s.kind === "SPD"
        ? <div className="cc-formula cc-big"><MathTex tex={`x = \\tfrac{D_x}{D} = ${texExact(s.x!)}, \\quad y = \\tfrac{D_y}{D} = ${texExact(s.y!)}`} /></div>
        : <p className="st-hint">Com <b>D = 0</b> a regra de Cramer não dá uma solução única: {s.kind === "SPI" ? "como Dx e Dy também são zero, o sistema tem infinitas soluções." : "como Dx ou Dy não é zero, o sistema é impossível."}</p>}
    </>
  );
}

function Elimination({ e1, e2 }: { e1: Eq; e2: Eq }) {
  const s = solveSystem(e1, e2);
  const [a1, b1, c1] = e1, [a2, b2, c2] = e2;
  // Eliminar x (ou y, se x não aparece)
  const useX = Math.abs(a1) > 1e-12 || Math.abs(a2) > 1e-12;
  const [p1, p2] = useX ? [a1, a2] : [b1, b2];
  const k1 = texExact(Math.abs(p1)), k2 = texExact(Math.abs(p2));
  const op = `${Math.abs(p1) === 1 ? "" : k1}L_2 ${p1 * p2 >= 0 ? "-" : "+"} ${Math.abs(p2) === 1 ? "" : k2}L_1`;
  const sgn = p1 >= 0 ? 1 : -1;
  const eb = sgn * (p1 * (useX ? b2 : a2) - p2 * (useX ? b1 : a1));
  const ec = sgn * (p1 * c2 - p2 * c1);
  const v = useX ? "y" : "x";
  const u = useX ? "x" : "y";
  const lines: string[] = [];
  lines.push(`${op}: \\quad ${texLinear([[snap(eb), v]])} = ${texExact(snap(ec))}`);
  if (s.kind === "SPD") {
    const val = useX ? s.y! : s.x!;
    const other = useX ? s.x! : s.y!;
    lines.push(`${v} = ${texExact(val)}`);
    const [pa, pb, pc] = Math.abs(useX ? a1 : b1) > 1e-12 ? e1 : e2;
    const known = (k: number, first: boolean) => (Math.abs(k) < 1e-12 ? "" : `${k < 0 ? "-" : first ? "" : "+"} ${texExact(Math.abs(k))}\\cdot ${paren(val)}`);
    const unknownT = (k: number, first: boolean) => texTerm(k, u, first);
    const lhs = useX ? `${unknownT(pa, true)} ${known(pb, Math.abs(pa) < 1e-12)}` : `${known(pa, true)} ${unknownT(pb, Math.abs(pa) < 1e-12)}`;
    lines.push(`${lhs} = ${texExact(pc)} \\Rightarrow ${u} = ${texExact(other)}`);
  }
  return (
    <>
      {lines.map((t, i) => <div key={i} className="cc-formula"><MathTex tex={t} /></div>)}
      {s.kind === "SPD" && <div className="cc-formula cc-big"><MathTex tex={`S = \\{(${texExact(s.x!)},\\ ${texExact(s.y!)})\\}`} /></div>}
      {s.kind === "SPI" && <p className="st-hint">Sobrou <b>0 = 0</b>: as duas equações dizem a mesma coisa (uma é múltipla da outra). Todo ponto da reta é solução.</p>}
      {s.kind === "SI" && <p className="st-hint">Sobrou <b>0 = {br(ec)}</b>, o que é falso: as retas são paralelas e nunca se encontram.</p>}
    </>
  );
}

