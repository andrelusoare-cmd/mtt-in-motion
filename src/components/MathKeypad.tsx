interface Key {
  label: string;
  insert: string;
  /** Quantos caracteres voltar o cursor depois de inserir (ex.: para ficar dentro dos parênteses). */
  back?: number;
  wide?: boolean;
  title?: string;
}

const KEYS: Key[] = [
  { label: "x", insert: "x" },
  { label: "y =", insert: "y = " },
  { label: "x²", insert: "²" , title: "Ao quadrado" },
  { label: "xⁿ", insert: "^", title: "Potência" },
  { label: "√", insert: "√()", back: 1, title: "Raiz quadrada" },
  { label: "|x|", insert: "abs()", back: 1, title: "Módulo" },
  { label: "π", insert: "π" },
  { label: "e", insert: "e" },
  { label: "sen", insert: "sen()", back: 1 },
  { label: "cos", insert: "cos()", back: 1 },
  { label: "tg", insert: "tg()", back: 1 },
  { label: "log", insert: "log()", back: 1 },
  { label: "ln", insert: "ln()", back: 1 },
  { label: "a", insert: "a", title: "Parâmetro (vira um controle deslizante)" },
  { label: "( )", insert: "()", back: 1 },
  { label: "÷", insert: "/" },
];

export function MathKeypad({ onInsert }: { onInsert: (text: string, back: number) => void }) {
  return (
    <div className="keypad">
      {KEYS.map((k) => (
        <button
          key={k.label}
          title={k.title ?? k.label}
          onMouseDown={(e) => e.preventDefault() /* mantém o foco no campo */}
          onClick={() => onInsert(k.insert, k.back ?? 0)}
        >
          {k.label}
        </button>
      ))}
    </div>
  );
}
