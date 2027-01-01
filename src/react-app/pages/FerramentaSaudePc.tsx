import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, HeartPulse, HelpCircle, Loader2, RefreshCw } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import { avaliar, lerSaude, type Estado, type Saude } from "@/react-app/utils/saudePc";

const ICONE: Record<Estado, { Icone: typeof CheckCircle2; cor: string; rotulo: string }> = {
  ok: { Icone: CheckCircle2, cor: "text-emerald-600", rotulo: "Tudo certo" },
  atencao: { Icone: AlertTriangle, cor: "text-amber-600", rotulo: "Atenção" },
  sem: { Icone: HelpCircle, cor: "text-slate-400", rotulo: "Sem dados" },
};

/** Saúde do PC (SPEC-40 E034): disco, inicialização, atualizações e Defender numa tela. Só lê; não muda nada. */
export default function FerramentaSaudePc() {
  const exe = invocadorExe();
  const [saude, setSaude] = useState<Saude | null>(null);
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  // Resposta de uma leitura antiga (ou depois de sair da tela) não muda a tela.
  const vez = useRef(0);

  const ler = useCallback(() => {
    if (!exe) return;
    const n = ++vez.current;
    setLendo(true);
    setErro(null);
    exe("saude_ler")
      .then(v => {
        if (n !== vez.current) return;
        const s = lerSaude(v);
        if (s) setSaude(s); else setErro("A resposta do Exe veio num formato estranho.");
      })
      .catch(e => { if (n === vez.current) setErro(typeof e === "string" ? e : "Não deu para ler a saúde do PC."); })
      .finally(() => { if (n === vez.current) setLendo(false); });
  }, [exe]);

  useEffect(() => {
    ler();
    const leituras = vez;
    return () => { leituras.current++; };
  }, [ler]);

  if (!exe) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="flex items-center gap-3 text-xl font-bold text-slate-800"><HeartPulse className="h-6 w-6 text-blue-600" />Saúde do PC</h1>
          <p className="text-sm text-slate-600">A saúde do PC olha o próprio computador, por isso só funciona no NordTool para Windows.</p>
          <a href={ENDERECO_EXE} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">
            <Download className="h-4 w-4" />Baixar o Exe para Windows
          </a>
        </section>
      </div>
    );
  }

  const areas = saude ? avaliar(saude, new Date()) : [];
  const atencao = areas.filter(a => a.estado === "atencao").length;
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><HeartPulse className="h-5 w-5 text-blue-600" />Saúde do PC</h1>
        <button type="button" onClick={ler} disabled={lendo} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40">
          <RefreshCw className="h-4 w-4" />Conferir de novo
        </button>
      </div>
      <p className="text-xs text-slate-500">Só olha: nada é mudado no computador.</p>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {lendo && !saude && <p role="status" className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Conferindo…</p>}
      {saude && (
        <>
          <p role="status" className="text-sm font-bold text-slate-700">{atencao ? `${atencao} ${atencao === 1 ? "ponto pede" : "pontos pedem"} atenção.` : "Tudo certo por aqui."}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {areas.map(a => {
              const { Icone, cor, rotulo } = ICONE[a.estado];
              return (
                <section key={a.titulo} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-slate-700"><Icone className={`h-5 w-5 ${cor}`} aria-hidden />{a.titulo}<span className={`ml-auto text-xs ${cor}`}>{rotulo}</span></h2>
                  <p className="mt-1 text-sm text-slate-600">{a.frase}</p>
                </section>
              );
            })}
          </div>
          {saude.inicio.length > 0 && (
            <details className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
              <summary className="cursor-pointer font-bold text-slate-700">Programas que abrem com o Windows ({saude.inicio.length})</summary>
              <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto">
                {saude.inicio.map(i => (
                  <li key={`${i.origem}-${i.nome}`} className="flex justify-between gap-3 text-slate-600">
                    <span>{i.nome}</span><span className="text-xs text-slate-400">{i.origem}{i.ligado ? "" : " · desligado"}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </div>
  );
}
