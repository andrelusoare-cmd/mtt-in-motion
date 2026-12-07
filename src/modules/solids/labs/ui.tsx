import { Grid3x3, Rotate3d, RotateCcw } from "lucide-react";
import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { MathTex } from "../../../components/MathTex";
import { ModuleActive } from "../../../shell/TopbarActions";
import { LabScene } from "./LabScene";

/** Cria a cena do laboratório e a pausa quando a aba não está visível. */
export function useLabScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<LabScene | null>(null);
  const active = useContext(ModuleActive);
  useEffect(() => {
    const s = new LabScene(hostRef.current!);
    setScene(s);
    return () => s.dispose();
  }, []);
  useEffect(() => { scene?.setActive(active); }, [scene, active]);
  return { hostRef, scene };
}

export function Slider({ label, value, min, max, step, format, onChange }: {
  label: ReactNode; value: number; min: number; max: number; step: number;
  format: (v: number) => string; onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="s-slider">
      <div className="s-slider-top">
        <span className="s-slider-label">{label}</span>
        <span className="s-slider-value">{format(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} style={{ ["--pct" as string]: `${pct}%` }} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

/** Campo de fórmula com prévia formatada e mensagem de erro. */
export function ExprField({ value, onChange, tex, error, placeholder }: {
  value: string; onChange: (v: string) => void; tex?: string; error?: string; placeholder?: string;
}) {
  return (
    <div className={`l-expr ${error ? "error" : ""}`}>
      <input value={value} spellCheck={false} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      <div className="l-expr-preview">
        {error ? <span className="l-expr-error">{error}</span> : tex ? <MathTex tex={tex} /> : null}
      </div>
    </div>
  );
}

export function Chips<T extends string | number>({ items, value, onPick }: {
  items: { label: string; value: T }[]; value?: T; onPick: (v: T) => void;
}) {
  return (
    <div className="l-chips">
      {items.map((it) => (
        <button key={it.label} className={`s-chip ${value === it.value ? "on" : ""}`} onClick={() => onPick(it.value)}>{it.label}</button>
      ))}
    </div>
  );
}

/** Barra de ferramentas lateral comum aos laboratórios. */
export function LabToolbar({ scene, onReset }: { scene: LabScene | null; onReset: () => void }) {
  const [rot, setRot] = useState(false);
  const [grid, setGrid] = useState(true);
  useEffect(() => { scene?.setAutoRotate(rot); }, [scene, rot]);
  useEffect(() => { scene?.setGridVisible(grid); }, [scene, grid]);
  return (
    <div className="toolbar-v">
      <button title="Girar sozinho" className={rot ? "on" : ""} onClick={() => setRot((r) => !r)}><Rotate3d size={18} /></button>
      <button title="Mostrar/ocultar o chão quadriculado" className={grid ? "on" : ""} onClick={() => setGrid((g) => !g)}><Grid3x3 size={17} /></button>
      <div className="tb-sep" />
      <button title="Enquadrar" onClick={onReset}><RotateCcw size={16} /></button>
    </div>
  );
}

export const fmt = (n: number, d = 2) => {
  if (!Number.isFinite(n)) return "—";
  if (Math.abs(n) < 1e-9) return "0";
  return String(Number(n.toFixed(d))).replace(".", ",");
};

/** Número para LaTeX, com vírgula decimal sem espaço extra. */
export const tnum = (n: number, d = 2) => fmt(n, d).replace(",", "{,}");
