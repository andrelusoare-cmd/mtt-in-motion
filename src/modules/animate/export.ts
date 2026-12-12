/**
 * Exporta a animação em vídeo, quadro a quadro (cada quadro é desenhado no instante exato,
 * então o vídeo sai liso mesmo que o computador seja lento).
 */
import { createEncoder } from "../../shell/video/encoder";
import { timeline, type Scene } from "./engine";
import { frameFor, renderScene, type Format } from "./render";
import { loadTexFonts } from "./tex";

export const FPS = 30;
/** Segundos parados no último quadro, para o fim não ser cortado seco. */
const HOLD = 0.6;

export type Quality = 1080 | 720;

export function videoSize(format: Format, q: Quality): { W: number; H: number } {
  const long = q === 1080 ? 1920 : 1280;
  return format === "horizontal" ? { W: long, H: q } : { W: q, H: long };
}

export async function exportVideo(
  scene: Scene, format: Format, quality: Quality,
  onProgress: (p: number) => void, signal: AbortSignal,
): Promise<{ blob: Blob; ext: "mp4" | "webm" }> {
  await loadTexFonts();
  const { W, H } = videoSize(format, quality);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const f = frameFor(W, H, format);
  // O primeiro quadro precisa estar desenhado antes de o codificador começar a ler o canvas
  renderScene(ctx, scene, 0, f);
  const enc = await createEncoder(canvas, FPS);
  const total = timeline(scene).total + HOLD;
  const frames = Math.max(1, Math.ceil(total * FPS));
  const t0 = performance.now();
  try {
    for (let i = 0; i <= frames; i++) {
      if (signal.aborted) throw new DOMException("cancelado", "AbortError");
      const t = Math.min(i / FPS, total);
      renderScene(ctx, scene, t, f);
      await enc.frame(t);
      if (enc.realtime) {
        const wait = t0 + t * 1000 - performance.now();
        if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      } else if (i % 10 === 0) {
        // Deixa a interface respirar (barra de progresso, botão Cancelar)
        await new Promise((r) => setTimeout(r, 0));
      }
      onProgress(i / frames);
    }
    return await enc.finish();
  } catch (e) {
    await enc.cancel().catch(() => undefined);
    throw e;
  }
}
