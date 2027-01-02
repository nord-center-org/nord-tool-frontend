import { useCallback, useEffect, useState } from "react";
import { Circle, Play, Plus, Repeat, Save, Square, Trash2 } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { MAX_ESPERA_MS, VELOCIDADES, descreverPasso, duracao, lerEstadoMacros, lerMacros, type EstadoMacros, type Macro } from "@/react-app/utils/macrosWindows";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const campo = "rounded-xl border border-slate-200 px-2 py-1 text-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Macros, parte 1 (SPEC-40 E062): grava cliques e atalhos, edita os passos e repete. */
export default function FerramentaMacros() {
  const exe = invocadorExe();
  const [macros, setMacros] = useState<Macro[]>([]);
  const [estado, setEstado] = useState<EstadoMacros | null>(null);
  const [nome, setNome] = useState("");
  const [aberta, setAberta] = useState<string | null>(null);
  const [vezes, setVezes] = useState(1);
  const [velocidade, setVelocidade] = useState(1);
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  const chamar = useCallback((comando: string, args?: Record<string, unknown>) => {
    if (!exe) return Promise.resolve();
    return exe(comando, args).then(v => { if (comando !== "macros_salvar") setEstado(lerEstadoMacros(v)); else setMacros(lerMacros(v)); }, e => setAviso(mensagem(e)));
  }, [exe]);
  const listar = useCallback(() => { exe?.("macros_listar").then(v => setMacros(lerMacros(v)), e => setAviso(mensagem(e))); }, [exe]);
  useEffect(() => {
    listar();
    const t = window.setInterval(() => void exe?.("macros_estado").then(v => setEstado(lerEstadoMacros(v)), () => undefined), 1000);
    return () => window.clearInterval(t);
  }, [exe, listar]);

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Repeat className="h-5 w-5 text-blue-600" />Macros</h1>
        <p className={`${cartao} text-sm text-slate-600`}>As macros repetem cliques e atalhos no computador, por isso só funcionam no NordTool para Windows.</p>
      </div>
    );
  }

  const salvarGravacao = (guardar: boolean) => {
    setAviso(null);
    void chamar("macros_parar_gravacao", { nome: guardar ? nome : null }).then(() => { if (guardar) { setAviso(`${nome.trim()} salva.`); setNome(""); listar(); } });
  };
  const mudar = (m: Macro) => void chamar("macros_salvar", { lista: macros.map(x => (x.nome === m.nome ? m : x)) });
  const pendente = !!estado && !estado.gravando && estado.gravados > 0;

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Repeat className="h-5 w-5 text-blue-600" />Macros</h1>
      {aviso && <p className="text-sm text-slate-700">{aviso}</p>}
      <section className={`${cartao} flex flex-col gap-2`}>
        <p className="text-sm text-slate-600">Grave cliques e teclas de atalho (com Ctrl, Alt ou Win) e teclas como Enter, Tab e as setas. Letras e números soltos não são gravados, para nenhuma senha ficar guardada; para escrever um texto, acrescente um passo Digitar.</p>
        {estado?.gravando ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-red-600">Gravando: {estado.gravados} passos. Aperte Ctrl+Alt+M para terminar.</span>
            <button type="button" className={botao} onClick={() => void chamar("macros_parar_gravacao", { nome: null }).then(() => undefined)}><Square className="h-3.5 w-3.5" />Cancelar</button>
          </div>
        ) : pendente ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-slate-700">{estado.gravados} passos gravados.</span>
            <input aria-label="Nome da macro" className={`${campo} w-48`} maxLength={60} placeholder="Nome da macro" value={nome} onChange={e => setNome(e.target.value)} />
            <button type="button" className={`${botao} border-blue-200 text-blue-700`} disabled={!nome.trim()} onClick={() => salvarGravacao(true)}><Save className="h-3.5 w-3.5" />Salvar</button>
            <button type="button" className={botao} onClick={() => salvarGravacao(false)}><Trash2 className="h-3.5 w-3.5" />Descartar</button>
          </div>
        ) : (
          <button type="button" className={`${botao} self-start border-red-200 text-red-700`} disabled={!estado || estado.repetindo} onClick={() => { setAviso(null); void chamar("macros_gravar"); }}><Circle className="h-3.5 w-3.5" />Gravar</button>
        )}
      </section>
      {macros.map(m => (
        <section key={m.nome} className={`${cartao} flex flex-col gap-2`}>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="text-sm font-bold text-slate-800" onClick={() => setAberta(a => (a === m.nome ? null : m.nome))}>{m.nome}</button>
            <span className="text-xs text-slate-500">{m.passos.length} passos · {duracao(m)} por volta</span>
            {estado?.repetindo
              ? <button type="button" className={`${botao} border-red-200 text-red-700`} onClick={() => void chamar("macros_parar")}><Square className="h-3.5 w-3.5" />Parar</button>
              : <button type="button" className={`${botao} border-blue-200 text-blue-700`} disabled={estado?.gravando} onClick={() => { setAviso(null); void chamar("macros_repetir", { nome: m.nome, vezes, velocidade }); }}><Play className="h-3.5 w-3.5" />Repetir</button>}
            <button type="button" className={botao} disabled={estado?.repetindo} onClick={() => void chamar("macros_salvar", { lista: macros.filter(x => x.nome !== m.nome) })}><Trash2 className="h-3.5 w-3.5" />Tirar</button>
          </div>
          {aberta === m.nome && (
            <ol className="flex flex-col gap-1 text-xs text-slate-600">
              {m.passos.map((p, i) => (
                <li key={i} className="flex flex-wrap items-center gap-2">
                  <span className="w-6 text-right text-slate-400">{i + 1}.</span>
                  <label className="flex items-center gap-1">espera
                    <input type="number" aria-label={`Espera do passo ${i + 1}`} className={`${campo} w-20 text-xs`} min={0} max={MAX_ESPERA_MS} step={100} defaultValue={p.espera_ms}
                      onBlur={e => mudar({ ...m, passos: m.passos.map((x, j) => (j === i ? { ...x, espera_ms: Math.min(MAX_ESPERA_MS, Math.max(0, Math.round(Number(e.target.value) || 0))) } : x)) })} /> ms
                  </label>
                  <span>{descreverPasso(p)}</span>
                  <button type="button" aria-label={`Tirar o passo ${i + 1}`} disabled={m.passos.length <= 1} onClick={() => mudar({ ...m, passos: m.passos.filter((_, j) => j !== i) })}><Trash2 className="h-3 w-3" /></button>
                </li>
              ))}
              <li className="flex flex-wrap items-center gap-2 pt-1">
                <input aria-label="Texto para digitar" className={`${campo} w-64 text-xs`} maxLength={2000} placeholder="Texto para digitar no fim" value={texto} onChange={e => setTexto(e.target.value)} />
                <button type="button" className={botao} disabled={!texto} onClick={() => { mudar({ ...m, passos: [...m.passos, { tipo: "texto", texto, espera_ms: 300 }] }); setTexto(""); }}><Plus className="h-3.5 w-3.5" />Digitar</button>
              </li>
            </ol>
          )}
        </section>
      ))}
      {macros.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <label className="flex items-center gap-1">Repetir<input type="number" className={`${campo} w-20`} min={1} max={1000} value={vezes} onChange={e => setVezes(Math.min(1000, Math.max(1, Math.round(Number(e.target.value) || 1))))} />vezes</label>
          <label className="flex items-center gap-1">Velocidade
            <select className={campo} value={velocidade} onChange={e => setVelocidade(Number(e.target.value))}>{VELOCIDADES.map(v => <option key={v} value={v}>{String(v).replace(".", ",")}x</option>)}</select>
          </label>
        </div>
      )}
      <p className="text-[11px] text-slate-400">Para parar uma repetição, leve o mouse ao canto de cima à esquerda da tela ou mexa nele. Programas abertos como administrador não recebem os cliques.</p>
    </div>
  );
}
