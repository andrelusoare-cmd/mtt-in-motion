/**
 * Cônicas: um plano corta o cone duplo ao vivo. Conforme a inclinação do plano em relação à geratriz,
 * a curva é circunferência, elipse, parábola ou hipérbole. Mostra a curva no 3D, no plano (2D) e a equação.
 */
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { MathTex } from "../../../components/MathTex";
import { theme } from "../../../theme/tokens";
import { SOLID_COLORS } from "../theme";
import { LAB_COLORS, lineMaterial, polyline } from "./LabScene";
import { bool, isObj, num } from "../../../shell/documents";
import { labSceneDoc, useLabDocument } from "./labDocs";
import { fmt, LabToolbar, Slider, tnum, useLabScene } from "./ui";

const H = 4; // altura de cada folha do cone

type Kind = "circunferência" | "elipse" | "parábola" | "hipérbole" | "ponto" | "reta" | "par de retas";

interface Conic {
  kind: Kind;
  /** Ramos da curva em coordenadas do plano (u, v), já limitados ao cone visível. */
  branches: [number, number][][];
  tex: string;
  e: number;
  note: string;
}

const PRESETS: { label: string; beta: (gamma: number) => number; s: number }[] = [
  { label: "Circunferência", beta: () => 0, s: 1.5 },
  { label: "Elipse", beta: (g) => Math.round(g * 0.55), s: 1.2 },
  { label: "Parábola", beta: (g) => g, s: 1.2 },
  { label: "Hipérbole", beta: () => 90, s: 0.8 },
  { label: "Pelo vértice", beta: (g) => Math.min(89, g + 15), s: 0 },
];

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function ConicsLab() {
  const { hostRef, scene } = useLabScene();
  const [alpha, setAlpha] = useState(30); // semiabertura do cone
  const [beta, setBeta] = useState(35);   // inclinação do plano com a horizontal
  const [s, setS] = useState(1.2);         // distância do plano ao vértice
  const [clip, setClip] = useState(false);
  const gamma = 90 - alpha; // ângulo da geratriz com a horizontal

  const conic = useMemo(() => computeConic(alpha, beta, s), [alpha, beta, s]);

  useEffect(() => {
    if (!scene) return;
    scene.setAxes([], 0);
    scene.grid.position.y = -H - 0.02;
    scene.frame(new THREE.Vector3(0, 0, 0), H * 1.15, new THREE.Vector3(1.4, 0.55, 1.6));
  }, [scene]);

  useEffect(() => {
    if (!scene) return;
    scene.setContent(...buildConicScene(alpha, beta, s, conic, clip));
  }, [scene, alpha, beta, s, conic, clip]);

  const relation = beta === 0 ? "o plano é paralelo à base"
    : beta < gamma ? `o plano (${beta}°) é menos inclinado que a geratriz (${gamma}°)`
    : beta === gamma ? `o plano é paralelo à geratriz (${gamma}°)`
    : `o plano (${beta}°) é mais inclinado que a geratriz (${gamma}°)`;

  // ---------- Salvar / abrir / exportar ----------
  const doc = labSceneDoc(scene, hostRef.current);
  useLabDocument("conicas", {
    suggestedName: () => "conicas",
    serialize: () => ({ alpha, beta, s, clip, camera: doc.camera() }),
    load: (d) => {
      if (!isObj(d)) throw new Error("O arquivo do laboratório de cônicas está incompleto.");
      setAlpha(Math.round(clamp(num(d.alpha, 30), 15, 60)));
      setBeta(Math.round(clamp(num(d.beta, 35), 0, 90)));
      setS(clamp(num(d.s, 1.2), -3, 3));
      setClip(bool(d.clip, false));
      doc.restoreCamera(d.camera);
    },
    imageSize: doc.imageSize,
    renderCanvas: doc.renderCanvas,
  });

  return (
    <div className="workspace solids">
      <aside className="sidebar s-side">
        <div className="section-head"><h2>Cone duplo</h2></div>
        <div className="s-block">
          <Slider label={<><MathTex tex="\alpha" className="s-var" /> <span className="s-var-label">abertura (do eixo à geratriz)</span></>} value={alpha} min={15} max={60} step={1} format={(v) => `${v}°`} onChange={setAlpha} />
        </div>

        <div className="section-head"><h2>Plano de corte</h2></div>
        <div className="s-block">
          <Slider label={<><MathTex tex="\beta" className="s-var" /> <span className="s-var-label">inclinação com a horizontal</span></>} value={beta} min={0} max={90} step={1} format={(v) => `${v}°`} onChange={setBeta} />
          <Slider label={<><MathTex tex="d" className="s-var" /> <span className="s-var-label">distância ao vértice</span></>} value={s} min={-3} max={3} step={0.05} format={(v) => fmt(v, 2)} onChange={setS} />
          <div className="l-presets tight">
            {PRESETS.map((p) => (
              <button key={p.label} className="s-chip" onClick={() => { setBeta(p.beta(gamma)); setS(p.s); }}>{p.label}</button>
            ))}
          </div>
          <label className="s-check"><input type="checkbox" checked={clip} onChange={(e) => setClip(e.target.checked)} /> Retirar a parte do cone acima do plano</label>
        </div>

        <div className="section-head"><h2>Curva obtida</h2></div>
        <div className="s-block">
          <div className="l-conic-name">{conic.kind[0].toUpperCase() + conic.kind.slice(1)}</div>
          <div className="l-note">{conic.note || `Porque ${relation}.`}</div>
          <ConicInset conic={conic} />
          <div className="l-eq"><MathTex tex={conic.tex} /></div>
          <div className="l-facts">
            <span>Excentricidade <MathTex tex={`e = \\dfrac{\\operatorname{sen}\\beta}{\\cos\\alpha} = ${tnum(conic.e, 3)}`} /></span>
          </div>
          <p className="l-note">Equação nos eixos do próprio plano de corte (x′ horizontal, y′ ao longo da inclinação), com origem no centro da curva{conic.kind === "parábola" ? " (no vértice, para a parábola)" : ""}.</p>
        </div>
        <div className="sidebar-spacer" />
      </aside>

      <main className="stage s-stage">
        <div ref={hostRef} className="s-canvas" />
        <LabToolbar scene={scene} onReset={() => scene?.frame(new THREE.Vector3(), H * 1.15, new THREE.Vector3(1.4, 0.55, 1.6))} />
        <div className="statusbar"><span className="muted">Mexa na inclinação β e veja a curva mudar · Arrastar: girar · Roda: zoom</span></div>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Matemática                                                         */
/* ------------------------------------------------------------------ */

const rad = (d: number) => (d * Math.PI) / 180;

/** Ponto do plano (u, v) no espaço: Q + u·U + v·V. */
function planePoint(beta: number, s: number, u: number, v: number) {
  const b = rad(beta);
  return new THREE.Vector3(u, s * Math.cos(b) + v * Math.sin(b), -s * Math.sin(b) + v * Math.cos(b));
}

function computeConic(alpha: number, beta: number, s: number): Conic {
  const k = Math.tan(rad(alpha));
  const b = rad(beta);
  const sb = Math.sin(b), cb = Math.cos(b);
  const gamma = 90 - alpha;
  const C = cb * cb - k * k * sb * sb;
  const E = -2 * s * sb * cb * (1 + k * k);
  const F = s * s * (sb * sb - k * k * cb * cb);
  const e = Math.sin(b) / Math.cos(rad(alpha));
  const inCone = (u: number, v: number) => Math.abs(planePoint(beta, s, u, v).y) <= H + 1e-9;
  const clipBranch = (pts: [number, number][]) => {
    const out: [number, number][][] = [];
    let cur: [number, number][] = [];
    for (const p of pts) {
      if (inCone(p[0], p[1])) cur.push(p);
      else if (cur.length) { out.push(cur); cur = []; }
    }
    if (cur.length) out.push(cur);
    return out.filter((c) => c.length > 1);
  };
  const big = H * 8;

  if (Math.abs(s) < 1e-3) {
    if (beta < gamma) return { kind: "ponto", branches: [], tex: "x'^2 + y'^2 = 0", e, note: "O plano passa só pelo vértice: a seção é um ponto (cônica degenerada)." };
    if (beta === gamma) {
      return { kind: "reta", branches: clipBranch(sample(-big, big, 400).map((v) => [0, v])), tex: "x' = 0", e: 1, note: "O plano toca o cone ao longo de uma geratriz: a seção é uma reta (degenerada)." };
    }
    const m = Math.sqrt(-C);
    const lines = [...clipBranch(sample(-big, big, 400).map((v) => [m * v, v])), ...clipBranch(sample(-big, big, 400).map((v) => [-m * v, v]))];
    return { kind: "par de retas", branches: lines, tex: `x' = \\pm ${tnum(m, 2)}\\,y'`, e, note: "O plano passa pelo vértice e corta as duas folhas: duas retas concorrentes (degenerada)." };
  }

  if (beta === gamma) {
    // Parábola: u² + E·v + F = 0
    const pts = sample(-big, big, 2000).map((u) => [u, -(u * u + F) / E] as [number, number]);
    const vVertex = -F / E;
    return {
      kind: "parábola",
      branches: clipBranch(pts).map((br) => br.map(([u, v]) => [u, v - vVertex] as [number, number])),
      tex: `x'^2 = ${tnum(Math.abs(E), 2)}\\,y'`,
      e: 1, note: "",
    };
  }

  const v0 = -E / (2 * C);
  const R = -F + C * v0 * v0;
  if (beta < gamma) {
    const a = Math.sqrt(R), bb = Math.sqrt(R / C);
    const pts = sample(0, 2 * Math.PI, 720).map((t) => [a * Math.cos(t), v0 + bb * Math.sin(t)] as [number, number]);
    const centered = clipBranch(pts).map((br) => br.map(([u, v]) => [u, v - v0] as [number, number]));
    if (beta === 0) {
      return { kind: "circunferência", branches: centered, tex: `x'^2 + y'^2 = ${tnum(R, 2)} \\quad (r = ${tnum(a, 2)})`, e: 0, note: "" };
    }
    return {
      kind: "elipse", branches: centered,
      tex: `\\dfrac{x'^2}{${tnum(R, 2)}} + \\dfrac{y'^2}{${tnum(R / C, 2)}} = 1`, e, note: "",
    };
  }
  // Hipérbole: (v − v0)²/B − u²/A = 1
  const A = -R, B = R / C;
  const au = Math.sqrt(A), bv = Math.sqrt(B);
  const T = Math.acosh(Math.max(1, big / Math.max(bv, 1e-6)));
  const up = sample(-T, T, 800).map((t) => [au * Math.sinh(t), v0 + bv * Math.cosh(t)] as [number, number]);
  const down = sample(-T, T, 800).map((t) => [au * Math.sinh(t), v0 - bv * Math.cosh(t)] as [number, number]);
  const branches = [...clipBranch(up), ...clipBranch(down)].map((br) => br.map(([u, v]) => [u, v - v0] as [number, number]));
  return {
    kind: "hipérbole", branches,
    tex: `\\dfrac{y'^2}{${tnum(B, 2)}} - \\dfrac{x'^2}{${tnum(A, 2)}} = 1`, e, note: "",
  };
}

function sample(a: number, b: number, n: number) {
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}

/* ------------------------------------------------------------------ */
/* Cena                                                               */
/* ------------------------------------------------------------------ */

function buildConicScene(alpha: number, beta: number, s: number, conic: Conic, clip: boolean): THREE.Object3D[] {
  const out: THREE.Object3D[] = [];
  const k = Math.tan(rad(alpha));
  const rB = H * k;
  const b = rad(beta);
  const n = new THREE.Vector3(0, -Math.cos(b), Math.sin(b));
  const plane = new THREE.Plane(n, s);
  const clipping = clip ? [plane] : [];

  const coneGeo = new THREE.LatheGeometry([new THREE.Vector2(rB, -H), new THREE.Vector2(0, 0), new THREE.Vector2(rB, H)], 160);
  const coneMat = new THREE.MeshStandardMaterial({
    color: SOLID_COLORS[0], roughness: 0.55, transparent: true, opacity: clip ? 0.9 : 0.55,
    side: THREE.DoubleSide, depthWrite: false, clippingPlanes: clipping,
  });
  out.push(new THREE.Mesh(coneGeo, coneMat));
  // Geratrizes e bordas
  const gens: THREE.Object3D[] = [];
  for (let i = 0; i < 16; i++) {
    const t = (2 * Math.PI * i) / 16;
    const m = lineMaterial(theme.text2, 1, 0.35);
    m.clippingPlanes = clipping;
    gens.push(polyline([new THREE.Vector3(rB * Math.cos(t), -H, rB * Math.sin(t)), new THREE.Vector3(rB * Math.cos(t), H, rB * Math.sin(t))].map((p, j) => j === 0 ? p : p.clone().setX(-p.x).setZ(-p.z)), m));
  }
  out.push(...gens);
  for (const y of [-H, H]) {
    const m = lineMaterial(theme.text2, 1.4, 0.7);
    m.clippingPlanes = clipping;
    out.push(polyline(sample(0, 2 * Math.PI, 128).map((t) => new THREE.Vector3(rB * Math.cos(t), y, rB * Math.sin(t))), m));
  }
  // Eixo do cone
  out.push(polyline([new THREE.Vector3(0, -H - 0.6, 0), new THREE.Vector3(0, H + 0.6, 0)], lineMaterial(theme.text3, 1.2, 0.8, true)));

  // Plano translúcido
  const size = H * 2.6;
  const Q = planePoint(beta, s, 0, 0);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color: theme.accent, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  quad.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  quad.position.copy(Q);
  quad.renderOrder = 2;
  out.push(quad);
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([u, v]) => planePoint(beta, s, (u * size) / 2, (v * size) / 2));
  out.push(polyline(corners, lineMaterial(theme.accent, 1.4, 0.6)));

  // A cônica (em coordenadas do plano, recentrada; precisa do deslocamento de volta)
  const shift = conicShift(alpha, beta, s, conic.kind);
  for (const br of conic.branches) {
    const pts = br.map(([u, v]) => planePoint(beta, s, u, v + shift));
    const m = lineMaterial(LAB_COLORS.curve, 4);
    m.transparent = true;
    m.depthTest = false;
    const l = polyline(pts, m);
    l.renderOrder = 5;
    out.push(l);
  }
  if (conic.kind === "ponto") {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), new THREE.MeshBasicMaterial({ color: LAB_COLORS.curve }));
    out.push(dot);
  }
  return out;
}

/** Deslocamento em v usado para recentrar a curva (centro da elipse/hipérbole ou vértice da parábola). */
function conicShift(alpha: number, beta: number, s: number, kind: Kind) {
  if (kind === "ponto" || kind === "reta" || kind === "par de retas") return 0;
  const k = Math.tan(rad(alpha));
  const b = rad(beta);
  const sb = Math.sin(b), cb = Math.cos(b);
  const C = cb * cb - k * k * sb * sb;
  const E = -2 * s * sb * cb * (1 + k * k);
  const F = s * s * (sb * sb - k * k * cb * cb);
  if (kind === "parábola") return -F / E;
  return -E / (2 * C);
}

/* ------------------------------------------------------------------ */
/* Vista 2D da curva no plano                                         */
/* ------------------------------------------------------------------ */

function ConicInset({ conic }: { conic: Conic }) {
  const W = 290, Hh = 190, pad = 14;
  const all = conic.branches.flat();
  let ext = 1;
  for (const [u, v] of all) ext = Math.max(ext, Math.abs(u), Math.abs(v));
  const sc = (Math.min(W, Hh) / 2 - pad) / ext;
  const X = (u: number) => W / 2 + u * sc, Y = (v: number) => Hh / 2 - v * sc;
  return (
    <svg className="l-inset" viewBox={`0 0 ${W} ${Hh}`}>
      <line x1={0} y1={Hh / 2} x2={W} y2={Hh / 2} className="l-inset-axis" />
      <line x1={W / 2} y1={0} x2={W / 2} y2={Hh} className="l-inset-axis" />
      <text x={W - 6} y={Hh / 2 - 6} textAnchor="end" className="l-inset-label">x′</text>
      <text x={W / 2 + 6} y={12} className="l-inset-label">y′</text>
      {conic.branches.map((br, i) => (
        <polyline key={i} points={br.map(([u, v]) => `${X(u).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")} className="l-inset-curve" />
      ))}
      {conic.kind === "ponto" && <circle cx={W / 2} cy={Hh / 2} r={4} className="l-inset-dot" />}
    </svg>
  );
}
