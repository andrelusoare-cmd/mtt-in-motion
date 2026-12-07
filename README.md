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
- [ ] 6. Salvar e abrir construções
- [x] Modo aula: roteiros passo a passo, apresentação em tela cheia e exercícios com resposta verificada

## Modo aula

Botão **Modo aula** na barra superior. Abre uma biblioteca com:

- **Roteiros de aula** (10): funções afim, quadrática, exponencial/logaritmo e trigonometria; distância e ponto médio, ângulos dos polígonos e circunferência; prismas e Euler, volumes de corpos redondos e seções planas. Cada passo mostra uma cena pronta no módulo certo (expressões com sliders animando, construções de geometria, sólidos com planificação ou corte) e intercala exercícios.
- **Listas de exercícios** (funções, geometria, sólidos e revisão geral): 8 exercícios sorteados com números novos a cada vez.

Exercícios: 26 tipos com números sorteados (`src/modules/lesson/exercises.ts`). A conferência aceita vírgula decimal, frações, `√`, `π`, listas (`-1; 3`) e pares (`(2; -1)`), e dá retorno específico (sinal trocado, ordem do par, raízes faltando). Há dica, resolução passo a passo e "Outro parecido". Enquanto o exercício não é respondido, os painéis laterais dos módulos ficam ocultos para não entregar a resposta.

Apresentação: tela cheia (janela do Tauri ou Fullscreen API), painéis laterais ocultos e textos maiores. Setas, espaço e PageUp/PageDown (passador de slides) navegam; Esc sai.

Para criar um roteiro novo, acrescente um `Lesson` em `src/modules/lesson/lessons.ts`. Cada passo pode ter `scene` (o que mostrar), `text` (parágrafos com `$LaTeX$` e `**negrito**`) e `exercise` (id de um gerador).

## Estrutura

- `src/App.tsx`: casca do app (barra superior e abas)
- `src/theme/tokens.ts`: cores do tema escuro, usadas pelo CSS, pelo Canvas 2D e pela cena 3D
- `src/modules/functions/`: plotador de funções
- `src/modules/geometry/`: geometria plana
- `src/modules/solids/`: sólidos 3D
- `src/modules/lesson/`: modo aula (roteiros, exercícios, conferência de respostas, apresentação)
- `src/modules/space/`: geometria espacial (pontos, retas e planos no espaço)
- `src/plot/`: utilitários 2D compartilhados (viewport, grade, eixos)
