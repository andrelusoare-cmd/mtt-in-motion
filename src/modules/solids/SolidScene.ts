/**
 * Cena 3D (three.js) dos sólidos: câmeras perspectiva/ortográfica, modos de visualização,
 * plano de corte e planificação. Classe imperativa controlada pelo componente React.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import type { SolidModel } from "./catalog";
import {
  boundingSphere, computeSection, edgeSegments, guideSegments, solidGeometry, vertexPoints, type Section,
} from "./geometry";
import { buildNet, type Net } from "./net";
import { THEME3D } from "./theme";

export type ViewMode = "solido" | "aramado" | "transparente" | "planificacao";
export type ViewPreset = "perspectiva" | "frente" | "lado" | "topo";
export type Projection = "perspectiva" | "ortografica";

export interface SavedCamera {
  projection: Projection;
  position: number[];
  target: number[];
  zoom: number;
}

export interface SectionConfig {
  /** Inclinação do plano em graus: 0 = horizontal, 90 = vertical. */
  tilt: number;
  /** Posição do plano ao longo da sua normal, de 0 a 1. */
  position: number;
  showRemoved: boolean;
}

const PRESET_DIRS: Record<ViewPreset, THREE.Vector3> = {
  perspectiva: new THREE.Vector3(1.05, 0.78, 1.45).normalize(),
  frente: new THREE.Vector3(0, 0, 1),
  lado: new THREE.Vector3(1, 0, 0),
  topo: new THREE.Vector3(0, 1, 1e-4).normalize(),
};
const FOV = 38;

interface Tween {
  t0: number;
  dur: number;
  fromDir: THREE.Vector3;
  toDir: THREE.Vector3;
  fromDist: number;
  toDist: number;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  fromZoom: number;
  toZoom: number;
}

function lineMat(opts: Partial<{ color: string; width: number; opacity: number; dashed: boolean; hidden: boolean }>) {
  const m = new LineMaterial({
    color: new THREE.Color(opts.color ?? "#ffffff").getHex(),
    linewidth: opts.width ?? 2,
    transparent: (opts.opacity ?? 1) < 1,
    opacity: opts.opacity ?? 1,
    dashed: !!opts.dashed,
    dashSize: 0.14,
    gapSize: 0.1,
  });
  if (opts.hidden) {
    m.depthFunc = THREE.GreaterDepth;
    m.depthWrite = false;
  }
  return m;
}

function segments(pos: number[], mat: LineMaterial) {
  const g = new LineSegmentsGeometry();
  g.setPositions(pos.length ? pos : [0, 0, 0, 0, 0, 0]);
  const l = new LineSegments2(g, mat);
  l.computeLineDistances();
  l.userData.empty = pos.length === 0;
  l.visible = pos.length > 0;
  return l;
}

export class SolidScene {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private persp = new THREE.PerspectiveCamera(FOV, 1, 0.05, 500);
  private ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, -500, 500);
  private camera: THREE.Camera = this.persp;
  private controls: OrbitControls;
  private container: HTMLElement;
  private ro: ResizeObserver;
  private raf = 0;
  private dirty = true;
  private tween: Tween | null = null;
  private keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
  private active = true;
  /** Chamado quando o aluno gira/move a câmera com o mouse. */
  onInteract?: () => void;

  // Materiais
  private lateralMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  private baseMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  private ghostMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide });
  private depthMat = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  private edgeMat = lineMat({ color: THEME3D.edge, width: 2.2 });
  private hiddenMat = lineMat({ color: THEME3D.hiddenEdge, width: 1.6, opacity: 0.75, dashed: true, hidden: true });
  private guideMat = lineMat({ color: THEME3D.guide, width: 1.1, opacity: 0.55 });
  private guideHiddenMat = lineMat({ color: THEME3D.guide, width: 1, opacity: 0.22, dashed: true, hidden: true });
  private ghostEdgeMat = lineMat({ color: THEME3D.hiddenEdge, width: 1.2, opacity: 0.3, dashed: true });
  private vertexMat = new THREE.MeshBasicMaterial({ color: THEME3D.vertex });
  private sectionMat = new THREE.MeshStandardMaterial({ color: THEME3D.section, emissive: THEME3D.section, emissiveIntensity: 0.35, side: THREE.DoubleSide, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  private sectionEdgeMat = lineMat({ color: THEME3D.sectionEdge, width: 2.6 });
  private planeMat = new THREE.MeshBasicMaterial({ color: THEME3D.plane, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false });
  private planeEdgeMat = lineMat({ color: THEME3D.plane, width: 1.4, opacity: 0.6 });
  private netLateralMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 });
  private netBaseMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 });
  private netLineMat = lineMat({ color: THEME3D.edge, width: 2 });

  // Objetos
  private solid = new THREE.Group();
  private sectionGroup = new THREE.Group();
  private netGroup = new THREE.Group();
  private grid: THREE.GridHelper;
  private axes = new THREE.Group();
  private geometry: THREE.BufferGeometry | null = null;
  private mesh: THREE.Mesh | null = null;
  private net: Net | null = null;
  private model: SolidModel | null = null;
  private mode: ViewMode = "solido";
  private netProgress = 0;
  private sectionCfg: SectionConfig | null = null;
  private clipPlane = new THREE.Plane();
  private ghostPlane = new THREE.Plane();
  private sphere = new THREE.Sphere(new THREE.Vector3(), 1);

  constructor(container: HTMLElement) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.localClippingEnabled = true;
    this.renderer.setClearColor(0x000000, 0);
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.persp, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.09;
    this.controls.autoRotateSpeed = 1.6;
    this.controls.addEventListener("start", () => { this.tween = null; this.onInteract?.(); });

    this.scene.add(new THREE.HemisphereLight(0xdbe4ff, 0x1a2236, 1.1));
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.15));
    this.scene.add(this.keyLight, this.keyLight.target);

    this.grid = new THREE.GridHelper(24, 24, THREE.Color.NAMES.white, THREE.Color.NAMES.white);
    const gm = this.grid.material as THREE.LineBasicMaterial;
    gm.color.set(THEME3D.grid);
    gm.vertexColors = false;
    gm.transparent = true;
    gm.opacity = 0.55;
    gm.depthWrite = false;
    this.grid.position.y = -0.015;
    this.grid.renderOrder = -3;
    this.scene.add(this.grid, this.axes, this.solid, this.sectionGroup, this.netGroup);
    this.buildAxes(3);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
    this.persp.position.copy(PRESET_DIRS.perspectiva).multiplyScalar(10);
    this.loop();
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.controls.dispose();
    this.clearSolid();
    this.net?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private invalidate = () => { this.dirty = true; };

  private resize() {
    const w = Math.max(1, this.container.clientWidth), h = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(w, h);
    this.persp.aspect = w / h;
    this.persp.updateProjectionMatrix();
    const halfH = (this.ortho.top - this.ortho.bottom) / 2;
    this.ortho.left = -halfH * (w / h);
    this.ortho.right = halfH * (w / h);
    this.ortho.updateProjectionMatrix();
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
    this.draw();
  };

  private draw() {
    // Luz principal acompanha a câmera (sombreamento consistente ao girar)
    const cam = this.camera.position;
    const tgt = this.controls.target;
    this.keyLight.position.copy(cam).sub(tgt).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.5).add(new THREE.Vector3(0, 2, 0)).add(tgt);
    this.keyLight.target.position.copy(tgt);
    this.renderer.render(this.scene, this.camera);
  }

  /* --------------------------- Arquivo e imagem --------------------------- */

  /** Posição da câmera, para salvar no arquivo. */
  getCamera(): SavedCamera {
    return {
      projection: this.projection,
      position: this.camera.position.toArray(),
      target: this.controls.target.toArray(),
      zoom: this.ortho.zoom,
    };
  }

  /** Restaura a câmera salva (sem animação). */
  setCamera(c: SavedCamera) {
    this.tween = null;
    this.setProjection(c.projection);
    this.controls.target.fromArray(c.target);
    this.camera.position.fromArray(c.position);
    if (this.camera === this.ortho) {
      this.ortho.zoom = c.zoom;
      this.ortho.updateProjectionMatrix();
    }
    this.camera.lookAt(this.controls.target);
    this.controls.update();
    this.invalidate();
  }

  /**
   * Fotografa a cena numa resolução maior, com as cores do estilo escolhido
   * ("claro" e "pb" trocam as linhas brancas por escuras para o papel).
   */
  snapshot(opts: { scale: number; ink: "tela" | "claro" | "pb"; background: string }): HTMLCanvasElement {
    const restore: (() => void)[] = [];
    const recolor = (m: { color: THREE.Color }, hex: string) => {
      const old = m.color.clone();
      m.color.set(hex);
      restore.push(() => m.color.copy(old));
    };
    if (opts.ink !== "tela") {
      const pb = opts.ink === "pb";
      const dark = pb ? "#000000" : "#1b2230", mid = pb ? "#444444" : "#4b5468";
      for (const m of [this.edgeMat, this.netLineMat, this.vertexMat]) recolor(m, dark);
      for (const m of [this.hiddenMat, this.guideMat, this.guideHiddenMat, this.ghostEdgeMat]) recolor(m, mid);
      recolor(this.grid.material as THREE.LineBasicMaterial, pb ? "#cfcfcf" : "#c3cad6");
      recolor(this.sectionEdgeMat, pb ? "#000000" : "#8a5a00");
      if (pb) {
        for (const m of [this.lateralMat, this.netLateralMat, this.ghostMat]) recolor(m, "#c4c4c4");
        for (const m of [this.baseMat, this.netBaseMat]) recolor(m, "#e2e2e2");
        recolor(this.sectionMat, "#8c8c8c");
        const em = this.sectionMat.emissive.clone();
        this.sectionMat.emissive.set("#8c8c8c");
        restore.push(() => this.sectionMat.emissive.copy(em));
        for (const axis of this.axes.children) {
          const m = (axis as LineSegments2).material as LineMaterial;
          recolor(m, "#000000");
        }
      }
    }
    const ratio = this.renderer.getPixelRatio();
    this.renderer.setPixelRatio(opts.scale);
    this.draw();
    const src = this.renderer.domElement;
    const out = document.createElement("canvas");
    out.width = src.width;
    out.height = src.height;
    const ctx = out.getContext("2d")!;
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(src, 0, 0);
    for (const r of restore.reverse()) r();
    this.renderer.setPixelRatio(ratio);
    this.draw();
    this.invalidate();
    return out;
  }

  /* --------------------------- Modelo --------------------------- */

  setModel(model: SolidModel) {
    const first = !this.model;
    const prevShape = this.model && (this.model.type === "poly" ? this.model.shape + this.model.base.length : this.model.shape);
    this.model = model;
    this.clearSolid();
    this.sphere = boundingSphere(model);

    const geo = solidGeometry(model);
    this.geometry = geo;
    const depth = new THREE.Mesh(geo, this.depthMat);
    depth.renderOrder = -2;
    depth.name = "depth";
    const mesh = new THREE.Mesh(geo, [this.lateralMat, this.baseMat]);
    mesh.renderOrder = -1;
    this.mesh = mesh;
    const ghost = new THREE.Mesh(geo, this.ghostMat);
    ghost.name = "ghost";
    const edges = edgeSegments(model);
    const guides = guideSegments(model);
    const eVis = segments(edges, this.edgeMat); eVis.name = "edges";
    const eHid = segments(edges, this.hiddenMat); eHid.name = "hidden";
    const gVis = segments(guides, this.guideMat); gVis.name = "guides";
    const gHid = segments(guides, this.guideHiddenMat); gHid.name = "guidesHidden";
    const eGhost = segments(edges, this.ghostEdgeMat); eGhost.name = "ghostEdges";
    const pts = vertexPoints(model);
    const dot = new THREE.SphereGeometry(Math.max(0.035, this.sphere.radius * 0.018), 16, 12);
    const verts = new THREE.InstancedMesh(dot, this.vertexMat, Math.max(1, pts.length));
    pts.forEach((p, i) => verts.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z)));
    verts.count = pts.length;
    verts.name = "vertices";
    this.solid.add(depth, mesh, ghost, eVis, eHid, gVis, gHid, eGhost, verts);

    this.buildAxes(Math.max(2.5, this.sphere.radius * 1.5));
    this.rebuildNet();
    this.applyMode();
    this.applySection();

    const shape = model.type === "poly" ? model.shape + model.base.length : model.shape;
    if (first || shape !== prevShape) this.goToView(this.mode === "planificacao" ? "net" : "perspectiva", !first);
    else this.retarget();
    this.invalidate();
  }

  private clearSolid() {
    for (const o of [...this.solid.children]) {
      this.solid.remove(o);
      const g = (o as THREE.Mesh).geometry;
      if (g && g !== this.geometry) g.dispose();
    }
    this.geometry?.dispose();
    this.geometry = null;
  }

  setColor(hex: string) {
    const c = new THREE.Color(hex);
    const light = c.clone().lerp(new THREE.Color("#ffffff"), 0.22);
    this.lateralMat.color.copy(c);
    this.baseMat.color.copy(light);
    this.netLateralMat.color.copy(c);
    this.netBaseMat.color.copy(light);
    this.ghostMat.color.copy(c);
    this.invalidate();
  }

  setSectionColor(hex: string) {
    this.sectionMat.color.set(hex);
    this.sectionMat.emissive.set(hex);
    this.sectionEdgeMat.color.set(new THREE.Color(hex).lerp(new THREE.Color("#ffffff"), 0.5));
    this.invalidate();
  }

  /* ------------------------ Modos de visualização ------------------------ */

  setMode(mode: ViewMode) {
    const wasNet = this.mode === "planificacao";
    this.mode = mode;
    this.applyMode();
    this.applySection();
    if (mode === "planificacao" && !wasNet) this.goToView("net");
    if (mode !== "planificacao" && wasNet) this.goToView("perspectiva");
    this.invalidate();
  }

  private applyMode() {
    const m = this.mode;
    const isNet = m === "planificacao";
    const round = this.model?.type === "round";
    this.solid.visible = !isNet;
    this.netGroup.visible = isNet;
    const get = (n: string) => this.solid.getObjectByName(n);
    const set = (n: string, v: boolean) => { const o = get(n); if (o) o.visible = v && !o.userData.empty; };
    if (this.mesh) this.mesh.visible = m === "solido" || m === "transparente";
    const transparent = m === "transparente";
    for (const mat of [this.lateralMat, this.baseMat]) {
      mat.transparent = transparent;
      mat.opacity = transparent ? 0.3 : 1;
      mat.depthWrite = !transparent;
      mat.side = transparent ? THREE.DoubleSide : THREE.FrontSide;
      mat.needsUpdate = true;
    }
    set("depth", m !== "solido");
    set("edges", true);
    set("hidden", m === "aramado" || m === "transparente");
    set("guides", m === "aramado" || (m === "transparente" && round));
    set("guidesHidden", m === "aramado");
    set("vertices", m !== "solido");
  }

  /* ---------------------------- Planificação ---------------------------- */

  private rebuildNet() {
    if (this.net) {
      this.netGroup.remove(this.net.group);
      this.net.dispose();
      this.net = null;
    }
    if (!this.model) return;
    this.net = buildNet(this.model, { lateral: this.netLateralMat, base: this.netBaseMat, line: this.netLineMat });
    if (this.net) {
      this.netGroup.add(this.net.group);
      this.net.update(this.netProgress);
    }
  }

  get hasNet() { return !!this.net; }

  setNetProgress(t: number) {
    this.netProgress = t;
    this.net?.update(t);
    this.invalidate();
  }

  /* ---------------------------- Plano de corte ---------------------------- */

  /** Liga/desliga o plano de corte e devolve a seção obtida. */
  setSection(cfg: SectionConfig | null): Section | null {
    this.sectionCfg = cfg;
    return this.applySection();
  }

  private applySection(): Section | null {
    for (const o of [...this.sectionGroup.children]) {
      this.sectionGroup.remove(o);
      (o as THREE.Mesh).geometry?.dispose();
    }
    const cfg = this.mode === "planificacao" ? null : this.sectionCfg;
    const clip = cfg ? [this.clipPlane] : [];
    for (const m of [this.lateralMat, this.baseMat, this.depthMat, this.edgeMat, this.hiddenMat, this.guideMat, this.guideHiddenMat, this.vertexMat]) {
      m.clippingPlanes = clip;
      m.needsUpdate = true;
    }
    this.ghostMat.clippingPlanes = [this.ghostPlane];
    this.ghostEdgeMat.clippingPlanes = [this.ghostPlane];
    const ghost = this.solid.getObjectByName("ghost");
    const ghostEdges = this.solid.getObjectByName("ghostEdges");
    const showGhost = !!cfg?.showRemoved;
    if (ghost) ghost.visible = showGhost;
    if (ghostEdges) ghostEdges.visible = showGhost && this.model?.type === "poly";
    this.invalidate();
    if (!cfg || !this.geometry || !this.model) return null;

    // Normal aponta para a parte que fica: abaixo (horizontal) ou atrás (vertical).
    const t = THREE.MathUtils.degToRad(cfg.tilt);
    const n = new THREE.Vector3(0, -Math.cos(t), -Math.sin(t)).normalize();
    const pos = this.geometry.getAttribute("position") as THREE.BufferAttribute;
    let minP = Infinity, maxP = -Infinity;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const p = v.fromBufferAttribute(pos, i).dot(n);
      minP = Math.min(minP, p); maxP = Math.max(maxP, p);
    }
    const s = THREE.MathUtils.clamp(cfg.position, 0.005, 0.995);
    const p0 = maxP + (minP - maxP) * s;
    this.clipPlane.set(n, -p0);
    this.ghostPlane.copy(this.clipPlane).negate();

    const section = computeSection(this.geometry, this.clipPlane);

    // Plano visível (quadrado translúcido centrado no sólido)
    const size = this.sphere.radius * 2.6;
    const center = this.clipPlane.projectPoint(this.sphere.center, new THREE.Vector3());
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(size, size), this.planeMat);
    quad.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    quad.position.copy(center);
    quad.renderOrder = 2;
    const border = new Line2(new LineGeometry().setPositions(
      [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].flatMap(([a, b]) => [a * size / 2, b * size / 2, 0]),
    ), this.planeEdgeMat);
    border.quaternion.copy(quad.quaternion);
    border.position.copy(center);
    this.sectionGroup.add(quad, border);

    if (section) {
      const shape = new THREE.Shape(section.points.map((p) => {
        const d = p.clone().sub(section.origin);
        return new THREE.Vector2(d.dot(section.u), d.dot(section.v));
      }));
      const sg = new THREE.ShapeGeometry(shape);
      const basis = new THREE.Matrix4().makeBasis(section.u, section.v, n).setPosition(section.origin);
      sg.applyMatrix4(basis);
      const fill = new THREE.Mesh(sg, this.sectionMat);
      const outline = new Line2(new LineGeometry().setPositions(
        [...section.points, section.points[0]].flatMap((p) => [p.x, p.y, p.z]),
      ), this.sectionEdgeMat);
      this.sectionGroup.add(fill, outline);
    }
    return section;
  }

  /* ------------------------------- Câmera ------------------------------- */

  get projection(): Projection { return this.camera === this.ortho ? "ortografica" : "perspectiva"; }

  setProjection(p: Projection) {
    if (p === this.projection) return;
    const target = this.controls.target;
    if (p === "ortografica") {
      const dist = this.persp.position.distanceTo(target);
      const halfH = dist * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      const aspect = this.persp.aspect;
      Object.assign(this.ortho, { left: -halfH * aspect, right: halfH * aspect, top: halfH, bottom: -halfH, zoom: 1 });
      this.ortho.position.copy(this.persp.position);
      this.ortho.quaternion.copy(this.persp.quaternion);
      this.ortho.updateProjectionMatrix();
      this.camera = this.ortho;
    } else {
      // Mantém o tamanho aparente: distância equivalente ao zoom atual
      const halfH = (this.ortho.top - this.ortho.bottom) / 2 / this.ortho.zoom;
      const dist = halfH / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      const dir = this.ortho.position.clone().sub(target).normalize();
      this.persp.position.copy(target).addScaledVector(dir, dist);
      this.persp.quaternion.copy(this.ortho.quaternion);
      this.camera = this.persp;
    }
    this.controls.object = this.camera;
    this.controls.update();
    this.invalidate();
  }

  /** Distância que enquadra uma esfera de raio r na câmera perspectiva. */
  private fitDistance(r: number) {
    const fov = THREE.MathUtils.degToRad(FOV / 2);
    const aspect = Math.min(1, this.persp.aspect);
    return (r / Math.sin(Math.atan(Math.tan(fov) * aspect))) * 1.35;
  }

  goToView(preset: ViewPreset | "net", animate = true) {
    let dir: THREE.Vector3, target: THREE.Vector3, radius: number;
    if (preset === "net" && this.net) {
      const box = this.net.flatBox;
      const s = box.getBoundingSphere(new THREE.Sphere());
      // A planificação aberta e o sólido montado precisam caber
      target = s.center.clone().lerp(this.sphere.center, 0.25);
      radius = Math.max(s.radius * 0.82, this.sphere.radius);
      dir = new THREE.Vector3(0, 1.25, 1).normalize();
    } else {
      dir = PRESET_DIRS[preset === "net" ? "perspectiva" : preset].clone();
      target = this.sphere.center.clone();
      radius = this.sphere.radius;
    }
    const dist = this.fitDistance(radius);
    const cam = this.camera;
    const from = cam.position.clone().sub(this.controls.target);
    const ortho = this.camera === this.ortho;
    // Na ortográfica o enquadramento é feito pelo zoom (o frustum fica fixo)
    const halfH = dist * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    this.tween = {
      t0: performance.now(), dur: animate ? 650 : 0,
      fromDir: from.clone().normalize(), toDir: dir,
      fromDist: from.length(), toDist: ortho ? Math.max(from.length(), dist) : dist,
      fromTarget: this.controls.target.clone(), toTarget: target,
      fromZoom: ortho ? this.ortho.zoom : 1,
      toZoom: ortho ? this.ortho.top / halfH : 1,
    };
    this.stepTween();
  }

  /** Ajusta o alvo da câmera quando as medidas mudam, sem girar a vista. */
  private retarget() {
    const delta = this.sphere.center.clone().sub(this.controls.target);
    this.controls.target.add(delta);
    this.camera.position.add(delta);
    this.controls.update();
  }

  private stepTween() {
    const tw = this.tween!;
    const k = tw.dur ? Math.min(1, (performance.now() - tw.t0) / tw.dur) : 1;
    const e = 1 - (1 - k) ** 3;
    const q = new THREE.Quaternion().setFromUnitVectors(tw.fromDir, tw.toDir);
    const dir = tw.fromDir.clone().applyQuaternion(new THREE.Quaternion().slerp(q, e));
    const target = tw.fromTarget.clone().lerp(tw.toTarget, e);
    const dist = tw.fromDist + (tw.toDist - tw.fromDist) * e;
    this.controls.target.copy(target);
    this.camera.position.copy(target).addScaledVector(dir, dist);
    if (this.camera === this.ortho) {
      this.ortho.zoom = tw.fromZoom * (tw.toZoom / tw.fromZoom) ** e;
      this.ortho.updateProjectionMatrix();
    }
    this.camera.lookAt(target);
    if (k >= 1) this.tween = null;
    this.invalidate();
  }

  /** Pausa a renderização quando a aba não está visível. */
  setActive(on: boolean) { this.active = on; if (on) this.resize(); }

  setAutoRotate(on: boolean) { this.controls.autoRotate = on; this.invalidate(); }
  setGrid(on: boolean) { this.grid.visible = on; this.invalidate(); }
  setAxes(on: boolean) { this.axes.visible = on; this.invalidate(); }

  private buildAxes(len: number) {
    for (const o of [...this.axes.children]) { this.axes.remove(o); (o as THREE.Mesh).geometry?.dispose(); }
    const axis = (to: [number, number, number], color: string) => {
      const g = new LineSegmentsGeometry().setPositions([0, 0, 0, ...to]);
      return new LineSegments2(g, lineMat({ color, width: 2, opacity: 0.85 }));
    };
    this.axes.add(
      axis([len, 0, 0], THEME3D.axisX),
      axis([0, len, 0], THEME3D.axisY),
      axis([0, 0, len], THEME3D.axisZ),
    );
  }
}
