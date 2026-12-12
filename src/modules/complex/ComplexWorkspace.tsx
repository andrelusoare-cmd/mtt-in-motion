import {
  ChevronDown, Divide, Move, Pause, Play, Radical, Shapes, Sparkles, Superscript, type LucideIcon,
} from "lucide-react";
import { useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { MathTex } from "../../components/MathTex";
import { Popover } from "../../components/Popover";
import { pan, toMathX, toMathY, zoomAt, type Viewport } from "../../plot/viewport";
import { useDocument } from "../../shell/documents";
import { inkColor, withStyle } from "../../shell/exportStyles";
import { ModuleActive, TopbarActions } from "../../shell/TopbarActions";
import { br, snap, tex } from "../calc/math";
import { ExprField, Slider } from "../solids/labs/ui";
import { legendBox } from "../stats/kit";
import "../stats/stats.css";
import "../calc/calc.css";
import "./complex.css";
import { applyF, drawComplex, opResult, sup, type Handle } from "./draw";
import {
  abs, abs2, arg, brC, brDeg, clean, conj, mul, parseComplex, polar, pow, roots, texAngle, texC, texCP, texDeg,
  texReal, texSqrtOf, texTrig, where, type C,
} from "./math";
import { ANIMS, DEFAULT_STATE, EXAMPLES, loadState, type Anim, type ComplexState, type Figure, type Fz, type Mode, type Op, type View } from "./state";

const TILES: { id: Mode; label: string; icon: LucideIcon }[] = [
  { id: "plano", label: "Plano", icon: Move },
  { id: "operacoes", label: "Operações", icon: Divide },
  { id: "potencias", label: "Potências", icon: Superscript },
  { id: "raizes", label: "Raízes", icon: Radical },
  { id: "transformacoes", label: "Transformar", icon: Shapes },
];

const ANIM_LABEL: Record<Anim, string> = { girar: "Girar z", aplicar: "Aplicar", elevar: "Elevar" };
const MODE_ANIM: Record<Mode, Anim | null> = { plano: "girar", operacoes: "aplicar", potencias: "elevar", raizes: null, transformacoes: "aplicar" };

type AnimState = { kind: Anim; time: number } | null;
type Part = "plano" | "ops" | "pot" | "rai" | "tra";

export function ComplexWorkspace() {
  const isActive = useContext(ModuleActive);
  const [st, setSt] = useState<ComplexState>(DEFAULT_STATE);
  const [anim, setAnimState] = useState<AnimState>(null);
  const animRef = useRef<AnimState>(null);
  const setAnim = useCallback((a: AnimState) => { animRef.current = a; setAnimState(a); }, []);
  const [shown, setShown] = useState<number | null>(null);
  const pendingPlay = useRef<number | undefined>(undefined);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [hover, setHover] = useState<string | null>(null);
  const mode = st.mode;

  const setPart = useCallback(<K extends Part>(k: K, p: Partial<ComplexState[K]>) =>
    setSt((s) => ({ ...s, [k]: { ...s[k], ...p } })), []);
  const setView = useCallback((v: View) => setSt((s) => ({ ...s, views: { ...s.views, [s.mode]: v } })), []);

  const viewport: Viewport = { ...st.views[mode], width: size.w, height: size.h };
  const vpRef = useRef(viewport);
  vpRef.current = viewport;

  /* ---------- Animações ---------- */
  const startAnim = (kind: Anim) => {
    if (kind === "aplicar") setPart(mode === "transformacoes" ? "tra" : "ops", { t: 0 });
    if (kind === "elevar") setShown(0);
    setAnim({ kind, time: 0 });
  };
  const stopAnim = () => { setAnim(null); setShown(null); };
  const toggleAnim = (kind: Anim) => (anim?.kind === kind ? stopAnim() : startAnim(kind));

  const stepAnim = (dt: number) => {
    const a = animRef.current;
    if (!a) return;
    const time = a.time + dt;
    switch (a.kind) {
      case "girar": {
        const z = st.plano.z;
        const r = abs(z) || 2;
        setPart("plano", { z: polar(r, Math.atan2(z[1], z[0]) + dt * (Math.PI / 4)) });
        if (time > 8) { setAnim(null); return; }
        break;
      }
      case "aplicar": {
        const u = Math.min(1, time / 1.8);
        const e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        if (mode === "transformacoes") setPart("tra", { t: e }); else setPart("ops", { t: e });
        if (u >= 1) { setAnim(null); return; }
        break;
      }
      case "elevar": {
        const n = st.pot.n;
        const k = Math.min(n, time / 0.7);
        setShown(k);
        if (k >= n) { setAnim(null); setShown(null); return; }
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
    if (a && MODE_ANIM[mode] !== a.kind) { setAnim(null); setShown(null); }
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

  const drawInput = { st, hover, ink: (c: string) => c, shown };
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
        handlesRef.current = drawComplex(ctx, v, drawRef.current);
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
    return best;
  };

  /** Arredonda para a grade quando perto dela (a menos de 7 px), senão para `fine`. */
  const snapTo = (val: number, grid: number, fine: number) => {
    const g = Math.round(val / grid) * grid;
    if (Math.abs(g - val) * vpRef.current.scale < 7) return snap(g);
    return snap(Math.round(val / fine) * fine);
  };

  const moveHandle = (id: string, x: number, y: number) => {
    const v = vpRef.current;
    const fine = 10 ** Math.floor(Math.log10(40 / v.scale)) / 2;
    const p: C = [snapTo(toMathX(v, x), 0.5, fine), snapTo(toMathY(v, y), 0.5, fine)];
    switch (mode) {
      case "plano": setPart("plano", { z: p }); break;
      case "operacoes": setPart("ops", id === "z" ? { z: p, t: 1 } : { w: p, t: 1 }); break;
      case "potencias": setPart("pot", { z: p }); break;
      case "raizes": setPart("rai", { w: p }); break;
      case "transformacoes": setPart("tra", { c: p, t: 1 }); break;
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const { x, y } = local(e);
    (e.target as Element).setPointerCapture(e.pointerId);
    const h = hitHandle(x, y);
    if (h) {
      drag.current = { kind: "handle", id: h };
      if (anim) stopAnim();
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
    const c = h ? "grab" : "default";
    if (c !== cursor) setCursor(c === "default" ? "grab" : "pointer");
  };
  const onPointerUp = () => {
    drag.current = null;
    setCursor(hover ? "pointer" : "grab");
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
  const startAnimRef = useRef(startAnim);
  startAnimRef.current = startAnim;
  const startAnimFor = (k: Anim) => startAnimRef.current(k);
  const pickExample = (i: number) => {
    const ex = EXAMPLES[mode][i];
    setSt((s) => ({ ...s, ...ex.patch, views: ex.view ? { ...s.views, [mode]: ex.view } : s.views }));
    setExamplesOpen(false);
    stopAnim();
    clearTimeout(pendingPlay.current);
    if (ex.play) pendingPlay.current = window.setTimeout(() => startAnimFor(ex.play!), 350);
  };

  /* ---------- Salvar / abrir / exportar ---------- */
  useDocument("complex", {
    suggestedName: () => ({ plano: "numero-complexo", operacoes: "operacoes-complexos", potencias: "potencias-complexos", raizes: "raizes-complexas", transformacoes: "transformacao-complexa" })[mode],
    serialize: () => st,
    load: (data) => {
      const next = loadState(data);
      setSt(next);
      stopAnim();
      clearTimeout(pendingPlay.current);
      const play = (data as Record<string, unknown>).play;
      if (typeof play === "string" && (ANIMS as string[]).includes(play)) pendingPlay.current = window.setTimeout(() => startAnimFor(play as Anim), 400);
    },
    imageSize: () => ({ width: size.w, height: size.h }),
    hasLegend: true,
    paint: (ctx, o) => withStyle(o.style, () => {
      drawComplex(ctx, vpRef.current, { st, hover: null, ink: (c) => inkColor(o.style, c), shown: null });
      if (o.legend) legendBox({ ctx, w: size.w, h: size.h, ink: (c) => inkColor(o.style, c), t: 0, tw: (_k, v) => v }, legendLines(st).map((l) => ({ ...l, color: l.color && inkColor(o.style, l.color) })), o.legendPlacement ?? { x: 16, y: 16, scale: 1 });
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
      </TopbarActions>

      <div className="workspace calc complex">
        <aside className="sidebar st-side cc-side">
          <div className="section-head"><h2>Explorar</h2></div>
          <div className="st-tiles cc-tiles">
            {TILES.map(({ id, label, icon: Icon }) => (
              <button key={id} className={`s-tile ${mode === id ? "on" : ""}`} onClick={() => setSt((s) => ({ ...s, mode: id }))}>
                <Icon size={18} /><span>{label}</span>
              </button>
            ))}
          </div>
          {mode === "plano" && <PlanePanel st={st} set={(p) => setPart("plano", p)} />}
          {mode === "operacoes" && <OpsPanel st={st} set={(p) => setPart("ops", p)} />}
          {mode === "potencias" && <PowersPanel st={st} set={(p) => setPart("pot", p)} play={() => toggleAnim("elevar")} playing={anim?.kind === "elevar"} />}
          {mode === "raizes" && <RootsPanel st={st} set={(p) => setPart("rai", p)} />}
          {mode === "transformacoes" && <MapPanel st={st} set={(p) => setPart("tra", p)} />}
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
  plano: "Arraste o ponto z · Arraste o fundo para mover · Roda do mouse: zoom",
  operacoes: "Arraste z e w e veja o resultado mudar",
  potencias: "Arraste z: |z| > 1 a espiral abre, |z| < 1 ela fecha",
  raizes: "Arraste w: as raízes giram juntas, sempre num polígono regular",
  transformacoes: "Arraste c (quando houver) e use “Aplicar” para ver a figura se mover",
};

const OP_NAME: Record<Op, string> = { soma: "Soma", subtracao: "Subtração", produto: "Produto", divisao: "Divisão" };
const OP_SIGN: Record<Op, string> = { soma: "+", subtracao: "−", produto: "·", divisao: "÷" };
const FZ_NAME: Record<Fz, string> = { mult: "c · z", soma: "z + c", conj: "z̄", quadrado: "z²", inverso: "1/z" };
const FIG_NAME: Record<Figure, string> = { casinha: "Casinha", grade: "Grade", circulo: "Círculo" };

function legendLines(st: ComplexState): { text: string; color?: string }[] {
  const P = ["#7c9cff", "#ff6b8b", "#3ddc97", "#ffc145", "#4fd1e8", "#c084fc", "#ff8c42", "#d8dee9"];
  switch (st.mode) {
    case "plano": {
      const z = st.plano.z;
      const out = [{ text: `z = ${brC(z)}`, color: P[0] }, { text: `|z| = ${br(abs(z), 3)}   arg z = ${brDeg(arg(z))}` }];
      if (st.plano.conj) out.push({ text: `z̄ = ${brC(conj(z))}`, color: P[6] });
      return out;
    }
    case "operacoes": {
      const { z, w, op } = st.ops;
      return [{ text: `z = ${brC(z)}`, color: P[0] }, { text: `w = ${brC(w)}`, color: P[1] }, { text: `z ${OP_SIGN[op]} w = ${brC(clean(opResult(st, 1)))}`, color: P[3] }];
    }
    case "potencias": {
      const { z, n } = st.pot;
      return [{ text: `z = ${brC(z)}`, color: P[0] }, { text: `z${sup(n)} = ${brC(pow(z, n))}`, color: P[3] }];
    }
    case "raizes": {
      const { w, n } = st.rai;
      return [{ text: `w = ${brC(w)}`, color: P[3] }, { text: `${n} raízes ${n === 2 ? "quadradas" : n === 3 ? "cúbicas" : `de índice ${n}`} de w`, color: P[0] }];
    }
    case "transformacoes": {
      const { f, c } = st.tra;
      return [{ text: `f(z) = ${FZ_NAME[f].replace("c", brC(c).includes(" ") ? `(${brC(c)})` : brC(c))}`, color: P[3] }];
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

const C_ = (i: number) => `var(--palette-${i})`;

/** Campo de número complexo: aceita 3 + 4i, 2(cos 60° + i sen 60°), e^(iπ/3)… */
function CxField({ value, onChange, name, color }: { value: C; onChange: (z: C) => void; name: string; color?: string }) {
  const [text, setText] = useState(`${name} = ${brC(value, 4).replace(/−/g, "-")}`);
  const [focus, setFocus] = useState(false);
  const [error, setError] = useState<string | undefined>();
  useEffect(() => { if (!focus) { setText(`${name} = ${brC(value, 4).replace(/−/g, "-")}`); setError(undefined); } }, [value, focus, name]);
  return (
    <div className="cx-field" style={color ? { ["--c" as string]: color } : undefined}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}>
      <ExprField value={text} placeholder={`${name} = 3 + 4i`} error={error} tex={error ? undefined : `${name} = ${texC(value)}`}
        onChange={(t) => {
          setText(t);
          const r = parseComplex(t);
          if (r.z) { setError(undefined); onChange(r.z); } else setError(r.error);
        }} />
    </div>
  );
}

const pr = (x: number) => { const t = texReal(x); return x < 0 || /sqrt|frac/.test(t) ? `(${t})` : t; };

/* ------------------------------------------------------------------ */
/* Plano de Argand-Gauss                                               */
/* ------------------------------------------------------------------ */

function PlanePanel({ st, set }: { st: ComplexState; set: (p: Partial<ComplexState["plano"]>) => void }) {
  const s = st.plano, z = s.z, [a, b] = z;
  const r = abs(z), t = arg(z);
  return (
    <>
      <div className="section-head"><h2>Número</h2></div>
      <div className="st-block">
        <CxField value={z} onChange={(z) => set({ z })} name="z" color={C_(0)} />
        <div className="st-measures">
          <Measure label="Re(z)" value={br(a, 4)} color={C_(2)} />
          <Measure label="Im(z)" value={br(b, 4)} color={C_(1)} />
          <Measure label="Onde está" value={where(z)} />
          <Measure label="Módulo |z|" value={br(r, 4)} color={C_(0)} />
          <Measure label="Argumento" value={r < 1e-12 ? "—" : brDeg(t)} color={C_(3)} />
        </div>
      </div>

      <div className="section-head"><h2>Mostrar</h2></div>
      <div className="st-block">
        <div className="st-checks">
          <Check label="Partes real e imaginária" checked={s.parts} onChange={(parts) => set({ parts })} color={C_(2)} />
          <Check label="Argumento θ" checked={s.angle} onChange={(angle) => set({ angle })} color={C_(3)} />
          <Check label="Conjugado z̄" checked={s.conj} onChange={(c) => set({ conj: c })} color={C_(6)} />
          <Check label="Oposto −z" checked={s.opp} onChange={(opp) => set({ opp })} color={C_(4)} />
          <Check label="Circunferência |z|" checked={s.circle} onChange={(circle) => set({ circle })} color={C_(7)} />
        </div>
      </div>

      <div className="section-head"><h2>Formas</h2></div>
      <div className="st-block">
        <div className="cc-formula"><MathTex tex={`\\text{algébrica: } z = ${texC(z)}`} /></div>
        {r > 1e-12 && (
          <>
            <div className="cc-formula"><MathTex tex={`|z| = \\sqrt{a^2 + b^2} = \\sqrt{${pr(a)}^2 + ${pr(b)}^2} = ${texSqrtOf(Number(abs2(z).toFixed(9)))}`} /></div>
            <div className="cc-formula"><MathTex tex={`\\cos\\theta = \\tfrac{a}{|z|} \\approx ${tex(a / r, 4)}, \\quad \\operatorname{sen}\\theta = \\tfrac{b}{|z|} \\approx ${tex(b / r, 4)}`} /></div>
            <div className="cc-formula"><MathTex tex={`\\theta = ${texAngle(t)}${texAngle(t).includes("pi") ? ` = ${texDeg(t)}` : ""}`} /></div>
            <div className="cc-formula cc-big"><MathTex tex={`z = ${texTrig(z)}`} /></div>
            <div className="cc-formula"><MathTex tex={`\\text{exponencial: } z = ${texSqrtOf(Number(abs2(z).toFixed(9))).replace(/^1$/, "")}\\,e^{${texAngle(t).includes("pi") ? texAngle(t) : tex(t, 4)}\,i}`} /></div>
          </>
        )}
        {s.conj && <div className="cc-formula"><MathTex tex={`z\\cdot\\bar z = ${texCP(z)}${texCP(conj(z))} = ${texReal(abs2(z))} = |z|^2`} /></div>}
        <p className="st-hint">
          Todo número complexo <b>z = a + bi</b> é um ponto do plano: <b style={{ color: C_(2) }}>a</b> no eixo real, <b style={{ color: C_(1) }}>b</b> no eixo imaginário.
          O <b>módulo</b> é a distância até a origem e o <b>argumento</b> é o ângulo com o eixo real positivo, medido no sentido anti-horário.
        </p>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Operações                                                           */
/* ------------------------------------------------------------------ */

function OpsPanel({ st, set }: { st: ComplexState; set: (p: Partial<ComplexState["ops"]>) => void }) {
  const { z, w, op, t } = st.ops;
  const [a, b] = z, [c, d] = w;
  const res = clean(opResult(st, 1));
  const lines: string[] = [];
  if (op === "soma") lines.push(`${texCP(z)} + ${texCP(w)} = (${texReal(a)} + ${pr(c)}) + (${texReal(b)} + ${pr(d)})i`);
  if (op === "subtracao") lines.push(`${texCP(z)} - ${texCP(w)} = (${texReal(a)} - ${pr(c)}) + (${texReal(b)} - ${pr(d)})i`);
  if (op === "produto") {
    lines.push(`${texCP(z)}\\cdot${texCP(w)} = ${pr(a)}\\cdot${pr(c)} + ${pr(a)}\\cdot${pr(d)}\\,i + ${pr(b)}\\cdot${pr(c)}\\,i + ${pr(b)}\\cdot${pr(d)}\\,i^2`);
    lines.push(`= (${texReal(a * c)} - ${pr(b * d)}) + (${texReal(a * d)} + ${pr(b * c)})i \\quad (i^2 = -1)`);
  }
  if (op === "divisao" && abs2(w) > 1e-12) {
    lines.push(`\\dfrac{z}{w} = \\dfrac{z\\cdot\\bar w}{w\\cdot\\bar w} = \\dfrac{${texCP(z)}\\cdot${texCP(conj(w))}}{${pr(c)}^2 + ${pr(d)}^2}`);
    lines.push(`= \\dfrac{${texC(clean(mul(z, conj(w))))}}{${texReal(abs2(w))}}`);
  }
  const polarForm = op === "produto" || op === "divisao";
  return (
    <>
      <div className="section-head"><h2>Números</h2></div>
      <div className="st-block">
        <CxField value={z} onChange={(z) => set({ z, t: 1 })} name="z" color={C_(0)} />
        <CxField value={w} onChange={(w) => set({ w, t: 1 })} name="w" color={C_(1)} />
        <div className="s-chips cc-chips">
          {(Object.keys(OP_NAME) as Op[]).map((k) => <button key={k} className={`s-chip ${op === k ? "on" : ""}`} onClick={() => set({ op: k, t: 1 })}>{OP_NAME[k]}</button>)}
        </div>
        <Slider label="Operação aplicada" value={t} min={0} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} onChange={(t) => set({ t })} />
      </div>

      <div className="section-head"><h2>Conta</h2></div>
      <div className="st-block">
        {lines.map((l, i) => <div key={i} className="cc-formula"><MathTex tex={l} /></div>)}
        <div className="cc-formula cc-big"><MathTex tex={op === "divisao" && abs2(w) < 1e-12 ? "\\text{não existe divisão por } 0" : `z ${OP_SIGN[op] === "÷" ? "\\div" : OP_SIGN[op] === "·" ? "\\cdot" : OP_SIGN[op] === "−" ? "-" : "+"} w = ${texC(res)}`} /></div>
        {polarForm && abs(z) > 1e-12 && abs(w) > 1e-12 && (
          <>
            <div className="st-measures">
              <Measure label="|z|" value={br(abs(z), 3)} color={C_(0)} />
              <Measure label="|w|" value={br(abs(w), 3)} color={C_(1)} />
              <Measure label={op === "produto" ? "|z·w|" : "|z/w|"} value={br(abs(res), 3)} color={C_(3)} />
              <Measure label="α = arg z" value={brDeg(arg(z), 1)} color={C_(0)} />
              <Measure label="β = arg w" value={brDeg(arg(w), 1)} color={C_(1)} />
              <Measure label={op === "produto" ? "α + β" : "α − β"} value={brDeg(op === "produto" ? arg(z) + arg(w) : arg(z) - arg(w), 1)} color={C_(3)} />
            </div>
            <div className="cc-formula"><MathTex tex={op === "produto" ? "|z\\cdot w| = |z|\\cdot|w|, \\quad \\arg(z\\cdot w) = \\alpha + \\beta" : "\\left|\\tfrac{z}{w}\\right| = \\tfrac{|z|}{|w|}, \\quad \\arg\\tfrac{z}{w} = \\alpha - \\beta"} /></div>
          </>
        )}
        <p className="st-hint">
          {op === "soma" && <>Somar complexos é somar vetores: a parte real com a real, a imaginária com a imaginária. O resultado é a diagonal do <b>paralelogramo</b> formado por z e w.</>}
          {op === "subtracao" && <>z − w é o vetor que vai da ponta de <b style={{ color: C_(1) }}>w</b> até a ponta de <b style={{ color: C_(0) }}>z</b>. Por isso <b>|z − w|</b> é a distância entre os dois pontos.</>}
          {op === "produto" && <>Multiplicar por w <b>gira</b> z pelo ângulo de w e <b>multiplica</b> o tamanho por |w|. Multiplicar por i, que tem módulo 1 e argumento 90°, só gira 90°.</>}
          {op === "divisao" && <>Para dividir, multiplicamos em cima e embaixo pelo <b>conjugado</b> do denominador: embaixo fica |w|², um número real. No plano, dividir por w gira z para trás pelo ângulo de w e divide o tamanho por |w|.</>}
        </p>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Potências                                                           */
/* ------------------------------------------------------------------ */

function PowersPanel({ st, set, play, playing }: { st: ComplexState; set: (p: Partial<ComplexState["pot"]>) => void; play: () => void; playing: boolean }) {
  const { z, n, spiral, unit } = st.pot;
  const zn = pow(z, n);
  const r = abs(z), t = arg(z);
  const isI = Math.abs(z[0]) < 1e-9 && Math.abs(z[1] - 1) < 1e-9;
  const rows = Array.from({ length: Math.min(n, 12) + 1 }, (_, k) => k);
  const rho = texSqrtOf(Number(abs2(z).toFixed(9)));
  return (
    <>
      <div className="section-head"><h2>Base e expoente</h2></div>
      <div className="st-block">
        <CxField value={z} onChange={(z) => set({ z })} name="z" color={C_(0)} />
        <Slider label={<>Expoente <i>n</i></>} value={n} min={1} max={24} step={1} format={(v) => String(v)} onChange={(n) => set({ n })} />
        <div className="st-checks">
          <Check label="Espiral" checked={spiral} onChange={(spiral) => set({ spiral })} color={C_(3)} />
          <Check label="Círculo unitário" checked={unit} onChange={(unit) => set({ unit })} color={C_(7)} />
        </div>
        <div className="st-actions">
          <button className={`btn small ${playing ? "on" : ""}`} onClick={play}>{playing ? <Pause size={13} /> : <Play size={13} />} Mostrar z, z², z³… uma a uma</button>
        </div>
      </div>

      <div className="section-head"><h2>De Moivre</h2></div>
      <div className="st-block">
        <div className="cc-formula"><MathTex tex={"z^n = \\rho^n\\left(\\cos n\\theta + i\\,\\operatorname{sen} n\\theta\\right)"} /></div>
        {r > 1e-12 && (
          <>
            <div className="cc-formula"><MathTex tex={`z = ${texTrig(z)}`} /></div>
            <div className="cc-formula"><MathTex tex={`z^{${n}} = ${rho === "1" ? "" : `(${rho})^{${n}}`}\\left(\\cos ${n}\\cdot${texAngle(t)} + i\\,\\operatorname{sen} ${n}\\cdot${texAngle(t)}\\right)`} /></div>
          </>
        )}
        <div className="cc-formula cc-big"><MathTex tex={`z^{${n}} = ${texC(zn)}`} /></div>
        <div className="st-measures">
          <Measure label={`|z${sup(n)}|`} value={br(abs(zn), 4)} color={C_(3)} />
          <Measure label={`n·θ`} value={brDeg(n * t, 1)} />
          <Measure label="Volta reduzida" value={r < 1e-12 ? "—" : brDeg(((n * t) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), 1)} />
        </div>
        <p className="st-hint">
          {isI
            ? <>As potências de <b>i</b> se repetem de 4 em 4: i⁰ = 1, i¹ = i, i² = −1, i³ = −i. Para achar iⁿ, use o resto de n por 4: <b>i{sup(n)} = i{sup(n % 4)} = {brC(zn)}</b>.</>
            : <>A cada multiplicação por z, o ponto gira <b>θ = {brDeg(t, 1)}</b> e o módulo é multiplicado por <b>{br(r, 3)}</b>. {r > 1.0001 ? "Como |z| > 1, a espiral se abre." : r < 0.9999 ? "Como |z| < 1, a espiral se fecha em direção à origem." : "Como |z| = 1, as potências ficam sobre o círculo unitário."}</>}
        </p>
      </div>

      <div className="section-head"><h2>Tabela</h2></div>
      <table className="st-table cc-table">
        <thead><tr><th>k</th><th style={{ color: C_(3) }}>z^k</th><th>|z^k|</th><th>arg</th></tr></thead>
        <tbody>
          {rows.map((k) => { const p = pow(z, k); return (
            <tr key={k}><td>{k}</td><td>{brC(p, 3)}</td><td>{br(abs(p), 3)}</td><td>{abs(p) < 1e-12 ? "—" : brDeg(arg(p), 1)}</td></tr>
          ); })}
        </tbody>
      </table>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Raízes                                                              */
/* ------------------------------------------------------------------ */

function RootsPanel({ st, set }: { st: ComplexState; set: (p: Partial<ComplexState["rai"]>) => void }) {
  const { w, n, polygon } = st.rai;
  const rs = roots(w, n);
  const r = abs(w), t = arg(w);
  const rr = r ** (1 / n);
  const rrTex = (() => { const p = Math.round(rr ** 2 * 1e9) / 1e9; const s = texSqrtOf(p); return s.length < 14 ? s : tex(rr, 4); })();
  const poly = ["", "", "segmento", "triângulo equilátero", "quadrado", "pentágono regular", "hexágono regular", "heptágono regular", "octógono regular", "eneágono regular", "decágono regular", "polígono regular de 11 lados", "dodecágono regular"][n];
  return (
    <>
      <div className="section-head"><h2>Radicando e índice</h2></div>
      <div className="st-block">
        <CxField value={w} onChange={(w) => set({ w })} name="w" color={C_(3)} />
        <Slider label={<>Índice <i>n</i></>} value={n} min={2} max={12} step={1} format={(v) => String(v)} onChange={(n) => set({ n })} />
        <Check label="Ligar as raízes (polígono)" checked={polygon} onChange={(polygon) => set({ polygon })} color={C_(0)} />
      </div>

      <div className="section-head"><h2>Fórmula</h2></div>
      <div className="st-block">
        <div className="cc-formula"><MathTex tex={"w_k = \\sqrt[n]{\\rho}\\left(\\cos\\tfrac{\\theta + 2k\\pi}{n} + i\\,\\operatorname{sen}\\tfrac{\\theta + 2k\\pi}{n}\\right)"} /></div>
        {r > 1e-12 && <div className="cc-formula"><MathTex tex={`w = ${texTrig(w)}`} /></div>}
        <div className="st-measures">
          <Measure label="Raio" value={br(rr, 4)} color={C_(0)} />
          <Measure label="1ª raiz" value={r < 1e-12 ? "—" : brDeg(t / n, 1)} />
          <Measure label="Entre raízes" value={`${br(360 / n, 2)}°`} color={C_(5)} />
        </div>
        <p className="st-hint">
          As {n} raízes ficam numa circunferência de raio <MathTex tex={`\\sqrt[${n}]{${tex(r, 3)}} = ${rrTex}`} />, separadas por <b>360°/{n} = {br(360 / n, 2)}°</b>: são os vértices de um <b>{poly}</b>. A soma de todas elas é zero.
        </p>
      </div>

      <div className="section-head"><h2>Raízes</h2></div>
      <table className="st-table cc-table">
        <thead><tr><th>k</th><th style={{ color: C_(0) }}>w_k</th><th>arg</th></tr></thead>
        <tbody>
          {rs.map((p, k) => <tr key={k}><td>{k}</td><td><MathTex tex={texC(p)} /></td><td>{brDeg(arg(p), 1)}</td></tr>)}
        </tbody>
      </table>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Transformações                                                      */
/* ------------------------------------------------------------------ */

function MapPanel({ st, set }: { st: ComplexState; set: (p: Partial<ComplexState["tra"]>) => void }) {
  const { f, c, figure, t } = st.tra;
  const sample: C = [1, 1];
  const fs = applyF(f, c, sample);
  const desc: Record<Fz, ReactNode> = {
    mult: <>Multiplicar por <b>c</b> gira o plano todo pelo argumento de c (<b>{brDeg(arg(c), 1)}</b>) e amplia pelo módulo de c (<b>{br(abs(c), 3)}</b>). É uma <b>rotação seguida de homotetia</b>: as figuras não se deformam.</>,
    soma: <>Somar <b>c</b> a todos os pontos é uma <b>translação</b> pelo vetor c: a figura anda sem girar nem mudar de tamanho.</>,
    conj: <>O conjugado troca o sinal da parte imaginária: é a <b>reflexão</b> no eixo real. Repare que a casinha fica espelhada.</>,
    quadrado: <>Elevar ao quadrado <b>dobra os ângulos</b> e eleva os módulos ao quadrado. Retas viram parábolas e o 1º quadrante cobre o semiplano de cima.</>,
    inverso: <>1/z tem módulo 1/|z| e argumento −arg z: troca o que está dentro do <b>círculo unitário</b> pelo que está fora (e reflete no eixo real). Retas e círculos viram retas ou círculos.</>,
  };
  return (
    <>
      <div className="section-head"><h2>Função</h2></div>
      <div className="st-block">
        <div className="s-chips cc-chips">
          {(Object.keys(FZ_NAME) as Fz[]).map((k) => <button key={k} className={`s-chip ${f === k ? "on" : ""}`} onClick={() => set({ f: k, t: 1 })}>f(z) = {FZ_NAME[k]}</button>)}
        </div>
        {(f === "mult" || f === "soma") && <CxField value={c} onChange={(c) => set({ c, t: 1 })} name="c" color={C_(5)} />}
        <div className="s-chips">
          {(Object.keys(FIG_NAME) as Figure[]).map((k) => <button key={k} className={`s-chip ${figure === k ? "on" : ""}`} onClick={() => set({ figure: k })}>{FIG_NAME[k]}</button>)}
        </div>
        <Slider label="Transformação aplicada" value={t} min={0} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} onChange={(t) => set({ t })} />
      </div>

      <div className="section-head"><h2>O que ela faz</h2></div>
      <div className="st-block">
        <div className="cc-formula"><MathTex tex={`f(${texC(sample)}) = ${texC(clean(fs))}`} /></div>
        {f === "mult" && <div className="cc-formula"><MathTex tex={`c = ${texC(c)} = ${texTrig(c)}`} /></div>}
        <p className="st-hint">{desc[f]}</p>
      </div>
    </>
  );
}
