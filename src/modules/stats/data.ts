/**
 * Conjuntos de dados da aba Estatística: numéricos (notas, alturas...) ou
 * qualitativos (cor preferida, meio de transporte...), e os exemplos prontos.
 */
import { parseData, toNumber, type ParseResult } from "./stats";

export type ChartKind = "histograma" | "barras" | "pontos" | "setores";

export interface Dataset {
  title: string;
  unit: string;
  /** Texto digitado pelo professor: a fonte de verdade dos dados. */
  text: string;
}

export interface Category { label: string; count: number }

export type Parsed =
  | ({ kind: "num" } & ParseResult)
  | { kind: "cat"; cats: Category[]; bad: string[] };

/** Dados com letras são qualitativos: "Ônibus: 12; Carro: 5; A pé". */
export function parseDataset(text: string): Parsed {
  const tokens = text.split(/[;\n]+/).map((t) => t.trim()).filter(Boolean);
  const isCat = tokens.some((t) => /\p{L}/u.test(t.replace(/\s*[:x×*]\s*\d+$/i, "").replace(/(\d)[x×*](\d)/gi, "$1$2")));
  if (!isCat) return { kind: "num", ...parseData(text) };
  const map = new Map<string, Category>();
  const bad: string[] = [];
  for (const tok of tokens) {
    const m = tok.match(/^(.*?)\s*(?::|\s[x×*])\s*(\d+)$/i);
    const label = (m ? m[1] : tok).trim();
    const count = m ? Number(m[2]) : 1;
    if (!label || count > 100000) { bad.push(tok); continue; }
    const key = label.toLocaleLowerCase("pt-BR");
    const c = map.get(key);
    if (c) c.count += count;
    else map.set(key, { label, count });
  }
  return { kind: "cat", cats: [...map.values()], bad };
}

export const formatCats = (cats: Category[]) => cats.map((c) => `${c.label}: ${c.count}`).join("; ");

export interface Example extends Dataset {
  subtitle: string;
  chart: ChartKind;
}

export const EXAMPLES: Example[] = [
  {
    title: "Notas da prova", subtitle: "30 alunos, notas de 0 a 10", unit: "", chart: "pontos",
    text: "6,5; 7; 8; 5,5; 9; 7,5; 6; 8,5; 7; 4; 7; 8; 6,5; 9,5; 7; 5; 8; 7,5; 6; 10; 7; 6,5; 8; 3; 7,5; 8; 6; 7; 9; 5,5",
  },
  {
    title: "Alturas da turma", subtitle: "40 alunos, em centímetros", unit: "cm", chart: "histograma",
    text: "158 162 171 165 168 175 160 172 169 163 180 166 159 174 170 167 177 161 164 173 169 182 157 166 171 168 176 162 165 170 155 178 167 172 164 169 174 160 171 166",
  },
  {
    title: "Gols por jogo", subtitle: "38 rodadas de um time", unit: "gols", chart: "barras",
    text: "0:6 1:12 2:10 3:6 4:3 5:1",
  },
  {
    title: "Tempo até a escola", subtitle: "Com um valor atípico (outlier)", unit: "min", chart: "pontos",
    text: "12; 15; 10; 18; 20; 14; 25; 16; 12; 22; 15; 18; 11; 13; 17; 19; 14; 16; 75; 21",
  },
  {
    title: "Duas turmas, mesma média", subtitle: "Média 7 com dispersões bem diferentes", unit: "", chart: "pontos",
    text: "7 7 6,5 7,5 7 7 6,5 7,5 7 7 6 8 7 7 7",
  },
  {
    title: "Meio de transporte", subtitle: "Dados qualitativos (barras e setores)", unit: "alunos", chart: "setores",
    text: "Ônibus: 14; A pé: 9; Carro: 6; Bicicleta: 4; Metrô: 7",
  },
];

/** Valor numérico do campo de uma linha da tabela. */
export const cellNumber = (s: string) => toNumber(s);
