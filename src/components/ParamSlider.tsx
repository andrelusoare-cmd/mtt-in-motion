import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { formatNumber } from "../plot/renderer";

export interface Param {
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  playing: boolean;
  /** Direção da animação: 1 sobe, -1 desce. */
  dir: 1 | -1;
}

interface Props {
  param: Param;
  onChange: (patch: Partial<Param>) => void;
}

const parseNum = (s: string) => Number(s.replace(",", ".").replace("−", "-"));

/** Campo numérico que só confirma o valor ao sair do campo ou apertar Enter. */
function NumberField({ value, onCommit, className, title }: { value: number; onCommit: (v: number) => void; className: string; title?: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  useEffect(() => setDraft(null), [value]);
  const commit = () => {
    if (draft === null) return;
    const v = parseNum(draft);
    if (draft.trim() !== "" && Number.isFinite(v)) onCommit(v);
    setDraft(null);
  };
  return (
    <input
      className={className}
      title={title}
      value={draft ?? formatNumber(value, 2)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
    />
  );
}

export function ParamSlider({ param: p, onChange }: Props) {
  const pct = ((p.value - p.min) / (p.max - p.min)) * 100;
  return (
    <div className="param">
      <div className="param-top">
        <button
          className={`play ${p.playing ? "on" : ""}`}
          title={p.playing ? "Pausar animação" : "Animar"}
          onClick={() => onChange({ playing: !p.playing })}
        >
          {p.playing ? <Pause size={13} /> : <Play size={13} />}
        </button>
        <span className="param-name">{p.name}</span>
        <span className="param-eq">=</span>
        <NumberField
          className="param-value"
          value={p.value}
          onCommit={(v) => onChange({ value: v, min: Math.min(p.min, v), max: Math.max(p.max, v) })}
        />
      </div>
      <div className="param-bottom">
        <NumberField className="bound" title="Mínimo" value={p.min} onCommit={(v) => v < p.max && onChange({ min: v, value: Math.max(v, p.value) })} />
        <input
          type="range"
          min={p.min}
          max={p.max}
          step={p.step}
          value={p.value}
          style={{ ["--pct" as string]: `${pct}%` }}
          onChange={(e) => onChange({ value: Number(e.target.value), playing: false })}
        />
        <NumberField className="bound" title="Máximo" value={p.max} onCommit={(v) => v > p.min && onChange({ max: v, value: Math.min(v, p.value) })} />
      </div>
    </div>
  );
}
