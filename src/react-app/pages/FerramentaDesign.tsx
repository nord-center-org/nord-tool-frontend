import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useObra } from "@/react-app/hooks/useObra";
import { designVazio, type Design } from "@/react-app/utils/design";
import { armazenamentoDesignLocal } from "@/react-app/utils/designLocal";

const EditorDesign = lazy(() => import("@/react-app/components/design/EditorDesign"));

const carregando = <p className="flex items-center gap-2 p-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Abrindo o editor…</p>;

/** FUNC-07: o editor livre de design como ferramenta própria; rascunho e imagens ficam neste aparelho. */
export default function FerramentaDesign() {
  const { usuario } = useAuth();
  if (!usuario) return carregando;
  if (!Number.isSafeInteger(usuario.id) || usuario.id <= 0) {
    return <p role="alert" className="p-6 text-sm text-red-700">Não foi possível identificar a conta para abrir o Design livre.</p>;
  }
  // Ao trocar de conta, descarta o editor e URLs de imagem da conta anterior.
  return <DesignDaConta key={usuario.id} idUsuario={usuario.id} />;
}

function DesignDaConta({ idUsuario }: { idUsuario: number }) {
  const navegar = useNavigate();
  const { obra } = useObra();
  const local = useMemo(() => armazenamentoDesignLocal(idUsuario), [idUsuario]);
  const [inicial, setInicial] = useState<Design | null>(null);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let vivo = true;
    local.lerRascunho()
      .then(d => { if (vivo) setInicial(d ?? designVazio()); })
      .catch(() => { if (vivo) setErro(true); });
    return () => { vivo = false; };
  }, [local, tentativa]);

  if (erro) return (
    <div className="space-y-3 p-6 text-sm">
      <p role="alert" className="text-red-700">Não foi possível abrir o rascunho desta conta neste aparelho.</p>
      <button type="button" className="rounded-lg border border-slate-300 px-3 py-2 font-semibold"
        onClick={() => { setErro(false); setTentativa(n => n + 1); }}>Tentar de novo</button>
    </div>
  );
  if (!inicial) return carregando;
  return (
    <Suspense fallback={carregando}>
      <EditorDesign
        titulo="Design livre"
        inicial={inicial}
        campos={{ obra: obra?.nmObra ?? null, data: new Date().toLocaleDateString("pt-BR") }}
        carregarImagem={local.lerImagem}
        enviarImagem={local.guardarImagem}
        imagensEnviadas={local.listarImagens}
        rotuloSalvar="Guardar rascunho"
        mensagemSalvo="Rascunho salvo neste aparelho"
        onSalvar={local.guardarRascunho}
        onFechar={() => navegar("/")}
      />
    </Suspense>
  );
}
