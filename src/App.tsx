import "@fontsource-variable/inter";
import { Axis3d, Box, LineChart, Shapes } from "lucide-react";
import { useState, type ComponentType } from "react";
import { FunctionsWorkspace } from "./modules/functions/FunctionsWorkspace";
import { GeometryWorkspace } from "./modules/geometry/GeometryWorkspace";
import { SolidsWorkspace } from "./modules/solids/SolidsWorkspace";
import { SpaceWorkspace } from "./modules/space/SpaceWorkspace";
import { ModuleActive, TopbarSlot } from "./shell/TopbarActions";
import "./styles.css";

type ModuleId = "functions" | "geometry" | "solids" | "space";

const MODULES: { id: ModuleId; label: string; icon: ComponentType<{ size?: number }>; Component: ComponentType }[] = [
  { id: "functions", label: "Funções", icon: LineChart, Component: FunctionsWorkspace },
  { id: "geometry", label: "Geometria plana", icon: Shapes, Component: GeometryWorkspace },
  { id: "solids", label: "Sólidos 3D", icon: Box, Component: SolidsWorkspace },
  { id: "space", label: "Geometria espacial", icon: Axis3d, Component: SpaceWorkspace },
];

export default function App() {
  const [active, setActive] = useState<ModuleId>("functions");
  const [slot, setSlot] = useState<HTMLElement | null>(null);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="logo"><LineChart size={18} strokeWidth={2.4} /></div>
          <span>MTT <em>in Motion</em></span>
        </div>
        <nav className="tabs">
          {MODULES.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`tab ${active === id ? "on" : ""}`} onClick={() => setActive(id)}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </nav>
        <div className="top-actions" ref={setSlot} />
      </header>
      <TopbarSlot.Provider value={slot}>
        {/* Os módulos ficam montados para não perder o trabalho ao trocar de aba */}
        {MODULES.map(({ id, Component }) => (
          <div key={id} className="module" hidden={active !== id}>
            <ModuleActive.Provider value={active === id}>
              <Component />
            </ModuleActive.Provider>
          </div>
        ))}
      </TopbarSlot.Provider>
    </div>
  );
}
