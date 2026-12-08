import { Suspense, lazy, useState } from "react";
import { useArquivoSoltoNoEditor } from "@/react-app/hooks/useArquivoSoltoNoEditor";
import { ROTAS_EDICAO } from "@/react-app/utils/soltarNoEditor";
import { useNavigate } from "react-router";
import { Loader2 } from "lucide-react";

const EditorImagem = lazy(() => import("@/react-app/components/imagem/EditorImagem"));

/** FUNC-11: o editor de imagens como ferramenta própria (abrir uma imagem do aparelho, editar e baixar). */
export default function FerramentaEditorImagem() {
  const navegar = useNavigate();
  const [entrada, setEntrada] = useState<{ arquivo: File; chave: number } | null>(null);
  useArquivoSoltoNoEditor(ROTAS_EDICAO.imagem, arquivo => setEntrada(anterior => ({ arquivo, chave: (anterior?.chave ?? 0) + 1 })));
  return (
    <div className="mx-auto max-w-[1600px]">
      <Suspense fallback={<p className="flex items-center gap-2 p-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Abrindo o editor…</p>}>
        <EditorImagem key={entrada?.chave ?? 0} arquivoInicial={entrada?.arquivo} titulo="Editor de imagem" onFechar={() => navegar("/")} />
      </Suspense>
    </div>
  );
}
