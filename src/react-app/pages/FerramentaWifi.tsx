import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Loader2, Lock, LockOpen, RefreshCw, Wifi } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import { CANDIDATOS, disputa, lerLeitura, recomendar, type Rede } from "@/react-app/utils/wifi";

/** Analisador de Wi-Fi (SPEC-40 E091): redes, sinal, canal e o canal menos disputado. Só lê; não conecta. */
export default function FerramentaWifi() {
  const exe = invocadorExe();
  const [redes, setRedes] = useState<Rede[] | null>(null);
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  // Resposta de uma leitura antiga (ou depois de sair da tela) não muda a tela.
  const vez = useRef(0);

  const ler = useCallback((varrer: boolean) => {
    if (!exe) return;
    const n = ++vez.current;
    setLendo(true);
    setErro(null);
    exe("wifi_ler", { varrer })
      .then(v => {
        if (n !== vez.current) return;
        const r = lerLeitura(v);
        if (r) { setRedes(r.redes); setAviso(r.aviso); } else setErro("A resposta do Exe veio num formato estranho.");
      })
      .catch(e => { if (n === vez.current) setErro(typeof e === "string" ? e : "Não deu para ler o Wi-Fi."); })
      .finally(() => { if (n === vez.current) setLendo(false); });
  }, [exe]);

  useEffect(() => {
    ler(false);
    const leituras = vez;
    return () => { leituras.current++; };
  }, [ler]);

  if (!exe) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="flex items-center gap-3 text-xl font-bold text-slate-800"><Wifi className="h-6 w-6 text-blue-600" />Analisador de Wi-Fi</h1>
          <p className="text-sm text-slate-600">O analisador usa a placa de Wi-Fi do computador, por isso só funciona no NordTool para Windows.</p>
          <a href={ENDERECO_EXE} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">
            <Download className="h-4 w-4" />Baixar o Exe para Windows
          </a>
        </section>
      </div>
    );
  }

  const dicas = redes ? recomendar(redes) : [];
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><Wifi className="h-5 w-5 text-blue-600" />Analisador de Wi-Fi</h1>
        <button type="button" onClick={() => ler(true)} disabled={lendo} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40">
          {lendo ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}Procurar de novo
        </button>
      </div>
      <p className="text-xs text-slate-500">Só olha as redes ao redor: não conecta, não muda nada e não guarda senha.</p>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {aviso && <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{aviso}</p>}
      {redes && redes.length === 0 && !erro && <p className="text-sm text-slate-500">Nenhuma rede Wi-Fi à vista. Aperte Procurar de novo.</p>}
      {dicas.map(d => <p key={d.faixa} role="status" className="rounded-xl bg-blue-50 px-3 py-2 text-sm text-blue-800">{d.frase}</p>)}
      {redes && redes.length > 0 && (
        <div className="grid gap-3 lg:grid-cols-[1fr_18rem]">
          <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr><th className="px-3 py-2">Rede</th><th className="px-3 py-2">Sinal</th><th className="px-3 py-2">Canal</th><th className="px-3 py-2">Segurança</th></tr>
              </thead>
              <tbody>
                {redes.map(r => (
                  <tr key={`${r.bssid}-${r.canal}`} className={`border-t border-slate-100 ${r.conectada ? "bg-emerald-50" : ""}`}>
                    <td className="px-3 py-1.5 font-medium text-slate-800">{r.nome}{r.conectada && <span className="ml-2 text-xs text-emerald-700">conectada</span>}</td>
                    <td className="px-3 py-1.5">
                      <div className="flex items-center gap-2"><div className="h-2 w-16 rounded bg-slate-100"><div className="h-2 rounded bg-blue-500" style={{ width: `${r.sinal}%` }} /></div><span className="text-xs text-slate-500">{r.sinal}%</span></div>
                    </td>
                    <td className="px-3 py-1.5 text-slate-600">{r.canal} <span className="text-xs text-slate-400">{r.faixa}</span></td>
                    <td className="px-3 py-1.5 text-slate-600">
                      <span className="inline-flex items-center gap-1">{r.seguranca === "Aberta" ? <LockOpen className="h-3.5 w-3.5 text-amber-600" /> : <Lock className="h-3.5 w-3.5 text-slate-400" />}{r.seguranca}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-bold text-slate-700">Disputa por canal</h2>
            {Object.entries(CANDIDATOS).filter(([f]) => redes.some(r => r.faixa === f)).map(([faixa, canais]) => {
              const maior = Math.max(1, ...canais.map(c => disputa(redes, faixa, c)));
              return (
                <div key={faixa} className="space-y-1">
                  <p className="text-xs font-bold text-slate-500">{faixa}</p>
                  {canais.map(c => {
                    const d = disputa(redes, faixa, c);
                    return (
                      <div key={c} className="flex items-center gap-2 text-xs text-slate-600">
                        <span className="w-8 text-right">{c}</span>
                        <div className="h-2 flex-1 rounded bg-slate-100"><div className="h-2 rounded bg-amber-500" style={{ width: `${(d / maior) * 100}%` }} /></div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </section>
        </div>
      )}
    </div>
  );
}
