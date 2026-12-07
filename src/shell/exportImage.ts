import type { DocumentHandler, ImageOptions } from "./documents";
import { SvgContext } from "./svgContext";

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Não foi possível gerar a imagem."))), "image/png"));

/** Desenha o módulo numa imagem PNG. */
export async function renderPng(doc: DocumentHandler, opts: ImageOptions): Promise<Blob> {
  if (doc.paint) {
    const { width, height } = doc.imageSize();
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * opts.scale);
    canvas.height = Math.round(height * opts.scale);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(opts.scale, opts.scale);
    doc.paint(ctx, opts);
    return toBlob(canvas);
  }
  if (doc.renderCanvas) return toBlob(doc.renderCanvas(opts));
  throw new Error("Este módulo não exporta imagens.");
}

/** Desenha o módulo como SVG (vetorial). Só para módulos 2D. */
export function renderSvg(doc: DocumentHandler, opts: ImageOptions): string {
  if (!doc.paint) throw new Error("Este módulo não exporta SVG.");
  const { width, height } = doc.imageSize();
  const svg = new SvgContext(Math.round(width), Math.round(height));
  doc.paint(svg.asContext(), { ...opts, scale: 1 });
  return svg.toString();
}
