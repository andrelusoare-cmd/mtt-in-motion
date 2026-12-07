import type { CompiledExpression, Expression } from "../plot/expressions";

interface Props {
  expressions: Expression[];
  compiled: Map<string, CompiledExpression>;
  onChange: (id: string, patch: Partial<Expression>) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
}

export function ExpressionPanel({ expressions, compiled, onChange, onAdd, onRemove }: Props) {
  return (
    <aside className="panel">
      <header className="panel-header">
        <h1>MTT in Motion</h1>
        <p>Digite funções como <code>y = x² - 4</code>, <code>sen(x)</code> ou <code>1/x</code></p>
      </header>
      <ol className="expr-list">
        {expressions.map((e, i) => {
          const c = compiled.get(e.id);
          return (
            <li key={e.id} className={c?.kind === "error" ? "expr has-error" : "expr"}>
              <button
                className="swatch"
                style={{ background: e.visible ? e.color : "transparent", borderColor: e.color }}
                title={e.visible ? "Ocultar" : "Mostrar"}
                onClick={() => onChange(e.id, { visible: !e.visible })}
              />
              <div className="expr-body">
                <input
                  value={e.text}
                  placeholder="y = …"
                  autoFocus={i === expressions.length - 1 && e.text === ""}
                  spellCheck={false}
                  onChange={(ev) => onChange(e.id, { text: ev.target.value })}
                  onKeyDown={(ev) => { if (ev.key === "Enter") onAdd(); }}
                />
                {c?.kind === "error" && <span className="error">{c.error}</span>}
              </div>
              <button className="remove" title="Remover" onClick={() => onRemove(e.id)}>×</button>
            </li>
          );
        })}
      </ol>
      <button className="add" onClick={onAdd}>+ Nova expressão</button>
    </aside>
  );
}
