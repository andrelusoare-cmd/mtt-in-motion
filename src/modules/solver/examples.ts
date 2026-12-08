/**
 * Questões resolvidas que acompanham o app (no estilo de ITA e IME).
 * Servem de vitrine e de modelo do formato que a IA deve produzir.
 */
import type { SolutionScript } from "./script";

const incentroCircuncentro: SolutionScript = {
  version: 1,
  title: "Distância entre incentro e circuncentro",
  source: "Estilo ITA",
  statement:
    "Num triângulo $ABC$, os lados medem $AB = 5$, $AC = 7$ e $BC = 8$. Calcule o raio $r$ da circunferência inscrita e a distância entre o incentro $I$ e o circuncentro $O$.",
  objects: [
    { id: "B", type: "point", x: 0, y: 0, free: true },
    { id: "C", type: "point", x: 8, y: 0, free: true },
    { id: "A", type: "point", x: 2.5, y: "5*sqrt(3)/2", free: true },
    { id: "tri", type: "polygon", points: ["A", "B", "C"], color: 0, label: "" },
    { id: "mAB", type: "measure", a: "B", b: "A", text: "5", color: 7 },
    { id: "mAC", type: "measure", a: "A", b: "C", text: "7", color: 7 },
    { id: "mBC", type: "measure", a: "C", b: "B", text: "8", color: 7 },
    { id: "angB", type: "angle", a: "C", vertex: "B", c: "A", color: 3 },
    { id: "BC", type: "line", a: "B", b: "C", color: 7, dashed: true },
    { id: "H", type: "foot", from: "A", to: "BC", color: 2 },
    { id: "AH", type: "segment", a: "A", b: "H", color: 2, dashed: true, label: "h" },
    { id: "angH", type: "angle", a: "A", vertex: "H", c: "C", color: 2, show: "none" },
    { id: "I", type: "center", of: ["A", "B", "C"], kind: "incenter", color: 4 },
    { id: "inc", type: "incircle", of: ["A", "B", "C"], color: 4, label: "" },
    { id: "D", type: "foot", from: "I", to: "BC", color: 4, label: "" },
    { id: "ID", type: "segment", a: "I", b: "D", color: 4, label: "r" },
    { id: "O", type: "center", of: ["A", "B", "C"], kind: "circumcenter", color: 1 },
    { id: "circ", type: "circumcircle", of: ["A", "B", "C"], color: 1, label: "" },
    { id: "OB", type: "segment", a: "O", b: "B", color: 1, label: "R" },
    { id: "OI", type: "segment", a: "O", b: "I", color: 5, label: "d" },
  ],
  steps: [
    {
      title: "A figura e os dados",
      text: [
        "Temos os três lados: $a = BC = 8$, $b = AC = 7$ e $c = AB = 5$.",
        "O caminho é: achar um ângulo, depois a área, e com a área tirar $r$ e $R$. No fim, a **relação de Euler** liga $O$ e $I$.",
      ],
      focus: ["tri"],
    },
    {
      title: "O ângulo B pela lei dos cossenos",
      text: [
        "Aplicando a lei dos cossenos ao lado oposto a $B$, que é $AC$:",
        "$7^2 = 5^2 + 8^2 - 2\\cdot 5\\cdot 8\\cos B \\Rightarrow 49 = 89 - 80\\cos B$.",
        "Logo $\\cos B = \\tfrac{1}{2}$ e $B = 60^\\circ$. Um ângulo notável: isso é o que torna a questão “limpa”.",
      ],
      formula: "\\cos B = \\frac{5^2+8^2-7^2}{2\\cdot5\\cdot8} = \\frac{1}{2}",
      show: ["angB"],
      focus: ["angB", "mAC"],
      checks: [{ expr: "angle(C,B,A)", equals: "60", label: "$B = 60^\\circ$" }],
    },
    {
      title: "A área do triângulo",
      text: [
        "Com $B = 60^\\circ$, a altura relativa a $BC$ é $h = AB\\,\\sin 60^\\circ = \\tfrac{5\\sqrt3}{2}$.",
        "Então $S = \\tfrac{1}{2}\\cdot 8\\cdot \\tfrac{5\\sqrt3}{2} = 10\\sqrt3$. (A fórmula de Herão dá o mesmo: $\\sqrt{10\\cdot2\\cdot3\\cdot5} = \\sqrt{300}$.)",
      ],
      formula: "S = \\tfrac12\\cdot BC\\cdot h = 10\\sqrt3",
      show: ["BC", "H", "AH", "angH"],
      focus: ["AH", "tri"],
      checks: [
        { expr: "dist(A,H)", equals: "5*sqrt(3)/2", label: "$h = \\tfrac{5\\sqrt3}{2}$" },
        { expr: "area(A,B,C)", equals: "10*sqrt(3)", label: "$S = 10\\sqrt3$" },
      ],
    },
    {
      title: "O raio da inscrita",
      text: [
        "O incentro $I$ é o encontro das bissetrizes. Ele dista $r$ dos três lados, e por isso $S = p\\cdot r$, com $p$ o semiperímetro.",
        "$p = \\tfrac{5+7+8}{2} = 10 \\Rightarrow r = \\tfrac{S}{p} = \\tfrac{10\\sqrt3}{10} = \\sqrt3$.",
      ],
      formula: "r = \\frac{S}{p} = \\sqrt3",
      hide: ["H", "AH", "angH"],
      show: ["I", "inc", "D", "ID"],
      focus: ["inc", "ID", "I"],
      checks: [{ expr: "radius(inc)", equals: "sqrt(3)", label: "$r = \\sqrt3$" }],
    },
    {
      title: "O raio da circunscrita",
      text: [
        "O circuncentro $O$ é o encontro das mediatrizes e fica à distância $R$ dos três vértices.",
        "Pela lei dos senos, $\\tfrac{AC}{\\sin B} = 2R$, ou seja, $R = \\tfrac{7}{2\\sin 60^\\circ} = \\tfrac{7}{\\sqrt3} = \\tfrac{7\\sqrt3}{3}$.",
      ],
      formula: "R = \\frac{AC}{2\\sin B} = \\frac{7\\sqrt3}{3}",
      show: ["O", "circ", "OB"],
      focus: ["circ", "OB", "O"],
      checks: [{ expr: "radius(circ)", equals: "7*sqrt(3)/3", label: "$R = \\tfrac{7\\sqrt3}{3}$" }],
    },
    {
      title: "A relação de Euler",
      text: [
        "A distância $d = OI$ entre circuncentro e incentro obedece à **relação de Euler**: $d^2 = R^2 - 2Rr$.",
        "$d^2 = \\tfrac{49}{3} - 2\\cdot\\tfrac{7}{\\sqrt3}\\cdot\\sqrt3 = \\tfrac{49}{3} - 14 = \\tfrac{7}{3}$.",
        "Portanto $d = \\sqrt{\\tfrac{7}{3}} = \\tfrac{\\sqrt{21}}{3}$. Arraste os vértices: $O$ e $I$ se movem, mas a relação continua valendo.",
      ],
      formula: "OI^2 = R^2 - 2Rr = \\frac{7}{3}",
      show: ["OI"],
      focus: ["OI", "O", "I"],
      checks: [{ expr: "dist(O,I)^2", equals: "radius(circ)^2 - 2*radius(circ)*radius(inc)", label: "$OI^2 = R^2 - 2Rr$" }],
    },
  ],
  answer: {
    text: "$r = \\sqrt3$ e $OI = \\dfrac{\\sqrt{21}}{3}$",
    check: { expr: "dist(O,I)", equals: "sqrt(21)/3" },
  },
};

const tresCirculos: SolutionScript = {
  version: 1,
  title: "Três circunferências tangentes a uma reta",
  source: "Estilo IME",
  statement:
    "Duas circunferências de raios $4$ e $1$ são tangentes exteriormente e tangentes a uma mesma reta $t$. Uma terceira circunferência, no espaço entre elas, é tangente às duas e também à reta $t$. Calcule o raio $x$ dessa terceira circunferência.",
  objects: [
    { id: "O1", type: "point", x: 0, y: 0, color: 0 },
    { id: "O2", type: "point", x: 5, y: 0, color: 0 },
    { id: "c1", type: "circle", center: "O1", r: 4, color: 0, label: "" },
    { id: "c2", type: "circle", center: "O2", r: 1, color: 0, label: "" },
    { id: "T1", type: "point", x: 2.4, y: 3.2, color: 3 },
    { id: "T2", type: "point", x: 5.6, y: 0.8, color: 3 },
    { id: "t", type: "line", a: "T1", b: "T2", color: 7, label: "t" },
    { id: "O1T1", type: "segment", a: "O1", b: "T1", color: 4, label: "4" },
    { id: "O2T2", type: "segment", a: "O2", b: "T2", color: 4, label: "1" },
    { id: "r1", type: "angle", a: "O1", vertex: "T1", c: "T2", color: 4, show: "none" },
    { id: "r2", type: "angle", a: "O2", vertex: "T2", c: "T1", color: 4, show: "none" },
    { id: "par", type: "parallel", line: "t", through: "O2", color: 2, dashed: true, label: "" },
    { id: "P", type: "foot", from: "O2", to: "O1T1", color: 2 },
    { id: "rect", type: "polygon", points: ["P", "T1", "T2", "O2"], color: 2, label: "" },
    { id: "O1O2", type: "segment", a: "O1", b: "O2", color: 1, label: "4 + 1 = 5" },
    { id: "PO2", type: "segment", a: "P", b: "O2", color: 2, label: "" },
    { id: "O1P", type: "segment", a: "O1", b: "P", color: 1, label: "4 − 1 = 3" },
    { id: "tri", type: "polygon", points: ["O1", "P", "O2"], color: 1, label: "" },
    { id: "mT", type: "measure", a: "T1", b: "T2", text: "2√(R·r) = 4", color: 3 },
    { id: "T3", type: "along", from: "T1", to: "T2", t: "2/3", color: 5 },
    { id: "O3", type: "point", x: "64/15", y: "56/45", color: 5 },
    { id: "c3", type: "circle", center: "O3", r: "4/9", color: 5, label: "" },
    { id: "m13", type: "measure", a: "T1", b: "T3", text: "2√(4x)", color: 5 },
    { id: "m32", type: "measure", a: "T3", b: "T2", text: "2√(x)", color: 5 },
  ],
  steps: [
    {
      title: "A figura",
      text: [
        "Chame de $O_1$ e $O_2$ os centros (raios $R = 4$ e $r = 1$) e de $T_1$, $T_2$ os pontos onde elas tocam a reta $t$.",
        "Primeiro vamos descobrir quanto mede $T_1T_2$. Depois a mesma ideia resolve a terceira circunferência.",
      ],
      focus: ["c1", "c2", "t"],
    },
    {
      title: "Raio é perpendicular à tangente",
      text: [
        "O raio que vai até o ponto de tangência é **perpendicular** à reta tangente. Então $O_1T_1 \\perp t$ e $O_2T_2 \\perp t$.",
        "Os dois raios são paralelos entre si, e $O_1T_1T_2O_2$ é um trapézio retângulo.",
      ],
      show: ["O1T1", "O2T2", "r1", "r2"],
      focus: ["O1T1", "O2T2", "r1", "r2"],
      checks: [
        { expr: "angle(O1,T1,T2)", equals: "90", label: "$O_1T_1 \\perp t$" },
        { expr: "angle(O2,T2,T1)", equals: "90", label: "$O_2T_2 \\perp t$" },
      ],
    },
    {
      title: "O truque: uma paralela por O₂",
      text: [
        "Trace por $O_2$ a paralela a $t$. Ela corta $O_1T_1$ em $P$ e forma o retângulo $PT_1T_2O_2$.",
        "Num retângulo os lados opostos são iguais, então $T_1T_2 = PO_2$ e $PT_1 = O_2T_2 = 1$. Sobra $O_1P = 4 - 1 = 3$.",
      ],
      show: ["par", "P", "rect"],
      focus: ["rect", "par", "P"],
      checks: [{ expr: "dist(O1,P)", equals: "3", label: "$O_1P = 3$" }],
    },
    {
      title: "Pitágoras no triângulo O₁PO₂",
      text: [
        "Como as circunferências são tangentes exteriormente, $O_1O_2 = R + r = 5$.",
        "No triângulo retângulo $O_1PO_2$: $PO_2^2 = 5^2 - 3^2 = 16$, logo $T_1T_2 = PO_2 = 4$.",
        "Em geral: $T_1T_2^2 = (R+r)^2 - (R-r)^2 = 4Rr$, ou seja, $T_1T_2 = 2\\sqrt{Rr}$. **Guarde essa fórmula.**",
      ],
      formula: "T_1T_2 = \\sqrt{(R+r)^2-(R-r)^2} = 2\\sqrt{Rr}",
      hide: ["par", "rect"],
      show: ["O1O2", "O1P", "PO2", "tri", "mT"],
      focus: ["tri", "O1O2", "O1P", "PO2", "mT"],
      checks: [
        { expr: "dist(O1,O2)", equals: "5", label: "$O_1O_2 = 5$" },
        { expr: "dist(T1,T2)", equals: "4", label: "$T_1T_2 = 4$" },
      ],
    },
    {
      title: "A terceira circunferência",
      text: [
        "Seja $x$ o raio da terceira circunferência e $T_3$ o ponto em que ela toca $t$. Ela é tangente às outras duas, então vale a mesma fórmula para cada par:",
        "$T_1T_3 = 2\\sqrt{4x} = 4\\sqrt{x}$ e $T_3T_2 = 2\\sqrt{1\\cdot x} = 2\\sqrt{x}$.",
        "Como $T_3$ fica entre $T_1$ e $T_2$: $4\\sqrt x + 2\\sqrt x = 4$.",
      ],
      formula: "2\\sqrt{Rx} + 2\\sqrt{rx} = 2\\sqrt{Rr}",
      hide: ["O1O2", "O1P", "PO2", "tri", "P", "mT"],
      show: ["c3", "O3", "T3", "m13", "m32"],
      focus: ["c3", "m13", "m32", "T3"],
    },
    {
      title: "Resolvendo",
      text: [
        "$6\\sqrt x = 4 \\Rightarrow \\sqrt x = \\tfrac{2}{3} \\Rightarrow x = \\tfrac{4}{9}$.",
        "Dividindo a equação geral por $2\\sqrt{Rrx}$ aparece uma relação bonita: $\\dfrac{1}{\\sqrt x} = \\dfrac{1}{\\sqrt R} + \\dfrac{1}{\\sqrt r}$. Aqui: $\\tfrac{1}{2} + 1 = \\tfrac{3}{2}$.",
        "A figura confere: a nova circunferência encosta nas duas e na reta.",
      ],
      formula: "\\frac{1}{\\sqrt x} = \\frac{1}{\\sqrt R} + \\frac{1}{\\sqrt r} \\;\\Rightarrow\\; x = \\frac49",
      focus: ["c3", "c1", "c2"],
      checks: [
        { expr: "dist(O1,O3)", equals: "4 + 4/9", label: "tangente à de raio 4" },
        { expr: "dist(O2,O3)", equals: "1 + 4/9", label: "tangente à de raio 1" },
        { expr: "dist(O3,t)", equals: "4/9", label: "tangente à reta $t$" },
      ],
    },
  ],
  answer: { text: "$x = \\dfrac{4}{9}$", check: { expr: "radius(c3)", equals: "4/9" } },
};

export const SOLVED_EXAMPLES: SolutionScript[] = [incentroCircuncentro, tresCirculos];
