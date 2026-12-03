import { Suspense, lazy, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Loader2 } from "lucide-react";
import { useObra } from "@/react-app/hooks/useObra";
import { designVazio, type Design } from "@/react-app/utils/design";
import { guardarImagemLocal, guardarRascunho, imagensLocais, lerImagemLocal, lerRascunho } from "@/react-app/utils/designLocal";

const EditorDesign = lazy(() => import("@/react-app/components/design/EditorDesign"));

const carregando = <p className="flex items-center gap-2 p-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Abrindo o editor…</p>;

/** FUNC-07: o editor livre de design como ferramenta própria; rascunho e imagens ficam neste aparelho. */
export default function FerramentaDesign() {
  const navegar = useNavigate();
  const { obra } = useObra();
  const [inicial, setInicial] = useState<Design | null>(null);

  useEffect(() => {
    let vivo = true;
    lerRascunho().catch(() => null).then(d => { if (vivo) setInicial(d ?? designVazio()); });
    return () => { vivo = false; };
  }, []);

  if (!inicial) return carregando;
  return (
    <Suspense fallback={carregando}>
      <EditorDesign
        titulo="Design livre"
        inicial={inicial}
        campos={{ obra: obra?.nmObra ?? null, data: new Date().toLocaleDateString("pt-BR") }}
        carregarImagem={lerImagemLocal}
        enviarImagem={guardarImagemLocal}
        imagensEnviadas={imagensLocais}
        rotuloSalvar="Guardar rascunho"
        onSalvar={guardarRascunho}
        onFechar={() => navegar("/")}
      />
    </Suspense>
  );
}
