import { useCallback, useEffect, useState } from "react";
import { Loader2, Mouse, Plus, Save, Trash2 } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { BOTOES, MAX_REGRAS, TECLAS, lerEstadoBotoes, nomeAcao, problemaDasRegras, type Acao, type Botao, type EstadoBotoes, type Regra } from "@/react-app/utils/botoesMouse";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const campo = "rounded-xl border border-slate-200 px-2 py-1 text-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");
const MODS = ["ctrl", "alt", "shift", "win"] as const;

/** Botões do mouse por programa (SPEC-40 E065): os laterais e o do meio viram atalhos de teclado. */
export default function FerramentaBotoesMouse() {
  const exe = invocadorExe();
  const [estado, setEstado] = useState<EstadoBotoes | null>(null);
  const [ligado, setLigado] = useState(false);
  const [regras, setRegras] = useState<Regra[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const receber = useCallback((v: unknown) => { const e = lerEstadoBotoes(v); setEstado(e); setLigado(e.ligado); setRegras(e.regras); }, []);
  useEffect(() => { exe?.("botoes_ler").then(receber, e => setAviso(mensagem(e))); }, [exe, receber]);

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Mouse className="h-5 w-5 text-blue-600" />Botões do mouse</h1>
        <p className={`${cartao} text-sm text-slate-600`}>Os botões do mouse mudam no Windows, por isso esta tela só funciona no NordTool para Windows.</p>
      </div>
    );
  }

  const trocar = (i: number, r: Partial<Regra>) => setRegras(l => l.map((x, j) => (j === i ? { ...x, ...r } : x)));
  const salvar = () => {
    setOcupado(true);
    setAviso(null);
    exe("botoes_salvar", { config: { ligado, regras } }).then(v => { receber(v); setAviso("Regras salvas."); }, e => setAviso(mensagem(e))).finally(() => setOcupado(false));
  };
  const problema = problemaDasRegras(regras);
  const programas = [...new Set([...(estado?.programas ?? []), ...regras.map(r => r.programa).filter(Boolean)])];

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Mouse className="h-5 w-5 text-blue-600" />Botões do mouse</h1>
      <p className="text-sm text-slate-600">Faça os botões laterais e o do meio mandarem um atalho de teclado, em um programa ou em todos. A regra do programa da frente ganha da regra de todos. Só esses três botões mudam; o resto do mouse e o teclado não são lidos.</p>
      {aviso && <p className="text-sm text-slate-700">{aviso}</p>}
      <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
        <input type="checkbox" checked={ligado} onChange={e => setLigado(e.target.checked)} />Ligado {estado?.rodando ? "(trocando os botões agora)" : ""}
      </label>
      <section className={`${cartao} flex flex-col gap-2`}>
        {regras.length === 0 && <p className="text-sm text-slate-500">Nenhuma regra ainda.</p>}
        {regras.map((r, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
            <select aria-label={`Programa da regra ${i + 1}`} className={campo} value={r.programa} onChange={e => trocar(i, { programa: e.target.value })}>
              <option value="">Todos os programas</option>
              {programas.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <select aria-label={`Botão da regra ${i + 1}`} className={campo} value={r.botao} onChange={e => trocar(i, { botao: e.target.value as Botao })}>
              {BOTOES.map(([b, n]) => <option key={b} value={b}>{n}</option>)}
            </select>
            <span>manda</span>
            <select aria-label={`Ação da regra ${i + 1}`} className={campo} value={r.acao.tipo} onChange={e => trocar(i, { acao: e.target.value === "nada" ? { tipo: "nada" } : { tipo: "atalho", vk: 0x43, ctrl: true, alt: false, shift: false, win: false } })}>
              <option value="atalho">um atalho</option>
              <option value="nada">nada (desliga o botão)</option>
            </select>
            {r.acao.tipo === "atalho" && (() => {
              const a = r.acao as Extract<Acao, { tipo: "atalho" }>;
              return (
                <>
                  {MODS.map(m => (
                    <label key={m} className="flex items-center gap-1 text-xs"><input type="checkbox" checked={a[m]} onChange={e => trocar(i, { acao: { ...a, [m]: e.target.checked } })} />{m === "win" ? "Win" : m[0].toUpperCase() + m.slice(1)}</label>
                  ))}
                  <select aria-label={`Tecla da regra ${i + 1}`} className={campo} value={a.vk} onChange={e => trocar(i, { acao: { ...a, vk: Number(e.target.value) } })}>
                    {TECLAS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
                  </select>
                  <span className="text-xs text-slate-500">{nomeAcao(a)}</span>
                </>
              );
            })()}
            <button type="button" aria-label={`Tirar a regra ${i + 1}`} onClick={() => setRegras(l => l.filter((_, j) => j !== i))}><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={botao} disabled={regras.length >= MAX_REGRAS}
            onClick={() => setRegras(l => [...l, { programa: "", botao: "lateral1", acao: { tipo: "atalho", vk: 0x43, ctrl: true, alt: false, shift: false, win: false } }])}><Plus className="h-3.5 w-3.5" />Nova regra</button>
          <button type="button" className={`${botao} border-blue-200 text-blue-700`} disabled={ocupado || problema !== null} onClick={salvar}>
            {ocupado ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}Salvar
          </button>
          {problema && <span className="text-xs text-amber-700">{problema}</span>}
        </div>
      </section>
      <p className="text-[11px] text-slate-400">A lista de programas mostra os que estão com janela aberta. Tirar a permissão de entrada ou de processos nas permissões do NordTool desliga a troca.</p>
    </div>
  );
}
