import { useCallback, useEffect, useState } from "react";
import { BatteryCharging, Coffee, Loader2, Sun } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { DURACOES, fraseNaoDormir, lerBrilhos, lerEnergia, type BrilhoMonitor, type EstadoEnergia } from "@/react-app/utils/energiaWindows";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Energia, parte 1 (SPEC-40 E057): planos de energia e "não dormir". */
export default function FerramentaEnergia() {
  const exe = invocadorExe();
  const [estado, setEstado] = useState<EstadoEnergia | null>(null);
  const [minutos, setMinutos] = useState(0);
  const [tela, setTela] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [brilhos, setBrilhos] = useState<BrilhoMonitor[] | null>(null);

  const chamar = useCallback((comando: string, args?: Record<string, unknown>) => {
    if (!exe) return;
    setOcupado(true);
    setErro(null);
    exe(comando, args).then(v => setEstado(lerEnergia(v)), e => setErro(mensagem(e))).finally(() => setOcupado(false));
  }, [exe]);
  useEffect(() => { chamar("energia_ler"); }, [chamar]);
  useEffect(() => { exe?.("energia_brilho_ler").then(v => setBrilhos(lerBrilhos(v)), e => setErro(mensagem(e))); }, [exe]);
  const definirBrilho = (b: BrilhoMonitor, porcento: number) => {
    setErro(null);
    exe?.("energia_brilho_definir", { monitor: b.monitor, fisico: b.fisico, porcento }).then(v => setBrilhos(lerBrilhos(v)), e => setErro(mensagem(e)));
  };
  useEffect(() => {
    if (!estado?.naoDormir || !estado.ate) return;
    const t = window.setInterval(() => chamar("energia_ler"), 60_000);
    return () => window.clearInterval(t);
  }, [estado?.naoDormir, estado?.ate, chamar]);

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><BatteryCharging className="h-5 w-5 text-blue-600" />Energia</h1>
        <p className={`${cartao} text-sm text-slate-600`}>A energia mexe nos planos do Windows, por isso só funciona no NordTool para Windows.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><BatteryCharging className="h-5 w-5 text-blue-600" />Energia</h1>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      <section className={`${cartao} flex flex-col gap-2`}>
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Coffee className="h-4 w-4" />Não dormir</h2>
        <p className="text-sm text-slate-600">{estado ? fraseNaoDormir(estado) : "Lendo…"}</p>
        {estado?.naoDormir ? (
          <button type="button" className={`${botao} self-start`} disabled={ocupado} onClick={() => chamar("energia_nao_dormir", { ligar: false, minutos: 0, tela: false })}>Desligar</button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Por quanto tempo" className="rounded-xl border border-slate-200 px-2 py-1 text-sm" value={minutos} onChange={e => setMinutos(Number(e.target.value))}>
              {DURACOES.map(d => <option key={d.minutos} value={d.minutos}>{d.nome}</option>)}
            </select>
            <label className="flex items-center gap-1 text-xs text-slate-600"><input type="checkbox" checked={tela} onChange={e => setTela(e.target.checked)} />Manter a tela acesa</label>
            <button type="button" className={`${botao} border-blue-200 text-blue-700`} disabled={ocupado} onClick={() => chamar("energia_nao_dormir", { ligar: true, minutos, tela })}>Ligar</button>
          </div>
        )}
        <p className="text-[11px] text-slate-400">Vale enquanto o NordTool está aberto. Bom para baixar arquivos grandes, renderizar ou apresentar.</p>
      </section>
      <section className={cartao}>
        <h2 className="mb-2 text-sm font-bold text-slate-800">Plano de energia</h2>
        <ul className="flex flex-col gap-1">
          {estado?.planos.map(p => (
            <li key={p.id}>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="radio" name="plano" checked={p.ativo} disabled={ocupado} onChange={() => chamar("energia_plano", { id: p.id })} />
                {p.nome}{p.ativo ? " (ativo)" : ""}
              </label>
            </li>
          ))}
        </ul>
        {ocupado && <Loader2 className="mt-2 h-4 w-4 animate-spin text-slate-400" />}
        <p className="mt-2 text-[11px] text-slate-400">O limite de carga da bateria depende do programa do fabricante do notebook.</p>
      </section>
      <section className={`${cartao} flex flex-col gap-2`}>
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Sun className="h-4 w-4" />Brilho por monitor</h2>
        {brilhos === null ? <p className="text-sm text-slate-500">Lendo os monitores…</p> : brilhos.map(b => (
          <label key={`${b.monitor}-${b.fisico}`} className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
            <span className="w-48 truncate">{b.nome}</span>
            {b.atual === null ? <span className="text-xs text-slate-400">Sem controle pelo Windows</span> : (
              <>
                <input type="range" min={0} max={100} step={5} defaultValue={b.atual} aria-label={`Brilho de ${b.nome}`}
                  onPointerUp={e => definirBrilho(b, Number(e.currentTarget.value))} onKeyUp={e => definirBrilho(b, Number(e.currentTarget.value))} />
                <span className="w-10 text-xs text-slate-500">{b.atual}%</span>
              </>
            )}
          </label>
        ))}
        <p className="text-[11px] text-slate-400">Funciona nos monitores externos com DDC/CI ligado no menu do próprio monitor. A tela do notebook continua pelo brilho do Windows.</p>
      </section>
    </div>
  );
}
