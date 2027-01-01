import { useEffect, useState } from "react";
import { Loader2, Trash2, WifiOff } from "lucide-react";

import { cachesDeAbertura, limparAbertura } from "@/react-app/utils/aberturaOffline";

/** Configurações → Uso sem internet: explica o que fica guardado e deixa limpar (SPEC-40 E115, parte 2). */
export default function AberturaOfflineConfig() {
  const [guardado, setGuardado] = useState<boolean | null>(null);
  const [limpando, setLimpando] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    let vivo = true;
    cachesDeAbertura().then(n => { if (vivo) setGuardado(n.length > 0); }).catch(() => { if (vivo) setGuardado(false); });
    return () => { vivo = false; };
  }, []);

  const limpar = async () => {
    setLimpando(true); setAviso("");
    try {
      await limparAbertura();
      setGuardado(false);
      setAviso("Pronto. Na próxima vez que abrir com internet, o NordTool guarda a versão nova.");
    } catch { setAviso("Não foi possível limpar agora. Tente de novo."); } finally { setLimpando(false); }
  };

  return (
    <section className="rounded-2xl border border-slate-200 p-5 shadow-sm" aria-labelledby="config-uso-sem-internet">
      <h3 id="config-uso-sem-internet" className="flex items-center gap-2 font-bold text-slate-800"><WifiOff className="h-4 w-4" aria-hidden /> Uso sem internet</h3>
      <p className="mt-1 text-sm text-slate-600">
        O NordTool guarda a tela de abertura e as telas que você já abriu, para abrir mesmo sem internet. Os dados das obras não ficam guardados, e sem internet as mudanças não são gravadas.
      </p>
      <p className="mt-2 text-xs text-slate-500" role="status">
        {guardado === null ? "Conferindo…" : guardado ? "Há uma cópia guardada neste aparelho." : "Nada guardado neste aparelho ainda."}
      </p>
      <button type="button" onClick={limpar} disabled={limpando || guardado === false}
        className="mt-3 inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
        {limpando ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Trash2 className="h-4 w-4" aria-hidden />}
        Limpar o que ficou guardado
      </button>
      {aviso && <p className="mt-2 text-xs text-slate-600" role="status">{aviso}</p>}
    </section>
  );
}
