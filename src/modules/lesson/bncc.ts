/**
 * Habilidades de Matemática e suas Tecnologias do Ensino Médio (BNCC).
 * Descrições resumidas para busca e filtros; o texto oficial está no documento da BNCC.
 */
export interface Skill { code: string; text: string }

export const BNCC: Skill[] = [
  { code: "EM13MAT101", text: "Interpretar a variação de grandezas em situações econômicas, sociais e das ciências por meio de gráficos e taxas" },
  { code: "EM13MAT102", text: "Analisar tabelas, gráficos e pesquisas, identificando escalas e amostras inadequadas que induzem a erros" },
  { code: "EM13MAT103", text: "Interpretar textos com unidades de medida e conversões, inclusive de armazenamento e transmissão de dados" },
  { code: "EM13MAT104", text: "Interpretar taxas e índices socioeconômicos, investigando como são calculados" },
  { code: "EM13MAT105", text: "Usar isometrias e homotetias para construir figuras e analisar produções humanas e da natureza" },
  { code: "EM13MAT106", text: "Tomar decisões em situações cotidianas que envolvem riscos probabilísticos" },
  { code: "EM13MAT201", text: "Propor ações que envolvam cálculos de perímetro, área, volume, capacidade ou massa" },
  { code: "EM13MAT202", text: "Planejar e executar pesquisa amostral e comunicar os resultados com gráficos e medidas de centro e dispersão" },
  { code: "EM13MAT203", text: "Usar aplicativos e planilhas em orçamentos e juros simples e compostos para tomar decisões" },
  { code: "EM13MAT301", text: "Resolver e elaborar problemas com sistemas de equações lineares, por métodos algébricos e gráficos" },
  { code: "EM13MAT302", text: "Construir modelos com funções polinomiais de 1º e 2º graus" },
  { code: "EM13MAT303", text: "Comparar juros simples e compostos, associando-os ao crescimento linear e exponencial" },
  { code: "EM13MAT304", text: "Resolver e elaborar problemas com funções exponenciais" },
  { code: "EM13MAT305", text: "Resolver e elaborar problemas com funções logarítmicas (terremotos, pH, radioatividade)" },
  { code: "EM13MAT306", text: "Resolver problemas de fenômenos periódicos, comparando-os com as funções seno e cosseno" },
  { code: "EM13MAT307", text: "Calcular áreas de superfícies por decomposição, composição e aproximação" },
  { code: "EM13MAT308", text: "Aplicar as leis dos senos e dos cossenos, congruência e semelhança em problemas com triângulos" },
  { code: "EM13MAT309", text: "Resolver problemas de áreas totais e volumes de prismas, pirâmides e corpos redondos" },
  { code: "EM13MAT310", text: "Resolver problemas de contagem com os princípios multiplicativo e aditivo e diagramas de árvore" },
  { code: "EM13MAT311", text: "Identificar o espaço amostral de eventos aleatórios e calcular probabilidades" },
  { code: "EM13MAT312", text: "Resolver problemas de probabilidade em experimentos aleatórios sucessivos" },
  { code: "EM13MAT313", text: "Usar notação científica e algarismos significativos, reconhecendo erros de medida" },
  { code: "EM13MAT314", text: "Resolver problemas com grandezas determinadas por razões ou produtos (velocidade, densidade)" },
  { code: "EM13MAT315", text: "Registrar algoritmos de resolução de problemas em fluxogramas" },
  { code: "EM13MAT316", text: "Resolver problemas com medidas de tendência central e de dispersão" },
  { code: "EM13MAT401", text: "Converter funções polinomiais de 1º grau em gráficos, distinguindo os casos proporcionais" },
  { code: "EM13MAT402", text: "Converter funções polinomiais de 2º grau em gráficos, distinguindo os casos y = ax²" },
  { code: "EM13MAT403", text: "Relacionar funções exponenciais e logarítmicas em tabelas e gráficos (domínio, imagem, crescimento)" },
  { code: "EM13MAT404", text: "Analisar funções definidas por partes, como tabelas de impostos" },
  { code: "EM13MAT405", text: "Implementar algoritmos com noções de linguagem de programação" },
  { code: "EM13MAT406", text: "Construir e interpretar tabelas e gráficos de frequência de pesquisas amostrais" },
  { code: "EM13MAT407", text: "Interpretar e comparar conjuntos de dados com histogramas, boxplots e outros gráficos" },
  { code: "EM13MAT501", text: "Investigar relações em tabelas e generalizá-las como funções polinomiais de 1º grau" },
  { code: "EM13MAT502", text: "Investigar relações em tabelas e generalizá-las como funções do tipo y = ax²" },
  { code: "EM13MAT503", text: "Investigar pontos de máximo ou de mínimo de funções quadráticas" },
  { code: "EM13MAT504", text: "Investigar volumes de prismas, pirâmides, cilindros e cones, inclusive pelo princípio de Cavalieri" },
  { code: "EM13MAT505", text: "Investigar ladrilhamentos do plano com polígonos regulares" },
  { code: "EM13MAT506", text: "Representar a variação da área e do perímetro de polígonos regulares conforme o lado varia" },
  { code: "EM13MAT507", text: "Associar progressões aritméticas a funções afins de domínio discreto" },
  { code: "EM13MAT508", text: "Associar progressões geométricas a funções exponenciais de domínio discreto" },
  { code: "EM13MAT509", text: "Investigar deformações de ângulos e áreas nas projeções da cartografia" },
  { code: "EM13MAT510", text: "Investigar a relação entre duas variáveis e a reta que melhor se ajusta aos dados" },
  { code: "EM13MAT511", text: "Reconhecer espaços amostrais discretos e contínuos, equiprováveis ou não" },
];

export const skillText = (code: string) => BNCC.find((s) => s.code === code)?.text ?? "";
