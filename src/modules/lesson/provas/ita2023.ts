/**
 * ITA 2023, 1ª fase: questões de matemática (37 a 48).
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url). Dicas e
 * resoluções feitas para o app, sem copiar resoluções de cursinhos; respostas
 * conferidas com o gabarito oficial.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2023-1", exam: "ITA", year: 2023, phase: "1ª fase",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2023/1fase/ita2023_1fase_prova.pdf",
  answers: "oficial",
};

const q = (number: number) => ({ id: `ita-2023-1-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(37), theme: "algebra", topic: "Determinantes e equação com raiz única", difficulty: 4, tools: [],
    statement: [
      "Considere $A \\in M_3(\\mathbb{R})$ tal que existe um único número real $x$ que satisfaz a equação $\\det(\\sqrt[3]{2}\\,x^2 A) + \\det(xA^3) = \\det A^2$. Então, $x + \\det A$ é",
    ],
    options: ["$-5$.", "$-4$.", "$-3$.", "$-2$.", "$-1$."],
    correct: 2,
    hint: "Em ordem 3, $\\det(kA) = k^3 \\det A$. Chame $d = \\det A$ e $t = x^3$.",
    solution: [
      "Com $d = \\det A$: $2x^6 d + x^3 d^3 = d^2$. Se $d = 0$, todo $x$ serve; então $d \\ne 0$ e $2t^2 + d^2 t - d = 0$, com $t = x^3$.",
      "Como $t \\mapsto x$ é bijeção, a raiz única pede discriminante nulo: $d^4 + 8d = 0 \\Rightarrow d = -2$. Daí $t = -\\frac{d^2}{4} = -1$, $x = -1$ e $x + \\det A = -3$.",
    ],
  },
  {
    ...q(38), theme: "algebra", topic: "Iteração de função complexa", difficulty: 2, tools: [],
    statement: [
      "Sejam $z \\in \\mathbb{C}$ e $f(z) = z^2 + i$. Para cada $n \\in \\mathbb{N}$, definimos $f^{(1)}(z) = f(z)$ e $f^{(n)}(z) = f(f^{(n-1)}(z))$. Então, $f^{(2023)}(0)$ é",
    ],
    options: ["$1 - i$.", "$i - 1$.", "$-1 - i$.", "$i$.", "$-i$."],
    correct: 4,
    hint: "Calcule os primeiros termos e procure um ciclo.",
    solution: [
      "$f(0) = i$, $f(i) = -1 + i$, $f(-1 + i) = -2i + i = -i$, $f(-i) = -1 + i$.",
      "A partir do 2º termo, a sequência alterna $-1 + i$ (ordem par) e $-i$ (ordem ímpar). Como $2023$ é ímpar, $f^{(2023)}(0) = -i$.",
    ],
  },
  {
    ...q(39), theme: "plana", topic: "Polígonos com ângulos em progressão aritmética", difficulty: 3, tools: [],
    statement: [
      "Considere as afirmações:",
      "**I.** Se $P$ é um polígono convexo de $n$ lados iguais, então $P$ é um polígono regular.",
      "**II.** Seja $P$ um polígono convexo de 6 lados. Se seus ângulos internos, listados em ordem crescente, formam uma progressão aritmética, então a soma do menor e do maior ângulo interno de $P$ é $240°$.",
      "**III.** Existe um polígono convexo de 100 lados cujos ângulos internos, listados em ordem crescente, formam uma progressão aritmética de razão $r = 1°$.",
      "É (são) sempre verdadeira(s):",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas II e III.", "nenhuma."],
    correct: 1,
    hint: "A soma dos ângulos internos de um polígono de $n$ lados é $(n - 2) \\cdot 180°$. Numa PA, a média é a média dos extremos.",
    solution: [
      "I: o losango tem lados iguais e não é regular. Falsa. II: a soma é $720°$ e a média dos 6 ângulos é $120°$; numa PA, menor + maior $= 2 \\cdot 120° = 240°$. Verdadeira.",
      "III: soma $98 \\cdot 180° = 17640°$, média $176{,}4°$. Com razão $1°$, o maior ângulo seria $176{,}4° + 49{,}5° = 225{,}9° > 180°$: não é convexo. Falsa.",
    ],
  },
  {
    ...q(40), theme: "algebra", topic: "Média harmônica das raízes (Girard)", difficulty: 2, tools: [],
    statement: [
      "A média harmônica de $n$ números reais positivos $a_1, a_2, \\dots, a_n$ é $H = \\dfrac{n}{\\frac{1}{a_1} + \\frac{1}{a_2} + \\dots + \\frac{1}{a_n}}$.",
      "Sabendo que o polinômio $p(x) = 30x^3 - 113x^2 + 108x - 30$ possui três raízes reais positivas, a média harmônica das raízes de $p(x)$ é",
    ],
    options: ["$\\frac23$.", "$\\frac{5}{18}$.", "$\\frac56$.", "$1$.", "$3$."],
    correct: 2,
    hint: "$\\frac1{r_1} + \\frac1{r_2} + \\frac1{r_3} = \\frac{r_1 r_2 + r_1 r_3 + r_2 r_3}{r_1 r_2 r_3}$.",
    solution: [
      "Girard: $r_1 r_2 + r_1 r_3 + r_2 r_3 = \\frac{108}{30}$ e $r_1 r_2 r_3 = \\frac{30}{30} = 1$. A soma dos inversos é $3{,}6$.",
      "$H = \\frac{3}{3{,}6} = \\frac56$.",
    ],
  },
  {
    ...q(41), theme: "funcoes", topic: "Comparação de exponenciais", difficulty: 2, tools: ["functions"],
    statement: [
      "Sejam $f$ e $g$ funções reais definidas da seguinte forma: $f(x) = 3^{2x}$ e $g(x) = 3^x - 2^x$. Considere as afirmações:",
      "**I.** $g(x) \\ge 0$, para todo $x \\in \\mathbb{R}$.",
      "**II.** $f(x) \\ge g(x)$, para todo $x \\in \\mathbb{R}$.",
      "**III.** $f(x) + g(x) \\ge 0$, para todo $x \\in \\mathbb{R}$.",
      "É (são) sempre verdadeira(s):",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "todas.", "nenhuma."],
    correct: 1,
    hint: "Separe $x < 0$ e $x \\ge 0$. Para $x < 0$, quem é maior: $3^x$ ou $2^x$?",
    solution: [
      "I: para $x < 0$, $3^x < 2^x$, então $g(x) < 0$. Falsa. II: para $x < 0$, $g(x) < 0 < f(x)$; para $x \\ge 0$, $f(x) = 9^x \\ge 3^x > 3^x - 2^x$. Verdadeira.",
      "III: em $x = -2$, $f + g = \\frac1{81} + \\frac19 - \\frac14 < 0$. Falsa.",
    ],
    solutionScene: fn(["y = 3^(2x)", "y = 3^x - 2^x", "y = 3^(2x) + 3^x - 2^x"], -1, 0.3, 90),
  },
  {
    ...q(42), theme: "plana", topic: "Retângulo inscrito no triângulo 30-60-90", difficulty: 2, tools: [],
    statement: [
      "Seja $ABC$ um triângulo retângulo tal que $B\\hat{A}C = 30°$. Considere $D$ um ponto na hipotenusa $\\overline{AC}$ e retas $r$ e $s$ passando por $D$, paralelas aos lados $\\overline{AB}$ e $\\overline{BC}$, respectivamente. Se $E = r \\cap \\overline{BC}$, $F = s \\cap \\overline{AB}$ e $m(\\overline{BC}) = 1$, o menor valor possível para $m(\\overline{EF})$ é",
    ],
    options: ["$\\frac{\\sqrt2}{5}$.", "$\\frac{\\sqrt2}{2}$.", "$\\frac{\\sqrt3}{3}$.", "$\\frac{\\sqrt3}{2}$.", "$\\sqrt3$."],
    correct: 3,
    hint: "$BEDF$ é um retângulo. As diagonais de um retângulo são iguais.",
    solution: [
      "$BEDF$ é retângulo, então $EF = BD$. O menor $BD$ com $D$ na hipotenusa é a altura relativa a ela.",
      "Com $BC = 1$, $AB = \\sqrt3$ e $AC = 2$: altura $= \\frac{AB \\cdot BC}{AC} = \\frac{\\sqrt3}{2}$.",
    ],
  },
  {
    ...q(43), theme: "algebra", topic: "Potências de complexo e soma geométrica", difficulty: 3, tools: [],
    statement: [
      "Dado $z = 5 - 5i \\in \\mathbb{C}$, definimos $f(n) = |z^{(2n+1)} + \\bar{z}^{(2n+1)}|$ para cada $n \\in \\mathbb{N}$. A soma de $f(n)$ para $n$ de 1 até 20 é",
    ],
    options: [
      "$250(50^{21} - 1)/49$.",
      "$500\\sqrt2(50^{20} - 1)/49$.",
      "$1000(50^{21} - 1)/49$.",
      "$500(50^{20} - 1)/49$.",
      "nenhuma das alternativas anteriores.",
    ],
    correct: 3,
    hint: "$w + \\bar w = 2\\,\\mathrm{Re}(w)$. Escreva $z$ na forma trigonométrica.",
    solution: [
      "$z = 5\\sqrt2\\,(\\cos(-\\tfrac{\\pi}{4}) + i\\sin(-\\tfrac{\\pi}{4}))$. Então $f(n) = 2(5\\sqrt2)^{2n+1}\\,|\\cos\\tfrac{(2n+1)\\pi}{4}| = 2(5\\sqrt2)^{2n+1} \\cdot \\tfrac{\\sqrt2}{2} = 10 \\cdot 50^n$.",
      "Soma geométrica: $\\sum_{n=1}^{20} 10 \\cdot 50^n = 10 \\cdot \\frac{50(50^{20} - 1)}{49} = \\frac{500(50^{20} - 1)}{49}$.",
    ],
  },
  {
    ...q(44), theme: "analitica", topic: "Triângulo com os focos da hipérbole", difficulty: 2, tools: ["functions"],
    statement: [
      "Considere a hipérbole $H$ de equação $x^2 - \\frac{y^2}{4} = 1$. Seja $T$ um triângulo de vértices $P$, $F_1$, $F_2$, onde $F_1$ e $F_2$ são os focos de $H$ e $P$ um ponto em $H$. Sabendo que o perímetro de $T$ é $5\\sqrt5$, o produto da medida dos lados de $T$ é",
    ],
    options: ["$\\frac{41\\sqrt5}{2}$.", "$\\frac{41}{4}$.", "$\\frac{41\\sqrt5}{4}$.", "$\\frac{41}{8}$.", "$\\frac{41\\sqrt5}{8}$."],
    correct: 0,
    hint: "Na hipérbole, $|PF_1 - PF_2| = 2a$. Aqui $a = 1$, $b = 2$ e $c = \\sqrt5$.",
    solution: [
      "$F_1F_2 = 2\\sqrt5$, então $PF_1 + PF_2 = 5\\sqrt5 - 2\\sqrt5 = 3\\sqrt5$, e $|PF_1 - PF_2| = 2$.",
      "$PF_1 \\cdot PF_2 = \\frac{(3\\sqrt5)^2 - 2^2}{4} = \\frac{41}{4}$. Produto dos três lados: $2\\sqrt5 \\cdot \\frac{41}{4} = \\frac{41\\sqrt5}{2}$.",
    ],
    solutionScene: fn(["y = 2√(x² - 1)", "y = -2√(x² - 1)"], 0, 0, 45),
  },
  {
    ...q(45), theme: "probabilidade", topic: "Moedas retiradas a cada coroa", difficulty: 3, tools: [],
    statement: [
      "Um conjunto de moedas é lançado sucessivas vezes. Em cada lançamento, todas as moedas que resultam em coroa, e apenas estas, são retiradas. As demais moedas permanecem para o próximo lançamento. O jogo termina quando todas as moedas tiverem sido retiradas. A probabilidade de o jogo durar mais do que três rodadas, se for iniciado com quatro moedas, é",
    ],
    options: ["$1341/4096$.", "$1695/4096$.", "$2049/4096$.", "$2401/4096$.", "$2755/4096$."],
    correct: 1,
    hint: "Olhe cada moeda separadamente: ela continua depois de 3 rodadas só se der cara 3 vezes.",
    solution: [
      "Cada moeda sai nas 3 primeiras rodadas com probabilidade $1 - \\frac18 = \\frac78$, independente das outras. O jogo acaba em até 3 rodadas com probabilidade $\\left(\\frac78\\right)^4 = \\frac{2401}{4096}$.",
      "Durar mais de 3 rodadas: $1 - \\frac{2401}{4096} = \\frac{1695}{4096}$.",
    ],
  },
  {
    ...q(46), theme: "espacial", topic: "Sólido de revolução em torno da hipotenusa", difficulty: 3, tools: [],
    statement: [
      "A medida da hipotenusa de um triângulo retângulo é igual a $10\\ cm$. O volume do sólido gerado pela rotação deste triângulo em torno de um eixo que contém a hipotenusa é $30\\pi\\ cm^3$. O perímetro desse triângulo é, em $cm$, igual a",
    ],
    options: ["$10 + 4\\sqrt7$.", "$10 + 5\\sqrt7$.", "$10 + 2\\sqrt{10}$.", "$10 + 3\\sqrt{10}$.", "$10 + 4\\sqrt{10}$."],
    correct: 4,
    hint: "O sólido são dois cones com a mesma base, de raio igual à altura $h$ relativa à hipotenusa.",
    solution: [
      "Os dois cones somam altura $10$: $V = \\frac13\\pi h^2 \\cdot 10 = 30\\pi \\Rightarrow h = 3$. Com catetos $b$ e $c$: $bc = 10h = 30$ e $b^2 + c^2 = 100$.",
      "$(b + c)^2 = 100 + 60 = 160 \\Rightarrow b + c = 4\\sqrt{10}$. Perímetro: $10 + 4\\sqrt{10}$.",
    ],
  },
  {
    ...q(47), theme: "trigonometria", topic: "Equação trigonométrica sem solução", difficulty: 3, tools: ["functions"],
    statement: [
      "Considere a função real $f(x) = \\cos(x) \\cdot \\left[\\cos\\left(\\frac{x}{3}\\right) + 2\\,\\mathrm{sen}(x)\\right] - \\mathrm{sen}(x) \\cdot \\mathrm{sen}\\left(\\frac{x}{3}\\right) - 2$, definida no intervalo $I = \\,]-4\\pi, 4\\pi[$. Sobre a equação $f(x) = 0$, podemos afirmar que",
    ],
    options: [
      "não admite soluções em $I$.",
      "admite uma única solução em $I$.",
      "admite exatamente duas soluções em $I$.",
      "admite exatamente três soluções em $I$.",
      "admite exatamente quatro soluções em $I$.",
    ],
    correct: 0,
    hint: "Junte $\\cos x \\cos\\frac{x}{3} - \\mathrm{sen}\\,x\\,\\mathrm{sen}\\frac{x}{3}$ e $2\\,\\mathrm{sen}\\,x \\cos x$.",
    solution: [
      "$f(x) = \\cos\\frac{4x}{3} + \\mathrm{sen}\\,2x - 2$. Como cada termo vale no máximo $1$, $f(x) = 0$ pede $\\cos\\frac{4x}{3} = 1$ e $\\mathrm{sen}\\,2x = 1$ ao mesmo tempo.",
      "$\\cos\\frac{4x}{3} = 1 \\Rightarrow x = \\frac{3k\\pi}{2}$, e aí $\\mathrm{sen}\\,2x = \\mathrm{sen}(3k\\pi) = 0$. Não há solução.",
    ],
    solutionScene: fn(["y = cos(4x/3) + sin(2x) - 2", "y = 0"], 0, -1.5, 30),
  },
  {
    ...q(48), theme: "combinatoria", topic: "Coeficientes de potências múltiplas de 3", difficulty: 4, tools: [],
    statement: [
      "Na expansão de $[1 + x^2 - x^3 + x^4]^{10}$, a soma de todos os coeficientes das potências múltiplas de 3 é",
    ],
    options: ["$114$.", "$228$.", "$342$.", "$456$.", "$570$."],
    correct: 2,
    hint: "Use as raízes cúbicas da unidade: $1 + \\omega^k + \\omega^{2k}$ vale $3$ se $3 \\mid k$ e $0$ caso contrário.",
    solution: [
      "Com $P(x) = (1 + x^2 - x^3 + x^4)^{10}$, a soma pedida é $\\frac{P(1) + P(\\omega) + P(\\omega^2)}{3}$.",
      "$P(1) = 2^{10} = 1024$. Em $\\omega$: $1 + \\omega^2 - 1 + \\omega = -1$, então $P(\\omega) = P(\\omega^2) = 1$. Soma: $\\frac{1024 + 2}{3} = 342$.",
    ],
  },
];
