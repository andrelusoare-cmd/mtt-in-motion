# MTT in Motion

Software educacional para o ensino médio: plotagem de funções, geometria analítica e plana em 2D, e (em breve) sólidos 3D com cortes.

Stack: Tauri 2 + React + TypeScript + Vite. Expressões com math.js. Renderização 2D própria em Canvas.

## Rodando

Pré-requisitos: Node.js 20+ e Rust (https://rustup.rs). No Windows, também o WebView2 (já vem no Windows 11).

```bash
npm install
npm run tauri dev     # abre o app desktop
npm run dev           # só a interface, no navegador (http://localhost:1420)
npm run tauri build   # gera o instalador
```

## Instalador para Windows

Para usar o app sem terminal, instale pelo instalador:

1. No GitHub, abra **Actions > Instalador Windows** e escolha a execução mais recente da `main` (ou clique em **Run workflow** para gerar uma nova).
2. Em **Artifacts**, baixe `MTT-in-Motion-Windows` e descompacte.
3. Rode `MTT in Motion_x.y.z_x64-setup.exe`. Ele instala só para o usuário atual (não pede administrador) e cria atalhos no Menu Iniciar e na área de trabalho. O `.msi` é a alternativa para instalação em várias máquinas (pede administrador).

Para publicar uma versão, crie uma tag `vX.Y.Z` (ex.: `git tag v0.2.0 && git push --tags`): o workflow cria um rascunho de Release com os instaladores anexados.

O instalador baixa o WebView2 se a máquina não tiver (Windows 10 antigo); no Windows 11 ele já vem instalado. Como o instalador não é assinado digitalmente, o Windows SmartScreen pode avisar na primeira execução: clique em **Mais informações > Executar assim mesmo**.

O ícone do app vem de `src-tauri/icons/source/app-icon.svg`. Para trocá-lo, edite o SVG e rode `npx tauri icon src-tauri/icons/source/app-icon.svg` (apague depois as pastas `android/` e `ios/` geradas).

## Roteiro do MVP 2D

- [x] 1. Plano cartesiano com zoom, arraste e grade adaptativa
- [x] 2. Várias funções com cores e visibilidade (notação brasileira: `sen`, `tg`, `x²`, vírgula decimal)
- [x] 3. Parâmetros com sliders animáveis
- [x] Interface nova: fórmulas formatadas, teclado matemático, exemplos prontos, raízes/vértice/interseções marcados no gráfico
- [x] Tema escuro com tokens compartilhados (`src/theme/tokens.ts`)
- [x] 4/5. Geometria plana e analítica: pontos, segmentos, retas, semirretas, circunferências, polígonos (livres e regulares), ponto médio, perpendicular, paralela, mediatriz, interseção, ângulos; equações, distâncias, áreas e perímetros ao vivo; desfazer/refazer
- [x] Geometria espacial: pontos (clicando na grade ou por coordenadas), segmentos, retas e planos no espaço; ponto médio, paralelas, perpendiculares, projeção ortogonal e interseções; distâncias e ângulos entre pontos, retas e planos, com a posição relativa (paralelas, concorrentes, reversas...) e a fórmula usada
- [x] 6. Salvar e abrir construções (arquivos `.mtt`) e exportar imagens PNG/SVG
- [x] Modo aula: roteiros passo a passo, apresentação em tela cheia e exercícios com resposta verificada
- [x] Álgebra e cálculo: derivada (tangente, secante com h → 0, gráfico de f′, máximos e mínimos), integral (área com sinal, somas de Riemann, função área), limites laterais, matrizes 2×2 como transformações do plano e sistemas lineares 2×2
- [x] Números complexos: plano de Argand-Gauss (formas algébrica, trigonométrica e exponencial, módulo, argumento, conjugado), as quatro operações no plano, potências (De Moivre), raízes n-ésimas e transformações f(z)
- [x] Estatística e probabilidade: dados com histograma, barras, pontos, setores e boxplot; medidas; simulações de moedas, dados, árvore, lei dos grandes números, binomial e normal

## Modo aula

Botão **Modo aula** na barra superior. Abre uma biblioteca com:

- **Banco de aulas** (47): aulas prontas para a 1ª, 2ª e 3ª séries, organizadas por tema (funções, sequências e álgebra, matemática financeira, trigonometria, geometria plana, analítica e espacial, estatística, probabilidade e combinatória), marcadas com as habilidades da BNCC (EM13MAT...) e com três revisões no nível do ENEM. Busca por palavra, código da BNCC ou título de passo, e filtros por série, tema, nível e habilidade. Qualquer aula pode ser apresentada como está ou duplicada para editar (`src/modules/lesson/bank.ts`, habilidades em `bncc.ts`).
- **Vestibulares militares** (15): questões do ITA, IME, AFA e Escola Naval com o enunciado oficial (fonte citada), as alternativas e a resolução feita para o app. Cada questão abre como roteiro: o enunciado com correção na hora e, depois, a resolução passo a passo com as abas do app (Resolver, Funções, Álgebra e cálculo, Geometria espacial). Filtros por escola, prova, tema, ferramenta e dificuldade, e o botão **Simulado** junta as questões filtradas numa lista só com enunciados. O primeiro lote é a 1ª fase do ITA 2021 (questões 41 a 55); as respostas foram conferidas pela resolução e as figuras do Resolver conferem cada medida (`src/modules/lesson/militares.ts`).
- **Minhas aulas**: as aulas criadas ou duplicadas pelo professor, guardadas no computador (armazenamento local) e exportáveis num arquivo `.mttaula` para levar a outra máquina ou passar a um colega.
- **Listas de exercícios** (funções, geometria, sólidos e revisão geral): 8 exercícios sorteados com números novos a cada vez.

Exercícios: 26 tipos com números sorteados (`src/modules/lesson/exercises.ts`). A conferência aceita vírgula decimal, frações, `√`, `π`, listas (`-1; 3`) e pares (`(2; -1)`), e dá retorno específico (sinal trocado, ordem do par, raízes faltando). Há dica, resolução passo a passo e "Outro parecido". Enquanto o exercício não é respondido, os painéis laterais dos módulos ficam ocultos para não entregar a resposta.

Apresentação: tela cheia (janela do Tauri ou Fullscreen API), painéis laterais ocultos e textos maiores. Setas, espaço e PageUp/PageDown (passador de slides) navegam; Esc sai.

### Editor de roteiros

Abre ao criar uma aula ou duplicar uma do banco, e fica no lugar do painel da aula, com as abas do app livres ao lado. Em cada passo:

- **Texto** com fórmulas (`$...$`) e **negrito**, com botões para fração, potência, raiz, π, ≤, ≥, ° e letras gregas, e prévia ao vivo. `\$` escreve um cifrão (R\$ 30).
- **Cena**: o botão **Capturar** guarda o estado completo da aba aberta (o mesmo de um arquivo `.mtt`), então funciona em todas as abas, inclusive Geometria espacial, Resolver e os laboratórios de sólidos. "Mostrar" carrega a cena de volta.
- **Exercício do app** (um dos geradores, com opção de números fixos para a turma toda) ou **questão própria**: enunciado, resposta (número, vários valores, ponto ou alternativas), dica, resolução e uma cena opcional para depois da resposta. As respostas são contas na notação do app (`π·r²`, `2√3`, `a/b`) e a correção aceita valores equivalentes.
- **Números sorteados** nas questões próprias: `a = 2..9`, `b = -5..5 ≠ 0`, `h = 0..3 passo 0,5`, `k = {2; 3; 5}`, `c = a*b` (contas com as anteriores) e intervalos que dependem de outras variáveis (`a = b + 1..b + 4`). No texto, `[[a]]`, `[[2*a]]` ou `[[+b]]` (com sinal, para montar expressões); o coeficiente 1 some antes de uma letra. A prévia "Como o aluno vê" mostra a questão sorteada com a resposta, e "Outro parecido" gera novos números na aula.

A aula é salva a cada mudança. "Testar passo" apresenta a partir do passo aberto, e o botão de voltar retorna ao editor. Durante qualquer roteiro, o lápis no painel abre a aula no editor (as do banco são duplicadas antes).

Para escrever aulas no código, acrescente um `Lesson` em `src/modules/lesson/bank.ts` (as cenas e questões usam o mesmo formato do editor).

## Estatística e probabilidade

Aba **Estatística**, com duas partes:

- **Análise de dados.** Digite os dados como lista (`7,5; 8; 6`, com `7:3` para repetir um valor) ou edite a tabela de valores e frequências. Dados com palavras viram qualitativos (`Ônibus: 12; Carro: 5`). Gráficos: pontos empilhados, histograma (com número de classes e regra de Sturges), barras e setores, com boxplot, polígono de frequências e as linhas da média, da mediana, da moda e da faixa média ± desvio. No gráfico de pontos dá para arrastar um valor, clicar no vazio para acrescentar e arrastar para fora para apagar: as medidas mudam na hora. O painel mostra média, mediana, moda, quartis (método das metades), amplitudes, variância e desvio padrão (÷ n ou ÷ (n − 1)), coeficiente de variação, valores atípicos e a tabela de frequências.
- **Simulações animadas.** Moedas (até 10 por lançamento, e moeda viciada), dados de jogar (soma de 1 a 3 dados), lei dos grandes números (várias sequências e a faixa esperada), árvore de probabilidades com urna com ou sem reposição (clique nas folhas para montar o evento), binomial com tábua de Galton e aproximação normal, e normal com área entre limites arrastáveis, escore z e regra 68–95–99,7. Os controles de lançar, +100, +1000 e a velocidade ficam na barra superior (espaço também pausa).

Salvar, exportar imagem (PNG/SVG) e o vídeo vertical funcionam como nas outras abas. No modo aula há 4 roteiros (média, mediana e moda; dispersão e boxplot; probabilidade e lei dos grandes números; binomial e normal), 9 tipos de exercício sorteado (`src/modules/lesson/statsExercises.ts`) e a lista de estatística e probabilidade.

Código em `src/modules/stats/`: `stats.ts` (medidas e distribuições), `sim.ts` (simulações), `draw.ts` e `simDraw.ts` (gráficos).

## Resolver (questões de geometria nível ITA/IME)

Aba **Resolver**. Uma questão resolvida é um *roteiro* em JSON (`src/modules/solver/script.ts`): a figura (pontos, construções como ponto médio, pé da perpendicular, incentro, circunferência inscrita, tangente...) e os passos da resolução. Cada passo revela parte da construção com animação, destaca o que importa e mostra a fórmula principal sobre a figura. O player tem play/pausa, setas e espaço. Pontos marcados como livres podem ser arrastados.

**Conferência pela figura:** cada passo pode trazer `checks` (`dist(A,B)`, `angle(B,A,C)`, `area(A,B,C)`, `radius(c)`...). O app mede a figura e compara com o valor afirmado. Se algo não bate, aparece um aviso.

**Questão nova, sem custo de API:** botão *Nova questão* → escreva o enunciado (ou anexe a foto no claude.ai) → *Copiar pedido* → cole numa conversa do claude.ai → cole a resposta de volta → *Montar a resolução*. Se a figura não confirmar a resposta, *Copiar pedido de correção* gera a mensagem para mandar na mesma conversa. O pedido fica em `src/modules/solver/prompt.ts`; os exemplos prontos, em `examples.ts`. A resolução pode ser salva (`.mtt`) e exportada como imagem pelo menu Arquivo. Uma cena do modo aula pode abrir o roteiro num passo (`{ module: "solver", snapshot: { script, step } }`): é assim que as questões militares acompanham a resolução passo a passo.

## Arquivos e imagens

Menu **Arquivo** na barra superior, válido para Funções, Geometria plana e Sólidos 3D (a Geometria espacial ainda não salva):

- **Abrir… (Ctrl+O)**, **Salvar (Ctrl+S)** e **Salvar como… (Ctrl+Shift+S)**: a construção da aba atual vai para um arquivo `.mtt` (JSON legível). Ao abrir, o app troca sozinho para a aba certa. Uma bolinha ao lado do nome do arquivo indica alterações não salvas.
- **Exportar imagem… (Ctrl+E)**: PNG em até 4× a resolução da tela, ou SVG vetorial (Funções e Geometria). Três estilos de cor: como na tela, fundo branco (impressão e slides) e preto e branco (provas fotocopiadas). Em Funções dá para incluir as expressões e marcar raízes, vértice e interseções com as coordenadas.
- **Copiar imagem**: copia um PNG de fundo branco para colar direto no Word, PowerPoint ou quadro digital.

No app desktop são usadas as janelas nativas do sistema (plugins `dialog` e `fs` do Tauri). No navegador, a File System Access API ou um download comum.

## Vídeos para Reels, Shorts e TikTok

**Arquivo → Gravar vídeo vertical…** grava a aba atual em MP4 (H.264) vertical, 1080 × 1920 ou 720 × 1280, a 30 quadros por segundo, pronto para postar.

- O quadro tem a marca no topo, uma linha de contexto, o título, a cena num cartão, a barra de passos (no modo aula) e a legenda. Fórmulas entre `$...$` e **negrito** funcionam na legenda.
- Títulos, legenda e cena ficam fora das faixas que as redes cobrem com botões e a descrição (a prévia mostra a faixa de baixo hachurada).
- Depois de apertar **Gravar**, a pessoa usa o app normalmente: sliders animados, rotação do sólido, planificação, passos do roteiro. A pílula embaixo mostra o tempo e tem **Parar e salvar** (Ctrl+Shift+Espaço) e **Descartar**.
- Com um roteiro do modo aula aberto, título e legenda vêm do passo atual. A opção **Gravar o roteiro inteiro sozinho** avança os passos com o tempo de leitura de cada um; nos exercícios mostra o enunciado com “Pause e tente resolver” e depois a resolução.
- Enquadramento **Preencher** (recorta as laterais da tela larga) ou **Mostrar tudo**; cores **Escuro** ou **Claro**; duração livre ou 15, 30 e 60 s.
- Funções e Geometria plana são redesenhadas em alta resolução; as cenas 3D que exportam imagem são renderizadas na resolução do vídeo; o que ainda não exporta imagem entra copiando o canvas da tela (com os rótulos).
- A gravação usa WebCodecs + [Mediabunny](https://mediabunny.dev) (carregado só na hora de gravar). Sem WebCodecs, cai para o MediaRecorder (MP4 ou, em último caso, WebM). Mantenha a janela visível durante a gravação: com ela minimizada o sistema pausa a animação.

## Estrutura

- `src/App.tsx`: casca do app (barra superior e abas)
- `src/shell/`: menu Arquivo, formato `.mtt`, exportação de imagens (`svgContext.ts` grava SVG a partir dos mesmos desenhos do Canvas)
- `src/shell/video/`: vídeo vertical (layout do quadro, legendas com fórmulas, captura dos módulos, codificação MP4)
- `src/theme/tokens.ts`: cores do tema escuro, usadas pelo CSS, pelo Canvas 2D e pela cena 3D
- `src/modules/functions/`: plotador de funções
- `src/modules/geometry/`: geometria plana
- `src/modules/solids/`: sólidos 3D
- `src/modules/lesson/`: modo aula (banco de aulas, editor de roteiros, questões do professor, exercícios, conferência de respostas, apresentação)
- `src/modules/space/`: geometria espacial (pontos, retas e planos no espaço)
- `src/plot/`: utilitários 2D compartilhados (viewport, grade, eixos)

## Álgebra e cálculo

Aba **Álgebra e cálculo**, com cinco telas sobre o plano cartesiano (arrastar o fundo move, a roda do mouse dá zoom):

- **Derivada.** Digite f(x) (mesma notação da aba Funções, só com a letra x). O ponto P desliza pela curva com a reta tangente e o triângulo da inclinação; a reta secante tem a distância h ajustável e o botão **h → 0** anima a secante virando tangente. O painel mostra f′(x) simbólica (math.js), f(a), f′(a), f″(a), a equação da tangente, e opcionalmente o gráfico de f′ (com rastro enquanto o ponto percorre a curva) e os máximos, mínimos e inflexões.
- **Integral.** Limites a e b arrastáveis no eixo, área pintada com sinal (verde acima, rosa abaixo do eixo), somas de Riemann pela esquerda, direita, ponto médio e trapézios com n de 1 a 200 (o botão **Refinar** dobra n até 256), erro da soma e a função área A(x).
- **Limite.** Pontos se aproximando de a pela esquerda e pela direita (botão **Aproximar**), tabela de valores, limites laterais estimados (número, ±∞ ou não existe) e o furo do gráfico marcado.
- **Matrizes.** Uma matriz 2×2 deforma a grade, a casinha, o quadrado ou o círculo; as pontas de î e ĵ são arrastáveis. Mostra determinante (fator de área e orientação), inversa, autovalores e autovetores, o vetor M·v e uma descrição em palavras (rotação, reflexão, homotetia, cisalhamento, achatamento).
- **Sistemas.** Duas equações como `2x + 3y = 7`, as retas e o ponto de encontro, a classificação (SPD, SPI, SI), a resolução por escalonamento ou Cramer, e um atalho para ver a matriz do sistema como transformação. Arrastar uma reta muda o termo independente.

Salvar, exportar imagem e o vídeo funcionam como nas outras abas. No banco de aulas há 5 roteiros: taxa de variação e derivada, área e integral, limites (tema "Introdução ao cálculo"), matrizes como transformações e sistemas lineares 2×2 (tema "Sequências e álgebra"), em `src/modules/lesson/calcLessons.ts`. As cenas são estados da aba (`{ module: "calc", snapshot: { mode, der/int/lim/mat/sys, view, play } }`).

Código em `src/modules/calc/`: `math.ts` (derivadas, integrais, limites, matrizes e sistemas), `draw.ts` (desenho), `state.ts` (estado, exemplos e leitura de arquivos).

## Números complexos

Aba **Números complexos**, com cinco telas sobre o plano de Argand-Gauss (eixos Re e Im). Os números podem ser digitados como `3 + 4i`, `1 + i√3`, `2(cos 60° + i sen 60°)`, `2 cis 45°` ou `e^(iπ/3)`, ou arrastados no plano:

- **Plano.** O ponto z com as partes real e imaginária, módulo, argumento (em graus e em π quando é notável), conjugado, oposto e a circunferência |z|. O painel dá as formas algébrica, trigonométrica e exponencial com a conta do módulo. O botão **Girar z** passeia por todos os números de mesmo módulo.
- **Operações.** z e w arrastáveis; soma (paralelogramo), subtração (vetor de w até z), produto (gira pelo ângulo de w e estica por |w|) e divisão (pelo conjugado). O botão **Aplicar** anima a operação e o painel mostra a conta passo a passo e, no produto e na divisão, módulos e argumentos.
- **Potências.** z, z², z³… numa espiral, com a fórmula de De Moivre, tabela e o ciclo das potências de i. **Elevar** mostra as potências uma a uma.
- **Raízes.** As n raízes de w (n de 2 a 12) como vértices de um polígono regular, com a fórmula e a lista das raízes.
- **Transformar.** Casinha, grade ou círculo sob f(z) = c·z (rotação e homotetia), z + c (translação), z̄ (reflexão), z² e 1/z (inversão), com animação do movimento.

Salvar, exportar imagem e o vídeo funcionam como nas outras abas. No banco de aulas (tema "Números complexos") há 3 roteiros com 7 exercícios, em `src/modules/lesson/complexLessons.ts`. As cenas são estados da aba (`{ module: "complex", snapshot: { mode, plano/ops/pot/rai/tra, view, play } }`).

Código em `src/modules/complex/`: `math.ts` (contas, leitura e escrita dos números), `draw.ts` (desenho), `state.ts` (estado, exemplos e leitura de arquivos).

## Licença

O código do MTT in Motion está sob a licença MIT (veja [LICENSE](LICENSE)).

Os enunciados das provas do ITA em `src/modules/lesson/provas/` e `src/modules/lesson/militares.ts` pertencem às instituições que aplicaram as provas e são reproduzidos com a fonte citada, para fins educacionais; a licença MIT não se aplica a eles. As figuras, dicas e resoluções foram feitas para o app.
