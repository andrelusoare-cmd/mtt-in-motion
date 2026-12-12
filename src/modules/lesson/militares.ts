/**
 * Banco de questões dos vestibulares militares (ITA, IME, AFA e Escola Naval).
 *
 * Cada questão guarda o enunciado oficial (com a fonte citada), as alternativas,
 * a resposta e uma resolução escrita para o app, em passos com cenas das abas
 * (Funções, Resolver, Álgebra e cálculo, Geometria espacial...). A biblioteca do
 * modo aula transforma a questão num roteiro (`questionLesson`) ou junta várias
 * num simulado (`simulado`).
 *
 * Direitos: o enunciado é reproduzido fielmente da prova, com a fonte. Resoluções,
 * dicas e figuras são próprias do app (nada copiado de resoluções de cursinhos).
 */
import { theme } from "../../theme/tokens";
import type { SolutionScript } from "../solver/script";
import { space } from "./bank";
import type { Area } from "./exercises";
import type { Lesson, Step, Theme } from "./lessons";
import type { Scene } from "./scene";
import * as ITA_2022 from "./provas/ita2022";
import * as ITA_2023 from "./provas/ita2023";
import * as ITA_2024 from "./provas/ita2024";
import * as ITA_2025 from "./provas/ita2025";
import * as ITA_2026 from "./provas/ita2026";
import * as ITA_2027 from "./provas/ita2027";
import * as ITA_2020 from "./provas/ita2020";
import * as ITA_2019 from "./provas/ita2019";
import * as ITA_2018 from "./provas/ita2018";
import * as ITA_2017 from "./provas/ita2017";
import * as ITA_2016 from "./provas/ita2016";
import * as ITA_2015 from "./provas/ita2015";
import * as ITA_2014 from "./provas/ita2014";
import * as ITA_2013 from "./provas/ita2013";
import * as ITA_2012 from "./provas/ita2012";
import * as ITA_2011 from "./provas/ita2011";
import * as ITA_2010 from "./provas/ita2010";
import * as ITA_2009 from "./provas/ita2009";
import * as ITA_2008 from "./provas/ita2008";
import * as ITA_2007 from "./provas/ita2007";
import * as ITA_2006 from "./provas/ita2006";
import * as ITA_2005 from "./provas/ita2005";
import * as ITA_2004 from "./provas/ita2004";
import * as ITA_2003 from "./provas/ita2003";
import * as ITA_2002 from "./provas/ita2002";
import * as ITA_2001 from "./provas/ita2001";

export type Exam = "ITA" | "IME" | "AFA" | "EN";
export const EXAMS: { id: Exam; name: string }[] = [
  { id: "ITA", name: "Instituto Tecnológico de Aeronáutica" },
  { id: "IME", name: "Instituto Militar de Engenharia" },
  { id: "AFA", name: "Academia da Força Aérea" },
  { id: "EN", name: "Escola Naval" },
];

/** Aba do app usada na resolução. */
export type Tool = "functions" | "geometry" | "solver" | "solids" | "space" | "stats" | "calc";
export const TOOL_LABEL: Record<Tool, string> = {
  functions: "Funções", geometry: "Geometria plana", solver: "Resolver", solids: "Sólidos 3D",
  space: "Geometria espacial", stats: "Estatística", calc: "Álgebra e cálculo",
};

/** Prova de onde as questões saíram. */
export interface ExamSource {
  id: string;
  exam: Exam;
  year: number;
  phase: string;
  /** Onde o enunciado foi conferido. */
  url: string;
  /** De onde veio a resposta: o gabarito oficial ou a resolução feita para o app. */
  answers: "oficial" | "resolucao";
}

export interface ExamQuestion {
  /** Único no banco, ex.: "ita-2021-1-43". */
  id: string;
  source: string;
  number: number;
  subject: "matematica" | "fisica";
  theme: Theme;
  /** Assunto em poucas palavras, ex.: "Triângulo inscrito na circunferência". */
  topic: string;
  /** 1 (direta) a 5 (muito difícil), na avaliação do app. */
  difficulty: 1 | 2 | 3 | 4 | 5;
  kind: "objetiva" | "discursiva";
  /** Enunciado oficial, um parágrafo por item ($...$ para fórmulas). */
  statement: string[];
  /** Alternativas (vazio nas discursivas). */
  options: string[];
  /** Índice da alternativa certa (0 = A); nas discursivas, -1. */
  correct: number;
  /** Discursivas: resultado final em LaTeX, mostrado com a resolução. */
  answerTex?: string;
  hint: string;
  /** Resolução curta, mostrada depois da resposta. */
  solution: string[];
  /** Figura do enunciado (opcional). */
  scene?: Scene;
  /** Figura da resolução curta (opcional), mostrada só depois do enunciado. */
  solutionScene?: Scene;
  /** Resolução detalhada, passo a passo, com cenas. */
  steps?: Step[];
  /** Resolução animada no Resolver: vira passos do roteiro, um por passo do Resolver. */
  solver?: SolutionScript;
  tools: Tool[];
}

const letter = (i: number) => String.fromCharCode(65 + i);
const view = (cx: number, cy: number, scale = 50) => ({ cx, cy, scale });
const fn = (expressions: string[], v?: { cx: number; cy: number; scale: number }, params?: Record<string, number | { value: number; min?: number; max?: number; step?: number; playing?: boolean }>): Scene =>
  ({ module: "functions", expressions, ...(v ? { view: v } : {}), ...(params ? { params } : {}) });
const solverAt = (script: SolutionScript, step: number): Scene => ({ module: "solver", snapshot: { script, step } });
const P = theme.palette;

/* ================================================================== */
/* Provas                                                              */
/* ================================================================== */

export const SOURCES: ExamSource[] = [
  ITA_2027.SOURCE,
  ITA_2026.SOURCE,
  ITA_2025.SOURCE,
  ITA_2024.SOURCE,
  ITA_2023.SOURCE,
  ITA_2022.SOURCE,
  {
    id: "ita-2021-1", exam: "ITA", year: 2021, phase: "1ª fase",
    url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2021/1fase/ita2021_1fase_prova.pdf",
    answers: "resolucao",
  },
  ITA_2020.SOURCE,
  ITA_2019.SOURCE,
  ITA_2018.SOURCE,
  ITA_2017.SOURCE,
  ITA_2016.SOURCE,
  ITA_2015.SOURCE,
  ITA_2014.SOURCE,
  ITA_2013.SOURCE,
  ITA_2012.SOURCE,
  ITA_2011.SOURCE,
  ITA_2010.SOURCE,
  ITA_2009.SOURCE,
  ITA_2008.SOURCE,
  ITA_2007.SOURCE,
  ITA_2006.SOURCE,
  ITA_2005.SOURCE,
  ITA_2004.SOURCE,
  ITA_2003.SOURCE,
  ITA_2002.SOURCE,
  ITA_2001.SOURCE,
];

export const sourceOf = (q: ExamQuestion) => SOURCES.find((s) => s.id === q.source)!;
export const sourceLabel = (s: ExamSource) => `${s.exam} ${s.year} · ${s.phase}`;
export const citation = (q: ExamQuestion) => `${sourceLabel(sourceOf(q))} · Questão ${q.number}`;

/* ================================================================== */
/* ITA 2021, 1ª fase (questões 41 a 55)                               */
/* ================================================================== */

const ita21 = (number: number) => ({ id: `ita-2021-1-${number}`, source: "ita-2021-1", number, subject: "matematica" as const, kind: "objetiva" as const });

/* ---------- Questão 43: triângulo isósceles inscrito ---------- */

const q43Script: SolutionScript = {
  version: 1,
  title: "Triângulo isósceles inscrito",
  source: "ITA 2021 · Questão 43",
  statement: "Circunferência de centro $O = (5, 0)$ passando por $P = (4, 2\\sqrt2)$ e $Q = (8, 0)$. O triângulo $PQR$ é isósceles de base $PQ$ e $R$ está no primeiro quadrante. Calcule a área.",
  objects: [
    { id: "O", type: "point", x: 5, y: 0, color: 7 },
    { id: "Q", type: "point", x: 8, y: 0 },
    { id: "P", type: "point", x: 4, y: "2*sqrt(2)" },
    { id: "c", type: "circle", center: "O", r: 3, color: 7, label: "" },
    { id: "PQ", type: "segment", a: "P", b: "Q", color: 0, label: "" },
    { id: "OQ", type: "segment", a: "O", b: "Q", color: 4, label: "3" },
    { id: "OP", type: "segment", a: "O", b: "P", color: 4, label: "3" },
    { id: "med", type: "perpBisector", a: "P", b: "Q", color: 2, dashed: true, label: "" },
    { id: "M", type: "midpoint", of: ["P", "Q"], color: 2 },
    { id: "R", type: "polar", center: "O", r: 3, deg: "atan(sqrt(2))*180/pi", color: 1 },
    { id: "R2", type: "polar", center: "O", r: 3, deg: "180 + atan(sqrt(2))*180/pi", color: 3, label: "R'" },
    { id: "PR", type: "segment", a: "P", b: "R", color: 1, label: "" },
    { id: "QR", type: "segment", a: "Q", b: "R", color: 1, label: "" },
    { id: "tk", type: "ticks", segments: ["PR", "QR"], color: 1 },
    { id: "tri", type: "polygon", points: ["P", "Q", "R"], color: 1, fill: true, label: "" },
    { id: "OM", type: "segment", a: "O", b: "M", color: 5, label: "√3" },
    { id: "MR", type: "segment", a: "M", b: "R", color: 1, label: "h" },
  ],
  steps: [
    {
      title: "O raio",
      text: [
        "$Q = (8, 0)$ está na circunferência de centro $O = (5, 0)$, então o raio é $OQ = 3$.",
        "Conferindo com $P$: $OP = \\sqrt{(4-5)^2 + (2\\sqrt2)^2} = \\sqrt{1 + 8} = 3$.",
      ],
      formula: "OP = \\sqrt{1+8} = 3",
      show: ["OQ", "OP"],
      focus: ["OQ", "OP", "c"],
      checks: [{ expr: "dist(O,P)", equals: "3", label: "$OP = 3$" }],
    },
    {
      title: "Onde fica o vértice R",
      text: [
        "Com base $PQ$, o vértice $R$ é equidistante de $P$ e $Q$: ele está na **mediatriz** de $PQ$.",
        "A mediatriz de uma corda passa pelo centro $O$. Ela corta a circunferência em dois pontos: $R$, no primeiro quadrante, e $R'$, no quarto.",
      ],
      show: ["med", "M", "R", "R2"],
      focus: ["med", "R", "R2", "M"],
      checks: [{ expr: "dist(O,R)", equals: "3", label: "$R$ está na circunferência" }],
    },
    {
      title: "Base e distância do centro à corda",
      text: [
        "$PQ = \\sqrt{(8-4)^2 + (0 - 2\\sqrt2)^2} = \\sqrt{16 + 8} = 2\\sqrt6$.",
        "O ponto médio é $M = (6, \\sqrt2)$, então $OM = \\sqrt{1^2 + (\\sqrt2)^2} = \\sqrt3$.",
      ],
      formula: "PQ = 2\\sqrt6 \\qquad OM = \\sqrt3",
      show: ["OM"],
      focus: ["PQ", "OM", "M"],
      checks: [
        { expr: "dist(P,Q)", equals: "2*sqrt(6)", label: "$PQ = 2\\sqrt6$" },
        { expr: "dist(O,M)", equals: "sqrt(3)", label: "$OM = \\sqrt3$" },
      ],
    },
    {
      title: "A altura",
      text: [
        "$R$ fica do mesmo lado de $M$ em relação a $O$, então a altura é o raio menos $OM$: $h = MR = 3 - \\sqrt3$.",
        "Cuidado com a armadilha: $R'$ daria $h = 3 + \\sqrt3$, que leva à alternativa D. Por isso o enunciado diz que $R$ está no primeiro quadrante.",
      ],
      formula: "h = 3 - \\sqrt3",
      show: ["PR", "QR", "tk", "MR"],
      hide: ["R2"],
      focus: ["MR", "PR", "QR"],
      checks: [{ expr: "dist(M,R)", equals: "3 - sqrt(3)", label: "$h = 3 - \\sqrt3$" }],
    },
    {
      title: "A área",
      text: ["$S = \\dfrac{1}{2} \\cdot PQ \\cdot h = \\dfrac{1}{2} \\cdot 2\\sqrt6 \\cdot (3 - \\sqrt3) = \\sqrt6\\,(3 - \\sqrt3)$."],
      formula: "S = \\sqrt6\\,(3-\\sqrt3)",
      show: ["tri"],
      focus: ["tri"],
      checks: [{ expr: "area(P,Q,R)", equals: "sqrt(6)*(3 - sqrt(3))", label: "$S = \\sqrt6(3-\\sqrt3)$" }],
    },
  ],
  answer: { text: "Alternativa **E**: $\\sqrt6\\,(3 - \\sqrt3)$", check: { expr: "area(P,Q,R)", equals: "sqrt(6)*(3 - sqrt(3))" } },
};

/* ---------- Questão 45: raio da inscrita ---------- */

const q45Script: SolutionScript = {
  version: 1,
  title: "Raio da circunferência inscrita",
  source: "ITA 2021 · Questão 45",
  statement: "Triângulo $ABC$ com $AB = 14$, $\\cos \\hat A = \\tfrac35$ e $\\cos \\hat B = \\tfrac{5}{13}$. Calcule o raio da circunferência inscrita.",
  objects: [
    { id: "A", type: "point", x: 0, y: 0 },
    { id: "B", type: "point", x: 14, y: 0 },
    { id: "C", type: "point", x: 9, y: 12 },
    { id: "tri", type: "polygon", points: ["A", "B", "C"], color: 0, label: "" },
    { id: "mAB", type: "measure", a: "A", b: "B", text: "14", color: 7 },
    { id: "angA", type: "angle", a: "B", vertex: "A", c: "C", color: 3, show: "none" },
    { id: "angB", type: "angle", a: "C", vertex: "B", c: "A", color: 3, show: "none" },
    { id: "AB", type: "line", a: "A", b: "B", color: 7, dashed: true },
    { id: "H", type: "foot", from: "C", to: "AB", color: 2 },
    { id: "CH", type: "segment", a: "C", b: "H", color: 2, dashed: true, label: "h" },
    { id: "angH", type: "angle", a: "C", vertex: "H", c: "B", color: 2, show: "none" },
    { id: "mAC", type: "measure", a: "C", b: "A", text: "15", color: 5 },
    { id: "mBC", type: "measure", a: "B", b: "C", text: "13", color: 5 },
    { id: "I", type: "center", of: ["A", "B", "C"], kind: "incenter", color: 4 },
    { id: "inc", type: "incircle", of: ["A", "B", "C"], color: 4, label: "" },
    { id: "D", type: "foot", from: "I", to: "AB", color: 4, label: "" },
    { id: "ID", type: "segment", a: "I", b: "D", color: 4, label: "r" },
  ],
  steps: [
    {
      title: "Os senos",
      text: [
        "Os ângulos $\\hat A$ e $\\hat B$ são agudos (cossenos positivos). Pela relação fundamental:",
        "$\\sin \\hat A = \\sqrt{1 - \\tfrac{9}{25}} = \\tfrac45$ e $\\sin \\hat B = \\sqrt{1 - \\tfrac{25}{169}} = \\tfrac{12}{13}$.",
        "Repare nos triângulos pitagóricos 3-4-5 e 5-12-13: é o sinal de que os lados vão sair inteiros.",
      ],
      formula: "\\sin\\hat A = \\tfrac45 \\qquad \\sin\\hat B = \\tfrac{12}{13}",
      show: ["angA", "angB"],
      focus: ["angA", "angB", "mAB"],
      checks: [
        { expr: "angle(B,A,C)", equals: "acos(3/5)*180/pi", label: "$\\cos\\hat A = \\tfrac35$" },
        { expr: "angle(C,B,A)", equals: "acos(5/13)*180/pi", label: "$\\cos\\hat B = \\tfrac{5}{13}$" },
      ],
    },
    {
      title: "A altura relativa a AB",
      text: [
        "Seja $h = CH$ a altura. Nos triângulos retângulos $AHC$ e $BHC$: $AH = h \\cdot \\cot \\hat A = \\tfrac34 h$ e $HB = h \\cdot \\cot \\hat B = \\tfrac{5}{12} h$.",
        "Como $AH + HB = 14$: $\\tfrac34 h + \\tfrac{5}{12} h = \\tfrac{14}{12} h = 14$, logo $h = 12$.",
      ],
      formula: "\\tfrac34 h + \\tfrac{5}{12} h = 14 \\Rightarrow h = 12",
      show: ["AB", "H", "CH", "angH"],
      focus: ["CH", "angA", "angB"],
      checks: [{ expr: "dist(C,H)", equals: "12", label: "$h = 12$" }],
    },
    {
      title: "Os outros lados",
      text: [
        "$AC = \\dfrac{h}{\\sin \\hat A} = \\dfrac{12}{4/5} = 15$ e $BC = \\dfrac{h}{\\sin \\hat B} = \\dfrac{12}{12/13} = 13$.",
        "É o famoso triângulo **13, 14, 15**.",
      ],
      formula: "AC = 15 \\qquad BC = 13",
      show: ["mAC", "mBC"],
      focus: ["mAC", "mBC", "tri"],
      checks: [
        { expr: "dist(A,C)", equals: "15", label: "$AC = 15$" },
        { expr: "dist(B,C)", equals: "13", label: "$BC = 13$" },
      ],
    },
    {
      title: "Área e raio da inscrita",
      text: [
        "Área: $S = \\tfrac12 \\cdot 14 \\cdot 12 = 84$. Semiperímetro: $p = \\tfrac{13 + 14 + 15}{2} = 21$.",
        "Como $S = p \\cdot r$: $r = \\tfrac{84}{21} = 4$.",
      ],
      formula: "r = \\frac{S}{p} = \\frac{84}{21} = 4",
      show: ["I", "inc", "D", "ID"],
      hide: ["CH", "angH", "H", "AB"],
      focus: ["inc", "ID"],
      checks: [
        { expr: "area(A,B,C)", equals: "84", label: "$S = 84$" },
        { expr: "radius(inc)", equals: "4", label: "$r = 4$" },
      ],
    },
  ],
  answer: { text: "Alternativa **D**: $r = 4$", check: { expr: "radius(inc)", equals: "4" } },
};

/* ---------- Questão 50: quadriláteros e diagonais ---------- */

const q50Script: SolutionScript = {
  version: 1,
  title: "Diagonais de quadriláteros",
  source: "ITA 2021 · Questão 50",
  statement: "Analisar três afirmações sobre as diagonais de um quadrilátero convexo $ABCD$.",
  objects: [
    { id: "A", type: "point", x: 0, y: 3, free: true },
    { id: "B", type: "point", x: -2, y: 0, free: true },
    { id: "C", type: "point", x: 0, y: -1, free: true },
    { id: "D", type: "point", x: 2, y: 0, free: true },
    { id: "quad", type: "polygon", points: ["A", "B", "C", "D"], color: 0, label: "" },
    { id: "AC", type: "segment", a: "A", b: "C", color: 2, label: "" },
    { id: "BD", type: "segment", a: "B", b: "D", color: 2, label: "" },
    { id: "E", type: "intersection", of: ["AC", "BD"], color: 7, label: "E" },
    { id: "ang", type: "angle", a: "D", vertex: "E", c: "A", color: 2, show: "none" },
    { id: "mAC", type: "measure", a: "A", b: "C", text: "4", color: 2 },
    { id: "mBD", type: "measure", a: "B", b: "D", text: "4", color: 2 },
    { id: "AB", type: "segment", a: "A", b: "B", color: 1, label: "" },
    { id: "BC", type: "segment", a: "B", b: "C", color: 3, label: "" },
    { id: "W", type: "point", x: 6, y: 2 },
    { id: "X", type: "point", x: 12, y: 2 },
    { id: "Y", type: "point", x: 12, y: -2 },
    { id: "Z", type: "point", x: 6, y: -2 },
    { id: "rect", type: "polygon", points: ["W", "X", "Y", "Z"], color: 4, label: "" },
    { id: "WY", type: "segment", a: "W", b: "Y", color: 4, label: "" },
    { id: "XZ", type: "segment", a: "X", b: "Z", color: 4, label: "" },
    { id: "K", type: "intersection", of: ["WY", "XZ"], color: 5, label: "K" },
    { id: "circ", type: "circle", center: "K", through: "W", color: 5, label: "" },
    { id: "angW", type: "angle", a: "X", vertex: "W", c: "Z", color: 5, show: "none" },
  ],
  steps: [
    {
      title: "I: diagonais iguais e perpendiculares",
      text: [
        "A figura é um contraexemplo: $AC = BD = 4$ e as diagonais se cortam em ângulo reto, mas $AB \\neq BC$.",
        "Para ser losango, as diagonais também precisariam se cortar **ao meio**. A afirmação I é **falsa**.",
      ],
      show: ["AC", "BD", "E", "ang", "mAC", "mBD", "AB", "BC"],
      focus: ["AC", "BD", "AB", "BC"],
      checks: [
        { expr: "angle(D,E,A)", equals: "90", label: "diagonais perpendiculares" },
        { expr: "dist(A,B)", equals: "sqrt(13)", label: "$AB = \\sqrt{13}$" },
        { expr: "dist(B,C)", equals: "sqrt(5)", label: "$BC = \\sqrt5$" },
      ],
    },
    {
      title: "II: quatro triângulos de mesma área",
      text: [
        "Sejam $E$ o encontro das diagonais, $AE = p$, $EC = q$, $BE = m$, $ED = n$ e $\\theta$ o ângulo entre elas. As áreas dos quatro triângulos são $\\tfrac12 pm\\sin\\theta$, $\\tfrac12 pn\\sin\\theta$, $\\tfrac12 qn\\sin\\theta$ e $\\tfrac12 qm\\sin\\theta$.",
        "Iguais: $pm = pn \\Rightarrow m = n$ e $pn = qn \\Rightarrow p = q$. As diagonais se cortam ao meio, então $ABCD$ é paralelogramo. A afirmação II é **verdadeira**.",
        "Arraste os vértices: só quando $E$ é ponto médio das duas diagonais as quatro áreas ficam iguais.",
      ],
      focus: ["AC", "BD", "E"],
    },
    {
      title: "III: diagonais pelo centro do círculo",
      text: [
        "Se $K$, o encontro das diagonais, é o centro do círculo circunscrito, cada diagonal liga dois pontos do círculo passando pelo centro: as duas são **diâmetros**.",
        "Então são iguais e se cortam ao meio, o que faz de $WXYZ$ um retângulo (cada ângulo também está inscrito numa semicircunferência, logo é reto). A afirmação III é **verdadeira**.",
      ],
      show: ["W", "X", "Y", "Z", "rect", "WY", "XZ", "K", "circ", "angW"],
      focus: ["rect", "circ", "WY", "XZ"],
      checks: [{ expr: "angle(X,W,Z)", equals: "90", label: "ângulo reto em $W$" }],
    },
  ],
  answer: { text: "Alternativa **E**: apenas II e III." },
};

/* ---------- Questão 54: triângulo equilátero no plano complexo ---------- */

const q54Script: SolutionScript = {
  version: 1,
  title: "Triângulo equilátero no plano complexo",
  source: "ITA 2021 · Questão 54",
  statement: "Os afixos de $4$, $z + 2$ e $z^2$ formam um triângulo equilátero. Calcule o lado.",
  objects: [
    { id: "O", type: "point", x: 0, y: 0, color: 7, label: "0" },
    { id: "V", type: "point", x: 4, y: 0, label: "4" },
    { id: "unit", type: "circle", center: "O", r: 1, color: 7, dashed: true, label: "" },
    { id: "W", type: "point", x: 0.5, y: "sqrt(3)/2", color: 2, label: "z + 2" },
    { id: "Zp", type: "point", x: -1.5, y: "sqrt(3)/2", color: 3, label: "z" },
    { id: "Z2", type: "point", x: 1.5, y: "-3*sqrt(3)/2", color: 1, label: "z²" },
    { id: "ang60", type: "angle", a: "V", vertex: "O", c: "W", color: 2 },
    { id: "VW", type: "segment", a: "V", b: "W", color: 0, label: "" },
    { id: "VZ", type: "segment", a: "V", b: "Z2", color: 0, label: "" },
    { id: "WZ", type: "segment", a: "W", b: "Z2", color: 0, label: "" },
    { id: "tri", type: "polygon", points: ["V", "W", "Z2"], color: 0, fill: true, label: "" },
    { id: "tk", type: "ticks", segments: ["VW", "VZ", "WZ"], color: 0 },
    { id: "mVW", type: "measure", a: "V", b: "W", text: "√13", color: 5 },
  ],
  steps: [
    {
      title: "Equilátero é rotação de 60°",
      text: [
        "Num triângulo equilátero, girando um lado de $60^\\circ$ em torno de um vértice obtemos o outro lado. Com vértice em $4$ e $\\omega = \\cos 60^\\circ \\pm i \\sin 60^\\circ$:",
        "$z^2 - 4 = \\omega\\,\\big((z + 2) - 4\\big) = \\omega\\,(z - 2)$.",
      ],
      formula: "z^2 - 4 = \\omega\\,(z - 2)",
      focus: ["V"],
    },
    {
      title: "Fatorando",
      text: [
        "$z^2 - 4 = (z - 2)(z + 2)$. Se $z = 2$, os três pontos coincidem em $4$ e não há triângulo; então podemos dividir por $z - 2$:",
        "$z + 2 = \\omega$. O ponto $z + 2$ está no círculo unitário, a $60^\\circ$ do eixo real.",
      ],
      formula: "z + 2 = \\omega = \\tfrac12 \\pm \\tfrac{\\sqrt3}{2}\\,i",
      show: ["unit", "W", "ang60", "Zp"],
      focus: ["unit", "W", "ang60"],
      checks: [{ expr: "dist(O,W)", equals: "1", label: "$|z + 2| = 1$" }],
    },
    {
      title: "O lado",
      text: [
        "O lado é a distância de $4$ a $z + 2 = \\omega$: $|\\omega - 4|^2 = \\left(\\tfrac12 - 4\\right)^2 + \\tfrac34 = \\tfrac{49}{4} + \\tfrac34 = 13$.",
        "Na figura, $z^2 = \\left(-\\tfrac32 + \\tfrac{\\sqrt3}{2} i\\right)^2 = \\tfrac32 - \\tfrac{3\\sqrt3}{2} i$ fecha o triângulo equilátero de lado $\\sqrt{13}$.",
      ],
      formula: "\\ell = |\\omega - 4| = \\sqrt{13}",
      show: ["Z2", "VW", "VZ", "WZ", "tri", "tk", "mVW"],
      focus: ["tri", "mVW"],
      checks: [
        { expr: "dist(V,W)", equals: "sqrt(13)", label: "$\\ell = \\sqrt{13}$" },
        { expr: "dist(W,Z2)", equals: "sqrt(13)", label: "os três lados iguais" },
      ],
    },
  ],
  answer: { text: "Alternativa **E**: $\\sqrt{13}$", check: { expr: "dist(V,Z2)", equals: "sqrt(13)" } },
};

const ITA_2021: ExamQuestion[] = [
  {
    ...ita21(41), theme: "algebra", topic: "Matrizes simétricas e antissimétricas", difficulty: 3, tools: [],
    statement: [
      "Sejam $A$ e $B$ matrizes quadradas de ordem ímpar. Suponha que $A$ é simétrica e que $B$ é antissimétrica. Considere as seguintes afirmações:",
      "**I.** $(A + B)^2 = A^2 + 2AB + B^2$.",
      "**II.** $A$ comuta com qualquer matriz simétrica.",
      "**III.** $B$ comuta com qualquer matriz antissimétrica.",
      "**IV.** $\\det(AB) = 0$.",
      "É(são) VERDADEIRA(S):",
    ],
    options: ["nenhuma.", "apenas I.", "apenas III.", "apenas IV.", "apenas II e IV."],
    correct: 3,
    hint: "Para a IV, compare $\\det B$ com $\\det(B^T)$ quando $B^T = -B$ e a ordem $n$ é ímpar.",
    solution: [
      "I, II e III dependem de comutatividade, que não vale em geral: $(A+B)^2 = A^2 + AB + BA + B^2$, e há matrizes simétricas (ou antissimétricas) que não comutam entre si.",
      "IV: $\\det B = \\det(B^T) = \\det(-B) = (-1)^n \\det B = -\\det B$ (com $n$ ímpar), então $\\det B = 0$ e $\\det(AB) = \\det A \\cdot \\det B = 0$. Só a IV é verdadeira.",
    ],
    steps: [
      {
        title: "Por que I, II e III falham",
        text: [
          "$(A + B)^2 = A^2 + AB + BA + B^2$. Só vira $A^2 + 2AB + B^2$ se $AB = BA$, o que não é garantido.",
          "Contraexemplo para II (ordem 3): $A = \\mathrm{diag}(1, 2, 3)$ é simétrica e não comuta com a simétrica que tem 1 nas posições $(1,2)$ e $(2,1)$ e zero no resto.",
          "Para III, as antissimétricas de ordem 3 representam o produto vetorial, que não é comutativo: $[\\vec u]_\\times [\\vec v]_\\times \\neq [\\vec v]_\\times [\\vec u]_\\times$ em geral.",
        ],
      },
      {
        title: "Por que IV é verdadeira",
        text: [
          "Transpor não muda o determinante, e trocar o sinal de todas as $n$ linhas multiplica o determinante por $(-1)^n$.",
          "$\\det B = \\det(B^T) = \\det(-B) = (-1)^n \\det B$. Com $n$ ímpar: $\\det B = -\\det B$, logo $\\det B = 0$.",
          "Então $\\det(AB) = \\det A \\cdot \\det B = 0$. Resposta: **D** (apenas IV).",
        ],
        note: "Esta questão ainda não tem animação: o app mostra matrizes 2×2, e aqui a ordem é ímpar.",
      },
    ],
  },
  {
    ...ita21(42), theme: "funcoes", topic: "Inequação exponencial com base variável", difficulty: 3, tools: ["functions"],
    statement: [
      "Seja $S \\subset \\mathbb{R}$ o conjunto solução da inequação $\\left(x^2 + x + 1\\right)^{2x^2 - x - 1} \\le 1$. Podemos afirmar que:",
    ],
    options: ["$S = [-1, 1]$.", "$S = \\left[-1, -\\tfrac12\\right]$.", "$S = [0, 1]$.", "$S = \\left[-1, -\\tfrac12\\right] \\cup [0, 1]$.", "$S$ é o conjunto vazio."],
    correct: 3,
    hint: "A base $x^2 + x + 1$ é sempre positiva. Separe os casos base maior que 1, igual a 1 e menor que 1.",
    solution: [
      "A base $b = x^2 + x + 1$ é sempre positiva. Se $b > 1$ ($x < -1$ ou $x > 0$), precisamos do expoente $\\le 0$: $-\\tfrac12 \\le x \\le 1$, o que dá $0 < x \\le 1$.",
      "Se $0 < b < 1$ ($-1 < x < 0$), precisamos do expoente $\\ge 0$: $x \\le -\\tfrac12$ ou $x \\ge 1$, o que dá $-1 < x \\le -\\tfrac12$. Se $b = 1$ ($x = 0$ ou $x = -1$), vale a igualdade.",
      "$S = \\left[-1, -\\tfrac12\\right] \\cup [0, 1]$.",
    ],
    steps: [
      {
        title: "A base e o expoente",
        text: [
          "Em azul, a base $b(x) = x^2 + x + 1$. Ela é sempre positiva ($\\Delta < 0$) e fica **abaixo de 1** só entre $-1$ e $0$.",
          "Em verde, o expoente $e(x) = 2x^2 - x - 1 = (2x + 1)(x - 1)$, negativo só entre $-\\tfrac12$ e $1$.",
        ],
        scene: fn(["y = x² + x + 1", "y = 2x² - x - 1", "y = 1"], view(0, 0.5, 110)),
      },
      {
        title: "A regra dos sinais",
        text: [
          "Com base maior que 1, a potência é $\\le 1$ quando o expoente é $\\le 0$. Com base entre 0 e 1, é o contrário: precisa do expoente $\\ge 0$.",
          "Base $> 1$ e expoente $\\le 0$: $0 < x \\le 1$. Base $< 1$ e expoente $\\ge 0$: $-1 < x \\le -\\tfrac12$. Base $= 1$: $x = -1$ e $x = 0$ também servem.",
        ],
        scene: fn(["y = x² + x + 1", "y = 2x² - x - 1", "y = 1"], view(0, 0.5, 110)),
      },
      {
        title: "Conferindo no gráfico",
        text: [
          "O gráfico de $\\left(x^2 + x + 1\\right)^{2x^2 - x - 1}$ fica abaixo da reta $y = 1$ exatamente em $\\left[-1, -\\tfrac12\\right] \\cup [0, 1]$.",
          "Resposta: **D**.",
        ],
        scene: fn(["y = (x² + x + 1)^(2x² - x - 1)", "y = 1"], view(0, 1, 110)),
      },
    ],
  },
  {
    ...ita21(43), theme: "analitica", topic: "Triângulo isósceles inscrito na circunferência", difficulty: 2, tools: ["solver"],
    statement: [
      "Os vértices da base de um triângulo isóceles $PQR$, inscrito numa circunferência de centro $O = (5, 0)$, são $P = (4, 2\\sqrt2)$ e $Q = (8, 0)$. Se o vértice $R$ pertence ao primeiro quadrante, então a área do triângulo $PQR$ é igual a:",
    ],
    options: ["$\\sqrt2\\,(3 - \\sqrt3)$.", "$\\sqrt3\\,(3 + \\sqrt3)$.", "$\\sqrt3\\,(3 - \\sqrt3)$.", "$\\sqrt6\\,(3 + \\sqrt3)$.", "$\\sqrt6\\,(3 - \\sqrt3)$."],
    correct: 4,
    hint: "O vértice oposto à base está na mediatriz de $PQ$, que passa pelo centro $O$.",
    solution: [
      "Raio $OQ = 3$. $R$ está na mediatriz de $PQ$, que passa por $O$. Com $PQ = 2\\sqrt6$ e $OM = \\sqrt3$ ($M$ ponto médio de $PQ$), a altura é $h = 3 - \\sqrt3$ (o outro ponto, no 4º quadrante, daria $3 + \\sqrt3$).",
      "$S = \\tfrac12 \\cdot 2\\sqrt6 \\cdot (3 - \\sqrt3) = \\sqrt6\\,(3 - \\sqrt3)$.",
    ],
    solver: q43Script,
  },
  {
    ...ita21(44), theme: "analitica", topic: "Elipse e retângulo circunscrito", difficulty: 2, tools: ["functions"],
    statement: [
      "Considere a curva plana definida pela equação $9x^2 + 4y^2 + 36x + 24y + 36 = 0$. O ponto $P = (0, 0)$ é vértice de um retângulo circunscrito à curva. Então a equação da circunferência circunscrita ao retângulo é:",
    ],
    options: ["$(x + 2)^2 + (y + 3)^2 = 9$.", "$(x + 3)^2 + (y + 2)^2 = 9$.", "$(x - 2)^2 + (y - 3)^2 = 13$.", "$(x + 2)^2 + (y + 3)^2 = 13$.", "$(x + 3)^2 + (y + 2)^2 = 13$."],
    correct: 3,
    hint: "Complete quadrados para achar o centro e os semieixos da elipse.",
    solution: [
      "Completando quadrados: $9(x + 2)^2 + 4(y + 3)^2 = 36$, ou $\\dfrac{(x + 2)^2}{4} + \\dfrac{(y + 3)^2}{9} = 1$: elipse de centro $(-2, -3)$ e semieixos 2 (horizontal) e 3 (vertical).",
      "O retângulo $[-4, 0] \\times [-6, 0]$ tangencia a elipse e tem vértice em $(0, 0)$. A circunferência circunscrita tem centro $(-2, -3)$ e raio $\\sqrt{2^2 + 3^2} = \\sqrt{13}$: $(x + 2)^2 + (y + 3)^2 = 13$.",
    ],
    steps: [
      {
        title: "Completando quadrados",
        text: [
          "$9(x^2 + 4x) + 4(y^2 + 6y) + 36 = 0 \\Rightarrow 9(x + 2)^2 - 36 + 4(y + 3)^2 - 36 + 36 = 0$.",
          "$\\dfrac{(x + 2)^2}{4} + \\dfrac{(y + 3)^2}{9} = 1$: elipse de centro $(-2, -3)$, semieixo 2 na horizontal e 3 na vertical. No gráfico, as duas metades $y = -3 \\pm 3\\sqrt{1 - (x+2)^2/4}$.",
        ],
        scene: fn(["y = -3 + 3√(1 - (x + 2)²/4)", "y = -3 - 3√(1 - (x + 2)²/4)"], view(-2, -3, 55)),
      },
      {
        title: "O retângulo",
        text: [
          "O retângulo com lados paralelos aos eixos que tangencia a elipse vai de $x = -4$ a $x = 0$ e de $y = -6$ a $y = 0$. Ele tem vértice em $(0, 0)$, como o enunciado pede.",
          "Em laranja, os lados $y = 0$ e $y = -6$ encostando no topo e no pé da elipse; os lados verticais $x = -4$ e $x = 0$ encostam nas pontas laterais.",
        ],
        scene: fn(["y = -3 + 3√(1 - (x + 2)²/4)", "y = -3 - 3√(1 - (x + 2)²/4)", "y = 0", "y = -6"], view(-2, -3, 55)),
      },
      {
        title: "A circunferência circunscrita",
        text: [
          "O centro do retângulo é o da elipse, $(-2, -3)$, e o raio é meia diagonal: $\\sqrt{2^2 + 3^2} = \\sqrt{13}$.",
          "$(x + 2)^2 + (y + 3)^2 = 13$. Resposta: **D**.",
        ],
        scene: fn([
          "y = -3 + 3√(1 - (x + 2)²/4)", "y = -3 - 3√(1 - (x + 2)²/4)", "y = 0", "y = -6",
          "y = -3 + √(13 - (x + 2)²)", "y = -3 - √(13 - (x + 2)²)",
        ], view(-2, -3, 50)),
      },
    ],
  },
  {
    ...ita21(45), theme: "trigonometria", topic: "Raio da inscrita a partir de dois cossenos", difficulty: 2, tools: ["solver"],
    statement: [
      "Considere um triângulo $ABC$ tal que $m(\\overline{AB}) = 14$, $\\cos\\left(B\\hat{A}C\\right) = \\tfrac35$ e $\\cos\\left(A\\hat{B}C\\right) = \\tfrac{5}{13}$. Então, o raio da circunferência inscrita ao triângulo é igual a:",
    ],
    options: ["$2$.", "$2\\sqrt2$.", "$3$.", "$4$.", "$4\\sqrt2$."],
    correct: 3,
    hint: "Calcule os senos e trace a altura relativa a $AB$.",
    solution: [
      "$\\sin \\hat A = \\tfrac45$ e $\\sin \\hat B = \\tfrac{12}{13}$. Com a altura $h$ relativa a $AB$: $\\tfrac34 h + \\tfrac{5}{12} h = 14$, então $h = 12$, $AC = 15$ e $BC = 13$.",
      "$S = 84$, $p = 21$ e $r = S/p = 4$.",
    ],
    solver: q45Script,
  },
  {
    ...ita21(46), theme: "funcoes", topic: "Retas pela origem e exponencial, logaritmo", difficulty: 4, tools: ["functions"],
    statement: [
      "Seja $S$ o subconjunto do plano cartesiano constituído pela união dos gráficos das funções $f(x) = 2^x$, $g(x) = 2^{-x}$ e $h(x) = \\log_2 x$, com $x > 0$. Para cada $k > 0$ seja $n$ o número de interseções da reta $y = kx$ com $S$. Podemos afirmar que:",
    ],
    options: [
      "$n \\neq 1$ para todo $k > 0$.",
      "$n = 2$ para pelo menos três valores distintos de $k$.",
      "$n = 2$ para exatamente dois valores distintos de $k$.",
      "$n \\neq 3$ para todo $k > 0$.",
      "O conjunto dos $k > 0$ para os quais $n = 3$ é a união de dois intervalos disjuntos.",
    ],
    correct: 1,
    hint: "Gire a reta $y = kx$ desde quase horizontal até bem inclinada e conte os cortes com cada curva. Atenção ao ponto comum de $g$ e $h$.",
    solution: [
      "$g$: um corte para todo $k$. $h$: dois cortes se $k < \\tfrac{1}{e\\ln 2}$, um se $k = \\tfrac{1}{e\\ln 2}$ (tangência). $f$: dois cortes se $k > e\\ln 2$, um se $k = e\\ln 2$ (tangência).",
      "$n = 2$ nas duas tangências e quando a reta passa pelo ponto comum de $g$ e $h$ (os cortes coincidem). São pelo menos três valores de $k$: alternativa B.",
    ],
    scene: fn(["f(x) = 2^x", "g(x) = 2^(-x)", "h(x) = log2(x)", "y = k·x"], view(2, 1.5, 70), { k: 0.4 }),
    steps: [
      {
        title: "A reta girando",
        text: [
          "Acompanhe a reta $y = kx$ girando com $k$ crescendo. Só vale a parte com $x > 0$ (à direita do eixo $y$).",
          "Conte os pontos de encontro com as três curvas para cada posição da reta.",
        ],
        scene: fn(["f(x) = 2^x", "g(x) = 2^(-x)", "h(x) = log2(x)", "y = k·x"], view(2, 1.5, 70), { k: { value: 0.05, min: 0.05, max: 3, step: 0.01, playing: true } }),
      },
      {
        title: "Cada curva separada",
        text: [
          "$g(x) = 2^{-x}$ desce de 1 a 0 e a reta sobe a partir da origem: **um** corte para todo $k > 0$.",
          "$h(x) = \\log_2 x$: a reta é tangente quando $k = \\tfrac{1}{e\\ln2} \\approx 0{,}53$ (no ponto $x = e$). Abaixo disso, **dois** cortes; acima, nenhum.",
          "$f(x) = 2^x$: tangente quando $k = e\\ln2 \\approx 1{,}88$ (em $x = \\tfrac{1}{\\ln 2}$). Acima disso, **dois** cortes; abaixo, nenhum.",
        ],
        scene: fn(["f(x) = 2^x", "g(x) = 2^(-x)", "h(x) = log2(x)", "y = k·x"], view(2, 1.5, 70), { k: 0.53 }),
      },
      {
        title: "O ponto comum de g e h",
        text: [
          "$g$ e $h$ se cruzam num ponto $T \\approx (1{,}32;\\ 0{,}40)$. A reta que passa por $T$ ($k \\approx 0{,}30$) corta $g$ e $h$ no mesmo ponto, que conta uma vez só.",
          "Nesse $k$: $T$ e o outro corte com $h$, ou seja, $n = 2$.",
        ],
        scene: fn(["f(x) = 2^x", "g(x) = 2^(-x)", "h(x) = log2(x)", "y = k·x"], view(1.5, 0.6, 140), { k: 0.303 }),
      },
      {
        title: "Juntando",
        text: [
          "$k < 0{,}53$: $n = 3$ (exceto $k \\approx 0{,}30$, onde $n = 2$). $k \\approx 0{,}53$: $n = 2$. Entre $0{,}53$ e $1{,}88$: $n = 1$. $k = e\\ln 2$: $n = 2$. Acima: $n = 3$.",
          "$n = 2$ para três valores de $k$. Resposta: **B**. (A E falha porque $n = 3$ vale em três intervalos.)",
        ],
        scene: fn(["f(x) = 2^x", "g(x) = 2^(-x)", "h(x) = log2(x)", "y = k·x"], view(2, 1.5, 70), { k: 1.884 }),
      },
    ],
  },
  {
    ...ita21(47), theme: "funcoes", topic: "Equação exponencial com bases diferentes", difficulty: 2, tools: ["functions"],
    statement: [
      "A única solução real da equação $7^x = 59^{x - 1}$ pertence ao intervalo:",
    ],
    options: ["$\\left(0, \\tfrac25\\right]$.", "$\\left(\\tfrac25, \\tfrac43\\right]$.", "$\\left(\\tfrac43, \\tfrac52\\right]$.", "$\\left(\\tfrac52, \\tfrac{10}{3}\\right]$.", "$\\left(\\tfrac{10}{3}, 4\\right]$."],
    correct: 2,
    hint: "Tome o logaritmo dos dois lados e isole $x$. Depois compare com potências de 7 e de 59 que você sabe estimar.",
    solution: [
      "$x\\ln 7 = (x - 1)\\ln 59 \\Rightarrow x = \\dfrac{\\ln 59}{\\ln 59 - \\ln 7} = \\dfrac{\\log 59}{\\log(59/7)}$.",
      "Sem calculadora, testando os extremos: em $x = \\tfrac43$, $7^{4/3} > 59^{1/3}$ porque $7^4 = 2401 > 59$; em $x = \\tfrac52$, $7^{5/2} < 59^{3/2}$ porque $7^5 = 16807 < 59^3 = 205379$. A raiz está em $\\left(\\tfrac43, \\tfrac52\\right]$ ($x \\approx 1{,}91$).",
    ],
    steps: [
      {
        title: "Logaritmo dos dois lados",
        text: [
          "$x \\ln 7 = (x - 1)\\ln 59$. Em vez das exponenciais, que crescem rápido demais para caber na tela, comparamos as retas $y = x\\ln 7$ e $y = (x - 1)\\ln 59$.",
          "Elas se cruzam em $x = \\dfrac{\\ln 59}{\\ln 59 - \\ln 7} \\approx 1{,}91$.",
        ],
        scene: fn(["y = x·ln(7)", "y = (x - 1)·ln(59)"], view(2, 3, 70)),
      },
      {
        title: "Sem calculadora: testando os extremos",
        text: [
          "Seja $F(x) = 7^x - 59^{x-1}$. Ela é positiva antes da raiz e negativa depois (59 cresce mais rápido).",
          "$x = \\tfrac43$: compare $7^{4/3}$ com $59^{1/3}$, ou seja, $7^4 = 2401$ com $59$: $F > 0$.",
          "$x = \\tfrac52$: compare $7^{5/2}$ com $59^{3/2}$, ou seja, $7^5 = 16\\,807$ com $59^3 = 205\\,379$: $F < 0$.",
          "A raiz está em $\\left(\\tfrac43, \\tfrac52\\right]$. Resposta: **C**.",
        ],
        scene: fn(["y = x·ln(7)", "y = (x - 1)·ln(59)"], view(2, 3, 70)),
      },
    ],
  },
  {
    ...ita21(48), theme: "algebra", topic: "Matriz 2×2 a partir de produtos", difficulty: 2, tools: ["calc"],
    statement: [
      "Seja $A$ uma matriz real quadrada de ordem 2 tal que $A\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix} = \\begin{pmatrix} 1 & x \\\\ y & 0 \\end{pmatrix}$ e $A\\begin{pmatrix} 2 & 3 \\\\ 4 & 5 \\end{pmatrix} = \\begin{pmatrix} x & 3 \\\\ y + 1 & 1 \\end{pmatrix}$.",
      "Então, o traço da matriz $A$ é igual a:",
    ],
    options: ["$0$.", "$1$.", "$2$.", "$3$.", "$4$."],
    correct: 0,
    hint: "Escreva $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ e iguale entrada por entrada. Repare que a entrada $(1,2)$ do primeiro produto é igual à entrada $(1,1)$ do segundo.",
    solution: [
      "Com $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$: $a + 3b = 1$ e $3a + 5b = 3$ dão $a = 1$, $b = 0$. Na segunda linha, $2c + 4d = 0$ e $2c + 4d = y + 1$ dão $y = -1$; com $c + 3d = -1$: $c = 2$, $d = -1$ (e $3c + 5d = 1$ confere).",
      "$\\operatorname{tr} A = a + d = 1 + (-1) = 0$.",
    ],
    steps: [
      {
        title: "Montando o sistema",
        text: [
          "Seja $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$. A primeira linha de $A$ vezes as colunas dá: $a + 3b = 1$, $2a + 4b = x$, $2a + 4b = x$ e $3a + 5b = 3$.",
          "A segunda linha dá: $c + 3d = y$, $2c + 4d = 0$, $2c + 4d = y + 1$ e $3c + 5d = 1$.",
        ],
      },
      {
        title: "Resolvendo",
        text: [
          "$a + 3b = 1$ e $3a + 5b = 3$: $a = 1$ e $b = 0$.",
          "$2c + 4d$ vale $0$ e também $y + 1$, então $y = -1$. Com $c + 3d = -1$ e $2c + 4d = 0$: $c = 2$ e $d = -1$. Confere: $3c + 5d = 1$.",
          "$A = \\begin{pmatrix} 1 & 0 \\\\ 2 & -1 \\end{pmatrix}$ e $\\operatorname{tr} A = 0$. Resposta: **A**.",
        ],
      },
      {
        title: "Vendo a matriz como transformação",
        text: [
          "Na aba Álgebra e cálculo, $A$ manda $\\hat\\imath$ em $(1, 2)$ e $\\hat\\jmath$ em $(0, -1)$: é uma reflexão oblíqua: $\\det A = -1$ (a casinha fica espelhada) e $A^2 = I$ (aplicar duas vezes volta ao começo).",
          "O traço é a soma dos autovalores: $1 + (-1) = 0$. As retas tracejadas são os autovetores: a de $\\lambda = 1$ fica parada e a de $\\lambda = -1$ é espelhada.",
        ],
        scene: { module: "calc", snapshot: { mode: "matriz", mat: { m: [1, 0, 2, -1], t: 1, shape: "casinha", grid: true, eigen: true, vector: false, v: [1, 2] }, view: { cx: 0.5, cy: 0.5, scale: 90 }, play: "aplicar" } },
      },
    ],
  },
  {
    ...ita21(49), theme: "algebra", topic: "Triângulos com lados em PA", difficulty: 2, tools: [],
    statement: [
      "O número de triângulos, dois a dois não congruentes, de perímetro 87, cujos lados, dispostos em ordem crescente de comprimento, são números inteiros em progressão aritmética de razão não nula, é igual a:",
    ],
    options: ["$12$.", "$14$.", "$16$.", "$18$.", "$20$."],
    correct: 1,
    hint: "Escreva os lados como $a - r$, $a$ e $a + r$.",
    solution: [
      "Lados $a - r$, $a$, $a + r$ com perímetro $3a = 87$: $a = 29$. A desigualdade triangular pede $(29 - r) + 29 > 29 + r$, ou seja, $r < 14{,}5$.",
      "Com $r$ inteiro e $r \\ge 1$: $r = 1, 2, \\dots, 14$. São 14 triângulos.",
    ],
    steps: [
      {
        title: "Lados em PA",
        text: [
          "Escrevendo os lados como $29 - r$, $29$ e $29 + r$ (porque $3a = 87$), só resta a desigualdade triangular: o maior lado é menor que a soma dos outros dois.",
          "$29 + r < 58 - r \\Rightarrow r < 14{,}5$. Com $r = 1, \\dots, 14$: **14** triângulos. Resposta: **B**.",
        ],
        note: "Sem animação ainda: um laboratório de desigualdade triangular entraria aqui.",
      },
    ],
  },
  {
    ...ita21(50), theme: "plana", topic: "Diagonais de quadriláteros", difficulty: 3, tools: ["solver"],
    statement: [
      "Seja $ABCD$ um quadrilátero convexo com diagonais $\\overline{AC}$ e $\\overline{BD}$. Considere as afirmações:",
      "**I.** Se as diagonais $\\overline{AC}$ e $\\overline{BD}$ têm mesmo comprimento e se intersectam ortogonalmente, então $ABCD$ é um losango.",
      "**II.** Se as diagonais $\\overline{AC}$ e $\\overline{BD}$ dividem o quadrilátero $ABCD$ em quatro triângulos de mesma área, então $ABCD$ é um paralelogramo.",
      "**III.** Se o ponto de interseção das diagonais $\\overline{AC}$ e $\\overline{BD}$ é o centro do círculo que circunscreve o quadrilátero $ABCD$, então $ABCD$ é um retângulo.",
      "É(são) VERDADEIRA(S):",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas I e II.", "apenas II e III."],
    correct: 4,
    hint: "Para a I, procure um contraexemplo em forma de pipa. Para a II, escreva as quatro áreas com os pedaços das diagonais.",
    solution: [
      "I é falsa: uma pipa com diagonais iguais e perpendiculares que não se cortam ao meio não é losango.",
      "II é verdadeira: áreas iguais forçam o encontro das diagonais a ser ponto médio das duas, e isso caracteriza o paralelogramo. III é verdadeira: as diagonais passam pelo centro, são diâmetros, então são iguais e se cortam ao meio (retângulo).",
    ],
    solver: q50Script,
  },
  {
    ...ita21(51), theme: "espacial", topic: "Retas e planos no espaço", difficulty: 3, tools: ["space"],
    statement: [
      "Considere as seguintes afirmações:",
      "**I.** Se a medida do ângulo agudo entre uma reta $r$ e um plano $\\alpha$ é $45^\\circ$, então existe uma reta $s$ contida em $\\alpha$ tal que a medida do ângulo agudo entre $r$ e $s$ é $30^\\circ$.",
      "**II.** Se uma reta $r$ é perpendicular a duas retas distintas $s$ e $t$ contidas em um plano $\\alpha$, então $r$ é perpendicular a $\\alpha$.",
      "**III.** Sejam $r$, $s$ e $t$ as três retas distintas determinadas por três pontos não colineares. Então, existe um único ponto equidistante de $r$, $s$ e $t$.",
      "**IV.** Se $P$ e $Q$ são pontos à mesma distância de um plano $\\alpha$, então o ponto médio do segmento $\\overline{PQ}$ pertence a $\\alpha$.",
      "É(são) VERDADEIRA(S):",
    ],
    options: ["nenhuma.", "apenas I e II.", "apenas I e III.", "apenas III e IV.", "apenas II, III e IV."],
    correct: 0,
    hint: "O ângulo entre uma reta e um plano é o menor ângulo que a reta faz com as retas do plano.",
    solution: [
      "I: o ângulo entre $r$ e $\\alpha$ é o **menor** ângulo entre $r$ e as retas de $\\alpha$, então nenhuma reta do plano faz menos de $45^\\circ$ com $r$. Falsa.",
      "II: $s$ e $t$ podem ser paralelas. III: além do incentro há os três ex-incentros, e no espaço toda a reta perpendicular ao plano por esses pontos também serve. IV: $P$ e $Q$ podem estar do mesmo lado. Todas falsas: alternativa A.",
    ],
    steps: [
      {
        title: "I: o ângulo entre reta e plano é o menor",
        text: [
          "A reta $r$ (vermelha) faz $45^\\circ$ com o plano $\\alpha$: é o ângulo com a sua projeção $p$ no plano.",
          "Qualquer outra reta do plano, como $t$, faz com $r$ um ângulo **maior**: girando a reta no plano, o ângulo vai de $45^\\circ$ (na projeção) a $90^\\circ$. Não existe reta de $\\alpha$ a $30^\\circ$ de $r$. Falsa.",
          "Gire a cena e compare os ângulos medidos no painel.",
        ],
        scene: space((s) => {
          const aux = (x: number, y: number, z: number) => s.put("", P[0], { type: "point", x, y, z, visible: false });
          const A = aux(-1, -1, 0), B = aux(5, -1, 0), C = aux(-1, 5, 0);
          s.put("α", P[0], { type: "plane", a: A, b: B, c: C });
          const O = s.pt("O", 2, 2, 0), R = s.pt("R", 4, 2, 2), S = aux(4, 2, 0), T = aux(2, 4, 0);
          const r = s.put("r", P[1], { type: "line", a: O, b: R });
          const p = s.put("p", P[2], { type: "line", a: O, b: S });
          const t = s.put("t", P[4], { type: "line", a: O, b: T });
          s.put("", P[1], { type: "angle", a: r, b: p });
          s.put("", P[4], { type: "angle", a: r, b: t });
        }),
      },
      {
        title: "II, III e IV",
        text: [
          "**II.** Se $s$ e $t$ forem paralelas, $r$ pode ser perpendicular às duas sem ser perpendicular ao plano. Falsa (precisaria de $s$ e $t$ concorrentes).",
          "**III.** No plano do triângulo, o incentro e os três ex-incentros já são equidistantes das três retas. No espaço, todo ponto da perpendicular ao plano por um deles também é. Falsa.",
          "**IV.** $P$ e $Q$ podem estar do mesmo lado de $\\alpha$, e aí o ponto médio também fica fora do plano. Falsa.",
          "Nenhuma é verdadeira. Resposta: **A**.",
        ],
      },
    ],
  },
  {
    ...ita21(52), theme: "probabilidade", topic: "Vértices e arestas do dodecaedro", difficulty: 2, tools: [],
    statement: [
      "Um dodecaedro regular tem 12 faces que são pentágonos regulares. Escolhendo-se 2 vértices distintos desse dodecaedro, a probabilidade de eles pertencerem a uma mesma aresta é igual a:",
    ],
    options: ["$\\tfrac{15}{100}$.", "$\\tfrac{3}{19}$.", "$\\tfrac{15}{190}$.", "$\\tfrac{5}{12}$.", "$\\tfrac{2}{5}$."],
    correct: 1,
    hint: "Conte arestas e vértices a partir das faces: cada aresta é lado de 2 faces e cada vértice é comum a 3 faces.",
    solution: [
      "Arestas: $A = \\tfrac{12 \\cdot 5}{2} = 30$. Vértices: $V = \\tfrac{12 \\cdot 5}{3} = 20$ (confere com Euler: $20 - 30 + 12 = 2$).",
      "Pares de vértices: $\\binom{20}{2} = 190$. Favoráveis: as 30 arestas. $P = \\tfrac{30}{190} = \\tfrac{3}{19}$.",
    ],
    steps: [
      {
        title: "Contando",
        text: [
          "Cada aresta é lado de 2 faces: $A = \\tfrac{12 \\cdot 5}{2} = 30$. Cada vértice está em 3 faces: $V = \\tfrac{12 \\cdot 5}{3} = 20$. Euler confere: $V - A + F = 20 - 30 + 12 = 2$.",
          "Dois vértices formam uma aresta em 30 dos $\\binom{20}{2} = 190$ pares: $P = \\tfrac{3}{19}$. Resposta: **B**.",
        ],
        note: "Sem animação ainda: o dodecaedro não está no catálogo de sólidos.",
      },
    ],
  },
  {
    ...ita21(53), theme: "combinatoria", topic: "Distribuição de objetos com restrições", difficulty: 2, tools: [],
    statement: [
      "Pretende-se distribuir 48 balas em 4 tigelas designadas pelas letras $A$, $B$, $C$ e $D$. De quantas maneiras pode-se fazer essa distribuição de forma que todas as tigelas contenham ao menos 3 balas e a tigela $B$ contenha a mesma quantidade que a tigela $D$.",
    ],
    options: ["$190$.", "$361$.", "$722$.", "$1083$.", "$1444$."],
    correct: 1,
    hint: "Fixe a quantidade $b$ das tigelas $B$ e $D$ e conte as maneiras de dividir o resto entre $A$ e $C$.",
    solution: [
      "Com $B = D = b \\ge 3$, sobram $48 - 2b$ balas para $A$ e $C$, cada uma com pelo menos 3: há $(48 - 2b) - 5 = 43 - 2b$ maneiras, desde que $b \\le 21$.",
      "Somando para $b = 3, \\dots, 21$: $37 + 35 + \\dots + 1 = 19^2 = 361$.",
    ],
    steps: [
      {
        title: "Fixando B = D",
        text: [
          "Se $B = D = b$, sobram $48 - 2b$ balas para $A + C$, com $A, C \\ge 3$. $A$ pode ir de 3 a $45 - 2b$: são $43 - 2b$ opções (e $C$ fica determinada).",
          "$b$ vai de 3 a 21. A soma $37 + 35 + \\dots + 3 + 1$ é a soma dos 19 primeiros ímpares: $19^2 = 361$. Resposta: **B**.",
        ],
        note: "Sem animação ainda: um simulador de distribuições (estrelas e barras) entraria aqui.",
      },
    ],
  },
  {
    ...ita21(54), theme: "algebra", topic: "Números complexos e triângulo equilátero", difficulty: 3, tools: ["solver"],
    statement: [
      "Seja $z \\in \\mathbb{C}$. Se a representação dos números $4$, $z + 2$ e $z^2$ no plano complexo são vértices de um triângulo equilátero, então o comprimento do seu lado é igual a:",
    ],
    options: ["$3$.", "$\\sqrt{10}$.", "$\\sqrt{11}$.", "$2\\sqrt3$.", "$\\sqrt{13}$."],
    correct: 4,
    hint: "Num triângulo equilátero, um lado é o outro girado de $60^\\circ$: multiplique por $\\cos 60^\\circ \\pm i\\sin 60^\\circ$.",
    solution: [
      "Girando em torno do vértice 4: $z^2 - 4 = \\omega(z + 2 - 4)$, com $\\omega = \\tfrac12 \\pm \\tfrac{\\sqrt3}{2}i$. Como $z^2 - 4 = (z - 2)(z + 2)$ e $z \\neq 2$, vem $z + 2 = \\omega$.",
      "Lado: $|\\omega - 4| = \\sqrt{\\left(\\tfrac12 - 4\\right)^2 + \\tfrac34} = \\sqrt{13}$.",
    ],
    solver: q54Script,
  },
  {
    ...ita21(55), theme: "algebra", topic: "Polinômios com coeficientes inteiros", difficulty: 3, tools: [],
    statement: [
      "Seja $p(x)$ um polinômio com coeficientes inteiros tal que $p(51) = 391$ e $0 \\le p(3) < 12$. Então, $p(3)$ é igual a:",
    ],
    options: ["$5$.", "$6$.", "$7$.", "$8$.", "$9$."],
    correct: 2,
    hint: "Com coeficientes inteiros, $a - b$ divide $p(a) - p(b)$.",
    solution: [
      "Como $p$ tem coeficientes inteiros, $51 - 3 = 48$ divide $p(51) - p(3) = 391 - p(3)$.",
      "$391 = 8 \\cdot 48 + 7$, então $p(3) \\equiv 7 \\pmod{48}$. Com $0 \\le p(3) < 12$: $p(3) = 7$.",
    ],
    steps: [
      {
        title: "A propriedade-chave",
        text: [
          "Para cada potência, $a^k - b^k = (a - b)(a^{k-1} + \\dots + b^{k-1})$. Somando com coeficientes inteiros: $(a - b)$ divide $p(a) - p(b)$.",
          "$48 \\mid 391 - p(3)$ e $391 = 8 \\cdot 48 + 7$. O único valor entre 0 e 11 é $p(3) = 7$. Resposta: **C**.",
        ],
        note: "Sem animação ainda: polinômios entram com a próxima ferramenta de álgebra.",
      },
    ],
  },
];

export const QUESTIONS: ExamQuestion[] = [
  ...ITA_2027.QUESTIONS, ...ITA_2026.QUESTIONS, ...ITA_2025.QUESTIONS, ...ITA_2024.QUESTIONS, ...ITA_2023.QUESTIONS, ...ITA_2022.QUESTIONS, ...ITA_2021,
  ...ITA_2020.QUESTIONS, ...ITA_2019.QUESTIONS, ...ITA_2018.QUESTIONS, ...ITA_2017.QUESTIONS, ...ITA_2016.QUESTIONS, ...ITA_2015.QUESTIONS, ...ITA_2014.QUESTIONS, ...ITA_2013.QUESTIONS, ...ITA_2012.QUESTIONS,
  ...ITA_2011.QUESTIONS,
  ...ITA_2010.QUESTIONS,
  ...ITA_2009.QUESTIONS,
  ...ITA_2008.QUESTIONS,
  ...ITA_2007.QUESTIONS,
  ...ITA_2006.QUESTIONS,
  ...ITA_2005.QUESTIONS,
  ...ITA_2004.QUESTIONS,
  ...ITA_2003.QUESTIONS,
  ...ITA_2002.QUESTIONS,
  ...ITA_2001.QUESTIONS,
];

/* ================================================================== */
/* Questão → roteiro do modo aula                                      */
/* ================================================================== */

/** Área do roteiro (cor e ícone no modo aula) a partir da ferramenta principal. */
function areaOf(q: ExamQuestion): Area | "mix" {
  const t = q.tools[0];
  if (t === "functions" || t === "calc") return "functions";
  if (t === "solver" || t === "geometry") return "geometry";
  if (t === "solids" || t === "space") return "solids";
  if (t === "stats") return "stats";
  return "mix";
}

const optionsText = (q: ExamQuestion) => q.options.map((o, i) => `${letter(i)}) ${o}`);

/** A questão como passo de exercício (enunciado oficial + alternativas). */
function questionStep(q: ExamQuestion, title: string): Step {
  return {
    title,
    text: [`Fonte: ${citation(q)}`],
    scene: q.scene ?? (q.solver ? solverAt(q.solver, 0) : undefined),
    question: {
      prompt: q.statement,
      // Sem o ponto final que a prova põe em cada alternativa
      answer: q.kind === "discursiva"
        ? { type: "open", tex: q.answerTex }
        : { type: "choice", options: q.options.map((o) => o.replace(/\.$/, "")), correct: q.correct },
      hint: q.hint,
      solution: q.solution,
    },
  };
}

/** Resolução passo a passo: os passos do Resolver (um por passo) ou os passos escritos. */
function solutionSteps(q: ExamQuestion): Step[] {
  if (q.solver) {
    const s = q.solver;
    return s.steps.map((st, i) => ({ title: st.title, text: st.text, scene: solverAt(s, i) }))
      .concat({ title: "Resposta", text: [s.answer.text], scene: solverAt(s, s.steps.length) });
  }
  if (q.steps) return q.steps;
  // Sem passos escritos: a resolução curta vira um passo, com a figura quando houver.
  const scene = q.solutionScene ?? q.scene;
  return scene ? [{ title: "Resolução", text: q.solution, scene }] : [];
}

/** Roteiro de uma questão: enunciado com as alternativas e depois a resolução. */
export function questionLesson(q: ExamQuestion): Lesson {
  return {
    id: `prova-${q.id}`,
    area: areaOf(q),
    kind: "roteiro",
    title: `${sourceOf(q).exam} ${sourceOf(q).year} · Questão ${q.number}`,
    summary: q.topic,
    theme: q.theme,
    level: "vestibular",
    steps: [questionStep(q, "Enunciado"), ...solutionSteps(q)],
  };
}

/** Simulado: só os enunciados, com correção e resolução curta em cada questão. */
export function simulado(qs: ExamQuestion[], title: string): Lesson {
  return {
    id: `simulado-${qs.map((q) => q.id).join("_").slice(0, 80)}`,
    area: "mix",
    kind: "lista",
    title,
    summary: `${qs.length} ${qs.length === 1 ? "questão" : "questões"}`,
    level: "vestibular",
    steps: qs.map((q) => questionStep(q, `${sourceOf(q).exam} ${sourceOf(q).year} · Q${q.number}`)),
  };
}

/** Texto para a busca (sem acentos). */
export const questionSearchText = (q: ExamQuestion) => [
  citation(q), q.topic, ...q.statement, ...optionsText(q), ...q.tools.map((t) => TOOL_LABEL[t]),
].join(" ");
