import { useCallback, useEffect, useState } from "react";
import { Crosshair, Keyboard, MousePointerClick, Trash2 } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { MODIFICADORES, TECLAS, descreverAtalho, montarAtalho, nomeTecla, partesAtalho, type Modificador } from "@/react-app/utils/atalhosAcoes";
import { BOTOES, MAX_CLIQUES, MAX_MS, MAX_PONTOS, MIN_MS, lerConfig, lerEstado, ritmo, type ConfigAutoClique, type EstadoAutoClique } from "@/react-app/utils/autoCliqueWindows";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const campo = "w-28 rounded-xl border border-slate-200 px-2 py-1 text-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Auto-clique no Windows (SPEC-40 E061): clica onde o mouse está; um atalho escolhido (Ctrl+Alt+K de início) liga e desliga. */
export default function AutoCliqueWindows() {
  const exe = invocadorExe();
  const [estado, setEstado] = useState<EstadoAutoClique | null>(null);
  const [rascunho, setRascunho] = useState<ConfigAutoClique | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [marcando, setMarcando] = useState(false);
  const [escolha, setEscolha] = useState<{ mods: Modificador[]; tecla: string } | null>(null);

  const chamar = useCallback((comando: string, args?: Record<string, unknown>, limpar = true) => {
    if (!exe) return Promise.resolve(false);
    if (limpar) setErro(null);
    return exe(comando, args).then(v => { const e = lerEstado(v); setEstado(e); setRascunho(r => r ?? e.config); return true; }, e => { setErro(mensagem(e)); return false; });
  }, [exe]);
  useEffect(() => {
    void chamar("autoclique_estado");
    const t = window.setInterval(() => void chamar("autoclique_estado", undefined, false), 1000);
    return () => window.clearInterval(t);
  }, [chamar]);

  // Os campos mudam o rascunho; ele vai ao Exe ao sair do campo e antes de iniciar (o atalho usa o que foi guardado).
  const c = rascunho;
  const mudar = (m: Partial<ConfigAutoClique>) => setRascunho(r => (r ? { ...r, ...m } : r));
  const guardar = (m: Partial<ConfigAutoClique> = {}) => (c ? chamar("autoclique_configurar", { config: lerConfig({ ...c, ...m }) }) : Promise.resolve(false));
  const pontos = estado?.pontos ?? [];
  const guardarPontos = (lista: [number, number][]) => void chamar("autoclique_pontos", { pontos: lista });
  // Três segundos para levar o mouse ao lugar; depois lê a posição e põe no fim da lista.
  const marcar = () => {
    if (!exe) return;
    setMarcando(true);
    window.setTimeout(() => {
      exe("autoclique_posicao").then(v => {
        if (Array.isArray(v) && v.length === 2 && v.every(n => Number.isInteger(n))) guardarPontos([...pontos, [v[0], v[1]]]);
      }, e => setErro(mensagem(e))).finally(() => setMarcando(false));
    }, 3000);
  };
  const tecla = estado?.tecla ?? "Control+Alt+KeyK";
  const proposta = escolha ?? partesAtalho(tecla);
  const iniciar = () => void guardar().then(ok => ok && chamar("autoclique_rodar", { ligado: true }));

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><MousePointerClick className="h-5 w-5 text-blue-600" />Auto click</h1>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      <section className={`${cartao} flex flex-col gap-3`}>
        <p className="text-sm text-slate-600">Clica sozinho onde o mouse estiver, em qualquer programa. Pelo botão Iniciar, o primeiro clique vem 3 segundos depois, para dar tempo de levar o mouse ao lugar. Para parar a qualquer hora, leve o mouse ao canto de cima à esquerda da tela.</p>
        {c && (
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-600">Intervalo (ms)
              <input type="number" className={campo} min={MIN_MS} max={MAX_MS} value={c.intervalo_ms} disabled={estado?.rodando} onChange={e => mudar({ intervalo_ms: Number(e.target.value) })} onBlur={() => void guardar()} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-600">Botão
              <select className={campo} value={c.botao} disabled={estado?.rodando} onChange={e => { const botao = e.target.value as ConfigAutoClique["botao"]; mudar({ botao }); void guardar({ botao }); }}>
                {BOTOES.map(b => <option key={b.id} value={b.id}>{b.nome}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-bold text-slate-600">Parar depois de (0 = não para)
              <input type="number" className={campo} min={0} max={MAX_CLIQUES} value={c.limite} disabled={estado?.rodando} onChange={e => mudar({ limite: Number(e.target.value) })} onBlur={() => void guardar()} />
            </label>
            <label className="flex items-center gap-1 text-xs text-slate-600"><input type="checkbox" checked={c.duplo} disabled={estado?.rodando} onChange={e => { mudar({ duplo: e.target.checked }); void guardar({ duplo: e.target.checked }); }} />Clique duplo</label>
          </div>
        )}
        {c && <p className="text-xs text-slate-500">{ritmo(lerConfig(c).intervalo_ms)}.</p>}
        <div className="flex flex-wrap items-center gap-2">
          {estado?.rodando
            ? <button type="button" className={`${botao} border-red-200 text-red-700`} onClick={() => void chamar("autoclique_rodar", { ligado: false })}>Parar ({estado.feitos} cliques)</button>
            : <button type="button" className={`${botao} border-blue-200 text-blue-700`} disabled={!estado} onClick={iniciar}>Iniciar agora</button>}
        </div>
      </section>
      <section className={`${cartao} flex flex-col gap-2`}>
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Crosshair className="h-4 w-4" />Pontos marcados</h2>
        <p className="text-sm text-slate-600">Sem pontos, clica onde o mouse estiver. Com pontos, cada clique vai para o próximo ponto da lista, em volta. Mexer no mouse no meio para na hora.</p>
        {pontos.length > 0 && (
          <ol className="flex flex-wrap gap-2 text-xs text-slate-600">
            {pontos.map((p, i) => (
              <li key={`${i}-${p[0]}-${p[1]}`} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-0.5">
                {i + 1}. ({p[0]}, {p[1]})
                <button type="button" aria-label={`Tirar o ponto ${i + 1}`} disabled={estado?.rodando} onClick={() => guardarPontos(pontos.filter((_, j) => j !== i))}><Trash2 className="h-3 w-3" /></button>
              </li>
            ))}
          </ol>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={botao} disabled={marcando || estado?.rodando || pontos.length >= MAX_PONTOS} onClick={marcar}>{marcando ? "Leve o mouse ao ponto…" : "Marcar um ponto em 3 segundos"}</button>
          {pontos.length > 0 && <button type="button" className={botao} disabled={estado?.rodando} onClick={() => guardarPontos([])}>Tirar todos</button>}
        </div>
      </section>
      <section className={`${cartao} flex flex-col gap-2`}>
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Keyboard className="h-4 w-4" />Atalho {descreverAtalho(tecla)}</h2>
        <p className="text-sm text-slate-600">Ligado, o {descreverAtalho(tecla)} começa e para os cliques de qualquer programa, sem voltar ao NordTool. Vale enquanto ele estiver aberto.</p>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={estado?.atalho ?? false} disabled={!estado} onChange={e => void chamar("autoclique_atalho", { ligar: e.target.checked })} />Usar o {descreverAtalho(tecla)}
        </label>
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
          <span className="text-xs font-bold text-slate-600">Trocar por</span>
          {MODIFICADORES.map(m => (
            <label key={m.id} className="flex items-center gap-1 text-xs"><input type="checkbox" checked={proposta.mods.includes(m.id)} onChange={e => setEscolha({ ...proposta, mods: e.target.checked ? [...proposta.mods, m.id] : proposta.mods.filter(x => x !== m.id) })} />{m.nome}</label>
          ))}
          <select aria-label="Tecla do atalho" className="rounded-xl border border-slate-200 px-2 py-1 text-sm" value={proposta.tecla} onChange={e => setEscolha({ ...proposta, tecla: e.target.value })}>
            {TECLAS.map(k => <option key={k} value={k}>{nomeTecla(k)}</option>)}
          </select>
          <button type="button" className={botao} disabled={!estado || proposta.mods.length === 0 || montarAtalho(proposta.mods, proposta.tecla) === tecla}
            onClick={() => void chamar("autoclique_tecla", { tecla: montarAtalho(proposta.mods, proposta.tecla) }).then(ok => ok && setEscolha(null))}>Trocar</button>
          {proposta.mods.length === 0 && <span className="text-xs text-amber-700">Marque Ctrl, Alt, Shift ou Win.</span>}
        </div>
        <p className="text-[11px] text-slate-400">Programas abertos como administrador não recebem os cliques, a não ser que o NordTool também esteja como administrador. Para gravar cliques e atalhos, use a tela Macros.</p>
      </section>
    </div>
  );
}
