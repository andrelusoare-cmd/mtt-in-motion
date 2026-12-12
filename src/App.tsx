import "@fontsource-variable/inter";
import { Axis3d, Box, ChartColumn, Clapperboard, LineChart, Orbit, Shapes, Sigma, Wand2 } from "lucide-react";
import { useEffect, useRef, useState, type ComponentType, type RefObject } from "react";
import { BrandLogo } from "./brand/BrandMark";
import { FunctionsWorkspace } from "./modules/functions/FunctionsWorkspace";
import { GeometryWorkspace } from "./modules/geometry/GeometryWorkspace";
import { SolidsWorkspace } from "./modules/solids/SolidsWorkspace";
import { SolverWorkspace } from "./modules/solver/SolverWorkspace";
import { SpaceWorkspace } from "./modules/space/SpaceWorkspace";
import { StatsWorkspace } from "./modules/stats/StatsWorkspace";
import { CalcWorkspace } from "./modules/calc/CalcWorkspace";
import { ComplexWorkspace } from "./modules/complex/ComplexWorkspace";
import { AnimateWorkspace } from "./modules/animate/AnimateWorkspace";
import { InkBoard } from "./modules/lesson/board/InkBoard";
import { LessonLibrary } from "./modules/lesson/Library";
import { LessonLauncher, LessonPanel, LessonProvider, useLessonMode } from "./modules/lesson/LessonMode";
import { onScene, setSnapshotLoader } from "./modules/lesson/scene";
import { DocumentRegistry, type DocumentHandler, type ModuleId } from "./shell/documents";
import { FileMenu } from "./shell/FileMenu";
import { ModuleActive, TopbarSlot } from "./shell/TopbarActions";
import { useTopbarFit } from "./shell/useTopbarFit";
import "./styles.css";


const MODULES: { id: ModuleId; label: string; icon: ComponentType<{ size?: number }>; Component: ComponentType }[] = [
  { id: "functions", label: "Funções", icon: LineChart, Component: FunctionsWorkspace },
  { id: "geometry", label: "Geometria plana", icon: Shapes, Component: GeometryWorkspace },
  { id: "solids", label: "Sólidos 3D", icon: Box, Component: SolidsWorkspace },
  { id: "space", label: "Geometria espacial", icon: Axis3d, Component: SpaceWorkspace },
  { id: "stats", label: "Estatística", icon: ChartColumn, Component: StatsWorkspace },
  { id: "calc", label: "Álgebra e cálculo", icon: Sigma, Component: CalcWorkspace },
  { id: "complex", label: "Números complexos", icon: Orbit, Component: ComplexWorkspace },
  { id: "solver", label: "Resolver", icon: Wand2, Component: SolverWorkspace },
  { id: "animate", label: "Animações", icon: Clapperboard, Component: AnimateWorkspace },
];

export default function App() {
  return (
    <LessonProvider>
      <Shell />
    </LessonProvider>
  );
}

function Shell() {
  const [active, setActive] = useState<ModuleId>("functions");
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  // Cada módulo registra aqui como se salva, se abre e se exporta (menu Arquivo)
  const [documents] = useState(() => new Map<ModuleId, RefObject<DocumentHandler>>());
  const { presenting, showPanels, quiz } = useLessonMode();
  const topbar = useRef<HTMLElement>(null);
  useTopbarFit(topbar);
  const hidePanels = quiz || (presenting && !showPanels);

  // O modo aula troca de aba quando um passo mostra algo em outro módulo
  useEffect(() => onScene((s) => setActive(s.module)), []);
  // Cenas capturadas pelo editor de roteiros: o estado da aba, igual ao de um arquivo .mtt
  useEffect(() => {
    setSnapshotLoader((m, data) => documents.get(m)?.current?.load(data));
    return () => setSnapshotLoader(null);
  }, [documents]);

  return (
    <DocumentRegistry.Provider value={documents}>
    <div className={`app ${presenting ? "presenting" : ""} ${hidePanels ? "no-panels" : ""}`}>
      <header className="topbar" ref={topbar}>
        <BrandLogo />
        <nav className="tabs">
          {MODULES.map(({ id, label, icon: Icon }) => (
            <button key={id} title={label} className={`tab ${active === id ? "on" : ""}`} onClick={() => setActive(id)}>
              <Icon size={15} /> <span className="tab-label">{label}</span>
            </button>
          ))}
        </nav>
        <FileMenu active={active} onActivate={setActive} />
        <div className="top-actions" ref={setSlot} />
        <LessonLauncher />
      </header>
      <div className="app-body">
        <TopbarSlot.Provider value={slot}>
          <div className="ws-stage">
            {/* Os módulos ficam montados para não perder o trabalho ao trocar de aba */}
            {MODULES.map(({ id, Component }) => (
              <div key={id} className="module" hidden={active !== id}>
                <ModuleActive.Provider value={active === id}>
                  <Component />
                </ModuleActive.Provider>
              </div>
            ))}
            {/* Lousa: escreve por cima de qualquer aba */}
            <InkBoard />
          </div>
        </TopbarSlot.Provider>
        <LessonPanel active={active} />
      </div>
      <LessonLibrary />
    </div>
    </DocumentRegistry.Provider>
  );
}
