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

## Roteiro do MVP 2D

- [x] 1. Plano cartesiano com zoom, arraste e grade adaptativa
- [x] 2. Várias funções com cores e visibilidade (notação brasileira: `sen`, `tg`, `x²`, vírgula decimal)
- [x] 3. Parâmetros com sliders animáveis
- [x] Interface nova: fórmulas formatadas, teclado matemático, exemplos prontos, raízes/vértice/interseções marcados no gráfico
- [ ] 4. Geometria analítica: pontos, retas, circunferências, cônicas, interseções
- [ ] 5. Geometria plana: polígonos arrastáveis com medidas
- [ ] 6. Salvar e abrir construções
