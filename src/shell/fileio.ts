/**
 * Leitura e gravação de arquivos.
 * No app desktop (Tauri) usa as janelas nativas de "Salvar como" / "Abrir" do sistema;
 * no navegador (npm run dev) usa a File System Access API quando existe, ou um download comum.
 */
import { isTauri } from "@tauri-apps/api/core";

export interface FileFilter {
  name: string;
  extensions: string[];
  mime: string;
}

/** Onde o arquivo foi gravado: caminho no desktop, ou o "handle" do navegador. */
export type FileTarget = { kind: "path"; path: string } | { kind: "handle"; handle: FileSystemFileHandle } | { kind: "download" };

export interface SavedFile {
  name: string;
  target: FileTarget;
}

type Data = string | Blob;

const baseName = (p: string) => p.split(/[\\/]/).pop() ?? p;

const withExt = (name: string, ext: string) => (name.toLowerCase().endsWith("." + ext) ? name : `${name}.${ext}`);

async function toBytes(data: Data): Promise<Uint8Array> {
  return typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(await data.arrayBuffer());
}

interface FsPickerWindow {
  showSaveFilePicker?: (o: unknown) => Promise<FileSystemFileHandle>;
  showOpenFilePicker?: (o: unknown) => Promise<FileSystemFileHandle[]>;
}
const picker = () => window as unknown as FsPickerWindow;

const pickerTypes = (f: FileFilter) => [{ description: f.name, accept: { [f.mime]: f.extensions.map((e) => "." + e) } }];

/** Pergunta onde salvar e grava. Devolve `null` se a pessoa cancelar. */
export async function saveAs(suggestedName: string, data: Data, filter: FileFilter): Promise<SavedFile | null> {
  const name = withExt(suggestedName, filter.extensions[0]);
  if (isTauri()) {
    const { save } = await import("@tauri-apps/plugin-dialog");
    const path = await save({ defaultPath: name, filters: [{ name: filter.name, extensions: filter.extensions }] });
    if (!path) return null;
    const target: FileTarget = { kind: "path", path };
    await writeTo(target, data);
    return { name: baseName(path), target };
  }
  const w = picker();
  if (w.showSaveFilePicker) {
    let handle: FileSystemFileHandle;
    try {
      handle = await w.showSaveFilePicker({ suggestedName: name, types: pickerTypes(filter) });
    } catch (e) {
      if ((e as DOMException)?.name === "AbortError") return null;
      throw e;
    }
    const target: FileTarget = { kind: "handle", handle };
    await writeTo(target, data);
    return { name: handle.name, target };
  }
  download(name, data, filter.mime);
  return { name, target: { kind: "download" } };
}

/** Grava de novo no mesmo lugar (Ctrl+S). */
export async function writeTo(target: FileTarget, data: Data, nameForDownload = "arquivo", mime = "application/octet-stream") {
  if (target.kind === "path") {
    const fs = await import("@tauri-apps/plugin-fs");
    if (typeof data === "string") await fs.writeTextFile(target.path, data);
    else await fs.writeFile(target.path, await toBytes(data));
  } else if (target.kind === "handle") {
    const ws = await target.handle.createWritable();
    await ws.write(data);
    await ws.close();
  } else {
    download(nameForDownload, data, mime);
  }
}

function download(name: string, data: Data, mime: string) {
  const blob = typeof data === "string" ? new Blob([data], { type: mime }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Pergunta qual arquivo abrir e devolve o texto. `null` se cancelar. */
export async function openText(filter: FileFilter): Promise<{ name: string; text: string; target: FileTarget } | null> {
  if (isTauri()) {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const path = await open({ multiple: false, directory: false, filters: [{ name: filter.name, extensions: filter.extensions }] });
    if (!path || Array.isArray(path)) return null;
    const { readTextFile } = await import("@tauri-apps/plugin-fs");
    return { name: baseName(path), text: await readTextFile(path), target: { kind: "path", path } };
  }
  const w = picker();
  if (w.showOpenFilePicker) {
    try {
      const [handle] = await w.showOpenFilePicker({ types: pickerTypes(filter), multiple: false });
      const file = await handle.getFile();
      return { name: file.name, text: await file.text(), target: { kind: "handle", handle } };
    } catch (e) {
      if ((e as DOMException)?.name === "AbortError") return null;
      throw e;
    }
  }
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = filter.extensions.map((e) => "." + e).join(",");
    input.onchange = async () => {
      const file = input.files?.[0];
      resolve(file ? { name: file.name, text: await file.text(), target: { kind: "download" } } : null);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

/** Copia uma imagem PNG para a área de transferência (para colar no Word, PowerPoint...). */
export async function copyImage(png: Blob) {
  await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
}
