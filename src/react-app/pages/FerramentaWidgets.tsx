import { useEffect, useRef, useState } from "react";
import { Clock, Cpu, HardDrive, MemoryStick, Plus, X } from "lucide-react";

import WidgetsNaMesa from "@/react-app/components/WidgetsNaMesa";

import { useAuth } from "@/react-app/hooks/useAuth";
import { invocadorExe } from "@/react-app/utils/appExe";
import { tamanhoLegivel } from "@/react-app/utils/explorador";
import { lerHardware, usoDaMemoria } from "@/react-app/utils/hardware";
import { lerLeitura, type Leitura } from "@/react-app/utils/processos";
import { lerSaude } from "@/react-app/utils/saudePc";
import {
  LUGARES, MAX_LUGARES, cpuTotal, dataEm, diferencaMinutos, discoPrincipal, fraseDiferenca, guardarLugares, horaEm, lerLugares, nivel, type Nivel,
} from "@/react-app/utils/widgets";

const COR: Record<Nivel, string> = { ok: "bg-emerald-500", alto: "bg-amber-500", critico: "bg-red-600" };
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";

/** Widgets, parte 1 (SPEC-40 E047): relógio de vários lugares e, no Exe, processador, memória e disco. */
export default function FerramentaWidgets() {
  const { usuario } = useAuth();
  return <Widgets key={usuario?.id ?? 0} conta={usuario?.id ?? 0} />;
}

/** Um relógio que avança a cada minuto cheio e para quando a tela não está à vista. */
// eslint-disable-next-line react-refresh/only-export-components
export function useAgora(): Date {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    let t: number | undefined;
    const marcar = () => { setAgora(new Date()); t = window.setTimeout(marcar, 60_000 - (Date.now() % 60_000) + 50); };
    const visivel = () => { window.clearTimeout(t); if (document.visibilityState === "visible") marcar(); };
    marcar();
    document.addEventListener("visibilitychange", visivel);
    return () => { window.clearTimeout(t); document.removeEventListener("visibilitychange", visivel); };
  }, []);
  return agora;
}

function Barra({ titulo, icone, valor, detalhe }: { titulo: string; icone: React.ReactNode; valor: number | null; detalhe: string }) {
  return (
    <div className={cartao}>
      <p className="flex items-center gap-2 text-xs font-bold text-slate-600">{icone}{titulo}</p>
      <p className="mt-1 text-2xl font-bold text-slate-800">{valor === null ? "—" : `${valor}%`}</p>
      <div className="mt-2 h-2 rounded-full bg-slate-100" role="meter" aria-label={titulo} aria-valuemin={0} aria-valuemax={100} aria-valuenow={valor ?? undefined}>
        {valor !== null && <div className={`h-2 rounded-full ${COR[nivel(valor)]}`} style={{ width: `${valor}%` }} />}
      </div>
      <p className="mt-1 text-[11px] text-slate-500">{detalhe}</p>
    </div>
  );
}

export function Monitores({ compacto = false }: { compacto?: boolean }) {
  const exe = invocadorExe();
  const [cpu, setCpu] = useState<number | null>(null);
  const [mem, setMem] = useState<{ uso: number; total: number } | null>(null);
  const [disco, setDisco] = useState<{ uso: number; letra: string; livre: number } | null>(null);
  const anterior = useRef<{ leitura: Leitura; em: number } | null>(null);

  useEffect(() => {
    if (!exe) return;
    let vivo = true;
    const ler = async (vez: number) => {
      if (document.visibilityState !== "visible") return;
      try {
        const l = lerLeitura(await exe("processos_ler"));
        const em = performance.now();
        if (l && anterior.current && vivo) setCpu(cpuTotal(anterior.current.leitura, l, em - anterior.current.em));
        if (l) anterior.current = { leitura: l, em };
      } catch { /* mantém o último valor */ }
      if (vez % 5 === 0) {
        try { const h = lerHardware(await exe("hardware_ler")); if (h && vivo) setMem({ uso: usoDaMemoria(h.memoria), total: h.memoria.total }); } catch { /* idem */ }
      }
      if (vez % 20 === 0) {
        try {
          const d = discoPrincipal(lerSaude(await exe("saude_ler"))?.discos ?? []);
          if (d && vivo) setDisco({ uso: Math.round(((d.total - d.livre) / d.total) * 100), letra: d.letra, livre: d.livre });
        } catch { /* idem */ }
      }
    };
    let vez = 0;
    ler(vez);
    const t = window.setInterval(() => { vez += 1; ler(vez); }, 3000);
    return () => { vivo = false; window.clearInterval(t); };
  }, [exe]);

  if (!exe) return <p className={`${cartao} text-xs text-slate-500`}>Processador, memória e disco aparecem no NordTool para Windows.</p>;
  if (compacto) {
    const linha = (nome: string, v: number | null) => (
      <li className="flex items-center gap-2"><span className="w-20">{nome}</span>
        <span className="h-1.5 flex-1 rounded-full bg-slate-100">{v !== null && <span className={`block h-1.5 rounded-full ${COR[nivel(v)]}`} style={{ width: `${v}%` }} />}</span>
        <span className="w-9 text-right font-bold">{v === null ? "—" : `${v}%`}</span></li>
    );
    return <ul className="flex flex-col gap-1 text-[11px] text-slate-700">{linha("Processador", cpu)}{linha("Memória", mem?.uso ?? null)}{linha(disco ? `Disco ${disco.letra}` : "Disco", disco?.uso ?? null)}</ul>;
  }
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Barra titulo="Processador" icone={<Cpu className="h-4 w-4" />} valor={cpu} detalhe={cpu === null ? "Medindo…" : "Uso de todo o computador"} />
      <Barra titulo="Memória" icone={<MemoryStick className="h-4 w-4" />} valor={mem?.uso ?? null} detalhe={mem ? `${tamanhoLegivel(mem.total)} no total` : "Lendo…"} />
      <Barra titulo="Disco" icone={<HardDrive className="h-4 w-4" />} valor={disco?.uso ?? null} detalhe={disco ? `${disco.letra} com ${tamanhoLegivel(disco.livre)} livres` : "Lendo…"} />
    </div>
  );
}

function Widgets({ conta }: { conta: number }) {
  const agora = useAgora();
  const [lugares, setLugares] = useState<string[]>(() => (typeof localStorage !== "undefined" ? lerLugares(localStorage, conta) : []));
  const [novo, setNovo] = useState("");
  const mudar = (l: string[]) => { setLugares(l); if (typeof localStorage !== "undefined") guardarLugares(localStorage, conta, l); };
  const disponiveis = LUGARES.filter(l => !lugares.includes(l.fuso));

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Clock className="h-5 w-5 text-blue-600" />Widgets</h1>
      <p className="text-xs text-slate-500">A hora daqui e de outros lugares e, no NordTool para Windows, o uso do computador. A leitura pausa quando a tela não está à vista.</p>

      <div className={cartao}>
        <p className="text-4xl font-bold text-slate-800">{horaEm(undefined, agora)}</p>
        <p className="text-sm capitalize text-slate-600">{dataEm(undefined, agora)}</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {lugares.map(f => {
            const lugar = LUGARES.find(l => l.fuso === f)!;
            return (
              <li key={f} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
                <span><span className="block text-xs font-bold text-slate-700">{lugar.nome}</span>
                  <span className="text-[11px] text-slate-500">{fraseDiferenca(diferencaMinutos(f, agora))}</span></span>
                <span className="text-lg font-bold text-slate-800">{horaEm(f, agora)}</span>
                <button type="button" aria-label={`Tirar ${lugar.nome}`} className="rounded-lg p-1 text-slate-400 hover:text-slate-700" onClick={() => mudar(lugares.filter(x => x !== f))}><X className="h-4 w-4" /></button>
              </li>
            );
          })}
        </ul>
        {lugares.length < MAX_LUGARES && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select value={novo} onChange={e => setNovo(e.target.value)} aria-label="Lugar para o relógio" className="rounded-xl border border-slate-200 px-2 py-1.5 text-xs">
              <option value="">Escolha um lugar</option>
              {disponiveis.map(l => <option key={l.fuso} value={l.fuso}>{l.nome}</option>)}
            </select>
            <button type="button" disabled={!novo} onClick={() => { mudar([...lugares, novo]); setNovo(""); }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40"><Plus className="h-3.5 w-3.5" />Adicionar</button>
          </div>
        )}
      </div>

      <Monitores />
      <WidgetsNaMesa />
    </div>
  );
}
