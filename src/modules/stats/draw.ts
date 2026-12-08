/**
 * Gráficos dos dados: histograma, barras, pontos (com arrastar), setores e boxplot,
 * com as linhas da média, da mediana e da moda.
 */
import { theme } from "../../theme/tokens";
import type { Category, ChartKind } from "./data";
import { alpha, axisLine, fillBg, gridY, header, niceTicks, P, pill, text, textWidth, type Pen } from "./kit";
import { br, classes, valueTable, type Summary } from "./stats";

export interface DataOptions {
  chart: ChartKind;
  /** Número de classes desejado no histograma. */
  classes: number;
  relative: boolean;
  polygon: boolean;
  box: boolean;
  mean: boolean;
  median: boolean;
  mode: boolean;
  sd: boolean;
  /** Desvio padrão populacional (÷ n) ou amostral (÷ n − 1). */
  sdKind: "pop" | "amostra";
}

export interface DataInput {
  title: string;
  unit: string;
  values: number[];
  summary: Summary | null;
  cats: Category[] | null;
  /** Ponto sendo arrastado (fica destacado). */
  active: number | null;
  /** O ponto arrastado está fora do gráfico e será apagado ao soltar. */
  removing: boolean;
  /** Escala travada enquanto um ponto é arrastado (para o eixo não fugir do mouse). */
  lock?: { xMin: number; xMax: number } | null;
}

export interface Layout {
  x0: number; x1: number;
  /** Topo da área do gráfico e linha do eixo. */
  top: number; axisY: number;
  xMin: number; xMax: number;
  sx: (v: number) => number;
  vx: (px: number) => number;
  dots: { i: number; x: number; y: number; r: number }[];
  /** Linha do boxplot (centro). */
  boxY: number;
  bottom: number;
}

const PAD_L = 60, PAD_R = 32;
const MARK_ROW = 22;

/** Posições de tudo que é interativo (pontos) e as escalas: usado pelo desenho e pelo mouse. */
export function layoutData(w: number, h: number, d: DataInput, o: DataOptions, markRows: number): Layout {
  const x0 = PAD_L, x1 = Math.max(PAD_L + 40, w - PAD_R);
  const top = 54 + markRows * MARK_ROW + 10;
  const bottom = h - 18;
  const boxH = o.box && d.summary && o.chart !== "setores" ? 92 : 0;
  const axisY = Math.max(top + 60, bottom - boxH - 34);
  const boxY = axisY + 34 + 34;
  const vals = d.values;
  let xMin = 0, xMax = 1;
  if (vals.length) {
    const s = d.summary!;
    if (o.chart === "histograma") {
      const c = classes(vals, o.classes);
      const end = c.start + c.rows.length * c.width;
      xMin = c.start - (o.polygon ? c.width : c.width * 0.25);
      xMax = end + (o.polygon ? c.width : c.width * 0.25);
    } else if (o.chart === "barras") {
      const distinct = valueTable(vals).map((r) => r.lo);
      const gap = distinct.length > 1 ? Math.min(...distinct.slice(1).map((v, i) => v - distinct[i])) : 1;
      xMin = s.min - gap * 0.8; xMax = s.max + gap * 0.8;
    } else {
      const span = s.range || Math.max(1, Math.abs(s.min) * 0.2);
      xMin = s.min - span * 0.07; xMax = s.max + span * 0.07;
    }
  }
  if (d.lock) ({ xMin, xMax } = d.lock);
  const sx = (v: number) => x0 + ((v - xMin) / (xMax - xMin)) * (x1 - x0);
  const vx = (px: number) => xMin + ((px - x0) / (x1 - x0)) * (xMax - xMin);

  // Pontos empilhados: cada coluna tem a largura de um ponto
  const dots: Layout["dots"] = [];
  if (o.chart === "pontos" && vals.length) {
    const order = vals.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v || a.i - b.i);
    // Raio: o maior que não junta valores diferentes na mesma coluna e cabe na altura
    const distinct = [...new Set(order.map((o) => o.v))];
    const minGap = distinct.length > 1 ? Math.min(...distinct.slice(1).map((v, i) => sx(v) - sx(distinct[i]))) : 40;
    let r = Math.max(3, Math.min(13, minGap / 2));
    for (let pass = 0; pass < 4; pass++) {
      const stacks = new Map<number, number>();
      let maxStack = 0;
      for (const { v } of order) {
        const col = Math.round(sx(v) / (2 * r));
        const k = (stacks.get(col) ?? 0) + 1;
        stacks.set(col, k);
        maxStack = Math.max(maxStack, k);
      }
      const room = axisY - top - 8;
      if (maxStack * 2 * r <= room || r <= 2.5) break;
      r = Math.max(2.5, room / (2 * maxStack));
    }
    const stacks = new Map<number, number>();
    for (const { v, i } of order) {
      const col = Math.round(sx(v) / (2 * r));
      const k = stacks.get(col) ?? 0;
      stacks.set(col, k + 1);
      dots.push({ i, x: sx(v), y: axisY - r - 3 - k * 2 * r, r: r - 0.8 });
    }
  }
  return { x0, x1, top, axisY, xMin, xMax, sx, vx, dots, boxY, bottom };
}

interface Marker { key: string; value: number; label: string; color: string; dash: number[] }

function markersOf(d: DataInput, o: DataOptions, pen: Pen): Marker[] {
  const s = d.summary;
  if (!s || o.chart === "setores") return [];
  const out: Marker[] = [];
  const C = P();
  if (o.mean) out.push({ key: "mean", value: s.mean, label: `Média x̄ = ${br(s.mean)}`, color: pen.ink(C[1]), dash: [] });
  if (o.median) out.push({ key: "median", value: s.median, label: `Mediana = ${br(s.median)}`, color: pen.ink(C[2]), dash: [7, 5] });
  if (o.mode) s.modes.slice(0, 3).forEach((m, i) => out.push({ key: `mode${i}`, value: m, label: `Moda = ${br(m)}`, color: pen.ink(C[3]), dash: [2, 4] }));
  return out;
}

/** Distribui as etiquetas das linhas em fileiras para não se sobreporem. */
function placeMarkers(pen: Pen, ms: Marker[], sx: (v: number) => number) {
  const rows: number[] = [];
  return [...ms].sort((a, b) => a.value - b.value).map((m) => {
    const w = textWidth(pen.ctx, m.label, 12, 600) + 14;
    const x = sx(m.value);
    let row = rows.findIndex((end) => x - w / 2 > end + 6);
    if (row < 0) { row = rows.length; rows.push(-Infinity); }
    rows[row] = x + w / 2;
    return { ...m, row };
  });
}

export function markerRows(pen: Pen, d: DataInput, o: DataOptions): number {
  const ms = markersOf(d, o, pen);
  if (!ms.length) return 0;
  const l = layoutData(pen.w, pen.h, d, o, 1);
  return Math.max(...placeMarkers(pen, ms, l.sx).map((m) => m.row)) + 1;
}

export function drawData(pen: Pen, d: DataInput, o: DataOptions): Layout | null {
  const { ctx, tw } = pen;
  fillBg(pen);
  const C = P();
  const n = d.cats ? d.cats.reduce((a, c) => a + c.count, 0) : d.values.length;
  header(pen, d.title || "Dados", n ? `n = ${n}${d.unit ? ` · ${d.unit}` : ""}` : undefined);

  if (d.cats) { drawCategorical(pen, d.cats, o, d.unit); return null; }
  if (!d.values.length || !d.summary) {
    text(ctx, "Digite os dados no painel ao lado ou escolha um exemplo.", pen.w / 2, pen.h / 2, { color: theme.text3, size: 15, align: "center" });
    return null;
  }

  const rows = markerRows(pen, d, o);
  const L = layoutData(pen.w, pen.h, d, o, rows);
  const s = d.summary;
  // Escala animada: a vista desliza quando os dados mudam
  const xMin = tw("xMin", L.xMin), xMax = tw("xMax", L.xMax);
  const sx = (v: number) => L.x0 + ((v - xMin) / (xMax - xMin)) * (L.x1 - L.x0);

  // Faixa de um desvio padrão em torno da média
  const sd = o.sdKind === "pop" ? s.sdPop : s.sdSample;
  if (o.sd && Number.isFinite(sd)) {
    const a = sx(tw("sdLo", s.mean - sd)), b = sx(tw("sdHi", s.mean + sd));
    ctx.fillStyle = alpha(pen.ink(C[1]), 0.1);
    ctx.fillRect(a, L.top - 4, b - a, L.axisY - L.top + 4);
    ctx.strokeStyle = alpha(pen.ink(C[1]), 0.45);
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    for (const x of [a, b]) { ctx.beginPath(); ctx.moveTo(x, L.top - 4); ctx.lineTo(x, L.axisY); ctx.stroke(); }
    ctx.setLineDash([]);
  }

  if (o.chart === "histograma") drawHistogram(pen, d.values, o, L, sx);
  else if (o.chart === "barras") drawBars(pen, d.values, o, L, sx);
  else drawDots(pen, d, L, sx);

  if (o.sd && Number.isFinite(sd)) {
    const a = sx(tw("sdLo", s.mean - sd)), b = sx(tw("sdHi", s.mean + sd));
    pill(ctx, `x̄ ± ${o.sdKind === "pop" ? "σ" : "s"}: ${br(s.mean - sd)} a ${br(s.mean + sd)}`, (a + b) / 2, L.axisY - 16, pen.ink(C[1]), { size: 11.5 });
  }

  // Eixo x
  axisLine(pen, L.x0 - 8, L.x1 + 8, L.axisY, o.chart === "pontos" ? 2.4 : 1.4);
  const ticks = o.chart === "histograma"
    ? (() => { const c = classes(d.values, o.classes); return c.rows.length <= 16 ? [...c.rows.map((r) => r.lo), c.rows[c.rows.length - 1].hi] : niceTicks(xMin, xMax, 8); })()
    : o.chart === "barras" && valueTable(d.values).length <= 20 ? valueTable(d.values).map((r) => r.lo)
    : niceTicks(xMin, xMax, Math.max(3, Math.floor((L.x1 - L.x0) / 70)));
  let lastEnd = -Infinity;
  for (const v of ticks) {
    const x = sx(v);
    if (x < L.x0 - 12 || x > L.x1 + 12) continue;
    ctx.strokeStyle = theme.plot.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x, L.axisY); ctx.lineTo(x, L.axisY + 5); ctx.stroke();
    const label = br(v, 2), w = textWidth(ctx, label, 11.5);
    if (x - w / 2 > lastEnd + 4) {
      text(ctx, label, x, L.axisY + 17, { color: theme.plot.label, size: 11.5, align: "center", baseline: "top" });
      lastEnd = x + w / 2;
    }
  }
  if (d.unit) text(ctx, d.unit, L.x1 + 8, L.axisY + 33, { color: theme.text3, size: 11.5, align: "right", baseline: "top" });

  // Ponto de equilíbrio: a média equilibra a "gangorra" de pontos
  if (o.chart === "pontos" && o.mean) {
    const x = sx(tw("fulcrum", s.mean));
    ctx.beginPath();
    ctx.moveTo(x, L.axisY + 2); ctx.lineTo(x - 8, L.axisY + 14); ctx.lineTo(x + 8, L.axisY + 14); ctx.closePath();
    ctx.fillStyle = pen.ink(C[1]);
    ctx.fill();
  }

  // Linhas da média, mediana e moda
  for (const m of placeMarkers(pen, markersOf(d, o, pen), sx)) {
    const x = sx(tw(`m-${m.key}`, m.value));
    const y = 54 + m.row * MARK_ROW;
    ctx.strokeStyle = m.color;
    ctx.lineWidth = 2;
    ctx.setLineDash(m.dash);
    ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x, L.axisY); ctx.stroke();
    ctx.setLineDash([]);
    pill(ctx, m.label, x, y, m.color);
  }

  if (o.box) drawBox(pen, s, L, sx);
  return L;
}

function yAxis(pen: Pen, L: Layout, maxY: number, relative: boolean, total: number) {
  const ticks = relative ? niceTicks(0, (maxY / total) * 100, 5).map((p) => (p / 100) * total) : niceTicks(0, maxY, 5).filter((v) => Number.isInteger(v));
  const top = Math.max(...ticks, maxY);
  const sy = (v: number) => L.axisY - (v / top) * (L.axisY - L.top - 6);
  for (const v of ticks) if (v > 0) gridY(pen, sy(v), L.x0, L.x1, relative ? `${br((v / total) * 100, 1)}%` : br(v));
  text(pen.ctx, relative ? "freq. relativa" : "frequência", L.x0 - 8, L.top - 8, { color: theme.text3, size: 11, align: "left" });
  return sy;
}

function drawHistogram(pen: Pen, values: number[], o: DataOptions, L: Layout, sx: (v: number) => number) {
  const { ctx, tw } = pen;
  const c = classes(values, o.classes);
  const maxF = tw("yMax", Math.max(...c.rows.map((r) => r.f)));
  const sy = yAxis(pen, L, maxF, o.relative, values.length);
  const col = pen.ink(P()[0]);
  const mids: [number, number][] = [];
  c.rows.forEach((r, i) => {
    const f = tw(`h${i}`, r.f, 0);
    const a = sx(r.lo), b = sx(r.hi), y = sy(f);
    ctx.fillStyle = alpha(col, 0.32);
    ctx.fillRect(a, y, b - a, L.axisY - y);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(a + 0.5, y + 0.5, b - a - 1, L.axisY - y - 0.5);
    if (r.f > 0 && b - a > 18) {
      text(ctx, o.relative ? `${br(r.fr * 100, 1)}%` : String(r.f), (a + b) / 2, y - 6, { color: theme.text2, size: 11.5, weight: 600, align: "center" });
    }
    mids.push([(a + b) / 2, y]);
  });
  if (o.polygon && mids.length) {
    const pts: [number, number][] = [[sx(c.start - c.width / 2), L.axisY], ...mids, [sx(c.start + (c.rows.length + 0.5) * c.width), L.axisY]];
    const pc = pen.ink(P()[4]);
    ctx.strokeStyle = pc;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.fillStyle = pc;
    for (const [x, y] of pts) { ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill(); }
  }
}

function drawBars(pen: Pen, values: number[], o: DataOptions, L: Layout, sx: (v: number) => number) {
  const { ctx, tw } = pen;
  const rows = valueTable(values);
  const maxF = tw("yMax", Math.max(...rows.map((r) => r.f)));
  const sy = yAxis(pen, L, maxF, o.relative, values.length);
  const gap = rows.length > 1 ? Math.min(...rows.slice(1).map((r, i) => sx(r.lo) - sx(rows[i].lo))) : 80;
  const bw = Math.max(4, Math.min(56, gap * 0.62));
  const col = pen.ink(P()[0]);
  rows.forEach((r) => {
    const f = tw(`b${r.lo}`, r.f, 0);
    const x = sx(r.lo), y = sy(f);
    ctx.beginPath();
    ctx.roundRect(x - bw / 2, y, bw, L.axisY - y, [5, 5, 0, 0]);
    ctx.fillStyle = alpha(col, 0.55);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (bw > 14) text(ctx, o.relative ? `${br(r.fr * 100, 1)}%` : String(r.f), x, y - 6, { color: theme.text2, size: 11.5, weight: 600, align: "center" });
  });
  if (o.polygon && rows.length > 1) {
    const pc = pen.ink(P()[4]);
    ctx.strokeStyle = pc;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    rows.forEach((r, i) => { const x = sx(r.lo), y = sy(tw(`b${r.lo}`, r.f)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
  }
}

function drawDots(pen: Pen, d: DataInput, L: Layout, sx: (v: number) => number) {
  const { ctx, tw } = pen;
  const col = pen.ink(P()[0]);
  const s = d.summary!;
  for (const dot of L.dots) {
    const v = d.values[dot.i];
    const x = sx(v), y = tw(`dy${dot.i}`, dot.y);
    const active = dot.i === d.active;
    const outlier = s.outliers.includes(v);
    ctx.beginPath();
    ctx.arc(x, y, active ? dot.r + 2 : dot.r, 0, Math.PI * 2);
    ctx.fillStyle = active && d.removing ? alpha(pen.ink(theme.danger), 0.6) : outlier ? alpha(pen.ink(P()[6]), 0.85) : alpha(col, active ? 1 : 0.8);
    ctx.fill();
    ctx.strokeStyle = active ? theme.text : outlier ? pen.ink(P()[6]) : col;
    ctx.lineWidth = active ? 2 : 1;
    ctx.stroke();
    if (active) pill(ctx, d.removing ? "Solte para apagar" : br(v, 2), x, y - dot.r - 18, d.removing ? pen.ink(theme.danger) : theme.text, { size: 12 });
  }
}

function drawBox(pen: Pen, s: Summary, L: Layout, sx: (v: number) => number) {
  const { ctx, tw } = pen;
  const C = P();
  const col = pen.ink(C[5]);
  const y = L.boxY, hh = 17;
  const lo = sx(tw("bLo", s.whiskerLo)), q1 = sx(tw("bQ1", s.q1)), md = sx(tw("bMd", s.median)), q3 = sx(tw("bQ3", s.q3)), hi = sx(tw("bHi", s.whiskerHi));
  text(ctx, "Boxplot", L.x0 - 8, y, { color: theme.text3, size: 11, align: "right", baseline: "middle" });
  ctx.strokeStyle = col;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lo, y); ctx.lineTo(q1, y);
  ctx.moveTo(q3, y); ctx.lineTo(hi, y);
  ctx.moveTo(lo, y - 9); ctx.lineTo(lo, y + 9);
  ctx.moveTo(hi, y - 9); ctx.lineTo(hi, y + 9);
  ctx.stroke();
  ctx.fillStyle = alpha(col, 0.22);
  ctx.fillRect(q1, y - hh, Math.max(1, q3 - q1), hh * 2);
  ctx.strokeRect(q1, y - hh, Math.max(1, q3 - q1), hh * 2);
  ctx.strokeStyle = pen.ink(C[2]);
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(md, y - hh); ctx.lineTo(md, y + hh); ctx.stroke();
  for (const v of s.outliers) {
    ctx.beginPath();
    ctx.arc(sx(v), y, 5, 0, Math.PI * 2);
    ctx.strokeStyle = pen.ink(C[6]);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Rótulos dos cinco números (pula os que encostariam no anterior)
  const labels: [number, string, string][] = [
    [lo, `mín ${br(s.whiskerLo)}`, theme.text2], [q1, `Q1 ${br(s.q1)}`, theme.text2], [md, `Md ${br(s.median)}`, pen.ink(C[2])],
    [q3, `Q3 ${br(s.q3)}`, theme.text2], [hi, `máx ${br(s.whiskerHi)}`, theme.text2],
  ];
  let end = -Infinity;
  const ly = y + hh + 8;
  for (const [x, label, color] of labels) {
    const w = textWidth(ctx, label, 11.5, 600);
    if (x - w / 2 < end + 6) continue;
    text(ctx, label, x, ly, { color, size: 11.5, weight: 600, align: "center", baseline: "top" });
    end = x + w / 2;
  }
  if (s.outliers.length) text(ctx, "○ atípico", L.x0 - 8, y + 16, { color: pen.ink(C[6]), size: 11, align: "right", baseline: "middle" });
}

/* ---------- Dados qualitativos ---------- */

function drawCategorical(pen: Pen, cats: Category[], o: DataOptions, unit: string) {
  const { ctx, tw } = pen;
  const total = cats.reduce((a, c) => a + c.count, 0);
  if (!total) return;
  const C = P();
  const color = (i: number) => pen.ink(C[i % C.length]);
  const maxC = Math.max(...cats.map((c) => c.count));
  const modes = cats.filter((c) => c.count === maxC).map((c) => c.label);
  text(ctx, `Moda: ${modes.join(", ")}`, 24, 54, { color: pen.ink(C[3]), size: 13, weight: 600 });

  if (o.chart === "setores") {
    const cx = Math.min(pen.w * 0.4, pen.w - 300), cy = (pen.h + 70) / 2, r = Math.max(40, Math.min(cx - 40, (pen.h - 130) / 2));
    let a = -Math.PI / 2;
    cats.forEach((c, i) => {
      const sweep = tw(`pie${i}`, (c.count / total) * Math.PI * 2, 0);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a, a + sweep);
      ctx.closePath();
      ctx.fillStyle = alpha(color(i), 0.8);
      ctx.fill();
      ctx.strokeStyle = theme.plot.bg;
      ctx.lineWidth = 2;
      ctx.stroke();
      if (sweep > 0.28) {
        const m = a + sweep / 2;
        text(ctx, `${br((c.count / total) * 100, 1)}%`, cx + Math.cos(m) * r * 0.66, cy + Math.sin(m) * r * 0.66, { size: 13, weight: 700, align: "center", baseline: "middle", color: "#0c111d" });
      }
      a += sweep;
    });
    const lx = cx + r + 48;
    cats.forEach((c, i) => {
      const y = cy - (cats.length * 26) / 2 + i * 26 + 13;
      ctx.beginPath();
      ctx.roundRect(lx, y - 7, 14, 14, 3);
      ctx.fillStyle = color(i);
      ctx.fill();
      text(ctx, c.label, lx + 22, y, { size: 13.5, baseline: "middle" });
      text(ctx, `${c.count} (${br((c.count / total) * 100, 1)}%) · ${br((c.count / total) * 360, 1)}°`, lx + 22 + textWidth(ctx, c.label, 13.5) + 10, y, { size: 12.5, color: theme.text3, baseline: "middle" });
    });
    return;
  }

  // Barras
  const L = { x0: PAD_L, x1: pen.w - PAD_R, top: 84, axisY: pen.h - 56 } as Layout;
  const sy = yAxis(pen, L, tw("yMax", maxC), o.relative, total);
  const band = (L.x1 - L.x0) / cats.length;
  const bw = Math.min(90, band * 0.62);
  cats.forEach((c, i) => {
    const x = L.x0 + band * (i + 0.5), y = sy(tw(`cat${i}`, c.count, 0));
    ctx.beginPath();
    ctx.roundRect(x - bw / 2, y, bw, L.axisY - y, [6, 6, 0, 0]);
    ctx.fillStyle = alpha(color(i), 0.6);
    ctx.fill();
    ctx.strokeStyle = color(i);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, o.relative ? `${br((c.count / total) * 100, 1)}%` : String(c.count), x, y - 7, { color: theme.text2, size: 12, weight: 600, align: "center" });
    let label = c.label;
    while (label.length > 3 && textWidth(ctx, label, 12.5) > band - 6) label = label.slice(0, -2) + "…";
    text(ctx, label, x, L.axisY + 18, { color: theme.text2, size: 12.5, align: "center", baseline: "top" });
  });
  axisLine(pen, L.x0 - 8, L.x1 + 8, L.axisY);
  if (unit) text(ctx, unit, L.x1 + 8, L.axisY + 36, { color: theme.text3, size: 11.5, align: "right", baseline: "top" });
}
