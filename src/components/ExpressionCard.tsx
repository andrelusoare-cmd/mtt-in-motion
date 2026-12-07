import { Copy, Eye, EyeOff, MoreVertical, Trash2 } from "lucide-react";
import { forwardRef, useState } from "react";
import type { NotablePoint } from "../plot/analysis";
import { PALETTE, type CompiledExpression, type Expression } from "../plot/expressions";
import { formatNumber, formatPoint } from "../plot/renderer";
import { MathTex } from "./MathTex";
import { Popover } from "./Popover";

interface Props {
  index: number;
  expr: Expression;
  compiled?: CompiledExpression;
  selected: boolean;
  notable: NotablePoint[];
  onChange: (patch: Partial<Expression>) => void;
  onFocus: () => void;
  onEnter: () => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onBackspaceEmpty: () => void;
}

export const ExpressionCard = forwardRef<HTMLInputElement, Props>(function ExpressionCard(
  { index, expr, compiled, selected, notable, onChange, onFocus, onEnter, onRemove, onDuplicate, onBackspaceEmpty },
  inputRef,
) {
  const [editing, setEditing] = useState(expr.text === "");
  const [menu, setMenu] = useState(false);
  const isError = compiled?.kind === "error";
  const showTex = !editing && !isError && compiled?.kind === "function" && compiled.tex;

  const roots = notable.filter((p) => p.kind === "raiz");
  const extremes = notable.filter((p) => p.kind === "máximo" || p.kind === "mínimo");
  const intercept = notable.find((p) => p.kind === "intercepto");
  const crossings = notable.filter((p) => p.kind === "interseção");

  return (
    <li
      className={`card ${selected ? "selected" : ""} ${isError ? "error" : ""} ${expr.visible ? "" : "hidden-curve"}`}
      style={{ ["--c" as string]: expr.color }}
      onMouseDown={onFocus}
    >
      <div className="card-index">{index + 1}</div>
      <button
        className="vis"
        title={expr.visible ? "Ocultar gráfico" : "Mostrar gráfico"}
        onClick={() => onChange({ visible: !expr.visible })}
      >
        {expr.visible ? <span className="dot" /> : <EyeOff size={14} />}
      </button>
      <div className="card-main">
        {showTex ? (
          <button
            className="tex-view"
            onClick={() => {
              setEditing(true);
              setTimeout(() => (inputRef as React.RefObject<HTMLInputElement>)?.current?.focus());
            }}
            title="Clique para editar"
          >
            <MathTex tex={compiled!.tex!} />
          </button>
        ) : null}
        <input
          ref={inputRef}
          className={showTex ? "sr-input" : "expr-input"}
          value={expr.text}
          placeholder="Digite uma função, ex.: y = x² − 4"
          spellCheck={false}
          onFocus={() => { setEditing(true); onFocus(); }}
          onBlur={() => setEditing(false)}
          onChange={(e) => onChange({ text: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); onEnter(); }
            if (e.key === "Backspace" && expr.text === "") { e.preventDefault(); onBackspaceEmpty(); }
          }}
        />
        {isError && <div className="card-error">{compiled!.error}</div>}
        {selected && compiled?.kind === "function" && (roots.length > 0 || extremes.length > 0 || intercept || crossings.length > 0) && (
          <div className="facts">
            {roots.length > 0 && (
              <span className="fact">
                <b>{roots.length === 1 ? "Raiz" : "Raízes"}</b>{" "}
                {roots.slice(0, 4).map((r) => `x = ${formatNumber(r.x)}`).join(";  ")}
                {roots.length > 4 ? " …" : ""}
              </span>
            )}
            {extremes.slice(0, 2).map((p, i) => (
              <span key={i} className="fact">
                <b>{extremes.length === 1 && /(²|\^\s*2)/.test(expr.text) ? "Vértice" : p.kind === "máximo" ? "Máximo" : "Mínimo"}</b>{" "}
                {formatPoint(p.x, p.y)}
              </span>
            ))}
            {crossings.length > 0 && (
              <span className="fact">
                <b>{crossings.length === 1 ? "Encontro com outra curva" : "Encontros com outras curvas"}</b>{" "}
                {crossings.slice(0, 3).map((p) => formatPoint(p.x, p.y)).join(";  ")}
              </span>
            )}
            {intercept && (
              <span className="fact">
                <b>Corta o eixo y em</b> {formatPoint(intercept.x, intercept.y)}
              </span>
            )}
          </div>
        )}
      </div>
      <div className="card-actions">
        <button className="icon-btn" title="Opções" onClick={() => setMenu((m) => !m)}>
          <MoreVertical size={16} />
        </button>
        <Popover open={menu} onClose={() => setMenu(false)} className="card-menu">
          <div className="menu-label">Cor</div>
          <div className="swatches">
            {PALETTE.map((c) => (
              <button
                key={c}
                className={`swatch ${c === expr.color ? "on" : ""}`}
                style={{ background: c }}
                onClick={() => onChange({ color: c })}
                aria-label={`Cor ${c}`}
              />
            ))}
          </div>
          <div className="menu-label">Traço</div>
          <div className="seg">
            <button className={expr.lineStyle === "solid" ? "on" : ""} onClick={() => onChange({ lineStyle: "solid" })}>
              <svg width="34" height="10"><line x1="2" y1="5" x2="32" y2="5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
            </button>
            <button className={expr.lineStyle === "dashed" ? "on" : ""} onClick={() => onChange({ lineStyle: "dashed" })}>
              <svg width="34" height="10"><line x1="2" y1="5" x2="32" y2="5" stroke="currentColor" strokeWidth="2.5" strokeDasharray="6 5" /></svg>
            </button>
          </div>
          <div className="menu-sep" />
          <button className="menu-item" onClick={() => { onChange({ visible: !expr.visible }); setMenu(false); }}>
            {expr.visible ? <EyeOff size={15} /> : <Eye size={15} />} {expr.visible ? "Ocultar" : "Mostrar"}
          </button>
          <button className="menu-item" onClick={() => { onDuplicate(); setMenu(false); }}>
            <Copy size={15} /> Duplicar
          </button>
          <button className="menu-item danger" onClick={() => { onRemove(); setMenu(false); }}>
            <Trash2 size={15} /> Remover
          </button>
        </Popover>
      </div>
    </li>
  );
});
