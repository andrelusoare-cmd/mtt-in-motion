import { Box, Cone, Mountain, RefreshCw, type LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import { ConicsLab } from "./ConicsLab";
import { RevolutionLab } from "./RevolutionLab";
import { SurfaceLab } from "./SurfaceLab";
import "./labs.css";

export type LabId = "solidos" | "revolucao" | "superficies" | "conicas";

export const LABS: { id: LabId; label: string; tip: string; icon: LucideIcon; Component: ComponentType }[] = [
  { id: "solidos", label: "Sólidos", tip: "Construir sólidos, cortes e planificações", icon: Box, Component: () => null },
  { id: "revolucao", label: "Revolução", tip: "Girar uma curva do plano e gerar um sólido", icon: RefreshCw, Component: RevolutionLab },
  { id: "superficies", label: "Superfícies", tip: "Gráficos de z = f(x, y) e curvas de nível", icon: Mountain, Component: SurfaceLab },
  { id: "conicas", label: "Cônicas", tip: "Cortar o cone com um plano", icon: Cone, Component: ConicsLab },
];

export function LabSwitcher({ value, onChange }: { value: LabId; onChange: (v: LabId) => void }) {
  return (
    <div className="l-switch" role="tablist">
      {LABS.map(({ id, label, tip, icon: Icon }) => (
        <button key={id} role="tab" aria-selected={value === id} title={tip} className={value === id ? "on" : ""} onClick={() => onChange(id)}>
          <Icon size={14} /> {label}
        </button>
      ))}
    </div>
  );
}
