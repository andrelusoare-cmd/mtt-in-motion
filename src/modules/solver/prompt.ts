/**
 * Pedido que o aluno/professor cola no claude.ai (sem custo extra de API).
 * Ele ensina o formato do roteiro e pede só o JSON de volta.
 */
import { SOLVED_EXAMPLES } from "./examples";
import type { CheckResult } from "./engine";

const FORMAT = `
FORMATO (JSON, version 1)
{
  "version": 1,
  "title": "título curto",
  "source": "origem, se o enunciado disser (ex.: ITA 2015); senão omita",
  "statement": "enunciado reescrito, com fórmulas entre $...$",
  "choices": ["(A) ...", "(B) ..."],            // só se for múltipla escolha
  "objects": [ ... ],                            // a figura, em ordem de dependência
  "steps": [ ... ],                              // a resolução, um passo por ideia
  "answer": { "text": "resposta final com $...$", "check": { "expr": "...", "equals": "..." } },
  "note": "opcional: avise se a figura for só ilustrativa"
}

OBJETOS (todo objeto tem "id" único; use o nome do enunciado: "A", "M", "O1", "AB", "c1").
Campos opcionais em qualquer objeto: "label" (texto desenhado; "" para nenhum), "color" (0 a 7: 0 azul, 1 rosa, 2 verde, 3 amarelo, 4 ciano, 5 roxo, 6 laranja, 7 cinza), "dashed": true, "free": true (ponto que o aluno pode arrastar).
Números podem ser expressões em texto: "2*sqrt(3)", "pi/6", "64/15".
Pontos:
  {"id":"A","type":"point","x":0,"y":0}
  {"id":"M","type":"midpoint","of":["A","B"]}
  {"id":"P","type":"along","from":"A","to":"B","t":"1/3"}         // A + t·(B − A)
  {"id":"P","type":"polar","center":"O","r":2,"deg":30}
  {"id":"P","type":"intersection","of":["r","c1"],"index":0,"not":"A"}  // "not": pega a interseção diferente de A
  {"id":"H","type":"foot","from":"A","to":"BC"}                    // pé da perpendicular de A sobre a reta BC
  {"id":"A2","type":"reflect","p":"A","over":"r"}                  // simetria por reta ou ponto
  {"id":"B2","type":"rotate","p":"B","center":"O","deg":60}
  {"id":"I","type":"center","of":["A","B","C"],"kind":"incenter"}  // circumcenter | incenter | centroid | orthocenter
Linhas (interseções sempre usam a reta inteira, mesmo para segmentos):
  segment | line | ray: {"id":"AB","type":"segment","a":"A","b":"B"}
  {"id":"p","type":"perpendicular","line":"AB","through":"C"}
  {"id":"p","type":"parallel","line":"AB","through":"C"}
  {"id":"m","type":"perpBisector","a":"A","b":"B"}
  {"id":"b","type":"angleBisector","a":"B","vertex":"A","c":"C"}
  {"id":"tg","type":"tangent","circle":"c1","at":"T"}
Curvas e regiões:
  {"id":"c1","type":"circle","center":"O","r":3}  ou  {"id":"c1","type":"circle","center":"O","through":"A"}
  {"id":"cc","type":"circumcircle","of":["A","B","C"]}   {"id":"ci","type":"incircle","of":["A","B","C"]}
  {"id":"arc1","type":"arc","center":"O","from":"A","to":"B"}     // anti-horário de A até B
  {"id":"tri","type":"polygon","points":["A","B","C"],"fill":true}
Anotações:
  {"id":"aA","type":"angle","a":"B","vertex":"A","c":"C","show":"value"}   // show: value | label | both | none
  {"id":"mAB","type":"measure","a":"A","b":"B","text":"5"}         // cota com o valor
  {"id":"tk","type":"ticks","segments":["AM","MB"],"count":1}      // marcas de congruência
  {"id":"tx","type":"text","at":[1,2],"text":"região S"}

PASSOS
{
  "title": "título curto do passo",
  "text": ["parágrafo com $fórmulas$ e **destaques**", "..."],
  "formula": "fórmula principal em LaTeX (sem $), mostrada grande sobre a figura",
  "show": ["ids que aparecem neste passo, animados na ordem"],
  "hide": ["ids que somem"],
  "focus": ["ids em destaque; o resto fica esmaecido"],
  "checks": [{"expr": "dist(A,B)", "equals": "2*sqrt(3)", "label": "$AB = 2\\\\sqrt3$"}]
}
Objetos que não aparecem em nenhum "show" formam a figura do enunciado e já começam visíveis.

CONFERÊNCIAS ("checks"): o app MEDE a figura com "expr" e compara com "equals" (tolerância 0,1%).
Funções: dist(P,Q), dist(P,reta), dist(P,circ), length(segmento), angle(A,V,C) em graus, angle(idDoÂngulo),
area(A,B,C,...), area(polígono), area(circunferência), perimeter(...), radius(circ), x(P), y(P).
"equals" aceita números, expressões e as mesmas funções.
`;

const RULES = `
REGRAS
1. Resolva a questão com cuidado ANTES de montar o JSON. Confira a resposta por um segundo caminho.
2. A figura deve estar EM ESCALA com os dados do enunciado: escolha coordenadas convenientes (um vértice na origem, um lado sobre o eixo x) e calcule as coordenadas exatas, escrevendo-as como expressões ("5*sqrt(3)/2"). Prefira construir pontos (midpoint, foot, intersection, center...) a digitar coordenadas.
3. Coloque "checks" em todo passo que afirma uma medida, e um "answer.check" para a resposta final. Se uma conferência falhar, o app avisa o aluno, então elas precisam estar certas.
4. Didática: de 4 a 8 passos, um raciocínio por passo, linguagem de professor brasileiro do ensino médio. Diga POR QUE cada fato vale (teorema usado). Use "show" para revelar a construção auxiliar só no passo em que ela é usada e "focus" para guiar o olhar.
5. Escreva o LaTeX com barras duplicadas dentro do JSON ("\\\\frac{1}{2}"). Nada de comentários no JSON.
6. Questões de geometria espacial: por enquanto, desenhe a seção plana ou a vista que resolve o problema (corte, planificação, triângulo retângulo interno) e diga isso em "note".
7. Responda SOMENTE com um bloco \`\`\`json contendo o roteiro.
`;

/** Pedido completo para colar no claude.ai. */
export function buildRequest(statement: string): string {
  const example = JSON.stringify(SOLVED_EXAMPLES[1]);
  return [
    "Você vai resolver uma questão de geometria (nível ITA/IME) e devolver a resolução como um roteiro JSON que o app MTT in Motion transforma em figura animada passo a passo.",
    FORMAT.trim(),
    RULES.trim(),
    "EXEMPLO COMPLETO DE ROTEIRO\n```json\n" + example + "\n```",
    statement.trim()
      ? "QUESTÃO\n" + statement.trim()
      : "QUESTÃO\nEstá na imagem anexada a esta mensagem.",
  ].join("\n\n");
}

/** Pedido de correção, para colar na mesma conversa quando a figura não confere. */
export function buildFixRequest(problems: string[], failed: CheckResult[]): string {
  const lines = [
    "O app montou o seu roteiro, mas encontrou problemas. Corrija a resolução e/ou a figura e devolva o roteiro COMPLETO de novo, só o bloco ```json.",
  ];
  if (problems.length) lines.push("Problemas de estrutura:\n" + problems.map((p) => "- " + p).join("\n"));
  if (failed.length) {
    lines.push(
      "Conferências que falharam (medido na figura × afirmado):\n" +
        failed
          .map((f) => `- ${f.check.expr}: medido ${f.error ? "(erro: " + f.error + ")" : fmt(f.measured)}, afirmado ${f.check.equals} = ${fmt(f.claimed)}`)
          .join("\n"),
    );
    lines.push("Verifique primeiro se a conta está certa. Se estiver, o erro é das coordenadas da figura.");
  }
  return lines.join("\n\n");
}

const fmt = (n: number) => (Number.isFinite(n) ? String(Math.round(n * 1e6) / 1e6) : "indefinido");
