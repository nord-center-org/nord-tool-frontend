import type { JogadorSala } from "@/react-app/utils/games/sala";
import { LIMITE_AVISO_MS, textoLatencia, type Leitura } from "../rede/latencia";

export default function LatenciasSala({ latencias, jogadores }: { latencias: readonly Leitura[]; jogadores: readonly JogadorSala[] }) {
  if (!latencias.length) return null;
  return <div className="space-y-1 rounded-lg bg-white/5 p-2">
    <p className="text-xs text-white/60">Ida e volta pela sala (WebSocket)</p>
    <ul className="space-y-1 text-xs" aria-label="Latência por celular">{latencias.map(l =>
      <li key={l.vaga} className={l.estado === "sem-resposta" || (l.mediaMs ?? 0) > LIMITE_AVISO_MS ? "text-amber-200" : "text-white/70"}>{textoLatencia(l, jogadores.find(j => j.vaga === l.vaga)?.nome.split(" ")[0] ?? `Vaga ${l.vaga}`)}</li>
    )}</ul>
    {latencias.some(l => l.estado === "ok" && (l.mediaMs ?? 0) > LIMITE_AVISO_MS) && <p role="status" className="text-xs font-bold text-amber-200">Atraso acima de 50 ms. A rede pode afetar os controles.</p>}
  </div>;
}
