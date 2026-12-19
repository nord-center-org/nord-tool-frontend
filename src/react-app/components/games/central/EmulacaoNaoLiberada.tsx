import { useEffect, useState } from "react";
import { useAuth } from "@/react-app/hooks/useAuth";
import { Lock } from "lucide-react";
import { Link } from "react-router";

export default function EmulacaoNaoLiberada() {
  const { revalidarPermissoes, usuario } = useAuth();
  const [tentativa, setTentativa] = useState(0);
  const [resultado, setResultado] = useState<{ chave: string; falhou: boolean }>();
  const chave = usuario ? `${usuario.id}:${tentativa}` : "";
  useEffect(() => {
    if (!chave) return;
    let ativo = true;
    const terminar = (falhou: boolean) => { if (ativo) setResultado({ chave, falhou }); };
    void revalidarPermissoes().then(() => terminar(false), () => terminar(true));
    return () => { ativo = false; };
  }, [chave, revalidarPermissoes]);

  if (chave && resultado?.chave !== chave) {
    return <p role="status" className="text-sm text-slate-300">Verificando acesso à emulação…</p>;
  }
  if (resultado?.chave === chave && resultado.falhou) {
    return <div className="space-y-1 text-sm text-slate-300">
      <p role="status">Não foi possível verificar o acesso à emulação.</p>
      <button type="button" className="min-h-11 font-bold text-cyan-200 underline" onClick={() => setTentativa(n => n + 1)}>Tentar novamente</button>
    </div>;
  }
  return <section aria-label="Emulação não liberada" className="flex items-start gap-3 rounded-2xl border border-cyan-300/25 bg-slate-950/80 p-4 text-white">
    <Lock className="mt-0.5 size-5 shrink-0 text-cyan-300" aria-hidden />
    <div className="min-w-0 space-y-1">
      <h3 className="font-black">Emulação não liberada</h3>
      <p className="text-sm text-slate-300">Peça a liberação à administração do NordTool. Você ainda pode jogar os jogos do Nord.</p>
      <Link to="/sac" className="inline-flex min-h-11 items-center rounded-sm text-sm font-bold text-cyan-200 underline focus-visible:outline focus-visible:outline-2">Abrir Ajuda</Link>
    </div>
  </section>;
}
