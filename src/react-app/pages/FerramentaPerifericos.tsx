import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Headphones, Keyboard, Loader2, Mouse, RefreshCw, Usb } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import { TIPOS, agrupar, estado, lerPerifericos, rotuloLigacao, type Periferico, type TipoPeriferico } from "@/react-app/utils/perifericos";

const ICONES: Record<TipoPeriferico, typeof Mouse> = { mouse: Mouse, teclado: Keyboard, audio: Headphones };

/** Painel de periféricos (SPEC-40 E066): mouses, teclados e áudio que o Windows vê, e se cada um funciona. Só lê. */
export default function FerramentaPerifericos() {
  const exe = invocadorExe();
  const [lista, setLista] = useState<Periferico[] | null>(null);
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const vez = useRef(0);

  const ler = useCallback(() => {
    if (!exe) return;
    const n = ++vez.current;
    setLendo(true); setErro(null);
    exe("perifericos_ler")
      .then(v => { if (n !== vez.current) return; const l = lerPerifericos(v); if (l) setLista(l); else setErro("A resposta do Exe veio num formato estranho."); })
      .catch(e => { if (n === vez.current) setErro(typeof e === "string" ? e : "Não deu para ler os periféricos."); })
      .finally(() => { if (n === vez.current) setLendo(false); });
  }, [exe]);

  useEffect(() => { ler(); const leituras = vez; return () => { leituras.current++; }; }, [ler]);

  if (!exe) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="flex items-center gap-3 text-xl font-bold text-slate-800"><Usb className="h-6 w-6 text-blue-600" />Periféricos</h1>
          <p className="text-sm text-slate-600">O painel pergunta ao Windows o que está ligado no computador, por isso só funciona no NordTool para Windows.</p>
          <a href={ENDERECO_EXE} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">
            <Download className="h-4 w-4" />Baixar o Exe para Windows
          </a>
        </section>
      </div>
    );
  }

  const grupos = agrupar(lista ?? []);
  const comProblema = grupos.filter(g => g.problema);
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><Usb className="h-5 w-5 text-blue-600" />Periféricos</h1>
        <button type="button" onClick={ler} disabled={lendo} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40">
          {lendo ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}Ler de novo
        </button>
      </div>
      <p className="text-xs text-slate-500">O que o Windows vê agora. Só olha: nada é trocado, instalado nem desligado. Ligou ou tirou um aparelho? Use Ler de novo.</p>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {lista && (
        <p role="status" className={`rounded-xl px-3 py-2 text-sm ${comProblema.length ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>
          {comProblema.length ? `${comProblema.length} ${comProblema.length === 1 ? "aparelho tem" : "aparelhos têm"} problema no Windows. O Gerenciador de Dispositivos mostra o detalhe.` : "Tudo o que o Windows vê está funcionando."}
        </p>
      )}
      {lista && TIPOS.map(t => {
        const doTipo = grupos.filter(g => g.tipo === t.tipo), Icone = ICONES[t.tipo];
        return (
          <section key={t.tipo} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-700"><Icone className="h-4 w-4 text-blue-600" />{t.rotulo} ({doTipo.length})</h2>
            {doTipo.length === 0 && <p className="mt-1 text-xs text-slate-500">Nenhum ligado agora.</p>}
            <ul className="mt-2 flex flex-col gap-1.5">
              {doTipo.map((g, i) => {
                const e = estado(g.problema);
                return (
                  <li key={i} className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-slate-800">{g.nome}{g.quantos > 1 ? ` (${g.quantos} entradas)` : ""}</span>
                    {g.fabricante && <span className="text-slate-500">{g.fabricante}</span>}
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{rotuloLigacao(g.ligacao)}</span>
                    <span className={`ml-auto font-bold ${e.ok === false ? "text-red-700" : e.ok ? "text-emerald-700" : "text-slate-500"}`}>{e.frase}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {lista && <p className="text-xs text-slate-400">Bateria, DPI e luzes dependem do programa de cada marca e ficam para depois.</p>}
    </div>
  );
}
