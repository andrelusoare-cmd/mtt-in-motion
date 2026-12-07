import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Elemento da barra superior onde o módulo ativo coloca seus botões. */
export const TopbarSlot = createContext<HTMLElement | null>(null);
/** Se o módulo que está renderizando é o da aba ativa. */
export const ModuleActive = createContext(true);

export function TopbarActions({ children }: { children: ReactNode }) {
  const el = useContext(TopbarSlot);
  const active = useContext(ModuleActive);
  return el && active ? createPortal(children, el) : null;
}
