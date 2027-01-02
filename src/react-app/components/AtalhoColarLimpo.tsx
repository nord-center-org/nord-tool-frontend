import { useEffect, useState } from "react";
import { Keyboard } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import type { Opcoes } from "@/react-app/utils/textoLimpo";

const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");
const botao = "rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";

interface Estado { ligado: boolean; registrado: boolean; opcoes: Opcoes | null }
const lerEstado = (v: unknown): Estado | null => {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  return { ligado: o.ligado === true, registrado: o.registrado === true, opcoes: o.opcoes && typeof o.opcoes === "object" ? (o.opcoes as Opcoes) : null };
};
const mesmas = (a: Opcoes | null, b: Opcoes) => !!a && a.espacos === b.espacos && a.quebras === b.quebras && a.aspas === b.aspas && a.caixa === b.caixa;

/** Colar limpo, parte 2 (SPEC-40 E037): Ctrl+Alt+Shift+V cola limpo em qualquer programa, com as opções desta tela. Só no Exe. */
export default function AtalhoColarLimpo({ opcoes }: { opcoes: Opcoes }) {
  const [exe] = useState(() => invocadorExe());
  const [estado, setEstado] = useState<Estado | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => { exe?.("colarlimpo_ler").then(v => setEstado(lerEstado(v)), e => setAviso(mensagem(e))); }, [exe]);
  if (!exe) return null;

  const salvar = (ligado: boolean) => {
    setAviso(null);
    exe("colarlimpo_salvar", { config: { ligado, opcoes } }).then(v => { setEstado(lerEstado(v)); if (ligado) setAviso("Pronto: copie um texto em qualquer programa e aperte Ctrl+Alt+Shift+V onde quiser colar."); },
      e => { setAviso(mensagem(e)); exe("colarlimpo_ler").then(v => setEstado(lerEstado(v)), () => undefined); });
  };
  const ligado = !!estado?.ligado;
  return (
    <section className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-xs shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Keyboard className="h-4 w-4 text-blue-600" aria-hidden />
        <b className="mr-auto text-slate-800">Ctrl+Alt+Shift+V cola limpo em qualquer programa</b>
        {ligado && !mesmas(estado?.opcoes ?? null, opcoes) && <button type="button" className={botao} onClick={() => salvar(true)}>Usar estas opções</button>}
        <button type="button" className={`${botao} ${ligado ? "" : "border-blue-600 bg-blue-600 text-white"}`} disabled={!estado} onClick={() => salvar(!ligado)}>{ligado ? "Desligar" : "Ligar"}</button>
      </div>
      <p className="text-slate-500">Limpa o texto copiado com as opções acima, deixa o texto limpo copiado e cola no programa da frente assim que você solta as teclas.{ligado && !estado?.registrado ? " Outro programa está usando essa combinação agora, por isso o atalho não está valendo." : ""}</p>
      {aviso && <p role="status" className="text-slate-700">{aviso}</p>}
    </section>
  );
}
