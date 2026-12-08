/**
 * Sólidos de revolução: uma curva y = f(x) do plano gira em torno do eixo x ou do eixo y
 * e gera um sólido. Mostra o volume (discos ou cascas) e a área lateral.
 */
import { Pause, Play } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { MathTex } from "../../../components/MathTex";
import { compileExpression } from "../../../plot/expressions";
import { theme } from "../../../theme/tokens";
import { SOLID_COLORS } from "../theme";
import { LAB_COLORS, lineMaterial, polyline } from "./LabScene";
import { simpson } from "./mathExpr";
import { bool, isObj, num, oneOf, str } from "../../../shell/documents";
import { labSceneDoc, useLabDocument } from "./labDocs";
import { Chips, ExprField, fmt, LabToolbar, Slider, tnum, useLabScene } from "./ui";

type Axis = "x" | "y";

const PRESETS: { label: string; f: string; a: number; b: number; axis: Axis }[] = [
  { label: "Cilindro", f: "y = 2", a: 0, b: 4, axis: "x" },
  { label: "Cone", f: "y = x/2", a: 0, b: 4, axis: "x" },
  { label: "Tronco", f: "y = 1 + x/4", a: 0, b: 4, axis: "x" },
  { label: "Esfera", f: "y = √(4 - x²)", a: -2, b: 2, axis: "x" },
  { label: "Paraboloide", f: "y = √x", a: 0, b: 4, axis: "x" },
  { label: "Vaso", f: "y = 1,3 + 0,5·sen(2x)", a: 0, b: 5, axis: "x" },
  { label: "Taça (eixo y)", f: "y = x²/2", a: 0, b: 2, axis: "y" },
  { label: "Anel (eixo y)", f: "y = 1", a: 1, b: 2.5, axis: "y" },
];

const N = 220; // amostras ao longo da curva
const LIMIT = 40;

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function RevolutionLab() {
  const { hostRef, scene } = useLabScene();
  const [text, setText] = useState(PRESETS[5].f);
  const [a, setA] = useState(PRESETS[5].a);
  const [b, setB] = useState(PRESETS[5].b);
  const [axis, setAxis] = useState<Axis>("x");
  const [theta, setTheta] = useState(270);
  const [playing, setPlaying] = useState(false);
  const [showSlice, setShowSlice] = useState(false);
  const [slice, setSlice] = useState(0.5);
  const [color, setColor] = useState(SOLID_COLORS[1]);

  const compiled = useMemo(() => compileExpression(text), [text]);
  const f = useMemo(() => {
    if (compiled.kind !== "function" || !compiled.evaluate) return null;
    const ev = compiled.evaluate;
    return (x: number) => {
      const y = ev(x, {});
      return Number.isFinite(y) ? Math.max(-LIMIT, Math.min(LIMIT, y)) : NaN;
    };
  }, [compiled]);

  // No eixo y só faz sentido x ≥ 0 (o raio é a distância ao eixo)
  const lo = axis === "y" ? Math.max(0, Math.min(a, b)) : Math.min(a, b);
  const hi = Math.max(a, b);

  const samples = useMemo(() => {
    if (!f || hi - lo < 1e-6) return null;
    const pts: THREE.Vector2[] = [];
    let bad = false;
    for (let i = 0; i <= N; i++) {
      const x = lo + ((hi - lo) * i) / N;
      let y = f(x);
      if (!Number.isFinite(y)) { bad = true; y = 0; }
      pts.push(new THREE.Vector2(x, y));
    }
    return { pts, bad };
  }, [f, lo, hi]);

  // Animação do ângulo
  useEffect(() => {
    if (!playing) return;
    let raf = 0, last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      setTheta((th) => {
        const n = th + dt * 120;
        if (n >= 360) { setPlaying(false); return 360; }
        return n;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const togglePlay = () => {
    if (playing) { setPlaying(false); return; }
    if (theta >= 359.9) setTheta(0);
    setPlaying(true);
  };

  const rMax = samples ? Math.max(0.5, ...samples.pts.map((p) => Math.abs(axis === "x" ? p.y : p.x))) : 1;
  const yMin = samples ? Math.min(0, ...samples.pts.map((p) => p.y)) : 0;

  // Eixos e enquadramento quando a forma muda bastante
  const frameKey = `${axis}|${lo.toFixed(1)}|${hi.toFixed(1)}|${Math.round(rMax)}`;
  useEffect(() => {
    if (!scene || !samples) return;
    const len = Math.max(hi, rMax, 3) + 1;
    scene.setAxes([
      { label: "x", dir: [1, 0, 0], color: LAB_COLORS.axisX },
      { label: "y", dir: [0, 1, 0], color: LAB_COLORS.axisY },
      { label: "z", dir: [0, 0, 1], color: LAB_COLORS.axisZ },
    ], len);
    const center = axis === "x" ? new THREE.Vector3((lo + hi) / 2, 0, 0) : new THREE.Vector3(0, (Math.min(0, yMin) + Math.max(...samples.pts.map((p) => p.y))) / 2, 0);
    const radius = axis === "x" ? Math.hypot((hi - lo) / 2, rMax) : Math.hypot(hi, Math.max(...samples.pts.map((p) => Math.abs(p.y))) / 2 + 0.5);
    scene.frame(center, Math.max(2, radius));
  }, [scene, frameKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Geometria
  useEffect(() => {
    if (!scene) return;
    scene.grid.position.y = axis === "x" ? -rMax - 0.02 : Math.min(0, yMin) - 0.02;
    if (!samples) { scene.setContent(); return; }
    scene.setContent(...buildRevolution(samples.pts, axis, theta, color, f!, lo, hi, showSlice ? slice : null));
  }, [scene, samples, axis, theta, color, showSlice, slice]); // eslint-disable-line react-hooks/exhaustive-deps

  // Medidas
  const results = useMemo(() => {
    if (!f || hi - lo < 1e-6) return null;
    const g = (x: number) => (Number.isFinite(f(x)) ? f(x) : 0);
    const d = (x: number) => (g(x + 1e-4) - g(x - 1e-4)) / 2e-4;
    const mid = (h: (x: number) => number) => {
      const n = 4000, w = (hi - lo) / n;
      let s = 0;
      for (let i = 0; i < n; i++) s += h(lo + (i + 0.5) * w);
      return s * w;
    };
    if (axis === "x") {
      return {
        vTex: "V = \\pi \\displaystyle\\int_a^b f(x)^2\\,dx",
        V: Math.PI * simpson((x) => g(x) ** 2, lo, hi),
        sTex: "A_\\ell = 2\\pi \\displaystyle\\int_a^b |f(x)|\\sqrt{1 + f'(x)^2}\\,dx",
        S: 2 * Math.PI * mid((x) => Math.abs(g(x)) * Math.sqrt(1 + d(x) ** 2)),
        method: "Método dos discos",
      };
    }
    return {
      vTex: "V = 2\\pi \\displaystyle\\int_a^b x\\,|f(x)|\\,dx",
      V: 2 * Math.PI * simpson((x) => x * Math.abs(g(x)), lo, hi),
      sTex: "A_\\ell = 2\\pi \\displaystyle\\int_a^b x\\sqrt{1 + f'(x)^2}\\,dx",
      S: 2 * Math.PI * mid((x) => x * Math.sqrt(1 + d(x) ** 2)),
      method: "Método das cascas cilíndricas",
    };
  }, [f, lo, hi, axis]);

  const x0 = lo + (hi - lo) * slice;
  const dx = (hi - lo) / 20;
  const fx0 = f ? f(x0) : NaN;

  const pick = (p: (typeof PRESETS)[number]) => {
    setText(p.f); setA(p.a); setB(p.b); setAxis(p.axis); setTheta(0); setPlaying(true);
  };

  // ---------- Salvar / abrir / exportar ----------
  const doc = labSceneDoc(scene, hostRef.current);
  useLabDocument("revolucao", {
    suggestedName: () => "solido-de-revolucao",
    serialize: () => ({ text, a, b, axis, theta, showSlice, slice, color, camera: doc.camera() }),
    load: (d) => {
      if (!isObj(d)) throw new Error("O arquivo do laboratório de revolução está incompleto.");
      const na = clamp(num(d.a, PRESETS[5].a), -6, 6), nb = clamp(num(d.b, PRESETS[5].b), -6, 6);
      setText(str(d.text, PRESETS[5].f));
      setA(Math.min(na, nb - 0.1)); setB(nb);
      setAxis(oneOf(d.axis, ["x", "y"] as const, "x"));
      setPlaying(false);
      setTheta(clamp(num(d.theta, 360), 0, 360));
      setShowSlice(bool(d.showSlice, false));
      setSlice(clamp(num(d.slice, 0.5), 0, 1));
      setColor(oneOf(d.color, SOLID_COLORS, SOLID_COLORS[1]));
      doc.restoreCamera(d.camera);
    },
    imageSize: doc.imageSize,
    renderCanvas: doc.renderCanvas,
  });

  return (
    <div className="workspace solids">
      <aside className="sidebar s-side">
        <div className="section-head"><h2>Curva geratriz</h2><span className="hint">gira e vira sólido</span></div>
        <div className="s-block">
          <ExprField value={text} onChange={setText} tex={compiled.tex} error={compiled.error} placeholder="y = √x" />
          <div className="l-row">
            <Slider label={<MathTex tex="a" className="s-var" />} value={a} min={-6} max={6} step={0.1} format={(v) => fmt(v, 1)} onChange={(v) => setA(Math.min(v, b - 0.1))} />
            <Slider label={<MathTex tex="b" className="s-var" />} value={b} min={-6} max={6} step={0.1} format={(v) => fmt(v, 1)} onChange={(v) => setB(Math.max(v, a + 0.1))} />
          </div>
          <div className="l-label">Eixo de rotação</div>
          <Chips items={[{ label: "Eixo x", value: "x" as Axis }, { label: "Eixo y", value: "y" as Axis }]} value={axis} onPick={setAxis} />
          {axis === "y" && a < 0 && <div className="l-note">No eixo y uso só a parte com x ≥ 0 (o raio é a distância até o eixo).</div>}
          {samples?.bad && <div className="l-note warn">A função não está definida em todo o intervalo [a, b].</div>}
        </div>

        <div className="section-head">
          <h2>Rotação</h2>
          <div className="s-swatches">
            {SOLID_COLORS.map((c) => <button key={c} className={`swatch ${c === color ? "on" : ""}`} style={{ background: c }} onClick={() => setColor(c)} />)}
          </div>
        </div>
        <div className="s-block">
          <div className="l-play">
            <button className={`play ${playing ? "on" : ""}`} onClick={togglePlay} title={playing ? "Pausar" : "Girar a curva"}>
              {playing ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <Slider label="Ângulo girado" value={theta} min={0} max={360} step={1} format={(v) => `${Math.round(v)}°`} onChange={(v) => { setPlaying(false); setTheta(v); }} />
          </div>
          <label className="s-check">
            <input type="checkbox" checked={showSlice} onChange={(e) => setShowSlice(e.target.checked)} />
            Mostrar {axis === "x" ? "um disco" : "uma casca"} (a ideia da integral)
          </label>
          {showSlice && (
            <>
              <Slider label={<MathTex tex="x_0" className="s-var" />} value={slice} min={0} max={1} step={0.005} format={() => fmt(x0, 2)} onChange={setSlice} />
              <div className="l-note">
                <MathTex tex={axis === "x"
                  ? `\\Delta V = \\pi\\,f(x_0)^2\\,\\Delta x = \\pi \\cdot ${tnum(fx0, 2)}^2 \\cdot ${tnum(dx, 2)} \\approx ${tnum(Math.PI * fx0 * fx0 * dx, 3)}`
                  : `\\Delta V = 2\\pi\\,x_0\\,|f(x_0)|\\,\\Delta x \\approx ${tnum(2 * Math.PI * x0 * Math.abs(fx0) * dx, 3)}`} />
              </div>
            </>
          )}
        </div>

        <div className="section-head"><h2>Volume e área</h2><span className="hint">{results?.method}</span></div>
        {results && (
          <ul className="s-measures">
            <li>
              <span className="s-m-label">Volume do sólido</span>
              <span className="s-m-row"><MathTex tex={results.vTex} className="s-m-tex" /><b>{fmt(results.V)} u³</b></span>
            </li>
            <li>
              <span className="s-m-label">Área da superfície gerada pela curva</span>
              <span className="s-m-row"><MathTex tex={results.sTex} className="s-m-tex" /><b>{fmt(results.S)} u²</b></span>
            </li>
            <li>
              <span className="s-m-label">Volume já varrido ({Math.round(theta)}° de 360°)</span>
              <span className="s-m-row"><MathTex tex={`V \\cdot \\dfrac{${Math.round(theta)}^\\circ}{360^\\circ}`} className="s-m-tex" /><b>{fmt((results.V * theta) / 360)} u³</b></span>
            </li>
          </ul>
        )}

        <div className="section-head"><h2>Exemplos</h2></div>
        <div className="l-presets">
          {PRESETS.map((p) => <button key={p.label} className="s-chip" onClick={() => pick(p)}>{p.label}</button>)}
        </div>
        <div className="sidebar-spacer" />
      </aside>

      <main className="stage s-stage">
        <div ref={hostRef} className="s-canvas" />
        <LabToolbar scene={scene} onReset={() => scene && samples && scene.frame(
          axis === "x" ? new THREE.Vector3((lo + hi) / 2, 0, 0) : new THREE.Vector3(0, Math.max(...samples.pts.map((p) => p.y)) / 2, 0),
          Math.max(2, axis === "x" ? Math.hypot((hi - lo) / 2, rMax) : Math.hypot(hi, rMax / 2)),
        )} />
        <div className="statusbar">
          <span className="muted">A curva em âmbar gira em torno do eixo {axis} · Arrastar: girar a vista · Roda: zoom</span>
        </div>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Geometria                                                          */
/* ------------------------------------------------------------------ */

function rotate(axis: Axis, x: number, y: number, phi: number, out = new THREE.Vector3()) {
  return axis === "x"
    ? out.set(x, y * Math.cos(phi), y * Math.sin(phi))
    : out.set(x * Math.cos(phi), y, -x * Math.sin(phi));
}

/** Superfície gerada por uma polilinha 2D girando de 0 a θ. */
function sweep(path: THREE.Vector2[], axis: Axis, theta: number, mat: THREE.Material) {
  const steps = Math.max(2, Math.ceil((theta / 360) * 120));
  const pos: number[] = [];
  const idx: number[] = [];
  const v = new THREE.Vector3();
  for (let j = 0; j <= steps; j++) {
    const phi = (theta * Math.PI / 180) * (j / steps);
    for (const p of path) { rotate(axis, p.x, p.y, phi, v); pos.push(v.x, v.y, v.z); }
  }
  const n = path.length;
  for (let j = 0; j < steps; j++) {
    for (let i = 0; i < n - 1; i++) {
      const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}

/** Região entre a curva e o eixo x, desenhada no plano girado de φ. */
function regionFace(pts: THREE.Vector2[], axis: Axis, phi: number, mat: THREE.Material) {
  const pos: number[] = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1];
    const quad = [[p.x, 0], [q.x, 0], [q.x, q.y], [p.x, 0], [q.x, q.y], [p.x, p.y]];
    for (const [x, y] of quad) { rotate(axis, x, y, phi, v); pos.push(v.x, v.y, v.z); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}

function buildRevolution(
  pts: THREE.Vector2[], axis: Axis, theta: number, color: string,
  f: (x: number) => number, lo: number, hi: number, slice: number | null,
): THREE.Object3D[] {
  const out: THREE.Object3D[] = [];
  const main = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const light = new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.3);
  const caps = new THREE.MeshStandardMaterial({ color: light, roughness: 0.6, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  if (slice !== null) {
    // Sólido translúcido para enxergar o disco/casca por dentro
    for (const m of [main, caps]) { m.transparent = true; m.opacity = 0.32; m.depthWrite = false; }
  }
  const region = new THREE.MeshBasicMaterial({ color: LAB_COLORS.curve, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });

  if (theta > 0.5) {
    out.push(sweep(pts, axis, theta, main));
    // Resto do contorno da região (segmentos até o eixo x e o próprio eixo) fecha o sólido
    const first = pts[0], last = pts[pts.length - 1];
    const rest = [
      new THREE.Vector2(last.x, last.y), new THREE.Vector2(last.x, 0),
      new THREE.Vector2(first.x, 0), new THREE.Vector2(first.x, first.y),
    ];
    const restPath: THREE.Vector2[] = [];
    for (let k = 0; k < rest.length - 1; k++) {
      for (let i = 0; i <= 24; i++) restPath.push(rest[k].clone().lerp(rest[k + 1], i / 24));
    }
    out.push(sweep(restPath, axis, theta, caps));
    if (theta < 359.5) {
      const end = regionFace(pts, axis, (theta * Math.PI) / 180, caps);
      out.push(end);
    }
  }
  // A região plana original e a curva (em âmbar)
  out.push(regionFace(pts, axis, 0, region));
  const curve = pts.map((p) => new THREE.Vector3(p.x, p.y, 0));
  out.push(polyline(curve, lineMaterial(LAB_COLORS.curve, 3.2)));
  // Curva girada (borda que acompanha a rotação)
  if (theta > 0.5 && theta < 359.5) {
    const phi = (theta * Math.PI) / 180;
    out.push(polyline(pts.map((p) => rotate(axis, p.x, p.y, phi)), lineMaterial(theme.text, 1.8, 0.8)));
  }
  // Eixo de rotação em destaque
  const span = axis === "x" ? [lo - 1, hi + 1] : [Math.min(0, ...pts.map((p) => p.y)) - 1, Math.max(...pts.map((p) => p.y)) + 1];
  const axisPts = axis === "x"
    ? [new THREE.Vector3(span[0], 0, 0), new THREE.Vector3(span[1], 0, 0)]
    : [new THREE.Vector3(0, span[0], 0), new THREE.Vector3(0, span[1], 0)];
  out.push(polyline(axisPts, lineMaterial(theme.text, 2.4, 0.9, true)));

  if (slice !== null) {
    const x0 = lo + (hi - lo) * slice, dx = (hi - lo) / 20, r = f(x0);
    if (Number.isFinite(r)) {
      const mat = new THREE.MeshStandardMaterial({ color: LAB_COLORS.curve, emissive: LAB_COLORS.curve, emissiveIntensity: 0.3, transparent: true, opacity: 0.85 });
      let m: THREE.Mesh;
      if (axis === "x") {
        m = new THREE.Mesh(new THREE.CylinderGeometry(Math.abs(r), Math.abs(r), dx, 64, 1), mat);
        m.rotation.z = Math.PI / 2;
        m.position.set(x0, 0, 0);
      } else {
        const g = new THREE.LatheGeometry([
          new THREE.Vector2(x0 - dx / 2, 0), new THREE.Vector2(x0 + dx / 2, 0),
          new THREE.Vector2(x0 + dx / 2, r), new THREE.Vector2(x0 - dx / 2, r), new THREE.Vector2(x0 - dx / 2, 0),
        ].map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 64);
        mat.side = THREE.DoubleSide;
        m = new THREE.Mesh(g, mat);
      }
      m.renderOrder = 3;
      out.push(m);
    }
  }
  return out;
}
