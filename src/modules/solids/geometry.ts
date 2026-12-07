/** Malhas, arestas e seção plana dos sólidos. */
import * as THREE from "three";
import type { Polyhedron, SolidModel } from "./catalog";

export const ROUND_SEGMENTS = 96;

/** Material 0 = superfície lateral, 1 = bases. */
export function solidGeometry(model: SolidModel): THREE.BufferGeometry {
  if (model.type === "poly") return polyGeometry(model);
  const { r, h } = model;
  let g: THREE.BufferGeometry;
  if (model.shape === "cilindro") g = new THREE.CylinderGeometry(r, r, h, ROUND_SEGMENTS, 1);
  else if (model.shape === "cone") g = new THREE.ConeGeometry(r, h, ROUND_SEGMENTS, 1);
  else g = new THREE.SphereGeometry(r, ROUND_SEGMENTS, ROUND_SEGMENTS / 2);
  g.translate(0, h / 2, 0);
  if (model.shape !== "esfera") {
    // Cilindro/cone do three.js: grupo 0 = lateral, 1 e 2 = tampas.
    for (const grp of g.groups) grp.materialIndex = grp.materialIndex === 0 ? 0 : 1;
  }
  return g;
}

function polyGeometry(p: Polyhedron): THREE.BufferGeometry {
  const pos: number[] = [];
  const g = new THREE.BufferGeometry();
  let start = 0;
  // Laterais primeiro (material 0), depois bases (material 1).
  const ordered = [...p.faces.filter((f) => f.role === "lateral"), ...p.faces.filter((f) => f.role !== "lateral")];
  let lastMat = -1, groupStart = 0;
  for (const f of ordered) {
    const mat = f.role === "lateral" ? 0 : 1;
    if (mat !== lastMat) {
      if (lastMat >= 0) g.addGroup(groupStart, start - groupStart, lastMat);
      groupStart = start;
      lastMat = mat;
    }
    const v = f.idx.map((i) => p.vertices[i]);
    for (let i = 1; i < v.length - 1; i++) {
      for (const q of [v[0], v[i], v[i + 1]]) pos.push(q.x, q.y, q.z);
      start += 3;
    }
  }
  g.addGroup(groupStart, start - groupStart, lastMat);
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

const circle = (r: number, y: number, n = ROUND_SEGMENTS) => {
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n, b = (2 * Math.PI * (i + 1)) / n;
    out.push(r * Math.cos(a), y, r * Math.sin(a), r * Math.cos(b), y, r * Math.sin(b));
  }
  return out;
};

/** Arestas verdadeiras do sólido, como pares de pontos (x,y,z,x,y,z,...). */
export function edgeSegments(model: SolidModel): number[] {
  if (model.type === "poly") {
    const seen = new Set<string>();
    const out: number[] = [];
    for (const f of model.faces) {
      f.idx.forEach((a, i) => {
        const b = f.idx[(i + 1) % f.idx.length];
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (seen.has(key)) return;
        seen.add(key);
        const p = model.vertices[a], q = model.vertices[b];
        out.push(p.x, p.y, p.z, q.x, q.y, q.z);
      });
    }
    return out;
  }
  const { r, h } = model;
  if (model.shape === "cilindro") return [...circle(r, 0), ...circle(r, h)];
  if (model.shape === "cone") return circle(r, 0);
  return [];
}

/** Linhas de apoio dos corpos redondos (geratrizes, meridianos e paralelos). */
export function guideSegments(model: SolidModel): number[] {
  if (model.type === "poly") return [];
  const { r, h } = model;
  const out: number[] = [];
  const k = 16;
  if (model.shape === "cilindro" || model.shape === "cone") {
    for (let i = 0; i < k; i++) {
      const a = (2 * Math.PI * i) / k;
      const top = model.shape === "cilindro" ? [r * Math.cos(a), h, r * Math.sin(a)] : [0, h, 0];
      out.push(r * Math.cos(a), 0, r * Math.sin(a), ...top);
    }
    return out;
  }
  // Esfera: meridianos e paralelos
  const n = 64;
  for (let m = 0; m < 12; m++) {
    const phi = (Math.PI * m) / 12;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n, b = (2 * Math.PI * (i + 1)) / n;
      const pt = (t: number) => [r * Math.cos(t) * Math.cos(phi), r + r * Math.sin(t), r * Math.cos(t) * Math.sin(phi)];
      out.push(...pt(a), ...pt(b));
    }
  }
  for (let p = 1; p < 8; p++) {
    const lat = -Math.PI / 2 + (Math.PI * p) / 8;
    out.push(...circle(r * Math.cos(lat), r + r * Math.sin(lat), n));
  }
  return out;
}

/** Vértices (pontos) do poliedro. */
export function vertexPoints(model: SolidModel): THREE.Vector3[] {
  if (model.type === "poly") return model.vertices;
  if (model.shape === "cone") return [new THREE.Vector3(0, model.h, 0)];
  return [];
}

export function boundingSphere(model: SolidModel): THREE.Sphere {
  if (model.type === "poly") return new THREE.Sphere().setFromPoints(model.vertices);
  const { r, h } = model;
  return new THREE.Sphere(new THREE.Vector3(0, h / 2, 0), Math.sqrt(r * r + (h / 2) ** 2));
}

/* ------------------------------------------------------------------ */
/* Seção plana                                                        */
/* ------------------------------------------------------------------ */

export interface Section {
  /** Contorno da seção (convexo, em ordem). */
  points: THREE.Vector3[];
  area: number;
  /** Base ortonormal do plano, para desenhar a seção. */
  u: THREE.Vector3;
  v: THREE.Vector3;
  origin: THREE.Vector3;
}

/** Interseção de um plano com um sólido convexo, a partir dos triângulos da malha. */
export function computeSection(geometry: THREE.BufferGeometry, plane: THREE.Plane): Section | null {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const pts: THREE.Vector3[] = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const eps = 1e-7;
  for (let t = 0; t < pos.count; t += 3) {
    for (let e = 0; e < 3; e++) {
      a.fromBufferAttribute(pos, t + e);
      b.fromBufferAttribute(pos, t + ((e + 1) % 3));
      const da = plane.distanceToPoint(a), db = plane.distanceToPoint(b);
      if (Math.abs(da) < eps) pts.push(a.clone());
      else if (da * db < 0) pts.push(a.clone().lerp(b, da / (da - db)));
    }
  }
  if (g !== geometry) g.dispose();
  if (pts.length < 3) return null;

  const n = plane.normal;
  const u = new THREE.Vector3().crossVectors(Math.abs(n.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), n).normalize();
  const v = new THREE.Vector3().crossVectors(n, u).normalize();
  const origin = plane.coplanarPoint(new THREE.Vector3());
  const flat = pts.map((p) => {
    const d = p.clone().sub(origin);
    return { x: d.dot(u), y: d.dot(v), p };
  });
  const hull = convexHull(flat);
  if (hull.length < 3) return null;
  let area = 0;
  hull.forEach((p, i) => {
    const q = hull[(i + 1) % hull.length];
    area += p.x * q.y - q.x * p.y;
  });
  return { points: hull.map((h) => h.p), area: Math.abs(area) / 2, u, v, origin };
}

type P2 = { x: number; y: number; p: THREE.Vector3 };
function convexHull(points: P2[]): P2[] {
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o: P2, a: P2, b: P2) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: P2[] = [], upper: P2[] = [];
  const tol = 1e-9;
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= tol) lower.pop();
    lower.push(p);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= tol) upper.pop();
    upper.push(p);
  }
  upper.pop(); lower.pop();
  // Remove pontos quase coincidentes
  const hull = [...lower, ...upper];
  return hull.filter((p, i) => {
    const q = hull[(i + 1) % hull.length];
    return Math.hypot(p.x - q.x, p.y - q.y) > 1e-5;
  });
}
