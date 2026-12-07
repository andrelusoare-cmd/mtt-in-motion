import type { ToolId } from "./tools";

const P = ({ x, y, hollow }: { x: number; y: number; hollow?: boolean }) => (
  <circle cx={x} cy={y} r={2.4} fill={hollow ? "none" : "currentColor"} stroke="currentColor" strokeWidth={hollow ? 1.4 : 0} />
);

/** Ícones desenhados para cada ferramenta de construção. */
export function ToolIcon({ id, size = 22 }: { id: ToolId; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (id) {
    case "move":
      return <svg {...common}><path d="M5 3.5l13 6.2-5.6 1.7-2.2 5.6z" fill="currentColor" fillOpacity={0.15} /></svg>;
    case "point":
      return <svg {...common}><circle cx="12" cy="12" r="3.6" fill="currentColor" /><path d="M12 4v2.5M12 17.5V20M4 12h2.5M17.5 12H20" strokeOpacity={0.5} /></svg>;
    case "segment":
      return <svg {...common}><path d="M5 18L19 6" /><P x={5} y={18} /><P x={19} y={6} /></svg>;
    case "line":
      return <svg {...common}><path d="M2 21L22 3" /><P x={8} y={15.6} /><P x={16} y={8.4} /></svg>;
    case "ray":
      return <svg {...common}><path d="M5 18L22 3" /><P x={5} y={18} /><P x={13} y={11} hollow /></svg>;
    case "polygon":
      return <svg {...common}><path d="M5 17l3-11 10 2 1 8z" fill="currentColor" fillOpacity={0.15} /><P x={5} y={17} /><P x={8} y={6} /><P x={18} y={8} /><P x={19} y={16} /></svg>;
    case "regular":
      return <svg {...common}><path d="M12 3.5l7.4 4.25v8.5L12 20.5l-7.4-4.25v-8.5z" fill="currentColor" fillOpacity={0.15} /></svg>;
    case "circle":
      return <svg {...common}><circle cx="12" cy="12" r="8" /><P x={12} y={12} /><path d="M12 12l5.6-5.6" strokeOpacity={0.6} /></svg>;
    case "midpoint":
      return <svg {...common}><path d="M4 17L20 7" /><P x={4} y={17} hollow /><P x={20} y={7} hollow /><circle cx="12" cy="12" r="2.8" fill="currentColor" stroke="none" /></svg>;
    case "perpendicular":
      return <svg {...common}><path d="M3 18h18M12 18V3" /><path d="M12 14h4v4" strokeOpacity={0.7} /></svg>;
    case "parallel":
      return <svg {...common}><path d="M3 15L15 3M9 21L21 9" /></svg>;
    case "bisector":
      return <svg {...common}><path d="M4 16h16" /><path d="M12 3v18" strokeDasharray="2.5 2.5" /><P x={4} y={16} /><P x={20} y={16} /></svg>;
    case "intersection":
      return <svg {...common}><path d="M3 19L21 5" /><circle cx="13" cy="12" r="6.5" strokeOpacity={0.85} /><circle cx="7.6" cy="14.9" r="2.6" fill="currentColor" stroke="none" /></svg>;
    case "angle":
      return <svg {...common}><path d="M20 19H4L16 5" /><path d="M10 19a6 6 0 0 0-1.6-4.2" /></svg>;
    case "delete":
      return <svg {...common}><path d="M8 20h11M4.5 15.5l9-9 5 5-6.5 6.5H8z" /><path d="M9 11l5 5" strokeOpacity={0.6} /></svg>;
  }
}
