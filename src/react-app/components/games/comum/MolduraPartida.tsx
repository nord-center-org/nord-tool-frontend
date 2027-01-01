import "../entrada/perfilArena.css";
import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { BookOpen, Pause, Play, RotateCcw, Settings, Smartphone, Volume2, VolumeX, X } from "lucide-react";
import { AuthContext } from "@/react-app/hooks/useAuth";
import { AbasEmulador, type AbaEmulador } from "../entrada/AbasEmulador";
import PainelSlots from "../entrada/PainelSlots";
import type { AdaptadorSlotNativo } from "./estadoSlotNativo";
import Avatar from "@/react-app/components/avatar/Avatar";
import type { AvatarConfig } from "@/react-app/utils/avatar";
import type { Dificuldade, Entrada } from "@/react-app/utils/games/bombas";
import type { EntradasRemotas, MaoPrivada } from "@/react-app/utils/games/sala";
import type { MetaEspelho } from "@/react-app/utils/games/espelho";
import { textoLatencia, type Leitura as LeituraLatencia } from "../rede/latencia";
import { iniciarLaco } from "../motor2d/laco";
import { som } from "../audio/sintetizador";
import AjustesMixagemJogo from "../audio/AjustesMixagemJogo";
import {aplicarVolumesDaConta} from "../audio/volumesConta";
import AjustesAcessibilidade from "../entrada/AjustesAcessibilidade";
import {usePerfilArena} from "../entrada/usePerfilArena";
import {reduzirEfeitos,type PerfilArena} from "../entrada/perfilArena";
import { Controles, LeitorDaPartida, mostrarControleNaTela } from "../entrada/entrada";
import PainelControles from "../entrada/PainelControles";
import PainelVagasGamepad from "../entrada/PainelVagasGamepad";
import ControleVirtual from "../entrada/ControleVirtual";
import { CORES_JOGADORES } from "../central/sprites";
import HudVagasNord from "./HudVagasNord";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";

/** Uma vaga da partida: bot, quem está na tela (teclado/toque) ou um celular da sala ({@code controle} = vaga na sala). */
export interface VagaJogo { nome: string; bot: Dificuldade | null; avatar: AvatarConfig; controle?: number; /** Identidade interna da vaga remota, nunca enviada no espelho. */ idRemoto?: number; /** Gamepad próprio nesta tela (2º, 3º… controle). */ gamepad?: number; gamepadToken?:string; /** Esta tela é só desta vaga (o celular dela): pode mostrar o que é segredo dela. */ privada?: boolean; /** Vaga disponível para entrar com Start (apenas jogos que oferecem isso). */ reserva?: boolean }

export type FasePartida = "contagem" | "jogando" | "fimRodada" | "fimPartida";

export interface ResultadoPartida { vencedor: number | null; vitorias: number[]; rodadas: number; /** Pontos do próprio jogo (somados nas rodadas), quando o jogo tem placar. */ pontos?: number[]; retomadaDeSlot?: boolean }

/** O fim de uma rodada: quem venceu (ou o time) — null nos dois é empate/derrota sozinho. */
export interface FimRodada { definitiva?: boolean; vencedores?: number[]; vencedor: number | null; time?: number | null; pontos?: number[]; classificacao?: string[] }

/** Estado resumido para o placar (atualizado algumas vezes por segundo). */
export interface InfoPlacar { tempo: number; alerta?: boolean; jogadores: { vivo: boolean; texto?: string }[] }

/**
 * O motor de um jogo: regras + desenho. A moldura cuida de rodadas, contagem, pausa, som, placar, controles e fim.
 * {@code passo} roda 60 vezes por segundo; {@code desenhar} a cada quadro (com {@code alfa} para interpolar).
 */
export interface MotorJogo {
  slot?: AdaptadorSlotNativo;
  iniciarRodada(): void;
  prontoParaJogar?(): boolean;
  start?(indice: number): boolean;
  passo(entradas: Entrada[]): FimRodada | null;
  desenhar(alfa: number, dt: number, fase: FasePartida, vencedor: number | null): void;
  placar(): InfoPlacar;
  redimensionar(): void;
  destruir(): void;
  /** Espelho (tela): o estado como a vaga {@code para} pode ver, já pronto para JSON (sem segredos dos outros). */
  quadro?(para: number): unknown;
  /** Espelho (tela): os eventos desde o último quadro (para os celulares tocarem sons e efeitos); esvazia a lista. */
  tirarEventos?(): unknown[];
  /** Espelho (celular): aplica um quadro recebido e roda os efeitos dos eventos. */
  aplicar?(estado: unknown, eventos: unknown[]): void;
}

export interface GanchosMotor {
  /** Avisa quem caiu (vibra o celular dessa vaga). */
  morte(indice: number): void;
  jogarDomino?(acao: import("@/react-app/utils/games/sala").ComandoDomino): void;
  entradaAtiva?(): boolean;
  botTemporario?(indice: number): boolean;
  direcaoVisual?(): import("@/react-app/utils/games/bombas").Direcao|null|undefined;
  acessibilidade?(): {movimento:boolean;flash:boolean};
  /** Vibração curta para quem está na tela (ex.: pegou item). */
  vibrarLocal(indice: number, padrao: number | number[]): void;
  /** Manda o que só esta vaga pode ver (a mão) para o celular dela; vagas sem celular ignoram. */
  privado(indice: number, dados: MaoPrivada): void;
}

interface Props {
  titulo: string;
  modoRotulo: string;
  /** Texto do topo: cenário, regra da rodada… */
  detalhe: string;
  vagas: VagaJogo[];
  vitoriasParaVencer: number;
  /** Rótulos dos botões A e B no controle da tela. */
  botoes: { a: string; b: string };
  ajudaTeclado: string;
  /** Música da partida (bpm); 0 = sem trilha (o próprio jogo toca, como no Ritmo). */
  bpm?: number;
  criarMotor: (caixa: HTMLDivElement, ganchos: GanchosMotor) => MotorJogo;
  onSair: () => void;
  onFim?: (r: ResultadoPartida) => void;
  avisoFim?: ReactNode;
  acaoFim?: { rotulo: string; aoClicar: () => void };
  subtitulo?: string;
  remotas?: EntradasRemotas;
  botTemporario?: (indice:number)=>boolean;
  /** O host pode retomar um slot somente antes de outros jogadores conectarem. */
  slotsBloqueados?: boolean;
  slotsMotivo?: string;
  latencias?:readonly LeituraLatencia[];
  onFase?: (f: FasePartida) => void;
  onMorte?: (indice: number) => void;
  /** Dados privados de uma vaga (vão só para o celular dela). */
  onPrivado?: (indice: number, dados: MaoPrivada) => void;
  /**
   * Espelho: chamado ~30 vezes por segundo durante o jogo (e devagar fora dele) com o que os celulares precisam para
   * desenhar a partida; {@code quadro(i)} dá o estado como a vaga i pode ver.
   */
  onQuadros?: (q: { n: number; eventos: unknown[]; meta: MetaEspelho; quadro: (i: number) => unknown }) => void;
  /** Sozinho: rótulos do fim (cumpriu o desafio ou não). */
  textosSolo?: { venceu: string; perdeu: string };
  /** Guia opcional do jogo; abre num diálogo e suspende a partida e a contagem. */
  guia?: ReactNode;
  guiaInicial?: boolean;
  onGuiaFechado?: () => void;
  onCoopLocal?: () => void;
  cooperativoContinuo?: boolean;
  umaRodada?: boolean;
  telaLimpa?: boolean;
  placarSobreposto?: boolean;
  /** HUD compacto de oito vagas, opt-in por jogo. */
  hudVagasCompacto?: boolean;
  contagemNoMotor?: boolean;
  controlesNaMesa?: boolean;
  perfilEntrada?: import("../entrada/entrada").PerfilEntradaJogo;
}


/** Moldura comum das partidas: placar, contagem, rodadas, pausa, fim e controles (teclado, toque e celulares). */
export default function MolduraPartida({
  titulo, modoRotulo, detalhe, vagas, vitoriasParaVencer, botoes, ajudaTeclado, bpm = 128, criarMotor, onSair, onFim, avisoFim, acaoFim,
  subtitulo, remotas, botTemporario, slotsBloqueados, slotsMotivo, latencias=[], onFase, onMorte, onPrivado, onQuadros, textosSolo = { venceu: "🏆 Desafio cumprido!", perdeu: "Não foi dessa vez!" },
  guia, guiaInicial = false, onGuiaFechado, onCoopLocal, cooperativoContinuo = false, umaRodada = false, telaLimpa = false, placarSobreposto = false, hudVagasCompacto = false, contagemNoMotor = false, controlesNaMesa = false, perfilEntrada = "padrao",
}: Props) {
  const caixa = useRef<HTMLDivElement>(null);
  const motor = useRef<MotorJogo | null>(null);
  const controles = useMemo(() => new Controles(), []);
  useEffect(()=>controles.definirPerfilEntrada(perfilEntrada),[controles,perfilEntrada]);
  const [fps,setFps]=useState<number|null>(null);
  const [fase, setFase] = useState<FasePartida>("contagem");
  const faseRef = useRef<FasePartida>("contagem");
  const [contagem, setContagem] = useState(3);
  const [pausado, setPausado] = useState(false);
  const pausadoRef = useRef(false);
  const conta=useContext(AuthContext)?.usuario?.id;
  const {perfil,mudar}=usePerfilArena(conta);
  const perfilRef=useRef<PerfilArena>(perfil);perfilRef.current=perfil;
  const {mudo,volume,escala:tamanho}=perfil;
  const setMudo=(valor:boolean)=>mudar({mudo:valor});
  useEffect(()=>{som.definirMudo(mudo);som.definirVolume(volume/100);},[mudo,volume]);
  useEffect(()=>{aplicarVolumesDaConta(conta);},[conta]);
  const [placar, setPlacar] = useState<InfoPlacar | null>(null);
  const [vitorias, setVitorias] = useState<number[]>(() => vagas.map(() => 0));
  const vitoriasRef = useRef<number[]>(vagas.map(() => 0));
  const pontosRef = useRef<number[] | null>(null);
  const [rodada, setRodada] = useState(1);
  const rodadaRef = useRef(1);
  const [ultimo, setUltimo] = useState<FimRodada | null>(null);
  const ultimoRef = useRef<FimRodada | null>(null);
  const [toque, setToque] = useState(() => mostrarControleNaTela());
  const ajustes = useRef<HTMLDialogElement>(null);
  const [abaAjustes,setAbaAjustes]=useState<AbaEmulador>("sistema");
  const redeProtegida=slotsBloqueados??!!remotas;
  const retomadaDeSlot=useRef(false);
  const slotsMotivoRef=useRef(slotsMotivo);
  slotsMotivoRef.current=slotsMotivo;
  const redeProtegidaRef=useRef(redeProtegida);
  redeProtegidaRef.current=redeProtegida;
  const suspensoPorAjustes=useCallback(()=>!redeProtegidaRef.current&&!!ajustes.current?.open,[]);
  const abrirAjustes=()=>{setAbaAjustes("sistema");ajustes.current?.showModal();};
  const mudarMedida=(tipo:"tamanho"|"volume",valor:number)=>mudar(tipo==="tamanho"?{escala:valor===65||valor===85?valor:100}:{volume:valor});
  const onFimRef = useRef(onFim);
  onFimRef.current = onFim;
  const onFaseRef = useRef(onFase);
  onFaseRef.current = onFase;
  const botTemporarioRef = useRef(botTemporario);
  botTemporarioRef.current = botTemporario;
  const onMorteRef = useRef(onMorte);
  onMorteRef.current = onMorte;
  const onPrivadoRef = useRef(onPrivado);
  onPrivadoRef.current = onPrivado;
  const onQuadrosRef = useRef(onQuadros);
  onQuadrosRef.current = onQuadros;
  const contagemRef = useRef(3);
  const criarRef = useRef(criarMotor);
  criarRef.current = criarMotor;
  const local = useMemo(() => vagas.findIndex(v => !v.bot && v.controle === undefined && v.gamepad === undefined), [vagas]);
  const solo = vagas.length === 1;
  const metaVitorias = solo ? 1 : vitoriasParaVencer;
  const dialogoGuia = useRef<HTMLDialogElement>(null);
  const botaoGuia = useRef<HTMLButtonElement>(null);
  const [guiaAberto, setGuiaAberto] = useState(guiaInicial && !!guia);
  const guiaAbertoRef = useRef(guiaAberto);
  guiaAbertoRef.current = guiaAberto;

  useEffect(() => {
    const dialogo = dialogoGuia.current;
    if (guiaAberto) { dialogo?.showModal(); botaoGuia.current?.focus({ preventScroll: true }); som.pararMusica(); }
    else dialogo?.close();
  }, [guiaAberto]);

  const fecharGuia = () => {
    setGuiaAberto(false);
    onGuiaFechado?.();
    if (faseRef.current === "jogando" && !pausadoRef.current && bpm > 0) som.tocarMusica(bpm);
  };

  const mudarFase = useCallback((f: FasePartida) => {
    faseRef.current = f;
    setFase(f);
    onFaseRef.current?.(f);
  }, []);

  const novaRodada = useCallback(() => {
    motor.current?.iniciarRodada();
    ultimoRef.current = null;
    setUltimo(null);
    setContagem(3);
    mudarFase("contagem");
  }, [mudarFase]);

  // Monta o motor uma vez (canvas 2D ou cena 3D dentro da caixa).
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    retomadaDeSlot.current=false;
    const m = criarRef.current(el, {
      morte: i => { controles.vibrarVaga(i,local,[60,40,120],perfilRef.current.vibracao); onMorteRef.current?.(i); },
      vibrarLocal: (i, p) => { controles.vibrarVaga(i,local,p,perfilRef.current.vibracao); },
      privado: (i, d) => onPrivadoRef.current?.(i, d),
      botTemporario: i => botTemporarioRef.current?.(i) ?? false,
      acessibilidade:()=>reduzirEfeitos(perfilRef.current,window.matchMedia("(prefers-reduced-motion: reduce)").matches),
      entradaAtiva: () => faseRef.current === "jogando" && !pausadoRef.current && !guiaAbertoRef.current && !suspensoPorAjustes(),
    });
    motor.current = m;
    m.iniciarRodada();
    const obs = new ResizeObserver(() => m.redimensionar());
    obs.observe(el);
    return () => { obs.disconnect(); m.destruir(); motor.current = null; };
  }, [local,suspensoPorAjustes,controles]);

  useEffect(() => {
    contagemRef.current = contagem;
    if (fase !== "contagem" || guiaAberto) return;
    if (contagem <= 0 && motor.current?.prontoParaJogar) {
      const checar = window.setInterval(() => {
        if (pausadoRef.current || guiaAbertoRef.current || !motor.current?.prontoParaJogar?.()) return;
        window.clearInterval(checar);
        som.contagem(true);
        if (bpm > 0) som.tocarMusica(bpm);
        mudarFase("jogando");
      }, 45);
      return () => window.clearInterval(checar);
    }
    if (contagem <= 0) {
      som.contagem(true);
      if (bpm > 0) som.tocarMusica(bpm);
      mudarFase("jogando");
      return;
    }
    if (!contagemNoMotor) som.contagem(false);
    const t = setTimeout(() => setContagem(c => c - 1), 700);
    return () => clearTimeout(t);
  }, [fase, contagem, bpm, mudarFase, guiaAberto, contagemNoMotor]);

  useEffect(() => () => som.pararMusica(), []);

  // Laço: lê os controles, avança o motor e desenha.
  useEffect(() => {
    controles.ligar();
    const leitor = new LeitorDaPartida(vagas, controles, local);
    let pausaAnterior = false;
    let passos = 0;
    let nQuadro = 0;
    // Espelho: manda o quadro para os celulares (30/s jogando; 4/s parado, para as telas de contagem e fim).
    const espelhar = (m: MotorJogo) => {
      const cb = onQuadrosRef.current;
      if (!cb || !m.quadro) return;
      const ativo = faseRef.current === "jogando" && !pausadoRef.current && !guiaAbertoRef.current;
      if (passos % (ativo ? 2 : 15) !== 0) return;
      cb({
        n: ++nQuadro,
        eventos: m.tirarEventos?.() ?? [],
        meta: {
          fase: faseRef.current, contagem: contagemRef.current, pausado: pausadoRef.current || guiaAbertoRef.current, rodada: rodadaRef.current,
          vitorias: vitoriasRef.current, placar: m.placar(), ultimo: ultimoRef.current ? { vencedor: ultimoRef.current.vencedor, time: ultimoRef.current.time ?? null } : null,
        },
        quadro: i => m.quadro!(i),
      });
    };
    let ultimoPlacar = 0;
    let tempoTotal = 0;
    let inicioFps=performance.now(),quadrosFps=0;
    const resetFps=()=>{inicioFps=performance.now();quadrosFps=0;setFps(null);};document.addEventListener("visibilitychange",resetFps);
    const atualizar = () => {
      const m = motor.current;
      if (!m) return;
      const leitura = leitor.ler(remotas);
      const { entradas } = leitura;
      if(suspensoPorAjustes())return;
      const consumiuStart = leitura.inicios.map(i => m.start?.(i) ?? false).some(Boolean);
      const pausa = leitura.pausa && !consumiuStart;
      if (pausa && !pausaAnterior && faseRef.current === "jogando" && !guiaAbertoRef.current) {
        pausadoRef.current = !pausadoRef.current;
        setPausado(pausadoRef.current);
        if (pausadoRef.current) som.pararMusica(); else if (bpm > 0) som.tocarMusica(bpm);
      }
      pausaAnterior = pausa;
      passos++;
      if (faseRef.current !== "jogando" || pausadoRef.current || guiaAbertoRef.current) { espelhar(m); return; }
      const fim = m.passo(entradas);
      espelhar(m);
      if (!fim) return;
      som.pararMusica();
      ultimoRef.current = fim;
      setUltimo(fim);
      if (fim.pontos) pontosRef.current = (pontosRef.current ?? vagas.map(() => 0)).map((p, i) => p + (fim.pontos?.[i] ?? 0));
      const novo = [...vitoriasRef.current];
      if (fim.vencedores) fim.vencedores.forEach(i => { novo[i] += 1; });
      else if (fim.time !== null && fim.time !== undefined) vagas.forEach((_v, i) => { if (i % 2 === fim.time) novo[i] += 1; });
      else if (fim.vencedor !== null) novo[fim.vencedor] += 1;
      vitoriasRef.current = novo;
      setVitorias(novo);
      if (umaRodada || fim.definitiva || novo.some(n => n >= metaVitorias) || solo) {
        if (fim.vencedor !== null || (fim.time !== null && fim.time !== undefined)) som.vitoria(); else som.morte();
        mudarFase("fimPartida");
        const campeao = novo.findIndex(n => n >= metaVitorias);
        onFimRef.current?.({ vencedor: campeao >= 0 ? campeao : null, vitorias: novo, rodadas: rodadaRef.current, pontos: pontosRef.current ?? undefined, retomadaDeSlot: retomadaDeSlot.current });
      } else {
        mudarFase("fimRodada");
      }
    };
    const desenhar = (alfa: number, dt: number) => {
      const m = motor.current;
      if (!m) return;
      tempoTotal += dt;
      const agora=performance.now();if(document.hidden){inicioFps=agora;quadrosFps=0;}else{quadrosFps++;if(agora-inicioFps>=1000){setFps(Math.round(quadrosFps*1000/(agora-inicioFps)));inicioFps=agora;quadrosFps=0;}}
      const suspenso = pausadoRef.current || guiaAbertoRef.current || suspensoPorAjustes();
      m.desenhar(faseRef.current === "jogando" && !suspenso ? alfa : 1, suspenso ? 0 : dt, faseRef.current, ultimoRef.current?.vencedor ?? null);
      if (tempoTotal - ultimoPlacar > 0.15) {
        ultimoPlacar = tempoTotal;
        setPlacar(m.placar());
      }
    };
    const laco = iniciarLaco(atualizar, desenhar);
    return () => { document.removeEventListener("visibilitychange",resetFps);laco.parar(); controles.desligar(); };
  }, [controles, vagas, remotas, local, metaVitorias, bpm, solo, mudarFase, umaRodada, suspensoPorAjustes]);

  const proximaRodada = () => { rodadaRef.current += 1; setRodada(rodadaRef.current); novaRodada(); };
  const revanche = () => {
    retomadaDeSlot.current=false;
    vitoriasRef.current = vagas.map(() => 0);
    pontosRef.current = null;
    setVitorias(vitoriasRef.current);
    rodadaRef.current = 1;
    setRodada(1);
    novaRodada();
  };
  const alternarPausa = () => {
    pausadoRef.current = !pausadoRef.current;
    setPausado(pausadoRef.current);
    if (pausadoRef.current) som.pararMusica(); else if (bpm > 0) som.tocarMusica(bpm);
  };
  const tempo = placar ? `${Math.floor(placar.tempo / 60)}:${String(placar.tempo % 60).padStart(2, "0")}` : "--:--";
  const nomeVencedor = ultimo ? (ultimo.time !== null && ultimo.time !== undefined ? `Time ${ultimo.time === 0 ? "Ímpar (P1, P3…)" : "Par (P2, P4…)"}` : ultimo.vencedor !== null ? (hudVagasCompacto?nomeDaVagaJogo(vagas,ultimo.vencedor):`P${ultimo.vencedor + 1} · ${vagas[ultimo.vencedor].nome}`) : "Empate") : "";
  const campeao = vitorias.findIndex(v => v >= metaVitorias);

  const adaptador = motor.current?.slot;
  const configSlot=adaptador?JSON.stringify([1,adaptador.config,metaVitorias]):undefined;
  const bloqueioSlot=slotsMotivo??(redeProtegida?"Slots ficam bloqueados enquanto há outros jogadores conectados à sala.":!conta?"Entre na sua conta para usar os slots.":!adaptador?"Este jogo ainda não oferece save de partida por slot.":fase!=="jogando"?"Comece a partida para salvar ou carregar.":undefined);
  const capturar=()=>{
    if(slotsMotivoRef.current||redeProtegidaRef.current||faseRef.current!=="jogando"||!ajustes.current?.open)return null;
    const origem=motor.current?.slot;
    if(!origem||origem!==adaptador)return null;
    const estado=origem.salvar();
    if(estado===null||estado===undefined)return null;
    return {versao:1,estado,rodada:rodadaRef.current,vitorias:[...vitoriasRef.current],pontos:pontosRef.current?.slice()??null};
  };
  const restaurar=(valor:unknown)=>{
    if(slotsMotivoRef.current||redeProtegidaRef.current||faseRef.current!=="jogando"||!ajustes.current?.open||!valor||typeof valor!=="object")return false;
    const origem=motor.current?.slot;
    if(!origem||origem!==adaptador)return false;
    const d=valor as {versao?:number;estado?:unknown;rodada?:number;vitorias?:number[];pontos?:number[]|null};
    const placa=(v:unknown):v is number[]=>Array.isArray(v)&&v.length===vagas.length&&v.every(x=>typeof x==="number"&&Number.isFinite(x)&&Math.abs(x)<1e9);
    if(d.versao!==1||!d.rodada||!Number.isSafeInteger(d.rodada)||d.rodada<1||d.rodada>10000||!placa(d.vitorias)||d.vitorias.some(x=>!Number.isInteger(x)||x<0||x>=metaVitorias)||(d.pontos!==null&&!placa(d.pontos)))return false;
    if(!origem.carregar(d.estado))return false;
    retomadaDeSlot.current=true;
    rodadaRef.current=d.rodada;setRodada(d.rodada);vitoriasRef.current=[...d.vitorias];setVitorias(vitoriasRef.current);
    pontosRef.current=d.pontos?.slice()??null;ultimoRef.current=null;setUltimo(null);setPlacar(motor.current?.placar()??null);
    return true;
  };

  return (
    <div data-games-arena data-nord-acessibilidade data-texto={perfil.textoGrande?"grande":undefined} data-contraste={perfil.altoContraste?"alto":undefined} data-movimento={perfil.reduzirMovimento?"reduzido":undefined} data-flash={perfil.reduzirFlash?"reduzido":undefined} style={{"--ng-opacidade":perfil.opacidade/100} as CSSProperties} className="fixed inset-0 z-[80] flex flex-col bg-slate-950 text-white" onPointerDown={() => som.destravar()} onKeyDown={() => som.destravar()}>
      {!telaLimpa && <><header className="flex flex-wrap items-center gap-2 px-3 py-2 sm:px-4">
        <button type="button" onClick={onSair} aria-label="Sair do jogo" className="rounded-xl bg-white/10 p-2 hover:bg-white/20"><X className="h-5 w-5" /></button>
        <div className="mr-auto min-w-0">
          <p className="truncate text-sm font-black">{titulo} · {modoRotulo}</p>
          <p className="text-xs text-white/60">{subtitulo ? `${subtitulo} · ` : ""}{detalhe}{solo || cooperativoContinuo ? "" : ` · rodada ${rodada} · vence quem fizer ${vitoriasParaVencer}`}</p>
        </div>
        <span className={`rounded-xl px-3 py-1.5 font-mono text-lg font-black tabular-nums ${placar?.alerta ? "animate-pulse bg-red-600" : "bg-white/10"}`} aria-label="Tempo restante">{tempo}</span>
        {guia && <button type="button" onClick={() => setGuiaAberto(true)} aria-label="Como jogar" className="rounded-xl bg-white/10 p-2 hover:bg-white/20"><BookOpen className="h-5 w-5" /></button>}
        <button type="button" onClick={() => { som.definirMudo(!mudo); setMudo(!mudo); if (mudo && fase === "jogando" && bpm > 0) som.tocarMusica(bpm); }} aria-label={mudo ? "Ligar som" : "Desligar som"} className="rounded-xl bg-white/10 p-2 hover:bg-white/20">
          {mudo ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        <button type="button" aria-label="Configurações do jogo" aria-haspopup="dialog" title="Configurações do jogo"
          onClick={abrirAjustes}
          className="rounded-xl bg-white/10 p-2 hover:bg-white/20"><Settings className="h-5 w-5" /></button>
        <button type="button" onClick={alternarPausa} disabled={fase !== "jogando"} aria-label={pausado ? "Continuar" : "Pausar"} className="rounded-xl bg-white/10 p-2 hover:bg-white/20 disabled:opacity-40">
          {pausado ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
        </button>
      </header>

      {hudVagasCompacto?<HudVagasNord vagas={vagas} placar={placar?.jogadores} vitorias={vitorias} mostrarVitorias={!solo&&!cooperativoContinuo}/>:<>
      <ul className="flex gap-1.5 overflow-x-auto px-3 pb-2 sm:px-4" aria-label="Jogadores">
        {vagas.map((v, i) => {
          const j = placar?.jogadores[i];
          return (
            <li key={i} className={`flex shrink-0 items-center gap-2 rounded-xl px-2 py-1 ${j && !j.vivo ? "opacity-40" : ""}`} style={{ background: `${CORES_JOGADORES[i]}26`, boxShadow: `inset 0 0 0 2px ${CORES_JOGADORES[i]}` }}>
              <Avatar config={v.avatar} tamanho={28} semFundo className="[image-rendering:pixelated]" />
              <div className="leading-tight">
                <p className="text-xs font-black" style={{ color: CORES_JOGADORES[i] }}><span className="ng-identidade-acessivel" aria-hidden="true">{i+1} · </span>{v.nome||`Jogador ${i+1}`}{v.bot ? " 🤖" : (v.controle ?? 100) < 100 ? " 📱" : ""}</p>
                <p className="text-[11px] tabular-nums text-white/80">{j?.texto ?? ""}{solo || cooperativoContinuo ? "" : ` · ★${vitorias[i]}`}</p>
              </div>
            </li>
          );
        })}
      </ul></>}</>}
      {telaLimpa && <button type="button" aria-label="Configurações do jogo" aria-haspopup="dialog"
        onClick={abrirAjustes}
        className="absolute right-3 top-[max(.75rem,env(safe-area-inset-top))] z-20 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-slate-950/55 text-white hover:bg-slate-900 focus-visible:ring-2 focus-visible:ring-rose-300">
        <Settings className="h-5 w-5" aria-hidden />
      </button>}
      {telaLimpa && placarSobreposto && <div data-games-placar className="pointer-events-none absolute left-2 right-16 top-[max(.75rem,env(safe-area-inset-top))] z-10 flex flex-wrap items-center gap-1 text-xs">
        <span className="rounded-md bg-slate-950/80 px-2 py-1 font-mono font-bold tabular-nums" aria-label="Tempo restante">{tempo}</span>
        {hudVagasCompacto?<HudVagasNord sobreposto vagas={vagas} placar={placar?.jogadores} vitorias={vitorias} mostrarVitorias={!solo&&!cooperativoContinuo}/>:<>
        {placar?.jogadores.map((j, i) => j?.texto && <span key={i} className="rounded-md bg-slate-950/80 px-2 py-1 font-semibold" style={{ borderBottom: "2px solid " + CORES_JOGADORES[i] }}>
          P{i + 1}: {j.texto}{solo || cooperativoContinuo ? "" : ` · ★${vitorias[i]}`}
        </span>)}</>}
      </div>}
      <div className={`relative flex min-h-0 flex-1 items-center justify-center overflow-hidden ${telaLimpa ? "" : "px-2"}`}>
        <div ref={caixa} className="relative flex shrink-0 items-center justify-center overflow-hidden" style={{ width: `${tamanho}%`, height: `${tamanho}%` }} />
        {fase === "contagem" && !contagemNoMotor && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <span key={contagem} className="animate-[ping_0.7s_ease-out] text-8xl font-black drop-shadow-[0_6px_0_rgba(0,0,0,.6)]">{contagem > 0 ? contagem : "JÁ!"}</span>
          </div>
        )}
        {pausado && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/60">
            <p className="text-3xl font-black">Pausado</p>
            <p className="text-xs text-white/80">{fps===null?"Medindo FPS":`FPS: ${fps}`} · Tela {tamanho}% · {controles.config.estilo}</p>
            {!!latencias.length&&<ul className="max-h-24 overflow-y-auto text-xs text-white/80" aria-label="RTT pela sala">{latencias.map(l=><li key={l.vaga}>{textoLatencia(l,vagas.find(v=>v.controle===l.vaga)?.nome??`Vaga ${l.vaga}`)}</li>)}</ul>}
            <button type="button" onClick={alternarPausa} className="rounded-xl bg-white px-5 py-2 font-black text-slate-900">Continuar</button>
            {onCoopLocal && <button type="button" onClick={onCoopLocal} className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-5 py-2 font-bold text-slate-950"><Smartphone className="h-4 w-4" />Coop local · celulares como joystick</button>}
            {!telaLimpa && <button type="button" onClick={onSair} className="rounded-xl bg-white/15 px-5 py-2 font-bold">Sair para a Central</button>}
          </div>
        )}
        {(fase === "fimRodada" || fase === "fimPartida") && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/55 p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center text-slate-900 shadow-2xl">
              <p className="text-xs font-black uppercase tracking-widest text-slate-500">{fase === "fimPartida" ? "Fim da partida" : `Fim da rodada ${rodada}`}</p>
              {fase === "fimPartida" && campeao >= 0 ? (
                <>
                  <div className="mx-auto mt-3 w-24 rounded-2xl p-1" style={{ background: CORES_JOGADORES[campeao] }}>
                    <Avatar config={vagas[campeao].avatar} tamanho={88} />
                  </div>
                  <p className="mt-3 text-2xl font-black">{solo || cooperativoContinuo ? textosSolo.venceu : (hudVagasCompacto?`🏆 ${nomeDaVagaJogo(vagas,campeao)} venceu!`:`🏆 P${campeao + 1} venceu!`)}</p>
                  <p className="text-sm text-slate-500">{vagas[campeao].nome}</p>
                </>
              ) : (
                <p className="mt-2 text-2xl font-black">{solo || cooperativoContinuo ? textosSolo.perdeu : nomeVencedor === "Empate" ? "Empate!" : `${nomeVencedor} venceu a rodada`}</p>
              )}
              {!!ultimo?.classificacao?.length && (
                <ol aria-label="Classificação da rodada" className="mt-3 grid max-h-[28dvh] grid-cols-2 gap-1 overflow-y-auto text-left text-xs">
                  {ultimo.classificacao.map((nome, i) => <li key={i} className="truncate rounded-lg bg-slate-100 px-2 py-1.5"><strong>{i + 1}º</strong> {nome}</li>)}
                </ol>
              )}
              {!ultimo?.classificacao?.length && !solo && !cooperativoContinuo && (
                <ol className="mt-4 space-y-1 text-left text-sm">
                  {vagas.map((v, i) => ({ v, i })).sort((a, b) => vitorias[b.i] - vitorias[a.i]).map(({ v, i }) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full" style={{ background: CORES_JOGADORES[i] }} />
                      {hudVagasCompacto?<span className="min-w-0 truncate font-bold" title={nomeDaVagaJogo(vagas,i)}>{nomeDaVagaJogo(vagas,i)}</span>:<><span className="font-bold">P{i + 1}</span><span className="truncate text-slate-500">{v.nome}</span></>}
                      <span className="ml-auto font-black tabular-nums">{"★".repeat(vitorias[i]) || "–"}</span>
                    </li>
                  ))}
                </ol>
              )}
              {fase === "fimPartida" && avisoFim}
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {fase === "fimRodada" ? (
                  <button type="button" autoFocus onClick={proximaRodada} className="rounded-xl bg-orange-500 px-5 py-2.5 font-black text-white hover:bg-orange-600">Próxima rodada</button>
                ) : acaoFim ? (
                  <button type="button" autoFocus onClick={acaoFim.aoClicar} className="rounded-xl bg-orange-500 px-5 py-2.5 font-black text-white hover:bg-orange-600">{acaoFim.rotulo}</button>
                ) : (
                  <button type="button" autoFocus onClick={revanche} className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 font-black text-white hover:bg-orange-600"><RotateCcw className="h-4 w-4" />Revanche</button>
                )}
                <button type="button" onClick={onSair} className="rounded-xl bg-slate-100 px-5 py-2.5 font-bold text-slate-700 hover:bg-slate-200">Central</button>
                {onCoopLocal && <button type="button" onClick={onCoopLocal} className="inline-flex items-center gap-2 rounded-xl bg-cyan-100 px-4 py-2.5 text-sm font-bold text-cyan-950"><Smartphone className="h-4 w-4" />Coop local</button>}
              </div>
            </div>
          </div>
        )}
      </div>

      {controlesNaMesa ? null : telaLimpa ? (local >= 0 && toque && <div className="pointer-events-none absolute inset-x-0 bottom-[env(safe-area-inset-bottom)] z-[9]">
        <ControleVirtual controles={controles} rotuloA={botoes.a} rotuloB={botoes.b} vibracao={perfil.vibracao} />
      </div>) : local < 0 ? (
        <p className="px-4 py-2 text-center text-xs text-white/50">Todos jogam pelos celulares · Esc pausa</p>
      ) : toque ? (
        <ControleVirtual controles={controles} rotuloA={botoes.a} rotuloB={botoes.b} vibracao={perfil.vibracao} />
      ) : (
        <p className="px-4 py-2 text-center text-xs text-white/50">{ajudaTeclado}</p>
      )}
      <dialog ref={ajustes} data-sem-atalho aria-labelledby="tit-ajustes-arena" style={{ colorScheme: "dark" }} onClose={()=>setToque(mostrarControleNaTela())}
        className="m-auto max-h-[90dvh] w-[min(94vw,670px)] overflow-y-auto rounded-2xl border border-white/20 bg-slate-950 p-0 text-white backdrop:bg-slate-950/80">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-slate-950 p-4">
          <div><p className="text-[10px] font-black uppercase tracking-[.25em] text-cyan-300">Nord Games</p><h2 id="tit-ajustes-arena" className="text-xl font-black">Configurações do jogo</h2></div>
          <button data-voltar-fechar type="button" onClick={() => ajustes.current?.close()} aria-label="Fechar configurações" className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 hover:bg-white/20"><X size={20} aria-hidden /></button>
        </div>
        <div className="space-y-3 p-3 text-sm sm:p-4">
          <AbasEmulador abas={["sistema","video","audio","controles","toque","slots","rede"]} ativa={abaAjustes} mudar={setAbaAjustes}>
            {abaAjustes==="sistema"&&<section className="space-y-2 rounded-xl border border-white/10 p-3">
              <h3 className="font-bold text-cyan-200">{titulo} · {modoRotulo}</h3>
              <p className="text-white/70">{detalhe} · {tempo} restantes</p>
              <ul className="space-y-1">{vagas.map((v,i)=><li key={i}>{v.nome}: {placar?.jogadores[i]?.texto||"na largada"}</li>)}</ul>
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={fase!=="jogando"} onClick={()=>{ajustes.current?.close();alternarPausa();}} className="min-h-10 rounded-lg bg-white/15 px-3 disabled:opacity-40">{pausado?"Continuar":"Pausar"}</button>
                <button type="button" onClick={onSair} className="min-h-10 rounded-lg bg-rose-900 px-3 hover:bg-rose-800">Sair do jogo</button>
              </div>
            </section>}
            {abaAjustes==="rede"&&<section className="space-y-2 rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
              <h3 className="font-bold text-cyan-200">Ambiente online</h3>
              <p className="text-white/70">{remotas?"Sala ativa. As preferências valem só nesta tela.":"Esta partida está no modo local."}</p>
              <p className="text-xs text-white/80">{fps===null?"Medindo FPS":"FPS: "+fps} · Escala de tela: {tamanho}% · Perfil de controle: {controles.config.estilo}</p>
              <p className="text-xs text-white/60">RTT de ida e volta pela sala WebSocket (não mede atraso físico do controle).</p><ul className="space-y-1 text-xs" aria-label="Diagnóstico por vaga">{vagas.map((v,i)=>{const l=latencias.find(l=>l.vaga===v.controle);return <li key={i} className={l?.estado==="sem-resposta"||(l?.mediaMs??0)>50?"text-amber-200":"text-white/70"}>{v.bot?`${v.nome}: bot local`:v.controle===undefined?`${v.nome}: local (RTT não aplicável)`:l?textoLatencia(l,v.nome):`${v.nome}: aguardando medida`}</li>;})}</ul>
              {!remotas&&onCoopLocal&&<button type="button" onClick={()=>{ajustes.current?.close();onCoopLocal();}} className="rounded-lg bg-white/15 px-3 py-2">Configurar celulares como controle</button>}
            </section>}
            {abaAjustes==="audio"&&<section className="space-y-3 rounded-xl bg-white/5 p-3">
              <AjustesMixagemJogo key={conta??"anonimo"} conta={conta}/><label className="block">Volume · {volume}%<input className="block w-full accent-cyan-300" type="range" min="0" max="100" step="5" value={volume} onChange={e=>mudarMedida("volume",Number(e.target.value))}/></label>
              <label className="flex gap-2"><input type="checkbox" checked={mudo} onChange={e=>setMudo(e.target.checked)}/>Silenciar</label>
            </section>}
            {abaAjustes==="video"&&<><AjustesAcessibilidade perfil={perfil} mudar={mudar}/><label className="grid gap-2">Escala da tela<select className="rounded-lg bg-slate-900 p-2 ring-1 ring-white/15" value={tamanho} onChange={e=>mudarMedida("tamanho",Number(e.target.value))}>
              <option value={100}>Preencher área disponível</option><option value={85}>85%</option><option value={65}>65%</option>
            </select></label></>}
            {(abaAjustes==="controles"||abaAjustes==="toque")&&<>
              {abaAjustes==="controles"&&<><p className="text-xs text-white/70">{ajudaTeclado}</p><PainelVagasGamepad roteador={controles.roteadorDispositivos} nomes={vagas.map(v=>v.nome)} local={local}/></>}
              <PainelControles embutido semVibracao abaEmbutida={abaAjustes} onFechar={()=>ajustes.current?.close()}/>
            </>}
            {abaAjustes==="slots"&&<PainelSlots key={conta+"|"+adaptador?.id+"|"+configSlot} conta={conta} jogo={adaptador?.id} config={configSlot} bloqueio={bloqueioSlot} capturar={capturar} restaurar={restaurar}/>}
          </AbasEmulador>
          <form method="dialog"><button className="w-full rounded-lg bg-cyan-300 p-2 font-bold text-slate-950">Voltar ao jogo</button></form>
        </div>
      </dialog>
      {guia && (
        <dialog ref={dialogoGuia} aria-labelledby="titulo-guia-jogo" onCancel={e => { e.preventDefault(); fecharGuia(); }}
          style={{ colorScheme: "dark" }} className="m-auto max-h-[90dvh] w-[min(94vw,720px)] overflow-hidden rounded-3xl border border-white/15 bg-slate-950 p-0 text-white shadow-2xl backdrop:bg-slate-950/85">
          <div className="flex max-h-[90dvh] flex-col p-5 sm:p-8">
            <div className="mb-5 flex shrink-0 items-center justify-between gap-3">
              <h2 id="titulo-guia-jogo" className="text-xl font-black">Como jogar · {titulo}</h2>
              <button type="button" onClick={fecharGuia} aria-label="Fechar guia" className="rounded-xl bg-white/10 p-2 hover:bg-white/20"><X className="h-5 w-5" /></button>
            </div>
            <div className="min-h-0 overflow-y-auto pr-1">{guiaAberto && guia}</div>
            <button ref={botaoGuia} type="button" onClick={fecharGuia} className="mt-6 w-full shrink-0 rounded-2xl bg-amber-300 px-5 py-3 font-black text-slate-950 hover:bg-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{fase === "contagem" ? "Vamos jogar!" : "Voltar à partida"}</button>
          </div>
        </dialog>
      )}
    </div>
  );
}
