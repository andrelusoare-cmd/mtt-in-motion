/**
 * De onde vem a imagem do módulo em cada quadro do vídeo.
 * - Módulos 2D (funções, geometria): redesenhados em alta resolução pelo próprio `paint`.
 * - Sólidos 3D: `renderCanvas` renderiza a cena na resolução do vídeo.
 * - Os demais (geometria espacial, laboratórios): copia o canvas que está na tela.
 */
import type { DocumentHandler } from "../documents";
import type { ExportStyle } from "../exportStyles";
import { liveCanvas } from "./liveCanvas";

export interface Box { x: number; y: number; w: number; h: number }
export type Fit = "cover" | "contain";

export interface DrawOptions {
  fit: Fit;
  style: ExportStyle;
  legend: boolean;
  /** Pixels do vídeo por "pixel de layout" (1 em 1080 × 1920). */
  unit: number;
}

interface FrameSource {
  draw(ctx: CanvasRenderingContext2D, box: Box, o: DrawOptions, doc: DocumentHandler): void;
}

/** Escala e deslocamento para encaixar (w × h) na caixa, preenchendo ou mostrando tudo. */
function placement(w: number, h: number, box: Box, fit: Fit) {
  const s = fit === "cover" ? Math.max(box.w / w, box.h / h) : Math.min(box.w / w, box.h / h);
  return { s, ox: (box.w - w * s) / 2, oy: (box.h - h * s) / 2 };
}

function paintSource(): FrameSource {
  const off = document.createElement("canvas");
  return {
    draw(ctx, box, o, doc) {
      const { width, height } = doc.imageSize();
      if (width < 2 || height < 2) return;
      const bw = Math.round(box.w), bh = Math.round(box.h);
      if (off.width !== bw || off.height !== bh) { off.width = bw; off.height = bh; }
      const c = off.getContext("2d")!;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, bw, bh);
      const { s, ox, oy } = placement(width, height, { x: 0, y: 0, w: bw, h: bh }, o.fit);
      c.setTransform(s, 0, 0, s, ox, oy);
      // A legenda vai para o canto visível do recorte, num tamanho legível no celular
      const margin = 26 * o.unit;
      doc.paint!(c, {
        style: o.style, scale: s, legend: o.legend && !!doc.hasLegend, points: false,
        legendPlacement: { x: (Math.max(0, -ox) + margin) / s, y: (Math.max(0, -oy) + margin) / s, scale: (2.1 * o.unit) / s },
      });
      ctx.drawImage(off, box.x, box.y);
    },
  };
}

/** O módulo se enquadra sozinho na caixa do vídeo (ex.: o Resolver, com a figura sendo desenhada). */
function frameSource(): FrameSource {
  const off = document.createElement("canvas");
  return {
    draw(ctx, box, o, doc) {
      const bw = Math.round(box.w), bh = Math.round(box.h);
      if (off.width !== bw || off.height !== bh) { off.width = bw; off.height = bh; }
      const c = off.getContext("2d")!;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, bw, bh);
      doc.paintFrame!(c, bw, bh, { style: o.style, unit: o.unit });
      ctx.drawImage(off, box.x, box.y);
    },
  };
}

function canvasSource(): FrameSource {
  return {
    draw(ctx, box, o, doc) {
      const { width, height } = doc.imageSize();
      if (width < 2 || height < 2) return;
      const { s, ox, oy } = placement(width, height, box, o.fit);
      const img = doc.renderCanvas!({ style: o.style, scale: Math.min(3, s), legend: false, points: false });
      ctx.drawImage(img, box.x + ox, box.y + oy, width * s, height * s);
    },
  };
}

/** Maior canvas visível dentro do módulo ativo. */
function screenCanvas(root: HTMLElement | null): HTMLCanvasElement | null {
  if (!root) return null;
  let best: HTMLCanvasElement | null = null, area = 0;
  root.querySelectorAll("canvas").forEach((c) => {
    const r = c.getBoundingClientRect();
    if (r.width * r.height > area && c.offsetParent !== null) { best = c; area = r.width * r.height; }
  });
  return best;
}

function screenSource(): FrameSource {
  return {
    draw(ctx, box, o) {
      const c = screenCanvas(activeModuleElement());
      if (!c || !c.width || !c.height) return;
      const w = c.clientWidth || c.width, h = c.clientHeight || c.height;
      const { s, ox, oy } = placement(w, h, box, o.fit);
      const info = liveCanvas(c);
      // WebGL: renderiza agora para o canvas ter conteúdo no momento da cópia
      info?.render();
      ctx.drawImage(c, box.x + ox, box.y + oy, w * s, h * s);
      if (info?.labels) drawLabels(ctx, c, info.labels(), box.x + ox, box.y + oy, s);
    },
  };
}

/** Copia os rótulos HTML (pontos, eixos, medidas) para o quadro, na mesma posição da tela. */
function drawLabels(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, labels: Iterable<HTMLElement>, x0: number, y0: number, s: number) {
  const base = canvas.getBoundingClientRect();
  ctx.save();
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  for (const el of labels) {
    const text = el.textContent?.trim();
    if (!text || el.style.display === "none") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.right < base.left || r.left > base.right || r.bottom < base.top || r.top > base.bottom) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || Number(cs.opacity) === 0) continue;
    const cx = x0 + (r.left + r.width / 2 - base.left) * s, cy = y0 + (r.top + r.height / 2 - base.top) * s;
    ctx.globalAlpha = Number(cs.opacity) || 1;
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * s}px ${cs.fontFamily}`;
    const bg = cs.backgroundColor;
    if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(cx - (r.width * s) / 2, cy - (r.height * s) / 2, r.width * s, r.height * s, 6 * s);
      ctx.fill();
    } else {
      // Contorno escuro no lugar do text-shadow, para ler sobre as linhas
      ctx.strokeStyle = "rgba(12, 17, 29, 0.9)";
      ctx.lineWidth = 4 * s;
      ctx.strokeText(text, cx, cy);
    }
    ctx.fillStyle = cs.color;
    ctx.fillText(text, cx, cy);
  }
  ctx.restore();
}

/** Elemento do módulo que está aberto na tela. */
export const activeModuleElement = () => document.querySelector<HTMLElement>(".ws-stage > .module:not([hidden])");

/**
 * Desenha o módulo ativo dentro da caixa. A aba pode mudar durante a gravação
 * (o roteiro troca de módulo), então a forma de captura é decidida a cada quadro.
 */
export function createModuleSource() {
  const paint = paintSource(), render = canvasSource(), screen = screenSource(), frame = frameSource();
  return (ctx: CanvasRenderingContext2D, box: Box, o: DrawOptions, doc: DocumentHandler | null) => {
    if (doc && !doc.unavailable && doc.paintFrame) frame.draw(ctx, box, o, doc);
    else if (doc && !doc.unavailable && doc.paint) paint.draw(ctx, box, o, doc);
    else if (doc && !doc.unavailable && doc.renderCanvas) render.draw(ctx, box, o, doc);
    else screen.draw(ctx, box, o, doc!);
  };
}
