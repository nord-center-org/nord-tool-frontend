import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { ENDERECO_APK, infoDoApp, precisaReinstalar } from "@/react-app/utils/appAndroid";

const CHAVE_ADIADO = "nt-aviso-reinstalar-app-adiado";

/** Faixa no topo do app Android anterior ao 16.0: a atualização automática não passa, é preciso reinstalar uma vez. */
export default function AvisoReinstalarApp() {
  const [info] = useState(() => infoDoApp(typeof navigator === "undefined" ? undefined : navigator.userAgent));
  const [publicada, setPublicada] = useState<number | null>(null);
  const [adiado, setAdiado] = useState(() => {
    try { return sessionStorage.getItem(CHAVE_ADIADO) === "1"; } catch { return false; }
  });

  useEffect(() => {
    if (!info) return;
    fetch(`/app/versao.json?t=${Date.now()}`, { cache: "no-store" })
      .then(r => (r.ok ? r.json() : null))
      .then((v: { versionCode?: number } | null) => { if (v && typeof v.versionCode === "number") setPublicada(v.versionCode); })
      .catch(() => undefined);
  }, [info]);

  if (adiado || !precisaReinstalar(info, publicada)) return null;

  const adiar = () => {
    try { sessionStorage.setItem(CHAVE_ADIADO, "1"); } catch { /* sem armazenamento: some só nesta tela */ }
    setAdiado(true);
  };

  return (
    <section role="alert" aria-labelledby="aviso-reinstalar-app" className="relative mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 pr-12 text-amber-900 shadow-sm">
      <h2 id="aviso-reinstalar-app" className="text-base font-bold">Instale o app de novo, uma única vez</h2>
      <p className="mt-1 text-sm">
        A versão nova do app não atualiza por cima desta. Baixe o app novo, desinstale este (segure o ícone do NordTool e toque em
        "Desinstalar") e instale o arquivo baixado. Seus dados ficam na conta: é só entrar de novo. Depois disso, as atualizações voltam a ser automáticas.
      </p>
      <a href={ENDERECO_APK} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white hover:bg-amber-700">
        <Download className="h-4 w-4" />Baixar o app novo
      </a>
      <button type="button" onClick={adiar} aria-label="Lembrar depois" title="Lembrar depois"
        className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-xl text-amber-800 hover:bg-amber-100">
        <X className="h-5 w-5" />
      </button>
    </section>
  );
}
