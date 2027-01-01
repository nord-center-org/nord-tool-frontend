import { useEffect, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";

import { FRASE, TEMPO_VOLTOU_MS, mudarConexao, type EstadoConexao } from "@/react-app/utils/conexao";

/** Faixa no topo quando a internet cai e, por alguns segundos, quando ela volta (SPEC-40 E115, parte 1). */
export default function AvisoConexao() {
  const [estado, setEstado] = useState<EstadoConexao>(() => (typeof navigator !== "undefined" && navigator.onLine === false ? "offline" : "online"));

  useEffect(() => {
    const caiu = () => setEstado(e => mudarConexao(e, "offline"));
    const voltou = () => setEstado(e => mudarConexao(e, "online"));
    window.addEventListener("offline", caiu);
    window.addEventListener("online", voltou);
    return () => { window.removeEventListener("offline", caiu); window.removeEventListener("online", voltou); };
  }, []);

  useEffect(() => {
    if (estado !== "voltou") return;
    const t = window.setTimeout(() => setEstado(e => mudarConexao(e, "tempo")), TEMPO_VOLTOU_MS);
    return () => window.clearTimeout(t);
  }, [estado]);

  if (estado === "online") return null;
  const off = estado === "offline";
  return (
    <div role={off ? "alert" : "status"} className={`sticky top-0 z-50 flex items-center gap-2 px-4 py-2 text-xs font-bold ${off ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-900"}`}>
      {off ? <WifiOff className="h-4 w-4 shrink-0" aria-hidden /> : <Wifi className="h-4 w-4 shrink-0" aria-hidden />}
      {FRASE[estado]}
    </div>
  );
}
