/**
 * Cenas WebGL que não têm `renderCanvas` (geometria espacial, laboratórios) se registram aqui
 * para o vídeo conseguir copiá-las: o WebGL só garante o conteúdo do canvas logo depois de
 * renderizar, então o gravador pede um render e copia na mesma hora.
 */

interface LiveCanvas {
  render: () => void;
  /** Rótulos em HTML por cima do canvas (CSS2DRenderer), que também entram no vídeo. */
  labels?: () => Iterable<HTMLElement>;
}

const live = new WeakMap<HTMLCanvasElement, LiveCanvas>();

export function registerLiveCanvas(canvas: HTMLCanvasElement, info: LiveCanvas) {
  live.set(canvas, info);
}

export const liveCanvas = (canvas: HTMLCanvasElement) => live.get(canvas);
