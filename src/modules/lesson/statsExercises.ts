/**
 * Exercícios de estatística e probabilidade (área "stats" do modo aula).
 * As cenas mostram os dados na aba Estatística sem as linhas de média/mediana,
 * para não entregar a resposta; a cena da resolução mostra tudo.
 */
import { texNum as t } from "./answer";
import type { ExerciseGen, Rng } from "./exercises";
import type { StatsScene } from "./scene";
import { choose, medianOf } from "../stats/stats";

const HIDE = { mean: false, median: false, mode: false, sd: false, box: false };
const list = (vs: number[]) => vs.map((v) => String(v).replace(".", ",")).join("; ");
const texList = (vs: number[]) => vs.map((v) => t(v)).join(";\\ ");
const shuffle = <T,>(r: Rng, xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const fracTex = (n: number, d: number) => { const g = gcd(n, d); return d / g === 1 ? String(n / g) : `\\dfrac{${n / g}}{${d / g}}`; };

const dataScene = (vs: number[], title: string, show: boolean, extra: Partial<StatsScene["options"]> = {}): StatsScene => ({
  module: "stats", mode: "analise", data: list(vs), title, unit: "",
  options: { chart: "pontos", ...(show ? { mean: true, median: true, mode: true, box: true } : HIDE), ...extra },
});

const media: ExerciseGen = {
  id: "est-media", area: "stats", title: "Média aritmética",
  make: (r) => {
    const n = r.int(5, 7);
    const m = r.int(4, 8);
    // Valores em torno de m que somam n·m (média exata)
    let vs: number[] = [];
    for (let tries = 0; tries < 50; tries++) {
      vs = Array.from({ length: n - 1 }, () => Math.max(0, Math.min(10, m + r.int(-3, 3))));
      const last = n * m - vs.reduce((a, b) => a + b, 0);
      if (last >= 0 && last <= 10) { vs.push(last); break; }
      vs = Array(n).fill(m);
    }
    const sum = vs.reduce((a, b) => a + b, 0);
    const mean = sum / n;
    return {
      prompt: [`As notas de ${n} alunos numa prova foram: $${texList(vs)}$.`, "Qual é a **média** das notas?"],
      answer: { type: "number", value: mean },
      hint: "Some todas as notas e divida pela quantidade de alunos.",
      solution: [`Soma: $${vs.map((v) => t(v)).join(" + ")} = ${t(sum)}$`, `Média: $\\bar{x} = \\dfrac{${t(sum)}}{${n}} = ${t(mean)}$`, "No gráfico de pontos, a média é o ponto de equilíbrio da gangorra."],
      scene: dataScene(vs, "Notas", false),
      reveal: dataScene(vs, "Notas", true),
    };
  },
};

const mediana: ExerciseGen = {
  id: "est-mediana", area: "stats", title: "Mediana",
  make: (r) => {
    const n = r.pick([6, 7, 8, 9]);
    const vs = Array.from({ length: n }, () => r.int(1, 20));
    const sorted = [...vs].sort((a, b) => a - b);
    const md = medianOf(sorted);
    const h = Math.floor(n / 2);
    return {
      prompt: [`O tempo (em minutos) que ${n} alunos levam até a escola é: $${texList(vs)}$.`, "Qual é a **mediana** desses tempos?"],
      answer: { type: "number", value: md },
      hint: n % 2 ? "Coloque os valores em ordem crescente (rol). A mediana é o valor do meio." : "Coloque em ordem crescente. Com uma quantidade par de valores, a mediana é a média dos dois do meio.",
      solution: [
        `Rol: $${texList(sorted)}$`,
        n % 2
          ? `São ${n} valores: o do meio é o ${h + 1}º, $Md = ${t(md)}$.`
          : `São ${n} valores: os do meio são o ${h}º e o ${h + 1}º. $Md = \\dfrac{${t(sorted[h - 1])} + ${t(sorted[h])}}{2} = ${t(md)}$`,
      ],
      scene: { ...dataScene(vs, "Tempo até a escola (min)", false) },
      reveal: dataScene(vs, "Tempo até a escola (min)", true),
    };
  },
};

const moda: ExerciseGen = {
  id: "est-moda", area: "stats", title: "Moda",
  make: (r) => {
    const mode = r.int(34, 40);
    const others = shuffle(r, [33, 34, 35, 36, 37, 38, 39, 40, 41].filter((v) => v !== mode)).slice(0, 5);
    const vs = shuffle(r, [mode, mode, mode, ...others, others[0], others[1]]);
    return {
      prompt: [`Uma loja anotou o número dos últimos tênis vendidos: $${texList(vs)}$.`, "Qual é a **moda**?"],
      answer: { type: "number", value: mode },
      hint: "A moda é o valor que aparece mais vezes.",
      solution: [`O ${mode} aparece 3 vezes; nenhum outro aparece mais que 2. Logo, $Mo = ${mode}$.`, "Para o dono da loja, a moda diz qual número deixar com mais estoque."],
      scene: { ...dataScene(vs, "Números vendidos", false), options: { chart: "barras", ...HIDE } },
      reveal: { ...dataScene(vs, "Números vendidos", true), options: { chart: "barras", mode: true, mean: false, median: false, box: false } },
    };
  },
};

const DEVIATIONS: number[][] = [[-2, -1, 0, 1, 2], [-3, -1, 1, 3], [-2, -2, 2, 2], [-3, 0, 3], [-1, -1, 1, 1], [-4, 0, 0, 4], [-2, 0, 0, 2], [-3, -3, 3, 3]];

const desvio: ExerciseGen = {
  id: "est-desvio", area: "stats", title: "Variância e desvio padrão",
  make: (r) => {
    const dev = r.pick(DEVIATIONS);
    const m = r.int(5, 12);
    const vs = shuffle(r, dev.map((d) => m + d));
    const n = vs.length;
    const ss = dev.reduce((a, d) => a + d * d, 0);
    const variance = ss / n, sd = Math.sqrt(variance);
    const askSd = Number.isInteger(sd) || r() < 0.5;
    const sdTex = Number.isInteger(sd) ? t(sd) : `\\sqrt{${t(variance)}} \\approx ${t(sd)}`;
    return {
      prompt: [
        `Considere os dados $${texList(vs)}$ (média $\\bar{x} = ${m}$).`,
        askSd ? "Qual é o **desvio padrão** (populacional, dividindo por $n$)? Pode responder com raiz, como √2." : "Qual é a **variância** (populacional, dividindo por $n$)?",
      ],
      answer: askSd ? { type: "number", value: sd, tex: sdTex } : { type: "number", value: variance },
      hint: "Calcule o desvio de cada valor em relação à média, eleve ao quadrado, some e divida por $n$. O desvio padrão é a raiz da variância.",
      solution: [
        `Desvios: $${dev.map((d) => (d < 0 ? `(${d})` : String(d))).join(",\\ ")}$`,
        `Quadrados: $${dev.map((d) => d * d).join(" + ")} = ${ss}$`,
        `Variância: $\\sigma^2 = \\dfrac{${ss}}{${n}} = ${t(variance)}$`,
        `Desvio padrão: $\\sigma = ${sdTex}$`,
      ],
      scene: dataScene(vs, "Dados", false),
      reveal: dataScene(vs, "Dados", true, { sd: true, mean: true, median: false }),
    };
  },
};

const dados: ExerciseGen = {
  id: "est-dados", area: "stats", title: "Soma de dois dados",
  make: (r) => {
    const s = r.int(3, 11);
    const ways = 6 - Math.abs(7 - s);
    const pairs: string[] = [];
    for (let a = 1; a <= 6; a++) { const b = s - a; if (b >= 1 && b <= 6) pairs.push(`(${a},${b})`); }
    return {
      prompt: ["Dois dados comuns são lançados.", `Qual é a probabilidade de a **soma** das faces ser **${s}**? Responda em fração (ex.: 1/12).`],
      answer: { type: "number", value: ways / 36, tex: fracTex(ways, 36) },
      hint: "Há $6 \\cdot 6 = 36$ pares possíveis, todos igualmente prováveis. Conte quantos pares dão essa soma.",
      solution: [`Pares com soma ${s}: $${pairs.join(",\\ ")}$, ou seja, ${ways} de 36.`, `$P = \\dfrac{${ways}}{36} = ${fracTex(ways, 36)} \\approx ${t((ways / 36) * 100, 1)}\\%$`],
      reveal: { module: "stats", mode: "dados", sim: { dados: { dice: 2 } }, trials: 3600 },
    };
  },
};

const moedas: ExerciseGen = {
  id: "est-moedas", area: "stats", title: "Caras em várias moedas",
  make: (r) => {
    const n = r.pick([3, 4]);
    const k = r.int(1, n - 1);
    const c = choose(n, k), total = 2 ** n;
    return {
      prompt: [`Lançamos ${n} moedas honestas.`, `Qual é a probabilidade de saírem **exatamente ${k} ${k === 1 ? "cara" : "caras"}**?`],
      answer: { type: "number", value: c / total, tex: fracTex(c, total) },
      hint: `São $2^{${n}} = ${total}$ resultados igualmente prováveis. Quantos deles têm ${k} ${k === 1 ? "cara" : "caras"}? Use a combinação $C_{${n},${k}}$.`,
      solution: [`Casos favoráveis: $C_{${n},${k}} = \\binom{${n}}{${k}} = ${c}$`, `Casos possíveis: $2^{${n}} = ${total}$`, `$P = \\dfrac{${c}}{${total}} = ${fracTex(c, total)}$`],
      reveal: { module: "stats", mode: "moedas", sim: { moedas: { coins: n, p: 0.5 } }, trials: 2000 },
    };
  },
};

const urna: ExerciseGen = {
  id: "est-urna", area: "stats", title: "Urna sem reposição",
  make: (r) => {
    const red = r.int(2, 5), blue = r.int(2, 5), T = red + blue;
    const same = r() < 0.5;
    const n1 = red * (red - 1), d1 = T * (T - 1);
    const nDiff = 2 * red * blue;
    const num = same ? n1 : nDiff;
    const leaves = same ? ["VV"] : ["VA", "AV"];
    return {
      prompt: [
        `Uma urna tem ${red} bolas vermelhas e ${blue} azuis. Retiramos duas bolas, **sem reposição**.`,
        same ? "Qual é a probabilidade de as **duas serem vermelhas**?" : "Qual é a probabilidade de as bolas terem **cores diferentes**?",
      ],
      answer: { type: "number", value: num / d1, tex: fracTex(num, d1) },
      hint: "Monte a árvore: na segunda retirada a urna tem uma bola a menos. Multiplique ao longo do caminho e some os caminhos do evento.",
      solution: same
        ? [`$P(VV) = \\dfrac{${red}}{${T}} \\cdot \\dfrac{${red - 1}}{${T - 1}} = ${fracTex(n1, d1)}$`]
        : [
          `$P(VA) = \\dfrac{${red}}{${T}} \\cdot \\dfrac{${blue}}{${T - 1}}$ e $P(AV) = \\dfrac{${blue}}{${T}} \\cdot \\dfrac{${red}}{${T - 1}}$`,
          `$P = 2 \\cdot \\dfrac{${red} \\cdot ${blue}}{${T} \\cdot ${T - 1}} = ${fracTex(nDiff, d1)}$`,
        ],
      reveal: { module: "stats", mode: "arvore", sim: { arvore: { red, blue, draws: 2, replace: false, event: leaves } }, trials: 500 },
    };
  },
};

const binomial: ExerciseGen = {
  id: "est-binomial", area: "stats", title: "Distribuição binomial",
  make: (r) => {
    const n = r.pick([4, 5, 6]);
    const k = r.int(1, n - 1);
    const pd = r.pick([2, 3, 4]);
    const c = choose(n, k);
    const num = c * (pd - 1) ** (n - k), den = pd ** n;
    return {
      prompt: [
        `Um aluno chuta ${n} questões de múltipla escolha, cada uma com ${pd} alternativas (só uma certa).`,
        `Qual é a probabilidade de ele acertar **exatamente ${k}**? Pode responder em fração.`,
      ],
      answer: { type: "number", value: num / den, tex: fracTex(num, den) },
      hint: `Cada questão é um "sucesso" com probabilidade $p = \\tfrac{1}{${pd}}$. Use $P(X = k) = \\binom{n}{k} p^k (1-p)^{n-k}$.`,
      solution: [
        `$P(X = ${k}) = \\binom{${n}}{${k}} \\left(\\tfrac{1}{${pd}}\\right)^{${k}} \\left(\\tfrac{${pd - 1}}{${pd}}\\right)^{${n - k}}$`,
        `$= ${c} \\cdot \\dfrac{${(pd - 1) ** (n - k)}}{${den}} = ${fracTex(num, den)} \\approx ${t((num / den) * 100, 1)}\\%$`,
      ],
      reveal: { module: "stats", mode: "binomial", sim: { binomial: { n, p: 1 / pd, a: k, b: k, galton: false, normal: false } } },
    };
  },
};

const NORMAL_CASES = [
  { lo: -1, hi: 1, p: 0.6827, label: "entre $\\mu - \\sigma$ e $\\mu + \\sigma$", ans: "68%" },
  { lo: -2, hi: 2, p: 0.9545, label: "entre $\\mu - 2\\sigma$ e $\\mu + 2\\sigma$", ans: "95%" },
  { lo: 1, hi: 9, p: 0.1587, label: "acima de $\\mu + \\sigma$", ans: "16%" },
  { lo: -9, hi: -2, p: 0.0228, label: "abaixo de $\\mu - 2\\sigma$", ans: "2,5%" },
  { lo: 0, hi: 9, p: 0.5, label: "acima da média", ans: "50%" },
];

const normal: ExerciseGen = {
  id: "est-normal", area: "stats", title: "Regra 68–95–99,7",
  make: (r) => {
    const c = r.pick(NORMAL_CASES);
    const mu = r.pick([160, 165, 170]), sigma = r.pick([5, 6, 8, 10]);
    const val = (z: number) => mu + z * sigma;
    const desc = c.lo === -9 ? `abaixo de ${val(c.hi)} cm` : c.hi === 9 ? `acima de ${val(c.lo)} cm` : `entre ${val(c.lo)} cm e ${val(c.hi)} cm`;
    const options = ["2,5%", "16%", "50%", "68%", "95%"];
    const region = c.lo === -9 ? "abaixo" : c.hi === 9 ? "acima" : "entre";
    return {
      prompt: [
        `As alturas dos alunos de uma escola seguem uma distribuição normal com média $\\mu = ${mu}$ cm e desvio padrão $\\sigma = ${sigma}$ cm.`,
        `Aproximadamente que porcentagem dos alunos tem altura **${desc}**?`,
      ],
      answer: { type: "choice", options, correct: options.indexOf(c.ans) },
      hint: "Escreva os limites como $\\mu \\pm k\\sigma$ e lembre: cerca de 68% fica a 1 desvio da média, 95% a 2 desvios, e a curva é simétrica.",
      solution: [`O intervalo é ${c.label}.`, `Pela regra 68–95–99,7 e pela simetria da curva, a porcentagem é cerca de **${c.ans}** (o valor exato é ${t(c.p * 100, 1)}%).`],
      reveal: {
        module: "stats", mode: "normal",
        sim: { normal: { mu, sigma, unit: "cm", region, a: region === "abaixo" ? val(c.hi) : val(c.lo), b: val(c.hi), rule: true } },
      },
    };
  },
};

export const STATS_GENERATORS: ExerciseGen[] = [media, mediana, moda, desvio, dados, moedas, urna, binomial, normal];
