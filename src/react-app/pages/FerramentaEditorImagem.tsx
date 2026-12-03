import { Suspense, lazy } from "react";
import { useNavigate } from "react-router";
import { Loader2 } from "lucide-react";

const EditorImagem = lazy(() => import("@/react-app/components/imagem/EditorImagem"));

/** FUNC-11: o editor de imagens como ferramenta própria (abrir uma imagem do aparelho, editar e baixar). */
export default function FerramentaEditorImagem() {
  const navegar = useNavigate();
  return (
    <div className="mx-auto max-w-[1600px]">
      <Suspense fallback={<p className="flex items-center gap-2 p-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Abrindo o editor…</p>}>
        <EditorImagem titulo="Editor de imagem" onFechar={() => navegar("/")} />
      </Suspense>
    </div>
  );
}
