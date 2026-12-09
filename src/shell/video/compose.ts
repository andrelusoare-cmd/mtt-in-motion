/**
 * Monta cada quadro do vídeo vertical (9:16): marca, título, a cena do módulo num cartão,
 * o progresso do roteiro e a legenda. Tudo é desenhado num layout de 1080 × 1920 e escalado.
 *
 * Zonas seguras: Reels, Shorts e TikTok cobrem o topo (~120 px), a faixa de baixo (~340 px)
 * e a coluna da direita (~140 px) com botões e o nome do perfil. O conteúdo importante fica fora delas.
 */
import { MARK_DOT, MARK_PATH } from "../../brand/BrandMark";
import { theme } from "../../theme/tokens";
import { parseRich, type Run } from "./richText";
import type { Box } from "./sources";

export const LAYOUT_W = 1080;
export const LAYOUT_H = 1920;

export type Look = "escuro" | "claro";

interface Palette {
  /** Fundo do quadradinho do logo. */
  tile: string; tileBorder: string;
  bg: string; bgGlow: string; card: string; cardBorder: string; text: string; text2: string; text3: string;
  accent: string; math: string; bold: string; amber: string; track: string;
}

const PALETTES: Record<Look, Palette> = {
  escuro: {
    tile: theme.surface2, tileBorder: theme.borderStrong,
    bg: theme.bg, bgGlow: "rgba(110, 231, 200, 0.10)", card: theme.plot.bg, cardBorder: theme.borderStrong,
    text: theme.text, text2: theme.text2, text3: theme.text3, accent: theme.accent, math: "#9fd8ff", bold: "#ffffff",
    amber: "#ffc145", track: theme.surface3,
  },
  claro: {
    tile: "#ffffff", tileBorder: "#d4dae5",
    bg: "#f5f6f8", bgGlow: "rgba(15, 159, 128, 0.10)", card: "#ffffff", cardBorder: "#d4dae5",
    text: "#151b29", text2: "#3d465c", text3: "#6b7385", accent: "#0d8f73", math: "#1f5fc9", bold: "#000000",
    amber: "#b57a00", track: "#dfe4ee",
  },
};

export const lookBackground = (look: Look) => PALETTES[look].bg;

const FONT = "'Inter Variable', Inter, system-ui, sans-serif";

/** Caixa da cena do módulo no layout de 1080 × 1920. */
export const CARD: Box = { x: 48, y: 424, w: 984, h: 816 };
/** Abaixo desta linha as redes põem o nome do perfil, a descrição e os botões. */
export const SAFE_BOTTOM = LAYOUT_H - 300;

export interface FrameText {
  /** Linha pequena acima do título (ex.: "Funções · Passo 2 de 6"). */
  kicker: string;
  title: string;
  /** Parágrafos da legenda, com $fórmulas$ e **negrito**. */
  caption: string[];
  /** Selo sobre a cena (ex.: "Pause e tente resolver"). */
  badge?: { text: string; tone: "accent" | "amber" };
  /** Barra de passos do roteiro. */
  progress?: { index: number; steps: { exercise: boolean }[] };
  brand: boolean;
}

export interface FrameTiming {
  /** Segundos desde o início do vídeo. */
  t: number;
  /** Segundos desde a última troca de título/legenda (para a transição). */
  since: number;
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/* ---------- Texto com quebra de linha ---------- */

/** Uma "palavra" pode juntar trechos de estilos diferentes sem espaço entre eles (ex.: fórmula + vírgula). */
interface Piece { text: string; run: Run; w: number }
interface Word { pieces: Piece[]; w: number; space: boolean }
interface Line { words: Word[]; width: number }

function fontFor(run: Run, size: number, weight: number) {
  return `${run.bold ? 700 : run.math ? 550 : weight} ${size}px ${FONT}`;
}

function wrapRuns(ctx: CanvasRenderingContext2D, runs: Run[], size: number, weight: number, maxW: number): Line[] {
  const words: Word[] = [];
  let glue = false; // o próximo trecho continua a palavra anterior (não houve espaço)
  for (const run of runs) {
    ctx.font = fontFor(run, size, weight);
    // Fórmulas curtas não se quebram no meio ("a = 0" fica numa linha só)
    const tokens = run.math && ctx.measureText(run.text).width <= maxW * 0.7 ? [run.text] : run.text.split(/(\s+)/);
    for (const p of tokens) {
      if (!p) continue;
      if (/^\s+$/.test(p)) { if (words.length) words[words.length - 1].space = true; glue = false; continue; }
      const piece = { text: p, run, w: ctx.measureText(p).width };
      const last = words[words.length - 1];
      if (glue && last && !last.space) { last.pieces.push(piece); last.w += piece.w; }
      else words.push({ pieces: [piece], w: piece.w, space: false });
      glue = true;
    }
  }
  ctx.font = `${weight} ${size}px ${FONT}`;
  const spaceW = ctx.measureText(" ").width;
  const lines: Line[] = [];
  let cur: Line = { words: [], width: 0 };
  for (const w of words) {
    const prev = cur.words[cur.words.length - 1];
    const gap = prev?.space ? spaceW : 0;
    if (cur.words.length && cur.width + gap + w.w > maxW) {
      lines.push(cur);
      cur = { words: [w], width: w.w };
    } else {
      cur.words.push(w);
      cur.width += gap + w.w;
    }
  }
  if (cur.words.length) lines.push(cur);
  return lines;
}

function drawLines(
  ctx: CanvasRenderingContext2D, lines: Line[], size: number, weight: number, x: number, y: number,
  lineH: number, align: "left" | "center", colors: { text: string; math: string; bold: string },
) {
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.font = `${weight} ${size}px ${FONT}`;
  const spaceW = ctx.measureText(" ").width;
  lines.forEach((line, li) => {
    let cx = align === "center" ? x - line.width / 2 : x;
    const cy = y + li * lineH;
    line.words.forEach((w, wi) => {
      for (const p of w.pieces) {
        ctx.font = fontFor(p.run, size, weight);
        ctx.fillStyle = p.run.math ? colors.math : p.run.bold ? colors.bold : colors.text;
        ctx.fillText(p.text, cx, cy);
        cx += p.w;
      }
      if (w.space && wi < line.words.length - 1) cx += spaceW;
    });
  });
}

/** Encontra o maior tamanho de fonte em que o texto cabe na caixa. */
function fitText(
  ctx: CanvasRenderingContext2D, paragraphs: Run[][], maxW: number, maxH: number, sizes: number[], weight: number,
): { size: number; lineH: number; paras: Line[][]; height: number } {
  let last = null as ReturnType<typeof fitText> | null;
  for (const size of sizes) {
    const lineH = Math.round(size * 1.3);
    const paras = paragraphs.map((p) => wrapRuns(ctx, p, size, weight, maxW));
    const gap = Math.round(size * 0.45);
    const height = paras.reduce((h, p) => h + p.length * lineH, 0) + Math.max(0, paras.length - 1) * gap;
    last = { size, lineH, paras, height };
    if (height <= maxH) return last;
  }
  // Nem no menor tamanho coube: corta as linhas que sobram
  const r = last!;
  let budget = Math.floor(maxH / r.lineH);
  const paras = r.paras.map((p) => { const take = p.slice(0, Math.max(0, budget)); budget -= take.length; return take; }).filter((p) => p.length);
  const lastPara = paras[paras.length - 1];
  if (lastPara) {
    const lastLine = lastPara[lastPara.length - 1];
    const lw = lastLine.words[lastLine.words.length - 1];
    const lp = lw?.pieces[lw.pieces.length - 1];
    if (lp) lp.text = lp.text.replace(/[.,;:]?$/, "…");
  }
  return { ...r, paras, height: maxH };
}

/* ---------- Partes do quadro ---------- */

function roundRect(ctx: CanvasRenderingContext2D, b: Box, r: number) {
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, r);
}

function drawBackground(ctx: CanvasRenderingContext2D, p: Palette, t: number) {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, LAYOUT_W, LAYOUT_H);
  // Brilho suave que se move devagar, para o fundo não parecer parado
  const gx = LAYOUT_W * (0.25 + 0.1 * Math.sin(t * 0.35)), gy = 260 + 40 * Math.cos(t * 0.27);
  const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 900);
  g.addColorStop(0, p.bgGlow);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, LAYOUT_W, LAYOUT_H);
}

function drawBrand(ctx: CanvasRenderingContext2D, p: Palette) {
  // Mesma marca da barra superior (src/brand/BrandMark.tsx), desenhada a partir do traçado em 32 × 32
  const x = 64, y = 128, s = 50, k = s / 32;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  roundRect(ctx, { x: 0.5, y: 0.5, w: 31, h: 31 }, 9);
  ctx.fillStyle = p.tile;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = p.tileBorder;
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = p.accent;
  ctx.stroke(new Path2D(MARK_PATH));
  ctx.fillStyle = p.amber;
  ctx.beginPath();
  ctx.arc(MARK_DOT.x, MARK_DOT.y, MARK_DOT.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.textBaseline = "middle"; ctx.textAlign = "left";
  ctx.font = `700 34px ${FONT}`;
  ctx.letterSpacing = "-0.6px";
  ctx.fillStyle = p.text;
  ctx.fillText("MTT", x + s + 16, y + s / 2 + 1);
  const w = ctx.measureText("MTT ").width;
  ctx.font = `450 34px ${FONT}`;
  ctx.fillStyle = p.text2;
  ctx.fillText("in Motion", x + s + 16 + w, y + s / 2 + 1);
  ctx.letterSpacing = "0px";
}

function drawHeader(ctx: CanvasRenderingContext2D, p: Palette, f: FrameText, k: number) {
  ctx.save();
  ctx.globalAlpha = k;
  ctx.translate(0, (1 - k) * 24);
  const x = 64, maxW = LAYOUT_W - 64 - 140;
  if (f.kicker) {
    ctx.font = `650 28px ${FONT}`;
    ctx.fillStyle = p.accent;
    ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    ctx.letterSpacing = "2px";
    ctx.fillText(f.kicker.toUpperCase(), x, 236, maxW);
    ctx.letterSpacing = "0px";
  }
  const fit = fitText(ctx, [parseRich(f.title)], maxW, 140, [64, 58, 52, 46], 750);
  drawLines(ctx, fit.paras[0] ?? [], fit.size, 750, x, 236 + 18 + fit.size, fit.lineH, "left", { text: p.text, math: p.math, bold: p.bold });
  ctx.restore();
}

function drawBadge(ctx: CanvasRenderingContext2D, p: Palette, badge: NonNullable<FrameText["badge"]>, k: number) {
  ctx.save();
  ctx.globalAlpha = k;
  ctx.font = `700 30px ${FONT}`;
  const w = ctx.measureText(badge.text).width + 56;
  const b = { x: CARD.x + 24, y: CARD.y + CARD.h - 24 - 62, w, h: 62 };
  ctx.fillStyle = badge.tone === "amber" ? p.amber : p.accent;
  roundRect(ctx, b, 31);
  ctx.fill();
  ctx.fillStyle = theme.onAccent;
  ctx.textBaseline = "middle"; ctx.textAlign = "center";
  ctx.fillText(badge.text, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.restore();
}

function drawProgress(ctx: CanvasRenderingContext2D, p: Palette, prog: NonNullable<FrameText["progress"]>) {
  const n = prog.steps.length;
  if (n < 2) return;
  const x0 = CARD.x + 8, x1 = CARD.x + CARD.w - 8, y = CARD.y + CARD.h + 34, gap = 10;
  const w = (x1 - x0 - gap * (n - 1)) / n;
  prog.steps.forEach((s, i) => {
    ctx.fillStyle = i < prog.index ? (s.exercise ? p.amber : p.accent) : i === prog.index ? (s.exercise ? p.amber : p.text) : p.track;
    ctx.globalAlpha = i < prog.index ? 0.55 : 1;
    roundRect(ctx, { x: x0 + i * (w + gap), y, w, h: 8 }, 4);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

/** Desenha um quadro inteiro. `drawScene` pinta a cena do módulo dentro da caixa (coordenadas do layout). */
export function composeFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  look: Look,
  f: FrameText,
  time: FrameTiming,
  drawScene: (ctx: CanvasRenderingContext2D, box: Box) => void,
) {
  const p = PALETTES[look];
  const u = width / LAYOUT_W;
  ctx.save();
  ctx.setTransform(u, 0, 0, u, 0, 0);
  drawBackground(ctx, p, time.t);
  if (f.brand) drawBrand(ctx, p);

  const k = ease(time.since / 0.45);
  drawHeader(ctx, p, f, k);

  // Cartão com a cena
  ctx.save();
  ctx.shadowColor = look === "escuro" ? "rgba(0,0,0,0.55)" : "rgba(20,30,60,0.16)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = p.card;
  roundRect(ctx, CARD, 40);
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, CARD, 40);
  ctx.clip();
  // A cena é desenhada em pixels reais do vídeo, para sair nítida
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawScene(ctx, { x: Math.round(CARD.x * u), y: Math.round(CARD.y * u), w: Math.round(CARD.w * u), h: Math.round(CARD.h * u) });
  ctx.restore();
  ctx.strokeStyle = p.cardBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, CARD, 40);
  ctx.stroke();

  if (f.badge) drawBadge(ctx, p, f.badge, k);
  if (f.progress) drawProgress(ctx, p, f.progress);

  // Legenda, entre o cartão e a faixa de baixo coberta pelos botões das redes
  if (f.caption.length) {
    const top = CARD.y + CARD.h + (f.progress ? 72 : 46), bottom = SAFE_BOTTOM;
    const x = 64, maxW = LAYOUT_W - 64 - 150;
    const fit = fitText(ctx, f.caption.map(parseRich), maxW, bottom - top, [46, 42, 39, 36, 33, 30], 450);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(0, (1 - k) * 16);
    let y = top + fit.size;
    for (const para of fit.paras) {
      drawLines(ctx, para, fit.size, 450, x, y, fit.lineH, "left", { text: p.text2, math: p.math, bold: p.bold });
      y += para.length * fit.lineH + Math.round(fit.size * 0.45);
    }
    ctx.restore();
  }
  ctx.restore();
}
