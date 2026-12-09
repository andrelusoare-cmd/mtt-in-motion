import { useLayoutEffect, type RefObject } from "react";

/**
 * Mantém a barra superior dentro da largura da janela.
 * Cada aba coloca botões diferentes na barra, então uma regra fixa por largura (media query)
 * não basta: medimos se sobra conteúdo e vamos compactando em níveis até caber.
 *   1: rótulo do Modo aula e botões secundários do módulo viram só ícone
 *   2: laboratórios inativos (aba Sólidos 3D) viram só ícone
 *   3: abas inativas viram só ícone (o nome fica na dica)
 *   4: todos os botões do módulo viram só ícone
 *   5: some o nome "MTT in Motion", os rótulos das abas e o de Arquivo
 */
const MAX_LEVEL = 5;
const OPTS: MutationObserverInit = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "hidden", "disabled"] };

export function useTopbarFit(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    let frame = 0;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        mo.disconnect();
        let level = 0;
        bar.dataset.fit = "0";
        while (level < MAX_LEVEL && bar.scrollWidth > bar.clientWidth + 1) {
          level++;
          bar.dataset.fit = String(level);
        }
        mo.observe(bar, OPTS);
      });
    };
    const ro = new ResizeObserver(fit);
    const mo = new MutationObserver(fit);
    ro.observe(bar);
    mo.observe(bar, OPTS);
    fit();
    return () => { cancelAnimationFrame(frame); ro.disconnect(); mo.disconnect(); };
  }, [ref]);
}
