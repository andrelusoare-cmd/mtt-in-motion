/**
 * ITA 2011, 3º dia (matemática): testes 1 a 20 e discursivas 21 a 30.
 *
 * Enunciados e alternativas fiéis à prova, transcritos da resolução comentada
 * do Objetivo (a prova avulsa desse ano não está no site). Dicas e resoluções
 * feitas para o app; respostas conferidas com as letras do Objetivo. A Q4 ficou
 * de fora: sorteando a moeda e depois a face, a probabilidade é 5/6, que não
 * está entre as alternativas (o gabarito divulgado, 5/7, conta moedas, não faces).
 */
import type { ExamQuestion, ExamSource } from "../militares";
import type { Scene } from "../scene";

export const SOURCE: ExamSource = {
  id: "ita-2011-3", exam: "ITA", year: 2011, phase: "matemática (3º dia)",
  url: "https://curso-objetivo.br/vestibular/resolucao_comentada/ita/2011/3dia/ita2011_3dia.pdf",
  answers: "resolucao",
};

const q = (number: number) => ({ id: `ita-2011-3-${number}`, source: SOURCE.id, number, subject: "matematica" as const, kind: "objetiva" as const });
const d = (number: number) => ({ ...q(number), kind: "discursiva" as const, options: [] as string[], correct: -1 });
const fn = (expressions: string[], cx: number, cy: number, scale: number): Scene => ({ module: "functions", expressions, view: { cx, cy, scale } });

export const QUESTIONS: ExamQuestion[] = [
  {
    ...q(1), theme: "algebra", topic: "Soma de potências de uma raiz cúbica da unidade", difficulty: 2, tools: [],
    statement: ["Dado $z = \\frac12\\left(-1 + \\sqrt3\\,i\\right)$, então $\\sum_{n=1}^{89} z^n$ é igual a"],
    options: ["$-\\frac{89}{2}\\sqrt3\\,i$.", "$-1$.", "$0$.", "$1$.", "$\\frac{89}{6}\\sqrt3\\,i$."],
    correct: 1,
    hint: "$z = \\cos 120^\\circ + i\\,\\mathrm{sen}\\,120^\\circ$, logo $z^3 = 1$ e $1 + z + z^2 = 0$.",
    solution: [
      "As potências se repetem de $3$ em $3$ e cada bloco $z^{3k+1} + z^{3k+2} + z^{3k+3} = z + z^2 + 1 = 0$.",
      "$89 = 3 \\cdot 29 + 2$: os $87$ primeiros termos somam $0$ e sobram $z^{88} + z^{89} = z + z^2 = -1$.",
    ],
  },
  {
    ...q(2), theme: "algebra", topic: "Módulo e conjugado: afirmações", difficulty: 2, tools: [],
    statement: [
      "Das afirmações abaixo sobre números complexos $z_1$ e $z_2$:",
      "I) $|z_1 - z_2| \\le \\big||z_1| - |z_2|\\big|$.",
      "II) $|\\bar z_1 \\cdot z_2| = \\big||\\bar z_2| \\cdot |\\bar z_2|\\big|$.",
      "III) Se $z_1 = |z_1|(\\cos\\theta + i\\,\\mathrm{sen}\\,\\theta) \\ne 0$, então $z_1^{-1} = |z_1|^{-1}(\\cos\\theta - i\\,\\mathrm{sen}\\,\\theta)$.",
      "é(são) sempre verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas II e III.", "todas."],
    correct: 2,
    hint: "A desigualdade triangular vale no sentido oposto ao da I. Na II, o lado esquerdo depende de $z_1$ e o direito não.",
    solution: [
      "I) Falsa: com $z_1 = 1$ e $z_2 = -1$, $|z_1 - z_2| = 2$ e $\\big||z_1| - |z_2|\\big| = 0$.",
      "II) Falsa: o lado esquerdo vale $|z_1||z_2|$ e o direito $|z_2|^2$; basta $|z_1| \\ne |z_2|$, por exemplo $z_1 = 2$ e $z_2 = 1$.",
      "III) Verdadeira: $z_1^{-1} = |z_1|^{-1}(\\cos(-\\theta) + i\\,\\mathrm{sen}(-\\theta)) = |z_1|^{-1}(\\cos\\theta - i\\,\\mathrm{sen}\\,\\theta)$.",
    ],
  },
  {
    ...q(3), theme: "algebra", topic: "Equação com z e |z|", difficulty: 3, tools: [],
    statement: ["A soma de todas as soluções da equação em $\\mathbb{C}$: $z^2 + |z|^2 + iz - 1 = 0$ é igual a"],
    options: ["$2$.", "$\\frac i2$.", "$0$.", "$-\\frac12$.", "$-2i$."],
    correct: 4,
    hint: "Escreva $z = a + bi$ e separe parte real e parte imaginária.",
    solution: [
      "Com $z = a + bi$: $z^2 + |z|^2 = 2a^2 + 2abi$ e $iz = -b + ai$. A equação fica $(2a^2 - b - 1) + a(2b + 1)i = 0$.",
      "Se $a = 0$: $b = -1$, ou seja, $z = -i$. Se $b = -\\frac12$: $2a^2 = \\frac12$, $a = \\pm\\frac12$, ou seja, $z = \\pm\\frac12 - \\frac i2$.",
      "Soma: $-i + \\left(\\frac12 - \\frac i2\\right) + \\left(-\\frac12 - \\frac i2\\right) = -2i$.",
    ],
  },
  {
    ...q(5), theme: "combinatoria", topic: "Subconjuntos de B\\A", difficulty: 2, tools: [],
    statement: [
      "Sejam $A$ e $B$ conjuntos finitos e não vazios tais que $A \\subset B$ e $n(\\{C : C \\subset B \\setminus A\\}) = 128$. Então, das afirmações abaixo:",
      "I) $n(B) - n(A)$ é unicamente determinado;",
      "II) $n(B) + n(A) \\le 128$;",
      "III) a dupla ordenada $(n(A), n(B))$ é única;",
      "é(são) verdadeira(s)",
    ],
    options: ["apenas I.", "apenas II.", "apenas III.", "apenas I e II.", "nenhuma."],
    correct: 0,
    hint: "Um conjunto com $k$ elementos tem $2^k$ subconjuntos.",
    solution: [
      "$2^{n(B \\setminus A)} = 128$ dá $n(B \\setminus A) = 7$, e como $A \\subset B$, $n(B) - n(A) = 7$: I é verdadeira.",
      "Mas $n(A)$ pode ser qualquer inteiro positivo: com $n(A) = 100$ e $n(B) = 107$, a soma passa de $128$ (II falsa) e o par muda com $n(A)$ (III falsa).",
    ],
  },
  {
    ...q(6), theme: "algebra", topic: "Discussão de sistema 3×3", difficulty: 2, tools: [],
    statement: [
      "O sistema $\\begin{cases} x + 2y + 3z = a \\\\ y + 2z = b \\\\ 3x - y - 5cz = 0 \\end{cases}$",
    ],
    options: [
      "é possível, $\\forall a, b, c \\in \\mathbb{R}$.",
      "é possível quando $a = \\frac{7b}{3}$ ou $c \\ne 1$.",
      "é impossível quando $c = 1$, $\\forall a, b \\in \\mathbb{R}$.",
      "é impossível quando $a \\ne \\frac{7b}{3}$, $\\forall c \\in \\mathbb{R}$.",
      "é possível quando $c = 1$ e $a \\ne \\frac{7b}{3}$.",
    ],
    correct: 1,
    hint: "Escalone: elimine $x$ da terceira equação e depois $y$.",
    solution: [
      "Terceira menos $3\\times$ a primeira: $-7y - (5c + 9)z = -3a$. Somando $7\\times$ a segunda: $(5 - 5c)z = 7b - 3a$, ou seja, $5(c - 1)z = 3a - 7b$.",
      "Se $c \\ne 1$ há solução única. Se $c = 1$, só há solução quando $3a = 7b$. Logo é possível exatamente quando $c \\ne 1$ ou $a = \\frac{7b}{3}$.",
    ],
  },
  {
    ...q(7), theme: "algebra", topic: "Matrizes: três afirmações", difficulty: 3, tools: [],
    statement: [
      "Considere as afirmações abaixo:",
      "I) Se $M$ é uma matriz quadrada de ordem $n > 1$, não nula e não inversível, então existe matriz não nula $N$, de mesma ordem, tal que $MN$ é matriz nula.",
      "II) Se $M$ é uma matriz quadrada inversível de ordem $n$ tal que $\\det(M^2 - M) = 0$, então existe matriz não nula $X$, de ordem $n \\times 1$, tal que $MX = X$.",
      "III) A matriz $\\begin{bmatrix} \\cos\\theta & -\\mathrm{sen}\\,\\theta \\\\ \\frac{\\mathrm{tg}\\,\\theta}{\\sec\\theta} & 1 - 2\\,\\mathrm{sen}^2\\frac\\theta2 \\end{bmatrix}$ é inversível, $\\forall \\theta \\ne \\frac\\pi2 + k\\pi$, $k \\in \\mathbb{Z}$.",
      "Destas, é(são) verdadeira(s)",
    ],
    options: ["apenas II.", "apenas I e II.", "apenas I e III.", "apenas II e III.", "todas."],
    correct: 4,
    hint: "Matriz não inversível tem núcleo não trivial. Na III, simplifique cada entrada.",
    solution: [
      "I) Como $\\det M = 0$, existe vetor coluna $v \\ne 0$ com $Mv = 0$. A matriz $N$ com todas as colunas iguais a $v$ é não nula e $MN = 0$. Verdadeira.",
      "II) $\\det(M^2 - M) = \\det M \\cdot \\det(M - I) = 0$ e $\\det M \\ne 0$, então $\\det(M - I) = 0$: existe $X \\ne 0$ com $(M - I)X = 0$, isto é, $MX = X$. Verdadeira.",
      "III) $\\frac{\\mathrm{tg}\\,\\theta}{\\sec\\theta} = \\mathrm{sen}\\,\\theta$ e $1 - 2\\,\\mathrm{sen}^2\\frac\\theta2 = \\cos\\theta$. O determinante é $\\cos^2\\theta + \\mathrm{sen}^2\\theta = 1 \\ne 0$. Verdadeira.",
    ],
  },
  {
    ...q(8), theme: "algebra", topic: "Raiz dupla de um polinômio", difficulty: 2, tools: [],
    statement: ["Se $1$ é uma raiz de multiplicidade $2$ da equação $x^4 + x^2 + ax + b = 0$, com $a, b \\in \\mathbb{R}$, então $a^2 - b^3$ é igual a"],
    options: ["$-64$.", "$-36$.", "$-28$.", "$18$.", "$27$."],
    correct: 2,
    hint: "Raiz dupla anula o polinômio e a derivada.",
    solution: [
      "$P(1) = 2 + a + b = 0$ e $P'(1) = 4 + 2 + a = 0$. Logo $a = -6$ e $b = 4$.",
      "$a^2 - b^3 = 36 - 64 = -28$.",
    ],
  },
  {
    ...q(9), theme: "funcoes", topic: "Equação modular", difficulty: 2, tools: ["functions"],
    statement: ["O produto das raízes reais da equação $|x^2 - 3x + 2| = |2x - 3|$ é igual a"],
    options: ["$-5$.", "$-1$.", "$1$.", "$2$.", "$5$."],
    correct: 0,
    hint: "$|A| = |B|$ equivale a $A = B$ ou $A = -B$.",
    solution: [
      "$x^2 - 3x + 2 = 2x - 3$ dá $x^2 - 5x + 5 = 0$ (discriminante $5$, produto $5$).",
      "$x^2 - 3x + 2 = -2x + 3$ dá $x^2 - x - 1 = 0$ (discriminante $5$, produto $-1$).",
      "As quatro raízes são reais e distintas; o produto é $5 \\cdot (-1) = -5$. O gráfico mostra os quatro cruzamentos.",
    ],
    solutionScene: fn(["y = abs(x² - 3x + 2)", "y = abs(2x - 3)"], 1.5, 2, 60),
  },
  {
    ...q(10), theme: "algebra", topic: "Equação com PG nos coeficientes", difficulty: 3, tools: [],
    statement: [
      "Considere a equação algébrica $\\sum_{k=1}^{3} (x - a_k)^{4-k} = 0$. Sabendo que $x = 0$ é uma das raízes e que $(a_1, a_2, a_3)$ é uma progressão geométrica com $a_1 = 2$ e soma $6$, pode-se afirmar que",
    ],
    options: [
      "a soma de todas as raízes é $5$.",
      "o produto de todas as raízes é $21$.",
      "a única raiz real é maior que zero.",
      "a soma das raízes não reais é $10$.",
      "todas as raízes são reais.",
    ],
    correct: 0,
    hint: "A PG é $(2, 2q, 2q^2)$. Use $x = 0$ para escolher a razão.",
    solution: [
      "$2(1 + q + q^2) = 6$ dá $q = 1$ ou $q = -2$. A equação é $(x - a_1)^3 + (x - a_2)^2 + (x - a_3) = 0$.",
      "Com $x = 0$: $-a_1^3 + a_2^2 - a_3 = 0$. Para $q = 1$: $-8 + 4 - 2 \\ne 0$. Para $q = -2$, PG $(2, -4, 8)$: $-8 + 16 - 8 = 0$. Fica $q = -2$.",
      "$(x - 2)^3 + (x + 4)^2 + (x - 8) = x^3 - 5x^2 + 21x = x(x^2 - 5x + 21)$. Raízes: $0$ e duas não reais com soma $5$. A soma de todas é $5$.",
    ],
  },
  {
    ...q(11), theme: "analitica", topic: "Elipse nas variáveis eˣ e eʸ", difficulty: 3, tools: [],
    statement: ["A expressão $4e^{2x} + 9e^{2y} - 16e^x - 54e^y + 61 = 0$, com $x$ e $y$ reais, representa"],
    options: [
      "o conjunto vazio.",
      "um conjunto unitário.",
      "um conjunto não unitário com um número finito de pontos.",
      "um conjunto com um número infinito de pontos.",
      "o conjunto $\\{(x, y) \\in \\mathbb{R}^2 \\mid 2(e^x - 2)^2 + 3(e^y - 3)^2 = 1\\}$.",
    ],
    correct: 3,
    hint: "Chame $u = e^x$ e $v = e^y$ e complete quadrados.",
    solution: [
      "Com $u = e^x > 0$ e $v = e^y > 0$: $4(u - 2)^2 + 9(v - 3)^2 = 16 + 81 - 61 = 36$, ou seja, $\\frac{(u - 2)^2}{9} + \\frac{(v - 3)^2}{4} = 1$.",
      "É uma elipse de centro $(2, 3)$; o arco com $u > 0$ e $v > 0$ tem infinitos pontos, e cada $(u, v)$ positivo dá um único $(x, y) = (\\ln u, \\ln v)$.",
    ],
  },
  {
    ...q(12), theme: "algebra", topic: "Raízes racionais e irracionais", difficulty: 2, tools: [],
    statement: ["Com respeito à equação polinomial $2x^4 - 3x^3 - 3x^2 + 6x - 2 = 0$ é correto afirmar que"],
    options: [
      "todas as raízes estão em $\\mathbb{Q}$.",
      "uma única raiz está em $\\mathbb{Z}$ e as demais estão em $\\mathbb{Q} \\setminus \\mathbb{Z}$.",
      "duas raízes estão em $\\mathbb{Q}$ e as demais têm parte imaginária não nula.",
      "não é divisível por $2x - 1$.",
      "uma única raiz está em $\\mathbb{Q} \\setminus \\mathbb{Z}$ e pelo menos uma das demais está em $\\mathbb{R} \\setminus \\mathbb{Q}$.",
    ],
    correct: 4,
    hint: "Teste $x = 1$ e $x = \\frac12$.",
    solution: [
      "A soma dos coeficientes é $0$, então $x = 1$ é raiz: o quociente é $2x^3 - x^2 - 4x + 2 = x^2(2x - 1) - 2(2x - 1) = (2x - 1)(x^2 - 2)$.",
      "Raízes: $1$, $\\frac12$, $\\sqrt2$ e $-\\sqrt2$. Só $\\frac12$ está em $\\mathbb{Q} \\setminus \\mathbb{Z}$, e $\\pm\\sqrt2$ são irracionais.",
    ],
  },
  {
    ...q(13), theme: "analitica", topic: "Circunferência e triângulo com o eixo Oy", difficulty: 3, tools: ["functions"],
    statement: [
      "Sejam $m$ e $n$ inteiros tais que $\\frac mn = -\\frac23$ e a equação $36x^2 + 36y^2 + mx + ny - 23 = 0$ representa uma circunferência de raio $r = 1$ cm e centro $C$ localizado no segundo quadrante. Se $A$ e $B$ são os pontos onde a circunferência cruza o eixo $Oy$, a área do triângulo $ABC$, em cm², é igual a",
    ],
    options: ["$\\frac{8\\sqrt2}{3}$.", "$\\frac{4\\sqrt2}{3}$.", "$\\frac{2\\sqrt2}{3}$.", "$\\frac{2\\sqrt2}{9}$.", "$\\frac{\\sqrt2}{9}$."],
    correct: 3,
    hint: "Divida por $36$: o centro é $\\left(-\\frac m{72}, -\\frac n{72}\\right)$.",
    solution: [
      "$r^2 = \\frac{m^2 + n^2}{72^2} + \\frac{23}{36} = 1$ dá $m^2 + n^2 = 1872$. Com $m = 2k$ e $n = -3k$: $13k^2 = 1872$, $k = \\pm 12$.",
      "Segundo quadrante pede $m > 0$ e $n < 0$: $m = 24$, $n = -36$, centro $C = \\left(-\\frac13, \\frac12\\right)$.",
      "Em $x = 0$: $\\left(y - \\frac12\\right)^2 = 1 - \\frac19 = \\frac89$, então $AB = \\frac{4\\sqrt2}{3}$. A altura é a distância de $C$ ao eixo, $\\frac13$.",
      "Área $= \\frac12 \\cdot \\frac{4\\sqrt2}{3} \\cdot \\frac13 = \\frac{2\\sqrt2}{9}$.",
    ],
    solutionScene: fn(["y = 1/2 + √(1 - (x + 1/3)²)", "y = 1/2 - √(1 - (x + 1/3)²)"], 0, 0.5, 120),
  },
  {
    ...q(14), theme: "trigonometria", topic: "Ponteiros do relógio", difficulty: 2, tools: [],
    statement: [
      "Entre duas superposições consecutivas dos ponteiros das horas e dos minutos de um relógio, o ponteiro dos minutos varre um ângulo cuja medida, em radianos, é igual a",
    ],
    options: ["$\\frac{23}{11}\\pi$.", "$\\frac{16}{6}\\pi$.", "$\\frac{24}{11}\\pi$.", "$\\frac{25}{11}\\pi$.", "$\\frac73\\pi$."],
    correct: 2,
    hint: "O ponteiro dos minutos precisa ganhar uma volta inteira sobre o das horas.",
    solution: [
      "Por hora, o ponteiro dos minutos gira $2\\pi$ e o das horas $\\frac{2\\pi}{12}$; a diferença é $\\frac{11}{12} \\cdot 2\\pi$.",
      "Para ganhar $2\\pi$ leva $\\frac{12}{11}$ h, e nesse tempo o ponteiro dos minutos varre $\\frac{12}{11} \\cdot 2\\pi = \\frac{24\\pi}{11}$.",
    ],
  },
  {
    ...q(15), theme: "plana", topic: "Triângulo isósceles dentro de triângulo retângulo", difficulty: 2, tools: [],
    statement: [
      "Seja $ABC$ um triângulo retângulo cujos catetos $\\overline{AB}$ e $\\overline{BC}$ medem $8$ cm e $6$ cm, respectivamente. Se $D$ é um ponto sobre $\\overline{AB}$ e o triângulo $ADC$ é isósceles, a medida do segmento $\\overline{AD}$, em cm, é igual a",
    ],
    options: ["$\\frac34$.", "$\\frac{15}{6}$.", "$\\frac{15}{4}$.", "$\\frac{25}{4}$.", "$\\frac{25}{2}$."],
    correct: 3,
    hint: "Com $D$ entre $A$ e $B$, os lados iguais são $AD$ e $DC$. Use Pitágoras no triângulo $DBC$.",
    solution: [
      "Seja $AD = DC = x$. Então $DB = 8 - x$ e, no triângulo retângulo $DBC$: $(8 - x)^2 + 6^2 = x^2$.",
      "$100 - 16x = 0$, logo $x = \\frac{25}{4}$.",
    ],
  },
  {
    ...q(16), theme: "plana", topic: "Áreas em progressão aritmética", difficulty: 2, tools: [],
    statement: [
      "Sejam $ABCD$ um quadrado e $E$ um ponto sobre $\\overline{AB}$. Considere as áreas do quadrado $ABCD$, do trapézio $BEDC$ e do triângulo $ADE$. Sabendo que estas áreas definem, na ordem em que estão apresentadas, uma progressão aritmética cuja soma é $200$ cm², a medida do segmento $\\overline{AE}$, em cm, é igual a",
    ],
    options: ["$\\frac{10}{3}$.", "$5$.", "$\\frac{20}{3}$.", "$\\frac{25}{3}$.", "$10$."],
    correct: 2,
    hint: "O trapézio e o triângulo juntos formam o quadrado.",
    solution: [
      "Soma $=$ quadrado $+$ (trapézio $+$ triângulo) $= 2\\ell^2 = 200$, então $\\ell = 10$.",
      "Em PA de $3$ termos, o do meio é a média: trapézio $= \\frac{200}{3}$. Assim o triângulo vale $100 - \\frac{200}{3} = \\frac{100}{3} = \\frac{10 \\cdot AE}{2}$, e $AE = \\frac{20}{3}$.",
    ],
  },
  {
    ...q(17), theme: "trigonometria", topic: "Soma de dois ângulos por tangentes", difficulty: 3, tools: [],
    statement: [
      "Num triângulo $ABC$ o lado $\\overline{AB}$ mede $2$ cm, a altura relativa ao lado $\\overline{AB}$ mede $1$ cm, o ângulo $A\\hat BC$ mede $135^\\circ$ e $M$ é o ponto médio de $\\overline{AB}$. Então a medida de $B\\hat AC + B\\hat MC$, em radianos, é igual a",
    ],
    options: ["$\\frac15\\pi$.", "$\\frac14\\pi$.", "$\\frac13\\pi$.", "$\\frac38\\pi$.", "$\\frac25\\pi$."],
    correct: 1,
    hint: "Ponha o pé $H$ da altura no prolongamento de $AB$: como o ângulo externo em $B$ é $45^\\circ$, $BH = CH = 1$.",
    solution: [
      "Com $A = (0, 0)$, $M = (1, 0)$, $B = (2, 0)$: o ângulo de $135^\\circ$ em $B$ põe $C = (3, 1)$.",
      "$\\mathrm{tg}\\,B\\hat AC = \\frac13$ e $\\mathrm{tg}\\,B\\hat MC = \\frac12$. Então $\\mathrm{tg}(\\text{soma}) = \\frac{\\frac13 + \\frac12}{1 - \\frac16} = 1$.",
      "Os dois ângulos são agudos, logo a soma é $\\frac\\pi4$.",
    ],
  },
  {
    ...q(18), theme: "plana", topic: "Bissetriz num triângulo inscrito", difficulty: 4, tools: [],
    statement: [
      "Um triângulo $ABC$ está inscrito numa circunferência de raio $5$ cm. Sabe-se ainda que $\\overline{AB}$ é diâmetro, $\\overline{BC}$ mede $6$ cm e a bissetriz do ângulo $A\\hat BC$ intercepta a circunferência no ponto $D$. Se $\\alpha$ é a soma das áreas dos triângulos $ABC$ e $ABD$ e $\\beta$ é a área comum aos dois, o valor de $\\alpha - 2\\beta$, em cm², é igual a",
    ],
    options: ["$14$.", "$15$.", "$16$.", "$17$.", "$18$."],
    correct: 0,
    hint: "Seja $E$ o encontro da bissetriz $BD$ com $AC$. Então $\\alpha - 2\\beta$ é a área de $BCE$ mais a de $ADE$.",
    solution: [
      "$AB = 10$ é diâmetro, então $C$ e $D$ são ângulos retos e $AC = 8$.",
      "Teorema da bissetriz: $\\frac{AE}{EC} = \\frac{10}{6}$, logo $EC = 3$, $AE = 5$. Área de $BCE = \\frac{6 \\cdot 3}{2} = 9$.",
      "Seja $x$ a metade de $A\\hat BC$: $\\cos 2x = \\frac35$ dá $\\mathrm{sen}\\,x = \\frac1{\\sqrt5}$ e $\\cos x = \\frac2{\\sqrt5}$. O ângulo $D\\hat AE = D\\hat AC$ subentende o mesmo arco que $D\\hat BC$, logo vale $x$.",
      "No triângulo $ADE$, retângulo em $D$ e com hipotenusa $AE = 5$: $AD = 5\\cos x = 2\\sqrt5$ e $DE = 5\\,\\mathrm{sen}\\,x = \\sqrt5$, área $5$.",
      "$\\alpha - 2\\beta = 9 + 5 = 14$.",
    ],
  },
  {
    ...q(19), theme: "espacial", topic: "Esfera inscrita em pirâmide hexagonal", difficulty: 3, tools: [],
    statement: [
      "Uma esfera está inscrita em uma pirâmide regular hexagonal cuja altura mede $12$ cm e a aresta da base mede $\\frac{10}{3}\\sqrt3$ cm. Então o raio da esfera, em cm, é igual a",
    ],
    options: ["$\\frac{10}{3}\\sqrt3$.", "$\\frac{13}{3}$.", "$\\frac{15}{4}$.", "$2\\sqrt3$.", "$\\frac{10}{3}$."],
    correct: 4,
    hint: "Corte pelo plano que passa pelo vértice e pelo apótema da base: a esfera vira um círculo inscrito num triângulo isósceles.",
    solution: [
      "Apótema da base: $\\frac{10\\sqrt3}{3} \\cdot \\frac{\\sqrt3}{2} = 5$. Apótema da pirâmide: $\\sqrt{12^2 + 5^2} = 13$.",
      "No corte, a semelhança entre o triângulo do centro da esfera ao ponto de tangência e o triângulo altura–apótema dá $\\frac{r}{5} = \\frac{12 - r}{13}$, logo $18r = 60$ e $r = \\frac{10}{3}$.",
    ],
  },
  {
    ...q(20), theme: "espacial", topic: "Triedros, ângulos poliédricos e Euler", difficulty: 3, tools: [],
    statement: [
      "Considere as afirmações:",
      "I. Existe um triedro cujas $3$ faces têm a mesma medida $\\alpha = 120^\\circ$.",
      "II. Existe um ângulo poliédrico convexo cujas faces medem, respectivamente, $30^\\circ$, $45^\\circ$, $50^\\circ$, $50^\\circ$ e $170^\\circ$.",
      "III. Um poliedro convexo que tem $3$ faces triangulares, $1$ face quadrangular, $1$ face pentagonal e $2$ faces hexagonais tem $9$ vértices.",
      "IV. A soma das medidas de todas as faces de um poliedro convexo com $10$ vértices é $2880^\\circ$.",
      "Destas, é(são) correta(s) apenas",
    ],
    options: ["II.", "IV.", "II e IV.", "I, II e IV.", "II, III e IV."],
    correct: 2,
    hint: "Num ângulo poliédrico convexo, a soma das faces é menor que $360^\\circ$ e cada face é menor que a soma das outras.",
    solution: [
      "I) $3 \\cdot 120^\\circ = 360^\\circ$, não é menor que $360^\\circ$: falsa.",
      "II) Soma $345^\\circ < 360^\\circ$ e a maior face, $170^\\circ$, é menor que $30 + 45 + 50 + 50 = 175$: verdadeira.",
      "III) $F = 7$ e $A = \\frac{3 \\cdot 3 + 4 + 5 + 2 \\cdot 6}{2} = 15$; Euler dá $V = 2 + 15 - 7 = 10 \\ne 9$: falsa.",
      "IV) A soma dos ângulos de todas as faces é $(V - 2) \\cdot 360^\\circ = 8 \\cdot 360^\\circ = 2880^\\circ$: verdadeira.",
    ],
  },
  {
    ...d(21), theme: "combinatoria", topic: "Diferenças simétricas", difficulty: 2, tools: [],
    statement: ["Analise a existência de conjuntos $A$ e $B$, ambos não vazios, tais que $(A \\setminus B) \\cup (B \\setminus A) = A$."],
    answerTex: "\\text{não existem}",
    hint: "Um elemento de $B$ está ou não está em $A$. Veja o que acontece em cada caso.",
    solution: [
      "Seja $b \\in B$. Se $b \\in A$, então $b$ não está em $A \\setminus B$ nem em $B \\setminus A$, logo não está no lado esquerdo, mas está em $A$: contradição.",
      "Se $b \\notin A$, então $b \\in B \\setminus A$ está no lado esquerdo e não está em $A$: contradição.",
      "Assim $B$ teria de ser vazio. Não existem tais conjuntos com $A$ e $B$ não vazios.",
    ],
  },
  {
    ...d(22), theme: "algebra", topic: "Distâncias entre raízes da unidade", difficulty: 3, tools: [],
    statement: [
      "Sejam $n \\ge 3$ ímpar, $z \\in \\mathbb{C} \\setminus \\{0\\}$ e $z_1, z_2, \\ldots, z_n$ as raízes de $z^n = 1$. Calcule o número de valores $|z_i - z_j|$, $i, j = 1, 2, \\ldots, n$, com $i \\ne j$, distintos entre si.",
    ],
    answerTex: "\\dfrac{n - 1}{2}",
    hint: "As raízes são os vértices de um polígono regular de $n$ lados inscrito na circunferência unitária.",
    solution: [
      "$|z_i - z_j|$ é o comprimento da corda entre dois vértices, e só depende de quantos passos $k$ os separam: $|z_i - z_j| = 2\\,\\mathrm{sen}\\frac{k\\pi}{n}$.",
      "Andar $k$ passos num sentido é andar $n - k$ no outro, então basta $k = 1, \\ldots, \\frac{n-1}{2}$ ($n$ ímpar). Nesse intervalo $\\frac{k\\pi}{n} < \\frac\\pi2$ e o seno é crescente, então os valores são distintos.",
      "São $\\frac{n-1}{2}$ valores.",
    ],
  },
  {
    ...d(23), theme: "probabilidade", topic: "Livros do mesmo assunto juntos", difficulty: 2, tools: [],
    statement: [
      "Sobre uma mesa estão dispostos $5$ livros de história, $4$ de biologia e $2$ de espanhol. Determine a probabilidade de os livros serem empilhados sobre a mesa de tal forma que aqueles que tratam do mesmo assunto estejam juntos.",
    ],
    answerTex: "\\dfrac{1}{1155}",
    hint: "Trate cada assunto como um bloco: ordene os blocos e, dentro de cada um, os livros.",
    solution: [
      "Total de pilhas: $11!$. Favoráveis: $3!$ ordens dos blocos vezes $5!\\,4!\\,2!$ ordens internas.",
      "$p = \\frac{3!\\,5!\\,4!\\,2!}{11!} = \\frac{34560}{39916800} = \\frac{1}{1155}$.",
    ],
  },
  {
    ...d(24), theme: "funcoes", topic: "Inequação exponencial com logaritmo", difficulty: 3, tools: ["functions"],
    statement: ["Resolva a inequação em $\\mathbb{R}$: $16 < \\left(\\frac14\\right)^{\\log_{1/5}(x^2 - x + 19)}$."],
    answerTex: "x < -2 \\text{ ou } x > 3",
    hint: "Escreva tudo na base $4$ e lembre que $\\log_{1/5}$ é decrescente.",
    solution: [
      "$x^2 - x + 19 > 0$ para todo $x$ (discriminante negativo), então o logaritmo existe sempre.",
      "$\\left(\\frac14\\right)^L = 4^{-L} > 4^2$ equivale a $L < -2$, isto é, $\\log_{1/5}(x^2 - x + 19) < -2$.",
      "Base menor que $1$ inverte o sentido: $x^2 - x + 19 > \\left(\\frac15\\right)^{-2} = 25$, ou seja, $x^2 - x - 6 > 0$, $(x - 3)(x + 2) > 0$.",
      "Solução: $x < -2$ ou $x > 3$. O gráfico de $x^2 - x - 6$ fica acima do eixo fora das raízes.",
    ],
    solutionScene: fn(["y = x² - x - 6"], 0.5, -2, 40),
  },
  {
    ...d(25), theme: "algebra", topic: "Matrizes que comutam com todas", difficulty: 3, tools: [],
    statement: ["Determine todas as matrizes $M \\in \\mathbb{M}_{2\\times2}(\\mathbb{R})$ tais que $MN = NM$, $\\forall N \\in \\mathbb{M}_{2\\times2}(\\mathbb{R})$."],
    answerTex: "M = \\begin{bmatrix} x & 0 \\\\ 0 & x \\end{bmatrix},\\ x \\in \\mathbb{R}",
    hint: "Teste com matrizes simples, como $\\begin{bmatrix} 1 & 0 \\\\ 0 & 0 \\end{bmatrix}$ e $\\begin{bmatrix} 0 & 1 \\\\ 0 & 0 \\end{bmatrix}$.",
    solution: [
      "Seja $M = \\begin{bmatrix} x & y \\\\ z & w \\end{bmatrix}$. Com $N = \\begin{bmatrix} 1 & 0 \\\\ 0 & 0 \\end{bmatrix}$: $MN = \\begin{bmatrix} x & 0 \\\\ z & 0 \\end{bmatrix}$ e $NM = \\begin{bmatrix} x & y \\\\ 0 & 0 \\end{bmatrix}$, logo $y = z = 0$.",
      "Com $N = \\begin{bmatrix} 0 & 1 \\\\ 0 & 0 \\end{bmatrix}$: $MN = \\begin{bmatrix} 0 & x \\\\ 0 & 0 \\end{bmatrix}$ e $NM = \\begin{bmatrix} 0 & w \\\\ 0 & 0 \\end{bmatrix}$, logo $x = w$.",
      "E toda matriz $xI$ comuta com qualquer $N$. Resposta: os múltiplos da identidade.",
    ],
  },
  {
    ...d(26), theme: "funcoes", topic: "Duas raízes reais positivas", difficulty: 3, tools: [],
    statement: ["Determine todos os valores de $m \\in \\mathbb{R}$ tais que a equação $(2 - m)x^2 + 2mx + m + 2 = 0$ tenha duas raízes reais distintas e maiores que zero."],
    answerTex: "-2 < m < -\\sqrt2",
    hint: "Peça $\\Delta > 0$, produto $> 0$ e soma $> 0$ (com $m \\ne 2$).",
    solution: [
      "$\\Delta = 4m^2 - 4(2 - m)(2 + m) = 8m^2 - 16 > 0$: $m < -\\sqrt2$ ou $m > \\sqrt2$.",
      "Produto $\\frac{m + 2}{2 - m} > 0$: $-2 < m < 2$.",
      "Soma $\\frac{-2m}{2 - m} > 0$: $m < 0$ ou $m > 2$.",
      "Interseção: $-2 < m < -\\sqrt2$.",
    ],
  },
  {
    ...d(27), theme: "espacial", topic: "Plano cortando uma cunha esférica", difficulty: 3, tools: [],
    statement: [
      "Considere uma esfera $\\Omega$ com centro em $C$ e raio $r = 6$ cm e um plano $\\Sigma$ que dista $2$ cm de $C$. Determine a área da intersecção do plano $\\Sigma$ com uma cunha esférica de $30^\\circ$ em $\\Omega$ que tenha aresta ortogonal a $\\Sigma$.",
    ],
    answerTex: "\\dfrac{8\\pi}{3} \\text{ cm}^2",
    hint: "O plano corta a esfera num círculo; a cunha, cuja aresta é perpendicular ao plano, recorta desse círculo um setor de $30^\\circ$.",
    solution: [
      "Raio do círculo de corte: $\\sqrt{6^2 - 2^2} = 4\\sqrt2$.",
      "A aresta da cunha passa pelo centro desse círculo, então o corte é um setor de $30^\\circ$: área $\\frac{30}{360} \\cdot \\pi (4\\sqrt2)^2 = \\frac{32\\pi}{12} = \\frac{8\\pi}{3}$ cm².",
    ],
  },
  {
    ...d(28), theme: "trigonometria", topic: "Produto sen(π/10)·cos(π/5)", difficulty: 4, tools: [],
    statement: [
      "a) Calcule $\\left(\\cos^2\\frac\\pi5 - \\mathrm{sen}^2\\frac\\pi5\\right)\\cos\\frac\\pi{10} - 2\\,\\mathrm{sen}\\frac\\pi5\\cos\\frac\\pi5\\,\\mathrm{sen}\\frac\\pi{10}$.",
      "b) Usando o resultado do item anterior, calcule $\\mathrm{sen}\\frac\\pi{10}\\cos\\frac\\pi5$.",
    ],
    answerTex: "\\text{a) } 0;\\quad \\text{b) } \\tfrac14",
    hint: "Reconheça $\\cos\\frac{2\\pi}{5}$ e $\\mathrm{sen}\\frac{2\\pi}{5}$ e a fórmula do cosseno da soma.",
    solution: [
      "a) A expressão é $\\cos\\frac{2\\pi}5\\cos\\frac\\pi{10} - \\mathrm{sen}\\frac{2\\pi}5\\,\\mathrm{sen}\\frac\\pi{10} = \\cos\\left(\\frac{2\\pi}5 + \\frac\\pi{10}\\right) = \\cos\\frac\\pi2 = 0$.",
      "b) De a): $\\cos\\frac{2\\pi}5\\cos\\frac\\pi{10} = 2\\,\\mathrm{sen}\\frac\\pi5\\cos\\frac\\pi5\\,\\mathrm{sen}\\frac\\pi{10}$, logo $\\mathrm{sen}\\frac\\pi{10}\\cos\\frac\\pi5 = \\frac{\\cos\\frac{2\\pi}5\\cos\\frac\\pi{10}}{2\\,\\mathrm{sen}\\frac\\pi5}$.",
      "Use $\\mathrm{sen}\\frac\\pi5 = 2\\,\\mathrm{sen}\\frac\\pi{10}\\cos\\frac\\pi{10}$: fica $\\frac{\\cos\\frac{2\\pi}5}{4\\,\\mathrm{sen}\\frac\\pi{10}}$.",
      "Como $\\frac{2\\pi}5 + \\frac\\pi{10} = \\frac\\pi2$, $\\cos\\frac{2\\pi}5 = \\mathrm{sen}\\frac\\pi{10}$, e o resultado é $\\frac14$.",
    ],
  },
  {
    ...d(29), theme: "plana", topic: "Triângulo com ângulo de 135°", difficulty: 4, tools: [],
    statement: [
      "Num triângulo $AOB$ o ângulo $A\\hat OB$ mede $135^\\circ$ e os lados $\\overline{AB}$ e $\\overline{OB}$ medem $\\sqrt2$ cm e $\\sqrt{2 - \\sqrt3}$ cm, respectivamente. A circunferência de centro $O$ e raio igual à medida de $\\overline{OB}$ intercepta $\\overline{AB}$ no ponto $C$ ($\\ne B$).",
      "a) Mostre que $O\\hat AB$ mede $15^\\circ$.",
      "b) Calcule o comprimento de $\\overline{AC}$.",
    ],
    answerTex: "\\text{a) demonstração;}\\quad \\text{b) } AC = \\sqrt{2 - \\sqrt3} \\text{ cm}",
    hint: "a) Lei dos senos e $\\mathrm{sen}\\,15^\\circ = \\frac{\\sqrt6 - \\sqrt2}{4}$. b) O triângulo $OBC$ é isósceles.",
    solution: [
      "a) Lei dos senos: $\\mathrm{sen}\\,\\hat A = \\frac{OB \\cdot \\mathrm{sen}\\,135^\\circ}{AB} = \\frac{\\sqrt{2 - \\sqrt3}}{2}$.",
      "$\\left(\\frac{\\sqrt6 - \\sqrt2}{4}\\right)^2 = \\frac{8 - 4\\sqrt3}{16} = \\frac{2 - \\sqrt3}{4}$, então $\\mathrm{sen}\\,\\hat A = \\frac{\\sqrt6 - \\sqrt2}{4} = \\mathrm{sen}\\,15^\\circ$; como $\\hat A$ é agudo (o triângulo já tem $135^\\circ$ em $O$), $\\hat A = 15^\\circ$.",
      "b) $\\hat B = 180^\\circ - 135^\\circ - 15^\\circ = 30^\\circ$. Em $OBC$, $OB = OC$, logo $O\\hat CB = 30^\\circ$.",
      "$O\\hat CB$ é externo ao triângulo $OAC$: $30^\\circ = 15^\\circ + A\\hat OC$, logo $A\\hat OC = 15^\\circ = O\\hat AC$. O triângulo $OAC$ é isósceles e $AC = OC = \\sqrt{2 - \\sqrt3}$ cm.",
    ],
  },
  {
    ...d(30), theme: "plana", topic: "Quatro círculos num triângulo equilátero", difficulty: 3, tools: ["functions"],
    statement: [
      "Considere um triângulo equilátero cujo lado mede $2\\sqrt3$ cm. No interior deste triângulo existem $4$ círculos de mesmo raio $r$. O centro de um dos círculos coincide com o baricentro do triângulo. Este círculo tangencia externamente os demais e estes, por sua vez, tangenciam $2$ lados do triângulo.",
      "a) Determine o valor de $r$.",
      "b) Calcule a área do triângulo não preenchida pelos círculos.",
      "c) Para cada círculo que tangencia o triângulo, determine a distância do centro ao vértice mais próximo.",
    ],
    answerTex: "\\text{a) } r = \\tfrac12 \\text{ cm};\\quad \\text{b) } 3\\sqrt3 - \\pi \\text{ cm}^2;\\quad \\text{c) } 1 \\text{ cm}",
    hint: "Os centros ficam sobre as alturas. Um círculo tangente aos dois lados de um ângulo de $60^\\circ$ tem centro a distância $2r$ do vértice.",
    solution: [
      "Altura $h = \\frac{2\\sqrt3 \\cdot \\sqrt3}{2} = 3$; do vértice ao baricentro: $\\frac23 h = 2$.",
      "O centro de um círculo tangente aos lados em $A$ está na bissetriz, a $\\frac{r}{\\mathrm{sen}\\,30^\\circ} = 2r$ de $A$. Ele está a $2r$ do baricentro (tangência externa). Então $2r + 2r = 2$ e $r = \\frac12$.",
      "b) $\\frac{2\\sqrt3 \\cdot 3}{2} - 4\\pi\\left(\\frac12\\right)^2 = 3\\sqrt3 - \\pi$ cm².",
      "c) $2r = 1$ cm.",
    ],
    solutionScene: fn([
      "y = 3 - √(3)·abs(x)",
      "y = 0",
      "y = 1 + √(1/4 - x²)", "y = 1 - √(1/4 - x²)",
      "y = 2 + √(1/4 - x²)", "y = 2 - √(1/4 - x²)",
      "y = 1/2 + √(1/4 - (x - √(3)/2)²)", "y = 1/2 - √(1/4 - (x - √(3)/2)²)",
      "y = 1/2 + √(1/4 - (x + √(3)/2)²)", "y = 1/2 - √(1/4 - (x + √(3)/2)²)",
    ], 0, 1.5, 90),
  },
];
