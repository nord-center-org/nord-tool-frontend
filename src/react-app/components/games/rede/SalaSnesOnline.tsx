import {permiteEspelhoEspectador} from "@/react-app/utils/games/espectador";
import {filtrarSalas,versaoDiretorio,nomePublicoDiretorio,nomesPublicosDiretorio,modoDiretorio,type FiltroDiretorio} from "@/react-app/utils/games/diretorioSalas";
import {JOGAVEIS} from "@/react-app/utils/games/registroJogos";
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
    onCancel={e => { e.preventDefault(); if (!sessao.partidaIniciada) sessao.sair(); }}
    onClose={sessao.aoFecharDialogo}
    className="fixed inset-0 m-0 h-screen w-screen max-h-none supports-[height:100dvh]:h-dvh max-w-none overflow-hidden border-0 bg-black p-0 text-white backdrop:bg-black/80">
    {!sessao.partidaIniciada && <div className="absolute inset-0 z-10 grid place-items-center bg-slate-950 p-6">
      <div className="max-w-md space-y-4 text-center">
        <h2 className="text-xl font-black">{sessao.jogoAtivo || "Super Nintendo"}</h2>
        <p role="status" className="text-sm text-cyan-100">{sessao.estado || "Abrindo o jogo."}</p>
        <button type="button" onClick={sessao.sair} className={botaoCriarSala}>Cancelar</button>
      </div>
    </div>}
    {/* No WebView, um frame de 1 px pode não ganhar ciclo de composição. A camada opaca mantém o preparo visível sem encolher o jogo. */}
    <iframe ref={sessao.iframe} hidden={!sessao.exibirPlayer} title="Emulador Super Nintendo" allow="autoplay; fullscreen; gamepad"
      className="absolute inset-0 h-full w-full border-0" aria-hidden={!sessao.partidaIniciada} tabIndex={sessao.partidaIniciada ? 0 : -1} />
  </dialog>;
}

function useLista<T>(ativo: boolean, buscar: (signal: AbortSignal) => Promise<T[] | null | undefined>, intervaloMs: number) {
  const [dados, setDados] = useState<T[] | null>(null);
  const [falha, setFalha] = useState(false);
  const [tempoLista,setTempoLista]=useState<number|null>(null);
  useEffect(() => {
    if (!ativo) return;
    const cancelar = new AbortController();
    let carregando = false;
    async function atualizar() {
      if (carregando) return;
      carregando = true;
      try {
        const inicio=performance.now();const lista=await buscar(cancelar.signal);
        if (!Array.isArray(lista)) throw new Error("Lista inválida");
        if (!cancelar.signal.aborted) { setDados(lista);setFalha(false);setTempoLista(Math.round(performance.now()-inicio)); }
      } catch { if (!cancelar.signal.aborted) setFalha(true); }
      finally { carregando = false; }
    }
    void atualizar();
    const intervalo = window.setInterval(() => void atualizar(), intervaloMs);
    return () => { cancelar.abort(); window.clearInterval(intervalo); };
  }, [ativo, buscar, intervaloMs]);
  return {dados,falha,tempoLista};
}

function AcaoSala({ sala, ocupado, entrar }: { sala: SalaSnesPublica; ocupado: boolean; entrar: () => void }) {
  const capacidade = sala.maxJogadores ?? TOTAL_SNES;
  const cheia = sala.jogadores >= capacidade;
  const foraDaJanela = sala.emPartida && sala.podeSincronizar === false;
  const incompativel=versaoDiretorio(sala)==="incompativel";
  return <>
    <p className="text-sm font-bold">Partida de {nomePublicoDiretorio(sala.anfitriaoNome)}</p>
    {sala.nomesJogadores?.length ? <p className="text-xs text-cyan-100">{nomesPublicosDiretorio(sala.nomesJogadores).join(" · ")}</p> : null}
    <p className="text-xs text-slate-300">{sala.jogadores}/{capacidade} jogadores · {sala.emPartida ? "Em andamento" : !sala.anfitriaoConectado ? "Aguardando um anfitrião" : cheia ? "Sala cheia" : "Aguardando jogadores"}</p>
    <button type="button" className={botaoSala} disabled={ocupado || incompativel || foraDaJanela || cheia && !sala.emPartida} onClick={entrar}>
      {incompativel?"Versão incompatível":foraDaJanela ? "Entrada indisponível" : sala.emPartida && cheia ? "Assistir" : "Ingressar"}
    </button>
  </>;
}

export default function SalaSnesOnline({ jogo, ocupado, sessao, mostrarCriacao = true }: {
  jogo: JogoConta; ocupado: boolean; sessao: SessaoSnes; mostrarCriacao?: boolean;
}) {
  const { dados, falha } = useLista(SNES_ONLINE_HABILITADO, salasService.listarSnes, 5000);
  const partidas = dados?.filter(s => s.jogo === "sn-" + jogo.id && s.anfitriaoConectado) ?? [];
  if (!SNES_ONLINE_HABILITADO) return <p role="status" className="text-sm text-slate-300">As partidas online estão desativadas neste ambiente.</p>
  const emPreparacao = ocupado || sessao.ocupado;
  return <div className="space-y-3">
    {mostrarCriacao && <button type="button" className={botaoCriarSala + " w-full"} disabled={emPreparacao}
      onClick={() => void sessao.iniciar(jogo)}>Criar nova sala</button>}
    {falha ? <p className="text-xs text-slate-300">Não foi possível listar salas. Você ainda pode iniciar sua partida.</p>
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
  const { dados, falha, tempoLista } = useLista(true, salasService.listarNativas, 5000);
  const [f,setF]=useState<FiltroDiretorio>({busca:'',modo:'',versao:'',estado:''});
  const base=dados&&filtrarSalas(dados,catalogo,jogo,{busca:"",modo:"",versao:"",estado:""});
  const salas=base&&filtrarSalas(base,catalogo,jogo,f),modos=[...new Set(base?.map(s=>modoDiretorio(s.modo)).filter((m):m is string=>m!==null)??[])];
  if (jogo && !mostrarVazio && !base?.length) return null;
  const campo='min-w-0 rounded-lg border border-white/15 bg-slate-900 p-2 text-sm text-white';
  return <section className="space-y-3" aria-label="Salas dos jogos Nord">
    {!jogo && <h2 className="text-xl font-black">Jogos Nord</h2>}
    <p className="text-xs text-white/70" aria-live="polite">{falha||tempoLista===null?'Tempo de resposta indisponível':`Resposta do servidor: ${tempoLista} ms`} · latência até a sala medida após entrar.</p>
    {!!base?.length&&<div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4" aria-label="Filtros de sala">
      <input className={campo} aria-label="Buscar sala pública" placeholder="Jogo, anfitrião ou código" maxLength={80} value={f.busca} onChange={e=>setF(p=>({...p,busca:e.target.value}))}/>
      <select className={campo} aria-label="Modo de jogo" value={f.modo} onChange={e=>setF(p=>({...p,modo:e.target.value}))}><option value="">Todos os modos</option>{f.modo&&!modos.includes(f.modo)&&<option value={f.modo}>{f.modo} (indisponível)</option>}{modos.map(m=><option key={m} value={m}>{m}</option>)}</select>
      <select className={campo} aria-label="Versão da sala" value={f.versao} onChange={e=>setF(p=>({...p,versao:e.target.value}))}><option value="">Todas as versões</option><option value="v1">v1</option><option value="legado">Legado</option><option value="incompativel">Incompatível</option></select>
      <select className={campo} aria-label="Ocupação da sala" value={f.estado} onChange={e=>setF(p=>({...p,estado:e.target.value}))}><option value="">Todas as salas</option><option value="livre">Vagas livres no lobby</option><option value="jogando">Em andamento</option></select>
    </div>}
    {!!base?.length&&Object.values(f).some(Boolean)&&<button type="button" className="rounded-lg bg-white/10 px-3 py-2 text-sm" onClick={()=>setF({busca:"",modo:"",versao:"",estado:""})}>Limpar filtros</button>}
    {falha ? <p role="status">Não foi possível listar as salas dos jogos Nord.</p> : !salas ? <p role="status">Buscando salas.</p> : !salas.length ? <p role="status">{base?.length?'Nenhuma sala corresponde aos filtros.':'Nenhuma sala dos jogos Nord aberta agora.'}</p> :
      <ul className="grid gap-2 sm:grid-cols-2">{salas.map(s => {const versao=versaoDiretorio(s),modo=s.modo&&(Object.hasOwn(JOGAVEIS,s.jogo)?JOGAVEIS[s.jogo].modos.find(m=>m.valor===s.modo)?.rotulo:null);return <li key={s.codigo} className="space-y-2 rounded-xl border border-white/15 p-3">
        <p className="font-bold">{catalogo.find(j => j.id === s.jogo)?.nome} · {nomePublicoDiretorio(s.anfitriaoNome)}</p>
        <p className="text-xs text-white/70">{s.jogadores}/{s.maxJogadores ?? 8} · {s.emPartida ? "Partida em andamento" : "Aguardando jogadores"} · {s.espectadores??0} assistindo</p>
        <p className="text-xs text-cyan-100">{modo||modoDiretorio(s.modo)||'Modo não informado'} · {versao==='legado'?'Protocolo legado':versao==='v1'?'Protocolo v1':'Versão incompatível'}</p>
        {!!s.nomesJogadores?.length&&<p className="text-xs text-white/70">{nomesPublicosDiretorio(s.nomesJogadores).join(' · ')}</p>}
        {versao==='incompativel'?<p className="text-sm">Atualize o NordGames</p>:s.emPartida&&s.jogo!=="limiar"?<Link className={botaoSala} to={linkDoControle("",s.codigo,undefined,true)}>{permiteEspelhoEspectador(s.jogo)?"Assistir":"Aguardar vaga"}</Link>:s.jogadores >= (s.maxJogadores ?? 8) ? <p className="text-sm">Sala cheia</p> : <Link className={botaoSala} to={linkDoControle("",s.codigo)}>Ingressar</Link>}
      </li>;})}</ul>}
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
