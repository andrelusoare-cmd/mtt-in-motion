/**
 * Codificação do vídeo em MP4 (H.264), que Instagram, YouTube e TikTok aceitam direto.
 * Usa WebCodecs + Mediabunny quando existem (WebView2 no Windows, Chrome, Edge).
 * Sem WebCodecs, cai para o MediaRecorder (MP4 se o navegador souber, senão WebM).
 */

export interface VideoEncoderHandle {
  /** Registra o estado atual do canvas como um quadro no instante `t` (segundos). */
  frame(t: number): Promise<void>;
  finish(): Promise<{ blob: Blob; ext: "mp4" | "webm" }>;
  cancel(): Promise<void>;
  /** O codificador lê o canvas em tempo real (MediaRecorder): os quadros precisam sair no ritmo do vídeo. */
  realtime?: boolean;
}

export async function createEncoder(canvas: HTMLCanvasElement, fps: number): Promise<VideoEncoderHandle> {
  if (typeof VideoEncoder !== "undefined") {
    // Carregado só na hora de gravar, para não pesar na abertura do app
    const { getFirstEncodableVideoCodec } = await import("mediabunny");
    const codec = await getFirstEncodableVideoCodec(["avc"], { width: canvas.width, height: canvas.height }).catch(() => null);
    if (codec) return mediabunnyEncoder(canvas, fps);
  }
  return mediaRecorderEncoder(canvas, fps);
}

async function mediabunnyEncoder(canvas: HTMLCanvasElement, fps: number): Promise<VideoEncoderHandle> {
  const { BufferTarget, CanvasSource, Mp4OutputFormat, Output, Quality } = await import("mediabunny");
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
  const source = new CanvasSource(canvas, {
    codec: "avc",
    // Texto e linhas finas pedem bitrate alto; as redes recomprimem de qualquer jeito
    bitrate: new Quality(canvas.width >= 1080 ? "very-high" : "high"),
    keyFrameInterval: 2,
    latencyMode: "quality",
  });
  output.addVideoTrack(source, { frameRate: fps });
  await output.start();
  let last = -1;
  return {
    async frame(t) {
      if (t <= last) return;
      // Duração até o próximo quadro previsto; o próximo add corrige se atrasar
      await source.add(t, 1 / fps);
      last = t;
    },
    async finish() {
      await output.finalize();
      return { blob: new Blob([target.buffer!], { type: "video/mp4" }), ext: "mp4" };
    },
    async cancel() {
      await output.cancel();
    },
  };
}

function mediaRecorderEncoder(canvas: HTMLCanvasElement, fps: number): VideoEncoderHandle {
  const stream = canvas.captureStream(fps);
  const types = ["video/mp4;codecs=avc1.640028", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
  const mimeType = types.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
  const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: canvas.width >= 1080 ? 12_000_000 : 6_000_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.start(1000);
  const stopped = () => new Promise<void>((r) => { rec.onstop = () => r(); rec.stop(); });
  return {
    realtime: true,
    async frame() { /* captureStream lê o canvas sozinho */ },
    async finish() {
      await stopped();
      stream.getTracks().forEach((t) => t.stop());
      const mp4 = mimeType.startsWith("video/mp4");
      return { blob: new Blob(chunks, { type: mp4 ? "video/mp4" : "video/webm" }), ext: mp4 ? "mp4" : "webm" };
    },
    async cancel() {
      await stopped();
      stream.getTracks().forEach((t) => t.stop());
    },
  };
}
