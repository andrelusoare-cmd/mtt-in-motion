/**
 * Superfícies z = f(x, y): o gráfico de uma função de duas variáveis, colorido pela altura,
 * com malha e curvas de nível (no próprio gráfico e projetadas no chão, como num mapa).
 */
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { MathTex } from "../../../components/MathTex";
import { theme } from "../../../theme/tokens";
import { LAB_COLORS, lineMaterial, segmentLines } from "./LabScene";
import { compileXY } from "./mathExpr";
import { bool, isObj, num, str } from "../../../shell/documents";
import { labSceneDoc, useLabDocument } from "./labDocs";
import { ExprField, fmt, LabToolbar, Slider, useLabScene } from "./ui";

const PRESETS = [
  { label: "Paraboloide", f: "z = (x² + y²)/4" },
  { label: "Sela", f: "z = (x² - y²)/4" },
  { label: "Ondas", f: "z = sen(x)·cos(y)" },
  { label: "Gota", f: "z = 3·sen(√(x² + y² + 0,01))/√(x² + y² + 0,01)" },
  { label: "Montanha", f: "z = 3·e^(-(x² + y²)/4)" },
  { label: "Cone", f: "z = √(x² + y²)" },
  { label: "Plano", f: "z = 2 - x/2 - y/3" },
  { label: "Com parâmetro", f: "z = a·x² + b·y²" },
];

/** Gradiente de cores pela altura (baixo → alto), em tons do tema. */
const RAMP = [theme.palette[0], theme.palette[4], theme.palette[2], theme.palette[3], theme.palette[1]].map((c) => new THREE.Color(c));
function ramp(t: number, out: THREE.Color) {
  const x = (Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(x));
  return out.copy(RAMP[i]).lerp(RAMP[i + 1], x - i);
}

const RES = 90;
const LEVELS = 12;

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function SurfaceLab() {
  const { hostRef, scene } = useLabScene();
  const [text, setText] = useState(PRESETS[2].f);
  const [R, setR] = useState(4);
  const [params, setParams] = useState<Record<string, number>>({});
  const [showMesh, setShowMesh] = useState(true);
  const [showContours, setShowContours] = useState(true);
  const [showFloor, setShowFloor] = useState(true);
  const [autoScale, setAutoScale] = useState(true);

  const compiled = useMemo(() => compileXY(text), [text]);
  useEffect(() => {
    setParams((ps) => {
      const missing = compiled.params.filter((p) => ps[p] === undefined);
      if (!missing.length) return ps;
      return { ...ps, ...Object.fromEntries(missing.map((p) => [p, 1])) };
    });
  }, [compiled]);

  // Amostragem da função na grade
  const data = useMemo(() => {
    if (!compiled.ok || !compiled.evaluate) return null;
    const z = new Float64Array((RES + 1) * (RES + 1));
    let min = Infinity, max = -Infinity;
    const limit = 12 * R;
    for (let j = 0; j <= RES; j++) {
      for (let i = 0; i <= RES; i++) {
        const x = -R + (2 * R * i) / RES, y = -R + (2 * R * j) / RES;
        let v = compiled.evaluate(x, y, params);
        if (!Number.isFinite(v) || Math.abs(v) > limit) v = NaN;
        z[j * (RES + 1) + i] = v;
        if (!Number.isNaN(v)) { min = Math.min(min, v); max = Math.max(max, v); }
      }
    }
    if (!Number.isFinite(min)) return null;
    return { z, min, max };
  }, [compiled, R, params]);

  useEffect(() => {
    if (!scene) return;
    scene.setAxes([
      { label: "x", dir: [1, 0, 0], color: LAB_COLORS.axisX },
      { label: "y", dir: [0, 0, -1], color: LAB_COLORS.axisZ },
      { label: "z", dir: [0, 1, 0], color: LAB_COLORS.axisY },
    ], R + 1);
  }, [scene, R]);

  // Achata o eixo z quando a função cresce muito (como fazem os programas de gráfico 3D)
  const zScale = data && autoScale ? Math.min(1, (2.4 * R) / Math.max(1e-9, data.max - data.min)) : 1;

  // Enquadra o domínio e a faixa de alturas (refaz só quando a faixa muda bastante)
  const zLo = data ? Math.min(0, data.min) * zScale : 0, zHi = data ? Math.max(0, data.max) * zScale : 0;
  const frameKey = `${R}|${Math.round(zLo)}|${Math.round(zHi)}`;
  const frameView = () => scene?.frame(
    new THREE.Vector3(0, (zLo + zHi) / 2 - 0.3, 0),
    Math.max(R * 1.35, (zHi - zLo) * 0.62), new THREE.Vector3(1.2, 0.95, 1.4),
  );
  useEffect(() => { frameView(); }, [scene, frameKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!scene) return;
    if (!data) { scene.setContent(); return; }
    const floor = Math.min(0, data.min) * zScale - Math.max(0.6, (data.max - data.min) * zScale * 0.15);
    scene.grid.visible = !showFloor;
    scene.setContent(...buildSurface(data.z, data.min, data.max, R, floor, zScale, { showMesh, showContours, showFloor }));
  }, [scene, data, R, zScale, showMesh, showContours, showFloor]);

  // ---------- Salvar / abrir / exportar ----------
  const doc = labSceneDoc(scene, hostRef.current);
  useLabDocument("superficies", {
    suggestedName: () => "superficie",
    serialize: () => ({ text, R, params, showMesh, showContours, showFloor, autoScale, camera: doc.camera() }),
    load: (d) => {
      if (!isObj(d)) throw new Error("O arquivo do laboratório de superfícies está incompleto.");
      const ps: Record<string, number> = {};
      if (isObj(d.params)) for (const [k, v] of Object.entries(d.params)) if (typeof v === "number" && Number.isFinite(v)) ps[k] = clamp(v, -5, 5);
      setText(str(d.text, PRESETS[2].f));
      setR(clamp(num(d.R, 4), 1, 10));
      setParams(ps);
      setShowMesh(bool(d.showMesh, true));
      setShowContours(bool(d.showContours, true));
      setShowFloor(bool(d.showFloor, true));
      setAutoScale(bool(d.autoScale, true));
      doc.restoreCamera(d.camera);
    },
    imageSize: doc.imageSize,
    renderCanvas: doc.renderCanvas,
  });

  return (
    <div className="workspace solids">
      <aside className="sidebar s-side">
        <div className="section-head"><h2>Função de duas variáveis</h2></div>
        <div className="s-block">
          <ExprField value={text} onChange={setText} tex={compiled.tex} error={compiled.error} placeholder="z = x² + y²" />
          <Slider label="Domínio" value={R} min={1} max={10} step={0.5} format={(v) => `−${fmt(v, 1)} a ${fmt(v, 1)}`} onChange={setR} />
          {compiled.params.map((p) => (
            <Slider key={p} label={<MathTex tex={p} className="s-var" />} value={params[p] ?? 1} min={-5} max={5} step={0.1} format={(v) => fmt(v, 1)} onChange={(v) => setParams((ps) => ({ ...ps, [p]: v }))} />
          ))}
        </div>

        <div className="section-head"><h2>Mostrar</h2></div>
        <div className="s-block">
          <label className="s-check"><input type="checkbox" checked={showMesh} onChange={(e) => setShowMesh(e.target.checked)} /> Malha (linhas x e y constantes)</label>
          <label className="s-check"><input type="checkbox" checked={showContours} onChange={(e) => setShowContours(e.target.checked)} /> Curvas de nível na superfície</label>
          <label className="s-check"><input type="checkbox" checked={showFloor} onChange={(e) => setShowFloor(e.target.checked)} /> Mapa de curvas de nível no chão</label>
          <p className="l-note">Cada curva de nível liga os pontos de mesma altura z, como num mapa de relevo.</p>
        </div>

        {data && (
          <>
            <div className="section-head"><h2>Alturas</h2></div>
            <div className="s-block">
              <div className="l-ramp" />
              <div className="l-ramp-labels"><span>z ≈ {fmt(data.min)}</span><span>z ≈ {fmt(data.max)}</span></div>
              <label className="s-check"><input type="checkbox" checked={autoScale} onChange={(e) => setAutoScale(e.target.checked)} /> Achatar o eixo z se a função crescer muito</label>
              {zScale < 0.999 && <p className="l-note">Eixo z em escala: cada unidade de z aparece com {fmt(zScale, 2)} do tamanho.</p>}
            </div>
          </>
        )}

        <div className="section-head"><h2>Exemplos</h2></div>
        <div className="l-presets">
          {PRESETS.map((p) => <button key={p.label} className="s-chip" onClick={() => setText(p.f)}>{p.label}</button>)}
        </div>
        <div className="sidebar-spacer" />
      </aside>

      <main className="stage s-stage">
        <div ref={hostRef} className="s-canvas" />
        <LabToolbar scene={scene} onReset={frameView} />
        <div className="statusbar"><span className="muted">Cores: altura z · Arrastar: girar · Roda: zoom · Botão direito: mover</span></div>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function buildSurface(
  z: Float64Array, min: number, max: number, R: number, floor: number, zs: number,
  opts: { showMesh: boolean; showContours: boolean; showFloor: boolean },
): THREE.Object3D[] {
  const n = RES + 1;
  const xs = (i: number) => -R + (2 * R * i) / RES;
  // Matemática (x, y, z) → three.js (x, z, −y)
  const P = (i: number, j: number, h: number, out: number[]) => out.push(xs(i), h * zs, -xs(j));
  const pos: number[] = [], col: number[] = [];
  const c = new THREE.Color();
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const h = z[j * n + i];
      P(i, j, Number.isNaN(h) ? 0 : h, pos);
      ramp(max > min ? (h - min) / (max - min) : 0.5, c);
      col.push(c.r, c.g, c.b);
    }
  }
  const idx: number[] = [];
  for (let j = 0; j < RES; j++) {
    for (let i = 0; i < RES; i++) {
      const a = j * n + i, b = a + 1, d = a + n, e = d + 1;
      if ([a, b, d, e].some((k) => Number.isNaN(z[k]))) continue;
      idx.push(a, d, b, b, d, e);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const out: THREE.Object3D[] = [new THREE.Mesh(g, new THREE.MeshStandardMaterial({
    vertexColors: true, side: THREE.DoubleSide, roughness: 0.65, metalness: 0.02,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  }))];

  if (opts.showMesh) {
    const seg: number[] = [];
    const step = RES / 18;
    for (let k = 0; k <= 18; k++) {
      const line = Math.round(k * step);
      for (let t = 0; t < RES; t++) {
        // linha com j constante (y fixo) e com i constante (x fixo)
        const pairs: [number, number, number, number][] = [[t, line, t + 1, line], [line, t, line, t + 1]];
        for (const [i1, j1, i2, j2] of pairs) {
          const h1 = z[j1 * n + i1], h2 = z[j2 * n + i2];
          if (Number.isNaN(h1) || Number.isNaN(h2)) continue;
          P(i1, j1, h1, seg); P(i2, j2, h2, seg);
        }
      }
    }
    out.push(segmentLines(seg, lineMaterial("#0c111d", 1, 0.35)));
  }

  if ((opts.showContours || opts.showFloor) && max - min > 1e-9) {
    const onSurf: number[] = [], onFloor: number[] = [];
    const floorCols: THREE.Object3D[] = [];
    for (let l = 1; l < LEVELS; l++) {
      const L = min + ((max - min) * l) / LEVELS;
      const segs = marchingSquares(z, n, L);
      const s: number[] = [], f: number[] = [];
      for (const [i1, j1, i2, j2] of segs) {
        s.push(xs(0) + i1 * (2 * R / RES), L * zs, -(xs(0) + j1 * (2 * R / RES)), xs(0) + i2 * (2 * R / RES), L * zs, -(xs(0) + j2 * (2 * R / RES)));
        f.push(xs(0) + i1 * (2 * R / RES), floor, -(xs(0) + j1 * (2 * R / RES)), xs(0) + i2 * (2 * R / RES), floor, -(xs(0) + j2 * (2 * R / RES)));
      }
      onSurf.push(...s);
      if (opts.showFloor && f.length) {
        floorCols.push(segmentLines(f, lineMaterial(`#${ramp(l / LEVELS, new THREE.Color()).getHexString()}`, 1.6, 0.95)));
      }
      onFloor.push(...f);
    }
    if (opts.showContours) out.push(segmentLines(onSurf, lineMaterial(theme.text, 1.4, 0.75)));
    if (opts.showFloor) {
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R), new THREE.MeshBasicMaterial({ color: theme.surface2, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
      plate.rotation.x = -Math.PI / 2;
      plate.position.y = floor - 0.01;
      const border = segmentLines([-R, floor, -R, R, floor, -R, R, floor, -R, R, floor, R, R, floor, R, -R, floor, R, -R, floor, R, -R, floor, -R], lineMaterial(theme.borderStrong, 1.2));
      out.push(plate, border, ...floorCols);
    }
  }
  return out;
}

/** Segmentos da curva de nível z = L na grade (em índices fracionários i, j). */
function marchingSquares(z: Float64Array, n: number, L: number): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  for (let j = 0; j < n - 1; j++) {
    for (let i = 0; i < n - 1; i++) {
      const v = [z[j * n + i], z[j * n + i + 1], z[(j + 1) * n + i + 1], z[(j + 1) * n + i]];
      if (v.some(Number.isNaN)) continue;
      const corners: [number, number][] = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      const pts: [number, number][] = [];
      for (let e = 0; e < 4; e++) {
        const a = v[e] - L, b = v[(e + 1) % 4] - L;
        if ((a < 0) !== (b < 0)) {
          const t = a / (a - b);
          const [x1, y1] = corners[e], [x2, y2] = corners[(e + 1) % 4];
          pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
        }
      }
      if (pts.length >= 2) out.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]);
      if (pts.length === 4) out.push([pts[2][0], pts[2][1], pts[3][0], pts[3][1]]);
    }
  }
  return out;
}
