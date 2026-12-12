/**
 * ITA 2004, 3º dia (matemática, prova de dezembro de 2003): testes 1 a 20 e
 * discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url; o texto foi
 * transcrito da resolução comentada do Objetivo, que reproduz a prova). Dicas e
 * resoluções feitas para o app; respostas conferidas com o Objetivo.
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2004-3", exam: "ITA", year: 2004, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2004/3dia/ita2004_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2004-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Pertinência e inclusão", difficulty: 1, tools: [],
    statement: [
      "Considere as seguintes afirmações sobre o conjunto $U = \\{0, 1, 2, 3, 4, 5, 6, 7, 8, 9\\}$:",
      "I. $\\emptyset \\in U$ e $n(U) = 10$.",
      "II. $\\emptyset \\subset U$ e $n(U) = 10$.",
      "III. $5 \\in U$ e $\\{5\\} \\subset U$.",
      "IV. $\\{0, 1, 2, 5\\} \\cap \\{5\\} = 5$.",
      "Pode-se dizer, então, que é (são) verdadeira(s)",
    ],
    options: ["apenas I e III.", "apenas II e IV.", "apenas II e III.", "apenas IV.", "todas as afirmações."],
    correct: 2,
    hint: "Elemento pertence ($\\in$), conjunto está contido ($\\subset$). Uma interseção de conjuntos é um conjunto.",
    solution: [
      "I é falsa: $\\emptyset$ não é elemento de $U$ (mas é subconjunto de todo conjunto, então II é verdadeira).",
      "III é verdadeira. IV é falsa: a interseção é o conjunto $\\{5\\}$, não o número $5$.",
    ],
  },
  {
    ...q(2), theme: "algebra", topic: "Racionais e irracionais", difficulty: 1, tools: [],
    statement: [
      "Seja o conjunto $S = \\{r \\in \\mathbb{Q} : r \\ge 0 \\text{ e } r^2 \\le 2\\}$, sobre o qual são feitas as seguintes afirmações:",
      "I. $\\dfrac{5}{4} \\in S$ e $\\dfrac{7}{5} \\in S$.",
      "II. $\\{x \\in \\mathbb{R} : 0 \\le x \\le \\sqrt{2}\\} \\cap S = \\emptyset$.",
      "III. $\\sqrt{2} \\in S$.",
      "Pode-se dizer, então, que é (são) verdadeira(s) apenas",
    ],
    options: ["I e II", "I e III", "II e III", "I", "II"],
    correct: 3,
    hint: "Calcule $(5/4)^2$ e $(7/5)^2$. Lembre que $S$ só tem racionais.",
    solution: [
      "$(5/4)^2 = 25/16 \\le 2$ e $(7/5)^2 = 49/25 \\le 2$: I é verdadeira.",
      "II é falsa: $5/4$ está nos dois conjuntos. III é falsa: $\\sqrt{2}$ é irracional.",
    ],
  },
  {
    ...q(3), theme: "funcoes", topic: "Inequação exponencial", difficulty: 2, tools: [],
    statement: [
      "Seja $\\alpha$ um número real, com $0 < \\alpha < 1$. Assinale a alternativa que representa o conjunto de todos os valores de $x$ tais que $\\alpha^{2x}\\left(\\dfrac{1}{\\sqrt{\\alpha}}\\right)^{2x^2} < 1$.",
    ],
    options: ["$]-\\infty, 0] \\cup [2, +\\infty[$", "$]-\\infty, 0[ \\cup ]2, +\\infty[$", "$]0, 2[$", "$]-\\infty, 0[$", "$]2, +\\infty[$"],
    correct: 2,
    hint: "Escreva tudo como potência de $\\alpha$. Com base entre 0 e 1, a desigualdade dos expoentes se inverte.",
    solution: [
      "$\\left(\\alpha^{-1/2}\\right)^{2x^2} = \\alpha^{-x^2}$, então a inequação é $\\alpha^{2x - x^2} < \\alpha^0$.",
      "Como $0 < \\alpha < 1$: $2x - x^2 > 0 \\iff 0 < x < 2$.",
    ],
  },
  {
    ...q(4), theme: "algebra", topic: "Forma trigonométrica", difficulty: 1, tools: [],
    statement: [
      "Considere a função $f: \\mathbb{R} \\to \\mathbb{C}$, $f(x) = 2\\cos x + 2i\\,\\text{sen}\\,x$. Então, $\\forall x, y \\in \\mathbb{R}$, o valor do produto $f(x)f(y)$ é igual a",
    ],
    options: ["$f(x + y)$", "$2f(x + y)$", "$4if(x + y)$", "$f(xy)$", "$2f(x) + 2if(y)$"],
    correct: 1,
    hint: "$f(x) = 2\\,\\text{cis}\\,x$. No produto, os módulos se multiplicam e os argumentos se somam.",
    solution: [
      "$f(x)f(y) = 2\\,\\text{cis}\\,x \\cdot 2\\,\\text{cis}\\,y = 4\\,\\text{cis}(x + y) = 2f(x + y)$.",
    ],
  },
  {
    ...q(5), theme: "combinatoria", topic: "Triângulos com pontos colineares", difficulty: 1, tools: [],
    statement: [
      "Considere 12 pontos distintos dispostos no plano, 5 dos quais estão numa mesma reta. Qualquer outra reta do plano contém, no máximo, 2 destes pontos. Quantos triângulos podemos formar com os vértices nestes pontos?",
    ],
    options: ["$210$", "$315$", "$410$", "$415$", "$521$"],
    correct: 0,
    hint: "Conte todos os trios e retire os trios alinhados.",
    solution: [
      "$\\binom{12}{3} - \\binom{5}{3} = 220 - 10 = 210$.",
    ],
  },
  {
    ...q(6), theme: "algebra", topic: "Matriz inversível", difficulty: 2, tools: [],
    statement: [
      "Seja $x \\in \\mathbb{R}$ e a matriz $A = \\begin{bmatrix} 2^x & (x^2 + 1)^{-1} \\\\ 2^x & \\log_2 5 \\end{bmatrix}$. Assinale a opção correta.",
    ],
    options: [
      "$\\forall x \\in \\mathbb{R}$, $A$ possui inversa.",
      "Apenas para $x > 0$, $A$ possui inversa.",
      "São apenas dois os valores de $x$ para os quais $A$ possui inversa.",
      "Não existe valor de $x$ para o qual $A$ possui inversa.",
      "Para $x = \\log_2 5$, $A$ não possui inversa.",
    ],
    correct: 0,
    hint: "Calcule o determinante e compare $\\log_2 5$ com $\\frac{1}{x^2 + 1}$.",
    solution: [
      "$\\det A = 2^x\\left(\\log_2 5 - \\dfrac{1}{x^2 + 1}\\right)$.",
      "$2^x > 0$, $\\log_2 5 > 2$ e $\\dfrac{1}{x^2 + 1} \\le 1$. Logo $\\det A > 0$ para todo $x$.",
    ],
  },
  {
    ...q(7), theme: "trigonometria", topic: "Funções trigonométricas inversas", difficulty: 2, tools: [],
    statement: [
      "Considerando as funções $\\arcsin: [-1, +1] \\to [-\\pi/2, \\pi/2]$ e $\\arccos: [-1, +1] \\to [0, \\pi]$, assinale o valor de $\\cos\\left(\\arcsin\\dfrac{3}{5} + \\arccos\\dfrac{4}{5}\\right)$.",
    ],
    options: ["$\\dfrac{6}{25}$", "$\\dfrac{7}{25}$", "$\\dfrac{1}{3}$", "$\\dfrac{2}{5}$", "$\\dfrac{5}{12}$"],
    correct: 1,
    hint: "No triângulo 3-4-5, o ângulo de seno $3/5$ é o mesmo de cosseno $4/5$.",
    solution: [
      "$\\arcsin\\frac{3}{5} = \\arccos\\frac{4}{5} = \\theta$, com $\\text{sen}\\,\\theta = \\frac{3}{5}$.",
      "$\\cos 2\\theta = 1 - 2\\,\\text{sen}^2\\theta = 1 - \\dfrac{18}{25} = \\dfrac{7}{25}$.",
    ],
  },
  {
    ...q(8), theme: "plana", topic: "Ângulos em PA", difficulty: 1, tools: [],
    statement: [
      "Considere um polígono convexo de nove lados, em que as medidas de seus ângulos internos constituem uma progressão aritmética de razão igual a $5^\\circ$. Então, seu maior ângulo mede, em graus,",
    ],
    options: ["$120$", "$130$", "$140$", "$150$", "$160$"],
    correct: 4,
    hint: "A soma é $(9 - 2)180^\\circ$, e o termo do meio de uma PA de 9 termos é a média.",
    solution: [
      "Soma $= 1260^\\circ$; termo do meio $a_5 = 1260^\\circ / 9 = 140^\\circ$.",
      "Maior ângulo: $a_9 = a_5 + 4 \\cdot 5^\\circ = 160^\\circ$ (menor que $180^\\circ$, ok).",
    ],
  },
  {
    ...q(9), theme: "algebra", topic: "Binômio de Newton", difficulty: 3, tools: [],
    statement: [
      "O termo independente de $x$ no desenvolvimento do binômio $\\left(\\sqrt{\\dfrac{3\\sqrt[3]{x}}{5x}} - \\sqrt[3]{\\dfrac{5x}{3\\sqrt{x}}}\\right)^{12}$ é",
    ],
    options: ["$729\\sqrt[3]{45}$", "$972\\sqrt[3]{15}$", "$891\\sqrt[3]{\\dfrac{3}{5}}$", "$376\\sqrt[3]{\\dfrac{5}{3}}$", "$165\\sqrt[3]{75}$"],
    correct: 4,
    hint: "Simplifique cada parcela: a primeira é $\\sqrt{3/5}\\,x^{-1/3}$ e a segunda é $\\sqrt[3]{5/3}\\,x^{1/6}$.",
    solution: [
      "Termo geral: $T_{k+1} = \\binom{12}{k}\\left(\\tfrac{3}{5}\\right)^{\\frac{12 - k}{2}}(-1)^k\\left(\\tfrac{5}{3}\\right)^{\\frac{k}{3}} x^{-\\frac{12 - k}{3} + \\frac{k}{6}}$.",
      "Expoente zero: $-\\dfrac{12 - k}{3} + \\dfrac{k}{6} = 0 \\iff k = 8$.",
      "$T_9 = 495\\left(\\tfrac{3}{5}\\right)^2\\left(\\tfrac{5}{3}\\right)^{8/3} = 495\\left(\\tfrac{5}{3}\\right)^{2/3} = 495\\sqrt[3]{\\tfrac{25}{9}} = 495 \\cdot \\dfrac{\\sqrt[3]{75}}{3} = 165\\sqrt[3]{75}$.",
    ],
  },
  {
    ...q(10), theme: "algebra", topic: "Propriedades do determinante", difficulty: 2, tools: [],
    statement: [
      "Considere as afirmações dadas a seguir, em que $A$ é uma matriz quadrada $n \\times n$, $n \\ge 2$:",
      "I. O determinante de $A$ é nulo se, e somente se, $A$ possui uma linha ou uma coluna nula.",
      "II. Se $A = (a_{ij})$ é tal que $a_{ij} = 0$ para $i > j$, com $i, j = 1, 2, \\ldots, n$, então $\\det A = a_{11}a_{22}\\cdots a_{nn}$.",
      "III. Se $B$ for obtida de $A$, multiplicando-se a primeira coluna por $\\sqrt{2} + 1$ e a segunda por $\\sqrt{2} - 1$, mantendo-se inalteradas as demais colunas, então $\\det B = \\det A$.",
      "Então, podemos afirmar que é (são) verdadeira(s)",
    ],
    options: ["apenas II.", "apenas III.", "apenas I e II.", "apenas II e III.", "todas."],
    correct: 3,
    hint: "Para I, pense em duas linhas iguais. Para III, multiplique os dois fatores.",
    solution: [
      "I é falsa: $\\begin{bmatrix} 1 & 1 \\\\ 1 & 1 \\end{bmatrix}$ tem determinante nulo sem linha nula.",
      "II é verdadeira (matriz triangular). III é verdadeira: $\\det B = (\\sqrt{2} + 1)(\\sqrt{2} - 1)\\det A = \\det A$.",
    ],
  },
  {
    ...q(11), theme: "espacial", topic: "Pirâmide hexagonal e cilindro", difficulty: 2, tools: [],
    statement: [
      "Considere um cilindro circular reto, de volume igual a $360\\pi$ cm³, e uma pirâmide regular cuja base hexagonal está inscrita na base do cilindro. Sabendo que a altura da pirâmide é o dobro da altura do cilindro e que a área da base da pirâmide é de $54\\sqrt{3}$ cm², então, a área lateral da pirâmide mede, em cm²,",
    ],
    options: ["$18\\sqrt{427}$", "$27\\sqrt{427}$", "$36\\sqrt{427}$", "$108\\sqrt{3}$", "$45\\sqrt{427}$"],
    correct: 0,
    hint: "Da área do hexágono tire o raio $R$; do volume do cilindro tire a altura.",
    solution: [
      "$6 \\cdot \\dfrac{R^2\\sqrt{3}}{4} = 54\\sqrt{3} \\Rightarrow R = 6$. Cilindro: $\\pi \\cdot 36 \\cdot H = 360\\pi \\Rightarrow H = 10$; pirâmide: $h = 20$.",
      "Apótema da base: $3\\sqrt{3}$. Apótema da pirâmide: $\\sqrt{27 + 400} = \\sqrt{427}$.",
      "Área lateral: $6 \\cdot \\dfrac{6\\sqrt{427}}{2} = 18\\sqrt{427}$.",
    ],
  },
  {
    ...q(12), theme: "trigonometria", topic: "Equação biquadrada com parâmetro", difficulty: 3, tools: [],
    statement: [
      "O conjunto de todos os valores de $\\alpha$, $\\alpha \\in \\left]-\\dfrac{\\pi}{2}, \\dfrac{\\pi}{2}\\right[$, tais que as soluções da equação (em $x$) $x^4 - \\sqrt[4]{48}\\,x^2 + \\text{tg}\\,\\alpha = 0$ são todas reais, é",
    ],
    options: ["$\\left[-\\dfrac{\\pi}{3}, 0\\right]$", "$\\left[-\\dfrac{\\pi}{4}, \\dfrac{\\pi}{4}\\right]$", "$\\left[-\\dfrac{\\pi}{6}, \\dfrac{\\pi}{6}\\right]$", "$\\left[0, \\dfrac{\\pi}{3}\\right]$", "$\\left[\\dfrac{\\pi}{12}, \\dfrac{\\pi}{3}\\right]$"],
    correct: 3,
    hint: "Com $y = x^2$, a equação em $y$ precisa ter as duas raízes reais e não negativas.",
    solution: [
      "$y^2 - \\sqrt[4]{48}\\,y + \\text{tg}\\,\\alpha = 0$: precisa $\\Delta = \\sqrt{48} - 4\\,\\text{tg}\\,\\alpha \\ge 0$, isto é, $\\text{tg}\\,\\alpha \\le \\sqrt{3}$.",
      "A soma das raízes é positiva; para as duas serem $\\ge 0$, o produto $\\text{tg}\\,\\alpha \\ge 0$.",
      "$0 \\le \\text{tg}\\,\\alpha \\le \\sqrt{3} \\iff 0 \\le \\alpha \\le \\dfrac{\\pi}{3}$.",
    ],
  },
  {
    ...q(13), theme: "funcoes", topic: "Composição de quadráticas", difficulty: 3, tools: ["functions"],
    statement: [
      "Sejam as funções $f$ e $g$ definidas em $\\mathbb{R}$ por $f(x) = x^2 + \\alpha x$ e $g(x) = -(x^2 + \\beta x)$, em que $\\alpha$ e $\\beta$ são números reais. Considere que estas funções são tais que:",
      "$f$: valor mínimo $-1$, ponto de mínimo $< 0$; $g$: valor máximo $\\dfrac{9}{4}$, ponto de máximo $> 0$.",
      "Então, a soma de todos os valores de $x$ para os quais $(f \\circ g)(x) = 0$ é igual a",
    ],
    options: ["$0$", "$2$", "$4$", "$6$", "$8$"],
    correct: 3,
    hint: "O mínimo de $f$ é $-\\alpha^2/4$ e o máximo de $g$ é $\\beta^2/4$. O sinal dos vértices escolhe $\\alpha$ e $\\beta$.",
    solution: [
      "$-\\alpha^2/4 = -1$ e vértice $-\\alpha/2 < 0$: $\\alpha = 2$. $\\beta^2/4 = 9/4$ e vértice $-\\beta/2 > 0$: $\\beta = -3$.",
      "$f(g(x)) = g(x)\\,(g(x) + 2) = 0$, com $g(x) = -x^2 + 3x$.",
      "$g(x) = 0$: $x = 0$ ou $x = 3$. $g(x) = -2$: $x^2 - 3x - 2 = 0$, soma $3$ (raízes reais distintas).",
      "Soma total: $0 + 3 + 3 = 6$.",
    ],
    solutionScene: fn(["x^2 + 2x", "-x^2 + 3x", "-2"], 1, 0, 45),
  },
  {
    ...q(14), theme: "algebra", topic: "Complexos na elipse", difficulty: 2, tools: [],
    statement: [
      "Considere todos os números $z = x + iy$ que têm módulo $\\sqrt{7}/2$ e estão na elipse $x^2 + 4y^2 = 4$. Então, o produto deles é igual a",
    ],
    options: ["$\\dfrac{25}{9}$", "$\\dfrac{49}{16}$", "$\\dfrac{81}{25}$", "$\\dfrac{25}{7}$", "$4$"],
    correct: 1,
    hint: "Resolva $x^2 + y^2 = 7/4$ com $x^2 + 4y^2 = 4$.",
    solution: [
      "Subtraindo: $3y^2 = 9/4 \\Rightarrow y^2 = 3/4$ e $x^2 = 1$. São os quatro números $\\pm 1 \\pm \\frac{\\sqrt{3}}{2}i$.",
      "Cada par de conjugados tem produto $|z|^2 = 7/4$. Produto total: $(7/4)^2 = 49/16$.",
    ],
  },
  {
    ...q(15), theme: "algebra", topic: "Raiz dupla", difficulty: 2, tools: [],
    statement: [
      "Para algum número real $r$, o polinômio $8x^3 - 4x^2 - 42x + 45$ é divisível por $(x - r)^2$. Qual dos números abaixo está mais próximo de $r$?",
    ],
    options: ["$1{,}62$", "$1{,}52$", "$1{,}42$", "$1{,}32$", "$1{,}22$"],
    correct: 1,
    hint: "Uma raiz dupla também é raiz da derivada $24x^2 - 8x - 42$.",
    solution: [
      "$p'(x) = 24x^2 - 8x - 42 = 0 \\iff 12x^2 - 4x - 21 = 0 \\iff x = \\tfrac{3}{2}$ ou $x = -\\tfrac{7}{6}$.",
      "$p(3/2) = 27 - 9 - 63 + 45 = 0$: $r = 3/2 = 1{,}5$, mais perto de $1{,}52$.",
      "De fato $p(x) = (2x - 3)^2(2x + 5)$.",
    ],
  },
  {
    ...q(16), theme: "analitica", topic: "Lugar geométrico por determinante", difficulty: 2, tools: ["functions"],
    statement: [
      "Assinale a opção que representa o lugar geométrico dos pontos $(x, y)$ do plano que satisfazem a equação $\\det\\begin{bmatrix} x^2 + y^2 & x & y & 1 \\\\ 40 & 2 & 6 & 1 \\\\ 4 & 2 & 0 & 1 \\\\ 34 & 5 & 3 & 1 \\end{bmatrix} = 288$.",
    ],
    options: ["Uma elipse.", "Uma parábola.", "Uma circunferência.", "Uma hipérbole.", "Uma reta."],
    correct: 2,
    hint: "Note que $40 = 2^2 + 6^2$, $4 = 2^2 + 0^2$ e $34 = 5^2 + 3^2$. Desenvolva pela primeira linha.",
    solution: [
      "Desenvolvendo: $18x^2 + 18y^2 - 72x - 108y + 72 = 288$.",
      "Dividindo por $18$: $x^2 + y^2 - 4x - 6y - 12 = 0 \\iff (x - 2)^2 + (y - 3)^2 = 25$.",
      "Circunferência de centro $(2, 3)$ e raio $5$.",
    ],
    solutionScene: fn(["3 + √(25 - (x - 2)^2)", "3 - √(25 - (x - 2)^2)"], 2, 3, 28),
  },
  {
    ...q(17), theme: "algebra", topic: "Equação com conjugado", difficulty: 3, tools: [],
    statement: [
      "A soma das raízes da equação $z^3 + z^2 - |z|^2 + 2z = 0$, $z \\in \\mathbb{C}$, é igual a",
    ],
    options: ["$-2$", "$-1$", "$0$", "$1$", "$2$"],
    correct: 0,
    hint: "$z = 0$ é raiz. Para $z \\ne 0$, divida por $z$ e use $|z|^2/z = \\bar z$.",
    solution: [
      "Para $z \\ne 0$: $z^2 + z - \\bar z + 2 = 0$. Com $z = x + iy$: $x^2 - y^2 + 2 + 2iy(x + 1) = 0$.",
      "Parte imaginária: $y = 0$ (dá $x^2 = -2$, impossível) ou $x = -1$, e então $y^2 = 3$.",
      "Raízes: $0$, $-1 + \\sqrt{3}i$, $-1 - \\sqrt{3}i$. Soma $-2$.",
    ],
  },
  {
    ...q(18), theme: "algebra", topic: "Raízes com parâmetro", difficulty: 2, tools: [],
    statement: [
      "Dada a equação $x^3 + (m + 1)x^2 + (m + 9)x + 9 = 0$, em que $m$ é uma constante real, considere as seguintes afirmações:",
      "I. Se $m \\in \\,]-6, 6[$, então existe apenas uma raiz real.",
      "II. Se $m = -6$ ou $m = +6$, então existe raiz com multiplicidade 2.",
      "III. $\\forall m \\in \\mathbb{R}$, todas as raízes são reais.",
      "Então, podemos afirmar que é (são) verdadeira(s) apenas",
    ],
    options: ["I", "II", "III", "II e III", "I e II"],
    correct: 4,
    hint: "Teste $x = -1$.",
    solution: [
      "$x = -1$ é raiz para todo $m$: $x^3 + (m + 1)x^2 + (m + 9)x + 9 = (x + 1)(x^2 + mx + 9)$.",
      "$\\Delta = m^2 - 36$. Para $|m| < 6$, só $-1$ é real (I verdadeira, III falsa).",
      "Para $m = \\pm 6$: $x^2 \\pm 6x + 9 = (x \\pm 3)^2$, raiz dupla (II verdadeira).",
    ],
  },
  {
    ...q(19), theme: "plana", topic: "Segmento circular", difficulty: 2, tools: [],
    statement: [
      "Duas circunferências concêntricas $C_1$ e $C_2$ têm raios de $6$ cm e $6\\sqrt{2}$ cm, respectivamente. Seja $\\overline{AB}$ uma corda de $C_2$, tangente à $C_1$. A área da menor região delimitada pela corda $\\overline{AB}$ e pelo arco $\\overset{\\frown}{AB}$ mede, em cm²,",
    ],
    options: ["$9(\\pi - 3)$", "$18(\\pi + 3)$", "$18(\\pi - 2)$", "$18(\\pi + 2)$", "$16(\\pi + 3)$"],
    correct: 2,
    hint: "A distância do centro à corda é $6$ e o raio é $6\\sqrt{2}$: qual é o ângulo central?",
    solution: [
      "$\\cos(\\theta/2) = 6 / 6\\sqrt{2} = \\sqrt{2}/2 \\Rightarrow \\theta = 90^\\circ$.",
      "Segmento = setor − triângulo $= \\dfrac{\\pi \\cdot 72}{4} - \\dfrac{72}{2} = 18\\pi - 36 = 18(\\pi - 2)$.",
    ],
  },
  {
    ...q(20), theme: "espacial", topic: "Área e volume do cone", difficulty: 2, tools: [],
    statement: [
      "A área total da superfície de um cone circular reto, cujo raio da base mede $R$ cm, é igual à terça parte da área de um círculo de diâmetro igual ao perímetro da seção meridiana do cone. O volume deste cone, em cm³, é igual a",
    ],
    options: ["$\\pi R^3$", "$\\pi\\sqrt{2}\\,R^3$", "$\\dfrac{\\pi}{\\sqrt{2}}R^3$", "$\\pi\\sqrt{3}\\,R^3$", "$\\dfrac{\\pi}{\\sqrt{3}}R^3$"],
    correct: 4,
    hint: "O perímetro da seção meridiana é $2R + 2g$; o círculo tem raio $R + g$.",
    solution: [
      "$\\pi R^2 + \\pi Rg = \\dfrac{1}{3}\\pi(R + g)^2 \\iff 3R(R + g) = (R + g)^2 \\iff g = 2R$.",
      "$h = \\sqrt{4R^2 - R^2} = R\\sqrt{3}$, e $V = \\dfrac{1}{3}\\pi R^2 \\cdot R\\sqrt{3} = \\dfrac{\\pi}{\\sqrt{3}}R^3$.",
    ],
  },
  {
    ...d(21), theme: "algebra", topic: "Conjunto das partes", difficulty: 2, tools: [],
    statement: [
      "Seja $A$ um conjunto não-vazio.",
      "a) Se $n(A) = m$, calcule $n(P(A))$ em termos de $m$.",
      "b) Denotando $P^1(A) = P(A)$ e $P^{k+1}(A) = P(P^k(A))$, para todo número natural $k \\ge 1$, determine o menor $k$, tal que $n(P^k(A)) \\ge 65000$, sabendo que $n(A) = 2$.",
    ],
    answerTex: "\\text{a) } 2^m;\\quad \\text{b) } k = 3",
    hint: "Cada elemento entra ou não num subconjunto. Depois aplique $n \\mapsto 2^n$ repetidas vezes.",
    solution: [
      "a) Cada um dos $m$ elementos está ou não no subconjunto: $n(P(A)) = 2^m$.",
      "b) $n(P^1) = 2^2 = 4$, $n(P^2) = 2^4 = 16$, $n(P^3) = 2^{16} = 65536 \\ge 65000$. Menor $k = 3$.",
    ],
  },
  {
    ...d(22), theme: "probabilidade", topic: "Probabilidade total", difficulty: 2, tools: [],
    statement: [
      "Uma caixa branca contém 5 bolas verdes e 3 azuis, e uma caixa preta contém 3 bolas verdes e 2 azuis. Pretende-se retirar uma bola de uma das caixas. Para tanto, 2 dados são atirados. Se a soma resultante dos dois dados for menor que 4, retira-se uma bola da caixa branca. Nos demais casos, retira-se uma bola da caixa preta. Qual é a probabilidade de se retirar uma bola verde?",
    ],
    answerTex: "\\dfrac{289}{480}",
    hint: "Soma menor que 4: $(1,1)$, $(1,2)$, $(2,1)$.",
    solution: [
      "$P(\\text{branca}) = \\dfrac{3}{36} = \\dfrac{1}{12}$ e $P(\\text{preta}) = \\dfrac{11}{12}$.",
      "$P(\\text{verde}) = \\dfrac{1}{12} \\cdot \\dfrac{5}{8} + \\dfrac{11}{12} \\cdot \\dfrac{3}{5} = \\dfrac{25}{480} + \\dfrac{264}{480} = \\dfrac{289}{480}$.",
    ],
  },
  {
    ...d(23), theme: "funcoes", topic: "Inequação irracional com parâmetro", difficulty: 3, tools: ["functions"],
    statement: [
      "Determine os valores reais do parâmetro $a$ para os quais existe um número real $x$ satisfazendo $\\sqrt{1 - x^2} \\ge a - x$.",
    ],
    answerTex: "a \\le \\sqrt{2}",
    hint: "Reescreva como $a \\le x + \\sqrt{1 - x^2}$ e procure o maior valor do lado direito, com $x = \\cos t$.",
    solution: [
      "Existe $x$ se, e só se, $a \\le \\max_{-1 \\le x \\le 1}\\left(x + \\sqrt{1 - x^2}\\right)$.",
      "Com $x = \\cos t$, $t \\in [0, \\pi]$: $\\cos t + \\text{sen}\\,t = \\sqrt{2}\\,\\text{sen}(t + \\pi/4)$, cujo máximo é $\\sqrt{2}$ (em $t = \\pi/4$).",
      "Logo $a \\le \\sqrt{2}$.",
    ],
    solutionScene: fn(["x + √(1 - x^2)", "√(2)"], 0, 0.5, 120),
  },
  {
    ...d(24), theme: "algebra", topic: "Soma de potências de complexo", difficulty: 2, tools: [],
    statement: [
      "Sendo $z = \\dfrac{1 + i}{\\sqrt{2}}$, calcule $\\left|\\displaystyle\\sum_{n=1}^{60} z^n\\right| = |z + z^2 + z^3 + \\cdots + z^{60}|$.",
    ],
    answerTex: "\\sqrt{4 + 2\\sqrt{2}}",
    hint: "$z = \\text{cis}\\,45^\\circ$, então $z^8 = 1$ e cada bloco de 8 potências seguidas soma zero.",
    solution: [
      "$z^8 = 1$ e $z + z^2 + \\cdots + z^8 = 0$. Como $60 = 7 \\cdot 8 + 4$, a soma é $z + z^2 + z^3 + z^4$.",
      "$= \\left(\\tfrac{\\sqrt{2}}{2} + \\tfrac{\\sqrt{2}}{2}i\\right) + i + \\left(-\\tfrac{\\sqrt{2}}{2} + \\tfrac{\\sqrt{2}}{2}i\\right) - 1 = -1 + (1 + \\sqrt{2})i$.",
      "Módulo: $\\sqrt{1 + (1 + \\sqrt{2})^2} = \\sqrt{4 + 2\\sqrt{2}}$.",
    ],
  },
  {
    ...d(25), theme: "funcoes", topic: "Equação logarítmica", difficulty: 3, tools: [],
    statement: [
      "Para $b > 1$ e $x > 0$, resolva a equação em $x$: $(2x)^{\\log_b 2} - (3x)^{\\log_b 3} = 0$.",
    ],
    answerTex: "x = \\dfrac{1}{6}",
    hint: "Aplique $\\log_b$ nos dois lados e chame $u = \\log_b x$.",
    solution: [
      "$\\log_b 2 \\cdot (\\log_b 2 + u) = \\log_b 3 \\cdot (\\log_b 3 + u)$, com $u = \\log_b x$.",
      "$u(\\log_b 2 - \\log_b 3) = (\\log_b 3)^2 - (\\log_b 2)^2 = (\\log_b 3 - \\log_b 2)(\\log_b 3 + \\log_b 2)$.",
      "Como $\\log_b 2 \\ne \\log_b 3$: $u = -(\\log_b 2 + \\log_b 3) = \\log_b \\tfrac{1}{6}$, ou seja, $x = \\tfrac{1}{6}$.",
    ],
  },
  {
    ...d(26), theme: "algebra", topic: "Raiz dupla com parâmetro", difficulty: 3, tools: [],
    statement: [
      "Considere a equação $x^3 + 3x^2 - 2x + d = 0$, em que $d$ é uma constante real. Para qual valor de $d$ a equação admite uma raiz dupla no intervalo $]0, 1[$?",
    ],
    answerTex: "d = \\dfrac{2(5\\sqrt{15} - 18)}{9}",
    hint: "Uma raiz dupla $\\alpha$ anula a derivada $3x^2 + 6x - 2$. Depois use a soma e o produto das raízes.",
    solution: [
      "$3\\alpha^2 + 6\\alpha - 2 = 0 \\Rightarrow \\alpha = \\dfrac{-3 \\pm \\sqrt{15}}{3}$; em $]0, 1[$ só $\\alpha = \\dfrac{\\sqrt{15} - 3}{3} \\approx 0{,}29$.",
      "Raízes $\\alpha, \\alpha, \\beta$: $2\\alpha + \\beta = -3 \\Rightarrow \\beta = -3 - 2\\alpha = \\dfrac{-3 - 2\\sqrt{15}}{3}$.",
      "$d = -\\alpha^2\\beta = \\dfrac{24 - 6\\sqrt{15}}{9} \\cdot \\dfrac{3 + 2\\sqrt{15}}{3} = \\dfrac{2(5\\sqrt{15} - 18)}{9} \\approx 0{,}30$.",
    ],
  },
  {
    ...d(27), theme: "trigonometria", topic: "Identidade em triângulo", difficulty: 4, tools: [],
    statement: [
      "Prove que, se os ângulos internos $\\alpha$, $\\beta$ e $\\gamma$ de um triângulo satisfazem a equação $\\text{sen}(3\\alpha) + \\text{sen}(3\\beta) + \\text{sen}(3\\gamma) = 0$, então, pelo menos, um dos três ângulos $\\alpha$, $\\beta$ ou $\\gamma$ é igual a $60^\\circ$.",
    ],
    answerTex: "\\text{sen}\\,3\\alpha + \\text{sen}\\,3\\beta + \\text{sen}\\,3\\gamma = -4\\cos\\tfrac{3\\alpha}{2}\\cos\\tfrac{3\\beta}{2}\\cos\\tfrac{3\\gamma}{2}",
    hint: "Use $\\text{sen}\\,3\\gamma = \\text{sen}(3\\alpha + 3\\beta)$ (pois $3\\gamma = 540^\\circ - 3\\alpha - 3\\beta$) e transforme a soma em produto.",
    solution: [
      "Com $A = \\tfrac{3\\alpha}{2}$, $B = \\tfrac{3\\beta}{2}$: $\\text{sen}\\,3\\gamma = \\text{sen}(2A + 2B)$.",
      "$\\text{sen}\\,2A + \\text{sen}\\,2B + \\text{sen}(2A + 2B) = 2\\,\\text{sen}(A + B)\\cos(A - B) + 2\\,\\text{sen}(A + B)\\cos(A + B) = 4\\,\\text{sen}(A + B)\\cos A\\cos B$.",
      "$A + B = 270^\\circ - \\tfrac{3\\gamma}{2}$, então $\\text{sen}(A + B) = -\\cos\\tfrac{3\\gamma}{2}$. A soma é $-4\\cos\\tfrac{3\\alpha}{2}\\cos\\tfrac{3\\beta}{2}\\cos\\tfrac{3\\gamma}{2}$.",
      "Se ela vale zero, algum $\\cos\\tfrac{3\\theta}{2} = 0$, com $0 < \\tfrac{3\\theta}{2} < 270^\\circ$: $\\tfrac{3\\theta}{2} = 90^\\circ$, ou seja, $\\theta = 60^\\circ$.",
    ],
  },
  {
    ...d(28), theme: "algebra", topic: "Matrizes diagonais ortogonais", difficulty: 2, tools: [],
    statement: [
      "Se $A$ é uma matriz real, considere as definições:",
      "I. Uma matriz quadrada $A$ é ortogonal se e só se $A$ for inversível e $A^{-1} = A^T$.",
      "II. Uma matriz quadrada $A$ é diagonal se e só se $a_{ij} = 0$, para todo $i, j = 1, \\ldots, n$, com $i \\ne j$.",
      "Determine as matrizes quadradas de ordem 3 que são, simultaneamente, diagonais e ortogonais.",
    ],
    answerTex: "A = \\begin{bmatrix} a & 0 & 0 \\\\ 0 & b & 0 \\\\ 0 & 0 & c \\end{bmatrix},\\ a, b, c \\in \\{-1, 1\\} \\text{ (8 matrizes)}",
    hint: "Se $A = \\text{diag}(a, b, c)$, então $A^T = A$ e $A^{-1} = \\text{diag}(1/a, 1/b, 1/c)$.",
    solution: [
      "$A = \\text{diag}(a, b, c)$ é inversível se $abc \\ne 0$, com $A^{-1} = \\text{diag}(1/a, 1/b, 1/c)$ e $A^T = A$.",
      "$A^{-1} = A^T \\iff a = 1/a$, $b = 1/b$, $c = 1/c \\iff a, b, c \\in \\{-1, 1\\}$.",
      "São as 8 matrizes diagonais com entradas $\\pm 1$.",
    ],
  },
  {
    ...d(29), theme: "plana", topic: "Circunferências tangentes", difficulty: 4, tools: [],
    statement: [
      "Sejam $r$ e $s$ duas retas que se interceptam segundo um ângulo de $60^\\circ$. Seja $C_1$ uma circunferência de 3 cm de raio, cujo centro $O$ se situa em $s$, a 5 cm de $r$. Determine o raio da menor circunferência tangente à $C_1$ e à reta $r$, cujo centro também se situa na reta $s$.",
    ],
    answerTex: "29 - 16\\sqrt{3} \\text{ cm}",
    hint: "Seja $Q = r \\cap s$. Um centro em $s$ a distância $t$ de $Q$ está a $t\\,\\text{sen}\\,60^\\circ$ de $r$.",
    solution: [
      "$OQ = \\dfrac{5}{\\text{sen}\\,60^\\circ} = \\dfrac{10}{\\sqrt{3}}$. Centro em $s$, entre $Q$ e $O$, a distância $t$ de $Q$: raio $x = \\dfrac{\\sqrt{3}}{2}t$.",
      "Tangência externa: $OQ - t = 3 + x \\Rightarrow \\dfrac{10}{\\sqrt{3}} - \\dfrac{2x}{\\sqrt{3}} = 3 + x \\Rightarrow (2 + \\sqrt{3})x = 10 - 3\\sqrt{3}$.",
      "$x = \\dfrac{10 - 3\\sqrt{3}}{2 + \\sqrt{3}} = (10 - 3\\sqrt{3})(2 - \\sqrt{3}) = 29 - 16\\sqrt{3} \\approx 1{,}29$ cm.",
      "As outras posições (centro além de $O$ ou tangência interna) dão raios maiores, cerca de $4{,}1$ cm e $17{,}9$ cm.",
    ],
  },
  {
    ...d(30), theme: "analitica", topic: "Circunferência e tangentes por um ponto", difficulty: 3, tools: ["functions"],
    statement: [
      "Sejam os pontos $A: (2, 0)$, $B: (4, 0)$ e $P: (3, 5 + 2\\sqrt{2})$.",
      "a) Determine a equação da circunferência $C$, cujo centro está situado no primeiro quadrante, passa pelos pontos $A$ e $B$ e é tangente ao eixo $y$.",
      "b) Determine as equações das retas tangentes à circunferência $C$ que passam pelo ponto $P$.",
    ],
    answerTex: "\\text{a) } (x - 3)^2 + (y - 2\\sqrt{2})^2 = 9;\\ \\text{b) } 4x - 3y + 3 + 6\\sqrt{2} = 0 \\text{ e } 4x + 3y - 27 - 6\\sqrt{2} = 0",
    hint: "O centro está na mediatriz $x = 3$ de $\\overline{AB}$; tangente ao eixo $y$ quer dizer raio $= 3$.",
    solution: [
      "a) Centro $(3, b)$, raio $3$: $(3 - 2)^2 + b^2 = 9 \\Rightarrow b = 2\\sqrt{2}$ (primeiro quadrante).",
      "b) $P$ está na vertical do centro, a distância $5$ dele. Reta por $P$: $y - 5 - 2\\sqrt{2} = m(x - 3)$.",
      "Distância do centro à reta igual a $3$: $\\dfrac{5}{\\sqrt{1 + m^2}} = 3 \\Rightarrow m = \\pm\\dfrac{4}{3}$.",
      "Retas: $4x - 3y + 3 + 6\\sqrt{2} = 0$ e $4x + 3y - 27 - 6\\sqrt{2} = 0$.",
    ],
    solutionScene: fn([
      "2√(2) + √(9 - (x - 3)^2)", "2√(2) - √(9 - (x - 3)^2)",
      "(4x + 3 + 6√(2))/3", "(27 + 6√(2) - 4x)/3",
    ], 3, 4, 35),
  },
];
