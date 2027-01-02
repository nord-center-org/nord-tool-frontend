import { useId, useRef, useState } from "react";
import { prepararDiagnostico, type CategoriaDiagnostico } from "@/react-app/utils/games/diagnosticoOperacao";

const OPCOES: readonly { id: CategoriaDiagnostico; nome: string }[] = [
  { id: "desempenho", nome: "Desempenho" },
  { id: "reconexao", nome: "Conexão e reconexão" },
  { id: "falha", nome: "Erro ou travamento" },
  { id: "jogabilidade", nome: "Jogabilidade" },
];

/** Prévia local, sem envio, conta, sala ou captura automática de dados. */
export default function FeedbackJogo({ jogo }: { jogo: string }) {
  const id = useId();
  const [categoria, setCategoria] = useState<CategoriaDiagnostico>("falha");
  const [estado, setEstado] = useState<"copiado" | "manual" | null>(null);
  const texto = useRef<HTMLTextAreaElement>(null);
  const relato = prepararDiagnostico(jogo, categoria, null, false);
  if (!relato) return null;
  const json = JSON.stringify(relato, null, 2);

  async function copiar() {
    setEstado(null);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard indisponível");
      await navigator.clipboard.writeText(json);
      setEstado("copiado");
    } catch {
      texto.current?.focus();
      texto.current?.select();
      setEstado("manual");
    }
  }

  return <details className="rounded-xl border border-white/10 bg-slate-900/70 p-3 text-sm">
    <summary className="cursor-pointer font-semibold text-cyan-200 focus-visible:outline-cyan-300">Relatar problema no jogo</summary>
    <div className="mt-3 space-y-3">
      <p className="text-xs leading-relaxed text-slate-300">Prepare um relato técnico local. Nada é enviado automaticamente; nesta tela não coletamos métricas nem dados pessoais.</p>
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
