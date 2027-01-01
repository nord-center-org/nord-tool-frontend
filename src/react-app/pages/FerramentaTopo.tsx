import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Loader2, Pin, PinOff, RefreshCw } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import { fraseAtalho, lerTopo, type EstadoTopo } from "@/react-app/utils/topo";

/** Fixar janela no topo (SPEC-40 E042): explica o atalho e lista as janelas fixadas pelo NordTool para soltar. */
export default function FerramentaTopo() {
  const exe = invocadorExe();
  const [estado, setEstado] = useState<EstadoTopo | null>(null);
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  // Erro de Soltar fica separado do erro de leitura: a leitura que vem depois não apaga a falha.
  const [erroSoltar, setErroSoltar] = useState<string | null>(null);
  // Resposta de uma leitura antiga (ou depois de sair da tela) não muda a tela.
  const vez = useRef(0);

  const ler = useCallback(() => {
    if (!exe) return;
    const n = ++vez.current;
    setLendo(true);
    exe("topo_estado")
      .then(v => {
        if (n !== vez.current) return;
        const e = lerTopo(v);
        if (e) { setEstado(e); setErro(null); } else setErro("A resposta do Exe veio num formato estranho.");
      })
      .catch(e => { if (n === vez.current) setErro(typeof e === "string" ? e : "Não deu para ler as janelas fixadas."); })
      .finally(() => { if (n === vez.current) setLendo(false); });
  }, [exe]);

  const soltar = (id: number) => {
    if (!exe) return;
    setErroSoltar(null);
    exe("topo_soltar", { id }).catch(e => setErroSoltar(typeof e === "string" ? e : "Não deu para soltar a janela.")).finally(ler);
  };

  useEffect(() => {
    ler();
    // A pessoa fixa e solta com o atalho fora do NordTool: ao voltar para a tela, a lista se atualiza.
    window.addEventListener("focus", ler);
    const leituras = vez;
    return () => { window.removeEventListener("focus", ler); leituras.current++; };
  }, [ler]);

  if (!exe) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="flex items-center gap-3 text-xl font-bold text-slate-800"><Pin className="h-6 w-6 text-blue-600" />Fixar no topo</h1>
          <p className="text-sm text-slate-600">Fixar uma janela por cima das outras mexe nas janelas do Windows, por isso só funciona no NordTool para Windows.</p>
          <a href={ENDERECO_EXE} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">
            <Download className="h-4 w-4" />Baixar o Exe para Windows
          </a>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><Pin className="h-5 w-5 text-blue-600" />Fixar no topo</h1>
        <button type="button" onClick={ler} disabled={lendo} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40">
          <RefreshCw className="h-4 w-4" />Atualizar
        </button>
      </div>
      {[erro, erroSoltar].filter(Boolean).map(e => <p key={e} role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{e}</p>)}
      {lendo && !estado && <p role="status" className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Lendo…</p>}
      {estado && (
        <>
          <p role="status" className={`rounded-xl px-3 py-2 text-sm ${estado.atalho ? "bg-blue-50 text-blue-800" : "bg-amber-50 text-amber-800"}`}>{fraseAtalho(estado)}</p>
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-bold text-slate-700">Janelas fixadas pelo NordTool</h2>
            {estado.janelas.length === 0 && <p className="mt-1 text-sm text-slate-500">Nenhuma janela fixada agora.</p>}
            <ul className="mt-2 space-y-1">
              {estado.janelas.map(j => (
                <li key={j.id} className="flex items-center justify-between gap-3 text-sm text-slate-700">
                  <span className="truncate">{j.titulo}</span>
                  <button type="button" onClick={() => soltar(j.id)} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold text-slate-700">
                    <PinOff className="h-3.5 w-3.5" />Soltar
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <p className="text-xs text-slate-500">A janela só fica por cima enquanto estiver aberta ou até ser solta. Janela que o Windows não deixa marcar (de programa aberto como administrador) fica fixa mas fora da lista: solte pelo atalho.</p>
        </>
      )}
    </div>
  );
}
