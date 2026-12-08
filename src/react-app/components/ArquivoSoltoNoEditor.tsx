import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@/react-app/hooks/useAuth";
import { podeAbrirRota } from "@/react-app/utils/sessao";
import { arrasteTemArquivos, passarArquivoAoEditor, rotaDoArquivo } from "@/react-app/utils/soltarNoEditor";

export default function ArquivoSoltoNoEditor() {
  const { autenticado, usuario } = useAuth();
  const navegar = useNavigate();
  const { pathname } = useLocation();
  const [aviso, setAviso] = useState("");
  const temporizador = useRef<number>(0);
  useEffect(() => {
    function avisar(texto: string) {
      setAviso(texto);
      window.clearTimeout(temporizador.current);
      if (texto) temporizador.current = window.setTimeout(() => setAviso(""), 6_000);
    }
    function sobre(evento: DragEvent) {
      if (!evento.defaultPrevented && evento.dataTransfer && arrasteTemArquivos(evento.dataTransfer)) {
        evento.preventDefault();
        evento.dataTransfer.dropEffect = autenticado ? "copy" : "none";
      }
    }
    function soltar(evento: DragEvent) {
      const dados = evento.dataTransfer;
      // Zonas de importação específicas e seletores nativos têm precedência.
      if (evento.defaultPrevented || !dados || !arrasteTemArquivos(dados)) return;
      if (evento.target instanceof HTMLInputElement && evento.target.type === "file") return;
      evento.preventDefault();
      if (!autenticado) return;
      if (dados.files.length !== 1) {
        avisar(dados.files.length ? "Solte um arquivo por vez para abrir no editor." : "Escolha um arquivo do seu aparelho.");
        return;
      }
      const arquivo = dados.files[0];
      const rota = rotaDoArquivo(arquivo);
      if (!rota) { avisar("Solte um PDF, uma imagem, um vídeo ou um áudio compatível."); return; }
      if (!podeAbrirRota(usuario?.permissoes, rota)) { avisar("Seu perfil não tem acesso a este editor."); return; }
      avisar("");
      const id = passarArquivoAoEditor(rota, arquivo);
      void navegar(rota, { replace: pathname === rota, state: { arquivoSoltoEditor: id } });
    }
    // React trata seus onDrop primeiro, na raiz. A janela só recebe o restante.
    window.addEventListener("dragover", sobre);
    window.addEventListener("drop", soltar);
    return () => {
      window.removeEventListener("dragover", sobre);
      window.removeEventListener("drop", soltar);
      window.clearTimeout(temporizador.current);
    };
  }, [autenticado, navegar, pathname, usuario?.permissoes]);

  return aviso ? <p role="status" className="pointer-events-none fixed inset-x-4 bottom-20 z-[120] mx-auto w-fit max-w-[calc(100vw-2rem)] rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-lg">{aviso}</p> : null;
}