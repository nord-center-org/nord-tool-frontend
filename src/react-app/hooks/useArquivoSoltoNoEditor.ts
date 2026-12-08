import { useEffect } from "react";
import { useLocation } from "react-router";
import { receberArquivoDoEditor, type RotaEdicao } from "@/react-app/utils/soltarNoEditor";

export function useArquivoSoltoNoEditor(rota: RotaEdicao, abrir: (arquivo: File) => void) {
  const location = useLocation();
  const id = (location.state as { arquivoSoltoEditor?: unknown } | null)?.arquivoSoltoEditor;
  useEffect(() => {
    const arquivo = receberArquivoDoEditor(rota, id);
    if (arquivo) abrir(arquivo);
  }, [abrir, id, rota]);
}