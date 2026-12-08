/**
 * Cena 3D enxuta para os laboratórios "Do 2D ao 3D" (revolução, superfícies, cônicas):
 * câmera orbital, luzes, eixos com rótulos e um grupo de conteúdo que cada laboratório preenche.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { theme } from "../../../theme/tokens";
import { THEME3D } from "../theme";
import type { ExportStyle } from "../../../shell/exportStyles";
import { captureWebGL, inkScene, type SavedView } from "../../../shell/sceneExport";
import { registerLiveCanvas } from "../../../shell/video/liveCanvas";

const FOV = 38;

export function lineMaterial(color: string, width = 2, opacity = 1, dashed = false) {
  return new LineMaterial({
    color: new THREE.Color(color).getHex(), linewidth: width, transparent: opacity < 1, opacity,
    dashed, dashSize: 0.15, gapSize: 0.1,
  });
}

/** Polilinha grossa (lista de pontos). */
export function polyline(points: THREE.Vector3[], mat: LineMaterial) {
  const g = new LineGeometry();
  g.setPositions(points.flatMap((p) => [p.x, p.y, p.z]));
  const l = new Line2(g, mat);
  l.computeLineDistances();
  return l;
}

/** Segmentos grossos (pares de pontos). */
export function segmentLines(pos: number[], mat: LineMaterial) {
  const g = new LineSegmentsGeometry();
  g.setPositions(pos.length ? pos : [0, 0, 0, 0, 0, 0]);
  const l = new LineSegments2(g, mat);
  l.computeLineDistances();
  l.visible = pos.length > 0;
  return l;
}

/** Rótulo de texto sempre virado para a câmera. */
export function textSprite(text: string, color: string, size = 0.5, italic = true) {
  const c = document.createElement("canvas");
  const s = 128;
  c.width = c.height = s;
  const ctx = c.getContext("2d")!;
  ctx.font = `${italic ? "italic " : ""}600 ${s * 0.62}px "Cambria Math", "STIX Two Math", Georgia, serif`;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, s / 2, s / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
  sp.scale.set(size, size, 1);
  sp.renderOrder = 10;
  sp.userData.inkColor = color; // usado ao exportar com fundo branco
  return sp;
}

/** Disposição recursiva de geometrias e materiais próprios. */
export function disposeTree(o: THREE.Object3D) {
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    m.geometry?.dispose();
    const mat = m.material as THREE.Material | THREE.Material[] | undefined;
    if (mat && !Array.isArray(mat) && (mat as THREE.SpriteMaterial).map) (mat as THREE.SpriteMaterial).map!.dispose();
  });
}

export interface AxisSpec {
  /** Rótulo e direção (no espaço do three.js) de cada eixo. */
  label: string;
  dir: [number, number, number];
  color: string;
}

export class LabScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 500);
  readonly controls: OrbitControls;
  /** Conteúdo do laboratório. */
  readonly content = new THREE.Group();
  readonly grid: THREE.GridHelper;
  private axes = new THREE.Group();
  private container: HTMLElement;
  private ro: ResizeObserver;
  private raf = 0;
  private dirty = true;
  private active = true;
  private keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
  private holdFrame = 0;
  private tween: { t0: number; fromPos: THREE.Vector3; toPos: THREE.Vector3; fromT: THREE.Vector3; toT: THREE.Vector3 } | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.localClippingEnabled = true;
    this.renderer.setClearColor(0x000000, 0);
    container.appendChild(this.renderer.domElement);
    registerLiveCanvas(this.renderer.domElement, { render: () => this.renderer.render(this.scene, this.camera) });

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.09;
    this.controls.autoRotateSpeed = 1.4;
    this.controls.addEventListener("start", () => { this.tween = null; });

    this.scene.add(new THREE.HemisphereLight(0xdbe4ff, 0x1a2236, 1.1));
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.18));
    this.scene.add(this.keyLight, this.keyLight.target);

    this.grid = new THREE.GridHelper(20, 20);
    const gm = this.grid.material as THREE.LineBasicMaterial;
    gm.vertexColors = false;
    gm.color.set(THEME3D.grid);
    gm.transparent = true;
    gm.opacity = 0.5;
    gm.depthWrite = false;
    this.scene.add(this.grid, this.axes, this.content);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
    this.camera.position.set(8, 6, 10);
    this.loop();
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.controls.dispose();
    disposeTree(this.scene);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  invalidate() { this.dirty = true; }

  setActive(on: boolean) { this.active = on; if (on) this.resize(); }
  setAutoRotate(on: boolean) { this.controls.autoRotate = on; this.invalidate(); }
  setGridVisible(on: boolean) { this.grid.visible = on; this.invalidate(); }

  /** Troca todo o conteúdo do laboratório. */
  setContent(...objs: THREE.Object3D[]) {
    for (const o of [...this.content.children]) { this.content.remove(o); disposeTree(o); }
    if (objs.length) this.content.add(...objs);
    this.invalidate();
  }

  /** Eixos coloridos com setas leves e rótulos. */
  setAxes(specs: AxisSpec[], length: number, negative = true) {
    for (const o of [...this.axes.children]) { this.axes.remove(o); disposeTree(o); }
    for (const a of specs) {
      const d = new THREE.Vector3(...a.dir).normalize();
      const from = negative ? d.clone().multiplyScalar(-length) : new THREE.Vector3();
      const to = d.clone().multiplyScalar(length);
      this.axes.add(polyline([from, to], lineMaterial(a.color, 1.6, 0.85)));
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.25, 16), new THREE.MeshBasicMaterial({ color: a.color }));
      cone.position.copy(to);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      const label = textSprite(a.label, a.color, 0.55);
      label.position.copy(d.clone().multiplyScalar(length + 0.45));
      this.axes.add(cone, label);
    }
    this.invalidate();
  }

  /** Enquadra uma esfera a partir de uma direção (animado). */
  frame(center: THREE.Vector3, radius: number, dir = new THREE.Vector3(1.1, 0.8, 1.5), animate = true) {
    if (performance.now() < this.holdFrame) return; // acabou de abrir um arquivo: mantém a câmera salva
    const fov = THREE.MathUtils.degToRad(FOV / 2);
    const aspect = Math.min(1, this.camera.aspect);
    const dist = (radius / Math.sin(Math.atan(Math.tan(fov) * aspect))) * 1.25;
    const toPos = center.clone().addScaledVector(dir.clone().normalize(), dist);
    this.tween = { t0: animate ? performance.now() : -1e9, fromPos: this.camera.position.clone(), toPos, fromT: this.controls.target.clone(), toT: center.clone() };
    this.invalidate();
  }

  private resize() {
    const w = Math.max(1, this.container.clientWidth), h = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.invalidate();
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.active) return;
    let changed = this.dirty;
    if (this.tween) {
      const k = Math.min(1, (performance.now() - this.tween.t0) / 650);
      const e = 1 - (1 - k) ** 3;
      this.controls.target.lerpVectors(this.tween.fromT, this.tween.toT, e);
      this.camera.position.lerpVectors(this.tween.fromPos, this.tween.toPos, e);
      if (k >= 1) this.tween = null;
      changed = true;
    }
    if (this.controls.update()) changed = true;
    if (!changed) return;
    this.dirty = false;
    this.renderNow();
  };

  private renderNow() {
    const tgt = this.controls.target;
    this.keyLight.position.copy(this.camera.position).sub(tgt).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.5)
      .add(new THREE.Vector3(0, 2, 0)).add(tgt);
    this.keyLight.target.position.copy(tgt);
    this.renderer.render(this.scene, this.camera);
  }

  /* --------------------------- Arquivo e imagem --------------------------- */

  getCamera(): SavedView {
    return { position: this.camera.position.toArray(), target: this.controls.target.toArray() };
  }

  /** Restaura a câmera salva e segura o enquadramento automático por um instante. */
  setCamera(v: SavedView) {
    this.tween = null;
    this.holdFrame = performance.now() + 500;
    this.controls.target.fromArray(v.target);
    this.camera.position.fromArray(v.position);
    this.camera.lookAt(this.controls.target);
    this.controls.update();
    this.invalidate();
  }

  /** Fotografa a cena em alta resolução, com as cores do estilo escolhido. */
  snapshot(scale: number, style: ExportStyle, background: string): HTMLCanvasElement {
    const restore = inkScene(this.scene, style);
    try {
      return captureWebGL(this.renderer, () => this.renderNow(), scale, background);
    } finally {
      restore();
      this.renderNow();
      this.invalidate();
    }
  }
}

export const LAB_COLORS = {
  curve: theme.palette[3],
  axisX: THEME3D.axisX,
  axisY: THEME3D.axisY,
  axisZ: THEME3D.axisZ,
  text: theme.text,
  text2: theme.text2,
};
