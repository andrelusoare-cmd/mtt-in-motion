import type { ToolId } from "./tools";

const P = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r={2.3} fill="currentColor" stroke="none" />;
/** Paralelogramo "deitado", como os livros desenham um plano. */
const Plane = ({ y = 0, op = 0.18 }: { y?: number; op?: number }) => (
  <path d={`M3 ${17 + y}l5-7h13l-5 7z`} fill="currentColor" fillOpacity={op} />
);

/** Ícones das ferramentas de geometria espacial. */
export function SpaceToolIcon({ id, size = 22 }: { id: ToolId; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (id) {
    case "move":
      return <svg {...common}><path d="M5 3.5l13 6.2-5.6 1.7-2.2 5.6z" fill="currentColor" fillOpacity={0.15} /></svg>;
    case "point":
      return <svg {...common}><circle cx="12" cy="9" r="3.4" fill="currentColor" stroke="none" /><path d="M12 12.4V20" strokeDasharray="1.6 1.8" strokeOpacity={0.7} /><path d="M8.5 20h7" strokeOpacity={0.5} /></svg>;
    case "segment":
      return <svg {...common}><path d="M5 18L19 6" /><P x={5} y={18} /><P x={19} y={6} /></svg>;
    case "line":
      return <svg {...common}><path d="M2 21L22 3" /><P x={8} y={15.6} /><P x={16} y={8.4} /></svg>;
    case "plane":
      return <svg {...common}><Plane /><P x={7} y={15} /><P x={17} y={15} /><P x={13} y={11.5} /></svg>;
    case "midpoint":
      return <svg {...common}><path d="M4 17L20 7" /><P x={4} y={17} /><P x={20} y={7} /><circle cx="12" cy="12" r="2.6" fill="none" strokeWidth={1.8} /></svg>;
    case "parallelLine":
      return <svg {...common}><path d="M3 15L15 3M9 21L21 9" /><P x={15} y={15} /></svg>;
    case "perpLine":
      return <svg {...common}><Plane y={2} /><path d="M12 15V2" /><path d="M12 15h3v-2.5" strokeWidth={1.2} /></svg>;
    case "parallelPlane":
      return <svg {...common}><Plane y={3} /><Plane y={-6} op={0.32} /></svg>;
    case "perpPlane":
      return <svg {...common}><Plane y={1} /><path d="M2 14H22" strokeWidth={1.4} strokeDasharray="0" /><path d="M12.5 3v18" /></svg>;
    case "foot":
      return <svg {...common}><Plane y={2} /><P x={12} y={4} /><path d="M12 6.5v8" strokeDasharray="1.6 1.8" /><circle cx="12" cy="15" r="2.2" fill="none" strokeWidth={1.8} /></svg>;
    case "intersection":
      return <svg {...common}><Plane y={1} /><path d="M9 3l6 18" /><circle cx="12" cy="13" r="2.4" fill="currentColor" stroke="none" /></svg>;
    case "distance":
      return <svg {...common}><path d="M4 8l16 8" strokeDasharray="2 2" /><path d="M4 5v6M20 13v6" /><P x={4} y={8} /><P x={20} y={16} /></svg>;
    case "angle":
      return <svg {...common}><path d="M20 19H4l12-12" /><path d="M10 19a6 6 0 0 0-1.8-4.3" /></svg>;
    case "delete":
      return <svg {...common}><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" /></svg>;
  }
}
