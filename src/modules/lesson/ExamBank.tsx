/**
 * Biblioteca do modo aula: questões dos vestibulares militares (ITA, IME, AFA, EN).
 * Filtros por escola, prova, tema, ferramenta do app e dificuldade; cada questão
 * abre como roteiro (enunciado + resolução animada) e as filtradas viram simulado.
 */
import { ClipboardList, ExternalLink, Play, Search, Sparkles, X } from "lucide-react";
import { useMemo, useState } from "react";
import { openExternal } from "../../shell/openExternal";
import { THEMES, themeLabel, type Lesson, type Theme } from "./lessons";
import {
  EXAMS, QUESTIONS, questionLesson, questionSearchText, simulado, SOURCES, sourceLabel, sourceOf, TOOL_LABEL,
  type Exam, type ExamQuestion, type Tool,
} from "./militares";

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type ToolFilter = "" | "animada" | "sem" | Tool;

const DIFF_LABEL = ["", "Direta", "Fácil", "Média", "Difícil", "Muito difícil"];

export function ExamBank({ onStart }: { onStart: (l: Lesson) => void }) {
  const [query, setQuery] = useState("");
  const [exam, setExam] = useState<Exam | "">("");
  const [source, setSource] = useState("");
  const [themeF, setThemeF] = useState<Theme | "">("");
  const [tool, setTool] = useState<ToolFilter>("");
  const [diff, setDiff] = useState(0);
  const [kind, setKind] = useState<ExamQuestion["kind"] | "">("");

  const indexed = useMemo(() => QUESTIONS.map((q) => ({ q, text: fold(questionSearchText(q)) })), []);
  const usedThemes = useMemo(() => THEMES.filter((t) => QUESTIONS.some((q) => q.theme === t.id)), []);
  const usedTools = useMemo(() => (Object.keys(TOOL_LABEL) as Tool[]).filter((t) => QUESTIONS.some((q) => q.tools.includes(t))), []);
  const countBy = (e: Exam) => QUESTIONS.filter((q) => sourceOf(q).exam === e).length;

  const results = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    return indexed.filter(({ q, text }) => {
      const src = sourceOf(q);
      return words.every((w) => text.includes(w))
        && (!exam || src.exam === exam)
        && (!source || src.id === source)
        && (!themeF || q.theme === themeF)
        && (!diff || q.difficulty === diff)
        && (!kind || q.kind === kind)
        && (tool === "" || (tool === "animada" ? !!(q.solver || q.steps?.length) : tool === "sem" ? q.tools.length === 0 : q.tools.includes(tool)));
    }).map((x) => x.q);
  }, [indexed, query, exam, source, themeF, tool, diff, kind]);

  const filtersOn = !!(query || exam || source || themeF || tool || diff || kind);
  const groups = SOURCES.map((s) => ({ s, items: results.filter((q) => q.source === s.id) })).filter((g) => g.items.length);
  const simTitle = () => {
    const parts = [exam || "Vestibulares militares", themeF ? themeLabel(themeF) : ""].filter(Boolean);
    return `Simulado · ${parts.join(" · ")}`;
  };

  return (
    <>
      <div className="ll-filters">
        <div className="ll-search">
          <Search size={15} />
          <input
            autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar no enunciado ou no assunto: incentro, elipse, logaritmo, matriz..."
          />
          {query && <button className="icon-btn" title="Limpar" onClick={() => setQuery("")}><X size={14} /></button>}
        </div>
        <div className="ll-chips">
          <button className={`chip ${exam === "" ? "on" : ""}`} onClick={() => { setExam(""); setSource(""); }}>Todas as escolas</button>
          {EXAMS.map((e) => {
            const n = countBy(e.id);
            return (
              <button
                key={e.id} className={`chip ${exam === e.id ? "on" : ""}`} disabled={!n} title={n ? e.name : `${e.name}: questões nos próximos lotes`}
                onClick={() => { setExam(e.id); setSource(""); }}
              >
                {e.id} <span className="ll-count">{n || "em breve"}</span>
              </button>
            );
          })}
          <span className="ll-sep" />
          {[0, 1, 2, 3, 4, 5].map((d) => (
            <button key={d} className={`chip ${diff === d ? "on" : ""}`} onClick={() => setDiff(d)}>{d ? DIFF_LABEL[d] : "Toda dificuldade"}</button>
          ))}
        </div>
        <div className="ll-selects">
          <select value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="">Todas as provas</option>
            {SOURCES.filter((s) => !exam || s.exam === exam).map((s) => <option key={s.id} value={s.id}>{sourceLabel(s)}</option>)}
          </select>
          <select value={themeF} onChange={(e) => setThemeF(e.target.value as Theme | "")}>
            <option value="">Todos os temas</option>
            {usedThemes.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
          <select value={kind} onChange={(e) => setKind(e.target.value as ExamQuestion["kind"] | "")}>
            <option value="">Testes e discursivas</option>
            <option value="objetiva">Só testes</option>
            <option value="discursiva">Só discursivas</option>
          </select>
          <select value={tool} onChange={(e) => setTool(e.target.value as ToolFilter)}>
            <option value="">Todas as resoluções</option>
            <option value="animada">Com resolução animada</option>
            <option value="sem">Só texto (sem animação ainda)</option>
            {usedTools.map((t) => <option key={t} value={t}>Usa a aba {TOOL_LABEL[t]}</option>)}
          </select>
          {filtersOn && (
            <button className="btn small ghost" onClick={() => { setQuery(""); setExam(""); setSource(""); setThemeF(""); setTool(""); setDiff(0); setKind(""); }}>
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      <div className="ll-body">
        <div className="eb-bar">
          <p className="ll-result">
            {results.length} {results.length === 1 ? "questão" : "questões"}{filtersOn ? " encontradas" : ""} · clique para ver o enunciado e a resolução passo a passo
          </p>
          <button className="btn primary small" disabled={!results.length} onClick={() => onStart(simulado(results, simTitle()))} title="Só os enunciados, com correção na hora e a resolução curta de cada questão">
            <ClipboardList size={14} /> Simulado com {results.length === 1 ? "esta questão" : `estas ${results.length}`}
          </button>
        </div>

        {groups.map(({ s, items }) => (
          <section key={s.id}>
            <div className="eb-head">
              <h3>{sourceLabel(s)}</h3>
              <button className="ll-act" onClick={() => openExternal(s.url)} title={s.url}><ExternalLink size={13} /> Prova original</button>
              <span className="eb-src">
                {s.answers === "oficial" ? "Gabarito oficial" : "Respostas conferidas pela resolução do app (gabarito oficial ainda não comparado)"}
              </span>
            </div>
            <div className="ll-grid">
              {items.map((q) => <QuestionCard key={q.id} q={q} onOpen={() => onStart(questionLesson(q))} />)}
            </div>
          </section>
        ))}
        {!results.length && <p className="ll-empty">Nenhuma questão com esses filtros. Tente outra palavra ou limpe os filtros.</p>}

        <p className="eb-legal">
          Enunciados reproduzidos das provas oficiais, com a fonte indicada. As resoluções, dicas e figuras foram escritas para o
          MTT in Motion. IME, AFA e Escola Naval entram nos próximos lotes.
        </p>
      </div>
    </>
  );
}

function QuestionCard({ q, onOpen }: { q: ExamQuestion; onOpen: () => void }) {
  const animated = !!(q.solver || q.steps?.length);
  const withTool = q.tools.length > 0;
  return (
    <div className="ll-card eb-card" role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => e.key === "Enter" && onOpen()}>
      <span className="ll-card-title">Questão {q.number}{q.kind === "discursiva" && <span className="eb-kind">discursiva</span>}</span>
      <span className="ll-card-sub">{q.topic}</span>
      <span className="ll-card-meta">
        <span>{themeLabel(q.theme)}</span>
        <span className="eb-diff" title={`Dificuldade: ${DIFF_LABEL[q.difficulty]}`}>
          {[1, 2, 3, 4, 5].map((d) => <i key={d} className={d <= q.difficulty ? "on" : ""} />)}
        </span>
      </span>
      <span className="ll-bncc">
        {withTool
          ? q.tools.map((t) => <span key={t} className="eb-tool">{TOOL_LABEL[t]}</span>)
          : <span>só texto</span>}
      </span>
      <span className="ll-card-foot">
        <span className="ll-play">{animated || withTool ? <Sparkles size={13} /> : <Play size={13} />} {animated ? "Resolução animada" : withTool ? "Resolução com gráfico" : "Resolver"}</span>
      </span>
    </div>
  );
}
