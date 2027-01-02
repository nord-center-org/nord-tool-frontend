import { useCallback, useEffect, useState } from "react";
import { Command, Play, Plus, Save, Trash2 } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import {
  DIAS, MAX_ACOES, MAX_TEXTO, MODIFICADORES, TECLAS, descreverAgenda, descreverAtalho, lerLista, montarAtalho, nomeTecla, partesAtalho, problemaDaLista, proximoLivre,
  type ItemAcao, type LinhaAcao, type Modificador,
} from "@/react-app/utils/atalhosAcoes";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const campo = "rounded-xl border border-slate-200 px-2 py-1 text-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");
const semValendo = (l: LinhaAcao[]): ItemAcao[] => l.map(({ atalho, nome, acao, agenda }) => ({ atalho, nome, acao, ...(agenda ? { agenda } : {}) }));

/** Atalhos e ações, parte 1 (SPEC-40 E063): atalhos globais que abrem algo ou digitam um texto pronto. */
export default function FerramentaAtalhosAcoes() {
  const exe = invocadorExe();
  const [lista, setLista] = useState<ItemAcao[]>([]);
  const [valendo, setValendo] = useState<Record<string, boolean>>({});
  const [salvo, setSalvo] = useState(true);
  const [aviso, setAviso] = useState<string | null>(null);

  const receber = useCallback((v: unknown) => {
    const l = lerLista(v);
    setLista(semValendo(l));
    setValendo(Object.fromEntries(l.map(i => [i.atalho, i.valendo])));
    setSalvo(true);
  }, []);
  useEffect(() => { exe?.("acoes_listar").then(receber, e => setAviso(mensagem(e))); }, [exe, receber]);

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Command className="h-5 w-5 text-blue-600" />Atalhos e ações</h1>
        <p className={`${cartao} text-sm text-slate-600`}>Os atalhos valem em todo o Windows, por isso só funcionam no NordTool para Windows.</p>
      </div>
    );
  }

  const mudar = (i: number, m: Partial<ItemAcao>) => { setLista(l => l.map((x, j) => (j === i ? { ...x, ...m } : x))); setSalvo(false); };
  const problema = problemaDaLista(lista);
  const salvar = () => { setAviso(null); exe("acoes_salvar", { lista }).then(v => { receber(v); setAviso("Atalhos salvos."); }, e => setAviso(mensagem(e))); };
  const testar = (i: ItemAcao) => { setAviso(null); exe("acoes_testar", { item: i }).then(() => setAviso(`${i.nome} rodou.`), e => setAviso(mensagem(e))); };

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Command className="h-5 w-5 text-blue-600" />Atalhos e ações</h1>
      <p className="text-sm text-slate-600">Crie atalhos que valem em qualquer programa: abrir um programa, uma pasta, um arquivo ou um site, ou digitar um texto pronto onde o cursor estiver.</p>
      {aviso && <p className="text-sm text-slate-700">{aviso}</p>}
      {lista.map((item, i) => {
        const { mods, tecla } = partesAtalho(item.atalho);
        const trocarMod = (m: Modificador, ligar: boolean) => mudar(i, { atalho: montarAtalho(ligar ? [...mods, m] : mods.filter(x => x !== m), tecla) });
        return (
          <section key={i} className={`${cartao} flex flex-col gap-2`}>
            <div className="flex flex-wrap items-center gap-2">
              <input aria-label="Nome" className={`${campo} w-40`} value={item.nome} maxLength={60} onChange={e => mudar(i, { nome: e.target.value })} />
              <label className="flex items-center gap-1 text-xs text-slate-600"><input type="checkbox" checked={item.atalho !== ""} onChange={e => mudar(i, { atalho: e.target.checked ? proximoLivre(lista) : "" })} />Atalho</label>
              {item.atalho !== "" && MODIFICADORES.map(m => (
                <label key={m.id} className="flex items-center gap-1 text-xs text-slate-600"><input type="checkbox" checked={mods.includes(m.id)} onChange={e => trocarMod(m.id, e.target.checked)} />{m.nome}</label>
              ))}
              {item.atalho !== "" && (
                <select aria-label="Tecla" className={campo} value={tecla} onChange={e => mudar(i, { atalho: montarAtalho(mods, e.target.value) })}>
                  {TECLAS.map(t => <option key={t} value={t}>{nomeTecla(t)}</option>)}
                </select>
              )}
              {item.atalho !== "" && <span className="text-xs font-bold text-slate-500">{descreverAtalho(item.atalho)}{salvo && valendo[item.atalho] === false ? " (em uso por outro programa)" : ""}</span>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select aria-label="O que faz" className={campo} value={item.acao.tipo} onChange={e => mudar(i, e.target.value === "abrir" ? { acao: { tipo: "abrir", alvo: "" } } : { acao: { tipo: "digitar", texto: "" }, agenda: undefined })}>
                <option value="abrir">Abrir</option>
                <option value="digitar">Digitar texto</option>
              </select>
              {item.acao.tipo === "abrir"
                ? <input aria-label="Caminho ou site" className={`${campo} min-w-64 flex-1`} placeholder="C:\Pasta\Programa.exe ou https://..." value={item.acao.alvo} onChange={e => mudar(i, { acao: { tipo: "abrir", alvo: e.target.value } })} />
                : <textarea aria-label="Texto" className={`${campo} min-w-64 flex-1`} rows={2} maxLength={MAX_TEXTO} value={item.acao.texto} onChange={e => mudar(i, { acao: { tipo: "digitar", texto: e.target.value } })} />}
              <button type="button" className={botao} disabled={!salvo} title={salvo ? undefined : "Salve antes de testar"} onClick={() => testar(item)}><Play className="h-3.5 w-3.5" />Testar</button>
              <button type="button" className={botao} onClick={() => { setLista(l => l.filter((_, j) => j !== i)); setSalvo(false); }}><Trash2 className="h-3.5 w-3.5" />Tirar</button>
            </div>
            {item.acao.tipo === "abrir" && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <label className="flex items-center gap-1"><input type="checkbox" checked={!!item.agenda} onChange={e => mudar(i, { agenda: e.target.checked ? { hora: 8, minuto: 0, dias: [1, 2, 3, 4, 5] } : undefined })} />Agendar</label>
                {item.agenda && (() => {
                  const a = item.agenda;
                  return (
                    <>
                      <input type="time" aria-label="Horário" className={campo} value={`${String(a.hora).padStart(2, "0")}:${String(a.minuto).padStart(2, "0")}`}
                        onChange={e => { const [h, m] = e.target.value.split(":").map(Number); if (Number.isInteger(h) && Number.isInteger(m)) mudar(i, { agenda: { ...a, hora: h, minuto: m } }); }} />
                      {DIAS.map((d, k) => (
                        <label key={d} className="flex items-center gap-0.5"><input type="checkbox" checked={a.dias.includes(k)} onChange={e => mudar(i, { agenda: { ...a, dias: e.target.checked ? [...a.dias, k].sort() : a.dias.filter(x => x !== k) } })} />{d}</label>
                      ))}
                      <span className="font-bold text-slate-500">{descreverAgenda(a)}</span>
                    </>
                  );
                })()}
              </div>
            )}
          </section>
        );
      })}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={botao} disabled={lista.length >= MAX_ACOES} onClick={() => { setLista(l => [...l, { atalho: proximoLivre(l), nome: "Novo atalho", acao: { tipo: "abrir", alvo: "" } }]); setSalvo(false); }}><Plus className="h-3.5 w-3.5" />Novo atalho</button>
        <button type="button" className={`${botao} border-blue-200 text-blue-700`} disabled={salvo || problema !== null} onClick={salvar}><Save className="h-3.5 w-3.5" />Salvar</button>
        {problema && <span className="text-xs text-amber-700">{problema}</span>}
      </div>
      <p className="text-[11px] text-slate-400">Scripts e instaladores (.bat, .ps1, .msi e parecidos) não abrem por atalho. Os atalhos e a agenda valem enquanto o NordTool está aberto, também na bandeja. A agenda só abre; digitar fica no atalho.</p>
    </div>
  );
}
