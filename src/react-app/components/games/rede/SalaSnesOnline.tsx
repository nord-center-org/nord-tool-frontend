import { useEffect, useState } from "react";
import { bibliotecaConta, type JogoConta } from "@/react-app/games-player/bibliotecaConta";
import { salasService, type SalaSnesPublica } from "@/react-app/services/GamesService";
import { SNES_ONLINE_HABILITADO, TOTAL_SNES, type SessaoSnes } from "./useSessaoSnes";

const botaoSala = "inline-flex min-h-11 items-center justify-center rounded-xl bg-cyan-300 px-4 py-2 font-black text-slate-950 hover:bg-cyan-200 disabled:opacity-45";

export function PlayerSnesNaSala({ sessao }: { sessao: SessaoSnes }) {
  return <dialog ref={sessao.dialogo} aria-label="Partida de Super Nintendo"
    onCancel={e => { e.preventDefault(); sessao.sair(); }}
    onClose={() => { if (sessao.jogoAtivo && !sessao.dialogo.current?.open) sessao.sair(); }}
    className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-slate-950 p-0 text-white backdrop:bg-black/80">
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b border-white/15 px-3 py-2">
        <div className="min-w-40 flex-1">
          <p className="text-sm font-bold">{sessao.jogoAtivo}</p><p role="status" className="text-xs text-cyan-100">{sessao.estado}</p>
        </div>
        {sessao.lobbyPronto && <button type="button" className={botaoSala} onClick={sessao.comecar}>Iniciar partida</button>}
        <button type="button" className="min-h-10 rounded-lg border border-white/20 px-3 text-sm font-semibold" onClick={sessao.sair}>Voltar ao Nord Games</button>
      </header>
      <iframe ref={sessao.iframe} hidden={!sessao.exibirPlayer} title="Emulador Super Nintendo" allow="autoplay; fullscreen; gamepad" className="min-h-0 flex-1 border-0" />
    </div>
  </dialog>;
}

function useLista<T>(ativo: boolean, buscar: (signal: AbortSignal) => Promise<T[] | null | undefined>, intervaloMs: number) {
  const [dados, setDados] = useState<T[] | null>(null);
  const [falha, setFalha] = useState(false);
  useEffect(() => {
    if (!ativo) return;
    const cancelar = new AbortController();
    let carregando = false;
    async function atualizar() {
      if (carregando) return;
      carregando = true;
      try {
        const lista = await buscar(cancelar.signal);
        if (!Array.isArray(lista)) throw new Error("Lista inválida");
        if (!cancelar.signal.aborted) { setDados(lista); setFalha(false); }
      } catch { if (!cancelar.signal.aborted) setFalha(true); }
      finally { carregando = false; }
    }
    void atualizar();
    const intervalo = window.setInterval(() => void atualizar(), intervaloMs);
    return () => { cancelar.abort(); window.clearInterval(intervalo); };
  }, [ativo, buscar, intervaloMs]);
  return { dados, falha };
}

function AcaoSala({ sala, ocupado, entrar }: { sala: SalaSnesPublica; ocupado: boolean; entrar: () => void }) {
  const capacidade = sala.maxJogadores ?? TOTAL_SNES;
  const cheia = sala.jogadores >= capacidade;
  return <>
    <p className="text-sm font-bold">Partida de {sala.anfitriaoNome || "Jogador"}</p>
    {sala.nomesJogadores?.length ? <p className="text-xs text-cyan-100">{sala.nomesJogadores.join(" · ")}</p> : null}
    <p className="text-xs text-slate-300">{sala.jogadores}/{capacidade} jogadores · {sala.emPartida ? "Em andamento" : !sala.anfitriaoConectado ? "Aguardando reconexão" : cheia ? "Sala cheia" : "Aguardando jogadores"}</p>
    <button type="button" className={botaoSala} disabled={ocupado || !sala.anfitriaoConectado || cheia && !sala.emPartida} onClick={entrar}>
      {sala.emPartida ? "Assistir" : "Ingressar"}
    </button>
  </>;
}

export default function SalaSnesOnline({ jogo, aoJogarLocal, ocupado, sessao }: {
  jogo: JogoConta; aoJogarLocal: () => void; ocupado: boolean; sessao: SessaoSnes;
}) {
  const { dados, falha } = useLista(true, salasService.listarSnes, 5000);
  const partidas = dados?.filter(s => s.jogo === "sn-" + jogo.id) ?? [];
  return <div className="space-y-3">
    {!falha && partidas.length ? <ul className="space-y-2" aria-label="Partidas online">
      {partidas.map(sala => <li key={sala.codigo} className="space-y-2 rounded-xl border border-white/15 p-3">
        <AcaoSala sala={sala} ocupado={ocupado || sessao.ocupado} entrar={() => void sessao.iniciar(jogo, sala)} />
      </li>)}
    </ul> : <button type="button" className={botaoSala + " w-full"} disabled={ocupado || sessao.ocupado || !dados && !falha} onClick={() => void sessao.iniciar(jogo)}>Jogar online</button>}
    {falha && <p className="text-xs text-slate-300">Não foi possível listar salas. Você também pode jogar neste aparelho.</p>}
    <button type="button" className="min-h-9 text-sm font-bold text-cyan-200 underline" disabled={ocupado || sessao.ocupado} onClick={aoJogarLocal}>Jogar sozinho neste aparelho</button>
    {!sessao.jogoAtivo && sessao.estado && <p role="status" className="text-sm text-cyan-100">{sessao.estado}</p>}
  </div>;
}

export function SalasDisponiveisSnes({ sessao }: { sessao: SessaoSnes }) {
  const { dados: salas, falha } = useLista(SNES_ONLINE_HABILITADO, salasService.listarSnes, 5000);
  const { dados: jogos, falha: erroCatalogo } = useLista(SNES_ONLINE_HABILITADO, bibliotecaConta.listar, 15000);
  return <section className="space-y-4" aria-labelledby="salas-disponiveis">
    <div><h2 id="salas-disponiveis" className="text-2xl font-black">Salas disponíveis</h2>
    <p className="text-sm text-white/70">Entre em partidas de Super Nintendo sem digitar código.</p></div>
    {!SNES_ONLINE_HABILITADO ? <p>As partidas online estão desativadas neste ambiente.</p> :
      falha || erroCatalogo ? <p role="status">Não foi possível carregar todas as salas. Tentando novamente…</p> :
      !salas || !jogos ? <p role="status">Carregando salas…</p> :
      !salas.length ? <p role="status">Ninguém jogando agora. Abra um jogo de Super Nintendo na Biblioteca para começar.</p> :
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {salas.map(sala => {
          const jogo = jogos.find(c => sala.jogo === "sn-" + c.id);
          return <li key={sala.codigo} className="space-y-2 rounded-2xl border border-white/15 bg-white/5 p-4">
            <h3 className="text-lg font-black">{jogo?.nome.replace(/\.(sfc|smc)$/i, "") ?? "Super Nintendo"}</h3>
            <AcaoSala sala={sala} ocupado={!jogo || sessao.ocupado} entrar={() => { if (jogo) void sessao.iniciar(jogo, sala); }} />
          </li>;
        })}
      </ul>}
    {!sessao.jogoAtivo && sessao.estado && <p role="status" className="text-sm text-cyan-100">{sessao.estado}</p>}
  </section>;
}
