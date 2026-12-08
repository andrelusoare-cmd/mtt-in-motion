/**
 * Salvar/abrir/exportar dentro da aba Sólidos: cada laboratório registra seu próprio documento
 * e a aba escolhe o do laboratório que está aberto.
 */
import { createContext, type RefObject } from "react";
import { useRegisteredDocument, type DocumentHandler } from "../../../shell/documents";
import { styleBackground, type ExportStyle } from "../../../shell/exportStyles";
import { readView, type SavedView } from "../../../shell/sceneExport";
import type { LabScene } from "./LabScene";
import type { LabId } from "./LabSwitcher";

export const LabDocuments = createContext<Map<LabId, RefObject<DocumentHandler>>>(new Map());

export function useLabDocument(id: LabId, handler: DocumentHandler) {
  useRegisteredDocument(LabDocuments, id, handler);
}

/** Partes comuns a todos os laboratórios: tamanho da imagem, foto da cena e câmera. */
export function labSceneDoc(scene: LabScene | null, host: HTMLElement | null) {
  return {
    imageSize: () => ({ width: host?.clientWidth ?? 1, height: host?.clientHeight ?? 1 }),
    renderCanvas: (o: { scale: number; style: ExportStyle }) => {
      if (!scene) throw new Error("A cena ainda não está pronta.");
      return scene.snapshot(o.scale, o.style, styleBackground(o.style));
    },
    camera: (): SavedView | null => scene?.getCamera() ?? null,
    restoreCamera: (v: unknown) => {
      const view = readView(v);
      if (view && scene) scene.setCamera(view);
    },
  };
}
