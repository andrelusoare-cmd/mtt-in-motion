/**
 * Cena 3D (three.js) da geometria espacial: desenha pontos, retas, planos e medidas,
 * e converte cliques da tela em coordenadas do espaço. Classe imperativa controlada pelo React.
 *
 * Coordenadas matemáticas (x, y, z) com z para cima viram (x, z, −y) no three.js (y para cima).
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { CSS2DObject, CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { registerLiveCanvas } from "../../shell/video/liveCanvas";
import { formatNumber } from "../../plot/renderer";
import { inkColor, styleBackground, withStyle, type ExportStyle } from "../../shell/exportStyles";
import { captureWebGL, drawDomLabels, type SavedView } from "../../shell/sceneExport";
import { theme } from "../../theme/tokens";
import {
  add, cross, dot, isMeasureType, len, mul, norm, planeBasis, sub, v3,
  type Linear, type PlaneR, type Resolved, type SpaceObject, type V3,
} from "./model";

export const toThree = (p: V3) => new THREE.Vector3(p.x, p.z, -p.y);
export const fromThree = (p: THREE.Vector3): V3 => v3(p.x, -p.z, p.y);

export type Preview =
  | { kind: "linear"; sub: "segment" | "line"; a: V3; b: V3 }
  | { kind: "plane"; p: V3; n: V3 }
  | { kind: "triangle"; pts: V3[] };

export interface DrawState {
  objects: SpaceObject[];
  resolved: Map<string, Resolved>;
  hovered: string | null;
  selected: string | null;
  picked: string[];
  preview: Preview | null;
  /** Ponto fantasma onde o clique vai criar um ponto. */
  cursor: V3 | null;
  workZ: number;
  showDrops: boolean;
}

export type Hit = { id: string; d: number; rank: number };

/** Vista inicial: um pouco de lado e de cima, longe da diagonal (1, 1, 1) para as figuras não "achatarem". */
const DIR0 = toThree(v3(Math.cos(0.384) * Math.cos(0.314), Math.cos(0.384) * Math.sin(0.314), Math.sin(0.384))).normalize();
const FOV = 40;
const C = theme.palette;
const AXIS_COLORS = { x: C[1], y: C[2], z: C[0] };

export class SpaceScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly controls: OrbitControls;
  private labels = new CSS2DRenderer();
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 1000);
  private container: HTMLElement;
  private ro: ResizeObserver;
  private raf = 0;
  private dirty = true;
  private active = true;
  private tween: { t0: number; fromPos: THREE.Vector3; toPos: THREE.Vector3; fromT: THREE.Vector3; toT: THREE.Vector3 } | null = null;

  private grid = new THREE.Group();
  private floor = new THREE.Group();
  private axes = new THREE.Group();
  private content = new THREE.Group();
  private pointMeshes: THREE.Mesh[] = [];
  private lineMats = new Map<string, LineMaterial>();
  private meshMats = new Map<string, THREE.Material>();
  private dotGeo = new THREE.SphereGeometry(1, 20, 14);
  private state: DrawState | null = null;
  /** Meia aresta do "cubo do mundo": retas são cortadas nele e a grade o acompanha. */
  R = 6;
  private gridKey = "";
  /** Conversão de cor usada ao exportar (identidade na tela). */
  private ink = (c: string) => c;
  private showGrid = true;
  private showAxes = true;

  constructor(container: HTMLElement) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    container.appendChild(this.renderer.domElement);
    const le = this.labels.domElement;
    le.className = "sp-labels";
    container.appendChild(le);
    registerLiveCanvas(this.renderer.domElement, {
      render: () => this.renderer.render(this.scene, this.camera),
      labels: () => le.querySelectorAll<HTMLElement>(".sp-label"),
    });

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.1;
    this.controls.addEventListener("start", () => { this.tween = null; });

    this.scene.add(new THREE.HemisphereLight(0xdbe4ff, 0x1a2236, 1.2));
    this.scene.add(this.floor, this.grid, this.axes, this.content);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
    this.camera.position.copy(DIR0).multiplyScalar(this.fitDistance());
    this.controls.update();
    this.loop();
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.controls.dispose();
    this.clear(this.content);
    this.clear(this.grid);
    this.clear(this.axes);
    this.clear(this.floor);
    this.lineMats.forEach((m) => m.dispose());
    this.meshMats.forEach((m) => m.dispose());
    this.dotGeo.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.labels.domElement.remove();
  }

  invalidate = () => { this.dirty = true; };

  setActive(on: boolean) { this.active = on; if (on) { this.resize(); this.invalidate(); } }

  private resize() {
    const w = Math.max(1, this.container.clientWidth), h = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(w, h);
    this.labels.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.invalidate();
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.active) return;
    let changed = this.dirty;
    if (this.tween) { this.stepTween(); changed = true; }
    if (this.controls.update()) changed = true;
    if (!changed) return;
    this.dirty = false;
    this.renderNow();
  };

  private renderNow() {
    // Pontos com tamanho constante na tela
    for (const m of this.pointMeshes) {
      const k = this.camera.position.distanceTo(m.position) * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * 0.022;
      m.scale.setScalar(k * (m.userData.size ?? 1));
    }
    this.renderer.render(this.scene, this.camera);
    this.labels.render(this.scene, this.camera);
  }

  /* --------------------------- Arquivo e imagem --------------------------- */

  getCamera(): SavedView {
    return { position: this.camera.position.toArray(), target: this.controls.target.toArray() };
  }

  setCamera(v: SavedView) {
    this.tween = null;
    this.controls.target.fromArray(v.target);
    this.camera.position.fromArray(v.position);
    this.camera.lookAt(this.controls.target);
    this.controls.update();
    this.invalidate();
  }

  /**
   * Fotografa a construção `s` (sem destaques nem cursor) nas cores do estilo escolhido,
   * incluindo os rótulos HTML, e depois volta a desenhar o estado da tela.
   */
  snapshot(s: DrawState, scale: number, style: ExportStyle): HTMLCanvasElement {
    const prev = this.state;
    const background = styleBackground(style);
    try {
      return withStyle(style, () => {
        this.gridKey = ""; // a grade e os eixos são refeitos com as cores do estilo
        this.ink = (c) => inkColor(style, c);
        this.draw(s);
        const out = captureWebGL(this.renderer, () => this.renderNow(), scale, background);
        drawDomLabels(out, this.labels.domElement, style, background);
        return out;
      });
    } finally {
      this.ink = (c) => c;
      this.gridKey = "";
      if (prev) this.draw(prev);
      this.renderNow();
      this.invalidate();
    }
  }

  /* ------------------------------ Câmera ------------------------------ */

  private fitDistance() {
    const r = this.R * 1.25;
    const fov = THREE.MathUtils.degToRad(FOV / 2);
    return (r / Math.sin(Math.atan(Math.tan(fov) * Math.min(1, this.camera.aspect)))) * 1.05;
  }

  /** Volta à vista inicial (perspectiva de livro: x para frente, y para a direita, z para cima). */
  home(dir: "persp" | "top" | "front" | "side" = "persp") {
    const d = dir === "persp" ? DIR0 : dir === "top" ? toThree(v3(0.0005, -0.0001, 1)).normalize() : dir === "front" ? toThree(v3(1, 0, 0)) : toThree(v3(0, 1, 0));
    this.tween = {
      t0: performance.now(),
      fromPos: this.camera.position.clone(), toPos: d.clone().multiplyScalar(this.fitDistance()),
      fromT: this.controls.target.clone(), toT: new THREE.Vector3(),
    };
    this.invalidate();
  }

  private stepTween() {
    const tw = this.tween!;
    const k = Math.min(1, (performance.now() - tw.t0) / 600);
    const e = 1 - (1 - k) ** 3;
    const target = tw.fromT.clone().lerp(tw.toT, e);
    const a = tw.fromPos.clone().sub(tw.fromT), b = tw.toPos.clone().sub(tw.toT);
    const q = new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
    const dir = a.clone().normalize().applyQuaternion(new THREE.Quaternion().slerp(q, e));
    const dist = a.length() + (b.length() - a.length()) * e;
    this.controls.target.copy(target);
    this.camera.position.copy(target).addScaledVector(dir, dist);
    this.camera.lookAt(target);
    if (k >= 1) this.tween = null;
  }

  setAutoRotate(on: boolean) { this.controls.autoRotate = on; this.controls.autoRotateSpeed = 1.2; this.invalidate(); }
  setGrid(on: boolean) { this.showGrid = on; this.grid.visible = on; this.invalidate(); }
  setAxes(on: boolean) { this.showAxes = on; this.axes.visible = on; this.invalidate(); }

  /* ------------------------- Tela ↔ espaço ------------------------- */

  private rect() { return this.renderer.domElement.getBoundingClientRect(); }

  /** Posição na tela (px, relativa ao canvas) de um ponto do espaço. */
  toScreen(p: V3): { x: number; y: number; behind: boolean } {
    const v = toThree(p).project(this.camera);
    const r = this.rect();
    return { x: ((v.x + 1) / 2) * r.width, y: ((1 - v.y) / 2) * r.height, behind: v.z > 1 };
  }

  ray(px: number, py: number): THREE.Ray {
    const r = this.rect();
    const ndc = new THREE.Vector2((px / r.width) * 2 - 1, -(py / r.height) * 2 + 1);
    const rc = new THREE.Raycaster();
    rc.setFromCamera(ndc, this.camera);
    return rc.ray;
  }

  /** Ponto onde o raio do mouse fura o plano horizontal z = h. */
  onHorizontal(px: number, py: number, h: number): V3 | null {
    const ray = this.ray(px, py);
    const hit = ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -h), new THREE.Vector3());
    if (!hit || hit.distanceTo(ray.origin) > 400) return null;
    return fromThree(hit);
  }

  /** Altura z, na vertical que passa por `base`, mais próxima do raio do mouse. */
  onVertical(px: number, py: number, base: V3): number {
    const ray = this.ray(px, py);
    const o = toThree(base);
    const up = new THREE.Vector3(0, 1, 0);
    const w = o.clone().sub(ray.origin);
    const b = up.dot(ray.direction);
    const den = 1 - b * b;
    if (den < 1e-6) return base.z;
    const s = (b * ray.direction.dot(w) - up.dot(w)) / den;
    return o.y + s;
  }

  /** Extremos visíveis de uma reta (cortada no cubo do mundo) ou do segmento. */
  lineEnds(l: Linear): [V3, V3] | null {
    if (l.sub === "segment") return [l.p, add(l.p, l.d)];
    const R = this.R * 1.35;
    let t0 = -Infinity, t1 = Infinity;
    for (const k of ["x", "y", "z"] as const) {
      const p = l.p[k], d = l.d[k];
      if (Math.abs(d) < 1e-12) { if (Math.abs(p) > R) return null; continue; }
      let a = (-R - p) / d, b = (R - p) / d;
      if (a > b) [a, b] = [b, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    }
    if (t0 > t1) return null;
    return [add(l.p, mul(l.d, t0)), add(l.p, mul(l.d, t1))];
  }

  /** Cantos do pedaço de plano desenhado. */
  planeCorners(pl: PlaneR): V3[] {
    const [u, v] = planeBasis(pl.n);
    const H = Math.max(3.5, this.R * 0.62);
    const c = sub(pl.center, mul(pl.n, dot(sub(pl.center, pl.p), pl.n)));
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => add(c, add(mul(u, a * H), mul(v, b * H))));
  }

  /** Objetos sob o cursor, do mais provável ao menos provável (pontos antes de retas antes de planos). */
  hitTest(px: number, py: number, accept: (o: SpaceObject) => boolean): Hit[] {
    const s = this.state;
    if (!s) return [];
    const hits: Hit[] = [];
    const ray = this.ray(px, py);
    for (const o of s.objects) {
      if (!o.visible || !accept(o)) continue;
      const r = s.resolved.get(o.id);
      if (!r) continue;
      if (r.kind === "point") {
        const q = this.toScreen(r.p);
        const d = Math.hypot(q.x - px, q.y - py);
        if (d < 12 && !q.behind) hits.push({ id: o.id, d, rank: 0 });
      } else if (r.kind === "linear") {
        const ends = this.lineEnds(r);
        if (!ends) continue;
        const a = this.toScreen(ends[0]), b = this.toScreen(ends[1]);
        const ab = { x: b.x - a.x, y: b.y - a.y };
        const t = Math.max(0, Math.min(1, ((px - a.x) * ab.x + (py - a.y) * ab.y) / (ab.x * ab.x + ab.y * ab.y || 1)));
        const d = Math.hypot(a.x + ab.x * t - px, a.y + ab.y * t - py);
        if (d < 8) hits.push({ id: o.id, d, rank: 1 });
      } else if (r.kind === "plane") {
        const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(toThree(r.n).normalize(), toThree(r.p));
        const hit = ray.intersectPlane(plane, new THREE.Vector3());
        if (!hit) continue;
        const p = fromThree(hit);
        const [u, v] = planeBasis(r.n);
        const cs = this.planeCorners(r);
        const c = mul(add(cs[0], cs[2]), 0.5);
        const H = Math.max(3.5, this.R * 0.62);
        const du = Math.abs(dot(sub(p, c), u)), dv = Math.abs(dot(sub(p, c), v));
        if (du <= H && dv <= H) hits.push({ id: o.id, d: hit.distanceTo(ray.origin), rank: 2 });
      }
    }
    return hits.sort((a, b) => a.rank - b.rank || a.d - b.d);
  }

  /* ------------------------------ Desenho ------------------------------ */

  private lineMat(color: string, width: number, opts: { dashed?: boolean; opacity?: number; onTop?: boolean } = {}) {
    const key = `${color}|${width}|${opts.dashed ? 1 : 0}|${opts.opacity ?? 1}|${opts.onTop ? 1 : 0}`;
    let m = this.lineMats.get(key);
    if (!m) {
      m = new LineMaterial({
        color: new THREE.Color(color).getHex(), linewidth: width, dashed: !!opts.dashed, dashSize: 0.16, gapSize: 0.12,
        transparent: (opts.opacity ?? 1) < 1 || !!opts.onTop, opacity: opts.opacity ?? 1,
      });
      if (opts.onTop) { m.depthTest = false; m.depthWrite = false; }
      this.lineMats.set(key, m);
    }
    return m;
  }

  private meshMat(key: string, make: () => THREE.Material) {
    let m = this.meshMats.get(key);
    if (!m) { m = make(); this.meshMats.set(key, m); }
    return m;
  }

  private clear(g: THREE.Group) {
    for (const o of [...g.children]) {
      g.remove(o);
      o.traverse((x) => {
        const geo = (x as THREE.Mesh).geometry;
        if (geo && geo !== this.dotGeo) geo.dispose();
      });
    }
  }

  private polyline(pts: V3[], color: string, width: number, opts: { dashed?: boolean; opacity?: number; onTop?: boolean } = {}, order = 1) {
    const g = new LineGeometry().setPositions(pts.flatMap((p) => { const t = toThree(p); return [t.x, t.y, t.z]; }));
    const l = new Line2(g, this.lineMat(color, width, opts));
    if (opts.dashed) l.computeLineDistances();
    l.renderOrder = order;
    return l;
  }

  private label(text: string, at: V3, color: string, cls = "") {
    const el = document.createElement("div");
    el.className = `sp-label ${cls}`;
    el.textContent = pretty(text);
    el.style.setProperty("--c", color);
    const o = new CSS2DObject(el);
    o.position.copy(toThree(at));
    o.center.set(-0.15, 1.15);
    return o;
  }

  private dot(p: V3, color: string, size = 1, onTop = false, opacity = 1) {
    const mat = this.meshMat(`dot|${color}|${onTop}|${opacity}`, () => new THREE.MeshBasicMaterial({ color, depthTest: !onTop, transparent: onTop || opacity < 1, opacity, depthWrite: opacity === 1 }));
    const m = new THREE.Mesh(this.dotGeo, mat);
    m.position.copy(toThree(p));
    m.userData.size = size;
    m.renderOrder = onTop ? 10 : 5;
    this.pointMeshes.push(m);
    return m;
  }

  private planeMesh(pl: PlaneR, color: string, strong: boolean) {
    const cs = this.planeCorners(pl);
    const geo = new THREE.BufferGeometry().setFromPoints([cs[0], cs[1], cs[2], cs[0], cs[2], cs[3]].map(toThree));
    const op = strong ? 0.26 : 0.14;
    const mat = this.meshMat(`plane|${color}|${op}`, () => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 0;
    const g = new THREE.Group();
    g.add(mesh, this.polyline([...cs, cs[0]], color, strong ? 2.2 : 1.4, { opacity: strong ? 0.95 : 0.6 }));
    return { group: g, corners: cs };
  }

  /** Grade (no nível de trabalho), chão e eixos; refeitos quando o tamanho do mundo muda. */
  private buildFrame(workZ: number) {
    const key = `${this.R}|${workZ}`;
    if (key === this.gridKey) return;
    this.gridKey = key;
    const R = this.R;
    this.clear(this.grid); this.clear(this.axes); this.clear(this.floor);

    const grid = new THREE.GridHelper(2 * R, 2 * R, theme.plot.gridMajor, theme.plot.gridMajor);
    const gm = grid.material as THREE.LineBasicMaterial;
    gm.vertexColors = false; gm.color.set(workZ === 0 ? theme.plot.gridMajor : theme.accent);
    gm.transparent = true; gm.opacity = workZ === 0 ? 0.9 : 0.35; gm.depthWrite = false;
    grid.position.y = workZ;
    grid.renderOrder = -2;
    this.grid.add(grid);
    if (workZ !== 0) {
      // Chão de referência (z = 0) bem discreto quando a grade de trabalho está em outra altura
      const fl = new THREE.GridHelper(2 * R, 2 * R, theme.plot.gridMinor, theme.plot.gridMinor);
      const fm = fl.material as THREE.LineBasicMaterial;
      fm.vertexColors = false; fm.color.set(theme.plot.gridMajor); fm.transparent = true; fm.opacity = 0.45; fm.depthWrite = false;
      fl.renderOrder = -3;
      this.floor.add(fl);
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R), new THREE.MeshBasicMaterial({ color: theme.accent, transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false }));
      sheet.rotation.x = -Math.PI / 2;
      sheet.position.y = workZ;
      this.grid.add(sheet);
    }
    this.grid.visible = this.showGrid;

    const L = R + 0.6;
    for (const [axis, dir] of [["x", v3(1, 0, 0)], ["y", v3(0, 1, 0)], ["z", v3(0, 0, 1)]] as const) {
      const color = this.ink(AXIS_COLORS[axis]);
      this.axes.add(this.polyline([mul(dir, -R), v3(0, 0, 0)], color, 1.2, { opacity: 0.35 }, -1));
      this.axes.add(this.polyline([v3(0, 0, 0), mul(dir, L)], color, 2, { opacity: 0.9 }, -1));
      // Seta
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 14), this.meshMat(`axis|${color}`, () => new THREE.MeshBasicMaterial({ color })));
      cone.position.copy(toThree(mul(dir, L)));
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), toThree(dir));
      this.axes.add(cone);
      const lbl = this.label(axis, mul(dir, L + 0.35), color, "axis");
      lbl.center.set(0.5, 0.5);
      this.axes.add(lbl);
      // Marcas de unidade
      const step = R > 12 ? 5 : R > 7 ? 2 : 1;
      for (let k = step; k <= R; k += step) {
        const t = this.label(String(k), mul(dir, k), theme.plot.label, "tick");
        t.center.set(axis === "z" ? -0.4 : 0.5, axis === "z" ? 0.5 : -0.3);
        this.axes.add(t);
      }
    }
    this.axes.visible = this.showAxes;
  }

  /** Redesenha tudo a partir do estado do React. */
  draw(s: DrawState) {
    this.state = s;
    // Tamanho do mundo: cabe tudo com folga
    let m = 4;
    for (const r of s.resolved.values()) {
      if (r.kind === "point") m = Math.max(m, Math.abs(r.p.x), Math.abs(r.p.y), Math.abs(r.p.z));
    }
    m = Math.max(m, Math.abs(s.workZ));
    const R = Math.max(6, Math.ceil(m + 2));
    this.R = R;
    this.buildFrame(s.workZ);

    this.clear(this.content);
    this.pointMeshes = [];
    const picked = new Set(s.picked);
    const add = (...o: THREE.Object3D[]) => this.content.add(...o);

    // Planos primeiro (translúcidos), depois retas, medidas e pontos
    const order = (o: SpaceObject) => {
      const r = s.resolved.get(o.id);
      return r?.kind === "plane" ? 0 : r?.kind === "linear" ? 1 : r?.kind === "measure" ? 2 : 3;
    };
    const sorted = [...s.objects].sort((a, b) => order(a) - order(b));

    for (const o of sorted) {
      if (!o.visible) continue;
      const r = s.resolved.get(o.id);
      if (!r) continue;
      const hot = s.hovered === o.id || s.selected === o.id || picked.has(o.id);
      if (r.kind === "plane") {
        const { group, corners } = this.planeMesh(r, o.color, hot);
        add(group);
        add(this.label(o.label, corners[2], o.color, "plane"));
      } else if (r.kind === "linear") {
        const ends = this.lineEnds(r);
        if (!ends) continue;
        if (hot) add(this.polyline(ends, o.color, 7, { opacity: 0.25 }));
        add(this.polyline(ends, o.color, o.type === "segment" ? 2.8 : 2.2));
        const at = r.sub === "segment" ? add3(r.p, mul(r.d, 0.5)) : add3(ends[1], mul(norm(r.d), -0.6));
        if (o.label) add(this.label(o.label, at, o.color, "line"));
      } else if (r.kind === "point") {
        if (s.showDrops && Math.abs(r.p.z) > 1e-6) {
          const foot = v3(r.p.x, r.p.y, 0);
          add(this.polyline([r.p, foot], o.color, 1.2, { dashed: true, opacity: 0.55 }));
          add(this.polyline([foot, v3(r.p.x, 0, 0)], theme.text2, 1, { dashed: true, opacity: 0.3 }));
          add(this.polyline([foot, v3(0, r.p.y, 0)], theme.text2, 1, { dashed: true, opacity: 0.3 }));
          add(this.dot(foot, o.color, 0.45));
        }
        if (hot) add(this.dot(r.p, o.color, 1.9, false, 0.35));
        add(this.dot(r.p, hot ? "#ffffff" : o.color, hot ? 1.15 : 1));
        add(this.label(o.label, r.p, o.color, "point"));
      } else if (r.kind === "measure" && isMeasureType(o.type)) {
        this.drawMeasure(o, r, hot);
      }
    }

    // Prévia da construção
    const pv = s.preview;
    const pc = theme.accent;
    if (pv?.kind === "linear") {
      const l: Linear = { kind: "linear", sub: pv.sub, p: pv.a, d: sub(pv.b, pv.a) };
      const ends = len(l.d) > 1e-9 ? this.lineEnds(l) : null;
      if (ends) add(this.polyline(ends, pc, 2, { dashed: true, opacity: 0.85 }));
    } else if (pv?.kind === "plane") {
      const { group } = this.planeMesh({ kind: "plane", p: pv.p, n: norm(pv.n), center: pv.p }, pc, false);
      add(group);
    } else if (pv?.kind === "triangle") {
      add(this.polyline([...pv.pts, pv.pts[0]], pc, 1.6, { dashed: true, opacity: 0.85 }));
      if (pv.pts.length === 3 && len(cross(sub(pv.pts[1], pv.pts[0]), sub(pv.pts[2], pv.pts[0]))) > 1e-9) {
        const n = cross(sub(pv.pts[1], pv.pts[0]), sub(pv.pts[2], pv.pts[0]));
        const c = mul(add3(add3(pv.pts[0], pv.pts[1]), pv.pts[2]), 1 / 3);
        add(this.planeMesh({ kind: "plane", p: pv.pts[0], n: norm(n), center: c }, pc, false).group);
      }
    }

    // Cursor: onde o próximo ponto vai nascer
    if (s.cursor) {
      const p = s.cursor;
      add(this.dot(p, theme.accent, 0.9, true));
      if (Math.abs(p.z) > 1e-6) add(this.polyline([p, v3(p.x, p.y, 0)], theme.accent, 1.2, { dashed: true, opacity: 0.6 }));
      const el = this.label(`(${fmt(p.x)}; ${fmt(p.y)}; ${fmt(p.z)})`, p, theme.accent, "cursor");
      add(el);
    }
    this.invalidate();
  }

  private drawMeasure(o: SpaceObject, r: Extract<Resolved, { kind: "measure" }>, hot: boolean) {
    const add = (...x: THREE.Object3D[]) => this.content.add(...x);
    const color = o.color;
    for (const [a, b] of r.guides ?? []) add(this.polyline([a, b], color, 1.2, { dashed: true, opacity: 0.6 }));
    if (r.what === "distance" && r.from && r.to) {
      const zero = r.value < 1e-6;
      if (!zero) {
        if (hot) add(this.polyline([r.from, r.to], color, 7, { opacity: 0.25 }));
        add(this.polyline([r.from, r.to], color, 2.4, { dashed: true }, 3));
        add(this.dot(r.from, color, 0.7), this.dot(r.to, color, 0.7));
        const mid = mul(add3(r.from, r.to), 0.5);
        const lbl = this.label(`${o.label} = ${fmt(r.value, 3)}`, mid, color, "measure");
        lbl.center.set(-0.1, 0.5);
        add(lbl);
      } else {
        add(this.dot(r.from, color, 0.9));
        add(this.label(`${o.label} = 0`, r.from, color, "measure"));
      }
      return;
    }
    if (r.what === "angle") {
      if (!r.arc) return;
      const { v, u1, u2 } = r.arc;
      const rad = Math.min(1.1, this.R * 0.14);
      const ang = Math.acos(Math.max(-1, Math.min(1, dot(norm(u1), norm(u2)))));
      const e1 = norm(u1);
      let e2 = sub(norm(u2), mul(e1, dot(norm(u2), e1)));
      e2 = len(e2) < 1e-9 ? norm(cross(e1, v3(0, 0, 1))) : norm(e2);
      const right = Math.abs(ang - Math.PI / 2) < 1e-3;
      const pts: V3[] = [];
      if (right) {
        const s = rad * 0.55;
        pts.push(add3(v, mul(e1, s)), add3(add3(v, mul(e1, s)), mul(e2, s)), add3(v, mul(e2, s)));
      } else {
        const N = 32;
        for (let i = 0; i <= N; i++) {
          const t = (ang * i) / N;
          pts.push(add3(v, add3(mul(e1, rad * Math.cos(t)), mul(e2, rad * Math.sin(t)))));
        }
      }
      // Setor preenchido
      const fan = [v, ...pts];
      const idx: number[] = [];
      for (let i = 1; i < fan.length - 1; i++) idx.push(0, i, i + 1);
      const geo = new THREE.BufferGeometry().setFromPoints(fan.map(toThree));
      geo.setIndex(idx);
      const fill = new THREE.Mesh(geo, this.meshMat(`sector|${color}|${hot}`, () => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: hot ? 0.4 : 0.25, side: THREE.DoubleSide, depthWrite: false })));
      fill.renderOrder = 4;
      add(fill);
      add(this.polyline(pts, color, hot ? 3 : 2.2, {}, 4));
      add(this.polyline([v, add3(v, mul(e1, rad * 1.5))], color, 1.6, { opacity: 0.85 }), this.polyline([v, add3(v, mul(norm(u2), rad * 1.5))], color, 1.6, { opacity: 0.85 }));
      const mid = add3(v, mul(norm(add3(e1, norm(u2))), rad * 1.25));
      const lbl = this.label(`${o.label} = ${fmt(r.value, 1)}°`, mid, color, "measure");
      lbl.center.set(0.5, 0.5);
      add(lbl);
    }
  }
}

const add3 = add;
const SUB = "₀₁₂₃₄₅₆₇₈₉";
/** "d1" → "d₁" (índices como subscrito). */
const pretty = (s: string) => s.replace(/^([^\d=]+?)(\d+)(?=\s|$)/, (_, a: string, d: string) => a + [...d].map((c) => SUB[+c]).join(""));
const fmt = (v: number, d = 2) => formatNumber(Math.abs(v) < 1e-9 ? 0 : v, d);
