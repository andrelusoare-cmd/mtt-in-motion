/**
 * Desenho das simulações: moedas, dados, lei dos grandes números,
 * árvore de probabilidades, distribuição binomial (com a tábua de Galton) e normal.
 */
import { theme } from "../../theme/tokens";
import { alpha, axisLine, fillBg, gridY, header, niceTicks, P, pill, text, type Pen } from "./kit";
import {
  binomialRangeP, inRegion, landed, llnP, LLN_EVENTS, normalProb, theory, treeEventP, treeLeaves,
  type Flight, type Runtime, type SimConfig, type SimKind,
} from "./sim";
import { br, fstr, normalPdf } from "./stats";

const pct = (v: number, d = 1) => `${br(v * 100, d)}%`;
const ease = (u: number) => 1 - (1 - u) ** 3;
const clamp01 = (u: number) => Math.max(0, Math.min(1, u));
const plural = (n: number, one: string, many: string) => `${n.toLocaleString("pt-BR")} ${n === 1 ? one : many}`;

export interface SimHit {
  /** Folhas da árvore (clicar alterna o evento). */
  leaves?: { key: string; x: number; y: number; w: number; h: number }[];
  /** Normal: posição dos limites a e b, para arrastar. */
  normal?: { ax: number; bx: number | null; axisY: number; vx: (px: number) => number };
}

export function drawSim(pen: Pen, kind: SimKind, c: SimConfig, rt: Runtime): SimHit {
  fillBg(pen);
  switch (kind) {
    case "moedas": return drawCoins(pen, c, rt);
    case "dados": return drawDice(pen, c, rt);
    case "lgn": return drawLln(pen, c, rt);
    case "arvore": return drawTree(pen, c, rt);
    case "binomial": return drawBinomial(pen, c, rt);
    case "normal": return drawNormal(pen, c, rt);
  }
}

/* ------------------------------------------------------------------ */
/* Gráfico de frequências × probabilidades                             */
/* ------------------------------------------------------------------ */

interface Outcome { label: string; count: number; p: number; hl?: boolean }

function distChart(pen: Pen, box: { x0: number; x1: number; top: number; axisY: number }, outs: Outcome[], total: number, keyPrefix: string) {
  const { ctx, tw } = pen;
  const C = P();
  const maxY = Math.max(0.05, ...outs.map((o) => o.p), ...outs.map((o) => (total ? o.count / total : 0)));
  const top = tw(`${keyPrefix}max`, maxY * 1.12);
  const sy = (v: number) => box.axisY - (v / top) * (box.axisY - box.top);
  for (const v of niceTicks(0, top * 100, 4)) if (v > 0 && v / 100 <= top) gridY(pen, sy(v / 100), box.x0, box.x1, `${br(v, 1)}%`);
  const band = (box.x1 - box.x0) / outs.length;
  const bw = Math.max(3, Math.min(64, band * 0.64));
  outs.forEach((o, i) => {
    const x = box.x0 + band * (i + 0.5);
    const fr = total ? o.count / total : 0;
    const y = sy(tw(`${keyPrefix}${i}`, fr, 0));
    const col = pen.ink(o.hl ? C[2] : C[0]);
    ctx.beginPath();
    ctx.roundRect(x - bw / 2, y, bw, Math.max(0, box.axisY - y), [4, 4, 0, 0]);
    ctx.fillStyle = alpha(col, 0.55);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Probabilidade teórica: traço amarelo
    const yp = sy(o.p);
    ctx.strokeStyle = pen.ink(C[3]);
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - bw / 2 - 4, yp); ctx.lineTo(x + bw / 2 + 4, yp); ctx.stroke();
    if (band > 34 && total) text(ctx, pct(fr), x, Math.min(y, yp) - 7, { color: theme.text2, size: 11.5, weight: 600, align: "center" });
    if (band > 16 || i % Math.ceil(16 / band) === 0) text(ctx, o.label, x, box.axisY + 9, { color: theme.plot.label, size: 12, align: "center", baseline: "top" });
  });
  axisLine(pen, box.x0 - 6, box.x1 + 6, box.axisY);
  // Legenda
  const lx = Math.max(box.x0 - 40, box.x1 - 330), ly = box.top - 18;
  ctx.fillStyle = alpha(pen.ink(C[0]), 0.6);
  ctx.fillRect(lx, ly - 6, 14, 12);
  text(ctx, "frequência relativa (simulada)", lx + 20, ly, { size: 12, color: theme.text2, baseline: "middle" });
  ctx.strokeStyle = pen.ink(C[3]);
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(lx + 210, ly); ctx.lineTo(lx + 226, ly); ctx.stroke();
  text(ctx, "probabilidade", lx + 232, ly, { size: 12, color: theme.text2, baseline: "middle" });
  return { band, sy };
}

/* ------------------------------------------------------------------ */
/* Moedas                                                              */
/* ------------------------------------------------------------------ */

function coinFace(pen: Pen, x: number, y: number, r: number, heads: boolean | null, squash = 1) {
  const { ctx } = pen;
  const C = P();
  const col = heads === null ? theme.text3 : pen.ink(heads ? C[3] : C[7]);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(Math.max(0.04, squash), 1);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = alpha(col, 0.28);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = col;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = col;
  ctx.strokeStyle = col;
  if (heads === null) {
    text(ctx, "?", 0, 1, { size: r * 0.8, weight: 700, color: col, align: "center", baseline: "middle" });
  } else if (heads) {
    // Cara: um rosto simples
    ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.15, r * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.25, -r * 0.15, r * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, r * 0.02, r * 0.38, 0.2 * Math.PI, 0.8 * Math.PI); ctx.lineWidth = r * 0.08; ctx.lineCap = "round"; ctx.stroke();
  } else {
    // Coroa
    const s = r * 0.42;
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.55);
    ctx.lineTo(-s, -s * 0.35); ctx.lineTo(-s * 0.5, s * 0.05); ctx.lineTo(0, -s * 0.6);
    ctx.lineTo(s * 0.5, s * 0.05); ctx.lineTo(s, -s * 0.35); ctx.lineTo(s, s * 0.55);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCoins(pen: Pen, c: SimConfig, rt: Runtime): SimHit {
  const { ctx, w, h, t } = pen;
  const n = c.moedas.coins;
  const total = landed(rt);
  header(pen, n === 1 ? "Lançamento de uma moeda" : `Lançamento de ${n} moedas`, plural(total, "lançamento", "lançamentos"));
  if (c.moedas.p !== 0.5) text(ctx, `moeda viciada: P(cara) = ${pct(c.moedas.p)}`, 24, 52, { size: 12.5, color: pen.ink(P()[6]) });
  const stageH = Math.min(220, h * 0.34);
  const r = Math.max(14, Math.min(46, (w - 80) / (n * 2.7)));
  const f = rt.last;
  const u = f ? clamp01((t - f.t0) / f.dur) : 1;
  const flying = f && u < 1;
  for (let i = 0; i < n; i++) {
    const x = w / 2 + (i - (n - 1) / 2) * r * 2.5;
    const base = 70 + stageH / 2;
    if (!f) { coinFace(pen, x, base, r, null); continue; }
    const heads = f.detail[i] === 1;
    if (flying) {
      const spin = u * Math.PI * (7 + i);
      const y = base - Math.sin(u * Math.PI) * stageH * 0.35;
      coinFace(pen, x, y, r, Math.cos(spin) > 0 ? heads : !heads, Math.abs(Math.cos(spin)));
    } else {
      coinFace(pen, x, base, r, heads);
      if (n <= 6) text(ctx, heads ? "Cara" : "Coroa", x, base + r + 16, { size: 13, weight: 600, color: theme.text2, align: "center" });
    }
  }
  if (f && !flying && n > 1) {
    const k = f.outcome;
    pill(ctx, `${k} ${k === 1 ? "cara" : "caras"}`, w / 2, 70 + stageH + 18, pen.ink(P()[3]), { size: 13 });
  }
  const th = theory("moedas", c);
  const outs: Outcome[] = th.map((p, k) => ({
    label: n === 1 ? (k === 1 ? "Cara" : "Coroa") : `${k} ${k === 1 ? "cara" : "caras"}`,
    count: rt.counts[k] ?? 0, p,
  }));
  if (n === 1) outs.reverse();
  distChart(pen, { x0: 70, x1: w - 34, top: 70 + stageH + 64, axisY: h - 46 }, outs, total, "c");
  return {};
}

/* ------------------------------------------------------------------ */
/* Dados                                                               */
/* ------------------------------------------------------------------ */

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

function die(pen: Pen, x: number, y: number, s: number, face: number, rot: number, color: string) {
  const { ctx } = pen;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.18);
  ctx.fillStyle = alpha(color, 0.2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.fillStyle = theme.text;
  for (const [px, py] of PIPS[face] ?? []) {
    ctx.beginPath();
    ctx.arc(px * s * 0.26, py * s * 0.26, s * 0.085, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDice(pen: Pen, c: SimConfig, rt: Runtime): SimHit {
  const { ctx, w, h, t } = pen;
  const n = c.dados.dice;
  const total = landed(rt);
  header(pen, n === 1 ? "Lançamento de um dado" : `Soma de ${n} dados`, plural(total, "lançamento", "lançamentos"));
  const stageH = Math.min(200, h * 0.3);
  const s = Math.min(80, (w - 80) / (n * 1.8));
  const f = rt.last;
  const u = f ? clamp01((t - f.t0) / f.dur) : 1;
  const C = P();
  for (let i = 0; i < n; i++) {
    const x = w / 2 + (i - (n - 1) / 2) * s * 1.6;
    const base = 70 + stageH / 2;
    if (!f) { die(pen, x, base, s, 0, 0, theme.text3); text(ctx, "?", x, base + 1, { size: s * 0.5, weight: 700, color: theme.text3, align: "center", baseline: "middle" }); continue; }
    if (u < 1) {
      const face = 1 + (Math.floor(t * 16 + i * 3.7) % 6);
      const y = base - Math.sin(u * Math.PI) * stageH * 0.3;
      die(pen, x, y, s, face, (1 - ease(u)) * (i % 2 ? -1 : 1) * Math.PI * 2.2, pen.ink(C[i % 2 ? 5 : 4]));
    } else {
      die(pen, x, base, s, f.detail[i], 0, pen.ink(C[i % 2 ? 5 : 4]));
    }
  }
  if (f && u >= 1 && n > 1) pill(ctx, `soma = ${f.outcome}`, w / 2, 70 + stageH + 14, pen.ink(C[3]), { size: 13 });
  const th = theory("dados", c);
  const outs: Outcome[] = [];
  for (let sum = n; sum < th.length; sum++) outs.push({ label: String(sum), count: rt.counts[sum] ?? 0, p: th[sum] });
  distChart(pen, { x0: 70, x1: w - 34, top: 70 + stageH + 60, axisY: h - 46 }, outs, total, "d");
  text(ctx, n === 1 ? "face" : "soma das faces", w - 34, h - 16, { size: 11.5, color: theme.text3, align: "right" });
  return {};
}

/* ------------------------------------------------------------------ */
/* Lei dos grandes números                                             */
/* ------------------------------------------------------------------ */

function drawLln(pen: Pen, c: SimConfig, rt: Runtime): SimHit {
  const { ctx, w, h } = pen;
  const p = llnP(c.lgn);
  const ev = LLN_EVENTS.find((e) => e.id === c.lgn.event)!;
  const N = rt.runs[0]?.n ?? 0;
  header(pen, "Lei dos grandes números", `${ev.id === "custom" ? `evento com p = ${pct(p)}` : ev.label} · ${plural(N, "tentativa", "tentativas")}`);
  const C = P();
  const box = { x0: 70, x1: w - 110, top: 74, axisY: h - 52 };
  const nMax = Math.max(10, N);
  const log = c.lgn.log;
  const sx = (n: number) => box.x0 + (log ? Math.log10(Math.max(1, n)) / Math.log10(nMax) : n / nMax) * (box.x1 - box.x0);
  const sy = (v: number) => box.axisY - v * (box.axisY - box.top);
  for (const v of [0.25, 0.5, 0.75, 1]) gridY(pen, sy(v), box.x0, box.x1, pct(v, 0));
  // Faixa onde a frequência costuma ficar (±2 desvios: p ± 2·√(p(1−p)/n))
  ctx.beginPath();
  const steps = 160;
  const nAt = (i: number) => (log ? 10 ** ((i / steps) * Math.log10(nMax)) : 1 + (i / steps) * (nMax - 1));
  for (let i = 0; i <= steps; i++) { const n = nAt(i); const y = sy(Math.min(1, p + 2 * Math.sqrt((p * (1 - p)) / n))); i ? ctx.lineTo(sx(n), y) : ctx.moveTo(sx(n), y); }
  for (let i = steps; i >= 0; i--) { const n = nAt(i); ctx.lineTo(sx(n), sy(Math.max(0, p - 2 * Math.sqrt((p * (1 - p)) / n)))); }
  ctx.closePath();
  ctx.fillStyle = alpha(pen.ink(C[3]), 0.13);
  ctx.fill();
  // Probabilidade
  ctx.strokeStyle = pen.ink(C[3]);
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath(); ctx.moveTo(box.x0, sy(p)); ctx.lineTo(box.x1, sy(p)); ctx.stroke();
  ctx.setLineDash([]);
  // Sequências
  const colors = [C[0], C[1], C[2], C[4], C[5]];
  const ends: { y: number; v: number; color: string }[] = [];
  rt.runs.slice(0, c.lgn.runs).forEach((run, ri) => {
    if (!run.path.length) return;
    const col = pen.ink(colors[ri % colors.length]);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    run.path.forEach(([n, v], i) => (i ? ctx.lineTo(sx(n), sy(v)) : ctx.moveTo(sx(n), sy(v))));
    ctx.stroke();
    const v = run.hits / run.n;
    ctx.beginPath(); ctx.arc(sx(run.n), sy(v), 4, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    ends.push({ y: sy(v), v, color: col });
  });
  // Rótulos à direita (a probabilidade e a ponta de cada sequência), sem sobreposição
  const labels = [{ y: sy(p), p: true, v: p, color: pen.ink(C[3]) }, ...ends.map((e) => ({ ...e, p: false }))].sort((a, b) => a.y - b.y);
  for (let i = 1; i < labels.length; i++) labels[i].y = Math.max(labels[i].y, labels[i - 1].y + 20);
  for (let i = labels.length - 2; i >= 0; i--) labels[i].y = Math.min(labels[i].y, labels[i + 1].y - 20);
  for (const l of labels) {
    if (l.p) pill(ctx, `p = ${pct(l.v)}`, box.x1 + 8, l.y, l.color, { align: "left" });
    else text(ctx, pct(l.v), box.x1 + 12, l.y, { size: 12, weight: 600, color: l.color, baseline: "middle" });
  }
  axisLine(pen, box.x0, box.x1 + 6, box.axisY);
  const ticks = log ? Array.from({ length: Math.floor(Math.log10(nMax)) + 1 }, (_, i) => 10 ** i) : niceTicks(0, nMax, 6).filter((v) => v >= 1 || v === 0);
  for (const v of ticks) {
    const x = sx(Math.max(v, log ? 1 : 0));
    text(ctx, v.toLocaleString("pt-BR"), x, box.axisY + 9, { size: 11.5, color: theme.plot.label, align: "center", baseline: "top" });
  }
  text(ctx, `número de tentativas${log ? " (escala logarítmica)" : ""}`, box.x1, box.axisY + 30, { size: 11.5, color: theme.text3, align: "right", baseline: "top" });
  text(ctx, "frequência relativa", box.x0 - 8, box.top - 12, { size: 11, color: theme.text3 });
  if (!N) text(ctx, "Aperte ▶ para começar a lançar.", (box.x0 + box.x1) / 2, (box.top + box.axisY) / 2, { size: 15, color: theme.text3, align: "center" });
  else text(ctx, "A faixa amarela mostra onde a frequência costuma ficar: ela estreita conforme n cresce.", box.x0, box.axisY + 30, { size: 11.5, color: theme.text3, baseline: "top" });
  return {};
}

/* ------------------------------------------------------------------ */
/* Árvore de probabilidades                                            */
/* ------------------------------------------------------------------ */

function ball(pen: Pen, x: number, y: number, r: number, red: boolean, ring = false) {
  const { ctx } = pen;
  const col = pen.ink(red ? P()[1] : P()[0]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = col;
  ctx.fill();
  if (ring) { ctx.strokeStyle = theme.text; ctx.lineWidth = 2; ctx.stroke(); }
}

function drawTree(pen: Pen, c: SimConfig, rt: Runtime): SimHit {
  const { ctx, w, h, t } = pen;
  const cfg = c.arvore;
  const leaves = treeLeaves(cfg);
  const total = landed(rt);
  header(pen, "Árvore de probabilidades", `${cfg.draws} retiradas ${cfg.replace ? "com" : "sem"} reposição · ${plural(total, "simulação", "simulações")}`);
  const C = P();

  // Urna (em telas estreitas, como o vídeo vertical, ela vira texto no título)
  const compact = w < 760;
  const ux = 34, uy = 90, uw = compact ? -54 : 120, uh = Math.min(200, h - 200);
  if (compact) text(ctx, `Urna: ${cfg.red} vermelhas e ${cfg.blue} azuis`, 24, 54, { size: 12.5, color: theme.text2 });
  else {
    ctx.beginPath();
    ctx.moveTo(ux, uy); ctx.lineTo(ux + 8, uy + uh); ctx.lineTo(ux + uw - 8, uy + uh); ctx.lineTo(ux + uw, uy);
    ctx.strokeStyle = theme.text2;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const balls = [...Array(cfg.red).fill(true), ...Array(cfg.blue).fill(false)];
    const per = 5, br2 = 9;
    balls.forEach((red, i) => {
      const row = Math.floor(i / per), col = i % per;
      ball(pen, ux + 18 + col * 21 + (row % 2) * 5, uy + uh - 14 - row * 19, br2, red);
    });
    text(ctx, `${cfg.red} vermelhas`, ux + uw / 2, uy + uh + 22, { size: 12.5, color: pen.ink(C[1]), align: "center", weight: 600 });
    text(ctx, `${cfg.blue} azuis`, ux + uw / 2, uy + uh + 40, { size: 12.5, color: pen.ink(C[0]), align: "center", weight: 600 });
  }

  // Árvore
  const x0 = ux + uw + 60, infoW = compact ? w * 0.52 : Math.min(360, w * 0.36), x1 = w - infoW - 30;
  const top = 76, bottom = h - 70;
  const dx = (x1 - x0) / cfg.draws;
  const nodeY = (key: string) => {
    // A folha i ocupa a linha i; nós internos ficam no meio dos filhos
    const span = 2 ** (cfg.draws - key.length);
    let idx = 0;
    for (const ch of key) idx = idx * 2 + (ch === "A" ? 1 : 0);
    const first = idx * span;
    const rowH = (bottom - top) / leaves.length;
    return top + rowH * (first + span / 2);
  };
  const nodeX = (key: string) => x0 + key.length * dx;
  const sel = new Set(cfg.event);
  const onPath = (key: string) => [...sel].some((l) => l.startsWith(key));

  const drawEdges = (key: string) => {
    if (key.length === cfg.draws) return;
    for (const col of ["V", "A"] as const) {
      const child = key + col;
      const p = leaves.find((l) => l.key.startsWith(child));
      const q = p ? p.branch[key.length] : null;
      const xa = nodeX(key), ya = nodeY(key), xb = nodeX(child), yb = nodeY(child);
      const hl = onPath(child);
      ctx.strokeStyle = hl ? pen.ink(C[3]) : theme.plot.gridMajor;
      ctx.lineWidth = hl ? 2.6 : 2;
      ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.stroke();
      if (q) {
        const mx = (xa + xb) / 2, my = (ya + yb) / 2;
        pill(ctx, fstr(q), mx, my, q.n === 0 ? theme.text3 : hl ? pen.ink(C[3]) : theme.text2, { size: 12 });
      }
      drawEdges(child);
    }
  };
  drawEdges("");
  // Nós
  const nodes = (key: string) => {
    const x = nodeX(key), y = nodeY(key);
    if (key) ball(pen, x, y, 11, key[key.length - 1] === "V", onPath(key));
    else { ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fillStyle = theme.text2; ctx.fill(); }
    if (key.length < cfg.draws) { nodes(key + "V"); nodes(key + "A"); }
  };
  nodes("");
  for (let i = 1; i <= cfg.draws; i++) text(ctx, `${i}ª retirada`, x0 + i * dx, top - 14, { size: 12, color: theme.text3, align: "center" });

  // Bolinhas descendo a árvore
  for (const f of rt.flights) {
    const u = clamp01((t - f.t0) / f.dur) * cfg.draws;
    const seg = Math.min(cfg.draws - 1, Math.floor(u));
    const k = ease(u - seg);
    const keyOf = (n: number) => f.detail.slice(0, n).map((d) => (d ? "V" : "A")).join("");
    const a = keyOf(seg), b = keyOf(seg + 1);
    const x = nodeX(a) + (nodeX(b) - nodeX(a)) * k, y = nodeY(a) + (nodeY(b) - nodeY(a)) * k;
    ball(pen, x, y, 6, f.detail[seg] === 1);
  }

  // Folhas: probabilidade do caminho e frequência simulada
  const hits: SimHit["leaves"] = [];
  const rowH = (bottom - top) / leaves.length;
  leaves.forEach((l, i) => {
    const y = nodeY(l.key), x = x1 + 26;
    const on = sel.has(l.key);
    const rw = w - x - 20, rh = Math.min(rowH - 6, 46);
    ctx.beginPath();
    ctx.roundRect(x, y - rh / 2, rw, rh, 9);
    ctx.fillStyle = on ? alpha(pen.ink(C[3]), 0.12) : alpha(theme.plot.gridMajor, 0.5);
    ctx.fill();
    ctx.strokeStyle = on ? pen.ink(C[3]) : theme.plot.gridMajor;
    ctx.lineWidth = on ? 1.8 : 1;
    ctx.stroke();
    // Sequência de cores
    [...l.key].forEach((ch, j) => ball(pen, x + 16 + j * 16, y - (rh > 34 ? 7 : 0), 6, ch === "V"));
    const prod = l.branch.map(fstr).join(" · ");
    text(ctx, `${prod} = ${fstr(l.p)}`, x + 16 + l.key.length * 16 + 6, y - (rh > 34 ? 7 : 0), { size: 13, weight: 600, baseline: "middle", color: l.p.n ? theme.text : theme.text3 });
    const fr = total ? (rt.counts[i] ?? 0) / total : 0;
    if (rh > 34) {
      const bx = x + 12, bw = rw - 120, by = y + 10;
      ctx.fillStyle = theme.plot.gridMajor;
      ctx.fillRect(bx, by - 3, bw, 6);
      ctx.fillStyle = pen.ink(C[0]);
      ctx.fillRect(bx, by - 3, bw * pen.tw(`leaf${i}`, fr, 0), 6);
      ctx.fillStyle = pen.ink(C[3]);
      ctx.fillRect(bx + bw * (l.p.n / l.p.d) - 1.5, by - 7, 3, 14);
      text(ctx, `${pct(l.p.n / l.p.d)} · sim. ${total ? pct(fr) : "—"}`, x + rw - 10, by, { size: 11.5, color: theme.text2, align: "right", baseline: "middle" });
    }
    hits.push({ key: l.key, x, y: y - rh / 2, w: rw, h: rh });
  });
  if (!compact) text(ctx, "Clique nas folhas para montar um evento", w - 20, 30, { size: 12, color: theme.text3, align: "right" });

  // Evento escolhido
  const pe = treeEventP(cfg);
  const evCount = leaves.reduce((s, l, i) => (sel.has(l.key) ? s + (rt.counts[i] ?? 0) : s), 0);
  const parts = leaves.filter((l) => sel.has(l.key)).map((l) => fstr(l.p));
  const line = sel.size
    ? `P(evento) = ${parts.join(" + ")}${parts.length > 1 ? ` = ${fstr(pe)}` : ""} ≈ ${pct(pe.n / pe.d)}${total ? `    ·    na simulação: ${pct(evCount / total)}` : ""}`
    : "Nenhuma folha escolhida: clique nas folhas para formar o evento.";
  pill(ctx, line, (x0 + w - 20) / 2, h - 32, pen.ink(C[3]), { size: 13.5 });
  return { leaves: hits };
}

/* ------------------------------------------------------------------ */
/* Binomial e tábua de Galton                                          */
/* ------------------------------------------------------------------ */

function drawBinomial(pen: Pen, c: SimConfig, rt: Runtime): SimHit {
  const { ctx, w, h, t, tw } = pen;
  const { n, p, normal, galton } = c.binomial;
  const lo = Math.min(c.binomial.a, c.binomial.b), hi = Math.max(c.binomial.a, c.binomial.b);
  const total = landed(rt);
  const C = P();
  header(pen, `Binomial: n = ${n}, p = ${br(p, 2)}`, `${galton ? "tábua de Galton · " : ""}${plural(total, "bolinha", "bolinhas")}`);
  const mu = n * p, sd = Math.sqrt(n * p * (1 - p));
  pill(ctx, `P(${lo} ≤ X ≤ ${hi}) = ${pct(binomialRangeP(c.binomial), 2)}`, w - 30, 30, pen.ink(C[2]), { align: "right", size: 13 });
  text(ctx, `média μ = n·p = ${br(mu)}    desvio padrão σ = √(n·p·(1−p)) = ${br(sd)}`, 24, 54, { size: 12.5, color: theme.text2 });

  const x0 = 70, x1 = w - 34;
  const band = (x1 - x0) / (n + 1);
  const xk = (k: number) => x0 + band * (k + 0.5);
  const chartTop = galton ? Math.max(260, h * 0.5) : 100;
  const axisY = h - 46;

  if (galton) {
    const gTop = 84, gBot = chartTop - 40;
    const rowH = (gBot - gTop) / (n + 1);
    const pegY = (r: number) => gTop + rowH * (r + 0.5);
    const pegX = (r: number, j: number) => xk(n / 2) + (j - r / 2) * band;
    ctx.fillStyle = theme.text3;
    const pr = Math.max(1.5, Math.min(4, band * 0.12));
    for (let r = 0; r < n; r++) for (let j = 0; j <= r; j++) { ctx.beginPath(); ctx.arc(pegX(r, j), pegY(r), pr, 0, Math.PI * 2); ctx.fill(); }
    // Canaletas
    ctx.strokeStyle = theme.plot.gridMajor;
    ctx.lineWidth = 1;
    for (let k = 0; k <= n + 1; k++) { const x = x0 + band * k; ctx.beginPath(); ctx.moveTo(x, pegY(n) - rowH * 0.3); ctx.lineTo(x, gBot + 14); ctx.stroke(); }
    const r0 = Math.max(2.5, Math.min(7, band * 0.22));
    for (const f of rt.flights) {
      const u = clamp01((t - f.t0) / f.dur) * (n + 1);
      const row = Math.min(n, Math.floor(u));
      const k = u - row;
      let rights = 0;
      for (let i = 0; i < row; i++) rights += f.detail[i];
      const xa = pegX(row, rights) + (row < n ? 0 : 0);
      const next = row < n ? pegX(row + 1, rights + f.detail[row]) : xa;
      const x = xa + (next - xa) * k;
      const ya = row === 0 ? gTop - rowH * 0.6 : pegY(row - 1) + rowH * 0.0;
      const y = ya + (pegY(row) - ya) * (k * k) - Math.sin(k * Math.PI) * rowH * 0.25 - pr - r0;
      ctx.beginPath();
      ctx.arc(x, Math.min(y, gBot), r0, 0, Math.PI * 2);
      ctx.fillStyle = pen.ink(f.outcome >= lo && f.outcome <= hi ? C[2] : C[0]);
      ctx.fill();
    }
  }

  // Probabilidades (barras) e frequências (pontos)
  const th = theory("binomial", c);
  const maxY = Math.max(...th, ...(total ? rt.counts.map((k) => k / total) : [0])) * 1.12;
  const top = tw("bmax", maxY);
  const sy = (v: number) => axisY - (v / top) * (axisY - chartTop);
  for (const v of niceTicks(0, top * 100, 4)) if (v > 0 && v / 100 <= top) gridY(pen, sy(v / 100), x0, x1, `${br(v, 1)}%`);
  const bw = Math.max(3, band * 0.7);
  th.forEach((pk, k) => {
    const hl = k >= lo && k <= hi;
    const col = pen.ink(hl ? C[2] : C[0]);
    const y = sy(tw(`bp${k}`, pk, 0));
    ctx.beginPath();
    ctx.roundRect(xk(k) - bw / 2, y, bw, Math.max(0, axisY - y), [3, 3, 0, 0]);
    ctx.fillStyle = alpha(col, hl ? 0.6 : 0.38);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    if (band > 30 && pk >= 0.001) text(ctx, pct(pk), xk(k), y - 6, { size: 11, color: theme.text2, align: "center" });
    if (band > 14 || k % Math.ceil(14 / band) === 0) text(ctx, String(k), xk(k), axisY + 9, { size: 12, color: theme.plot.label, align: "center", baseline: "top" });
  });
  if (total) {
    ctx.fillStyle = pen.ink(C[7]);
    th.forEach((_, k) => {
      const fr = (rt.counts[k] ?? 0) / total;
      const y = sy(tw(`bf${k}`, fr, 0));
      ctx.beginPath(); ctx.roundRect(xk(k) - bw / 2 - 2, y - 2, bw + 4, 4, 2); ctx.fill();
    });
  }
  if (normal && sd > 0) {
    ctx.strokeStyle = pen.ink(C[4]);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 240; i++) {
      const kx = -0.5 + (i / 240) * (n + 1);
      const y = sy(normalPdf(kx, mu, sd));
      i ? ctx.lineTo(xk(kx), y) : ctx.moveTo(xk(kx), y);
    }
    ctx.stroke();
  }
  // Média
  ctx.strokeStyle = pen.ink(C[1]);
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(xk(mu), chartTop - 8); ctx.lineTo(xk(mu), axisY); ctx.stroke();
  ctx.setLineDash([]);
  pill(ctx, `μ = ${br(mu)}`, xk(mu), chartTop - 18, pen.ink(C[1]), { size: 11.5 });
  axisLine(pen, x0 - 6, x1 + 6, axisY);
  text(ctx, "X = número de sucessos", x1, axisY + 28, { size: 11.5, color: theme.text3, align: "right", baseline: "top" });
  // Legenda
  const lx = 24, ly = h - 16;
  ctx.fillStyle = alpha(pen.ink(C[0]), 0.5); ctx.fillRect(lx, ly - 6, 12, 12);
  text(ctx, "P(X = k)", lx + 18, ly, { size: 11.5, color: theme.text2, baseline: "middle" });
  if (total) { ctx.fillStyle = pen.ink(C[7]); ctx.fillRect(lx + 90, ly - 2, 16, 4); text(ctx, "frequência simulada", lx + 112, ly, { size: 11.5, color: theme.text2, baseline: "middle" }); }
  if (normal) { ctx.fillStyle = pen.ink(C[4]); ctx.fillRect(lx + 250, ly - 1.5, 16, 3); text(ctx, "aproximação normal", lx + 272, ly, { size: 11.5, color: theme.text2, baseline: "middle" }); }
  return {};
}

/* ------------------------------------------------------------------ */
/* Normal                                                              */
/* ------------------------------------------------------------------ */

function drawNormal(pen: Pen, c: SimConfig, rt: Runtime): SimHit {
  const { ctx, w, h, t } = pen;
  const cfg = c.normal;
  const { mu, sigma } = cfg;
  const C = P();
  const unit = cfg.unit ? ` ${cfg.unit}` : "";
  const prob = normalProb(cfg);
  const N = rt.samples.length;
  header(pen, `Normal: μ = ${br(mu)}${unit}, σ = ${br(sigma)}${unit}`, N ? plural(N, "valor sorteado", "valores sorteados") : undefined);
  const x0 = 70, x1 = w - 34, top = 96, axisY = h - 86;
  const vMin = mu - 4 * sigma, vMax = mu + 4 * sigma;
  const sx = (v: number) => x0 + ((v - vMin) / (vMax - vMin)) * (x1 - x0);
  const vx = (px: number) => vMin + ((px - x0) / (x1 - x0)) * (vMax - vMin);
  const peak = normalPdf(mu, mu, sigma);
  const binW = N < 3000 ? sigma / 2 : sigma / 4;
  const bins = new Map<number, number>();
  for (const v of rt.samples) { const b = Math.floor((v - mu) / binW); bins.set(b, (bins.get(b) ?? 0) + 1); }
  const histMax = N ? Math.max(...bins.values()) / (N * binW) : 0;
  const top2 = pen.tw("nmax", Math.max(peak, Math.min(histMax, peak * 1.6)) * 1.1);
  const sy = (d: number) => axisY - (d / top2) * (axisY - top);

  // Regra 68–95–99,7 (faixas e colchetes perto do eixo)
  const rule: [number, string, string][] = [[1, "68,3%", C[2]], [2, "95,4%", C[4]], [3, "99,7%", C[5]]];
  if (cfg.rule) {
    for (const [k, , col] of [...rule].reverse()) {
      const a = sx(mu - k * sigma), b = sx(mu + k * sigma);
      ctx.fillStyle = alpha(pen.ink(col), 0.07);
      ctx.fillRect(a, top - 10, b - a, axisY - top + 10);
    }
  }

  // Histograma das amostras
  if (N) {
    ctx.fillStyle = alpha(pen.ink(C[0]), 0.35);
    ctx.strokeStyle = alpha(pen.ink(C[0]), 0.7);
    ctx.lineWidth = 1;
    for (const [b, cnt] of bins) {
      const a = sx(mu + b * binW), e = sx(mu + (b + 1) * binW);
      if (e < x0 || a > x1) continue;
      const y = sy(cnt / (N * binW));
      ctx.fillRect(a, y, e - a, axisY - y);
      ctx.strokeRect(a + 0.5, y + 0.5, e - a - 1, axisY - y);
    }
  }

  // Região sombreada
  const lo = cfg.region === "acima" ? cfg.a : cfg.region === "abaixo" ? vMin : Math.min(cfg.a, cfg.b);
  const hi = cfg.region === "acima" ? vMax : cfg.region === "abaixo" ? cfg.a : Math.max(cfg.a, cfg.b);
  const regCol = pen.ink(C[3]);
  ctx.beginPath();
  const ra = Math.max(vMin, lo), rb = Math.min(vMax, hi);
  if (rb > ra) {
    ctx.moveTo(sx(ra), axisY);
    for (let i = 0; i <= 120; i++) { const v = ra + ((rb - ra) * i) / 120; ctx.lineTo(sx(v), sy(normalPdf(v, mu, sigma))); }
    ctx.lineTo(sx(rb), axisY);
    ctx.closePath();
    ctx.fillStyle = alpha(regCol, 0.3);
    ctx.fill();
  }
  // Curva
  ctx.strokeStyle = pen.ink(C[1]);
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i <= 300; i++) { const v = vMin + ((vMax - vMin) * i) / 300; const y = sy(normalPdf(v, mu, sigma)); i ? ctx.lineTo(sx(v), y) : ctx.moveTo(sx(v), y); }
  ctx.stroke();

  if (cfg.rule) {
    for (const [k, label, col] of rule) {
      const a = sx(mu - k * sigma), b = sx(mu + k * sigma), y = axisY - 16 - (k - 1) * 26;
      ctx.strokeStyle = pen.ink(col);
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(a, y - 5); ctx.lineTo(a, y); ctx.lineTo(b, y); ctx.lineTo(b, y - 5); ctx.stroke();
      pill(ctx, `μ ± ${k}σ: ${label}`, (a + b) / 2, y, pen.ink(col), { size: 11 });
    }
  }

  // Amostras caindo
  for (const f of rt.flights) {
    const u = clamp01((t - f.t0) / f.dur);
    const v = f.detail[0];
    if (v < vMin || v > vMax) continue;
    ctx.beginPath();
    ctx.arc(sx(v), top + (axisY - top) * (u * u) - 4, 4, 0, Math.PI * 2);
    ctx.fillStyle = pen.ink(inRegion(cfg, v) ? C[3] : C[0]);
    ctx.fill();
  }

  // Eixo com μ + kσ e escala z
  axisLine(pen, x0 - 6, x1 + 6, axisY);
  for (let k = -3; k <= 3; k++) {
    const x = sx(mu + k * sigma);
    ctx.strokeStyle = theme.plot.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x, axisY); ctx.lineTo(x, axisY + 5); ctx.stroke();
    text(ctx, br(mu + k * sigma, 2), x, axisY + 10, { size: 12, color: theme.plot.label, align: "center", baseline: "top" });
    text(ctx, k === 0 ? "z = 0" : `${k > 0 ? "+" : "−"}${Math.abs(k)}σ`, x, axisY + 28, { size: 11, color: theme.text3, align: "center", baseline: "top" });
  }
  if (cfg.unit) text(ctx, cfg.unit, x1 + 6, axisY + 46, { size: 11.5, color: theme.text3, align: "right", baseline: "top" });

  // Limites a e b (arrastáveis)
  const z = (v: number) => (v - mu) / sigma;
  const handle = (v: number, name: string) => {
    const x = sx(Math.max(vMin, Math.min(vMax, v)));
    ctx.strokeStyle = regCol;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, top - 4); ctx.lineTo(x, axisY); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, axisY, 7, 0, Math.PI * 2); ctx.fillStyle = regCol; ctx.fill();
    pill(ctx, `${name} = ${br(v)}  (z = ${br(z(v))})`, x, axisY + 60, regCol, { size: 12 });
  };
  handle(cfg.a, "a");
  if (cfg.region === "entre") handle(cfg.b, "b");
  const mid = cfg.region === "entre" ? (cfg.a + cfg.b) / 2 : cfg.region === "abaixo" ? Math.max(vMin + sigma * 0.6, (vMin + cfg.a) / 2 + sigma * 0.6) : Math.min(vMax - sigma * 0.6, (vMax + cfg.a) / 2 - sigma * 0.6);
  const label = cfg.region === "entre" ? `P(${br(Math.min(cfg.a, cfg.b))} ≤ X ≤ ${br(Math.max(cfg.a, cfg.b))})` : cfg.region === "abaixo" ? `P(X ≤ ${br(cfg.a)})` : `P(X ≥ ${br(cfg.a)})`;
  pill(ctx, `${label} = ${pct(prob, 2)}`, Math.max(x0 + 120, Math.min(x1 - 120, sx(mid))), sy(peak * 0.42), regCol, { size: 14, solid: true });
  if (N) {
    const inside = rt.samples.filter((v) => inRegion(cfg, v)).length;
    text(ctx, `Na amostra: ${pct(inside / N, 1)} dos valores caíram na região`, w - 30, 54, { size: 12.5, color: theme.text2, align: "right" });
  }
  return { normal: { ax: sx(cfg.a), bx: cfg.region === "entre" ? sx(cfg.b) : null, axisY, vx } };
}

export type { Flight };
