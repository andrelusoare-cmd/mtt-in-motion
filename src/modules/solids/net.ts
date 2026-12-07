/**
 * Planificação animada. `update(t)` vai de t = 0 (sólido montado) até t = 1 (planificação no chão).
 * Poliedros: faces articuladas em dobradiças. Cilindro e cone: a superfície lateral "desenrola".
 */
import * as THREE from "three";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import type { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import type { Polyhedron, RoundSolid, SolidModel } from "./catalog";

export interface NetMaterials {
  lateral: THREE.Material;
  base: THREE.Material;
  line: LineMaterial;
}

export interface Net {
  group: THREE.Group;
  update: (t: number) => void;
  /** Caixa da planificação aberta (para enquadrar a câmera). */
  flatBox: THREE.Box3;
  dispose: () => void;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
/** Parte do intervalo [a, b] de `f` já percorrida, suavizada. */
const stage = (f: number, a: number, b: number) => ease(clamp01((f - a) / (b - a)));

export function buildNet(model: SolidModel, mats: NetMaterials): Net | null {
  if (model.type === "poly") return polyNet(model, mats);
  if (model.shape === "cilindro") return cylinderNet(model, mats);
  if (model.shape === "cone") return coneNet(model, mats);
  return null; // a esfera não é planificável
}

/* ------------------------------------------------------------------ */
/* Poliedros                                                          */
/* ------------------------------------------------------------------ */

interface NetFace {
  flat: THREE.Vector3[];
  role: "base" | "lateral";
  parent: number;
  hingeA?: THREE.Vector3;
  axis?: THREE.Vector3;
  angle: number;
  /** Intervalo da animação em que esta dobra acontece. */
  span: [number, number];
}

function outward(a: THREE.Vector3, b: THREE.Vector3, center: THREE.Vector3) {
  const e = new THREE.Vector3().subVectors(b, a);
  const d = new THREE.Vector3(e.z, 0, -e.x).normalize();
  const mid = a.clone().add(b).multiplyScalar(0.5);
  if (d.dot(mid.sub(center)) < 0) d.negate();
  return d;
}

function polyNet(p: Polyhedron, mats: NetMaterials): Net {
  const base = p.base;
  const n = base.length;
  const center = new THREE.Vector3();
  base.forEach((v) => center.add(v));
  center.divideScalar(n);
  const up = new THREE.Vector3(0, 1, 0);
  const faces: NetFace[] = [{ flat: base, role: "base", parent: -1, angle: 0, span: [0, 1] }];

  let front = 0;
  const dirs = base.map((a, i) => outward(a, base[(i + 1) % n], center));
  dirs.forEach((d, i) => { if (d.z > dirs[front].z + 1e-9) front = i; });

  base.forEach((a, i) => {
    const b = base[(i + 1) % n];
    const d = dirs[i];
    const axis = new THREE.Vector3().crossVectors(d, up).normalize();
    if (p.shape === "prisma") {
      const h = p.height;
      faces.push({
        flat: [a, b, b.clone().addScaledVector(d, h), a.clone().addScaledVector(d, h)],
        role: "lateral", parent: 0, hingeA: a, axis, angle: Math.PI / 2, span: [0, 0.75],
      });
    } else {
      const ab = new THREE.Vector3().subVectors(b, a);
      const foot = a.clone().addScaledVector(ab, center.clone().sub(a).dot(ab) / ab.lengthSq());
      const dist = foot.distanceTo(center);
      const m = Math.hypot(p.height, dist);
      faces.push({
        flat: [a, b, foot.clone().addScaledVector(d, m)],
        role: "lateral", parent: 0, hingeA: a, axis, angle: Math.PI - Math.atan2(p.height, dist), span: [0, 1],
      });
    }
  });

  if (p.shape === "prisma") {
    // Tampa presa à face lateral da frente: reflexo da base pela aresta, deslocado de h.
    const a = base[front], b = base[(front + 1) % n], d = dirs[front];
    const h = p.height;
    const ab = new THREE.Vector3().subVectors(b, a).normalize();
    const top = base.map((v) => {
      const rel = v.clone().sub(a);
      const along = ab.clone().multiplyScalar(rel.dot(ab));
      const perp = rel.clone().sub(along);
      return a.clone().add(along).sub(perp).addScaledVector(d, h);
    }).reverse();
    faces.push({
      flat: top, role: "base", parent: 1 + front, hingeA: a.clone().addScaledVector(d, h),
      axis: new THREE.Vector3().crossVectors(d, up).normalize(), angle: Math.PI / 2, span: [0.45, 1],
    });
  }

  const group = new THREE.Group();
  const nodes = faces.map((f) => {
    const g = new THREE.Group();
    g.matrixAutoUpdate = false;
    const geo = new THREE.BufferGeometry();
    const pos: number[] = [];
    for (let i = 1; i < f.flat.length - 1; i++) {
      for (const q of [f.flat[0], f.flat[i], f.flat[i + 1]]) pos.push(q.x, q.y, q.z);
    }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, f.role === "base" ? mats.base : mats.lateral));
    const lg = new LineGeometry();
    lg.setPositions([...f.flat, f.flat[0]].flatMap((v) => [v.x, v.y + 0.001, v.z]));
    g.add(new Line2(lg, mats.line));
    group.add(g);
    return g;
  });

  const world: THREE.Matrix4[] = faces.map(() => new THREE.Matrix4());
  const rot = new THREE.Matrix4(), t1 = new THREE.Matrix4(), t2 = new THREE.Matrix4();
  const update = (t: number) => {
    const f = 1 - t; // quanto já está montado
    faces.forEach((face, i) => {
      if (face.parent < 0) { world[i].identity(); }
      else {
        const k = stage(f, face.span[0], face.span[1]);
        const A = face.hingeA!;
        t1.makeTranslation(-A.x, -A.y, -A.z);
        rot.makeRotationAxis(face.axis!, face.angle * k);
        t2.makeTranslation(A.x, A.y, A.z);
        world[i].copy(world[face.parent]).multiply(t2).multiply(rot).multiply(t1);
      }
      nodes[i].matrix.copy(world[i]);
      nodes[i].matrixWorldNeedsUpdate = true;
    });
  };

  const flatBox = new THREE.Box3();
  faces.forEach((f) => f.flat.forEach((v) => flatBox.expandByPoint(v)));
  return { group, update, flatBox, dispose: () => disposeGroup(group) };
}

/* ------------------------------------------------------------------ */
/* Corpos redondos: superfícies deformáveis                           */
/* ------------------------------------------------------------------ */

type ParamFn = (s: number, t: number, out: THREE.Vector3) => void;

/** Superfície em grade (s, t) ∈ [0,1]² cujas posições são recalculadas a cada quadro. */
class Surface {
  geo = new THREE.BufferGeometry();
  private pos: Float32Array;
  constructor(private ns: number, private nt: number, public fn: ParamFn) {
    this.pos = new Float32Array((ns + 1) * (nt + 1) * 3);
    this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    const idx: number[] = [];
    for (let j = 0; j < nt; j++) {
      for (let i = 0; i < ns; i++) {
        const a = j * (ns + 1) + i, b = a + 1, c = a + ns + 1, d = c + 1;
        idx.push(a, b, d, a, d, c);
      }
    }
    this.geo.setIndex(idx);
  }
  update() {
    const v = new THREE.Vector3();
    let k = 0;
    for (let j = 0; j <= this.nt; j++) {
      for (let i = 0; i <= this.ns; i++) {
        this.fn(i / this.ns, j / this.nt, v);
        this.pos[k++] = v.x; this.pos[k++] = v.y; this.pos[k++] = v.z;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.computeVertexNormals();
    this.geo.computeBoundingSphere();
  }
}

/** Contorno que segue a superfície: lista de pontos (s, t). */
function outline(fn: ParamFn, path: [number, number][], mat: LineMaterial) {
  const geo = new LineGeometry();
  const line = new Line2(geo, mat);
  const v = new THREE.Vector3();
  const buf = new Float32Array(path.length * 3);
  const update = () => {
    path.forEach(([s, t], i) => { fn(s, t, v); buf[i * 3] = v.x; buf[i * 3 + 1] = v.y; buf[i * 3 + 2] = v.z; });
    line.geometry.dispose();
    line.geometry = new LineGeometry();
    line.geometry.setPositions(buf);
    line.computeLineDistances();
  };
  return { line, update };
}

const range = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);
const loopPath = (n: number, t = 1): [number, number][] => range(n).map((s) => [s, t]);
const rectPath = (n: number): [number, number][] => [
  ...range(n).map((s) => [s, 0] as [number, number]),
  ...range(n).reverse().map((s) => [s, 1] as [number, number]),
  [0, 0],
];

/** Gira 180° em torno do eixo y: as fórmulas abaixo usam o contato em z = -r; assim ele fica na frente. */
const toFront = (v: THREE.Vector3) => v.set(-v.x, v.y, -v.z);

/** Leva um ponto do "referencial da parede" (X, subida, D) para o mundo, com a parede inclinada de α. */
function wallToWorld(r: number, alpha: number, X: number, up: number, D: number, out: THREE.Vector3) {
  const s = Math.sin(alpha), c = Math.cos(alpha);
  out.set(X, up * s + D * c, -r - up * c + D * s);
  return toFront(out);
}

function diskFn(r: number, y: number): ParamFn {
  return (s, t, out) => {
    const a = 2 * Math.PI * s;
    out.set(r * t * Math.cos(a), y, r * t * Math.sin(a));
  };
}

function cylinderNet(m: RoundSolid, mats: NetMaterials): Net {
  const { r, h } = m;
  const N = 96;
  let alpha = 0, k = 0, beta = 0;
  const lateralFn: ParamFn = (s, t, out) => {
    const u = (s - 0.5) * 2 * Math.PI * r; // comprimento de arco a partir do ponto de contato
    const v = t * h;
    let X = u, D = 0;
    if (k > 1e-4) {
      const R = r / k;
      X = R * Math.sin(u / R);
      D = R * (1 - Math.cos(u / R));
    }
    wallToWorld(r, alpha, X, v, D, out);
  };
  const lidFn: ParamFn = (s, t, out) => {
    const a = 2 * Math.PI * s;
    const p = r * t * Math.cos(a), q = r + r * t * Math.sin(a);
    wallToWorld(r, alpha, p, h + q * Math.cos(beta), q * Math.sin(beta), out);
  };
  const lateral = new Surface(N, 1, lateralFn);
  const lid = new Surface(N, 1, lidFn);
  const bottom = new Surface(N, 1, diskFn(r, 0));
  bottom.update();
  const group = new THREE.Group();
  group.add(new THREE.Mesh(lateral.geo, mats.lateral), new THREE.Mesh(lid.geo, mats.base), new THREE.Mesh(bottom.geo, mats.base));
  const lines = [outline(lateralFn, rectPath(N), mats.line), outline(lidFn, loopPath(N), mats.line), outline(diskFn(r, 0.001), loopPath(N), mats.line)];
  lines.forEach((l) => group.add(l.line));
  lines[2].update();

  const update = (t: number) => {
    const f = 1 - t;
    alpha = (Math.PI / 2) * stage(f, 0, 0.3);
    k = stage(f, 0.3, 0.78);
    beta = (Math.PI / 2) * stage(f, 0.72, 1);
    lateral.update(); lid.update();
    lines[0].update(); lines[1].update();
  };
  const flatBox = new THREE.Box3(new THREE.Vector3(-Math.PI * r, 0, -r), new THREE.Vector3(Math.PI * r, 0, r + h + 2 * r));
  return { group, update, flatBox, dispose: () => disposeGroup(group) };
}

function coneNet(m: RoundSolid, mats: NetMaterials): Net {
  const { r, h } = m;
  const g = Math.hypot(r, h);
  const theta = (2 * Math.PI * r) / g; // ângulo do setor
  const N = 96;
  let alpha = 0, k = 0;
  const lateralFn: ParamFn = (s, t, out) => {
    const psi = (s - 0.5) * theta;
    const l = t * g; // distância ao vértice
    const rho = 1 / (k / r + (1 - k) / g); // raio da base do cone intermediário
    const sg = Math.min(1, rho / g), cg = Math.sqrt(1 - sg * sg);
    const phi = (psi * g) / rho;
    // direção da geratriz no referencial (X, subida, D)
    const dX = sg * Math.sin(phi);
    const dUp = -cg * cg - sg * sg * Math.cos(phi);
    const dD = cg * sg - sg * cg * Math.cos(phi);
    wallToWorld(r, alpha, l * dX, g + l * dUp, l * dD, out);
  };
  const lateral = new Surface(N, 1, lateralFn);
  const bottom = new Surface(N, 1, diskFn(r, 0));
  bottom.update();
  const group = new THREE.Group();
  group.add(new THREE.Mesh(lateral.geo, mats.lateral), new THREE.Mesh(bottom.geo, mats.base));
  const sectorPath: [number, number][] = [[0, 0], ...range(N).map((s) => [s, 1] as [number, number]), [1, 0]];
  const lines = [outline(lateralFn, sectorPath, mats.line), outline(diskFn(r, 0.001), loopPath(N), mats.line)];
  lines.forEach((l) => group.add(l.line));
  lines[1].update();
  const finalAlpha = Math.PI - Math.atan2(h, r);
  const update = (t: number) => {
    const f = 1 - t;
    alpha = finalAlpha * stage(f, 0, 0.4);
    k = stage(f, 0.35, 1);
    lateral.update();
    lines[0].update();
  };
  const half = Math.min(theta / 2, Math.PI / 2);
  const flatBox = new THREE.Box3(
    new THREE.Vector3(-(theta / 2 >= Math.PI / 2 ? g : g * Math.sin(half)), 0, -r),
    new THREE.Vector3(theta / 2 >= Math.PI / 2 ? g : g * Math.sin(half), 0, r + g),
  );
  return { group, update, flatBox, dispose: () => disposeGroup(group) };
}

function disposeGroup(g: THREE.Object3D) {
  g.traverse((o) => {
    if ((o as THREE.Mesh).geometry) (o as THREE.Mesh).geometry.dispose();
  });
}
