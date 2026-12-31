import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Loader2, Monitor, MonitorUp, Pencil, RefreshCw } from "lucide-react";

import { computadorService } from "@/react-app/services/ComputadorService";
import { noExe } from "@/react-app/utils/appExe";
import { CHAVE_APARELHO, gravarNomeDoComputador, nomeDoComputador } from "@/react-app/utils/presencaExe";
import { descreverUltimoSinal, estadoDoComputador, podeChamar, temVersaoMinima, type ListaComputadores } from "@/react-app/utils/meuComputador";

function armazenamentoLocal(): Storage | undefined {
  try { return localStorage; } catch { return undefined; }
}

/** Só no Exe: o nome com que este computador aparece no painel e no app Android. */
function NomeDesteComputador({ aoTrocar }: { aoTrocar: () => void }) {
  const [nome, setNome] = useState(() => nomeDoComputador(armazenamentoLocal()));
  const [editando, setEditando] = useState(false);
  const [rascunho, setRascunho] = useState(nome);
  if (!editando) {
    return (
      <p className="flex items-center justify-between gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">
        <span className="min-w-0 truncate">Este computador: <strong>{nome}</strong></span>
        <button type="button" onClick={() => { setRascunho(nome); setEditando(true); }} className="inline-flex shrink-0 items-center gap-1 font-bold hover:underline">
          <Pencil className="h-3 w-3" />Renomear
        </button>
      </p>
    );
  }
  return (
    <form className="flex gap-2" onSubmit={e => { e.preventDefault(); setNome(gravarNomeDoComputador(armazenamentoLocal(), rascunho)); setEditando(false); aoTrocar(); }}>
      <input value={rascunho} maxLength={60} onChange={e => setRascunho(e.target.value)} aria-label="Nome deste computador"
        className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <button type="submit" disabled={!rascunho.trim()} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">Salvar</button>
    </form>
  );
}

const tons = {
  alerta: "bg-amber-50 text-amber-800",
  ok: "bg-emerald-50 text-emerald-700",
  neutro: "bg-slate-100 text-slate-500",
} as const;

/**
 * Meu computador (SPEC-40 E014): os computadores com o NordTool Exe aberto, a versão de cada um e o aviso de
 * versão mínima. Abre no site e no app Android; o Exe manda o sinal de presença a cada minuto.
 */
export default function MeuComputadorPage() {
  const [lista, setLista] = useState<ListaComputadores | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [chamado, setChamado] = useState<string | null>(null);
  const esteAparelho = noExe() ? armazenamentoLocal()?.getItem(CHAVE_APARELHO) ?? null : null;

  const chamar = async (cdAparelho: string) => {
    setErro(null); setChamado(null);
    try {
      await computadorService.chamar(cdAparelho);
      setChamado(cdAparelho);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error && e.message ? e.message : "Não deu para chamar o computador.");
    }
  };

  const carregar = useCallback(async () => {
    setCarregando(true); setErro(null);
    try {
      setLista(await computadorService.listar());
    } catch (e) {
      setErro(e instanceof Error && e.message ? e.message : "Não deu para carregar os seus computadores.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregar();
    const id = window.setInterval(() => void carregar(), 60_000);
    return () => window.clearInterval(id);
  }, [carregar]);

  return (
    <div className="mx-auto max-w-lg py-8">
      <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8" aria-labelledby="meu-computador">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-blue-50 p-3 text-blue-600"><Monitor className="h-6 w-6" /></div>
            <div>
              <h1 id="meu-computador" className="text-xl font-bold text-slate-800">Meu computador</h1>
              <p className="text-sm text-slate-500">Onde o NordTool para Windows está aberto.</p>
            </div>
          </div>
          <button type="button" onClick={() => void carregar()} disabled={carregando} title="Atualizar"
            className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${carregando ? "animate-spin" : ""}`} />
          </button>
        </div>
        {noExe() && <NomeDesteComputador aoTrocar={() => void carregar()} />}
        {!lista && !erro && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Carregando…</p>}
        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        {lista && lista.computadores.length === 0 && (
          <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Nenhum computador mandou sinal ainda. Abra o NordTool para Windows e entre com a sua conta para ele aparecer aqui.
          </p>
        )}
        {lista && lista.computadores.length > 0 && (
          <ul className="space-y-3">
            {lista.computadores.map(c => {
              const estado = estadoDoComputador(c);
              return (
                <li key={c.cdAparelho} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-800">{c.nmAparelho}</p>
                    <p className="text-xs text-slate-500">Versão {c.cdVersao} · último sinal {descreverUltimoSinal(c.dhUltimaPresenca)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${tons[estado.tom]}`}>
                      {estado.tom === "alerta" && <AlertTriangle className="h-3 w-3" />}{estado.texto}
                    </span>
                    {podeChamar(c, esteAparelho) && (
                      <button type="button" onClick={() => void chamar(c.cdAparelho)} title="O NordTool aparece na tela desse computador em até um minuto"
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline">
                        <MonitorUp className="h-3 w-3" />Trazer para a frente
                      </button>
                    )}
                    {(c.cdComandos ?? []).includes("MOSTRAR_NORDTOOL") && (
                      <span role="status" className="text-[11px] text-slate-500">{chamado === c.cdAparelho ? "Pedido enviado" : "Pedido esperando"}: aparece em até um minuto</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {lista && temVersaoMinima(lista.cdVersaoMinima) && (
          <p className="text-xs text-slate-400">Versão mínima aceita agora: {lista.cdVersaoMinima}.</p>
        )}
      </section>
    </div>
  );
}
