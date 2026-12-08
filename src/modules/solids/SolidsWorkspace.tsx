import {
  Axis3d, Box, Boxes, Cone, Cylinder, Eye, Globe, Grid3x3, Hexagon, Pause, Play, Pyramid, RotateCcw,
  Rotate3d, Scissors, type LucideIcon,
} from "lucide-react";
import { useContext, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { MathTex } from "../../components/MathTex";
import { formatNumber } from "../../plot/renderer";
import { bool, isObj, num, oneOf, useDocument, type DocumentHandler } from "../../shell/documents";
import { styleBackground } from "../../shell/exportStyles";
import { ModuleActive, TopbarActions } from "../../shell/TopbarActions";
import { isSnapshot, onScene, useSceneHandler } from "../lesson/scene";
import {
  buildModel, defaultValues, eulerCounts, fullName, measures, SOLIDS, solidInfo, type ParamDef, type SolidKind,
  type SolidModel,
} from "./catalog";
import type { Section } from "./geometry";
import { SolidScene, type Projection, type SavedCamera, type SectionConfig, type ViewMode, type ViewPreset } from "./SolidScene";
import { SOLID_COLORS } from "./theme";
import "./solids.css";
import { LabDocuments, useLabDocument } from "./labs/labDocs";
import { LabSwitcher, LABS, type LabId } from "./labs/LabSwitcher";

const ICONS: Record<SolidKind, LucideIcon> = {
  cubo: Box, paralelepipedo: Boxes, prisma: Hexagon, piramide: Pyramid, cilindro: Cylinder, cone: Cone, esfera: Globe,
};

const MODES: { id: ViewMode; label: string }[] = [
  { id: "solido", label: "Sólido" },
  { id: "aramado", label: "Aramado" },
  { id: "transparente", label: "Transparente" },
  { id: "planificacao", label: "Planificação" },
];

const VIEWS: { id: ViewPreset; label: string; tip: string }[] = [
  { id: "perspectiva", label: "3D", tip: "Vista em perspectiva" },
  { id: "frente", label: "Frente", tip: "Vista frontal (ortográfica)" },
  { id: "lado", label: "Lado", tip: "Vista lateral (ortográfica)" },
  { id: "topo", label: "Topo", tip: "Vista superior (ortográfica)" },
];

const TILTS = [
  { label: "Horizontal", value: 0 },
  { label: "Inclinado", value: 35 },
  { label: "Vertical", value: 90 },
];

const UNIT: Record<string, string> = { "u": " u", "u²": " u²", "u³": " u³", "": "" };

/** Construtor de sólidos (cubo, prisma, cilindro...). */
export function SolidsBuilder() {
  const active = useContext(ModuleActive);
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SolidScene | null>(null);

  const [kind, setKind] = useState<SolidKind>("cubo");
  const [values, setValues] = useState<Record<SolidKind, Record<string, number>>>(
    () => Object.fromEntries(SOLIDS.map((s) => [s.kind, defaultValues(s.kind)])) as Record<SolidKind, Record<string, number>>,
  );
  const [color, setColor] = useState(SOLID_COLORS[0]);
  const [mode, setMode] = useState<ViewMode>("solido");
  const [view, setView] = useState<ViewPreset | null>("perspectiva");
  const [projection, setProjection] = useState<Projection>("perspectiva");
  const [autoRotate, setAutoRotate] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(false);
  const [cutOn, setCutOn] = useState(false);
  const [cut, setCut] = useState<SectionConfig>({ tilt: 0, position: 0.5, showRemoved: true });
  const [section, setSection] = useState<Section | null>(null);
  const [netT, setNetT] = useState(0);
  const [netPlaying, setNetPlaying] = useState(false);
  const netDir = useRef(1);

  const v = values[kind];
  const model = useMemo<SolidModel>(() => buildModel(kind, v), [kind, v]);
  const info = solidInfo(kind);
  const canUnfold = kind !== "esfera";

  // Cria a cena uma vez
  useEffect(() => {
    const s = new SolidScene(hostRef.current!);
    s.onInteract = () => setView(null);
    sceneRef.current = s;
    return () => { s.dispose(); sceneRef.current = null; };
  }, []);

  useEffect(() => { sceneRef.current?.setActive(active); }, [active]);
  useEffect(() => { sceneRef.current?.setColor(color); }, [color]);
  useEffect(() => {
    const s = sceneRef.current!;
    s.setModel(model);
    setSection(s.setSection(cutOn ? cut : null));
  }, [model]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setSection(sceneRef.current?.setSection(cutOn ? cut : null) ?? null); }, [cutOn, cut]);
  useEffect(() => { sceneRef.current?.setMode(mode); }, [mode]);
  useEffect(() => { sceneRef.current?.setNetProgress(netT); }, [netT, model]);
  useEffect(() => { sceneRef.current?.setAutoRotate(autoRotate); }, [autoRotate]);
  useEffect(() => { sceneRef.current?.setGrid(showGrid); }, [showGrid]);
  useEffect(() => { sceneRef.current?.setAxes(showAxes); }, [showAxes]);

  // A esfera não tem planificação
  useEffect(() => { if (!canUnfold && mode === "planificacao") setMode("solido"); }, [canUnfold, mode]);

  // Animação da planificação (vai até o fim e para)
  useEffect(() => {
    if (!netPlaying) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let done = false;
      setNetT((t) => {
        const next = Math.min(1, Math.max(0, t + netDir.current * dt / 2.6));
        if (next === 0 || next === 1) done = true;
        return next;
      });
      if (done) setNetPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [netPlaying]);

  const toggleNetPlay = () => {
    if (netPlaying) { setNetPlaying(false); return; }
    netDir.current = netT >= 1 ? -1 : netT <= 0 ? 1 : netDir.current;
    setNetPlaying(true);
  };

  const chooseMode = (m: ViewMode) => {
    setMode(m);
    if (m === "planificacao") {
      sceneRef.current?.setProjection("perspectiva");
      setProjection("perspectiva");
      setView(null);
      setNetT(0);
      netDir.current = 1;
      setNetPlaying(true);
    } else if (mode === "planificacao") {
      setNetPlaying(false);
      setView("perspectiva");
    }
  };

  const goTo = (p: ViewPreset) => {
    const s = sceneRef.current!;
    const proj: Projection = p === "perspectiva" ? "perspectiva" : "ortografica";
    s.setProjection(proj);
    setProjection(proj);
    s.goToView(p);
    setView(p);
  };

  // Modo aula: mostra o sólido, o modo e o corte pedidos pelo roteiro
  useSceneHandler("solids", (s) => {
    const m = s.mode ?? "solido";
    setKind(s.kind);
    setValues((all) => ({ ...all, [s.kind]: { ...defaultValues(s.kind), ...s.values } }));
    setCutOn(!!s.cut && m !== "planificacao");
    if (s.cut) setCut((c) => ({ ...c, ...s.cut }));
    setAutoRotate(!!s.autoRotate);
    chooseMode(m);
    if (m !== "planificacao") goTo("perspectiva");
  });

  const toggleProjection = () => {
    const next: Projection = projection === "perspectiva" ? "ortografica" : "perspectiva";
    sceneRef.current?.setProjection(next);
    setProjection(next);
  };

  const resetView = () => {
    if (mode === "planificacao") sceneRef.current?.goToView("net");
    else goTo("perspectiva");
  };

  const setParam = (key: string, value: number) =>
    setValues((all) => ({ ...all, [kind]: { ...all[kind], [key]: value } }));

  // ---------- Salvar / abrir / exportar ----------
  const pendingCamera = useRef<SavedCamera | null>(null);
  const [cameraTick, setCameraTick] = useState(0);
  // Declarado depois dos efeitos do modelo e do modo: a câmera salva vence o enquadramento automático
  useEffect(() => {
    const c = pendingCamera.current, sc = sceneRef.current;
    if (!c || !sc) return;
    pendingCamera.current = null;
    sc.setCamera(c);
  }, [cameraTick]);

  useLabDocument("solidos", {
    suggestedName: () => `solido-${kind}`,
    serialize: () => ({
      kind, values, color, mode, netT, cutOn, cut, showGrid, showAxes,
      camera: sceneRef.current?.getCamera() ?? null,
    }),
    load: (data) => {
      if (!isObj(data)) throw new Error("O arquivo de sólidos está incompleto.");
      const k = oneOf(data.kind, SOLIDS.map((x) => x.kind), "cubo");
      const saved = isObj(data.values) ? data.values : {};
      const vals = Object.fromEntries(SOLIDS.map((sol) => {
        const own = isObj(saved[sol.kind]) ? (saved[sol.kind] as Record<string, unknown>) : {};
        const base = defaultValues(sol.kind);
        for (const p of sol.params) {
          let x = Math.min(p.max, Math.max(p.min, num(own[p.key], base[p.key])));
          if (p.integer) x = Math.round(x);
          base[p.key] = x;
        }
        return [sol.kind, base];
      })) as Record<SolidKind, Record<string, number>>;
      const m = oneOf(data.mode, MODES.map((x) => x.id), "solido");
      const c = isObj(data.cut) ? data.cut : {};
      setKind(k);
      setValues(vals);
      setColor(oneOf(data.color, SOLID_COLORS, SOLID_COLORS[0]));
      setMode(k === "esfera" && m === "planificacao" ? "solido" : m);
      setNetPlaying(false);
      setNetT(Math.min(1, Math.max(0, num(data.netT, 0))));
      setCutOn(bool(data.cutOn, false));
      setCut({
        tilt: Math.min(90, Math.max(0, num(c.tilt, 0))),
        position: Math.min(1, Math.max(0, num(c.position, 0.5))),
        showRemoved: bool(c.showRemoved, true),
      });
      setShowGrid(bool(data.showGrid, true));
      setShowAxes(bool(data.showAxes, false));
      setAutoRotate(false);
      setView(null);
      const cam = isObj(data.camera) ? data.camera : null;
      const vec = (v: unknown) => Array.isArray(v) && v.length === 3 && v.every((x) => Number.isFinite(x)) ? (v as number[]) : null;
      if (cam && vec(cam.position) && vec(cam.target)) {
        const projection = oneOf(cam.projection, ["perspectiva", "ortografica"] as const, "perspectiva");
        pendingCamera.current = { projection, position: vec(cam.position)!, target: vec(cam.target)!, zoom: Math.max(1e-3, num(cam.zoom, 1)) };
        setProjection(projection);
        setCameraTick((t) => t + 1);
      }
    },
    imageSize: () => ({ width: hostRef.current?.clientWidth ?? 1, height: hostRef.current?.clientHeight ?? 1 }),
    renderCanvas: (o) => sceneRef.current!.snapshot({ scale: o.scale, ink: o.style, background: styleBackground(o.style) }),
  });

  const euler = eulerCounts(model);
  const ms = measures(kind, v);
  const sectionDesc = section ? describeSection(kind, v, cut.tilt, section) : null;

  return (
    <div className="workspace solids">
      <TopbarActions>
        <button className="btn ghost" title="Voltar às medidas iniciais" onClick={() => setValues((all) => ({ ...all, [kind]: defaultValues(kind) }))}>
          <RotateCcw size={15} /> Medidas iniciais
        </button>
      </TopbarActions>

      <aside className="sidebar s-side">
        <div className="section-head"><h2>Sólido</h2><span className="hint">{info.family === "poliedro" ? "Poliedros" : "Corpos redondos"}</span></div>
        <div className="s-picker">
          {SOLIDS.map((s) => {
            const Icon = ICONS[s.kind];
            return (
              <button key={s.kind} className={`s-tile ${s.kind === kind ? "on" : ""}`} onClick={() => setKind(s.kind)}>
                <Icon size={22} strokeWidth={1.6} />
                <span>{s.name}</span>
              </button>
            );
          })}
        </div>

        <div className="section-head">
          <h2>Construção</h2>
          <div className="s-swatches">
            {SOLID_COLORS.map((c) => (
              <button key={c} title="Cor do sólido" className={`swatch ${c === color ? "on" : ""}`} style={{ background: c }} onClick={() => setColor(c)} />
            ))}
          </div>
        </div>
        <div className="s-block">
          <div className="s-title" style={{ ["--c" as string]: color }}>{fullName(kind, v)}</div>
          {info.params.map((p) => <ParamRow key={p.key} def={p} value={v[p.key]} onChange={(x) => setParam(p.key, x)} />)}
        </div>

        <div className="section-head">
          <h2>Plano de corte</h2>
          <button className={`s-switch ${cutOn ? "on" : ""}`} disabled={mode === "planificacao"} onClick={() => setCutOn((o) => !o)} aria-pressed={cutOn} title="Ligar/desligar o plano de corte">
            <span />
          </button>
        </div>
        {cutOn && mode !== "planificacao" && (
          <div className="s-block">
            <div className="s-chips">
              {TILTS.map((t) => (
                <button key={t.label} className={`s-chip ${cut.tilt === t.value ? "on" : ""}`} onClick={() => setCut((c) => ({ ...c, tilt: t.value }))}>{t.label}</button>
              ))}
            </div>
            <Slider label="Inclinação" value={cut.tilt} min={0} max={90} step={1} format={(x) => `${Math.round(x)}°`} onChange={(x) => setCut((c) => ({ ...c, tilt: x }))} />
            <Slider label="Posição" value={cut.position} min={0} max={1} step={0.005} format={(x) => `${Math.round(x * 100)}%`} onChange={(x) => setCut((c) => ({ ...c, position: x }))} />
            <label className="s-check">
              <input type="checkbox" checked={cut.showRemoved} onChange={(e) => setCut((c) => ({ ...c, showRemoved: e.target.checked }))} />
              Mostrar a parte retirada (fantasma)
            </label>
            {sectionDesc ? (
              <div className="s-result">
                <Scissors size={16} />
                <div>
                  <div className="s-result-name">{sectionDesc.name}</div>
                  <div className="s-result-sub">Área da seção {kind === "cilindro" || kind === "cone" || kind === "esfera" ? "≈" : "="} <b>{formatNumber(section!.area, 2)} u²</b></div>
                  {sectionDesc.detail && <div className="s-result-sub">{sectionDesc.detail}</div>}
                </div>
              </div>
            ) : (
              <div className="s-result muted">O plano não corta o sólido nesta posição.</div>
            )}
          </div>
        )}
        {!cutOn && <p className="s-help">Corte o sólido com um plano e veja a forma da seção.</p>}

        <div className="section-head"><h2>Medidas e fórmulas</h2></div>
        <ul className="s-measures">
          {ms.map((m) => (
            <li key={m.label}>
              <span className="s-m-label">{m.label}</span>
              <span className="s-m-row">
                <MathTex tex={m.tex} className="s-m-tex" />
                <b>{formatNumber(m.value, 2)}{UNIT[m.unit]}</b>
              </span>
            </li>
          ))}
        </ul>
        {euler && (
          <div className="s-euler">
            <div className="s-euler-nums">
              <span><b>{euler.V}</b> vértices</span>
              <span><b>{euler.A}</b> arestas</span>
              <span><b>{euler.F}</b> faces</span>
            </div>
            <div className="s-euler-rel">
              Relação de Euler: <MathTex tex={`V - A + F = ${euler.V} - ${euler.A} + ${euler.F} = ${euler.V - euler.A + euler.F}`} />
            </div>
          </div>
        )}
        <div className="sidebar-spacer" />
      </aside>

      <main className="stage s-stage">
        <div ref={hostRef} className="s-canvas" />

        <div className="s-views" hidden={mode === "planificacao"}>
          {VIEWS.map((x) => (
            <button key={x.id} title={x.tip} className={view === x.id ? "on" : ""} onClick={() => goTo(x.id)} disabled={mode === "planificacao" && x.id !== "perspectiva"}>{x.label}</button>
          ))}
          <span className="s-views-sep" />
          <button className="s-proj" title="Alternar entre perspectiva e projeção ortográfica" onClick={toggleProjection}>
            <Eye size={14} /> {projection === "perspectiva" ? "Perspectiva" : "Ortográfica"}
          </button>
        </div>

        <div className="s-modes">
          {MODES.map((m) => (
            <button
              key={m.id}
              className={mode === m.id ? "on" : ""}
              disabled={m.id === "planificacao" && !canUnfold}
              title={m.id === "planificacao" && !canUnfold ? "A esfera não pode ser planificada sem esticar ou rasgar a superfície" : undefined}
              onClick={() => chooseMode(m.id)}
            >
              <ModeIcon mode={m.id} />
              {m.label}
            </button>
          ))}
        </div>

        <div className="toolbar-v">
          <button title="Girar sozinho" className={autoRotate ? "on" : ""} onClick={() => setAutoRotate((a) => !a)}><Rotate3d size={18} /></button>
          <button title="Mostrar/ocultar o chão quadriculado" className={showGrid ? "on" : ""} onClick={() => setShowGrid((g) => !g)}><Grid3x3 size={17} /></button>
          <button title="Mostrar/ocultar os eixos x, y, z" className={showAxes ? "on" : ""} onClick={() => setShowAxes((a) => !a)}><Axis3d size={17} /></button>
          <div className="tb-sep" />
          <button title="Enquadrar o sólido" onClick={resetView}><RotateCcw size={16} /></button>
        </div>

        {mode === "planificacao" && (
          <div className="s-netbar">
            <button className={`play ${netPlaying ? "on" : ""}`} onClick={toggleNetPlay} title={netPlaying ? "Pausar" : netT >= 1 ? "Montar o sólido" : "Planificar"}>
              {netPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <span className="s-net-end">Montado</span>
            <input
              type="range" min={0} max={1} step={0.001} value={netT}
              style={{ ["--pct" as string]: `${netT * 100}%` }}
              onChange={(e) => { setNetPlaying(false); setNetT(Number(e.target.value)); }}
            />
            <span className="s-net-end">Planificado</span>
          </div>
        )}

        {mode !== "planificacao" && (
          <div className="statusbar">
            <span className="muted">Arrastar: girar · Roda do mouse: zoom · Botão direito: mover</span>
          </div>
        )}
      </main>
    </div>
  );
}

function ModeIcon({ mode }: { mode: ViewMode }) {
  // Pequenos ícones desenhados para cada modo (cubo cheio, aramado, translúcido e planificação)
  const common = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinejoin: "round" as const };
  if (mode === "planificacao") {
    return (
      <svg {...common}><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /><path d="M9 9h6v6H9z" opacity=".6" /></svg>
    );
  }
  const fill = mode === "solido" ? "currentColor" : mode === "transparente" ? "currentColor" : "none";
  const op = mode === "solido" ? 0.35 : mode === "transparente" ? 0.15 : 0;
  return (
    <svg {...common}>
      <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z" fill={fill} fillOpacity={op} />
      <path d="M4 7.5 12 12l8-4.5M12 12v9" />
      {mode !== "solido" && <path d="M12 3v9M4 16.5 12 12" strokeDasharray="2 2" opacity=".7" />}
    </svg>
  );
}

function ParamRow({ def, value, onChange }: { def: ParamDef; value: number; onChange: (v: number) => void }) {
  return (
    <Slider
      label={<><MathTex tex={def.tex} className="s-var" /> <span className="s-var-label">{def.label}</span></>}
      value={value} min={def.min} max={def.max} step={def.step}
      format={(x) => (def.integer ? String(Math.round(x)) : formatNumber(x, 2))}
      onChange={onChange}
    />
  );
}

function Slider({ label, value, min, max, step, format, onChange }: {
  label: React.ReactNode; value: number; min: number; max: number; step: number;
  format: (v: number) => string; onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="s-slider">
      <div className="s-slider-top">
        <span className="s-slider-label">{label}</span>
        <span className="s-slider-value">{format(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} style={{ ["--pct" as string]: `${pct}%` }} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Nome da seção                                                      */
/* ------------------------------------------------------------------ */

const POLY_NAMES = ["", "", "", "Triângulo", "Quadrilátero", "Pentágono", "Hexágono", "Heptágono", "Octógono", "Eneágono", "Decágono", "Undecágono", "Dodecágono"];

function describeSection(kind: SolidKind, v: Record<string, number>, tilt: number, s: Section): { name: string; detail?: string } {
  const pts = s.points;
  const touchesBase = pts.some((p) => p.y < 1e-3) || (kind === "cilindro" && pts.some((p) => p.y > v.h - 1e-3));
  if (kind === "esfera") {
    const rho = Math.sqrt(s.area / Math.PI);
    return { name: "Círculo", detail: `Raio da seção ≈ ${formatNumber(rho, 2)}` };
  }
  if (kind === "cilindro") {
    if (tilt === 0) return { name: "Círculo", detail: "Igual à base: mesmo raio r." };
    if (tilt === 90) return { name: "Retângulo", detail: "Plano paralelo ao eixo do cilindro." };
    return touchesBase ? { name: "Parte de uma elipse", detail: "O plano também corta a base." } : { name: "Elipse" };
  }
  if (kind === "cone") {
    const gen = (Math.atan2(v.h, v.r) * 180) / Math.PI;
    const detail = `Cônica: plano a ${Math.round(tilt)}°, geratriz a ${formatNumber(gen, 1)}° da base.`;
    if (tilt === 0) return { name: "Círculo", detail: "Plano paralelo à base." };
    if (pts.some((p) => Math.hypot(p.x, p.y - v.h, p.z) < 1e-3)) {
      return { name: tilt === 90 ? "Triângulo isósceles" : "Triângulo", detail: "O plano passa pelo vértice do cone." };
    }
    if (Math.abs(tilt - gen) < 0.75) return { name: "Parábola (com a base)", detail };
    if (tilt < gen) return { name: touchesBase ? "Parte de uma elipse" : "Elipse", detail };
    return { name: "Hipérbole (um ramo, com a base)", detail };
  }
  const k = pts.length;
  const name = POLY_NAMES[k] ?? `Polígono de ${k} lados`;
  const sides = pts.map((p, i) => p.distanceTo(pts[(i + 1) % k]));
  const equal = sides.every((x) => Math.abs(x - sides[0]) < 1e-3 * Math.max(1, sides[0]));
  if (k === 3) return { name: equal ? "Triângulo equilátero" : isIsosceles(sides) ? "Triângulo isósceles" : "Triângulo" };
  if (k === 4) {
    const angles = pts.map((p, i) => {
      const a = pts[(i + k - 1) % k].clone().sub(p).normalize();
      const b = pts[(i + 1) % k].clone().sub(p).normalize();
      return a.dot(b);
    });
    const right = angles.every((c) => Math.abs(c) < 1e-3);
    if (right) return { name: equal ? "Quadrado" : "Retângulo" };
    const par = (i: number) => {
      const a = pts[(i + 1) % 4].clone().sub(pts[i]).normalize();
      const b = pts[(i + 3) % 4].clone().sub(pts[(i + 2) % 4]).normalize();
      return Math.abs(Math.abs(a.dot(b)) - 1) < 1e-4;
    };
    if (par(0) && par(1)) return { name: equal ? "Losango" : "Paralelogramo" };
    if (par(0) || par(1)) return { name: "Trapézio" };
    return { name };
  }
  const cosines = pts.map((p, i) => pts[(i + k - 1) % k].clone().sub(p).normalize().dot(pts[(i + 1) % k].clone().sub(p).normalize()));
  const sameAngles = cosines.every((c) => Math.abs(c - cosines[0]) < 1e-3);
  return { name: equal && sameAngles ? `${name} regular` : name };
}

const isIsosceles = (s: number[]) =>
  s.some((a, i) => Math.abs(a - s[(i + 1) % s.length]) < 1e-3 * Math.max(1, a));

/** Aba Sólidos 3D: construtor de sólidos e os laboratórios "Do 2D ao 3D". */
export function SolidsWorkspace() {
  const active = useContext(ModuleActive);
  const [lab, setLab] = useState<LabId>("solidos");
  const [labDocs] = useState(() => new Map<LabId, RefObject<DocumentHandler>>());
  // O modo aula mostra sólidos no construtor
  useEffect(() => onScene((s) => { if (s.module === "solids" && !isSnapshot(s)) setLab("solidos"); }), []);

  // O arquivo guarda qual laboratório estava aberto e o estado dele
  const current = () => {
    const d = labDocs.get(lab)?.current;
    if (!d) throw new Error("Este laboratório ainda não está pronto.");
    return d;
  };
  useDocument("solids", {
    variant: () => lab,
    suggestedName: () => current().suggestedName(),
    serialize: () => ({ lab, state: current().serialize() }),
    load: (data) => {
      // Arquivos da primeira versão guardavam só o construtor de sólidos, sem o campo "lab"
      const wrapped = isObj(data) && typeof data.lab === "string";
      const id = wrapped ? oneOf(data.lab, LABS.map((l) => l.id), "solidos") : "solidos";
      const d = labDocs.get(id)?.current;
      if (!d) throw new Error("Laboratório indisponível.");
      d.load(wrapped ? (data as Record<string, unknown>).state : data);
      setLab(id);
    },
    imageSize: () => current().imageSize(),
    renderCanvas: (o) => current().renderCanvas!(o),
  });

  return (
    <LabDocuments.Provider value={labDocs}>
      <TopbarActions><LabSwitcher value={lab} onChange={setLab} /></TopbarActions>
      {LABS.map(({ id, Component }) => (
        <div key={id} className="s-lab" hidden={lab !== id}>
          <ModuleActive.Provider value={active && lab === id}>
            {id === "solidos" ? <SolidsBuilder /> : <Component />}
          </ModuleActive.Provider>
        </div>
      ))}
    </LabDocuments.Provider>
  );
}
