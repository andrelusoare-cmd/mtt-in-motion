/**
 * Biblioteca do modo aula: banco de aulas prontas (com busca e filtros por
 * série, tema, nível e BNCC), as aulas do professor e as listas sorteadas.
 */
import {
  BookOpen, Copy, Dices, Download, FilePlus2, FolderOpen, GraduationCap, ListChecks, Medal, Pencil, Play, Search, Trash2, Trophy, X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { openText, saveAs, type FileFilter } from "../../shell/fileio";
import { BANK, countExercises } from "./bank";
import { QUESTIONS } from "./militares";
import { BNCC, skillText } from "./bncc";
import { ExamBank } from "./ExamBank";
import { buildList, LISTS, THEMES, themeLabel, type Grade, type Lesson, type ListDef, type Theme } from "./lessons";
import { AREA_ICON, useLessonMode } from "./LessonMode";
import { blankLesson, decodeLesson, deleteMyLesson, duplicate, encodeLesson, LESSON_EXT, saveMyLesson, useMyLessons } from "./myLessons";

const LESSON_FILTER: FileFilter = { name: "Aula do MTT in Motion", extensions: [LESSON_EXT], mime: "application/json" };

type Tab = "banco" | "provas" | "minhas" | "listas";

/** Texto sem acentos e em minúsculas, para a busca. */
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function searchText(l: Lesson) {
  return fold([
    l.title, l.summary, themeLabel(l.theme), ...(l.bncc ?? []), ...(l.bncc ?? []).map(skillText),
    ...l.steps.map((s) => s.title), ...(l.grades ?? []).map((g) => `${g}a serie ${g}º ano`),
    l.level === "vestibular" ? "vestibular enem" : "",
  ].join(" "));
}

const gradeText = (gs?: Grade[]) => (gs?.length ? gs.map((g) => `${g}ª`).join(", ") + " série" : "");

const slug = (s: string) => fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "aula";

export function LessonLibrary() {
  const { libraryOpen, closeLibrary, start, setPresenting, edit } = useLessonMode();
  const mine = useMyLessons();
  const [tab, setTab] = useState<Tab>("banco");
  const [present, setPresent] = useState(false);
  const [query, setQuery] = useState("");
  const [grade, setGrade] = useState<Grade | 0>(0);
  const [themeF, setThemeF] = useState<Theme | "">("");
  const [level, setLevel] = useState<"" | "base" | "vestibular">("");
  const [skill, setSkill] = useState("");
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  useEffect(() => {
    if (!libraryOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeLibrary();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [libraryOpen, closeLibrary]);

  const indexed = useMemo(() => BANK.map((l) => ({ l, text: searchText(l) })), []);
  const usedSkills = useMemo(() => BNCC.filter((s) => BANK.some((l) => l.bncc?.includes(s.code))), []);

  const results = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    return indexed.filter(({ l, text }) =>
      words.every((w) => text.includes(w))
      && (!grade || l.grades?.includes(grade))
      && (!themeF || l.theme === themeF)
      && (!level || (l.level ?? "base") === level)
      && (!skill || l.bncc?.includes(skill)),
    ).map((x) => x.l);
  }, [indexed, query, grade, themeF, level, skill]);

  if (!libraryOpen) return null;

  const begin = (l: Lesson) => { start(l); if (present) setPresenting(true); };
  const copyAndEdit = (l: Lesson) => edit(saveMyLesson(duplicate(l)));
  const flash = (text: string, error = false) => { setMessage({ text, error }); setTimeout(() => setMessage(null), error ? 6000 : 3500); };

  const importFile = async () => {
    try {
      const res = await openText(LESSON_FILTER);
      if (!res) return;
      const l = saveMyLesson(decodeLesson(res.text));
      setTab("minhas");
      flash(`Aula importada: ${l.title}`);
    } catch (e) {
      flash(e instanceof Error ? e.message : String(e), true);
    }
  };
  const exportFile = async (l: Lesson) => {
    try {
      const saved = await saveAs(slug(l.title), encodeLesson(l), LESSON_FILTER);
      if (saved) flash(saved.target.kind === "download" ? `Arquivo ${saved.name} baixado.` : `Aula salva em ${saved.name}`);
    } catch (e) {
      flash(`Não foi possível exportar: ${e instanceof Error ? e.message : e}`, true);
    }
  };

  const filtersOn = !!(query || grade || themeF || level || skill);
  const groups = THEMES.map((t) => ({ t, items: results.filter((l) => l.theme === t.id) })).filter((g) => g.items.length);

  return (
    <div className="lesson-backdrop" onPointerDown={(e) => e.target === e.currentTarget && closeLibrary()}>
      <div className="lesson-library wide" role="dialog" aria-label="Modo aula">
        <header>
          <div className="ll-title">
            <div className="ll-icon"><GraduationCap size={20} /></div>
            <div>
              <h2>Modo aula</h2>
              <p>Aulas prontas alinhadas à BNCC, questões dos vestibulares militares, suas próprias aulas e listas de exercícios com correção na hora.</p>
            </div>
          </div>
          <button className="icon-btn" title="Fechar (Esc)" onClick={closeLibrary}><X size={18} /></button>
        </header>

        <div className="ll-bar">
          <div className="tabs">
            <button className={`tab ${tab === "banco" ? "on" : ""}`} onClick={() => setTab("banco")}><BookOpen size={15} /> Banco de aulas <span className="ll-count">{BANK.length}</span></button>
            <button className={`tab ${tab === "provas" ? "on" : ""}`} onClick={() => setTab("provas")} title="Questões do ITA, IME, AFA e Escola Naval com resolução no app">
              <Medal size={15} /> Vestibulares militares <span className="ll-count">{QUESTIONS.length}</span>
            </button>
            <button className={`tab ${tab === "minhas" ? "on" : ""}`} onClick={() => setTab("minhas")}><Pencil size={15} /> Minhas aulas <span className="ll-count">{mine.length}</span></button>
            <button className={`tab ${tab === "listas" ? "on" : ""}`} onClick={() => setTab("listas")}><ListChecks size={15} /> Listas de exercícios</button>
          </div>
          <label className="ll-present">
            <input type="checkbox" checked={present} onChange={(e) => setPresent(e.target.checked)} />
            Começar em tela cheia
          </label>
        </div>

        {tab === "banco" && (
          <div className="ll-filters">
            <div className="ll-search">
              <Search size={15} />
              <input
                autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por assunto, habilidade (EM13MAT305) ou palavra: logaritmo, Cavalieri, juros..."
              />
              {query && <button className="icon-btn" title="Limpar" onClick={() => setQuery("")}><X size={14} /></button>}
            </div>
            <div className="ll-chips">
              {([0, 1, 2, 3] as const).map((g) => (
                <button key={g} className={`chip ${grade === g ? "on" : ""}`} onClick={() => setGrade(g)}>{g ? `${g}ª série` : "Todas as séries"}</button>
              ))}
              <span className="ll-sep" />
              {(["", "base", "vestibular"] as const).map((v) => (
                <button key={v} className={`chip ${level === v ? "on" : ""}`} onClick={() => setLevel(v)}>
                  {v === "" ? "Todos os níveis" : v === "base" ? "Conceitos" : <><Trophy size={12} /> ENEM e vestibular</>}
                </button>
              ))}
            </div>
            <div className="ll-selects">
              <select value={themeF} onChange={(e) => setThemeF(e.target.value as Theme | "")}>
                <option value="">Todos os temas</option>
                {THEMES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
              <select value={skill} onChange={(e) => setSkill(e.target.value)} title={skill ? skillText(skill) : "Filtrar por habilidade da BNCC"}>
                <option value="">Todas as habilidades da BNCC</option>
                {usedSkills.map((s) => <option key={s.code} value={s.code}>{s.code} · {s.text}</option>)}
              </select>
              {filtersOn && (
                <button className="btn small ghost" onClick={() => { setQuery(""); setGrade(0); setThemeF(""); setLevel(""); setSkill(""); }}>
                  Limpar filtros
                </button>
              )}
            </div>
          </div>
        )}

        {message && <div className={`ll-msg ${message.error ? "error" : ""}`}>{message.text}</div>}

        {tab === "provas" && <ExamBank onStart={begin} />}

        {tab !== "provas" && <div className="ll-body">
          {tab === "banco" && (
            <>
              <p className="ll-result">{results.length} {results.length === 1 ? "aula" : "aulas"}{filtersOn ? " encontradas" : ""} · clique para apresentar ou duplique para adaptar à sua turma</p>
              {groups.map(({ t, items }) => (
                <section key={t.id}>
                  <h3>{t.label}</h3>
                  <div className="ll-grid">
                    {items.map((l) => <LessonCard key={l.id} l={l} onOpen={() => begin(l)} actions={
                      <button className="ll-act" title="Duplicar e editar no editor de roteiros" onClick={(e) => { e.stopPropagation(); copyAndEdit(l); }}>
                        <Copy size={14} /> Duplicar e editar
                      </button>
                    } />)}
                  </div>
                </section>
              ))}
              {!results.length && <p className="ll-empty">Nenhuma aula com esses filtros. Tente outra palavra ou limpe os filtros.</p>}
            </>
          )}

          {tab === "minhas" && (
            <section>
              <div className="ll-mine-bar">
                <button className="btn primary" onClick={() => edit(saveMyLesson(blankLesson()))}><FilePlus2 size={15} /> Nova aula</button>
                <button className="btn" onClick={importFile}><FolderOpen size={15} /> Importar arquivo .{LESSON_EXT}</button>
                <span className="ll-help-inline">As aulas ficam guardadas neste computador. Exporte para levar a outra máquina ou passar a um colega.</span>
              </div>
              {mine.length ? (
                <div className="ll-grid">
                  {mine.map((l) => (
                    <LessonCard key={l.id} l={l} onOpen={() => begin(l)} actions={confirmDel === l.id ? (
                      <span className="ll-confirm" onClick={(e) => e.stopPropagation()}>
                        Excluir esta aula?
                        <button className="ll-act danger" onClick={() => { deleteMyLesson(l.id); setConfirmDel(null); }}>Excluir</button>
                        <button className="ll-act" onClick={() => setConfirmDel(null)}>Cancelar</button>
                      </span>
                    ) : (
                      <span className="ll-acts" onClick={(e) => e.stopPropagation()}>
                        <button className="ll-act" title="Editar" onClick={() => edit(l)}><Pencil size={14} /> Editar</button>
                        <button className="ll-act" title="Duplicar" onClick={() => saveMyLesson(duplicate(l))}><Copy size={14} /></button>
                        <button className="ll-act" title={`Exportar arquivo .${LESSON_EXT}`} onClick={() => exportFile(l)}><Download size={14} /></button>
                        <button className="ll-act" title="Excluir" onClick={() => setConfirmDel(l.id)}><Trash2 size={14} /></button>
                      </span>
                    )} />
                  ))}
                </div>
              ) : (
                <div className="ll-empty-mine">
                  <Pencil size={26} />
                  <h4>Monte suas próprias aulas</h4>
                  <p>
                    Crie uma aula do zero ou duplique uma do banco. Em cada passo você escreve o texto com fórmulas,
                    captura o que está na tela de qualquer aba (um gráfico, uma construção, um sólido) e adiciona
                    exercícios do app ou questões suas, com números sorteados e correção automática.
                  </p>
                </div>
              )}
            </section>
          )}

          {tab === "listas" && (
            <section>
              <p className="ll-help">
                Cada lista sorteia 8 exercícios com números novos. Os alunos respondem e o app confere na hora,
                aceitando vírgula decimal, frações, raízes (√) e π.
              </p>
              <div className="ll-grid">
                {LISTS.map((d: ListDef) => {
                  const Icon = AREA_ICON[d.area];
                  return (
                    <button key={d.id} className={`ll-card area-${d.area}`} onClick={() => begin(buildList(d))}>
                      <span className="ll-card-title"><Icon size={15} /> {d.title}</span>
                      <span className="ll-card-sub">{d.summary}</span>
                      <span className="ll-card-meta"><Dices size={13} /> 8 exercícios sorteados</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>}
      </div>
    </div>
  );
}

function LessonCard({ l, onOpen, actions }: { l: Lesson; onOpen: () => void; actions: React.ReactNode }) {
  const ex = countExercises(l);
  const Icon = AREA_ICON[l.area];
  return (
    <div className={`ll-card area-${l.area}`} role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => e.key === "Enter" && onOpen()}>
      <span className="ll-card-title"><Icon size={15} /> {l.title}</span>
      {l.summary && <span className="ll-card-sub">{l.summary}</span>}
      <span className="ll-card-meta">
        {l.level === "vestibular" && <span className="ll-badge"><Trophy size={11} /> Vestibular</span>}
        {gradeText(l.grades) && <span>{gradeText(l.grades)}</span>}
        <span>{l.steps.length} passos · {ex} {ex === 1 ? "exercício" : "exercícios"}</span>
      </span>
      {!!l.bncc?.length && (
        <span className="ll-bncc">{l.bncc.map((c) => <span key={c} title={skillText(c)}>{c}</span>)}</span>
      )}
      <span className="ll-card-foot">
        <span className="ll-play"><Play size={13} /> Apresentar</span>
        {actions}
      </span>
    </div>
  );
}
