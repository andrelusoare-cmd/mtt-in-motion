import { Check, ChevronDown, Clapperboard, Copy, Download, FileDown, FileText, FolderOpen, Image as ImageIcon, Save, X } from "lucide-react";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Popover } from "../components/Popover";
import { decodeFile, DocumentRegistry, encodeFile, FILE_EXT, MODULE_NAMES, type DocumentHandler, type ImageOptions, type ModuleId } from "./documents";
import { renderPng, renderSvg } from "./exportImage";
import { EXPORT_STYLES, type ExportStyle } from "./exportStyles";
import { copyImage, openText, saveAs, writeTo, type FileFilter, type FileTarget } from "./fileio";
import { VideoRecorder } from "./video/VideoRecorder";
import "./shell.css";

const MTT_FILTER: FileFilter = { name: "Construção do MTT in Motion", extensions: [FILE_EXT], mime: "application/json" };
const PNG_FILTER: FileFilter = { name: "Imagem PNG", extensions: ["png"], mime: "image/png" };
const SVG_FILTER: FileFilter = { name: "Imagem vetorial SVG", extensions: ["svg"], mime: "image/svg+xml" };

interface OpenFile {
  name: string;
  target: FileTarget;
  /** Conteúdo no momento em que foi salvo/aberto, para saber se há alterações. */
  snapshot: string;
}

type Toast = { text: string; error?: boolean } | null;

const stripExt = (name: string) => name.replace(/\.[^.]+$/, "");

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function FileMenu({ active, onActivate }: { active: ModuleId; onActivate: (id: ModuleId) => void }) {
  const [videoOpen, setVideoOpen] = useState(false);
  const registry = useContext(DocumentRegistry);
  const [open, setOpen] = useState(false);
  // Arquivo aberto em cada aba (e em cada laboratório da aba Sólidos)
  const [files, setFiles] = useState<Record<string, OpenFile>>({});
  const [variant, setVariant] = useState("");
  const [dirty, setDirty] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const toastTimer = useRef(0);

  const doc = useCallback((id: ModuleId = active): DocumentHandler | null => registry.get(id)?.current ?? null, [registry, active]);
  const keyOf = (id: ModuleId) => `${id}:${registry.get(id)?.current?.variant?.() ?? ""}`;
  const activeKey = `${active}:${variant}`;
  const current = files[activeKey];

  // Acompanha a troca de laboratório (o arquivo mostrado muda junto)
  useEffect(() => {
    const read = () => setVariant(registry.get(active)?.current?.variant?.() ?? "");
    read();
    const id = window.setInterval(read, 300);
    return () => clearInterval(id);
  }, [registry, active]);

  const notify = useCallback((t: Toast) => {
    setToast(t);
    clearTimeout(toastTimer.current);
    if (t) toastTimer.current = window.setTimeout(() => setToast(null), t.error ? 6000 : 3000);
  }, []);

  const snapshotOf = (d: DocumentHandler) => JSON.stringify(d.serialize());

  /** Documento da aba atual, ou um aviso se essa aba ainda não salva nem exporta. */
  const activeDoc = () => {
    const d = doc();
    if (!d) notify({ text: `A aba ${MODULE_NAMES[active]} ainda não pode ser salva nem exportada.`, error: true });
    else if (d.unavailable) { notify({ text: d.unavailable, error: true }); return null; }
    return d;
  };

  // Marca o arquivo como alterado (bolinha ao lado do nome)
  useEffect(() => {
    setDirty(false);
    if (!current) return;
    const check = () => { const d = doc(); if (d) setDirty(snapshotOf(d) !== current.snapshot); };
    check();
    const id = window.setInterval(check, 1200);
    return () => clearInterval(id);
  }, [current, doc]);

  const save = async (forceDialog: boolean) => {
    setOpen(false);
    const d = activeDoc();
    if (!d) return;
    const data = d.serialize();
    const text = encodeFile(active, data);
    try {
      let name: string, target: FileTarget;
      if (current && !forceDialog && current.target.kind !== "download") {
        await writeTo(current.target, text);
        ({ name, target } = current);
      } else {
        const saved = await saveAs(current ? stripExt(current.name) : d.suggestedName(), text, MTT_FILTER);
        if (!saved) return;
        ({ name, target } = saved);
      }
      setFiles((f) => ({ ...f, [keyOf(active)]: { name, target, snapshot: JSON.stringify(data) } }));
      notify({ text: target.kind === "download" ? `Arquivo ${name} baixado.` : `Salvo em ${name}` });
    } catch (e) {
      notify({ text: `Não foi possível salvar: ${errorText(e)}`, error: true });
    }
  };

  const openFile = async () => {
    setOpen(false);
    try {
      const res = await openText(MTT_FILTER);
      if (!res) return;
      const file = decodeFile(res.text);
      const d = doc(file.module);
      if (!d) throw new Error("Módulo indisponível.");
      d.load(file.data);
      onActivate(file.module);
      // Guarda o estado já normalizado pelo módulo, depois que ele for renderizado
      setTimeout(() => {
        const fresh = doc(file.module) ?? d; // o handler do render novo, que já enxerga o estado carregado
        setFiles((f) => ({ ...f, [keyOf(file.module)]: { name: res.name, target: res.target, snapshot: snapshotOf(fresh) } }));
      }, 80);
      notify({ text: file.module === active ? `Aberto: ${res.name}` : `Aberto em ${MODULE_NAMES[file.module]}: ${res.name}` });
    } catch (e) {
      notify({ text: errorText(e), error: true });
    }
  };

  const quickCopy = async () => {
    setOpen(false);
    const d = activeDoc();
    if (!d) return;
    try {
      await copyImage(await renderPng(d, { style: "claro", scale: 2, legend: !!d.hasLegend, points: false }));
      notify({ text: "Imagem copiada (fundo branco). Cole com Ctrl+V no Word ou no PowerPoint." });
    } catch (e) {
      notify({ text: `Não foi possível copiar: ${errorText(e)}`, error: true });
    }
  };

  // Atalhos de teclado
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyRef.current = (e: KeyboardEvent) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "s") { e.preventDefault(); void save(e.shiftKey); }
    else if (k === "o") { e.preventDefault(); void openFile(); }
    else if (k === "e") { e.preventDefault(); setOpen(false); if (activeDoc()) setExporting(true); }
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  return (
    <>
      <div className="anchor file-menu">
        <button className={`btn ghost ${open ? "on" : ""}`} onClick={() => setOpen((o) => !o)}>
          <FileText size={15} /> Arquivo <ChevronDown size={14} />
        </button>
        <Popover open={open} onClose={() => setOpen(false)} align="left" className="file-popover">
          <button className="menu-item" onClick={openFile}><FolderOpen size={15} /> Abrir… <kbd>Ctrl+O</kbd></button>
          <button className="menu-item" onClick={() => save(false)}><Save size={15} /> Salvar <kbd>Ctrl+S</kbd></button>
          <button className="menu-item" onClick={() => save(true)}><FileDown size={15} /> Salvar como… <kbd>Ctrl+Shift+S</kbd></button>
          <div className="menu-sep" />
          <button className="menu-item" onClick={() => { setOpen(false); if (activeDoc()) setExporting(true); }}><ImageIcon size={15} /> Exportar imagem… <kbd>Ctrl+E</kbd></button>
          <button className="menu-item" onClick={quickCopy}><Copy size={15} /> Copiar imagem</button>
          <div className="menu-sep" />
          <button className="menu-item" onClick={() => { setOpen(false); setVideoOpen(true); }}>
            <Clapperboard size={15} /> Gravar vídeo vertical… <kbd>Reels · Shorts</kbd>
          </button>
        </Popover>
      </div>
      {current && (
        <span className="file-chip" title={current.target.kind === "path" ? current.target.path : current.name}>
          {stripExt(current.name)}
          {dirty && <span className="file-dirty" title="Alterações não salvas" />}
        </span>
      )}
      {exporting && doc() && (
        <ExportDialog
          doc={doc()!}
          baseName={current ? stripExt(current.name) : doc()!.suggestedName()}
          onClose={() => setExporting(false)}
          notify={notify}
        />
      )}
      <VideoRecorder active={active} open={videoOpen} onOpen={() => setVideoOpen(true)} onClose={() => setVideoOpen(false)} notify={notify} />
      {toast && (
        <div className={`toast ${toast.error ? "error" : ""}`} role="status">
          {toast.error ? <X size={15} /> : <Check size={15} />} {toast.text}
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Janela de exportação                                                */
/* ------------------------------------------------------------------ */

const SCALES = [
  { value: 1, label: "Normal" },
  { value: 2, label: "Alta" },
  { value: 4, label: "Para impressão" },
];

function ExportDialog({ doc, baseName, onClose, notify }: {
  doc: DocumentHandler; baseName: string; onClose: () => void; notify: (t: Toast) => void;
}) {
  const [style, setStyle] = useState<ExportStyle>("claro");
  const [scale, setScale] = useState(2);
  const [legend, setLegend] = useState(true);
  const [points, setPoints] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const opts: ImageOptions = { style, scale, legend: legend && !!doc.hasLegend, points: points && !!doc.hasPoints };
  const size = doc.imageSize();
  const canSvg = !!doc.paint;

  useEffect(() => {
    let url: string | null = null, cancelled = false;
    renderPng(doc, { ...opts, scale: 1 }).then((b) => {
      if (cancelled) return;
      url = URL.createObjectURL(b);
      setPreview(url);
    }).catch(() => setPreview(null));
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [style, legend, points]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const run = async (what: "png" | "svg" | "copy") => {
    setBusy(true);
    try {
      if (what === "copy") {
        await copyImage(await renderPng(doc, opts));
        notify({ text: "Imagem copiada. Cole com Ctrl+V no Word, no PowerPoint ou no quadro digital." });
      } else {
        const data = what === "png" ? await renderPng(doc, opts) : renderSvg(doc, opts);
        const saved = await saveAs(baseName, data, what === "png" ? PNG_FILTER : SVG_FILTER);
        if (!saved) { setBusy(false); return; }
        notify({ text: saved.target.kind === "download" ? `Imagem ${saved.name} baixada.` : `Imagem salva em ${saved.name}` });
      }
      onClose();
    } catch (e) {
      notify({ text: `Não foi possível exportar: ${errorText(e)}`, error: true });
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal export-modal" role="dialog" aria-label="Exportar imagem">
        <div className="modal-head">
          <h2>Exportar imagem</h2>
          <button className="icon-btn" title="Fechar" onClick={onClose}><X size={17} /></button>
        </div>
        <div className="export-body">
          <div className={`export-preview ${style === "tela" ? "dark" : ""}`}>
            {preview ? <img src={preview} alt="Prévia da imagem" /> : <span className="muted">Gerando prévia…</span>}
          </div>
          <div className="export-opts">
            <div className="menu-label">Cores</div>
            <div className="export-choices">
              {EXPORT_STYLES.map((s) => (
                <button key={s.id} className={`export-choice ${style === s.id ? "on" : ""}`} onClick={() => setStyle(s.id)}>
                  <span className={`export-swatch ${s.id}`} />
                  <span><b>{s.label}</b><small>{s.hint}</small></span>
                </button>
              ))}
            </div>

            <div className="menu-label">Resolução (PNG)</div>
            <div className="seg export-seg">
              {SCALES.map((s) => (
                <button key={s.value} className={scale === s.value ? "on" : ""} onClick={() => setScale(s.value)}>{s.label}</button>
              ))}
            </div>
            <div className="export-size">{Math.round(size.width * scale)} × {Math.round(size.height * scale)} pixels</div>

            {doc.hasLegend && (
              <label className="export-check">
                <input type="checkbox" checked={legend} onChange={(e) => setLegend(e.target.checked)} />
                Incluir as expressões na imagem
              </label>
            )}
            {doc.hasPoints && (
              <label className="export-check">
                <input type="checkbox" checked={points} onChange={(e) => setPoints(e.target.checked)} />
                Marcar raízes, vértice e interseções
              </label>
            )}
            {!canSvg && <p className="export-note">A cena 3D é exportada só como PNG. Use a resolução "Para impressão" para provas.</p>}
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn ghost" disabled={busy} onClick={() => run("copy")}><Copy size={15} /> Copiar</button>
          <span className="sep" />
          {canSvg && <button className="btn" disabled={busy} onClick={() => run("svg")}><Download size={15} /> Salvar SVG</button>}
          <button className="btn primary" disabled={busy} onClick={() => run("png")}><Download size={15} /> Salvar PNG</button>
        </div>
      </div>
    </div>
  );
}
