/**
 * ITA 2002, 3º dia (matemática, prova de dezembro de 2001): testes 1 a 20 e
 * discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova (fonte em SOURCE.url; o texto foi
 * transcrito da resolução comentada do Objetivo, que reproduz a prova). O
 * gráfico da Q23 foi redesenhado com um polinômio que tem os mesmos pontos
 * marcados. Dicas e resoluções feitas para o app; respostas conferidas com o
 * Objetivo. A Q18 ficou de fora: o enunciado admite dois valores de k e
 * nenhuma alternativa responde sozinha (o próprio Objetivo a deu como sem
 * resposta).
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2002-3", exam: "ITA", year: 2002, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2002/3dia/ita2002_3dia_prova.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2002-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Desigualdades e conectivos", difficulty: 2, tools: [],
    statement: [
      "Considere as seguintes afirmações sobre números reais positivos:",
      "I. Se $x > 4$ e $y < 2$, então $x^2 - 2y > 12$.",
      "II. Se $x > 4$ ou $y < 2$, então $x^2 - 2y > 12$.",
      "III. Se $x^2 < 1$ e $y^2 > 2$, então $x^2 - 2y < 0$.",
      "Então, destas é (são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas I e II.", "apenas II e III.", "apenas I e III.", "todas."],
    correct: 3,
    hint: "No \"ou\", basta uma das condições: procure um contraexemplo para II.",
    solution: [
      "I: $x^2 > 16$ e $2y < 4$, então $x^2 - 2y > 12$. Verdadeira.",
      "II: $x = 5$, $y = 10$ satisfaz \"$x > 4$ ou $y < 2$\", mas $25 - 20 = 5$. Falsa.",
      "III: $y > \\sqrt{2}$ (positivo), então $2y > 2\\sqrt{2} > 1 > x^2$. Verdadeira.",
    ],
  },
  {
    ...q(2), theme: "funcoes", topic: "Função par", difficulty: 2, tools: [],
    statement: [
      "Sejam $a$, $b$, $c$ reais não-nulos e distintos, $c > 0$. Sendo par a função dada por $f(x) = \\dfrac{ax + b}{x + c}$, $-c < x < c$, então $f(x)$, para $-c < x < c$, é constante e igual a",
    ],
    options: ["$a + b$", "$a + c$", "$c$", "$b$", "$a$"],
    correct: 4,
    hint: "Escreva $f(x) = f(-x)$ e compare os coeficientes de $x$.",
    solution: [
      "$(ax + b)(c - x) = (b - ax)(x + c)$ para todo $x$: os termos em $x$ dão $acx - bx = bx - acx$, ou seja, $b = ac$.",
      "Então $f(x) = \\dfrac{ax + ac}{x + c} = a$.",
    ],
  },
  {
    ...q(3), theme: "funcoes", topic: "Domínio com módulos", difficulty: 2, tools: [],
    statement: [
      "Os valores de $x \\in \\mathbb{R}$, para os quais a função real dada por $f(x) = \\sqrt{5 - \\big||2x - 1| - 6\\big|}$ está definida, formam o conjunto",
    ],
    options: ["$[0, 1]$", "$[-5, 6]$", "$[-5, 0] \\cup [1, \\infty)$", "$(-\\infty, 0] \\cup [1, 6]$", "$[-5, 0] \\cup [1, 6]$"],
    correct: 4,
    hint: "$\\big||2x - 1| - 6\\big| \\le 5 \\iff 1 \\le |2x - 1| \\le 11$.",
    solution: [
      "$-5 \\le |2x - 1| - 6 \\le 5 \\iff 1 \\le |2x - 1| \\le 11$.",
      "$|2x - 1| \\le 11 \\iff -5 \\le x \\le 6$; $|2x - 1| \\ge 1 \\iff x \\le 0$ ou $x \\ge 1$.",
      "Domínio: $[-5, 0] \\cup [1, 6]$.",
    ],
  },
  {
    ...q(4), theme: "algebra", topic: "Equação biquadrada em C", difficulty: 2, tools: [],
    statement: [
      "Seja a equação em $\\mathbb{C}$: $z^4 - z^2 + 1 = 0$. Qual dentre as alternativas abaixo é igual à soma de duas das raízes dessa equação?",
    ],
    options: ["$2\\sqrt{3}$", "$-\\dfrac{\\sqrt{3}}{2}$", "$+\\dfrac{\\sqrt{3}}{2}$", "$-i$", "$\\dfrac{i}{2}$"],
    correct: 3,
    hint: "$z^2 = \\dfrac{1 \\pm \\sqrt{3}i}{2} = \\text{cis}(\\pm 60^\\circ)$.",
    solution: [
      "$z = \\pm\\,\\text{cis}\\,30^\\circ$ ou $z = \\pm\\,\\text{cis}(-30^\\circ)$: as raízes são $\\pm\\left(\\frac{\\sqrt{3}}{2} + \\frac{i}{2}\\right)$ e $\\pm\\left(\\frac{\\sqrt{3}}{2} - \\frac{i}{2}\\right)$.",
      "As somas de duas raízes possíveis são $0$, $\\pm\\sqrt{3}$ e $\\pm i$. Por exemplo, $\\left(-\\frac{\\sqrt{3}}{2} - \\frac{i}{2}\\right) + \\left(\\frac{\\sqrt{3}}{2} - \\frac{i}{2}\\right) = -i$.",
    ],
  },
  {
    ...q(5), theme: "algebra", topic: "Conjunto das partes", difficulty: 2, tools: [],
    statement: [
      "Sejam $A$ um conjunto com 8 elementos e $B$ um conjunto tal que $A \\cup B$ contenha 12 elementos. Então, o número de elementos de $P(B \\setminus A) \\cup P(\\emptyset)$ é igual a",
    ],
    options: ["$8$", "$16$", "$20$", "$17$", "$9$"],
    correct: 1,
    hint: "$P(\\emptyset) = \\{\\emptyset\\}$, e $\\emptyset$ já está em qualquer conjunto das partes.",
    solution: [
      "$n(B \\setminus A) = 12 - 8 = 4$, então $n(P(B \\setminus A)) = 16$.",
      "$P(\\emptyset) = \\{\\emptyset\\} \\subset P(B \\setminus A)$, então a união continua com $16$ elementos.",
    ],
  },
  {
    ...q(6), theme: "funcoes", topic: "Mínimos de exponenciais", difficulty: 2, tools: [],
    statement: [
      "Sejam $f$ e $g$ duas funções definidas por $f(x) = (\\sqrt{2})^{3\\,\\text{sen}\\,x - 1}$ e $g(x) = \\left(\\dfrac{1}{2}\\right)^{3\\,\\text{sen}^2 x - 1}$, $x \\in \\mathbb{R}$. A soma do valor mínimo de $f$ com o valor mínimo de $g$ é igual a",
    ],
    options: ["$0$", "$-\\dfrac{1}{4}$", "$\\dfrac{1}{4}$", "$\\dfrac{1}{2}$", "$1$"],
    correct: 3,
    hint: "Base maior que 1: mínimo no menor expoente. Base menor que 1: mínimo no maior expoente.",
    solution: [
      "$f$: menor expoente com $\\text{sen}\\,x = -1$: $(\\sqrt{2})^{-4} = \\tfrac{1}{4}$.",
      "$g$: maior expoente com $\\text{sen}^2 x = 1$: $\\left(\\tfrac{1}{2}\\right)^2 = \\tfrac{1}{4}$.",
      "Soma: $\\tfrac{1}{2}$.",
    ],
  },
  {
    ...q(7), theme: "trigonometria", topic: "Conjunto definido por seno", difficulty: 2, tools: [],
    statement: [
      "Seja $f: \\mathbb{R} \\to P(\\mathbb{R})$ dada por $f(x) = \\{y \\in \\mathbb{R} ;\\ \\text{sen}\\,y < x\\}$. Se $A$ é tal que $f(x) = \\mathbb{R}$, $\\forall x \\in A$, então",
    ],
    options: [
      "$A = [-1, 1]$.",
      "$A = [a, \\infty)$, $\\forall a > 1$.",
      "$A = [a, \\infty)$, $\\forall a \\ge 1$.",
      "$A = (-\\infty, a]$, $\\forall a < -1$.",
      "$A = (-\\infty, a]$, $\\forall a \\le -1$.",
    ],
    correct: 1,
    hint: "Para que todo $y$ satisfaça $\\text{sen}\\,y < x$, compare $x$ com o maior valor do seno.",
    solution: [
      "$f(x) = \\mathbb{R}$ exige $\\text{sen}\\,y < x$ para todo $y$, inclusive quando $\\text{sen}\\,y = 1$: precisa $x > 1$.",
      "Com $x = 1$, os $y$ com $\\text{sen}\\,y = 1$ ficam de fora. Logo $A \\subset \\,]1, \\infty)$; serve $A = [a, \\infty)$ com $a > 1$.",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Restos de divisão", difficulty: 1, tools: [],
    statement: [
      "A divisão de um polinômio $f(x)$ por $(x - 1)(x - 2)$ tem resto $x + 1$. Se os restos das divisões de $f(x)$ por $x - 1$ e $x - 2$ são, respectivamente, os números $a$ e $b$, então $a^2 + b^2$ vale:",
    ],
    options: ["$13$", "$5$", "$2$", "$1$", "$0$"],
    correct: 0,
    hint: "$f(x) = (x - 1)(x - 2)Q(x) + x + 1$.",
    solution: [
      "$a = f(1) = 2$ e $b = f(2) = 3$. Então $a^2 + b^2 = 13$.",
    ],
  },
  {
    ...q(9), theme: "algebra", topic: "Relações de Girard e logaritmo", difficulty: 3, tools: [],
    statement: [
      "Sabendo que a equação $x^3 - px^2 = q^m$, $p, q > 0$, $q \\ne 1$, $m \\in \\mathbb{N}$, possui três raízes reais positivas $a$, $b$ e $c$, então $\\log_q\\left[abc\\,(a^2 + b^2 + c^2)^{a+b+c}\\right]$ é igual a",
    ],
    options: ["$2m + p\\log_q p$.", "$m + 2p\\log_q p$.", "$m + p\\log_q p$.", "$m - p\\log_q p$.", "$m - 2p\\log_q p$."],
    correct: 1,
    hint: "Em $x^3 - px^2 + 0x - q^m = 0$, use Girard: $a + b + c$, $ab + bc + ca$ e $abc$.",
    solution: [
      "$a + b + c = p$, $ab + bc + ca = 0$, $abc = q^m$.",
      "$a^2 + b^2 + c^2 = p^2 - 2 \\cdot 0 = p^2$.",
      "$\\log_q\\left[q^m (p^2)^p\\right] = m + 2p\\log_q p$.",
    ],
  },
  {
    ...q(10), theme: "funcoes", topic: "Quadrática com logaritmos", difficulty: 3, tools: [],
    statement: [
      "Dada a função quadrática $f(x) = x^2 \\ln\\dfrac{2}{3} + x\\ln 6 - \\dfrac{1}{4}\\ln\\dfrac{3}{2}$, temos que",
    ],
    options: [
      "a equação $f(x) = 0$ não possui raízes reais.",
      "a equação $f(x) = 0$ possui duas raízes reais distintas e o gráfico de $f$ possui concavidade para cima.",
      "a equação $f(x) = 0$ possui duas raízes reais iguais e o gráfico de $f$ possui concavidade para baixo.",
      "o valor máximo de $f$ é $\\dfrac{\\ln 2 \\ln 3}{\\ln 3 - \\ln 2}$.",
      "o valor máximo de $f$ é $2\\dfrac{\\ln 2 \\ln 3}{\\ln 3 - \\ln 2}$.",
    ],
    correct: 3,
    hint: "Escreva $L = \\ln 3 - \\ln 2 > 0$: o coeficiente líder é $-L$ e o termo independente é $-L/4$.",
    solution: [
      "$a = -L < 0$ (concavidade para baixo), $b = \\ln 6$, $c = -\\tfrac{L}{4}$.",
      "$\\Delta = (\\ln 6)^2 - L^2 = (\\ln 6 - L)(\\ln 6 + L) = (2\\ln 2)(2\\ln 3) = 4\\ln 2\\ln 3 > 0$.",
      "Máximo: $-\\dfrac{\\Delta}{4a} = \\dfrac{4\\ln 2\\ln 3}{4L} = \\dfrac{\\ln 2\\ln 3}{\\ln 3 - \\ln 2}$.",
    ],
  },
  {
    ...q(11), theme: "combinatoria", topic: "Anagramas com restrição", difficulty: 2, tools: [],
    statement: [
      "Quantos anagramas com 4 letras distintas podemos formar com as 10 primeiras letras do alfabeto e que contenham 2 das letras $a$, $b$ e $c$?",
    ],
    options: ["$1692$.", "$1572$.", "$1520$.", "$1512$.", "$1392$."],
    correct: 3,
    hint: "Escolha 2 entre $a, b, c$, outras 2 entre as 7 restantes, e permute.",
    solution: [
      "$\\binom{3}{2} \\cdot \\binom{7}{2} \\cdot 4! = 3 \\cdot 21 \\cdot 24 = 1512$.",
    ],
  },
  {
    ...q(12), theme: "combinatoria", topic: "Paridade de permutações", difficulty: 4, tools: [],
    statement: [
      "O seguinte trecho de artigo de um jornal local relata uma corrida beneficente de bicicletas: \"Alguns segundos após a largada, Ralf tomou a liderança, seguido de perto por David e Rubinho, nesta ordem. Daí em diante, eles não mais deixaram as primeiras três posições e, em nenhum momento da corrida, estiveram lado a lado mais do que dois competidores. A liderança, no entanto, mudou de mãos nove vezes entre os três, enquanto que em mais oito ocasiões diferentes aqueles que corriam na segunda e terceira posições trocaram de lugar entre si. Após o término da corrida, Rubinho reclamou para nossos repórteres que David havia conduzido sua bicicleta de forma imprudente pouco antes da bandeirada de chegada. Desse modo, logo atrás de David, Rubinho não pôde ultrapassá-lo no final da corrida.\"",
      "Com base no trecho acima, você conclui que",
    ],
    options: [
      "David ganhou a corrida.",
      "Ralf ganhou a corrida.",
      "Rubinho chegou em terceiro lugar.",
      "Ralf chegou em segundo lugar.",
      "não é possível determinar a ordem de chegada, porque o trecho não apresenta uma descrição matematicamente correta.",
    ],
    correct: 4,
    hint: "Cada ultrapassagem troca dois vizinhos. Depois de um número ímpar de trocas, a ordem é uma permutação ímpar da inicial.",
    solution: [
      "Como nunca há três lado a lado, cada mudança de posição troca dois corredores vizinhos. Foram $9 + 8 = 17$ trocas, um número ímpar.",
      "Então a ordem final é uma permutação ímpar de (Ralf, David, Rubinho): exatamente um par trocado em relação à ordem inicial, ou seja, (David, Ralf, Rubinho), (Ralf, Rubinho, David) ou (Rubinho, David, Ralf).",
      "Em nenhuma delas Rubinho chega logo atrás de David. O relato é contraditório.",
    ],
  },
  {
    ...q(13), theme: "trigonometria", topic: "Determinante com arcos", difficulty: 1, tools: [],
    statement: [
      "Seja a matriz $\\begin{bmatrix} \\cos 25^\\circ & \\text{sen}\\,65^\\circ \\\\ \\text{sen}\\,120^\\circ & \\cos 390^\\circ \\end{bmatrix}$. O valor de seu determinante é",
    ],
    options: ["$\\dfrac{2\\sqrt{2}}{3}$.", "$\\dfrac{3\\sqrt{3}}{2}$.", "$\\dfrac{\\sqrt{3}}{2}$.", "$1$", "$0$."],
    correct: 4,
    hint: "$\\text{sen}\\,65^\\circ = \\cos 25^\\circ$ e $\\cos 390^\\circ = \\cos 30^\\circ = \\text{sen}\\,120^\\circ$.",
    solution: [
      "As colunas são iguais: $(\\cos 25^\\circ, \\tfrac{\\sqrt{3}}{2})$ e $(\\cos 25^\\circ, \\tfrac{\\sqrt{3}}{2})$. O determinante é $0$.",
    ],
  },
  {
    ...q(14), theme: "algebra", topic: "Matrizes idempotentes", difficulty: 3, tools: [],
    statement: [
      "Sejam $A$ e $B$ matrizes quadradas de ordem $n$ tais que $AB = A$ e $BA = B$. Então, $\\left[(A + B)^t\\right]^2$ é igual a",
    ],
    options: ["$(A + B)^2$.", "$2(A^t \\cdot B^t)$.", "$2(A^t + B^t)$.", "$A^t + B^t$.", "$A^t B^t$."],
    correct: 2,
    hint: "Mostre que $A^2 = A$ e $B^2 = B$.",
    solution: [
      "$A^2 = (AB)A = A(BA) = AB = A$ e, do mesmo modo, $B^2 = B$.",
      "$(A + B)^2 = A^2 + AB + BA + B^2 = A + A + B + B = 2(A + B)$.",
      "$\\left[(A + B)^t\\right]^2 = \\left[(A + B)^2\\right]^t = 2(A^t + B^t)$.",
    ],
  },
  {
    ...q(15), theme: "algebra", topic: "Autovetores", difficulty: 3, tools: [],
    statement: [
      "Seja $A$ uma matriz real $2 \\times 2$. Suponha que $\\alpha$ e $\\beta$ sejam dois números distintos, e $V$ e $W$ duas matrizes reais $2 \\times 1$ não-nulas, tais que $AV = \\alpha V$ e $AW = \\beta W$. Se $a, b \\in \\mathbb{R}$ são tais que $aV + bW$ é igual à matriz nula $2 \\times 1$, então $a + b$ vale",
    ],
    options: ["$0$", "$1$", "$-1$", "$\\dfrac{1}{2}$", "$-\\dfrac{1}{2}$"],
    correct: 0,
    hint: "Aplique $A$ a $aV + bW = 0$ e compare com $\\beta(aV + bW) = 0$.",
    solution: [
      "$A(aV + bW) = a\\alpha V + b\\beta W = 0$ e $\\beta(aV + bW) = a\\beta V + b\\beta W = 0$.",
      "Subtraindo: $a(\\alpha - \\beta)V = 0$, com $\\alpha \\ne \\beta$ e $V \\ne 0$: $a = 0$. Então $bW = 0$ e $b = 0$.",
      "$a + b = 0$.",
    ],
  },
  {
    ...q(16), theme: "trigonometria", topic: "Lei dos senos", difficulty: 2, tools: [],
    statement: [
      "O triângulo $ABC$, inscrito numa circunferência, tem um lado medindo $\\dfrac{20}{\\pi}$ cm, cujo ângulo oposto é de $15^\\circ$. O comprimento da circunferência, em cm, é",
    ],
    options: ["$20\\sqrt{2}(1 + \\sqrt{3})$.", "$400(2 + \\sqrt{3})$.", "$80(1 + \\sqrt{3})$.", "$10(2\\sqrt{3} + 5)$.", "$20(1 + \\sqrt{3})$."],
    correct: 0,
    hint: "Lei dos senos: $2R = \\dfrac{\\text{lado}}{\\text{sen}\\,15^\\circ}$, e $\\text{sen}\\,15^\\circ = \\dfrac{\\sqrt{6} - \\sqrt{2}}{4}$.",
    solution: [
      "$C = 2\\pi R = \\pi \\cdot \\dfrac{20/\\pi}{\\text{sen}\\,15^\\circ} = \\dfrac{20 \\cdot 4}{\\sqrt{6} - \\sqrt{2}} = 20(\\sqrt{6} + \\sqrt{2})$.",
      "$= 20\\sqrt{2}(\\sqrt{3} + 1)$.",
    ],
  },
  {
    ...q(17), theme: "analitica", topic: "Área de triângulo com retas", difficulty: 2, tools: ["functions"],
    statement: [
      "Num sistema de coordenadas cartesianas, duas retas $r$ e $s$, com coeficientes angulares $2$ e $\\dfrac{1}{2}$, respectivamente, se interceptam na origem $0$. Se $B \\in r$ e $C \\in s$ são dois pontos no primeiro quadrante tais que o segmento $\\overline{BC}$ é perpendicular a $r$ e a área do triângulo $OBC$ é igual a $12 \\times 10^{-1}$, então a distância de $B$ ao eixo das ordenadas vale",
    ],
    options: ["$\\dfrac{8}{5}$.", "$\\dfrac{4}{5}$.", "$\\dfrac{2}{5}$.", "$\\dfrac{1}{5}$.", "$1$."],
    correct: 1,
    hint: "$B = (d, 2d)$ e $C = (c, c/2)$. Perpendicular a $r$: $\\overrightarrow{BC} \\cdot (1, 2) = 0$.",
    solution: [
      "$(c - d) + 2\\left(\\tfrac{c}{2} - 2d\\right) = 0 \\Rightarrow c = \\tfrac{5d}{2}$, então $C = \\left(\\tfrac{5d}{2}, \\tfrac{5d}{4}\\right)$.",
      "Área $= \\tfrac{1}{2}\\left|d \\cdot \\tfrac{5d}{4} - 2d \\cdot \\tfrac{5d}{2}\\right| = \\tfrac{15d^2}{8} = 1{,}2 \\Rightarrow d^2 = 0{,}64$.",
      "$d = 0{,}8 = \\tfrac{4}{5}$.",
    ],
    solutionScene: fn(["2x", "x/2", "-(x - 0.8)/2 + 1.6"], 1, 0.8, 120),
  },
  {
    ...q(19), theme: "espacial", topic: "Cunhas esféricas", difficulty: 3, tools: [],
    statement: [
      "Considere a região do plano cartesiano $xy$ definida pela desigualdade $x^2 + 4x + y^2 - 4y - 8 \\le 0$. Quando esta região rodar um ângulo de $\\dfrac{\\pi}{6}$ radianos em torno da reta $x + y = 0$, ela irá gerar um sólido de superfície externa total com área igual a",
    ],
    options: ["$\\dfrac{128}{3}\\pi$.", "$\\dfrac{128}{4}\\pi$.", "$\\dfrac{128}{5}\\pi$.", "$\\dfrac{128}{6}\\pi$.", "$\\dfrac{128}{7}\\pi$."],
    correct: 0,
    hint: "A região é um disco de centro $(-2, 2)$ e raio $4$, e o centro está na reta $x + y = 0$.",
    solution: [
      "$(x + 2)^2 + (y - 2)^2 \\le 16$. A reta passa pelo centro: é um diâmetro.",
      "Girando $\\pi/6$, cada metade do disco gera uma cunha esférica de raio $4$ e ângulo $\\pi/6$.",
      "Cada cunha: fuso $\\dfrac{\\pi/6}{2\\pi} \\cdot 4\\pi \\cdot 16 = \\dfrac{16\\pi}{3}$ mais dois semicírculos, $16\\pi$.",
      "Total: $2\\left(\\dfrac{16\\pi}{3} + 16\\pi\\right) = \\dfrac{128\\pi}{3}$.",
    ],
  },
  {
    ...q(20), theme: "espacial", topic: "Secção de pirâmide", difficulty: 1, tools: [],
    statement: [
      "Seja uma pirâmide regular de base hexagonal e altura 10 m. A que distância do vértice devemos cortá-la por um plano paralelo à base de forma que o volume da pirâmide obtida seja $\\dfrac{1}{8}$ do volume da pirâmide original?",
    ],
    options: ["2 m.", "4 m.", "5 m.", "6 m.", "8 m."],
    correct: 2,
    hint: "A razão de volumes é o cubo da razão de alturas.",
    solution: [
      "$\\left(\\dfrac{d}{10}\\right)^3 = \\dfrac{1}{8} \\Rightarrow \\dfrac{d}{10} = \\dfrac{1}{2} \\Rightarrow d = 5$ m.",
    ],
  },
  {
    ...d(21), theme: "funcoes", topic: "Inequação logarítmica", difficulty: 3, tools: [],
    statement: [
      "Seja a função $f$ dada por $f(x) = (\\log_3 5) \\cdot \\log_5 8^{x-1} + \\log_3 4^{1 + 2x - x^2} - \\log_3 2^{x(3x+1)}$. Determine todos os valores de $x$ que tornam $f$ não-negativa.",
    ],
    answerTex: "\\dfrac{1}{5} \\le x \\le 1",
    hint: "$(\\log_3 5)(\\log_5 N) = \\log_3 N$. Depois escreva tudo como múltiplo de $\\log_3 2$.",
    solution: [
      "$f(x) = \\log_3 8^{x-1} + \\log_3 4^{1 + 2x - x^2} - \\log_3 2^{3x^2 + x}$.",
      "$= \\log_3 2\\,[3(x - 1) + 2(1 + 2x - x^2) - (3x^2 + x)] = \\log_3 2\\,(-5x^2 + 6x - 1)$.",
      "Como $\\log_3 2 > 0$: $-5x^2 + 6x - 1 \\ge 0 \\iff 5x^2 - 6x + 1 \\le 0 \\iff \\tfrac{1}{5} \\le x \\le 1$.",
    ],
  },
  {
    ...d(22), theme: "algebra", topic: "Desigualdade das médias", difficulty: 2, tools: [],
    statement: [
      "Mostre que $\\left(\\dfrac{x}{y} + 2 + \\dfrac{y}{x}\\right)^4 > C_{8,4}$, para quaisquer $x$ e $y$ reais positivos.",
      "Obs.: $C_{n,p}$ denota a combinação de $n$ elementos tomados $p$ a $p$.",
    ],
    answerTex: "\\left(\\tfrac{x}{y} + 2 + \\tfrac{y}{x}\\right)^4 \\ge 4^4 = 256 > 70 = C_{8,4}",
    hint: "$\\dfrac{x}{y} + \\dfrac{y}{x} - 2 = \\left(\\sqrt{\\tfrac{x}{y}} - \\sqrt{\\tfrac{y}{x}}\\right)^2 \\ge 0$.",
    solution: [
      "Para $x, y > 0$: $\\dfrac{x}{y} + \\dfrac{y}{x} - 2 = \\left(\\sqrt{\\tfrac{x}{y}} - \\sqrt{\\tfrac{y}{x}}\\right)^2 \\ge 0$, então $\\dfrac{x}{y} + 2 + \\dfrac{y}{x} \\ge 4$.",
      "Elevando à quarta (tudo positivo): $\\left(\\dfrac{x}{y} + 2 + \\dfrac{y}{x}\\right)^4 \\ge 256$.",
      "$C_{8,4} = 70 < 256$, o que prova a desigualdade.",
    ],
  },
  {
    ...d(23), theme: "algebra", topic: "Resto pelo gráfico", difficulty: 2, tools: ["functions"],
    statement: [
      "Com base no gráfico da função polinomial $y = f(x)$ esboçado abaixo, responda qual é o resto da divisão de $f(x)$ por $\\left(x - \\dfrac{1}{2}\\right)(x - 1)$.",
      "(No gráfico: $f$ passa pela origem, tem um máximo local no ponto $\\left(\\dfrac{1}{2}, \\dfrac{1}{8}\\right)$ e toca o eixo $x$ em $x = 1$.)",
    ],
    scene: fn(["x*(x - 1)^2*(1.25*(x + 0.3)^2 + 0.2)"], 0.5, 0, 220),
    answerTex: "R(x) = -\\dfrac{1}{4}x + \\dfrac{1}{4}",
    hint: "O resto tem grau no máximo 1: $R(x) = ax + b$. Use os valores de $f$ em $\\tfrac{1}{2}$ e em $1$, lidos no gráfico.",
    solution: [
      "$f(x) = \\left(x - \\tfrac{1}{2}\\right)(x - 1)Q(x) + ax + b$.",
      "Do gráfico: $f\\left(\\tfrac{1}{2}\\right) = \\tfrac{1}{8}$ e $f(1) = 0$. Então $\\tfrac{a}{2} + b = \\tfrac{1}{8}$ e $a + b = 0$.",
      "$a = -\\tfrac{1}{4}$ e $b = \\tfrac{1}{4}$: $R(x) = -\\tfrac{1}{4}x + \\tfrac{1}{4}$.",
    ],
  },
  {
    ...d(24), theme: "algebra", topic: "Sistema com conjugados", difficulty: 3, tools: [],
    statement: [
      "Sejam $a$ e $b$ dois números complexos não-nulos, tais que $a^2 + b^2 = 0$. Se $z, w \\in \\mathbb{C}$ satisfazem a $\\begin{cases} \\bar z w + z\\bar w = 6a \\\\ \\bar z w - z\\bar w = 8b \\end{cases}$, determine o valor de $|a|$ de forma que $|zw| = 1$.",
    ],
    answerTex: "|a| = \\dfrac{1}{5}",
    hint: "Chame $u = \\bar z w$: então $z\\bar w = \\bar u$ e $|u| = |zw|$.",
    solution: [
      "Somando e subtraindo: $u = \\bar z w = 3a + 4b$ e $\\bar u = z\\bar w = 3a - 4b$.",
      "$|u|^2 = u\\bar u = 9a^2 - 16b^2 = 1$. Com $b^2 = -a^2$: $25a^2 = 1$.",
      "$|a|^2 = |a^2| = \\tfrac{1}{25}$, logo $|a| = \\tfrac{1}{5}$.",
    ],
  },
  {
    ...d(25), theme: "algebra", topic: "Equação matricial", difficulty: 3, tools: [],
    statement: [
      "1. Mostre que se uma matriz quadrada não-nula $A$ satisfaz a equação $A^3 + 3A^2 + 2A = 0$ (1), então $(A + I)^3 = A + I$, em que $I$ é a matriz identidade.",
      "2. Sendo dado que $A = \\begin{bmatrix} -1 & 1 \\\\ 0 & -2 \\end{bmatrix}$ satisfaz à equação (1) acima, encontre duas matrizes não-nulas $B$ e $C$ tais que $B^3 + C^3 = B + C = A$. Para essas matrizes você garante que o sistema de equações $(B - C)\\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix}$ tem solução $(x, y) \\ne (0, 0)$? Justifique.",
    ],
    answerTex: "B = \\begin{bmatrix} 0 & 1 \\\\ 0 & -1 \\end{bmatrix},\\ C = \\begin{bmatrix} -1 & 0 \\\\ 0 & -1 \\end{bmatrix};\\ \\text{sim, pois } \\det(B - C) = 0",
    hint: "Expanda $(A + I)^3$. Para o item 2, tente $B = A + I$ e $C = -I$.",
    solution: [
      "1. $(A + I)^3 = A^3 + 3A^2 + 3A + I = (A^3 + 3A^2 + 2A) + A + I = A + I$.",
      "2. $B = A + I = \\begin{bmatrix} 0 & 1 \\\\ 0 & -1 \\end{bmatrix}$ satisfaz $B^3 = B$ pelo item 1. $C = -I$ satisfaz $C^3 = C$. E $B + C = A$, logo $B^3 + C^3 = B + C = A$.",
      "$B - C = \\begin{bmatrix} 1 & 1 \\\\ 0 & 0 \\end{bmatrix}$ tem determinante $0$: o sistema homogêneo é indeterminado, por exemplo $(x, y) = (1, -1)$.",
      "(Para essas escolhas de $B$ e $C$ a resposta é sim; outras escolhas podem dar outra resposta.)",
    ],
  },
  {
    ...d(26), theme: "algebra", topic: "Comparação em PA", difficulty: 3, tools: [],
    statement: [
      "Sejam $n \\ge 2$ números reais positivos $a_1, a_2, \\ldots, a_n$ que formam uma progressão aritmética de razão positiva. Considere $A_n = a_1 + a_2 + \\cdots + a_n$ e responda, justificando: Para todo $n \\ge 2$, qual é o maior entre os números $\\left(\\dfrac{A_n}{n} - a_n\\right)^2$ e $\\left(\\dfrac{A_n}{n}\\right)^2 - a_n^2$?",
    ],
    answerTex: "\\left(\\dfrac{A_n}{n} - a_n\\right)^2",
    hint: "$\\dfrac{A_n}{n} = \\dfrac{a_1 + a_n}{2}$. Subtraia um número do outro.",
    solution: [
      "$\\left(\\dfrac{A_n}{n} - a_n\\right)^2 = \\left(\\dfrac{a_1 - a_n}{2}\\right)^2$ e $\\left(\\dfrac{A_n}{n}\\right)^2 - a_n^2 = \\left(\\dfrac{a_1 + a_n}{2}\\right)^2 - a_n^2$.",
      "Diferença: $\\dfrac{(a_1 - a_n)^2 - (a_1 + a_n)^2}{4} + a_n^2 = -a_1a_n + a_n^2 = a_n(a_n - a_1)$.",
      "Como $a_n > 0$ e $a_n > a_1$ (razão positiva, $n \\ge 2$), a diferença é positiva: o maior é $\\left(\\dfrac{A_n}{n} - a_n\\right)^2$.",
    ],
  },
  {
    ...d(27), theme: "trigonometria", topic: "Arcos em PG", difficulty: 3, tools: [],
    statement: [
      "Considere $n$ pontos distintos $A_1, A_2, \\ldots, A_n$ sobre uma circunferência de raio unitário, de forma que os comprimentos dos arcos $\\overset{\\frown}{A_1A_2}, \\overset{\\frown}{A_2A_3}, \\ldots, \\overset{\\frown}{A_{n-1}A_n}$ formam uma progressão geométrica de termo inicial $\\pi$ e razão $\\dfrac{1}{2}$. Para que valores de $n \\in \\mathbb{N}$ teremos o comprimento do arco $\\overset{\\frown}{A_nA_1}$ menor que $\\dfrac{1}{512}$ do comprimento da circunferência?",
      "Obs.: Para todo arco $\\overset{\\frown}{A_kA_l}$, o comprimento considerado é o do arco que une o ponto $A_k$ ao ponto $A_l$ no sentido anti-horário.",
    ],
    answerTex: "n > 10",
    hint: "Some a PG dos $n - 1$ arcos e subtraia de $2\\pi$.",
    solution: [
      "$\\overset{\\frown}{A_1A_n} = \\pi\\dfrac{1 - (1/2)^{n-1}}{1 - 1/2} = 2\\pi\\left[1 - \\left(\\tfrac{1}{2}\\right)^{n-1}\\right]$.",
      "$\\overset{\\frown}{A_nA_1} = 2\\pi - \\overset{\\frown}{A_1A_n} = 2\\pi\\left(\\tfrac{1}{2}\\right)^{n-1}$.",
      "$2\\pi\\left(\\tfrac{1}{2}\\right)^{n-1} < \\dfrac{2\\pi}{2^9} \\iff n - 1 > 9 \\iff n > 10$.",
    ],
  },
  {
    ...d(28), theme: "espacial", topic: "Cone: área e altura", difficulty: 2, tools: [],
    statement: [
      "Seja $S$ a área total da superfície de um cone circular reto de altura $h$, e seja $m$ a razão entre as áreas lateral e da base desse cone. Obtenha uma expressão que forneça $h$ em função apenas de $S$ e $m$.",
    ],
    answerTex: "h = \\sqrt{\\dfrac{S(m - 1)}{\\pi}}",
    hint: "$m = \\dfrac{\\pi r g}{\\pi r^2} = \\dfrac{g}{r}$.",
    solution: [
      "$m = g/r$, então $g = mr$ e $S = \\pi r^2 + \\pi r g = \\pi r^2(1 + m)$.",
      "$h^2 = g^2 - r^2 = r^2(m^2 - 1) = \\dfrac{S}{\\pi(1 + m)}(m - 1)(m + 1) = \\dfrac{S(m - 1)}{\\pi}$.",
      "$h = \\sqrt{\\dfrac{S(m - 1)}{\\pi}}$ (note que $m > 1$, pois $g > r$).",
    ],
  },
  {
    ...d(29), theme: "analitica", topic: "Tangente pela raiz dupla", difficulty: 3, tools: ["functions"],
    statement: [
      "Considere o seguinte raciocínio de cunho cartesiano: \"se a circunferência de centro $C = (h, 0)$ e raio $r$ intercepta a curva $y = +\\sqrt{x}$, $x > 0$, no ponto $A = (a, \\sqrt{a})$ de forma que o segmento $\\overline{AC}$ seja perpendicular à reta tangente à curva em $A$, então $x = a$ é raiz dupla da equação em $x$ que se obtém da intersecção da curva com a circunferência.\"",
      "Use este raciocínio para mostrar que o coeficiente angular dessa reta tangente em $A$ é $\\dfrac{1}{2\\sqrt{a}}$.",
    ],
    answerTex: "h = a + \\tfrac{1}{2},\\ m_{AC} = -2\\sqrt{a} \\Rightarrow m = \\dfrac{1}{2\\sqrt{a}}",
    hint: "Substitua $y^2 = x$ na equação da circunferência: dá uma equação do 2º grau em $x$. Raiz dupla: $a$ é a abscissa do vértice.",
    solution: [
      "$(x - h)^2 + x = r^2 \\iff x^2 + (1 - 2h)x + h^2 - r^2 = 0$.",
      "Se $x = a$ é raiz dupla, $a = -\\dfrac{1 - 2h}{2}$, ou seja, $h = a + \\dfrac{1}{2}$.",
      "Coeficiente angular de $AC$: $\\dfrac{0 - \\sqrt{a}}{h - a} = \\dfrac{-\\sqrt{a}}{1/2} = -2\\sqrt{a}$.",
      "A tangente é perpendicular a $AC$: $m = -\\dfrac{1}{-2\\sqrt{a}} = \\dfrac{1}{2\\sqrt{a}}$.",
    ],
    solutionScene: fn(["√(x)", "√(1.25 - (x - 1.5)^2)", "x/2 + 1/2"], 1, 0.8, 110),
  },
  {
    ...d(30), theme: "trigonometria", topic: "Triângulo retângulo por identidade", difficulty: 3, tools: [],
    statement: [
      "Se $x$, $y$ e $z$ são ângulos internos de um triângulo $ABC$ e $\\text{sen}\\,x = \\dfrac{\\text{sen}\\,y + \\text{sen}\\,z}{\\cos y + \\cos z}$, prove que o triângulo $ABC$ é retângulo.",
    ],
    answerTex: "\\text{sen}\\,x = \\text{cotg}\\,\\tfrac{x}{2} \\Rightarrow \\text{sen}^2\\tfrac{x}{2} = \\tfrac{1}{2} \\Rightarrow x = 90^\\circ",
    hint: "Transforme soma em produto no numerador e no denominador: o quociente é $\\text{tg}\\,\\dfrac{y + z}{2}$.",
    solution: [
      "$\\dfrac{2\\,\\text{sen}\\frac{y + z}{2}\\cos\\frac{y - z}{2}}{2\\cos\\frac{y + z}{2}\\cos\\frac{y - z}{2}} = \\text{tg}\\,\\dfrac{y + z}{2} = \\text{tg}\\left(90^\\circ - \\dfrac{x}{2}\\right) = \\text{cotg}\\,\\dfrac{x}{2}$.",
      "$2\\,\\text{sen}\\frac{x}{2}\\cos\\frac{x}{2} = \\dfrac{\\cos\\frac{x}{2}}{\\text{sen}\\frac{x}{2}}$. Como $\\cos\\frac{x}{2} \\ne 0$: $\\text{sen}^2\\frac{x}{2} = \\frac{1}{2}$.",
      "$0 < \\frac{x}{2} < 90^\\circ \\Rightarrow \\frac{x}{2} = 45^\\circ \\Rightarrow x = 90^\\circ$. O triângulo é retângulo.",
    ],
  },
];
