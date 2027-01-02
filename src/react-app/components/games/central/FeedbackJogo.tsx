import { useEffect, useId, useRef, useState } from "react";
import { prepararDiagnostico, type CategoriaDiagnostico } from "@/react-app/utils/games/diagnosticoOperacao";
import { marcaConsentimento, definirConsentimento, type ResumoJogo } from "@/react-app/utils/games/telemetriaGames";

import type { MonitorLocalJogo } from "@/react-app/utils/games/monitorLocalJogo";
import { gameTelemetriaService } from "@/react-app/services/GameTelemetriaService";

const OPCOES: readonly { id: CategoriaDiagnostico; nome: string }[] = [
  { id: "desempenho", nome: "Desempenho" },
  { id: "reconexao", nome: "Conexão e reconexão" },
  { id: "falha", nome: "Erro ou travamento" },
  { id: "jogabilidade", nome: "Jogabilidade" },
];

/** Prévia local de métricas opt-in. Nenhum envio ou identificador no relato. */
export default function FeedbackJogo({ jogo, conta, lerResumo, descartarRelatorios, monitor }: { jogo: string; conta?: string; lerResumo?: () => ResumoJogo | null; descartarRelatorios?: () => void; monitor?: () => MonitorLocalJogo | undefined }) {
  const id = useId();
  const [categoria, setCategoria] = useState<CategoriaDiagnostico>("falha");
  const [estado, setEstado] = useState<"copiado" | "manual" | null>(null);
  const texto = useRef<HTMLTextAreaElement>(null);
  const [, atualizar] = useState(0);
  useEffect(() => {
    const ouvir = () => { atualizar(n => n + 1); setEstado(null); };
    window.addEventListener("storage", ouvir);
    return () => window.removeEventListener("storage", ouvir);
  }, []);
  const consentiu = () => !!conta && marcaConsentimento(conta) !== null;
  const obterRelato = () => prepararDiagnostico(jogo, categoria, consentiu() ? lerResumo?.() ?? null : null, consentiu());
  const relato = obterRelato();
  if (!relato) return null;
  const json = JSON.stringify(relato, null, 2);

  async function enviarManual() {
    const m = monitor?.();
    if (!m || !conta || !consentiu()) return;
    const tarefa = m.enviarManual(r => gameTelemetriaService.enviar(conta, r));
    atualizar(n => n + 1);
    await tarefa;
    atualizar(n => n + 1);
  }
  const estadoEnvio = monitor?.()?.estadoManual();

  async function copiar() {
    setEstado(null);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard indisponível");
      const atual = obterRelato();
      if (!atual) return;
      await navigator.clipboard.writeText(JSON.stringify(atual, null, 2));
      setEstado("copiado");
    } catch {
      // Revogação no intervalo da ação: atualize antes de oferecer seleção manual.
      if (texto.current) { texto.current.value = JSON.stringify(obterRelato(), null, 2); texto.current.focus(); texto.current.select(); }
      atualizar(n => n + 1);
      setEstado("manual");
    }
  }

  return <details className="rounded-xl border border-white/10 bg-slate-900/70 p-3 text-sm">
    <summary className="cursor-pointer font-semibold text-cyan-200 focus-visible:outline-cyan-300">Relatar problema no jogo</summary>
    <div className="mt-3 space-y-3">
      <p className="text-xs leading-relaxed text-slate-300">Prepare um relato técnico local. Nada é enviado automaticamente. As medições ficam na memória, sem nome, conta, sala ou endereço.</p>
      {!!conta && <label className="flex min-h-11 items-start gap-2 text-slate-200">
        <input type="checkbox" checked={consentiu()} onChange={e => {
          definirConsentimento(conta, e.target.checked); descartarRelatorios?.(); atualizar(n => n + 1); setEstado(null);
        }} className="mt-1 accent-cyan-300" />
        <span>Permitir medições locais nas próximas partidas <span className="block text-xs text-slate-400">FPS, tempo até primeiro desenho e fim ou falha terminal de reconexão observados no motor comum. Opcional; desmarque para descartar medições locais. Relatos já enviados não são recuperáveis individualmente.</span></span>
      </label>}
      {relato.metricas ? <dl className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 p-2 text-xs">
        <div><dt>FPS mediano</dt><dd>{relato.metricas.fpsMediana ?? "—"}</dd></div>
        <div><dt>FPS 5º percentil</dt><dd>{relato.metricas.fpsPior5 ?? "—"}</dd></div>
        <div><dt>Primeiro desenho</dt><dd>{relato.metricas.cargaMsMediana === null ? "—" : relato.metricas.cargaMsMediana + " ms"}</dd></div>
        <div><dt>Fins observados / falhas</dt><dd>{relato.metricas.partidas} / {relato.metricas.quedas}</dd></div>
      </dl> : <p className="text-xs text-slate-400">Sem métricas disponíveis nesta sessão. As medições exigem uma versão identificada e o motor compatível.</p>}
      {relato.metricas && monitor && <div className="space-y-2 rounded-lg border border-white/10 p-2">
        <p className="text-xs text-slate-300">Se desejar, envie apenas as métricas acima, sem a versão do build. Finalidade: melhorar o desempenho e a estabilidade. A sessão autenticada limita repetições com uma marca temporária; cada métrica opcional só aparece quando pelo menos cinco contas a mediram no lote. A janela do servidor dura até 24 horas; reinícios descartam tudo.</p>
        <button type="button" disabled={estadoEnvio === "enviando" || estadoEnvio === "enviado"}
          onClick={() => void enviarManual()} className="min-h-11 w-full rounded-lg bg-cyan-800 px-3 py-2 font-semibold text-white disabled:opacity-50">
          {estadoEnvio === "enviado" ? "Métricas enviadas" : estadoEnvio === "enviando" ? "Enviando…" : estadoEnvio === "falhou" ? "Tentar enviar novamente" : "Consentir e enviar métricas"}
        </button>
        {estadoEnvio === "falhou" && <p role="status" className="text-xs text-amber-200">Não foi possível confirmar o envio. Tente novamente sem duplicar o mesmo relato.</p>}
      </div>}
      <label htmlFor={id + "-categoria"} className="block font-medium">Categoria</label>
      <select id={id + "-categoria"} value={categoria}
        onChange={e => {
          const escolhida = OPCOES.find(o => o.id === e.target.value);
          if (escolhida) { setCategoria(escolhida.id); setEstado(null); }
        }}
        className="min-h-11 w-full rounded-lg border border-white/20 bg-slate-950 px-2 text-white">
        {OPCOES.map(o => <option key={o.id} value={o.id}>{o.nome}</option>)}
      </select>
      <label htmlFor={id + "-relato"} className="block font-medium">Prévia do relato</label>
      <textarea id={id + "-relato"} ref={texto} readOnly value={json} rows={7}
        className="w-full resize-y rounded-lg border border-white/20 bg-slate-950 p-2 font-mono text-xs text-slate-200" />
      <button type="button" onClick={() => void copiar()} className="min-h-11 w-full rounded-lg bg-slate-700 px-3 py-2 font-semibold text-white hover:bg-slate-600 focus-visible:ring-2 focus-visible:ring-cyan-300">Copiar relato</button>
      <p role="status" className="min-h-4 text-xs text-slate-300">{estado === "copiado" ? "Relato copiado. Você decide onde compartilhar." : estado === "manual" ? "Selecione e copie o texto manualmente." : ""}</p>
    </div>
  </details>;
}
