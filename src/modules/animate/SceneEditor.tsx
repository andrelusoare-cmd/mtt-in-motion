/**
 * Editor de cenas da aba Animações: a pessoa monta os objetos (eixos, gráficos, fórmulas...)
 * e o roteiro (passos com efeitos e legenda) sem escrever código.
 */
import {
  ChartArea, ChartColumn, ChevronDown, ChevronUp, Circle, Copy, Dot, Grid2x2, Minus, MoveRight, Plus, Sigma, Spline,
  Trash2, Triangle, Type, type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { MathTex } from "../../components/MathTex";
import { texToText } from "../../shell/video/richText";
import { animDur, axesToUnits, timeline, type Anim, type AnimKind, type Beat, type Num, type Obj, type ObjKind, type Pt, type Scene } from "./engine";
import { NAMED_COLORS } from "./tex";

export type EditorTab = "objetos" | "roteiro" | "cena";
type SetScene = (fn: (s: Scene) => Scene) => void;

/* ------------------------------------------------------------------ */
/* Catálogo                                                            */
/* ------------------------------------------------------------------ */

interface KindInfo { kind: ObjKind; label: string; icon: LucideIcon; variant?: "text" | "arrow" }

export const ADDABLE: KindInfo[] = [
  { kind: "axes", label: "Eixos", icon: Grid2x2 },
  { kind: "graph", label: "Gráfico", icon: Spline },
  { kind: "tex", label: "Fórmula", icon: Sigma },
  { kind: "tex", label: "Texto", icon: Type, variant: "text" },
  { kind: "dot", label: "Ponto", icon: Dot },
  { kind: "line", label: "Segmento", icon: Minus },
  { kind: "line", label: "Seta", icon: MoveRight, variant: "arrow" },
  { kind: "circle", label: "Círculo", icon: Circle },
  { kind: "polygon", label: "Polígono", icon: Triangle },
  { kind: "area", label: "Área", icon: ChartArea },
  { kind: "riemann", label: "Retângulos", icon: ChartColumn },
];

const KIND_NAME: Record<ObjKind, string> = {
  axes: "Eixos", graph: "Gráfico", tex: "Fórmula", dot: "Ponto", line: "Segmento", circle: "Círculo",
  polygon: "Polígono", area: "Área", riemann: "Retângulos",
};

export const objLabel = (o: Obj) =>
  o.kind === "tex" && o.text ? "Texto" : o.kind === "line" && o.arrow ? "Seta" : KIND_NAME[o.kind];

const COLORS = ["branco", "azul", "amarelo", "verde", "vermelho", "laranja", "roxo", "rosa", "turquesa", "cinza"];

export const EFFECTS: { id: AnimKind; label: string; hint: string }[] = [
  { id: "write", label: "Escrever", hint: "Os símbolos vão sendo escritos" },
  { id: "create", label: "Desenhar", hint: "O traço vai nascendo" },
  { id: "fadeIn", label: "Aparecer", hint: "Surge aos poucos" },
  { id: "fadeOut", label: "Sumir", hint: "Desaparece aos poucos" },
  { id: "transform", label: "Transformar", hint: "Uma fórmula vira outra" },
  { id: "move", label: "Mover", hint: "Desliza até outro lugar" },
  { id: "indicate", label: "Destacar", hint: "Pulsa em amarelo" },
  { id: "color", label: "Colorir", hint: "Muda de cor" },
  { id: "param", label: "Variar parâmetro", hint: "Anima um valor (a, t, n...)" },
];

/** Um efeito simples que faz o objeto aparecer. */
export const showEffect = (o: Obj): AnimKind => (o.kind === "tex" ? "write" : "create");

function nextId(scene: Scene, kind: ObjKind): string {
  const base = kind === "tex" ? "f" : kind[0];
  for (let i = 1; ; i++) {
    const id = `${base}${i}`;
    if (!scene.objects.some((o) => o.id === id)) return id;
  }
}

/** Objeto novo, com valores que já ficam bonitos na tela. */
export function newObject(scene: Scene, info: KindInfo): Obj[] {
  const id = nextId(scene, info.kind);
  const axes = scene.objects.find((o) => o.kind === "axes");
  const extra: Obj[] = [];
  let axId = axes?.id;
  if (!axId && (info.kind === "graph" || info.kind === "area" || info.kind === "riemann")) {
    axId = nextId(scene, "axes");
    extra.push({ id: axId, kind: "axes", x: [-5, 5, 1], y: [-3, 3, 1], center: [0, 0], size: [10, 6] });
  }
  const graph = scene.objects.find((o) => o.kind === "graph");
  const expr = graph?.kind === "graph" ? graph.expr : "x^2/2";
  const o: Obj = (() => {
    switch (info.kind) {
      case "axes": return { id, kind: "axes", x: [-5, 5, 1], y: [-3, 3, 1], center: [0, 0], size: [10, 6] } as Obj;
      case "graph": return { id, kind: "graph", on: axId, expr: graph ? "x" : "x^2/2", color: "azul" } as Obj;
      case "tex": return info.variant === "text"
        ? { id, kind: "tex", text: true, tex: "Escreva aqui", at: [0, 3], size: 0.5 } as Obj
        : { id, kind: "tex", tex: "f(x) = x^2", at: [0, 2.6], size: 0.7 } as Obj;
      case "dot": return { id, kind: "dot", at: [0, 0], color: "amarelo" } as Obj;
      case "line": return { id, kind: "line", from: [-2, 0], to: [2, 1], arrow: info.variant === "arrow", color: info.variant === "arrow" ? "amarelo" : "branco" } as Obj;
      case "circle": return { id, kind: "circle", center: [0, 0], r: 1.5, color: "azul" } as Obj;
      case "polygon": return { id, kind: "polygon", points: [[-2, -1], [2, -1], [0, 2]], color: "verde", fill: 0.3 } as Obj;
      case "area": return { id, kind: "area", on: axId, expr, from: 0, to: 2, color: "azul", fill: 0.45 } as Obj;
      case "riemann": return { id, kind: "riemann", on: axId, expr, from: 0, to: 2, n: 6, color: "azul", color2: "verde" } as Obj;
    }
  })();
  return [...extra, o];
}

/* ------------------------------------------------------------------ */
/* Campos                                                              */
/* ------------------------------------------------------------------ */

const showNum = (v: Num | undefined) => (v === undefined ? "" : typeof v === "number" ? String(Number(v.toFixed(4))).replace(".", ",") : v);

/** Número ("2,5") ou expressão com parâmetros ("a^2"). */
export function parseNum(s: string): Num | undefined {
  const t = s.trim();
  if (!t) return undefined;
  if (/^-?\d+([.,]\d+)?$/.test(t)) return Number(t.replace(",", "."));
  return t;
}

function Field({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`an-field ${wide ? "wide" : ""}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

/** Campo de número que aceita expressão; mantém o texto enquanto a pessoa digita. */
function NumInput({ value, onChange, numberOnly, placeholder }: { value: Num | undefined; onChange: (v: Num | undefined) => void; numberOnly?: boolean; placeholder?: string }) {
  const [text, setText] = useState(showNum(value));
  useEffect(() => {
    if (parseNum(text) !== value) setText(showNum(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const bad = text.trim() !== "" && numberOnly && typeof parseNum(text) !== "number";
  return (
    <input className={`an-input ${bad ? "bad" : ""}`} value={text} placeholder={placeholder} spellCheck={false}
      onChange={(e) => {
        setText(e.target.value);
        const v = parseNum(e.target.value);
        if (numberOnly && v !== undefined && typeof v !== "number") return;
        onChange(v);
      }} />
  );
}

function PtInput({ value, onChange }: { value: Pt; onChange: (p: Pt) => void }) {
  return (
    <div className="an-pair">
      <NumInput value={value[0]} onChange={(v) => onChange([v ?? 0, value[1]])} />
      <NumInput value={value[1]} onChange={(v) => onChange([value[0], v ?? 0])} />
    </div>
  );
}

function NumPair({ value, onChange }: { value: [number, number]; onChange: (p: [number, number]) => void }) {
  return (
    <div className="an-pair">
      <NumInput numberOnly value={value[0]} onChange={(v) => typeof v === "number" && onChange([v, value[1]])} />
      <NumInput numberOnly value={value[1]} onChange={(v) => typeof v === "number" && onChange([value[0], v])} />
    </div>
  );
}

function Range3({ value, onChange }: { value: [number, number, number]; onChange: (r: [number, number, number]) => void }) {
  const set = (i: number, v: Num | undefined) => {
    if (typeof v !== "number") return;
    const r = [...value] as [number, number, number];
    r[i] = v;
    onChange(r);
  };
  return (
    <div className="an-triple">
      <NumInput numberOnly value={value[0]} onChange={(v) => set(0, v)} placeholder="mín" />
      <NumInput numberOnly value={value[1]} onChange={(v) => set(1, v)} placeholder="máx" />
      <NumInput numberOnly value={value[2]} onChange={(v) => set(2, v)} placeholder="passo" />
    </div>
  );
}

function ColorPick({ value, onChange }: { value: string | undefined; onChange: (c: string) => void }) {
  return (
    <div className="an-colors">
      {COLORS.map((c) => (
        <button key={c} title={c} className={`an-swatch ${(value ?? "branco") === c ? "on" : ""}`}
          style={{ background: NAMED_COLORS[c] }} onClick={(e) => { e.preventDefault(); onChange(c); }} />
      ))}
    </div>
  );
}

function TexInput({ value, onChange, text }: { value: string; onChange: (v: string) => void; text?: boolean }) {
  return (
    <div className="an-tex">
      <input className="an-input" value={value} spellCheck={false} onChange={(e) => onChange(e.target.value)} />
      {!text && value.trim() && <div className="an-tex-prev"><MathTex tex={value.replace(/\{\{([^}|]+)(\|\d+)?\}\}/g, "$1")} /></div>}
    </div>
  );
}

function Select<T extends string>({ value, options, onChange }: { value: T | undefined; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <select className="an-input" value={value ?? ""} onChange={(e) => onChange(e.target.value as T)}>
      {value === undefined && <option value="">—</option>}
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

/* ------------------------------------------------------------------ */
/* Painel de objetos                                                   */
/* ------------------------------------------------------------------ */

export function ObjectsPanel({ scene, setScene, selected, setSelected, autoBeat, setAutoBeat }: {
  scene: Scene; setScene: SetScene; selected: string | null; setSelected: (id: string | null) => void;
  autoBeat: boolean; setAutoBeat: (v: boolean) => void;
}) {
  const add = (info: KindInfo) => {
    setScene((s) => {
      const objs = newObject(s, info);
      const beats = autoBeat
        ? [...s.beats, { play: objs.map((o) => ({ do: showEffect(o), target: o.id })) }]
        : s.beats;
      setSelected(objs[objs.length - 1].id);
      return { ...s, objects: [...s.objects, ...objs], beats };
    });
  };
  const patch = (id: string, p: Partial<Obj>) =>
    setScene((s) => ({ ...s, objects: s.objects.map((o) => (o.id === id ? ({ ...o, ...p } as Obj) : o)) }));
  const remove = (id: string) =>
    setScene((s) => {
      const gone = new Set([id]);
      const dead = s.objects.find((o) => o.id === id);
      const otherAxes = s.objects.find((o) => o.kind === "axes" && o.id !== id);
      let objects = s.objects.filter((o) => o.id !== id);
      if (dead?.kind === "axes") {
        objects = objects.flatMap((o): Obj[] => {
          if (o.on !== id) return [o];
          // Outros eixos ficam com o que era medido nestes; sem eixos, o que só existe neles sai junto
          if (otherAxes) return [{ ...o, on: otherAxes.id }];
          if (o.kind === "graph" || o.kind === "area" || o.kind === "riemann") { gone.add(o.id); return []; }
          return [toScreen(s, o)];
        });
      }
      const beats = s.beats.flatMap((b) => {
        if (!b.play?.length) return [b];
        const play = b.play.filter((a) => !gone.has(a.target ?? "") && !gone.has(a.into ?? ""));
        // Só some o passo que ficou vazio por causa da exclusão (e não tem legenda nem pausa)
        return play.length || b.caption !== undefined || b.wait ? [{ ...b, play }] : [];
      });
      return { ...s, objects, beats };
    });
  const moveObj = (id: string, d: -1 | 1) =>
    setScene((s) => {
      const i = s.objects.findIndex((o) => o.id === id), j = i + d;
      if (i < 0 || j < 0 || j >= s.objects.length) return s;
      const objects = [...s.objects];
      [objects[i], objects[j]] = [objects[j], objects[i]];
      return { ...s, objects };
    });
  const duplicate = (id: string) =>
    setScene((s) => {
      const o = s.objects.find((x) => x.id === id);
      if (!o) return s;
      const copy = { ...structuredClone(o), id: nextId(s, o.kind) } as Obj;
      if ("at" in copy && copy.at && typeof copy.at[1] === "number") copy.at = [copy.at[0], copy.at[1] - 0.8];
      const i = s.objects.indexOf(o);
      setSelected(copy.id);
      const beats = autoBeat ? [...s.beats, { play: [{ do: showEffect(copy), target: copy.id }] }] : s.beats;
      return { ...s, objects: [...s.objects.slice(0, i + 1), copy, ...s.objects.slice(i + 1)], beats };
    });

  return (
    <>
      <div className="an-add">
        {ADDABLE.map((info) => (
          <button key={info.label} className="an-add-btn" onClick={() => add(info)} title={`Adicionar ${info.label.toLowerCase()}`}>
            <info.icon size={17} /><span>{info.label}</span>
          </button>
        ))}
      </div>
      <label className="an-check">
        <input type="checkbox" checked={autoBeat} onChange={(e) => setAutoBeat(e.target.checked)} />
        Ao adicionar, criar um passo no roteiro que mostra o objeto
      </label>
      {!scene.objects.length && <p className="an-empty">Comece adicionando eixos, uma fórmula ou um texto. Depois arraste na prévia para posicionar.</p>}
      <div className="an-list">
        {scene.objects.map((o, i) => {
          const open = o.id === selected;
          return (
            <div key={o.id} className={`an-item ${open ? "open" : ""}`}>
              <div className="an-item-head" onClick={() => setSelected(open ? null : o.id)}>
                <i className="an-dot" style={{ background: NAMED_COLORS[o.color ?? (o.kind === "axes" ? "cinza" : "branco")] ?? o.color }} />
                <b>{objLabel(o)}</b>
                <span className="an-item-sub">{summary(o)}</span>
                <span className="an-item-tools" onClick={(e) => e.stopPropagation()}>
                  <button title="Subir (desenha antes)" disabled={i === 0} onClick={() => moveObj(o.id, -1)}><ChevronUp size={14} /></button>
                  <button title="Descer (desenha por cima)" disabled={i === scene.objects.length - 1} onClick={() => moveObj(o.id, 1)}><ChevronDown size={14} /></button>
                  <button title="Duplicar" onClick={() => duplicate(o.id)}><Copy size={13} /></button>
                  <button title="Apagar" onClick={() => remove(o.id)}><Trash2 size={13} /></button>
                </span>
              </div>
              {open && <ObjectForm scene={scene} o={o} patch={(p) => patch(o.id, p)} />}
            </div>
          );
        })}
      </div>
    </>
  );
}

function summary(o: Obj): string {
  switch (o.kind) {
    case "tex": return o.text ? o.tex : texToText(o.tex.replace(/\\(?:color|textcolor)\{[^}]*\}/g, ""));
    case "graph": case "area": case "riemann": return `y = ${o.expr}`;
    case "axes": return `x de ${o.x[0]} a ${o.x[1]}`;
    default: return "";
  }
}

function ObjectForm({ scene, o, patch }: { scene: Scene; o: Obj; patch: (p: Partial<Obj>) => void }) {
  const axesOpts = scene.objects.filter((x) => x.kind === "axes" && x.id !== o.id).map((x) => ({ value: x.id, label: `${objLabel(x)} (${x.id})` }));
  const onAxes = (
    <Field label="Medido nos eixos">
      <Select value={o.on ?? "__tela"} options={[{ value: "__tela", label: "Tela (sem eixos)" }, ...axesOpts]}
        onChange={(v) => patch({ on: v === "__tela" ? undefined : v })} />
    </Field>
  );
  const color = <Field label="Cor" wide><ColorPick value={o.color} onChange={(c) => patch({ color: c })} /></Field>;
  switch (o.kind) {
    case "axes":
      return (
        <div className="an-form">
          <Field label="x: mín, máx, passo" wide><Range3 value={o.x} onChange={(x) => patch({ x })} /></Field>
          <Field label="y: mín, máx, passo" wide><Range3 value={o.y} onChange={(y) => patch({ y })} /></Field>
          <Field label="Centro na tela"><NumPair value={o.center ?? [0, 0]} onChange={(center) => patch({ center })} /></Field>
          <Field label="Largura e altura"><NumPair value={o.size ?? [10, 6]} onChange={(size) => size[0] > 0 && size[1] > 0 && patch({ size })} /></Field>
          <Field label="Rótulos dos eixos"><div className="an-pair">
            <input className="an-input" value={o.labels?.[0] ?? ""} placeholder="x" onChange={(e) => patch({ labels: [e.target.value, o.labels?.[1] ?? ""] })} />
            <input className="an-input" value={o.labels?.[1] ?? ""} placeholder="y" onChange={(e) => patch({ labels: [o.labels?.[0] ?? "", e.target.value] })} />
          </div></Field>
          <div className="an-checks">
            <label className="an-check"><input type="checkbox" checked={o.numbers ?? true} onChange={(e) => patch({ numbers: e.target.checked })} /> Números</label>
            <label className="an-check"><input type="checkbox" checked={!!o.grid} onChange={(e) => patch({ grid: e.target.checked })} /> Malha</label>
          </div>
        </div>
      );
    case "graph":
      return (
        <div className="an-form">
          <Field label="y =" wide><input className="an-input" value={o.expr} spellCheck={false} onChange={(e) => patch({ expr: e.target.value })} /></Field>
          <Field label="De x ="><NumInput value={o.from} placeholder="início" onChange={(from) => patch({ from })} /></Field>
          <Field label="Até x ="><NumInput value={o.to} placeholder="fim" onChange={(to) => patch({ to })} /></Field>
          {onAxes}
          <label className="an-check"><input type="checkbox" checked={!!o.dashed} onChange={(e) => patch({ dashed: e.target.checked })} /> Tracejado</label>
          {color}
        </div>
      );
    case "tex":
      return (
        <div className="an-form">
          <Field label={o.text ? "Texto (use $…$ para fórmulas)" : "Fórmula (LaTeX)"} wide>
            <TexInput value={o.tex} text={o.text} onChange={(tex) => patch({ tex })} />
          </Field>
          <Field label="Posição (x, y)"><PtInput value={o.at ?? [0, 0]} onChange={(at) => patch({ at })} /></Field>
          <Field label="Tamanho"><NumInput numberOnly value={o.size ?? 0.8} onChange={(v) => typeof v === "number" && v > 0 && patch({ size: v })} /></Field>
          <Field label="Alinhar">
            <Select value={o.align ?? "center"} options={[{ value: "center", label: "Centro" }, { value: "left", label: "Esquerda" }, { value: "right", label: "Direita" }]} onChange={(align) => patch({ align })} />
          </Field>
          {onAxes}
          {color}
          {!o.text && <p className="an-hint">Dica: <code>{"\\color{azul}{x^2}"}</code> pinta uma parte; <code>{"{{a}}"}</code> mostra o valor do parâmetro a.</p>}
        </div>
      );
    case "dot":
      return (
        <div className="an-form">
          <Field label="Posição (x, y)"><PtInput value={o.at} onChange={(at) => patch({ at })} /></Field>
          <Field label="Raio"><NumInput numberOnly value={o.r ?? 0.08} onChange={(v) => typeof v === "number" && v > 0 && patch({ r: v })} /></Field>
          {onAxes}
          {color}
        </div>
      );
    case "line":
      return (
        <div className="an-form">
          <Field label="De (x, y)"><PtInput value={o.from} onChange={(from) => patch({ from })} /></Field>
          <Field label="Até (x, y)"><PtInput value={o.to} onChange={(to) => patch({ to })} /></Field>
          {onAxes}
          <div className="an-checks">
            <label className="an-check"><input type="checkbox" checked={!!o.arrow} onChange={(e) => patch({ arrow: e.target.checked })} /> Seta</label>
            <label className="an-check"><input type="checkbox" checked={!!o.dashed} onChange={(e) => patch({ dashed: e.target.checked })} /> Tracejado</label>
          </div>
          {color}
        </div>
      );
    case "circle":
      return (
        <div className="an-form">
          <Field label="Centro (x, y)"><PtInput value={o.center} onChange={(center) => patch({ center })} /></Field>
          <Field label="Raio"><NumInput value={o.r} onChange={(r) => r !== undefined && patch({ r })} /></Field>
          <Field label="Preenchimento (0 a 1)"><NumInput numberOnly value={o.fill ?? 0} onChange={(v) => typeof v === "number" && patch({ fill: Math.min(1, Math.max(0, v)) })} /></Field>
          {onAxes}
          {color}
        </div>
      );
    case "polygon":
      return (
        <div className="an-form">
          <div className="an-field wide"><span>Vértices (x, y)</span>
            {o.points.map((p, i) => (
              <div key={i} className="an-row">
                <PtInput value={p} onChange={(np) => patch({ points: o.points.map((q, j) => (j === i ? np : q)) })} />
                <button className="an-icon" title="Tirar vértice" disabled={o.points.length <= 2} onClick={() => patch({ points: o.points.filter((_, j) => j !== i) })}><Trash2 size={13} /></button>
              </div>
            ))}
            <button className="an-link" onClick={() => {
              const last = o.points[o.points.length - 1];
              patch({ points: [...o.points, [typeof last[0] === "number" ? last[0] + 1 : 0, typeof last[1] === "number" ? last[1] : 0]] });
            }}><Plus size={13} /> Vértice</button>
          </div>
          <Field label="Preenchimento (0 a 1)"><NumInput numberOnly value={o.fill ?? 0} onChange={(v) => typeof v === "number" && patch({ fill: Math.min(1, Math.max(0, v)) })} /></Field>
          {onAxes}
          {color}
        </div>
      );
    case "area":
    case "riemann":
      return (
        <div className="an-form">
          <Field label="Embaixo de y =" wide><input className="an-input" value={o.expr} spellCheck={false} onChange={(e) => patch({ expr: e.target.value })} /></Field>
          <Field label="De x ="><NumInput value={o.from} onChange={(from) => from !== undefined && patch({ from })} /></Field>
          <Field label="Até x ="><NumInput value={o.to} onChange={(to) => to !== undefined && patch({ to })} /></Field>
          {o.kind === "riemann" && <Field label="Quantidade (n)"><NumInput value={o.n} onChange={(n) => n !== undefined && patch({ n })} /></Field>}
          {onAxes}
          {color}
          {o.kind === "riemann" && <Field label="Cor do último retângulo" wide><ColorPick value={o.color2} onChange={(c) => patch({ color2: c })} /></Field>}
        </div>
      );
  }
}

/* ------------------------------------------------------------------ */
/* Painel do roteiro                                                   */
/* ------------------------------------------------------------------ */

export function ScriptPanel({ scene, setScene, current, onPick }: {
  scene: Scene; setScene: SetScene; current: number; onPick: (i: number) => void;
}) {
  const { beats } = timeline(scene);
  const [open, setOpen] = useState<number | null>(null);
  const setBeat = (i: number, fn: (b: Beat) => Beat) =>
    setScene((s) => ({ ...s, beats: s.beats.map((b, j) => (j === i ? fn(b) : b)) }));
  const moveBeat = (i: number, d: -1 | 1) =>
    setScene((s) => {
      const j = i + d;
      if (j < 0 || j >= s.beats.length) return s;
      const bs = [...s.beats];
      [bs[i], bs[j]] = [bs[j], bs[i]];
      return { ...s, beats: bs };
    });
  const firstTarget = scene.objects[0];
  const newAnim = (): Anim => (firstTarget ? { do: showEffect(firstTarget), target: firstTarget.id } : { do: "param", param: Object.keys(scene.params ?? {})[0] ?? "a", value: 1 });

  return (
    <>
      {!scene.beats.length && <p className="an-empty">O roteiro diz o que acontece e em que ordem. Cada passo pode ter vários efeitos ao mesmo tempo e uma legenda.</p>}
      <div className="an-list">
        {scene.beats.map((b, i) => (
          <div key={i} className={`an-item an-step ${i === open ? "open" : ""} ${i === current ? "playing" : ""}`}>
            <div className="an-item-head" onClick={() => { setOpen(i === open ? null : i); onPick(i); }}>
              <b>Passo {i + 1}</b>
              <span className="an-item-sub">{fmtT(beats[i]?.start ?? 0)} · {stepSummary(scene, b)}</span>
              <span className="an-item-tools" onClick={(e) => e.stopPropagation()}>
                <button title="Subir" disabled={i === 0} onClick={() => moveBeat(i, -1)}><ChevronUp size={14} /></button>
                <button title="Descer" disabled={i === scene.beats.length - 1} onClick={() => moveBeat(i, 1)}><ChevronDown size={14} /></button>
                <button title="Duplicar passo" onClick={() => setScene((s) => ({ ...s, beats: [...s.beats.slice(0, i + 1), structuredClone(b), ...s.beats.slice(i + 1)] }))}><Copy size={13} /></button>
                <button title="Apagar passo" onClick={() => setScene((s) => ({ ...s, beats: s.beats.filter((_, j) => j !== i) }))}><Trash2 size={13} /></button>
              </span>
            </div>
            <div className="an-form">
              {(b.play ?? []).map((a, k) => (
                <AnimRow key={k} scene={scene} a={a}
                  onChange={(na) => setBeat(i, (bb) => ({ ...bb, play: (bb.play ?? []).map((x, j) => (j === k ? na : x)) }))}
                  onRemove={() => setBeat(i, (bb) => ({ ...bb, play: (bb.play ?? []).filter((_, j) => j !== k) }))} />
              ))}
              <button className="an-link" onClick={() => setBeat(i, (bb) => ({ ...bb, play: [...(bb.play ?? []), newAnim()] }))}>
                <Plus size={13} /> Efeito ao mesmo tempo
              </button>
              <Field label="Legenda (use $…$ para fórmulas)" wide>
                <input className="an-input" value={b.caption ?? ""} placeholder="Continua a legenda anterior"
                  onChange={(e) => setBeat(i, (bb) => ({ ...bb, caption: e.target.value === "" ? undefined : e.target.value }))} />
              </Field>
              <div className="an-checks">
                <label className="an-check">
                  <input type="checkbox" checked={b.caption === ""} onChange={(e) => setBeat(i, (bb) => ({ ...bb, caption: e.target.checked ? "" : undefined }))} />
                  Apagar a legenda
                </label>
              </div>
              <Field label="Pausa depois (s)">
                <NumInput numberOnly value={b.wait} placeholder="0" onChange={(v) => setBeat(i, (bb) => ({ ...bb, wait: typeof v === "number" && v >= 0 ? v : undefined }))} />
              </Field>
            </div>
          </div>
        ))}
      </div>
      <button className="btn an-add-step" onClick={() => { setOpen(scene.beats.length); setScene((s) => ({ ...s, beats: [...s.beats, { play: [newAnim()] }] })); }}>
        <Plus size={15} /> Novo passo
      </button>
    </>
  );
}

function stepSummary(scene: Scene, b: Beat): string {
  const play = b.play ?? [];
  if (!play.length) return `pausa${b.caption ? " · legenda" : ""}`;
  return play.map((a) => {
    const label = EFFECTS.find((e) => e.id === a.do)?.label ?? a.do;
    if (a.do === "param") return `${label} ${a.param ?? ""}`;
    const o = scene.objects.find((x) => x.id === a.target);
    return `${label} ${o ? objLabel(o).toLowerCase() : "?"}`;
  }).join(", ");
}

const fmtT = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const DIRS: { value: string; label: string; by?: [number, number] }[] = [
  { value: "none", label: "Sem direção" },
  { value: "up", label: "Para cima", by: [0, 0.5] },
  { value: "down", label: "Para baixo", by: [0, -0.5] },
  { value: "left", label: "Para a esquerda", by: [-0.5, 0] },
  { value: "right", label: "Para a direita", by: [0.5, 0] },
];
const dirOf = (by?: [number, number]) =>
  DIRS.find((d) => d.by && by && d.by[0] === by[0] && d.by[1] === by[1])?.value ?? "none";

function AnimRow({ scene, a, onChange, onRemove }: { scene: Scene; a: Anim; onChange: (a: Anim) => void; onRemove: () => void }) {
  const target = scene.objects.find((o) => o.id === a.target);
  const targets = scene.objects.map((o) => ({ value: o.id, label: `${objLabel(o)}: ${summary(o).slice(0, 22) || o.id}` }));
  const texTargets = scene.objects.filter((o) => o.kind === "tex" && o.id !== a.target).map((o) => ({ value: o.id, label: `${objLabel(o)}: ${summary(o).slice(0, 22)}` }));
  const params = Object.keys(scene.params ?? {});
  const setKind = (k: AnimKind) => {
    const next: Anim = { do: k, target: a.target, dur: a.dur, delay: a.delay };
    if (k === "param") { next.target = undefined; next.param = params[0] ?? "a"; next.value = 1; }
    else if (!next.target && scene.objects[0]) next.target = scene.objects[0].id;
    if (k === "transform" && target?.kind === "tex") next.tex = target.tex;
    if (k === "move") next.by = [1, 0];
    if (k === "color") next.color = "amarelo";
    onChange(next);
  };
  return (
    <div className="an-anim">
      <div className="an-row">
        <Select value={a.do} options={EFFECTS.map((e) => ({ value: e.id, label: e.label }))} onChange={setKind} />
        {a.do !== "param"
          ? <Select value={a.target} options={targets} onChange={(t) => onChange({ ...a, target: t })} />
          : <Select value={a.param} options={(params.length ? params : [a.param ?? "a"]).map((p) => ({ value: p, label: `parâmetro ${p}` }))} onChange={(p) => onChange({ ...a, param: p })} />}
        <button className="an-icon" title="Tirar efeito" onClick={onRemove}><Trash2 size={13} /></button>
      </div>
      <div className="an-row an-sub">
        {a.do === "transform" && target?.kind === "tex" && (
          a.into !== undefined
            ? <Select value={a.into} options={texTargets} onChange={(into) => onChange({ ...a, into })} />
            : <TexInput value={a.tex ?? ""} text={target.text} onChange={(tex) => onChange({ ...a, tex })} />
        )}
        {a.do === "transform" && target?.kind === "tex" && (
          <select className="an-input an-narrow" value={a.into !== undefined ? "obj" : "tex"}
            onChange={(e) => onChange(e.target.value === "obj" ? { ...a, tex: undefined, into: texTargets[0]?.value ?? "" } : { ...a, into: undefined, tex: target.tex })}>
            <option value="tex">em nova fórmula</option>
            <option value="obj" disabled={!texTargets.length}>em outro objeto</option>
          </select>
        )}
        {a.do === "transform" && target && target.kind !== "tex" && <span className="an-hint">Transformar funciona com fórmulas e textos.</span>}
        {a.do === "move" && (
          <>
            <select className="an-input an-narrow" value={a.to ? "to" : "by"} onChange={(e) => onChange(e.target.value === "to" ? { ...a, by: undefined, to: [0, 0] } : { ...a, to: undefined, by: [1, 0] })}>
              <option value="by">deslocar</option>
              <option value="to">até o ponto</option>
            </select>
            <NumPair value={a.to ?? a.by ?? [0, 0]} onChange={(p) => onChange(a.to ? { ...a, to: p } : { ...a, by: p })} />
          </>
        )}
        {(a.do === "fadeIn" || a.do === "fadeOut") && (
          <select className="an-input" value={dirOf(a.by)} onChange={(e) => onChange({ ...a, by: DIRS.find((d) => d.value === e.target.value)?.by })}>
            {DIRS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
          </select>
        )}
        {a.do === "color" && <ColorPick value={a.color} onChange={(c) => onChange({ ...a, color: c })} />}
        {a.do === "param" && (
          <label className="an-inline">até <NumInput numberOnly value={a.value} onChange={(v) => typeof v === "number" && onChange({ ...a, value: v })} /></label>
        )}
        <label className="an-inline" title="Duração em segundos">
          <NumInput numberOnly value={a.dur} placeholder={String(animDur({ do: a.do })).replace(".", ",")} onChange={(v) => onChange({ ...a, dur: typeof v === "number" && v >= 0 ? v : undefined })} /> s
        </label>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Painel da cena                                                      */
/* ------------------------------------------------------------------ */

export function ScenePanel({ scene, setScene }: { scene: Scene; setScene: SetScene }) {
  const params = Object.entries(scene.params ?? {});
  const [name, setName] = useState("");
  const valid = /^[a-df-wzA-Z]$/.test(name) && !(name in (scene.params ?? {}));
  const setParam = (k: string, v: number) => setScene((s) => ({ ...s, params: { ...(s.params ?? {}), [k]: v } }));
  return (
    <div className="an-form an-scene-form">
      <Field label="Título" wide><input className="an-input" value={scene.title} onChange={(e) => setScene((s) => ({ ...s, title: e.target.value }))} /></Field>
      <Field label="Subtítulo" wide><input className="an-input" value={scene.subtitle ?? ""} onChange={(e) => setScene((s) => ({ ...s, subtitle: e.target.value || undefined }))} /></Field>
      <p className="an-hint">No vídeo vertical (9:16), o título e o subtítulo aparecem em cima.</p>
      <div className="an-field wide">
        <span>Parâmetros (valores que o efeito "Variar parâmetro" anima)</span>
        {params.map(([k, v]) => (
          <div key={k} className="an-row">
            <b className="an-param">{k} =</b>
            <NumInput numberOnly value={v} onChange={(nv) => typeof nv === "number" && setParam(k, nv)} />
            <button className="an-icon" title="Tirar parâmetro (e os passos que o variam)" onClick={() => setScene((s) => {
              const p = { ...(s.params ?? {}) };
              delete p[k];
              const beats = s.beats.flatMap((b) => {
                if (!b.play?.length) return [b];
                const play = b.play.filter((a) => !(a.do === "param" && a.param === k));
                return play.length || b.caption !== undefined || b.wait ? [{ ...b, play }] : [];
              });
              return { ...s, params: p, beats };
            })}><Trash2 size={13} /></button>
          </div>
        ))}
        <div className="an-row">
          <input className="an-input an-narrow" value={name} maxLength={1} placeholder="letra" onChange={(e) => setName(e.target.value.trim())} />
          <button className="an-link" disabled={!valid} onClick={() => { setParam(name, 0); setName(""); }}><Plus size={13} /> Parâmetro</button>
        </div>
        <p className="an-hint">Use o parâmetro em gráficos (<code>y = a*x^2</code>), posições (<code>a</code>, <code>sin(t)</code>) e fórmulas (<code>{"{{a}}"}</code>).</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cena vazia                                                          */
/* ------------------------------------------------------------------ */

/** Coordenadas numéricas medidas em eixos passam para unidades da tela (expressões ficam como estão). */
function toScreen(s: Scene, o: Obj): Obj {
  const ax = s.objects.find((x) => x.id === o.on);
  if (!ax || ax.kind !== "axes") return { ...o, on: undefined } as Obj;
  const conv = (p: Pt): Pt => (typeof p[0] === "number" && typeof p[1] === "number" ? axesToUnits(ax, p[0], p[1]) : p);
  switch (o.kind) {
    case "tex": return { ...o, on: undefined, at: o.at && conv(o.at) };
    case "dot": return { ...o, on: undefined, at: conv(o.at) };
    case "line": return { ...o, on: undefined, from: conv(o.from), to: conv(o.to) };
    case "circle": return { ...o, on: undefined, center: conv(o.center), r: typeof o.r === "number" ? o.r * ((ax.size ?? [10, 6])[0] / (ax.x[1] - ax.x[0] || 1)) : o.r };
    case "polygon": return { ...o, on: undefined, points: o.points.map(conv) };
    default: return { ...o, on: undefined } as Obj;
  }
}

export const EMPTY_SCENE: Scene = { title: "Minha animação", objects: [], beats: [], params: {} };
