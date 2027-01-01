import {permiteEspelhoEspectador,promocaoValida,vagaEspectadora} from "@/react-app/utils/games/espectador";
import AjustesMixagemJogo from "@/react-app/components/games/audio/AjustesMixagemJogo";
import {aplicarVolumesDaConta} from "@/react-app/components/games/audio/volumesConta";
import {usePerfilArena} from "@/react-app/components/games/entrada/usePerfilArena";
import AjustesAcessibilidade from "@/react-app/components/games/entrada/AjustesAcessibilidade";
import "@/react-app/components/games/entrada/perfilArena.css";
import {lerPreferenciasSomWilddraw,observarPreferenciasSomWilddraw,salvarPreferenciasSomWilddraw,escalarVibracaoWilddraw} from "@/react-app/components/games/jogos/limiar/preferenciasSomWilddraw";
import type {EntradaVisualWilddraw} from "@/react-app/utils/games/previsaoRedeWilddraw";
import {mesmaPartidaEspelhoWilddraw,elencoEstendidoWilddraw} from "@/react-app/utils/games/elencoEspelhoWilddraw";
import FichaPausaWilddraw from "@/react-app/components/games/jogos/limiar/FichaPausaWilddraw";
import {ConteudoConfiguracoesWilddraw} from "@/react-app/components/games/jogos/limiar/ConfiguracoesWilddraw";
import type {ResumoPausaWilddraw} from "@/react-app/components/games/jogos/limiar/pausaWilddraw";
import { nomeExibicaoJogo } from "@/react-app/utils/games/nomesPartida";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Gamepad2, LogOut, Monitor, MonitorOff, Pause, Volume2, VolumeX, Wifi, WifiOff } from "lucide-react";
import { useAuth } from "@/react-app/hooks/useAuth";
import { creditarQuadroSaldoWilddraw } from "@/react-app/components/games/jogos/limiar/saldoWilddraw";
import TelaEspelho from "@/react-app/components/games/rede/TelaEspelho";
import { ReceptorEspelho } from "@/react-app/components/games/rede/Espelho";
import { lerPartida, lerQuadro, type PartidaEspelho, type QuadroEspelho } from "@/react-app/utils/games/espelho";
import { som } from "@/react-app/components/games/audio/sintetizador";
import BotaoConfigGames from "@/react-app/components/games/entrada/BotaoConfigGames";
import PainelControles from "@/react-app/components/games/entrada/PainelControles";
import Avatar from "@/react-app/components/avatar/Avatar";
import AvatarCorpo from "@/react-app/components/games/central/AvatarCorpo";
import ControleVirtual from "@/react-app/components/games/entrada/ControleVirtual";
import TutorialCurtoAcesso from "@/react-app/components/games/central/TutorialCurto";
import {filtrarEntradaTutorial} from "@/react-app/utils/games/tutorialCurto";
import { Controles, vibrar } from "@/react-app/components/games/entrada/entrada";
import { ClienteSala, type EstadoConexao, type MensagemSala } from "@/react-app/components/games/rede/ClienteSala";
import { CORES_JOGADORES } from "@/react-app/components/games/central/sprites";
import { JOGOS } from "@/react-app/utils/games/catalogo";
import { JOGAVEIS } from "@/react-app/utils/games/registroJogos";
import { lerAvatar } from "@/react-app/utils/avatar";
import { EmissorEntradaRede, permiteEntradaDireta } from "@/react-app/utils/games/entradaRede";
import { CONTROLE_SOLTO, lerAviso, mesmaEntrada, normalizarCodigo, lerConviteSala, type EntradaControle, type JogadorSala, type MaoPrivada } from "@/react-app/utils/games/sala";
import { ecoLatenciaDoCelular } from "@/react-app/components/games/rede/diagnosticoSala";
import MaoNoCelular from "@/react-app/components/games/jogos/cartas/MaoNoCelular";
import { gamesService, salasService, type GameRegistro } from "@/react-app/services/GamesService";

const ENVIO_MS = 33;
const REENVIO_MS = 400;
const FASE: Record<string, string> = { lobby: "Esperando a tela grande começar", contagem: "Prepare-se…", jogando: "Valendo!", fimRodada: "Fim da rodada", fimPartida: "Fim da partida" };

/** Individual → Games → Controle: o celular vira o controle de uma sala aberta na tela grande. */
export default function GamesControlePage() {
  const { usuario }=useAuth();
  const [params] = useSearchParams();
  const navegar = useNavigate();
  const [codigo, setCodigo] = useState(() => normalizarCodigo(params.get("sala") ?? ""));
  const conviteInicial = useRef({ codigo: normalizarCodigo(params.get("sala") ?? ""), token: lerConviteSala(window.location.hash) });
  const [erro, setErro] = useState<string | null>(null);
  const [entrando, setEntrando] = useState(false);
  const [conexao, setConexao] = useState<EstadoConexao | null>(null);
  const [latenciaWilddraw,setLatenciaWilddraw]=useState<number|null>(null);
  const entradaVisualRef=useRef<EntradaVisualWilddraw>({entrada:CONTROLE_SOLTO,latencia:null,conectado:false});
  const lerEntradaVisualWilddraw=useCallback(()=>entradaVisualRef.current,[]);
  const [motivo, setMotivo] = useState<string | undefined>();
  const [jogadores, setJogadores] = useState<JogadorSala[]>([]);
  const [minhaVaga, setMinhaVaga] = useState<number | null>(null);
  const [espectador,setEspectador]=useState(false),espectadorRef=useRef(false);
  const espelhoPublicoRef=useRef(false);
  const [jogo, setJogo] = useState("");
  const [lugar, setLugar] = useState<{ indice: number; cor: string; jogo: string; modo?: string } | null>(null);
  const [fase, setFase] = useState("lobby");
  const [rodadaEmCurso, setRodadaEmCurso] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [mao, setMao] = useState<MaoPrivada | null>(null);
  /** O que o controle está mandando agora (mostrado na tela, para conferir que o toque chegou). */
  const jogarDomino = useCallback((domino: import("@/react-app/utils/games/sala").ComandoDomino) => {
    if(!espectadorRef.current)cliente.current?.enviar({ t: "entrada", d: { domino } });
  }, []);
  const [sinal, setSinal] = useState<EntradaControle>(CONTROLE_SOLTO);
  const [painel, setPainel] = useState(false);
  const estadoMenuRef=useRef({wilddraw:false,aberto:false});estadoMenuRef.current={wilddraw:jogo==="limiar",aberto:painel};
  const [resumoWilddraw,setResumoWilddraw]=useState<ResumoPausaWilddraw>();
  // Espelho: o jogo inteiro neste celular.
  const [verJogo, setVerJogo] = useState(() => { try { return localStorage.getItem("nord-games-ver-jogo") !== "0"; } catch { return true; } });
  const [partidaEsp, setPartidaEsp] = useState<PartidaEspelho | null>(null);
  const [caminho, setCaminho] = useState<"direto" | "sala">("sala");
  const conta=usuario?.id;
  const {perfil,mudar}=usePerfilArena(conta);
  const [mudoWilddraw,setMudoWilddraw]=useState(()=>!lerPreferenciasSomWilddraw(conta).efeitosAtivos);
  useEffect(()=>observarPreferenciasSomWilddraw(p=>setMudoWilddraw(!p.efeitosAtivos),conta),[conta]);
  const mudo=jogo==="limiar"?mudoWilddraw:perfil.mudo;
  const perfilRef=useRef(perfil);perfilRef.current=perfil;const contaRef=useRef(conta);contaRef.current=conta;
  useEffect(()=>{if(jogo!=="limiar"){som.definirMudo(mudo);som.definirVolume(perfil.volume/100);}},[mudo,perfil.volume,jogo]);
  useEffect(()=>{if(jogo!=="limiar")aplicarVolumesDaConta(conta);},[conta,jogo]);
  const ajustesVideo=<AjustesAcessibilidade perfil={perfil} mudar={mudar}/>;
  const ajustesAudio=<section className="space-y-3"><AjustesMixagemJogo key={conta??"anonimo"} conta={conta}/><label className="block">Volume · {perfil.volume}%<input aria-label="Volume geral" type="range" min="0" max="100" value={perfil.volume} onChange={e=>mudar({volume:Number(e.target.value)})}/></label><label><input type="checkbox" checked={mudo} onChange={e=>mudar({mudo:e.target.checked})}/>Silenciar</label></section>;
  const dadosAcessibilidade={"data-nord-acessibilidade":jogo==="limiar"?undefined:true,"data-texto":perfil.textoGrande?"grande":undefined,"data-contraste":perfil.altoContraste?"alto":undefined,"data-movimento":perfil.reduzirMovimento?"reduzido":undefined,"data-flash":perfil.reduzirFlash?"reduzido":undefined};
  const receptor = useRef<ReceptorEspelho | null>(null);
  const ouvintes = useRef(new Set<(q: QuadroEspelho) => void>());
  const assinar = useCallback((f: (q: QuadroEspelho) => void) => { ouvintes.current.add(f); return () => { ouvintes.current.delete(f); }; }, []);
  const partidaSaldoRef=useRef<PartidaEspelho|null>(null);
  const creditoAnterior=useRef("");
  const entregarQuadro = useCallback((d: unknown) => {
    if(espectadorRef.current&&!espelhoPublicoRef.current)return;const q=lerQuadro(d);if(!q)return;
    const p=partidaSaldoRef.current;
    if(p?.jogo==="limiar"&&usuario?.id&&p.eu>=0&&p.vagas[p.eu]&&!p.vagas[p.eu].bot&&q.s&&typeof q.s==="object"){
      const s=q.s as {idPartidaSaldo?:unknown;jogadores?:unknown};
      const j=Array.isArray(s.jogadores)?s.jogadores[p.eu]:undefined;
      const chave=[usuario.id,s.idPartidaSaldo,p.eu,j?.moedas??0,j?.diamantes??0].join(":");
      if(chave!==creditoAnterior.current&&creditarQuadroSaldoWilddraw(usuario.id,p.eu,q.s))creditoAnterior.current=chave;
    }
    ouvintes.current.forEach(f=>f(q));
  },[usuario?.id]);
  const [resultado, setResultado] = useState<{ pontos: number; venceu: boolean; colocacao: number; registro: GameRegistro | null } | null>(null);
  const cliente = useRef<ClienteSala | null>(null);
  const emissor=useRef<EmissorEntradaRede|null>(null),confirmado=useRef<string|null>(null),modoDireto=useRef(false);
  const controles = useMemo(() => new Controles(), []);
  useEffect(()=>controles.definirPerfilEntrada(jogo==="micro"?"corrida":"padrao"),[controles,jogo]);

  const aoMensagem = useCallback((m: MensagemSala) => {
    if (m.t === "sala") {
      const assistindo=m.espectador===true||vagaEspectadora(m.vaga);
      if(espectadorRef.current!==assistindo){espelhoPublicoRef.current=false;setPartidaEsp(null);setLugar(null);setMao(null);setResultado(null);setFase("lobby");setAviso(null);partidaSaldoRef.current=null;creditoAnterior.current="";}
      espectadorRef.current=assistindo;setEspectador(assistindo);if(assistindo)setVerJogo(true);
      setMinhaVaga(Number(m.vaga));
      setRodadaEmCurso(m.emPartida === true);
      setJogo(String(m.jogo ?? ""));
      setJogadores((m.jogadores as JogadorSala[]) ?? []);
    } else if(espectadorRef.current&&promocaoValida(m)){
      espectadorRef.current=false;espelhoPublicoRef.current=false;setEspectador(false);setMinhaVaga(Number(m.vaga));
      setPartidaEsp(null);setLugar(null);setMao(null);setResultado(null);setAviso(null);setFase("lobby");setRodadaEmCurso(false);
      partidaSaldoRef.current=null;creditoAnterior.current="";
      confirmado.current=null;
      if(modoDireto.current){const novo=new EmissorEntradaRede();emissor.current=novo;cliente.current?.enviar({t:"entrada",d:novo.criar(CONTROLE_SOLTO,true)});}
    } else if (m.t === "jogadores") {
      setJogadores((m.jogadores as JogadorSala[]) ?? []);
    } else if (m.t === "host") {
      const d = (m.d && typeof m.d === "object" ? m.d : {}) as Record<string, unknown>;
      if(d.k==="entradaDiretaOk"){const atual=modoDireto.current?emissor.current:null;if(atual&&d.geracao===atual.geracao)confirmado.current=atual.geracao;return;}
      const eco=ecoLatenciaDoCelular(d);if(eco){if(modoDireto.current&&!espectadorRef.current)cliente.current?.enviar(eco);return;}
      if (d.k === "rtc") { if(!espectadorRef.current)void receptor.current?.receberSinal(d); return; }
      if (d.k === "quadro") { entregarQuadro(d); return; }
      if (d.k === "partida") { const p = lerPartida(d); if (p&&(espectadorRef.current?(d.eu===-1&&p.eu===-1&&permiteEspelhoEspectador(p.jogo)):p.eu>=0&&Number.isInteger(p.eu))) {
        espelhoPublicoRef.current=espectadorRef.current;if(espectadorRef.current)setFase("contagem"); const anterior=partidaSaldoRef.current,mesma=!!anterior&&mesmaPartidaEspelhoWilddraw(anterior,p); if(mesma&&anterior&&!elencoEstendidoWilddraw(anterior,p))return; partidaSaldoRef.current=p; setRodadaEmCurso(false); if(!mesma)setResumoWilddraw(undefined);if(!mesma||p.vagas.length!==anterior?.vagas.length)setPartidaEsp(p); if (p.jogo === "arkanoid") setVerJogo(true); else if (!mesma && p.soControle&&!espectadorRef.current) setVerJogo(false); } return; }
      const a = lerAviso(m.d);
      if (!a||espectadorRef.current&&a.k!=="fase") return;
      if (a.k === "lugar") setLugar({ indice: a.indice, cor: a.cor, jogo: a.jogo, modo: a.modo });
      else if (a.k === "fase") {
        setFase(a.fase);
        if (a.fase === "contagem" || a.fase === "lobby") { setResultado(null); setMao(null); }
        if (a.fase === "lobby") { espelhoPublicoRef.current=false; partidaSaldoRef.current=null; setPartidaEsp(null); setRodadaEmCurso(false); }
      } else if (a.k === "mao") {
        const { k: _k, ...resto } = a;
        void _k;
        setMao(resto);
      } else if (a.k === "vibrar") {
        if(estadoMenuRef.current.wilddraw){const p=escalarVibracaoWilddraw(a.ms,lerPreferenciasSomWilddraw(contaRef.current).vibracao);if(p!==null)vibrar(p);}else vibrar(a.ms,perfilRef.current.vibracao);
        if (a.texto) {
          setAviso(a.texto);
          window.setTimeout(() => setAviso(null), 2500);
        }
      } else if (a.k === "fim") {
        setResultado({ pontos: a.pontos, venceu: a.venceu, colocacao: a.colocacao, registro: null });
        // Cada um registra a própria partida, na própria conta.
        gamesService.registrarPartida({
          cdJogo: a.jogo, cdModo: a.modo, nrPontos: a.pontos, inVitoria: a.venceu, nrColocacao: a.colocacao,
          nrJogadores: a.jogadores, nrBots: a.bots, cdDificuldade: a.dificuldade, nrDuracaoS: a.duracao,
        }).then(r => setResultado(atual => atual && { ...atual, registro: r ?? null })).catch(() => undefined);
      }
    } else if (m.t === "erro") {
      setErro(String(m.m ?? "Erro na sala"));
    }
  }, [entregarQuadro]);

  const entrar = async (cod: string) => {
    setErro(null);
    setEntrando(true);
    try {
      const comConvite = conviteInicial.current.codigo === cod ? conviteInicial.current.token : undefined;
      const ingresso = await salasService.entrar(cod, comConvite,params.get("assistir")==="true"&&normalizarCodigo(params.get("sala")??"")===cod);
      if (!ingresso) throw new Error("Sala não encontrada");
      espectadorRef.current=ingresso.espectador===true||vagaEspectadora(ingresso.vaga);
      espelhoPublicoRef.current=false;setEspectador(espectadorRef.current);
      if(espectadorRef.current)setVerJogo(true);
      if (comConvite) {
        conviteInicial.current.token = undefined;
        // Não manter o segredo na URL depois de entrar: a vaga reservada já permite reconexão.
        window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      }
      partidaSaldoRef.current=null;creditoAnterior.current="";
      cliente.current?.fechar();
      receptor.current?.fechar();
      modoDireto.current=permiteEntradaDireta(ingresso.jogo);
      receptor.current = new ReceptorEspelho(msg => cliente.current?.enviar(msg), entregarQuadro, setCaminho);
      cliente.current = new ClienteSala(ingresso, aoMensagem, (e, mot) => { setConexao(e); setMotivo(mot);confirmado.current=null;if(e==="conectado"&&modoDireto.current&&!espectadorRef.current){const novo=new EmissorEntradaRede();emissor.current=novo;cliente.current?.enviar({t:"entrada",d:novo.criar(CONTROLE_SOLTO,true)});}else emissor.current=null;if(e!=="conectado")espelhoPublicoRef.current=false;entradaVisualRef.current.conectado=e==="conectado";if(e!=="conectado"){entradaVisualRef.current.entrada=CONTROLE_SOLTO;entradaVisualRef.current.latencia=null;setLatenciaWilddraw(null);} },ms=>{entradaVisualRef.current.latencia=ms;setLatenciaWilddraw(ms);});
    } catch (e) {
      setErro((e as Error).message || "Não deu para entrar na sala");
    } finally {
      setEntrando(false);
    }
  };

  // Veio pelo QR Code: entra direto.
  useEffect(() => {
    const c = normalizarCodigo(params.get("sala") ?? "");
    if (c.length === 4) void entrar(c);
    return () => { cliente.current?.fechar(); receptor.current?.fechar(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lê o controle 60 vezes por segundo e manda assim que muda; repete o estado de tempos em tempos (se uma mensagem
  // se perder numa reconexão, a tela não fica com a direção "presa").
  useEffect(() => {
    controles.ligar();
    let anterior: EntradaControle = CONTROLE_SOLTO;
    let ultimoEnvio = 0,ultimoViaSala=0;
    let quadro = 0, pausaAntes=false;
    let bloqueadoTutorial=false;
    const ler = () => {
      const tutorialAberto=!!document.querySelector("dialog[data-tutorial-curto][open]");
      if(tutorialAberto&&!bloqueadoTutorial)controles.limparEntrada();
      const c = controles.ler();
      const menu=estadoMenuRef.current;if(menu.wilddraw&&c.pausa&&!pausaAntes&&!menu.aberto)setPainel(true);pausaAntes=c.pausa;
      const bruto: EntradaControle = menu.wilddraw&&(menu.aberto||c.pausa||document.hidden)?CONTROLE_SOLTO:{ x: c.direcao, eixoX: c.eixoX, eixoY: c.eixoY, a: c.a, b: c.b, p: c.pausa };
      const filtrado=filtrarEntradaTutorial(bruto,tutorialAberto,bloqueadoTutorial);bloqueadoTutorial=filtrado.bloqueado;const agora=filtrado.entrada;
      entradaVisualRef.current.entrada=agora;
      const instante = performance.now();
      const mudou=!mesmaEntrada(agora,anterior),e=emissor.current,habilitado=!!e&&confirmado.current===e.geracao;
      if(!espectadorRef.current&&!modoDireto.current&&(mudou||instante-ultimoEnvio>REENVIO_MS)){cliente.current?.enviar({t:"entrada",d:agora});ultimoEnvio=instante;}
      else if(!espectadorRef.current&&e&&(mudou||instante-ultimoEnvio>(habilitado?80:REENVIO_MS))){const d=e.criar(agora,!habilitado);const direto=habilitado&&receptor.current?.enviarDireto(d);if(!direto||instante-ultimoViaSala>REENVIO_MS){cliente.current?.enviar({t:"entrada",d});ultimoViaSala=instante;}ultimoEnvio=instante;}
      if(mudou){anterior=agora;setSinal(agora);}
      quadro = requestAnimationFrame(ler);
    };
    quadro = requestAnimationFrame(ler);
    // Com a aba em segundo plano o requestAnimationFrame para: um intervalo de reserva mantém o envio.
    const reserva = window.setInterval(() => { if (document.hidden) { cancelAnimationFrame(quadro); ler(); } }, ENVIO_MS);
    return () => { cancelAnimationFrame(quadro); window.clearInterval(reserva); controles.desligar(); };
  }, [controles]);

  // Tela acesa enquanto joga (quando o navegador deixa).
  useEffect(() => {
    if (conexao !== "conectado") return;
    let trava: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request("screen").then(l => { trava = l; }).catch(() => undefined);
    return () => { void trava?.release().catch(() => undefined); };
  }, [conexao]);

  const sair = () => {
    modoDireto.current=false;emissor.current=null;confirmado.current=null;
    partidaSaldoRef.current=null;creditoAnterior.current="";
    cliente.current?.fechar({ t: "sair" });
    cliente.current = null;
    navegar("/gestao/games");
  };

  const eu = jogadores.find(j => j.vaga === minhaVaga);
  const cor = lugar?.cor ?? CORES_JOGADORES[(minhaVaga ?? 0)%8];
  const jogoAtual = lugar?.jogo || jogo;
  const nomeDoJogo = JOGOS.find(j => j.id === jogoAtual)?.nome ?? "Games";
  const def = JOGAVEIS[jogoAtual];
  const botoes = def?.modos.find(m => m.valor === lugar?.modo)?.botoes ?? def?.botoes ?? { a: "A", b: "B" };

  const vistaCheia = conexao !== "fechada" && !resultado && verJogo && !!partidaEsp && fase !== "lobby";
  const mudarVista = () => {
    if(espectadorRef.current)return;
    const v = !verJogo;
    setVerJogo(v);
    try { localStorage.setItem("nord-games-ver-jogo", v ? "1" : "0"); } catch { /* sem armazenamento */ }
  };
  const mudarSom = () => {if(jogo==="limiar")salvarPreferenciasSomWilddraw({efeitosAtivos:mudo},conta);else mudar({mudo:!mudo});};

  if (!conexao || (conexao === "fechada" && !cliente.current)) {
    return (
      <div {...dadosAcessibilidade} className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center gap-4 p-6">
        <div className="self-end"><BotaoConfigGames onClick={() => setPainel(true)} /></div>
        <div className="text-center">
          <Gamepad2 className="mx-auto h-12 w-12 text-orange-500" />
          <h1 className="mt-2 text-2xl font-black text-slate-800">Controle pelo celular</h1>
          <p className="text-sm text-slate-500">Digite o código que aparece na tela grande, ou leia o QR Code.</p>
        </div>
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); if (codigo.length === 4) void entrar(codigo); }}>
          <label className="block text-xs font-bold text-slate-500">Código da sala
            <input value={codigo} onChange={e => setCodigo(normalizarCodigo(e.target.value))} inputMode="text" autoCapitalize="characters" autoComplete="off"
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white py-3 text-center font-mono text-3xl font-black tracking-[0.4em] text-slate-800 outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
          </label>
          {erro && <p className="text-sm font-semibold text-rose-600" role="alert">{erro}</p>}
          {motivo && <p className="text-sm text-slate-500">{motivo}</p>}
          <button type="submit" disabled={codigo.length !== 4 || entrando} className="w-full rounded-2xl bg-orange-500 py-3 text-lg font-black text-white disabled:opacity-50">
            {entrando ? "Entrando…" : "Entrar na sala"}
          </button>
        </form>
        {painel && <PainelControles soToque semVibracao ajustesVideo={ajustesVideo} ajustesAudio={ajustesAudio} onFechar={() => setPainel(false)} />}
      </div>
    );
  }

  return (
    <div {...dadosAcessibilidade} className="fixed inset-0 z-[80] flex flex-col bg-slate-950 text-white" data-denso style={{ touchAction: "none", "--ng-opacidade":perfil.opacidade/100 } as CSSProperties} onPointerDown={() => som.destravar()} onTouchStart={() => som.destravar()}>
      {espectador&&<header className="flex min-h-12 shrink-0 items-center gap-2 border-b border-white/10 bg-slate-950 px-3 pt-[env(safe-area-inset-top)]">
        <p role="status" className="min-w-0 flex-1 py-1 text-left text-xs font-bold">Espectador · {permiteEspelhoEspectador(jogo)?"aguardando vaga":"aguardando vaga (sem espelho neste jogo)"}</p>
        <BotaoConfigGames onClick={() => setPainel(true)} />
        <button type="button" onClick={sair} aria-label="Sair da sala" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10"><LogOut className="h-5 w-5" /></button>
      </header>}
      {!espectador && !vistaCheia && <header className="flex items-center gap-3 px-4 py-3" style={{ boxShadow: `inset 0 -3px 0 ${cor}` }}>
        {eu && <AvatarCorpo config={lerAvatar(eu.avatar, eu.idUsuario)} altura={48} acao={resultado?.venceu ? "vitoria" : "parado"} />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-black" style={{ color: cor }} title={nomeExibicaoJogo(eu?.nome,"Jogador")}>{nomeExibicaoJogo(eu?.nome,"Jogador")}</p>
          <p className="truncate text-xs text-white/60">{nomeDoJogo} · sala {cliente.current?.ingresso.codigo}{jogo==="limiar"&&latenciaWilddraw!==null?" · "+latenciaWilddraw+" ms":""}</p>
        </div>
        <span className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold ${conexao === "conectado" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`} aria-live="polite">
          {conexao === "conectado" ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
          {conexao === "conectado" ? "Conectado" : conexao === "fechada" ? "Sala fechada" : "Reconectando…"}
        </span>
        <button disabled={espectador} type="button" aria-pressed={verJogo} aria-label={verJogo ? "Ver só o controle" : "Ver o jogo aqui"} title={verJogo ? "Ver só o controle" : "Ver o jogo aqui"}
          onClick={mudarVista}
          className={`rounded-xl p-2 ${verJogo ? "bg-cyan-500/30" : "bg-white/10"}`}>{verJogo ? <Monitor className="h-5 w-5" /> : <MonitorOff className="h-5 w-5" />}</button>
        <button type="button" onClick={mudarSom} aria-label={mudo ? "Ligar som" : "Desligar som"} className="rounded-xl bg-white/10 p-2">
          {mudo ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        {!espectador&&!painel&&(fase==="lobby"||fase==="fimRodada"||fase==="fimPartida")&&conexao==="conectado"&&<TutorialCurtoAcesso key={conta+":"+jogoAtual} jogo={jogoAtual} compacto reduzirMovimento={perfil.reduzirMovimento}/>}
        <BotaoConfigGames onClick={() => setPainel(true)} />
        <button disabled={espectador} type="button" onClick={() => { if(jogo==="limiar")setPainel(true);else controles.tocar("pausa"); }} aria-label={jogo==="limiar"?"Menu pessoal":"Pausar"} className="rounded-xl bg-white/10 p-2"><Pause className="h-5 w-5" /></button>
        <button type="button" onClick={sair} aria-label="Sair da sala" className="rounded-xl bg-white/10 p-2"><LogOut className="h-5 w-5" /></button>
      </header>}
      {!espectador && vistaCheia && <div className="absolute right-3 top-[max(.75rem,env(safe-area-inset-top))] z-20"><BotaoConfigGames onClick={() => setPainel(true)} /></div>}

      {vistaCheia&&partidaEsp?.jogo==="limiar"&&<div data-latencia-wilddraw={latenciaWilddraw??""} aria-label={conexao==="reconectando"?"Reconectando":latenciaWilddraw===null?"Medindo latência":"Latência "+latenciaWilddraw+" milissegundos"} className="pointer-events-none absolute bottom-[max(.25rem,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 rounded-full border border-amber-200/40 bg-slate-950/75 px-2 py-1 text-[11px] text-amber-100">{conexao==="reconectando"?"Reconectando":latenciaWilddraw===null?"— ms":latenciaWilddraw+" ms"}</div>}
      {!espectador&&partidaEsp?.jogo === "bombas" && partidaEsp.modo === "campanha" && <button type="button" onClick={() => controles.tocar("pausa")} className={`rounded-xl bg-amber-300 px-3 py-2 font-black text-slate-950 ${vistaCheia ? "absolute left-3 top-14 z-20" : "mx-4"}`}>START · Entrar na campanha (1 vida extra)</button>}
      <main className={`flex min-h-0 flex-1 flex-col items-center justify-center text-center ${vistaCheia ? "" : "gap-3 px-4"}`}>
        {conexao !== "fechada" && !resultado && verJogo && partidaEsp && fase !== "lobby" ? (
          <div className="flex h-full w-full flex-col">
            <TelaEspelho key={partidaEsp.numero} partida={partidaEsp} assinar={assinar} jogarDomino={jogarDomino} idUsuarioDescobertas={usuario?.id} onResumoWilddraw={setResumoWilddraw} entradaVisualWilddraw={lerEntradaVisualWilddraw} direcaoLocal={!espectador&&conexao==="conectado"&&!painel?sinal.x:undefined} perfil={perfil} telaCheia />
          </div>
        ) : conexao === "fechada" ? (
          <>
            <p className="text-2xl font-black">Sala encerrada</p>
            <p className="text-sm text-white/60">{motivo}</p>
            <button type="button" onClick={() => navegar("/gestao/games")} className="rounded-xl bg-white px-5 py-2 font-black text-slate-900">Voltar aos Games</button>
          </>
        ) : resultado ? (
          <>
            <p className="text-xs font-black uppercase tracking-widest text-white/50">Fim da partida</p>
            <p className="text-3xl font-black">{resultado.venceu ? "🏆 Você venceu!" : `${resultado.colocacao}º lugar`}</p>
            <p className="text-lg font-bold">+{resultado.pontos.toLocaleString("pt-BR")} pts{resultado.registro?.inNovoRecorde ? " · Novo recorde!" : ""}</p>
            {resultado.registro?.novas.map(c => <p key={c.cdConquista} className="rounded-xl bg-amber-400/20 px-3 py-1 text-sm font-bold text-amber-200">Conquista: {c.nmConquista}</p>)}
          </>
        ) : (
          <>
            {mao && fase === "jogando" ? <MaoNoCelular mao={mao} /> : <p className="text-xl font-black" aria-live="polite">{(rodadaEmCurso && !partidaEsp ? (jogoAtual==="limiar"?"Você entrou na sala. Aguarde uma transição segura ou a próxima partida.":"Você entrou na sala. Aguarde uma vaga na próxima partida.") : FASE[fase]) ?? ""}</p>}
            {aviso && <p className="rounded-xl bg-white/10 px-3 py-1 text-sm font-bold">{aviso}</p>}
            <ul className="flex flex-wrap justify-center gap-1.5" aria-label="Jogadores na sala">
              {jogadores.map(j => (
                <li key={j.vaga} className={`flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-xs ${j.conectado ? "" : "opacity-40"}`}>
                  <Avatar config={lerAvatar(j.avatar, j.idUsuario)} tamanho={20} semFundo />{j.nome.split(" ")[0]}{j.vaga === 0 ? " (tela)" : ""}
                </li>
              ))}
            </ul>
          </>
        )}
      </main>

      {!espectador&&conexao !== "fechada" && !(partidaEsp?.jogo === "domino" && verJogo && fase !== "lobby") && (
        <div className={vistaCheia ? "ng-overlay pointer-events-none absolute inset-x-0 bottom-[env(safe-area-inset-bottom)] z-10" : undefined}>
          {!vistaCheia && <p className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-white/50" aria-label="O que o controle está mandando">
            Mandando:
            {(["cima", "baixo", "esquerda", "direita"] as const).map(d => (
              <span key={d} className={`rounded px-1.5 ${sinal.x === d ? "bg-emerald-400 text-slate-950" : "bg-white/10"}`}>{{ cima: "↑", baixo: "↓", esquerda: "←", direita: "→" }[d]}</span>
            ))}
            <span className={`rounded px-1.5 ${sinal.a ? "bg-emerald-400 text-slate-950" : "bg-white/10"}`}>A</span>
            <span className={`rounded px-1.5 ${sinal.b ? "bg-emerald-400 text-slate-950" : "bg-white/10"}`}>B</span>
          </p>}
          <ControleVirtual controles={controles} rotuloA={botoes.a} rotuloB={botoes.b} sobreposto={vistaCheia && partidaEsp?.jogo === "limiar"} vibracao={jogo==="limiar"?undefined:perfil.vibracao} />
        </div>
      )}
      {painel && <PainelControles soToque semVibracao={jogo!=="limiar"} ajustesVideo={jogo==="limiar"?undefined:ajustesVideo} ajustesAudio={jogo==="limiar"?undefined:ajustesAudio} temaWilddraw={jogo=="limiar"} onFechar={() => setPainel(false)} acoesGerais={vistaCheia||jogo==="limiar" ? <section className="space-y-3">
        <p role="status">{conexao === "reconectando" ? "Reconectando…" : caminho === "direto" ? "Conexão direta pelo Wi-Fi" : "Jogo pela internet"} · sala {cliente.current?.ingresso.codigo}{jogo==="limiar"&&latenciaWilddraw!==null?" · "+latenciaWilddraw+" ms":""}</p>
        <div className="flex flex-wrap gap-2">
          <button disabled={espectador} type="button" className="min-h-11 rounded-lg bg-white/10 px-3" onClick={() => { mudarVista(); setPainel(false); }}>{verJogo?"Ver só o controle":"Ver o jogo aqui"}</button>
          <button type="button" className="min-h-11 rounded-lg bg-white/10 px-3" onClick={mudarSom}>{mudo ? "Ligar som" : "Desligar som"}</button>
          {jogo==="limiar"?<button type="button" className="min-h-11 rounded-lg bg-white/10 px-3" onClick={()=>setPainel(false)}>Voltar à partida</button>:<button disabled={espectador} type="button" className="min-h-11 rounded-lg bg-white/10 px-3" onClick={() => { controles.tocar("pausa"); setPainel(false); }}>Pausar / continuar</button>}
          <button type="button" className="min-h-11 rounded-lg bg-rose-900 px-3" onClick={sair}>Sair da sala</button>
        </div>{jogo==="limiar"&&<><p className="rounded-lg bg-amber-100/10 p-2" role="status">Menu pessoal. A partida continua para os aliados; sua entrada fica suspensa até fechar.</p>{resumoWilddraw?<FichaPausaWilddraw resumoPausa={resumoWilddraw}/>:<p>Ative a visualização do jogo para consultar a ficha da sua vaga.</p>}<details><summary>Preferências visuais do Wilddraw</summary><ConteudoConfiguracoesWilddraw secao="visual" idUsuario={usuario?.id} durantePartida/></details><details><summary>Som e vibração do Wilddraw</summary><ConteudoConfiguracoesWilddraw secao="som" idUsuario={usuario?.id} durantePartida/></details></>}
      </section> : undefined} />}
    </div>
  );
}
