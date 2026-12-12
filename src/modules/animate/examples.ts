/**
 * Animações prontas: servem de vitrine e de ponto de partida.
 * Coordenadas em unidades da tela (8 de altura, origem no centro). Para caber também no vídeo
 * vertical, o conteúdo fica entre x = -6 e x = 6.
 */
import type { Scene } from "./engine";

export interface Example { id: string; area: string; scene: Scene }

const parabola: Scene = {
  title: "As raízes da parábola",
  subtitle: "Fatorar mostra onde o gráfico corta o eixo x",
  objects: [
    { id: "ax", kind: "axes", x: [-3, 5, 1], y: [-5, 5, 1], center: [2.7, 0.35], size: [6.2, 6] },
    { id: "f", kind: "graph", on: "ax", expr: "x^2 - 2x - 3", color: "azul" },
    { id: "eq", kind: "tex", tex: "f(x) = x^2 - 2x - 3", at: [-3.3, 2.2], size: 0.55 },
    { id: "zero", kind: "tex", tex: "f(x) = 0 \\iff x = \\color{amarelo}{3} \\text{ ou } x = \\color{amarelo}{-1}", at: [-3.3, 1.1], size: 0.4 },
    { id: "r1", kind: "dot", on: "ax", at: [3, 0], color: "amarelo", r: 0.1 },
    { id: "r2", kind: "dot", on: "ax", at: [-1, 0], color: "amarelo", r: 0.1 },
    { id: "xv", kind: "tex", tex: "x_v = \\frac{3 + (-1)}{2} = 1", at: [-3.3, -0.3], size: 0.45, color: "vermelho" },
    { id: "v", kind: "dot", on: "ax", at: [1, -4], color: "vermelho", r: 0.1 },
    { id: "vl", kind: "tex", tex: "V(1,\\,-4)", on: "ax", at: [2.4, -4.2], size: 0.45, color: "vermelho" },
  ],
  beats: [
    { caption: "Toda parábola guarda pistas na própria fórmula.", play: [{ do: "create", target: "ax" }] },
    { play: [{ do: "write", target: "eq" }, { do: "create", target: "f", dur: 2.2 }], wait: 0.6 },
    { caption: "Fatorando, as raízes aparecem sozinhas.", play: [{ do: "transform", target: "eq", tex: "f(x) = (x - 3)(x + 1)" }], wait: 0.4 },
    { play: [{ do: "indicate", target: "eq" }] },
    { play: [{ do: "write", target: "zero" }], wait: 0.3 },
    { caption: "As raízes são os pontos onde o gráfico corta o eixo $x$.", play: [{ do: "create", target: "r1" }, { do: "create", target: "r2", delay: 0.3 }] },
    { play: [{ do: "indicate", target: "r1" }, { do: "indicate", target: "r2" }], wait: 0.4 },
    { caption: "O vértice fica bem no meio das raízes.", play: [{ do: "write", target: "xv" }] },
    { play: [{ do: "create", target: "v" }, { do: "fadeIn", target: "vl", by: [0, -0.3] }], wait: 2 },
  ],
};

const pitagoras: Scene = {
  title: "Teorema de Pitágoras",
  subtitle: "Áreas que se somam",
  objects: [
    { id: "tri", kind: "polygon", points: [[-3.5, -0.5], [-1.5, -0.5], [-3.5, 1]], color: "branco", fill: 0.15 },
    { id: "qa", kind: "polygon", points: [[-3.5, -0.5], [-3.5, 1], [-5, 1], [-5, -0.5]], color: "azul", fill: 0.4 },
    { id: "qb", kind: "polygon", points: [[-3.5, -0.5], [-1.5, -0.5], [-1.5, -2.5], [-3.5, -2.5]], color: "verde", fill: 0.4 },
    { id: "qc", kind: "polygon", points: [[-1.5, -0.5], [-3.5, 1], [-2, 3], [0, 1.5]], color: "amarelo", fill: 0.4 },
    { id: "la", kind: "tex", tex: "a^2", at: [-4.25, 0.25], size: 0.55, color: "azul" },
    { id: "lb", kind: "tex", tex: "b^2", at: [-2.5, -1.5], size: 0.55, color: "verde" },
    { id: "lc", kind: "tex", tex: "c^2", at: [-1.75, 1.25], size: 0.6, color: "amarelo" },
    { id: "eq", kind: "tex", tex: "\\color{azul}{a^2} + \\color{verde}{b^2} = \\color{amarelo}{c^2}", at: [3.2, 1.4], size: 0.7 },
    { id: "num", kind: "tex", tex: "\\color{azul}{3^2} + \\color{verde}{4^2} = \\color{amarelo}{5^2}", at: [3.2, 0.1], size: 0.6 },
  ],
  beats: [
    { caption: "Um triângulo retângulo de catetos $a = 3$ e $b = 4$.", play: [{ do: "create", target: "tri" }], wait: 0.5 },
    { caption: "Em cada lado, construímos um quadrado.", play: [
      { do: "create", target: "qa" }, { do: "create", target: "qb", delay: 0.4 }, { do: "create", target: "qc", delay: 0.8 },
    ] },
    { play: [{ do: "write", target: "la" }, { do: "write", target: "lb" }, { do: "write", target: "lc" }], wait: 0.4 },
    { caption: "A área do quadrado maior é a soma das outras duas.", play: [{ do: "write", target: "eq", dur: 2 }], wait: 0.4 },
    { play: [{ do: "indicate", target: "qc" }, { do: "indicate", target: "lc" }] },
    { caption: "Com $a = 3$, $b = 4$ e $c = 5$:", play: [{ do: "write", target: "num" }], wait: 0.4 },
    { play: [{ do: "transform", target: "num", tex: "\\color{azul}{9} + \\color{verde}{16} = \\color{amarelo}{25}" }], wait: 0.4 },
    { caption: "$9 + 16 = 25$: confere!", play: [{ do: "indicate", target: "num" }], wait: 2 },
  ],
};

const derivada: Scene = {
  title: "A derivada é uma inclinação",
  subtitle: "A reta tangente passeando pela curva",
  params: { a: -2 },
  objects: [
    { id: "ax", kind: "axes", x: [-3, 3, 1], y: [-1, 5, 1], center: [-2.1, 0.3], size: [6.6, 6.4] },
    { id: "f", kind: "graph", on: "ax", expr: "x^2/2", color: "azul" },
    { id: "tg", kind: "graph", on: "ax", expr: "a*(x - a) + a^2/2", from: "a - 1.6", to: "a + 1.6", color: "amarelo" },
    { id: "p", kind: "dot", on: "ax", at: ["a", "a^2/2"], color: "amarelo", r: 0.1 },
    { id: "ftex", kind: "tex", tex: "f(x) = \\frac{x^2}{2}", at: [3.4, 2.4], size: 0.75, color: "azul" },
    { id: "slope", kind: "tex", tex: "\\text{inclinação} = {{a|1}}", at: [3.4, 0.9], size: 0.6, color: "amarelo" },
    { id: "aval", kind: "tex", tex: "a = {{a|1}}", at: [3.4, 0.1], size: 0.6 },
    { id: "deriv", kind: "tex", tex: "f'(x) = x", at: [3.4, -1.3], size: 0.85, color: "amarelo" },
  ],
  beats: [
    { play: [{ do: "create", target: "ax" }] },
    { play: [{ do: "create", target: "f", dur: 2 }, { do: "write", target: "ftex" }] },
    { caption: "A derivada mede a inclinação da reta tangente.", play: [{ do: "create", target: "tg" }, { do: "create", target: "p" }] },
    { play: [{ do: "write", target: "slope" }, { do: "write", target: "aval" }], wait: 0.4 },
    { caption: "Movendo o ponto, a inclinação muda junto.", play: [{ do: "param", param: "a", value: 2.2, dur: 5 }], wait: 0.3 },
    { caption: "Repare: a inclinação é sempre igual a $a$.", play: [{ do: "param", param: "a", value: 0, dur: 2.5 }] },
    { play: [{ do: "indicate", target: "slope" }, { do: "indicate", target: "aval" }] },
    { caption: "Então a derivada de $\\frac{x^2}{2}$ é $x$.", play: [{ do: "write", target: "deriv" }], wait: 0.4 },
    { play: [{ do: "indicate", target: "deriv" }, { do: "param", param: "a", value: 1.5, dur: 1.5 }], wait: 1.5 },
  ],
};

const riemann: Scene = {
  title: "Da soma à integral",
  subtitle: "Retângulos cada vez mais finos",
  params: { n: 4 },
  objects: [
    { id: "ax", kind: "axes", x: [0, 4, 1], y: [0, 5, 1], center: [-1.8, 0.3], size: [7, 5.8] },
    { id: "f", kind: "graph", on: "ax", expr: "0.25x^3 - 1.2x^2 + 1.5x + 1.5", color: "branco" },
    { id: "rects", kind: "riemann", on: "ax", expr: "0.25x^3 - 1.2x^2 + 1.5x + 1.5", from: 0.5, to: 3.5, n: "n", color: "azul", color2: "verde" },
    { id: "area", kind: "area", on: "ax", expr: "0.25x^3 - 1.2x^2 + 1.5x + 1.5", from: 0.5, to: 3.5, color: "azul", fill: 0.5 },
    { id: "sum", kind: "tex", tex: "\\sum f(x_i)\\,\\Delta x", at: [3.9, 1.6], size: 0.85 },
    { id: "n", kind: "tex", tex: "n = {{round(n)|0}}", at: [3.9, 0.3], size: 0.65, color: "amarelo" },
  ],
  beats: [
    { caption: "Como medir a área embaixo de uma curva?", play: [{ do: "create", target: "ax" }, { do: "create", target: "f", dur: 2 }] },
    { caption: "Primeiro, aproximamos com retângulos.", play: [{ do: "create", target: "rects", dur: 1.6 }, { do: "write", target: "sum" }] },
    { play: [{ do: "write", target: "n" }], wait: 0.4 },
    { caption: "Retângulos mais finos aproximam melhor.", play: [{ do: "param", param: "n", value: 8, dur: 1.4 }], wait: 0.3 },
    { play: [{ do: "param", param: "n", value: 16, dur: 1.4 }], wait: 0.3 },
    { play: [{ do: "param", param: "n", value: 80, dur: 3 }], wait: 0.4 },
    { caption: "No limite, a soma vira a integral.", play: [
      { do: "fadeOut", target: "rects" }, { do: "fadeIn", target: "area" },
      { do: "transform", target: "sum", tex: "\\int_{0{,}5}^{3{,}5} f(x)\\,dx" }, { do: "fadeOut", target: "n" },
    ] },
    { play: [{ do: "indicate", target: "sum" }], wait: 2 },
  ],
};

const seno: Scene = {
  title: "O seno nasce do círculo",
  subtitle: "A altura de um ponto que gira",
  params: { t: 0 },
  objects: [
    { id: "c", kind: "circle", center: [-4, 0], r: 1.5, color: "azul" },
    { id: "ax", kind: "axes", x: [0, 6.6, 0], y: [-1.2, 1.2, 1], center: [1.8, 0], size: [6.93, 3.6], numbers: false },
    { id: "raio", kind: "line", from: [-4, 0], to: ["-4 + 1.5*cos(t)", "1.5*sin(t)"], color: "branco", width: 0.03 },
    { id: "alt", kind: "line", from: ["-4 + 1.5*cos(t)", 0], to: ["-4 + 1.5*cos(t)", "1.5*sin(t)"], color: "amarelo", width: 0.05 },
    { id: "proj", kind: "line", from: ["-4 + 1.5*cos(t)", "1.5*sin(t)"], to: ["-1.665 + t*1.05", "1.5*sin(t)"], color: "amarelo", dashed: true, width: 0.025 },
    { id: "pc", kind: "dot", at: ["-4 + 1.5*cos(t)", "1.5*sin(t)"], color: "amarelo", r: 0.09 },
    { id: "sen", kind: "graph", on: "ax", expr: "sin(x)", from: 0, to: "max(t, 0.0001)", color: "amarelo" },
    { id: "ps", kind: "dot", on: "ax", at: ["t", "sin(t)"], color: "amarelo", r: 0.09 },
    { id: "pi", kind: "tex", tex: "\\pi", on: "ax", at: [3.1416, -0.3], size: 0.45 },
    { id: "pi2", kind: "tex", tex: "2\\pi", on: "ax", at: [6.2832, -0.3], size: 0.45 },
    { id: "tt", kind: "tex", tex: "t = {{t|2}}", at: [-4, 2.3], size: 0.6 },
    { id: "y", kind: "tex", tex: "y = \\sin t", at: [2.2, 2.6], size: 0.85, color: "amarelo" },
  ],
  beats: [
    { caption: "Um ponto gira num círculo de raio 1.", play: [{ do: "create", target: "c" }, { do: "create", target: "ax" }] },
    { play: [{ do: "fadeIn", target: "pi" }, { do: "fadeIn", target: "pi2" }, { do: "create", target: "raio" }, { do: "create", target: "pc" }, { do: "write", target: "tt" }] },
    { caption: "O seno é a altura desse ponto.", play: [{ do: "create", target: "alt" }, { do: "create", target: "proj" }, { do: "create", target: "ps" }], wait: 0.3 },
    { caption: "Desenrolando o giro, nasce a senoide.", play: [{ do: "create", target: "sen", dur: 0.1 }, { do: "param", param: "t", value: 2 * Math.PI, dur: 8, rate: "linear" }] },
    { play: [{ do: "write", target: "y" }], wait: 0.3 },
    { play: [{ do: "indicate", target: "y" }], wait: 2 },
  ],
};

export const EXAMPLES: Example[] = [
  { id: "parabola", area: "Funções", scene: parabola },
  { id: "pitagoras", area: "Geometria", scene: pitagoras },
  { id: "derivada", area: "Cálculo", scene: derivada },
  { id: "riemann", area: "Cálculo", scene: riemann },
  { id: "seno", area: "Trigonometria", scene: seno },
];
