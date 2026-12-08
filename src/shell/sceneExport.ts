/**
 * Utilitários para exportar cenas 3D (three.js) como imagem:
 * fotografar o WebGL em alta resolução, trocar as cores para papel e desenhar rótulos HTML (CSS2D).
 */
import * as THREE from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import type { ExportStyle } from "./exportStyles";

const luminance = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

/**
 * Troca as cores claras (feitas para o fundo escuro) por escuras, para o papel.
 * Em preto e branco, tudo vira tons de cinza. Devolve a função que desfaz a troca.
 */
export function inkScene(root: THREE.Object3D, style: ExportStyle): () => void {
  const undo: (() => void)[] = [];
  if (style === "tela") return () => {};
  const pb = style === "pb";
  const seen = new Set<THREE.Material>();
  const set = (m: { color: THREE.Color }, hex: string | THREE.Color) => {
    const old = m.color.clone();
    m.color.set(hex);
    undo.push(() => m.color.copy(old));
  };
  const gray = (c: THREE.Color, lighten: number) => {
    const l = luminance(c);
    return new THREE.Color(l, l, l).lerp(new THREE.Color("#ffffff"), lighten);
  };
  root.traverse((o) => {
    const mats = (o as THREE.Mesh).material;
    if (!mats) return;
    for (const m of Array.isArray(mats) ? mats : [mats]) {
      if (seen.has(m)) continue;
      seen.add(m);
      const mc = m as unknown as { color?: THREE.Color };
      if (!mc.color) continue;
      if (o instanceof THREE.GridHelper) { set(mc as { color: THREE.Color }, pb ? "#cfcfcf" : "#c3cad6"); continue; }
      const c = mc.color;
      const isLine = m instanceof LineMaterial || m instanceof THREE.LineBasicMaterial || m instanceof THREE.LineDashedMaterial;
      if (m instanceof THREE.SpriteMaterial) {
        // Rótulos desenhados numa textura: a cor do material multiplica a do texto
        const text = new THREE.Color((o.userData.inkColor as string | undefined) ?? "#ffffff");
        if (pb || luminance(text) > 0.6) set(mc as { color: THREE.Color }, pb ? "#000000" : "#1b2230");
      } else if (isLine) {
        if (pb) set(mc as { color: THREE.Color }, "#000000");
        else if (luminance(c) > 0.6) set(mc as { color: THREE.Color }, luminance(c) > 0.8 ? "#1b2230" : "#4b5468");
      } else if (pb) {
        // Superfícies: cinza claro; marcadores sólidos (pontos, setas): preto
        const basicOpaque = m instanceof THREE.MeshBasicMaterial && !m.transparent;
        set(mc as { color: THREE.Color }, basicOpaque ? new THREE.Color("#000000") : gray(c, 0.35));
        const em = (m as THREE.MeshStandardMaterial).emissive;
        if (em) { const old = em.clone(); em.copy(gray(em, 0)); undo.push(() => em.copy(old)); }
      } else if (m instanceof THREE.MeshBasicMaterial && luminance(c) > 0.8) {
        set(mc as { color: THREE.Color }, "#1b2230");
      }
    }
  });
  return () => { for (const u of undo.reverse()) u(); };
}

/** Renderiza com `scale` vezes os pixels da tela e copia para um canvas 2D com fundo. */
export function captureWebGL(renderer: THREE.WebGLRenderer, render: () => void, scale: number, background: string): HTMLCanvasElement {
  const ratio = renderer.getPixelRatio();
  renderer.setPixelRatio(scale);
  try {
    render();
    const src = renderer.domElement;
    const out = document.createElement("canvas");
    out.width = src.width;
    out.height = src.height;
    const ctx = out.getContext("2d")!;
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(src, 0, 0);
    return out;
  } finally {
    renderer.setPixelRatio(ratio);
  }
}

/**
 * Desenha no canvas os rótulos HTML de uma camada CSS2D (que não aparecem no WebGL),
 * usando a posição e o estilo que eles têm na tela.
 */
export function drawDomLabels(out: HTMLCanvasElement, layer: HTMLElement, style: ExportStyle, background: string) {
  const ctx = out.getContext("2d")!;
  const origin = layer.getBoundingClientRect();
  const k = out.width / Math.max(1, origin.width);
  ctx.save();
  ctx.scale(k, k);
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  for (const el of Array.from(layer.querySelectorAll<HTMLElement>("*"))) {
    if (el.children.length || !el.textContent?.trim() || el.style.display === "none") continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const x = r.left - origin.left, y = r.top - origin.top;
    ctx.globalAlpha = Number(cs.opacity) || 1;
    const hasBox = cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent";
    if (hasBox) {
      ctx.beginPath();
      ctx.roundRect(x, y, r.width, r.height, parseFloat(cs.borderTopLeftRadius) || 0);
      ctx.fillStyle = style === "tela" ? cs.backgroundColor : "#ffffff";
      ctx.fill();
      if (parseFloat(cs.borderTopWidth) > 0) {
        ctx.strokeStyle = cs.borderTopColor;
        ctx.lineWidth = parseFloat(cs.borderTopWidth);
        ctx.stroke();
      }
    }
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const tx = x + (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.borderLeftWidth) || 0);
    const ty = y + r.height / 2;
    const text = el.textContent;
    if (!hasBox) {
      ctx.strokeStyle = background;
      ctx.lineWidth = 4;
      ctx.strokeText(text, tx, ty);
    }
    ctx.fillStyle = style === "pb" ? "#000000" : cs.color;
    ctx.fillText(text, tx, ty);
  }
  ctx.restore();
}

/** Câmera salva no arquivo. */
export interface SavedView {
  position: number[];
  target: number[];
}

export const isVec3 = (v: unknown): v is number[] => Array.isArray(v) && v.length === 3 && v.every((x) => Number.isFinite(x));

export function readView(v: unknown): SavedView | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  return isVec3(o.position) && isVec3(o.target) ? { position: o.position, target: o.target } : null;
}
