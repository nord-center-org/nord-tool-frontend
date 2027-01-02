import { useEffect, useState } from "react";
import { Monitor } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";

const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Widgets, parte 3 (SPEC-40 E047): pôr ou tirar a janelinha dos widgets na área de trabalho. Só no Exe. */
export default function WidgetsNaMesa() {
  const [exe] = useState(() => invocadorExe());
  const [ligado, setLigado] = useState<boolean | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => { exe?.("mesa_ler").then(v => setLigado(!!(v as { ligado?: unknown } | null)?.ligado), e => setAviso(mensagem(e))); }, [exe]);
  if (!exe) return null;

  const trocar = () => {
    setAviso(null);
    exe("mesa_mostrar", { ligar: !ligado }).then(v => setLigado(!!(v as { ligado?: unknown } | null)?.ligado), e => setAviso(mensagem(e)));
  };
  return (
    <section className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 p-4 text-xs shadow-sm">
      <Monitor className="h-4 w-4 text-blue-600" aria-hidden />
      <span className="mr-auto"><b className="block text-slate-800">Na área de trabalho</b>
        <span className="text-slate-500">Uma janelinha com o relógio e o uso do computador, sempre por baixo das outras janelas, então não atrapalha jogos nem tela cheia. Arraste para o lugar que quiser.</span></span>
      <button type="button" disabled={ligado === null} onClick={trocar}
        className={`rounded-xl border px-3 py-1.5 font-bold disabled:opacity-40 ${ligado ? "border-slate-200 text-slate-700" : "border-blue-600 bg-blue-600 text-white"}`}>{ligado ? "Tirar da área de trabalho" : "Pôr na área de trabalho"}</button>
      {aviso && <p role="status" className="w-full text-slate-700">{aviso}</p>}
    </section>
  );
}
