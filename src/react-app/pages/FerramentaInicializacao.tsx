import { useCallback, useEffect, useState } from "react";
import { Loader2, Power, RefreshCw, ShieldCheck } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { ATRASOS, descreverInicio, lerItensInicio, programaDoComando, situacaoInicio, type ItemInicio } from "@/react-app/utils/inicializacaoWindows";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Inicialização (SPEC-40 E031): liga e desliga o que abre com o Windows, como o Gerenciador de Tarefas. */
export default function FerramentaInicializacao() {
  const exe = invocadorExe();
  const [itens, setItens] = useState<ItemInicio[]>([]);
  const [lendo, setLendo] = useState(false);
  const [mudando, setMudando] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [feito, setFeito] = useState<string | null>(null);
  const [nordtoolNoInicio, setNordtoolNoInicio] = useState(true);

  const ler = useCallback(() => {
    if (!exe) return;
    setLendo(true);
    exe("inicializacao_listar").then(v => setItens(lerItensInicio(v)), e => setErro(mensagem(e))).finally(() => setLendo(false));
    exe("exe_preferencias").then(p => setNordtoolNoInicio((p as { inicio?: unknown } | null)?.inicio === true), () => undefined);
  }, [exe]);
  useEffect(() => { ler(); }, [ler]);

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Power className="h-5 w-5 text-blue-600" />Inicialização</h1>
        <p className={`${cartao} text-sm text-slate-600`}>A inicialização é a lista de programas que abrem com o Windows, por isso só funciona no NordTool para Windows.</p>
      </div>
    );
  }

  const mudar = (i: ItemInicio) => {
    setMudando(i.id);
    setErro(null);
    exe(i.admin ? "inicializacao_definir_todos" : "inicializacao_definir", { id: i.id, ligar: !i.ligado })
      .then(() => { setFeito(`${i.nome} ${i.ligado ? "não abre mais" : "volta a abrir"} com o Windows. Vale a partir da próxima vez que você entrar.`); ler(); }, e => setErro(mensagem(e)))
      .finally(() => setMudando(null));
  };
  const atrasar = (i: ItemInicio, minutos: number) => {
    setMudando(i.id);
    setErro(null);
    exe("inicializacao_atrasar", { id: i.id, minutos })
      .then(() => { setFeito(`${i.nome} vai abrir ${minutos} minutos depois que você entrar no Windows.`); ler(); }, e => setErro(mensagem(e)))
      .finally(() => setMudando(null));
  };
  const ligados = itens.filter(i => i.ligado).length;

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Power className="h-5 w-5 text-blue-600" />Inicialização</h1>
      <p className="text-sm text-slate-600">{ligados} de {itens.length} itens abrem junto com o Windows. Desligar funciona como no Gerenciador de Tarefas: o programa continua instalado e você religa quando quiser. Atrasar deixa o item abrir alguns minutos depois de você entrar, para o computador ficar livre antes. Os itens de todos os usuários pedem a confirmação de administrador do Windows a cada mudança.</p>
      <button type="button" className={`${botao} self-start`} disabled={lendo} onClick={ler}>{lendo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}Ler de novo</button>
      {!nordtoolNoInicio && itens.some(i => i.atrasoMin > 0) && (
        <p className="text-sm text-amber-700">Os itens atrasados só abrem quando o NordTool abre junto com o Windows. Ligue isso em Configurações para eles abrirem.</p>
      )}
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      {feito && <p className="text-sm text-slate-700">{feito}</p>}
      <ul className="flex flex-col gap-2">
        {itens.map(i => (
          <li key={i.id} className={`${cartao} flex flex-wrap items-center gap-3`}>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-bold ${i.ligado ? "text-slate-800" : "text-slate-400"}`}>{i.nome}</p>
              <p className="text-xs text-slate-600">{descreverInicio(i)}</p>
              <p className="truncate text-[11px] text-slate-400" title={i.comando}>{programaDoComando(i.comando) || i.comando} · {i.origem} · {situacaoInicio(i)}</p>
            </div>
            {i.podeMudar && !i.admin && (
              <select aria-label={`Atrasar ${i.nome}`} className="rounded-xl border border-slate-200 px-2 py-1 text-xs" disabled={mudando !== null} value={i.atrasoMin || ""}
                onChange={e => { const m = Number(e.target.value); if (m > 0) atrasar(i, m); }}>
                <option value="">Atrasar…</option>
                {ATRASOS.map(m => <option key={m} value={m}>{m} min depois</option>)}
              </select>
            )}
            {i.podeMudar ? (
              <button type="button" className={`${botao} ${i.ligado ? "" : "border-blue-200 text-blue-700"}`} disabled={mudando !== null} onClick={() => mudar(i)}>
                {mudando === i.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : i.admin && <ShieldCheck className="h-3.5 w-3.5" />}{i.ligado ? "Desligar" : "Religar"}
              </button>
            ) : (
              <span className="text-xs text-slate-400">{i.ligado ? "Ligado" : "Desligado"} · pede administrador</span>
            )}
          </li>
        ))}
        {itens.length === 0 && !lendo && <li className="text-xs text-slate-400">Nada abre junto com o Windows.</li>}
      </ul>
    </div>
  );
}
