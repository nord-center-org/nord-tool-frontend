import { useCallback, useEffect, useState } from "react";
import { Keyboard, Loader2, Plus, RotateCcw, ShieldCheck, Trash2 } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { MAX_PARES, TECLAS, lerMapaTeclado, mesmas, nomeTecla, problemaDasTrocas, type MapaTeclado, type Par } from "@/react-app/utils/remapearTeclado";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const campo = "rounded-xl border border-slate-200 px-2 py-1 text-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Remapear o teclado (SPEC-40 E064): troca teclas pelo mapa do Windows, com backup e desfazer. */
export default function FerramentaRemapearTeclado() {
  const exe = invocadorExe();
  const [mapa, setMapa] = useState<MapaTeclado | null>(null);
  const [pares, setPares] = useState<Par[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const receber = useCallback((v: unknown) => { const m = lerMapaTeclado(v); setMapa(m); setPares(m.atual ?? []); }, []);
  useEffect(() => { exe?.("teclado_ler").then(receber, e => setAviso(mensagem(e))); }, [exe, receber]);

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Keyboard className="h-5 w-5 text-blue-600" />Remapear o teclado</h1>
        <p className={`${cartao} text-sm text-slate-600`}>Remapear muda o teclado no Windows, por isso só funciona no NordTool para Windows.</p>
      </div>
    );
  }

  const chamar = (comando: string, args: Record<string, unknown>, texto: string) => {
    setOcupado(true);
    setAviso(null);
    exe(comando, args).then(v => { receber(v); setAviso(texto); }, e => setAviso(mensagem(e))).finally(() => setOcupado(false));
  };
  const problema = problemaDasTrocas(pares);
  const mudou = !!mapa?.atual && !mesmas(pares, mapa.atual);
  const livre = (i: number) => TECLAS.find(([c]) => !pares.some(([d], j) => j !== i && d === c))?.[0] ?? TECLAS[0][0];

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Keyboard className="h-5 w-5 text-blue-600" />Remapear o teclado</h1>
      <p className="text-sm text-slate-600">Troque teclas do teclado inteiro, como Caps Lock virar Ctrl, ou desligue uma tecla que atrapalha. Vale em todos os programas, depois de reiniciar o Windows. Letras e números não entram na lista.</p>
      {aviso && <p className="text-sm text-slate-700">{aviso}</p>}
      {mapa?.atual === null && <p className="text-sm text-amber-700">O teclado já tem um mapa feito por outro programa. Use Voltar ao normal antes de trocar por aqui.</p>}
      <section className={`${cartao} flex flex-col gap-2`}>
        {pares.length === 0 && <p className="text-sm text-slate-500">Nenhuma tecla trocada.</p>}
        {pares.map(([de, para], i) => (
          <div key={i} className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
            <select aria-label={`Tecla ${i + 1}`} className={campo} value={de} onChange={e => setPares(p => p.map((x, j) => (j === i ? [Number(e.target.value), x[1]] : x)))}>
              {TECLAS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
            </select>
            <span>vira</span>
            <select aria-label={`Nova função da tecla ${i + 1}`} className={campo} value={para} onChange={e => setPares(p => p.map((x, j) => (j === i ? [x[0], Number(e.target.value)] : x)))}>
              <option value={0}>{nomeTecla(0)}</option>
              {TECLAS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
            </select>
            <button type="button" aria-label={`Tirar a troca ${i + 1}`} onClick={() => setPares(p => p.filter((_, j) => j !== i))}><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={botao} disabled={pares.length >= MAX_PARES || mapa?.atual === null} onClick={() => setPares(p => [...p, [livre(p.length), 0]])}><Plus className="h-3.5 w-3.5" />Nova troca</button>
          <button type="button" className={`${botao} border-blue-200 text-blue-700`} disabled={ocupado || !mudou || problema !== null}
            onClick={() => chamar("teclado_aplicar", { pares }, "Troca gravada. Reinicie o Windows para valer.")}>
            {ocupado ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}Aplicar
          </button>
          {problema && <span className="text-xs text-amber-700">{problema}</span>}
        </div>
      </section>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={botao} disabled={ocupado || !mapa?.desfazer} onClick={() => chamar("teclado_desfazer", { normal: false }, "Voltou ao mapa de antes. Reinicie o Windows para valer.")}><RotateCcw className="h-3.5 w-3.5" />Desfazer a última troca</button>
        <button type="button" className={botao} disabled={ocupado || (mapa?.atual?.length === 0)} onClick={() => chamar("teclado_desfazer", { normal: true }, "O teclado volta ao normal depois de reiniciar o Windows.")}>Voltar ao normal</button>
      </div>
      <p className="text-[11px] text-slate-400">Aplicar e desfazer pedem a confirmação de administrador do Windows. O NordTool guarda o mapa de antes de cada troca.</p>
    </div>
  );
}
