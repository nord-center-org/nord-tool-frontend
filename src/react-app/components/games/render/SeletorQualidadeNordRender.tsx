import { useState } from "react";
import { chaveAparelho, configurarQualidade, preferenciaQualidade, type NivelQualidade } from "./qualidadeNordRender";

/** Preferência por aparelho, compartilhada pelos jogos que usam o NordRender. */
export default function SeletorQualidadeNordRender() {
  let storage: Storage | null = null;
  try { storage = window.localStorage; } catch { /* vale nesta sessão */ }
  const chave = chaveAparelho(navigator.userAgent, screen.width, screen.height, window.devicePixelRatio || 1);
  const [nivel, mudar] = useState<NivelQualidade | "auto">(() => preferenciaQualidade(storage, chave) ?? "auto");
  return (
    <label className="grid gap-2 text-sm">
      Qualidade gráfica
      <select aria-label="Qualidade gráfica" className="min-h-11 rounded-lg border border-white/10 bg-slate-900 p-2" value={nivel} onChange={e => {
        const v = e.target.value as NivelQualidade | "auto";
        configurarQualidade(storage, chave, v === "auto" ? null : v);
        mudar(v);
      }}>
        <option value="auto">Automática (reavalia o desempenho)</option>
        <option value="baixa">Baixa</option>
        <option value="media">Média</option>
        <option value="alta">Alta</option>
        <option value="ultra">Ultra (máximo permitido pelo jogo)</option>
      </select>
      <span className="text-xs text-white/70">Só neste aparelho, nos jogos 3D compatíveis. A qualidade reduz efeitos antes de remover conteúdo.</span>
    </label>
  );
}
