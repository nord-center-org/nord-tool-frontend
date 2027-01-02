import { useCallback, useEffect, useState } from "react";
import { LayoutDashboard, Loader2, RefreshCw } from "lucide-react";

import AreasTrabalho from "@/react-app/components/AreasTrabalho";
import { invocadorExe } from "@/react-app/utils/appExe";
import { DESENHOS, lerAreas, lerJanelas, montarPedidos, nomeDoMonitor, type AreaMonitor, type JanelaAberta } from "@/react-app/utils/zonasJanela";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Zonas de janela, parte 1 (SPEC-40 E043): escolhe um desenho e uma janela para cada zona. */
export default function FerramentaZonasJanela() {
  const exe = invocadorExe();
  const [janelas, setJanelas] = useState<JanelaAberta[]>([]);
  const [areas, setAreas] = useState<AreaMonitor[]>([]);
  const [monitor, setMonitor] = useState(0);
  const [desenho, setDesenho] = useState(DESENHOS[0].id);
  const [escolhas, setEscolhas] = useState<(number | null)[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const ler = useCallback(() => {
    if (!exe) return;
    exe("zonas_janelas").then(v => setJanelas(lerJanelas(v)), e => setAviso(mensagem(e)));
    exe("zonas_monitores").then(v => {
      const a = lerAreas(v);
      setAreas(a);
      setMonitor(m => (a.some(x => x.indice === m) ? m : (a.find(x => x.principal) ?? a[0])?.indice ?? 0));
    }, e => setAviso(mensagem(e)));
  }, [exe]);
  useEffect(() => { ler(); }, [ler]);

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><LayoutDashboard className="h-5 w-5 text-blue-600" />Zonas de janela</h1>
        <p className={`${cartao} text-sm text-slate-600`}>As zonas arrumam as janelas do computador, por isso só funcionam no NordTool para Windows.</p>
      </div>
    );
  }

  const d = DESENHOS.find(x => x.id === desenho) ?? DESENHOS[0];
  const pedidos = montarPedidos(d, monitor, escolhas, janelas);
  const aplicar = () => {
    setOcupado(true);
    setAviso(null);
    exe("zonas_aplicar", { pedidos }).then(v => {
      const falhas = Array.isArray(v) ? v.filter((f): f is string => typeof f === "string") : [];
      setAviso(falhas.length ? falhas.join(" ") : `${pedidos.length} janelas arrumadas.`);
      if (falhas.length) ler();
    }, e => setAviso(mensagem(e))).finally(() => setOcupado(false));
  };

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><LayoutDashboard className="h-5 w-5 text-blue-600" />Zonas de janela</h1>
      <p className="text-sm text-slate-600">Escolha o monitor e o desenho, e diga qual janela vai em cada zona. As zonas usam a área sem a barra de tarefas.</p>
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Monitor" className="rounded-xl border border-slate-200 px-2 py-1 text-sm" value={monitor} onChange={e => setMonitor(Number(e.target.value))}>
          {areas.map(a => <option key={a.indice} value={a.indice}>{nomeDoMonitor(a)}</option>)}
        </select>
        <select aria-label="Desenho" className="rounded-xl border border-slate-200 px-2 py-1 text-sm" value={desenho} onChange={e => { setDesenho(e.target.value); setEscolhas([]); }}>
          {DESENHOS.map(x => <option key={x.id} value={x.id}>{x.nome}</option>)}
        </select>
        <button type="button" className={botao} onClick={ler}><RefreshCw className="h-3.5 w-3.5" />Ler as janelas de novo</button>
      </div>
      <div className="relative aspect-video w-full max-w-xl rounded-xl border border-slate-300 bg-slate-50">
        {d.zonas.map((z, i) => (
          <div key={i} className="absolute p-1" style={{ left: `${z.x * 100}%`, top: `${z.y * 100}%`, width: `${z.l * 100}%`, height: `${z.a * 100}%` }}>
            <div className="flex h-full flex-col gap-1 rounded-lg border border-blue-200 bg-white p-1">
              <span className="text-[11px] font-bold text-blue-700">Zona {i + 1}</span>
              <select aria-label={`Janela da zona ${i + 1}`} className="w-full rounded border border-slate-200 text-[11px]" value={escolhas[i] ?? ""}
                onChange={e => setEscolhas(v => { const n = [...v]; n[i] = e.target.value ? Number(e.target.value) : null; return n; })}>
                <option value="">Nenhuma</option>
                {janelas.map(j => <option key={j.id} value={j.id}>{j.titulo}{j.programa ? ` (${j.programa})` : ""}</option>)}
              </select>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className={`${botao} border-blue-200 text-blue-700`} disabled={ocupado || pedidos.length === 0} onClick={aplicar}>
          {ocupado && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Arrumar {pedidos.length} janelas
        </button>
        {aviso && <span className="text-sm text-slate-700">{aviso}</span>}
      </div>
      <AreasTrabalho exe={exe} desenho={d} monitor={monitor} escolhas={escolhas} janelas={janelas} />
    </div>
  );
}
