import { useEffect, useRef, useState } from "react";
import { gameTelemetriaService, type LinhaTelemetria } from "@/react-app/services/GameTelemetriaService";
import { JOGOS } from "@/react-app/utils/games/catalogo";

export default function PainelTelemetriaGames() {
  const [linhas, setLinhas] = useState<LinhaTelemetria[] | null>(null);
  const [estado, setEstado] = useState<"ocioso" | "carregando" | "erro">("ocioso");
  const requisicao = useRef<AbortController | null>(null);
  useEffect(() => () => requisicao.current?.abort(), []);
  async function consultar() {
    requisicao.current?.abort();
    const controle = new AbortController(); requisicao.current = controle;
    setLinhas(null); setEstado("carregando");
    try {
      const dados = await gameTelemetriaService.painel(controle.signal);
      if (!controle.signal.aborted) { setLinhas(dados ?? []); setEstado("ocioso"); }
    } catch {
      if (!controle.signal.aborted) { setEstado("erro"); }
    }
  }
  return <section className="rounded-xl border border-white/10 bg-slate-900 p-4 text-slate-200">
    <h2 className="text-lg font-semibold">Desempenho dos jogos</h2>
    <p className="text-xs text-slate-400">Relatos voluntários, médias das medianas enviadas e fins de partida observados. Lotes de ao menos cinco contas (por métrica opcional também), janela volátil de até 24h e sem uso no ranking.</p>
    <button type="button" onClick={() => void consultar()} disabled={estado === "carregando"} className="mt-3 min-h-11 rounded-xl bg-slate-700 px-4 text-sm font-semibold disabled:opacity-50">
      {estado === "carregando" ? "Consultando…" : "Consultar métricas"}
    </button>
    {estado === "erro" && <p role="status" className="mt-2 text-sm">Não foi possível consultar o painel.</p>}
    {linhas?.length === 0 && <p role="status" className="mt-2 text-sm">Ainda não há lotes suficientes para publicar.</p>}
    {linhas && linhas.length > 0 && <div className="mt-3 grid gap-2 md:grid-cols-2">
      {linhas.map(l => <article key={l.jogo + ":" + l.tela} className="rounded-lg border border-white/10 p-3">
        <h3 className="font-semibold">{JOGOS.find(j => j.id === l.jogo)?.nome ?? l.jogo} · {l.tela}</h3>
        <p className="text-xs">{l.relatos} relatos · {l.partidas} fins observados · {l.quedas} falhas</p>
        <p className="text-xs">FPS: {l.mediaFpsMedianas ?? "—"} · 5º percentil: {l.mediaFpsPior5 ?? "—"} · Carga: {l.mediaCargasMedianasMs === null ? "—" : l.mediaCargasMedianasMs + " ms"}</p>
      </article>)}
    </div>}
  </section>;
}
