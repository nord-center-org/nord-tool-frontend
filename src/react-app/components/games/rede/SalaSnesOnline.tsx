import { Link } from "react-router";
import { linkDoControle } from "@/react-app/utils/games/sala";
import { useEffect, useState } from "react";
import { bibliotecaConta, type JogoConta } from "@/react-app/games-player/bibliotecaConta";
import { salasService, type SalaSnesPublica } from "@/react-app/services/GamesService";
import { SNES_ONLINE_HABILITADO, TOTAL_SNES, type SessaoSnes } from "./useSessaoSnes";

const baseBotaoSala = "inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-2 font-black disabled:opacity-45";
const botaoSala = baseBotaoSala + " bg-cyan-300 text-slate-950 hover:bg-cyan-200";
const botaoCriarSala = baseBotaoSala + " border border-cyan-300/60 bg-cyan-300/10 text-cyan-100 hover:bg-cyan-300/20";

export function PlayerSnesNaSala({ sessao }: { sessao: SessaoSnes }) {
  return <dialog ref={sessao.dialogo} aria-label="Partida de Super Nintendo"
    onCancel={e => { e.preventDefault(); sessao.sair(); }}
    onClose={sessao.aoFecharDialogo}
    className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-slate-950 p-0 text-white backdrop:bg-black/80">
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b border-white/15 px-3 py-2">
        <div className="min-w-40 flex-1">
          <p className="text-sm font-bold">{sessao.jogoAtivo}</p><p role="status" className="text-xs text-cyan-100">{sessao.estado}</p>
        </div>
        {sessao.anfitriao && !sessao.partidaIniciada && <button type="button" disabled={!sessao.lobbyPronto} className={botaoSala} onClick={sessao.comecar}>Iniciar partida</button>}
        {sessao.anfitriao && <button type="button" className="min-h-10 rounded-lg px-3 text-sm text-rose-300" onClick={() => void sessao.encerrar()}>Encerrar sala</button>}
        <button type="button" className="min-h-10 rounded-lg border border-white/20 px-3 text-sm font-semibold" data-voltar-fechar onClick={sessao.sair}>Voltar ao Nord Games</button>
      </header>
      {!sessao.partidaIniciada && <div className="grid flex-1 place-items-center p-6">
        <section className="max-w-lg space-y-3 rounded-2xl border border-cyan-300/25 bg-slate-900 p-6 text-center" aria-label="Sala de espera">
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-300">Super Nintendo · Online</p>
          <h2 className="text-2xl font-black">{sessao.exibirPlayer ? "Sala de espera" : "Preparando a partida"}</h2>
          <p className="text-sm text-slate-200">{sessao.anfitriao
            ? "Os outros jogadores encontram esta sala em Nord Games → Salas disponíveis. Você pode iniciar agora e receber jogadores depois."
            : "O jogo começa quando o anfitrião iniciar a partida."}</p>
        </section>
      </div>}
      <iframe ref={sessao.iframe} hidden={!sessao.exibirPlayer} title="Emulador Super Nintendo" allow="autoplay; fullscreen; gamepad"
        className={sessao.partidaIniciada ? "min-h-0 flex-1 border-0" : "sr-only"} tabIndex={sessao.partidaIniciada ? 0 : -1} />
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
  const foraDaJanela = sala.emPartida && sala.podeSincronizar === false;
  return <>
    <p className="text-sm font-bold">Partida de {sala.anfitriaoNome || "Jogador"}</p>
    {sala.nomesJogadores?.length ? <p className="text-xs text-cyan-100">{sala.nomesJogadores.join(" · ")}</p> : null}
    <p className="text-xs text-slate-300">{sala.jogadores}/{capacidade} jogadores · {sala.emPartida ? "Em andamento" : !sala.anfitriaoConectado ? "Aguardando um anfitrião" : cheia ? "Sala cheia" : "Aguardando jogadores"}</p>
    <button type="button" className={botaoSala} disabled={ocupado || foraDaJanela || cheia && !sala.emPartida} onClick={entrar}>
      {foraDaJanela ? "Entrada indisponível" : sala.emPartida && cheia ? "Assistir" : "Ingressar"}
    </button>
  </>;
}

export default function SalaSnesOnline({ jogo, ocupado, sessao }: {
  jogo: JogoConta; ocupado: boolean; sessao: SessaoSnes;
}) {
  const { dados, falha } = useLista(SNES_ONLINE_HABILITADO, salasService.listarSnes, 5000);
  const partidas = dados?.filter(s => s.jogo === "sn-" + jogo.id && s.anfitriaoConectado) ?? [];
  if (!SNES_ONLINE_HABILITADO) return <p role="status" className="text-sm text-slate-300">As partidas online estão desativadas neste ambiente.</p>
  const emPreparacao = ocupado || sessao.ocupado;
  return <div className="space-y-3">
    <button type="button" className={botaoCriarSala + " w-full"} disabled={emPreparacao}
      onClick={() => void sessao.iniciar(jogo)}>Criar nova sala</button>
    {falha ? <p className="text-xs text-slate-300">Não foi possível listar salas. Você ainda pode criar uma.</p>
      : !dados ? <p role="status" className="text-xs text-slate-300">Buscando salas deste jogo.</p>
      : partidas.length > 0 && <ul className="space-y-2" aria-label="Partidas online">
        {partidas.map(sala => <li key={sala.codigo} className="space-y-2 rounded-xl border border-white/15 p-3">
          <AcaoSala sala={sala} ocupado={emPreparacao} entrar={() => void sessao.iniciar(jogo, sala)} />
        </li>)}
      </ul>}
    {!sessao.jogoAtivo && sessao.estado && <p role="status" className="text-sm text-cyan-100">{sessao.estado}</p>}
  </div>;
}

export function SalasNativas({ catalogo, jogo, mostrarVazio = false }: { catalogo: readonly { id: string; nome: string }[]; jogo?: string; mostrarVazio?: boolean }) {
  const { dados, falha } = useLista(true, salasService.listarNativas, 5000);
  const salas = dados?.filter(s => (!jogo || s.jogo === jogo) && catalogo.some(j => j.id === s.jogo));
  if (jogo && !mostrarVazio && !salas?.length) return null;
  return <section className="space-y-3" aria-label="Salas dos jogos Nord">
    {!jogo && <h2 className="text-xl font-black">Jogos Nord</h2>}
    {falha ? <p role="status">Não foi possível listar as salas dos jogos Nord.</p> :
      !salas ? <p role="status">Buscando salas.</p> : !salas.length ? <p role="status">Nenhuma sala dos jogos Nord aberta agora.</p> :
      <ul className="grid gap-2 sm:grid-cols-2">{salas.map(s => <li key={s.codigo} className="space-y-2 rounded-xl border border-white/15 p-3">
        <p className="font-bold">{catalogo.find(j => j.id === s.jogo)?.nome} · {s.anfitriaoNome || "Jogador"}</p>
        <p className="text-xs text-white/70">{s.jogadores}/{s.maxJogadores ?? 8} · {s.emPartida ? "Partida em andamento" : "Aguardando jogadores"}</p>
        {s.jogadores >= (s.maxJogadores ?? 8) ? <p className="text-sm">Sala cheia</p> :
          <Link className={botaoSala} to={linkDoControle("", s.codigo)}>Ingressar</Link>}
      </li>)}</ul>}
  </section>;
}

export function SalasDisponiveisSnes({ sessao }: { sessao: SessaoSnes }) {
  const { dados: salas, falha } = useLista(SNES_ONLINE_HABILITADO, salasService.listarSnes, 5000);
  const { dados: jogos, falha: erroCatalogo } = useLista(SNES_ONLINE_HABILITADO, bibliotecaConta.listar, 15000);
  const grupos = new Map<string, SalaSnesPublica[]>();
  for (const sala of salas ?? []) {
    const grupo = grupos.get(sala.jogo);
    if (grupo) grupo.push(sala);
    else grupos.set(sala.jogo, [sala]);
  }
  return <section className="space-y-4" aria-labelledby="salas-disponiveis">
    <div><h2 id="salas-disponiveis" className="text-2xl font-black">Salas disponíveis</h2>
    <p className="text-sm text-white/70">Entre em partidas de Super Nintendo sem digitar código ou crie outra sala para o seu grupo.</p></div>
    {!SNES_ONLINE_HABILITADO ? <p>As partidas online estão desativadas neste ambiente.</p> :
      falha || erroCatalogo ? <p role="status">Não foi possível carregar todas as salas. Tentando novamente…</p> :
      !salas || !jogos ? <p role="status">Carregando salas…</p> :
      !salas.length ? <p role="status">Ninguém jogando agora. Abra um jogo de Super Nintendo na Biblioteca para começar.</p> :
      <div className="space-y-4">
        {[...grupos].map(([id, partidas]) => {
          const jogo = jogos.find(c => id === "sn-" + c.id);
          const nome = jogo?.nome.replace(/\.(sfc|smc)$/i, "") ?? "Super Nintendo";
          return <section key={id} aria-label={nome} className="space-y-3 rounded-2xl border border-white/15 bg-white/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-black">{nome}</h3>
              {jogo && <button type="button" className={botaoCriarSala} disabled={sessao.ocupado}
                aria-label={"Criar nova sala de " + nome} onClick={() => void sessao.iniciar(jogo)}>Criar nova sala</button>}
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {partidas.map(sala => <li key={sala.codigo} className="space-y-2 rounded-xl border border-white/15 p-3">
                <AcaoSala sala={sala} ocupado={!jogo || sessao.ocupado} entrar={() => { if (jogo) void sessao.iniciar(jogo, sala); }} />
              </li>)}
            </ul>
          </section>;
        })}
      </div>}
    {!sessao.jogoAtivo && sessao.estado && <p role="status" className="text-sm text-cyan-100">{sessao.estado}</p>}
  </section>;
}
