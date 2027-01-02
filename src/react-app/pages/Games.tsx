import {destinosEspectadores,permiteEspelhoEspectador,pacoteEspectador,type DestinoEspectador} from "@/react-app/utils/games/espectador";
import { pertenceAVaga, entradaDaIdentidade, mapaElenco, pacoteParaVaga, vagaRedeValida, identidadeValida, botTemporarioDaVaga } from "@/react-app/utils/games/presenca";
import "@/react-app/components/games/central/CentralGamesFixa.css";
import { armazenamentoJogos, lerPreferenciasJogos, salvarPreferenciasJogos } from "@/react-app/utils/games/preferenciasJogos";
import { sortearSerieFormula } from "@/react-app/utils/games/microSerie";
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Gamepad2, Heart, Home, Keyboard, LibraryBig, Lock, Medal, Monitor, Smartphone, Users } from "lucide-react";
import BotaoConfigGames from "@/react-app/components/games/entrada/BotaoConfigGames";
import PainelControles from "@/react-app/components/games/entrada/PainelControles";
import { useDistribuicaoLocal } from "@/react-app/hooks/useDistribuicaoLocal";
import SeletorP1 from "@/react-app/components/games/entrada/SeletorP1";
import VinculosLocais from "@/react-app/components/games/entrada/VinculosLocais";
import ProgressoPerfil from "@/react-app/components/games/central/ProgressoPerfil";
import LauncherGames from "@/react-app/components/games/central/LauncherGames";
import EmulacaoNaoLiberada from "@/react-app/components/games/central/EmulacaoNaoLiberada";
import BibliotecaImportada from "@/react-app/components/games/central/BibliotecaImportada";
import ControlesConectados from "@/react-app/components/games/central/ControlesConectados";
import CapaJogo from "@/react-app/components/games/central/CapaJogo";
import { CORES_JOGADORES, avatarDaVaga } from "@/react-app/components/games/central/sprites";
import FichaJogo from "@/react-app/components/games/central/FichaJogo";
import PainelTelemetriaGames from "@/react-app/components/games/central/PainelTelemetriaGames";
import FeedbackJogo from "@/react-app/components/games/central/FeedbackJogo";
import { ContextoMonitorLocal } from "@/react-app/components/games/comum/ContextoMonitorLocal";
import { MonitorLocalJogo } from "@/react-app/utils/games/monitorLocalJogo";
import { marcaConsentimento, tipoTela } from "@/react-app/utils/games/telemetriaGames";
import { ConfigCopa, ProximaCopa, type OpcoesCopaMista } from "@/react-app/components/games/central/ConfigCopa";
import { AberturaCopa, VinhetaCopa, type VagaAbertura } from "@/react-app/components/games/central/AberturaCopa";
import { PodioCopa, TabelaCopa } from "@/react-app/components/games/central/CopaTelas";
import { PlayerSnesNaSala, SalasDisponiveisSnes, SalasNativas } from "@/react-app/components/games/rede/SalaSnesOnline";
import { comNomesAtuais, lerJogosRecentes, registrarJogoRecente, type JogoRecente } from "@/react-app/utils/games/jogosRecentes";
import { useSessaoSnes } from "@/react-app/components/games/rede/useSessaoSnes";
import { DiagnosticoSala, ehEcoLatencia, INTERVALO_SONDA_MS } from "@/react-app/components/games/rede/diagnosticoSala";
import type { Leitura as LeituraLatencia } from "@/react-app/components/games/rede/latencia";
import SalaPainel from "@/react-app/components/games/central/SalaPainel";
import ModoTela from "@/react-app/components/games/central/ModoTela";
import FundoGamer from "@/react-app/components/games/central/FundoGamer";
import AvatarCorpo from "@/react-app/components/games/central/AvatarCorpo";
import ConfigPartida from "@/react-app/components/games/central/ConfigPartida";
import MenuArcade, { BotaoPaddock } from "@/react-app/components/games/central/MenuArcade";
import { configPadrao, ehJogavel, modoEfetivo, MODOS_COPA_RAPIDA, type ConfigJogo } from "@/react-app/utils/games/registroJogos";
import { ClienteSala, type EstadoConexao } from "@/react-app/components/games/rede/ClienteSala";
import type { FaseBombas, ResultadoBombas, VagaBombas } from "@/react-app/components/games/jogos/bombas/BombasTaticas";
import { som } from "@/react-app/components/games/audio/sintetizador";
import { useAuth } from "@/react-app/hooks/useAuth";
import { podeAcessar } from "@/react-app/utils/sessao";
import { avatarService } from "@/react-app/services/AvatarService";
import { gamesService, salasService, type GameRegistro } from "@/react-app/services/GamesService";
import { EntradasRemotas, type JogadorSala, type MaoPrivada } from "@/react-app/utils/games/sala";
import type { MetaEspelho } from "@/react-app/utils/games/espelho";
import { TransmissorEspelho } from "@/react-app/components/games/rede/Espelho";
import { lerAvatar } from "@/react-app/utils/avatar";
import { abrirControleBluetooth, situacaoControleBluetooth } from "@/react-app/utils/controleBluetooth";
import { classificacao, colocacoes, novaCopa, registrarPartida, resumoDaCopa, sortearCopa, terminou, type Copa } from "@/react-app/utils/games/copa";
import { pontosBombas } from "@/react-app/utils/games/pontuacao";
import { lerLiberacaoJogos, jogoNaLiberacao } from "@/react-app/utils/games/liberacaoJogos";
import { FILTROS_CENTRAL, JOGOS, JOGOS_DA_VITRINE, destaquesDaCentral, filtrarJogos, type FiltrosCentral, type Jogo } from "@/react-app/utils/games/catalogo";
import type { Bioma, Dificuldade } from "@/react-app/utils/games/bombas";
import type { ModoHex } from "@/react-app/utils/games/hexagonos";
import type { CenarioHex } from "@/react-app/components/games/jogos/hexagonos/motorHexagonos";
import type { TemaEncaixe } from "@/react-app/components/games/jogos/encaixe/motorEncaixe";
import type { ModoEncaixe } from "@/react-app/utils/games/encaixe";
import type { ModoDuelo } from "@/react-app/utils/games/duelo";
import type { CenarioDuelo } from "@/react-app/components/games/jogos/duelo/motorDuelo";
import type { ModoNaval } from "@/react-app/utils/games/naval";
import type { ModoHorda } from "@/react-app/utils/games/horda";
import type { ModoMasmorra } from "@/react-app/utils/games/masmorra";
import type { Arena as ArenaCoroa, ModoCoroa } from "@/react-app/utils/games/coroa";
import type { ModoEspacial, Setor } from "@/react-app/utils/games/espacial";
import type { BiomaLimiar, ModoLimiar } from "@/react-app/utils/games/limiar";
import type { ModoTorres, Paisagem } from "@/react-app/utils/games/torres";
import type { ModoDefesa } from "@/react-app/utils/games/defesa";
import type { ModoPescaria } from "@/react-app/utils/games/pescaria";
import type { ModoMineracao } from "@/react-app/utils/games/mineracao";
import type { ModoKart, PistaKart } from "@/react-app/utils/games/kart";
import type { ArenaTanques, ModoTanques } from "@/react-app/utils/games/tanques";
import type { MapaFps, ModoFps } from "@/react-app/utils/games/fps";
import type { ModoCozinha, TemaCozinha } from "@/react-app/utils/games/cozinha";
import type { Andamento, ModoRitmo } from "@/react-app/utils/games/ritmo";
import type { ModoChefao, TipoChefe } from "@/react-app/utils/games/chefao";
import type { CidadeCaos, ModoCaos } from "@/react-app/utils/games/caos";
import type { MinaMineracao } from "@/react-app/components/games/jogos/mineracao/motorMineracao";
import type { MarPescaria } from "@/react-app/components/games/jogos/pescaria/motorPescaria";
import type { MapaDefesa } from "@/react-app/components/games/jogos/defesa/motorDefesa";
import type { TemaMasmorra } from "@/react-app/components/games/jogos/masmorra/motorMasmorra";
import type { CenarioHorda } from "@/react-app/components/games/jogos/horda/motorHorda";
import type { ModoCartas } from "@/react-app/utils/games/cartas";
import type { MesaCartas } from "@/react-app/components/games/jogos/cartas/motorCartas";
import type { TemaNaval } from "@/react-app/components/games/jogos/naval/motorNaval";
import type { ModoArkanoid } from "@/react-app/utils/games/arkanoid";
import { PISTAS_MICRO, type ModoMicro, type PistaMicro } from "@/react-app/utils/games/microCorrida";
import type { CursoParkour, ModoParkour } from "@/react-app/utils/games/parkour";
import type { CampoFut, ModoFut } from "@/react-app/utils/games/futebolArcade";
import type { ArenaFight, ModoFight } from "@/react-app/utils/games/arenaFighter";

// O 3D (three.js) só carrega quando alguém abre um jogo 3D.
const SumoHexagonos = lazy(() => import("@/react-app/components/games/jogos/hexagonos/SumoHexagonos"));
const BombasTaticas = lazy(() => import("@/react-app/components/games/jogos/bombas/BombasTaticas"));
const EncaixeVersus = lazy(() => import("@/react-app/components/games/jogos/encaixe/EncaixeVersus"));
const DueloMeioDia = lazy(() => import("@/react-app/components/games/jogos/duelo/DueloMeioDia"));
const AberturaUno = lazy(() => import("@/react-app/components/games/jogos/cartas/AberturaUno"));
const CartasDaVirada = lazy(() => import("@/react-app/components/games/jogos/cartas/CartasDaVirada"));
const VazaBlefe = lazy(() => import("@/react-app/components/games/jogos/truco/VazaBlefe"));
const MesaDomino = lazy(() => import("@/react-app/components/games/jogos/domino/MesaDomino"));
const CoroaMaldita = lazy(() => import("@/react-app/components/games/jogos/coroa/CoroaMaldita"));
const BatataQuente = lazy(() => import("@/react-app/components/games/jogos/batata/BatataQuente"));
const ArkanoidDuel = lazy(() => import("@/react-app/components/games/jogos/arkanoid/ArkanoidDuel"));
const CarreiraMicro = lazy(() => import("@/react-app/components/games/jogos/micro/CarreiraMicro"));
const ArenaBombasAoVivo = lazy(() => import("@/react-app/components/games/jogos/bombas/MenuBombas").then(m => ({ default: m.ArenaDemonstracao })));
const MicroAbertura3d = lazy(() => import("@/react-app/components/games/jogos/micro/MicroAbertura3d"));
const MicroPistas = lazy(() => import("@/react-app/components/games/jogos/micro/MicroPistas"));
const ParkourPrecision = lazy(() => import("@/react-app/components/games/jogos/parkour/ParkourPrecision"));
const FutebolArcade = lazy(() => import("@/react-app/components/games/jogos/futebol/FutebolArcade"));
const ArenaReliquia = lazy(() => import("@/react-app/components/games/jogos/reliquia/ArenaReliquia"));
const TycoonBoard = lazy(() => import("@/react-app/components/games/jogos/tycoon/TycoonBoard"));
const RunGun = lazy(() => import("@/react-app/components/games/jogos/runGun/RunGun"));
const ArenaFighter = lazy(() => import("@/react-app/components/games/jogos/fighter/ArenaFighter"));
const LimiarDosArcos = lazy(() => import("@/react-app/components/games/jogos/limiar/LimiarDosArcos"));
const TorresColapso = lazy(() => import("@/react-app/components/games/jogos/torres/TorresColapso"));
const DefesaBase = lazy(() => import("@/react-app/components/games/jogos/defesa/DefesaBase"));
const PescariaSubmarino = lazy(() => import("@/react-app/components/games/jogos/pescaria/PescariaSubmarino"));
const CorridaOuro = lazy(() => import("@/react-app/components/games/jogos/mineracao/CorridaOuro"));
const KartTurbo = lazy(() => import("@/react-app/components/games/jogos/kart/KartTurbo"));
const TanquesAco = lazy(() => import("@/react-app/components/games/jogos/tanques/TanquesAco"));
const ArenaVoxel = lazy(() => import("@/react-app/components/games/jogos/fps/ArenaVoxel"));
const CozinhaCaotica = lazy(() => import("@/react-app/components/games/jogos/cozinha/CozinhaCaotica"));
const BatalhaBanda = lazy(() => import("@/react-app/components/games/jogos/ritmo/BatalhaBanda"));
const ChefaoColossal = lazy(() => import("@/react-app/components/games/jogos/chefao/ChefaoColossal"));
const CaosUrbano = lazy(() => import("@/react-app/components/games/jogos/caos/CaosUrbano"));
const CorridaEspacial = lazy(() => import("@/react-app/components/games/jogos/espacial/CorridaEspacial"));
const FugaMasmorra = lazy(() => import("@/react-app/components/games/jogos/masmorra/FugaMasmorra"));
const HordaZumbi = lazy(() => import("@/react-app/components/games/jogos/horda/HordaZumbi"));
const GuerraNaval = lazy(() => import("@/react-app/components/games/jogos/naval/GuerraNaval"));

const LIBERACAO = lerLiberacaoJogos(import.meta.env.VITE_NORDGAMES_AMBIENTE, import.meta.env.VITE_NORDGAMES_LIBERACAO, JOGOS.map(j => j.id));
type SerieFormula = { ordem: PistaMicro[]; dificuldade: Dificuldade };


function ProximoGrandePremio({ nome, avancar }: { nome: string; avancar: () => void }) {
  const [restam, setRestam] = useState(5);
  const callback = useRef(avancar);
  useEffect(() => { callback.current = avancar; }, [avancar]);
  useEffect(() => {
    const inicio = performance.now();
    const timer = window.setInterval(() => {
      const segundos = Math.max(0, 5 - Math.floor((performance.now() - inicio) / 1000));
      setRestam(segundos);
      if (segundos === 0) {
        window.clearInterval(timer);
        callback.current();
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, []);
  return <p role="status" className="mt-3 rounded border border-red-400/40 bg-slate-950 px-3 py-2 text-sm font-bold text-white">
    Próximo circuito: {nome} · {restam ? `${restam} s` : "Largando"}
  </p>;
}

const CHAVE_FAVORITOS = "@NordTool:games:favoritos";

function lerFavoritos(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}

function guardarFavoritos(f: Set<string>) {
  try { localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify([...f])); } catch { /* sem armazenamento */ }
}

type PedidoOnline = { jogo: string; tipo: "normal" | "rapido" | "campanha"; fase?: number };

interface Partida { jogo: string; vagas: VagaBombas[]; modo: string; cenario: string; vitorias: number; dificuldade: Dificuldade; inicio: number; numero: number; etapaCampanha?: number }

type Registro = { estado: "salvando" } | { estado: "salvo"; pontos: number; r: GameRegistro } | { estado: "erro" };

/** O que aparece no fim da partida: pontos, recorde e conquistas novas. */
function AvisoRegistro({ registro }: { registro: Registro | null }) {
  if (!registro) return null;
  if (registro.estado === "salvando") return <p className="mt-3 text-xs text-slate-400" aria-live="polite">Salvando o resultado…</p>;
  if (registro.estado === "erro") return <p className="mt-3 text-xs text-amber-700" aria-live="polite">Não deu para salvar o resultado agora.</p>;
  const { pontos, r } = registro;
  return (
    <div className="mt-3 space-y-1.5" aria-live="polite">
      <p className="text-sm font-black text-slate-700">+{pontos.toLocaleString("pt-BR")} pts{r.inNovoRecorde ? <span className="ml-2 rounded-md bg-amber-400 px-1.5 py-0.5 text-xs text-amber-950">Novo recorde!</span> : null}</p>
      {r.novas.map(c => (
        <p key={c.cdConquista} className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 px-2 py-1 text-xs font-bold text-amber-900 ring-1 ring-amber-200">
          <Medal className="h-4 w-4 text-amber-500" />Conquista: {c.nmConquista}
        </p>
      ))}
    </div>
  );
}

/** Individual → Games: a Central de Jogos (estilo launcher de console) e as partidas. */
const nomeAtualDoJogo = (id: string) => JOGOS.find(jogo => jogo.id === id)?.nome;

export default function GamesPage() {
  const { usuario } = useAuth();
  const podeEmular = podeAcessar(usuario?.permissoes, "GAMES_EMULACAO");
  const [buscaUrl] = useSearchParams();
  const navegar = useNavigate();
  const parametroAba = buscaUrl.get("aba");
  const menuId = buscaUrl.get("jogo");
  const aba = parametroAba === "salas" || parametroAba === "biblioteca" ? parametroAba : "inicio";
  const dono = usuario?.id ? String(usuario.id) : "";
  const liberados = useMemo(() => new Set(JOGOS.filter(j => jogoNaLiberacao(LIBERACAO, j.id, dono)).map(j => j.id)), [dono]);
  const vitrine = useMemo(() => JOGOS_DA_VITRINE.filter(j => liberados.has(j.id)), [liberados]);
  const destaques = useMemo(() => destaquesDaCentral(vitrine), [vitrine]);
  const jogosCopa = useMemo(() => vitrine.filter(j => j.disponivel && !!MODOS_COPA_RAPIDA[j.id]), [vitrine]);
  const categorias = useMemo(() => [...new Set(vitrine.map(j => j.categoria))].sort((a, b) => a.localeCompare(b, "pt-BR")), [vitrine]);
  const menuDoJogo = vitrine.find(j => j.id === menuId && ehJogavel(j.id));
  const [historico, setHistorico] = useState(() => ({ dono, jogos: lerJogosRecentes(armazenamentoJogos(), dono) }));
  const recentes = comNomesAtuais(historico.dono === dono ? historico.jogos : lerJogosRecentes(armazenamentoJogos(), dono), nomeAtualDoJogo).filter(j => j.tipo !== "nord" || vitrine.some(item => "nativo-" + item.id === j.chave));
  const [fichaImportada, setFichaImportada] = useState<{ dono: string; chave: string } | null>(null);
  const registrarRecente = useCallback((jogo: JogoRecente) => {
    if (dono) setHistorico({ dono, jogos: registrarJogoRecente(armazenamentoJogos(), dono, jogo) });
  }, [dono]);
  const registrarSnes = useCallback((jogo: { id: string; nome: string }) => {
    registrarRecente({ chave: "catalogo-" + jogo.id, tipo: "snes", nome: jogo.nome.replace(/\.(sfc|smc)$/i, "") });
  }, [registrarRecente]);
  const sessaoSnes = useSessaoSnes(podeEmular ? dono : "", registrarSnes);
  const abaUrl = (qual: "inicio" | "biblioteca" | "salas") => {
    const params = new URLSearchParams(buscaUrl);
    params.delete("jogo");
    if (qual !== "inicio") params.set("aba", qual); else params.delete("aba");
    const busca = params.toString();
    return `/gestao/games${busca ? `?${busca}` : ""}`;
  };
  const [filtrosSalvos, setFiltros] = useState<FiltrosCentral>(FILTROS_CENTRAL);
  const filtros = useMemo<FiltrosCentral>(() => !podeEmular && (filtrosSalvos.plataforma === "ps2" || filtrosSalvos.plataforma === "snes")
    ? { ...filtrosSalvos, plataforma: "" } : filtrosSalvos, [filtrosSalvos, podeEmular]);
  const [favoritos, setFavoritos] = useState<Set<string>>(lerFavoritos);
  const [aberto, setAberto] = useState<Jogo | null>(null);
  const [meuAvatar, setMeuAvatar] = useState<{ dsConfig: string | null; idUsuario: number } | null>(null);
  const [partida, setPartida] = useState<Partida | null>(null);
  // Até uma prévia volátil por jogo na conta atual; nenhuma métrica em localStorage.
  const relatorios = useMemo(() => ({ dono, jogos: new Map<string, MonitorLocalJogo>() }), [dono]);
  const inicioMonitor = partida?.inicio;
  const jogoMonitor = partida?.jogo;
  const monitor = useMemo(() => {
    const versao = import.meta.env.VITE_BUILD_REVISION?.trim() ?? "";
    if (!dono || !jogoMonitor || !JOGOS.some(j => j.id === jogoMonitor) ||
        inicioMonitor === undefined || !/^[a-f0-9]{40}$/.test(versao) || !marcaConsentimento(dono)) return null;
    return new MonitorLocalJogo(jogoMonitor, versao, tipoTela(window.innerWidth, window.innerHeight),
      inicioMonitor, () => marcaConsentimento(dono));
  }, [dono, jogoMonitor, inicioMonitor]);
  const monitorRef = useRef(monitor); monitorRef.current = monitor;
  useEffect(() => {
    if (monitor) relatorios.jogos.set(monitor.jogo, monitor);
    else if (jogoMonitor) relatorios.jogos.delete(jogoMonitor);
  }, [monitor, jogoMonitor, relatorios]);
  const descartarRelatorios = useCallback(() => {
    relatorios.jogos.forEach(r => r.descartar());
    relatorios.jogos.clear();
    monitorRef.current?.descartar();
  }, [relatorios]);
  useEffect(() => {
    const ouvir = (e: StorageEvent) => {
      if (e.key === null || e.key === "nordgames:telemetria:" + dono) descartarRelatorios();
    };
    window.addEventListener("storage", ouvir);
    return () => window.removeEventListener("storage", ouvir);
  }, [dono, descartarRelatorios]);
  // Jogo em preparação e a preparação de cada jogo (cada um guarda a sua).
  const [jogoSelecionado, setJogoAtual] = useState("bombas");
  const jogoAtual = menuDoJogo?.id ?? (liberados.has(jogoSelecionado) ? jogoSelecionado : vitrine.find(j => ehJogavel(j.id))?.id ?? "bombas");
  const idPreferencias = usuario?.id;
  const [sessaoPreferencias, setSessaoPreferencias] = useState(() => ({
    dono: idPreferencias,
    valor: lerPreferenciasJogos(armazenamentoJogos(), idPreferencias),
  }));
  const preferenciasSalvas = useMemo(() => lerPreferenciasJogos(armazenamentoJogos(), idPreferencias), [idPreferencias]);
  const preferencias = sessaoPreferencias.dono === idPreferencias ? sessaoPreferencias.valor : preferenciasSalvas;
  const atualizarPreferencias = (valor: typeof preferencias) => {
    setSessaoPreferencias({ dono: idPreferencias, valor });
    salvarPreferenciasJogos(armazenamentoJogos(), idPreferencias, valor);
  };
  const cfg = preferencias.partidas[jogoAtual] ?? configPadrao(jogoAtual);
  const setCfg = (c: ConfigJogo) => atualizarPreferencias({ ...preferencias, partidas: { ...preferencias.partidas, [jogoAtual]: c } });
  const jogoDaCopa = useRef("bombas");
  const [copaMista, setCopaMista] = useState<{ opcoes: OpcoesCopaMista; ordem: string[] } | null>(null);
  const [aberturaCopa, setAberturaCopa] = useState<{ opcoes: OpcoesCopaMista; repetir: boolean } | null>(null);
  const [vinhetaCopa, setVinhetaCopa] = useState<Partida | null>(null);
  const sorteioCopa = useRef<{ opcoes: OpcoesCopaMista; elenco: VagaBombas[] } | null>(null);
  const rodadaIniciada = useRef(0);
  const [serieFormula, setSerieFormula] = useState<SerieFormula | null>(null);
  const { dificuldadeFormula } = preferencias;
  const setDificuldadeFormula = (valor: Dificuldade) => atualizarPreferencias({ ...preferencias, dificuldadeFormula: valor });
  const provaFormulaIniciada = useRef(0);
  const chegadaFormula = useRef<{ inicio: number; ids: number[] } | null>(null);
  const [copa, setCopa] = useState<Copa | null>(null);
  const [podio, setPodio] = useState<{ copa: Copa; salvo: "salvando" | "salvo" | "erro" | "fora" } | null>(null);
  const [registro, setRegistro] = useState<Registro | null>(null);
  const favoritosDaConta = useRef(false);
  // Multiplayer: sala aberta nesta tela e os celulares como controle.
  const [ondeJogar, setOndeJogar] = useState<"tela" | "celulares">("tela");
  const [modoTela, setModoTela] = useState(false);
  const [sala, setSala] = useState<{ codigo: string; jogo: string; estado: EstadoConexao; aceita: boolean; jogadores: JogadorSala[] } | null>(null);
  const diagnosticoSala = useRef(new DiagnosticoSala());
  const [latencias, setLatencias] = useState<LeituraLatencia[]>([]);
  const [erroSala, setErroSala] = useState<string | null>(null);
  const abrindoSala = useRef<AbortController | null>(null);
  const [pedidoOnline, setPedidoOnline] = useState<PedidoOnline | null>(null);
  const [euJogo, setEuJogo] = useState(true);
  const [painelControles, setPainelControles] = useState(false);
  // Entrada local automática, com precedência das vagas remotas e exclusões explícitas por token.
  const comSala = (ondeJogar === "celulares" || modoTela) && !!sala;
  const euNaArena = (ondeJogar === "celulares" || modoTela) ? euJogo : true;
  const remotosPresentes = comSala ? sala?.jogadores.filter(j=>vagaRedeValida(j.vaga)&&identidadeValida(j.idUsuario)&&j.conectado).length ?? 0 : 0;
  const {pads: padsFisicos,distribuicao,alternarPad,configurarP1,modoP1,tokenPrincipal,tokenCompartilhado} = useDistribuicaoLocal(euNaArena,remotosPresentes,menuDoJogo?.maxJogadores??8);
  const pads = useMemo(()=>padsFisicos.map(p=>({indice:p.index,nome:p.id.replace(/\s*\(.*\)\s*$/,"").slice(0,40)||`Controle ${p.index+1}`,token:p.token,pendente:p.pendente})),[padsFisicos]);
  const padsJogando = distribuicao.adicionais.map(p=>p.index);
  const padPrincipal = distribuicao.principal?.index??null;
  const seletorP1 = euNaArena ? <SeletorP1 pads={padsFisicos} modo={modoP1} principal={tokenPrincipal} compartilhado={tokenCompartilhado} configurar={configurarP1}/> : null;
  const clienteSala = useRef<ClienteSala | null>(null);
  // Espelho: o jogo inteiro em cada celular (conexão direta pelo Wi-Fi ou, na falta dela, pela sala).
  const transmissor = useRef<TransmissorEspelho | null>(null);
  const conectadosEspelho = useRef(new Map<number,number>());
  const elencoRede = useRef<Map<number,number>|null>(null);
  const espectadoresAtuais = useRef<DestinoEspectador[]>([]);
  const espelhosPublicos = useRef(new Set<string>());
  const remotas = useMemo(() => new EntradasRemotas(), []);
  const vagasDaCopa = useRef<VagaBombas[]>([]);
  const vagasDaArenaBombas = useRef<VagaBombas[]>([]);
  useEffect(() => {
    if (!sala || sala.estado !== "conectado" || !sala.aceita || sala.jogo === "limiar" || !ehJogavel(sala.jogo)) return;
    const medir = () => {
      const cliente = clienteSala.current;
      if (document.hidden || !cliente || cliente.ingresso.codigo !== sala.codigo) return;
      const vagasAtivas = sala.jogadores.filter(j => j.conectado);
      const atuais = diagnosticoSala.current.tick(vagasAtivas, performance.now(), (vaga, d) => {
        const j=vagasAtivas.find(v=>v.vaga===vaga),m=j&&pacoteParaVaga({controle:vaga,idRemoto:j.idUsuario},conectadosEspelho.current,d);
        if(m)cliente.enviar(m);
      });
      setLatencias(antes => !antes.length && !atuais.length ? antes : atuais);
    };
    const visibilidade = () => {
      if (document.hidden) { diagnosticoSala.current.atualizarVagas([]); setLatencias([]); }
      else medir();
    };
    const primeiro = window.setTimeout(medir, 0), timer = window.setInterval(medir, INTERVALO_SONDA_MS);
    document.addEventListener("visibilitychange", visibilidade);
    return () => { window.clearTimeout(primeiro); window.clearInterval(timer); document.removeEventListener("visibilitychange", visibilidade); };
  }, [sala]);


  useEffect(() => {
    avatarService.meu().then(a => a && setMeuAvatar({ dsConfig: a.dsConfig, idUsuario: a.idUsuario })).catch(() => {
      if (usuario) setMeuAvatar({ dsConfig: null, idUsuario: usuario.id });
    });
  }, [usuario]);

  // Favoritos na conta (qualquer aparelho); o navegador guarda uma cópia para abrir rápido e sem rede.
  useEffect(() => {
    gamesService.favoritos().then(daConta => {
      favoritosDaConta.current = true;
      const locais = lerFavoritos();
      if (daConta.length === 0 && locais.size > 0) {
        gamesService.salvarFavoritos([...locais]).catch(() => undefined);
        return;
      }
      const f = new Set(daConta);
      setFavoritos(f);
      guardarFavoritos(f);
    }).catch(() => undefined);
  }, []);

  const lista = useMemo(() => filtrarJogos(vitrine, filtros, favoritos), [vitrine, filtros, favoritos]);

  const alternarFavorito = (id: string) => {
    const novo = new Set(favoritos);
    if (novo.has(id)) novo.delete(id); else novo.add(id);
    setFavoritos(novo);
    guardarFavoritos(novo);
    if (favoritosDaConta.current) gamesService.salvarFavoritos([...novo]).catch(() => undefined);
  };

  // Vagas: quem está na tela (se joga), os celulares conectados e os bots escolhidos (0 a 7: sozinho também vale).
  const vagas: VagaBombas[] = useMemo(() => {
    const lista: VagaBombas[] = [];
    if (euNaArena) lista.push({ nome: usuario?.nome?.split(" ")[0] ?? "Você", bot: null, avatar: avatarDaVaga(0, meuAvatar), gamepadPrincipal: tokenPrincipal??undefined, gamepadCompartilhado:tokenCompartilhado??undefined, modoP1 });
    distribuicao.adicionais.slice(0, 8 - lista.length - remotosPresentes).forEach(p => lista.push({ nome: `Controle ${p.index + 1}`, bot: null, avatar: avatarDaVaga(lista.length, null), gamepad: p.index, gamepadToken:p.token }));
    if (comSala && sala) {
      sala.jogadores.filter(j => vagaRedeValida(j.vaga)&&identidadeValida(j.idUsuario)&&j.conectado).slice(0, 8 - lista.length)
        .forEach(j => lista.push({ nome: j.nome.split(" ")[0], bot: null, avatar: lerAvatar(j.avatar, j.idUsuario), controle: j.vaga, idRemoto:j.idUsuario }));
    }
    const bots = Math.min(cfg.bots, 8 - lista.length);
    for (let n = 1; n <= bots; n++) lista.push({ nome: `Bot ${n}`, bot: cfg.dificuldade, avatar: avatarDaVaga(lista.length, null) });
    return lista;
  }, [cfg.bots, cfg.dificuldade, meuAvatar, usuario, comSala, sala, euNaArena, distribuicao, remotosPresentes, tokenPrincipal, tokenCompartilhado, modoP1]);
  const humanos = vagas.filter(v => !v.bot).length;

  // Avisos para os celulares (a tela é quem manda).
  const paraTodos = (d: unknown) => clienteSala.current?.enviar({ t: "todos", d });
  const paraVaga = useCallback((v:VagaBombas,d:unknown)=>{
    const m=pacoteParaVaga(v,conectadosEspelho.current,d);
    if(m)clienteSala.current?.enviar(m);
  },[]);

  const abrirSala = async (jogo = jogoAtual) => {
    if (!liberados.has(jogo) || !ehJogavel(jogo) || abrindoSala.current) return;
    const tentativa = new AbortController();
    abrindoSala.current = tentativa;
    setErroSala(null);
    try {
      const ingresso = await salasService.criar(jogo, tentativa.signal);
      if (tentativa.signal.aborted) return;
      if (!ingresso) throw new Error("Não deu para abrir a sala");
      clienteSala.current?.fechar();
      transmissor.current?.fechar();
      conectadosEspelho.current.forEach((_id,v)=>remotas.soltar(v));
      conectadosEspelho.current.clear();elencoRede.current=null;espectadoresAtuais.current=[];espelhosPublicos.current.clear();
      transmissor.current = new TransmissorEspelho(msg => {
        if(vagaRedeValida(msg.vaga)&&identidadeValida(msg.destinoUsuario)&&pertenceAVaga({controle:msg.vaga,idRemoto:msg.destinoUsuario},conectadosEspelho.current))clienteSala.current?.enviar(msg);
      });
      diagnosticoSala.current = new DiagnosticoSala(); setLatencias([]);
      setSala({ codigo: ingresso.codigo, jogo, estado: "conectando", aceita: false, jogadores: [] });
      const clienteCriado = new ClienteSala(ingresso, m => {
        if (clienteSala.current !== clienteCriado) return;
        if (m.t === "entrada") {
          const vaga = Number(m.vaga);
          if (!entradaDaIdentidade(vaga,conectadosEspelho.current,null,m.origemUsuario))return;
          if (ehEcoLatencia(m.d)) {
            if (jogo !== "limiar") diagnosticoSala.current.receber(vaga, m.d, performance.now());
            return;
          }
          if(entradaDaIdentidade(vaga,conectadosEspelho.current,elencoRede.current,m.origemUsuario))remotas.receber(vaga,m.d);
        }
        else if (m.t === "sinal") {
          const vaga=Number(m.vaga);
          if(entradaDaIdentidade(vaga,conectadosEspelho.current,null,m.origemUsuario))void transmissor.current?.receberSinal(vaga,m.d,conectadosEspelho.current.get(vaga));
        }
        else if (m.t === "sala" || m.t === "jogadores") {
          const lista = (m.jogadores as JogadorSala[]) ?? [];
          espectadoresAtuais.current=permiteEspelhoEspectador(jogo)?destinosEspectadores(m.espectadoresVagas):[];
          if (jogo !== "limiar") {
            diagnosticoSala.current.atualizarVagas(lista.filter(j => j.conectado));
            setLatencias(diagnosticoSala.current.leituras(performance.now()));
          }
          lista.filter(j => !j.conectado).forEach(j => remotas.soltar(j.vaga));
          // Conexão direta com cada celular que entrou (ou voltou); fecha a de quem saiu.
          const agora = mapaElenco(lista.filter(j=>j.conectado).map(j=>({controle:j.vaga,idRemoto:j.idUsuario})));
          const antes=conectadosEspelho.current;
          antes.forEach((id,v)=>{if(agora.get(v)!==id){remotas.soltar(v);transmissor.current?.desconectar(v);}});
          conectadosEspelho.current=agora;
          agora.forEach((id,v)=>{if(antes.get(v)!==id)void transmissor.current?.conectar(v,id);});
          setSala(atual => atual && { ...atual, aceita: atual.aceita || (m.t === "sala" && m.anfitriao === true), jogadores: lista });
        }
      }, (estado, motivo, falhaReconexao) => {
        // O construtor só notifica "conectando"; as demais callbacks pertencem à conexão atual.
        if (estado !== "conectando" && clienteSala.current !== clienteCriado) return;
        if (estado !== "conectado" && estado !== "conectando") {
          diagnosticoSala.current.atualizarVagas([]); setLatencias([]);
          conectadosEspelho.current.forEach((_id,v)=>{remotas.soltar(v);transmissor.current?.desconectar(v);});
          conectadosEspelho.current.clear();espectadoresAtuais.current=[];espelhosPublicos.current.clear();
        }
        if (falhaReconexao && clienteSala.current === clienteCriado && monitorRef.current?.jogo === jogo) monitorRef.current.finalizar(true);
        setSala(atual => atual && { ...atual, estado });
        if (estado === "fechada") setErroSala(motivo ?? "A sala foi fechada");
      });
      clienteSala.current = clienteCriado;
    } catch (e) {
      if (!tentativa.signal.aborted) setErroSala((e as Error).message || "Não deu para abrir a sala");
    } finally {
      if (abrindoSala.current === tentativa) abrindoSala.current = null;
    }
  };

  const fecharSala = useCallback(() => {
    abrindoSala.current?.abort();
    abrindoSala.current = null;
    transmissor.current?.fechar();
    transmissor.current = null;
    conectadosEspelho.current.forEach((_id,v)=>remotas.soltar(v));conectadosEspelho.current.clear();elencoRede.current=null;espectadoresAtuais.current=[];espelhosPublicos.current.clear();
    clienteSala.current?.fechar({ t: "fechar" });
    clienteSala.current = null;
    diagnosticoSala.current = new DiagnosticoSala(); setLatencias([]);
    setSala(null);
  }, [remotas]);

  useEffect(() => () => {
    abrindoSala.current?.abort();
    transmissor.current?.fechar();
    clienteSala.current?.fechar({ t: "fechar" });
  }, []);

  // Modo Tela: esta tela vira o servidor; por padrão ninguém joga nela (todos pelos celulares).
  const entrarModoTela = (jogo = jogoAtual) => {
    if (!liberados.has(jogo) || !ehJogavel(jogo)) return;
    som.destravar();
    setJogoAtual(jogo);
    setAberto(null);
    setPartida(null);
    setCopa(null);
    setOndeJogar("celulares");
    setModoTela(true);
    setEuJogo(false);
    if (!sala) void abrirSala(jogo);
  };
  const sairModoTela = () => {
    setModoTela(false);
    setEuJogo(true);
    setOndeJogar("tela");
    fecharSala();
  };

  const abrirRodadaCopa = (jogo: string, numero: number, dificuldade: Dificuldade, elenco: VagaBombas[]) => {
    const modo = MODOS_COPA_RAPIDA[jogo];
    if (numero <= rodadaIniciada.current || !modo || !liberados.has(jogo)) return;
    rodadaIniciada.current = numero;
    registrarNativo(jogo);
    setRegistro(null);
    setPartida(null);
    setVinhetaCopa({ jogo, vagas: elenco, modo, cenario: jogo === "kart" ? "aleatoria:copa" : configPadrao(jogo).cenario, vitorias: 1, dificuldade, inicio: Date.now(), numero });
  };

  const alternarPadCopa = (i: number, entrar: boolean) => alternarPad(i,entrar,!!partida);
  const iniciarCopaMista = (opcoes: OpcoesCopaMista, repetir = false) => {
    som.destravar();
    sorteioCopa.current = null;
    setAberturaCopa({ opcoes, repetir });
  };
  const comecarCopaMista = (ordem: string[]) => {
    const sorteio = sorteioCopa.current;
    if (!sorteio || !ordem[0] || ordem.some(id => !jogosCopa.some(j => j.id === id))) return;
    sorteioCopa.current = null;
    const { opcoes, elenco } = sorteio;
    setAberturaCopa(null);
    vagasDaCopa.current = elenco;
    fecharSala();
    setOndeJogar("tela");
    setAberto(null);
    setPodio(null);
    setCopa(novaCopa(opcoes.rodadas, elenco.map(v => v.nome)));
    setCopaMista({ opcoes, ordem });
    rodadaIniciada.current = 0;
    abrirRodadaCopa(ordem[0], 1, opcoes.dificuldade, elenco);
  };

  const comecar = (numero: number, serie = serieFormula, elencoFormula?: VagaBombas[], modoPedido = cfg.modo, etapaCampanha = 0) => {
    const rapido = !!serie;
    if (copaMista) {
      const jogo = copaMista.ordem[numero - 1];
      if (jogo) abrirRodadaCopa(jogo, numero, copaMista.opcoes.dificuldade, vagasDaCopa.current);
      return;
    }
    if (!liberados.has(numero === 1 || !copa ? jogoAtual : jogoDaCopa.current)) return;
    som.destravar();
    setRegistro(null);
    let daPartida = elencoFormula ?? (numero === 1 || !copa ? vagas : vagasDaCopa.current);
    if (jogoAtual === "bombas") vagasDaArenaBombas.current = [...daPartida];
    if (jogoAtual === "bombas" && modoPedido === "campanha") {
      const humanos = daPartida.filter(v => !v.bot);
      daPartida = Array.from({ length: 8 }, (_, i) => humanos[i] ?? { nome: "Aperte Start", bot: null, avatar: avatarDaVaga(i, null), reserva: true, controle: 100 + i });
    }
    if (numero === 1) vagasDaCopa.current = elencoFormula ?? vagas;
    if (numero === 1) jogoDaCopa.current = jogoAtual;
    const jogo = numero === 1 || !copa ? jogoAtual : jogoDaCopa.current;
    const n = daPartida.length;
    const cenario = serie ? serie.ordem[numero - 1] : cfg.cenario;
    if (rapido && (!cenario || numero <= provaFormulaIniciada.current)) return;
    if (rapido) provaFormulaIniciada.current = numero;
    const modo = rapido ? "voltas" : modoEfetivo(jogo, modoPedido, n);
    const novoElenco=mapaElenco(daPartida);
    for(const [v,id] of elencoRede.current??[])if(novoElenco.get(v)!==id)remotas.soltar(v);
    for(const [v,id] of novoElenco)if(elencoRede.current?.get(v)!==id)remotas.soltar(v);
    elencoRede.current=novoElenco;
    daPartida.forEach((v, i) => { if (v.controle !== undefined) paraVaga(v, { k: "lugar", indice: i, cor: CORES_JOGADORES[i], jogo, modo }); });
    const vitorias = rapido || n === 1 ? 1 : cfg.vitorias;
    // Cada celular recebe o que precisa para desenhar o mesmo jogo (nome, avatar e se é bot; nada da conta).
    const vagasEspelho = daPartida.map(v => ({ nome: v.nome, bot: v.bot, avatar: v.avatar }));
    daPartida.forEach((v, i) => {
      if (v.controle !== undefined&&pertenceAVaga(v,conectadosEspelho.current)) transmissor.current?.partida(v.controle, { jogo, modo, cenario, vagas: vagasEspelho, eu: i, vitoriasParaVencer: vitorias, numero, soControle: modoTela && jogo !== "arkanoid" },v.idRemoto);
    });
    // Sozinho: cada tentativa é uma partida; Times só com número par.
    clienteSala.current?.enviar({ t: "fase", emPartida: true, modo });
    registrarNativo(jogo);
    setPartida({ jogo, vagas: daPartida, modo, cenario, vitorias, dificuldade: serie?.dificuldade ?? cfg.dificuldade, inicio: Date.now(), numero, etapaCampanha });
  };

  function registrarNativo(id: string) {
    const jogo = vitrine.find(item => item.id === id);
    if (jogo) registrarRecente({ chave: "nativo-" + id, tipo: "nord", nome: jogo.nome });
  }

  const abrirFicha = (jogo: Jogo) => { if (vitrine.some(j => j.id === jogo.id)) setAberto(jogo); };
  const abrirRecente = (recente: JogoRecente) => {
    if (recente.tipo === "nord") {
      const jogo = vitrine.find(item => "nativo-" + item.id === recente.chave);
      if (jogo) abrirFicha(jogo);
      return;
    }
    if (!podeEmular) return;
    setFiltros(FILTROS_CENTRAL);
    setFichaImportada({ dono, chave: recente.chave });
    navegar(abaUrl("biblioteca"));
  };

  const abrirMenuDoJogo = (jogo: Jogo) => {
    if (!vitrine.some(j => j.id === jogo.id) || !ehJogavel(jogo.id)) return;
    setJogoAtual(jogo.id);
    setOndeJogar(sala?.jogo === jogo.id ? "celulares" : "tela");
    setAberto(null);
    setErroSala(null);
    const params = new URLSearchParams(buscaUrl);
    params.set("jogo", jogo.id);
    navegar(`/gestao/games?${params.toString()}`);
  };

  const jogarModo = (modoPedido: string, etapaCampanha = 0) => {
    if (!liberados.has(jogoAtual) || !ehJogavel(jogoAtual)) return;
    if (ondeJogar === "celulares" && (!sala || sala.estado !== "conectado" || humanos === 0)) {
      setErroSala("Conecte pelo menos um celular antes de começar.");
      return;
    }
    setSerieFormula(null);
    if (jogoAtual === "bombas" && modoPedido === "campanha" && etapaCampanha === 0) {
      try { localStorage.removeItem("nord-bombas-checkpoint-v1"); } catch { /* armazenamento indisponivel */ }
    }
    setCopa(cfg.formato === "unica" || jogoAtual === "bombas" && modoPedido === "campanha" ? null : novaCopa(cfg.formato, vagas.map((v, i) => `P${i + 1} · ${v.nome}`)));
    comecar(1, null, undefined, modoPedido, etapaCampanha);
  };
  const jogar = () => jogarModo(cfg.modo);

  const iniciarSerieFormula = () => {
    if (!liberados.has("micro") || sala?.jogo !== "micro" || sala.estado !== "conectado" || humanos === 0) return;
    provaFormulaIniciada.current = 0;
    setPodio(null);
    const serie = { ordem: sortearSerieFormula(Object.keys(PISTAS_MICRO) as PistaMicro[]), dificuldade: dificuldadeFormula };
    const elenco = vagas.map(v => v.bot ? { ...v, bot: serie.dificuldade } : v);
    if (elenco.length === 1) elenco.push({ nome: "Bot 1", bot: serie.dificuldade, avatar: avatarDaVaga(1, null) });
    setSerieFormula(serie);
    setCopa(novaCopa(3, elenco.map((v, i) => `P${i + 1} · ${v.nome}`)));
    comecar(1, serie, elenco);
  };

  const salaPronta = sala?.jogo === pedidoOnline?.jogo && sala?.estado === "conectado" && sala.aceita;

  // Liga a partida ao clique original depois que o backend confirma a vaga de anfitrião.
  // Este efeito lê a configuração e o elenco do render mais recente, sem guardar callbacks antigos.
  useEffect(() => {
    if (!pedidoOnline) return;
    if (menuId !== pedidoOnline.jogo) {
      setPedidoOnline(null);
      fecharSala();
      return;
    }
    if (!salaPronta || !humanos || erroSala) return;
    setPedidoOnline(null);
    if (pedidoOnline.tipo === "rapido") iniciarSerieFormula();
    else if (pedidoOnline.tipo === "campanha") jogarModo("campanha", pedidoOnline.fase ?? 0);
    else jogar();
  });

  useEffect(() => {
    if (!pedidoOnline || salaPronta || erroSala) return;
    const timer = window.setTimeout(() => {
      fecharSala();
      setErroSala("A sala não respondeu a tempo. Tente jogar online novamente.");
    }, 12_000);
    return () => window.clearTimeout(timer);
  }, [pedidoOnline, salaPronta, erroSala, fecharSala]);

  const cancelarOnline = () => {
    if (!pedidoOnline) return;
    setPedidoOnline(null);
    setErroSala(null);
    fecharSala();
  };

  const sair = () => {
    setAberturaCopa(null);
    setVinhetaCopa(null);
    setSerieFormula(null);
    setCopaMista(null);
    setAberto(null);
    navegar(abaUrl("biblioteca"), { replace: true });
    setPartida(null);
    setCopa(null);
    clienteSala.current?.enviar({ t: "fase", emPartida: false });
    paraTodos({ k: "fase", fase: "lobby" });
  };

  // Fim de uma partida: guarda na conta (recorde, conquistas) e, na Copa, soma a colocação na tabela.
  const aoTerminar = useCallback((r: ResultadoBombas & { pontos?: number[] }) => {
    if (!partida || r.retomadaDeSlot) return;
    const chegada = partida.jogo === "micro" && chegadaFormula.current?.inicio === partida.inicio ? chegadaFormula.current.ids : null;
    const lugares = chegada?.length === partida.vagas.length
      ? partida.vagas.map((_, i) => chegada.indexOf(i) + 1)
      : colocacoes(r.vitorias, r.vencedor);
    const participantes = partida.vagas.filter(v => !v.reserva).length;
    const nrBots = partida.vagas.filter(v => v.bot).length;
    const duracao = Math.min(86_400, Math.round((Date.now() - partida.inicio) / 1000));
    const resultadoDe = (i: number) => {
      const venceu = (partida.jogo === "bombas" && partida.modo === "campanha" && !partida.vagas[i].reserva && r.vencedor !== null) || r.vencedor === i || (partida.modo === "times" && r.vencedor !== null && r.vencedor % 2 === i % 2);
      // Sem bots, os pontos não ganham peso de dificuldade.
      // Jogo com placar próprio (ex.: Encaixe) manda os pontos; os outros pontuam pelas rodadas vencidas.
      const pontos = r.pontos ? Math.max(0, Math.round(r.pontos[i] ?? 0)) : pontosBombas({ vitoriasRodada: r.vitorias[i], venceu, jogadores: partida.vagas.length, dificuldade: nrBots ? partida.dificuldade : null });
      return { venceu, pontos, colocacao: venceu ? 1 : Math.min(partida.vagas.length, Math.max(2, lugares[i])) };
    };
    if (copa) setCopa(atual => atual && atual.partidas.length === partida.numero - 1 ? registrarPartida(atual, lugares) : atual);
    // Cada celular registra a própria partida na própria conta.
    partida.vagas.forEach((v, i) => {
      if (v.controle === undefined || v.reserva) return;
      const res = resultadoDe(i);
      paraVaga(v, { k: "fim", jogo: partida.jogo, modo: partida.modo, ...res, jogadores: participantes, bots: nrBots, dificuldade: nrBots ? partida.dificuldade : null, duracao });
    });
    const eu = partida.vagas.findIndex(v => !v.bot && v.controle === undefined);
    if (eu < 0) return;
    const { venceu, pontos, colocacao } = resultadoDe(eu);
    setRegistro({ estado: "salvando" });
    gamesService.registrarPartida({
      cdJogo: partida.jogo, cdModo: partida.modo, nrPontos: pontos, inVitoria: venceu, nrColocacao: colocacao,
      nrJogadores: participantes, nrBots, cdDificuldade: nrBots ? partida.dificuldade : null, nrDuracaoS: duracao,
    }).then(res => {
      setRegistro(res ? { estado: "salvo", pontos, r: res } : { estado: "erro" });
    }).catch(() => setRegistro({ estado: "erro" }));
  }, [partida, copa, paraVaga]);

  const encerrarCopa = (final: Copa) => {
    setPartida(null);
    const eu = vagasDaCopa.current.findIndex(v => !v.bot && v.controle === undefined);
    if (eu < 0) {
      setPodio({ copa: final, salvo: "fora" });
      return;
    }
    setPodio({ copa: final, salvo: "salvando" });
    const minha = classificacao(final).find(l => l.vaga === eu)?.posicao ?? 1;
    gamesService.registrarCopa(final.rodadas, minha, (copaMista ? { ...resumoDaCopa(final, "mista"), jogos: copaMista.ordem } : resumoDaCopa(final, jogoDaCopa.current)))
      .then(() => { setPodio(p => p && { ...p, salvo: "salvo" }); })
      .catch(() => setPodio(p => p && { ...p, salvo: "erro" }));
  };

  // Só Bombardeio oferece entrada durante a campanha; as demais partidas mantêm vagas fixas.
  useEffect(() => {
    if (partida?.jogo !== "bombas") return;
    const candidatos: VagaBombas[] = (partida.modo === "campanha" ? sala?.jogadores ?? [] : []).filter(j => vagaRedeValida(j.vaga)&&identidadeValida(j.idUsuario)&&j.conectado).map(j => ({ nome: j.nome.split(" ")[0], bot: null, avatar: lerAvatar(j.avatar, j.idUsuario), controle: j.vaga, idRemoto:j.idUsuario }));
    const livresPads = distribuicao.adicionais.filter(p => !partida.vagas.some(v => v.gamepadToken===p.token || v.gamepadPrincipal===p.token || v.gamepadCompartilhado===p.token || (!v.gamepadToken&&v.gamepad===p.index)));
    (partida.modo === "campanha" ? livresPads : []).forEach(p => candidatos.push({ nome: `Controle ${p.index + 1}`, bot: null, avatar: avatarDaVaga(p.index%8, null), gamepad: p.index,gamepadToken:p.token }));
    let mudou = false;
    candidatos.forEach(v => {
      if (partida.vagas.some(o => v.controle !== undefined ? o.controle === v.controle : v.gamepadToken ? o.gamepadToken === v.gamepadToken : o.gamepad === v.gamepad)) return;
      const indice = partida.vagas.findIndex(o => o.reserva && (o.controle ?? 100) >= 100 && o.gamepad === undefined);
      if (indice >= 0) {
        if (v.gamepad !== undefined) delete partida.vagas[indice].controle;
        Object.assign(partida.vagas[indice], v, { reserva: true });
        if(v.controle!==undefined&&v.idRemoto!==undefined){remotas.soltar(v.controle);elencoRede.current?.set(v.controle,v.idRemoto);}
        mudou = true;
      }
    });
    partida.vagas.forEach((v, i) => {
      if (v.controle === undefined || !pertenceAVaga(v,conectadosEspelho.current)) return;
      paraVaga(v,{ k: "lugar", indice: i, cor: CORES_JOGADORES[i], jogo: "bombas", modo: partida.modo });
      transmissor.current?.partida(v.controle, { jogo: "bombas", modo: partida.modo, cenario: partida.cenario, vagas: partida.vagas.map(o => ({ nome: o.nome, bot: o.bot, avatar: o.avatar })), eu: i, vitoriasParaVencer: partida.vitorias, numero: partida.numero, soControle: modoTela },v.idRemoto);
      paraVaga(v,{ k: "fase", fase: "jogando" });
    });
    if (mudou) setPartida(p => p ? { ...p } : p);
  }, [partida, sala?.jogadores, distribuicao, modoTela, paraVaga, remotas]);

  if (aberturaCopa) {
    const { opcoes, repetir } = aberturaCopa;
    const adicionais = padsJogando.filter(i => pads.some(p => p.indice === i)).slice(0, 7);
    const bots = Math.max(adicionais.length === 0 ? 1 : 0, Math.min(7 - adicionais.length, opcoes.bots));
    const total = repetir ? vagasDaCopa.current.length : 1 + adicionais.length + bots;
    const elegiveis = jogosCopa.filter(j => opcoes.jogos.includes(j.id) && total >= j.minJogadores && total <= j.maxJogadores);
    const elenco: VagaBombas[] = repetir ? vagasDaCopa.current : [
      { nome: usuario?.nome?.split(" ")[0] ?? "Você", bot: null, avatar: avatarDaVaga(0, meuAvatar), gamepadPrincipal:tokenPrincipal??undefined, gamepadCompartilhado:tokenCompartilhado??undefined, modoP1 },
      ...adicionais.map((i, n) => ({ nome: "Controle " + (i + 1), bot: null, avatar: avatarDaVaga(n + 1, null), gamepad: i,gamepadToken:pads.find(p=>p.indice===i)?.token })),
      ...Array.from({ length: bots }, (_, i) => ({ nome: "Bot " + (i + 1), bot: opcoes.dificuldade, avatar: avatarDaVaga(1 + adicionais.length + i, null) })),
    ];
    const vagasAbertura: VagaAbertura[] = elenco.map((v, i) => ({ nome: v.nome, tipo: v.bot ? "bot" : i === 0 ? "voce" : "pad" }));
    const sortear = () => {
      const ordem = sortearCopa(elegiveis.map(j => j.id), opcoes.rodadas);
      if (ordem.length) sorteioCopa.current = { opcoes: { ...opcoes, bots }, elenco: [...elenco] };
      return ordem;
    };
    return <AberturaCopa jogos={elegiveis} rodadas={opcoes.rodadas} vagas={vagasAbertura} pads={pads} padsJogando={adicionais} padPrincipal={padPrincipal}
      alternarPad={alternarPadCopa} pularLobby={repetir}
      sortear={sortear}
      onComecar={comecarCopaMista} onCancelar={() => { sorteioCopa.current = null; setAberturaCopa(null); }} />;
  }
  if (vinhetaCopa) {
    return <VinhetaCopa key={vinhetaCopa.numero} numero={vinhetaCopa.numero} rodadas={copa?.rodadas ?? vinhetaCopa.numero} id={vinhetaCopa.jogo}
      nome={jogosCopa.find(j => j.id === vinhetaCopa.jogo)?.nome ?? vinhetaCopa.jogo} onFim={() => { if (!liberados.has(vinhetaCopa.jogo)) { sair(); return; } setPartida({ ...vinhetaCopa, inicio: Date.now() }); setVinhetaCopa(null); }} />;
  }
  if (podio) {
    return (
      <PodioCopa copa={podio.copa} avatares={vagasDaCopa.current.map(v => v.avatar)} salvo={podio.salvo}
        onSair={() => { setPodio(null); setCopa(null); setCopaMista(null); setSerieFormula(null); clienteSala.current?.enviar({ t: "fase", emPartida: false }); paraTodos({ k: "fase", fase: "lobby" }); }}
        onDeNovo={() => { if (serieFormula) { iniciarSerieFormula(); return; } if (copaMista) { iniciarCopaMista(copaMista.opcoes, true); return; } setPodio(null); setCopa(novaCopa(podio.copa.rodadas, podio.copa.nomes)); comecar(1); }} />
    );
  }


  if (partida) {
    const copaAcabou = copa ? terminou(copa) : false;
    const novosJogadores = vagas.some(v => (v.controle!==undefined&&!partida.vagas.some(atual=>atual.controle===v.controle))
      || (v.gamepadToken&&!partida.vagas.some(atual=>atual.gamepadToken===v.gamepadToken||atual.gamepadPrincipal===v.gamepadToken||atual.gamepadCompartilhado===v.gamepadToken)));
    const proximaPistaFormula = serieFormula?.ordem[partida.numero];
    const proximoId = copaMista?.ordem[partida.numero];
    const proximoNome = proximoId ? jogosCopa.find(j => j.id === proximoId)?.nome : undefined;
    const bombasComRemotos=partida.jogo==="bombas"&&partida.modo!=="campanha"&&partida.vagas.some(v=>!v.reserva&&vagaRedeValida(v.controle)&&identidadeValida(v.idRemoto));
    // O que todo jogo recebe: fim, celulares, Copa e o aviso de recorde/conquistas.
    const comuns = {
      vitoriasParaVencer: partida.vitorias,
      telaLimpa: true,
      placarSobreposto: !["bombas", "cartas", "domino", "micro", "run"].includes(partida.jogo),
      umaRodada: !!copaMista || !!serieFormula,
      onSair: sair,
      onCoopLocal: !sala && !copaMista ? () => entrarModoTela(partida.jogo) : undefined,
      onFim: aoTerminar,
      remotas: sala ? remotas : undefined,
      latencias,
      slotsMotivo: bombasComRemotos ? "O Bombardeio mantém as vagas remotas mesmo desconectadas; não salva esse estado em slot local." : (["cartas","naval","truco"].includes(partida.jogo) && partida.vagas.some(v => v.bot === null && !v.reserva && Number.isInteger(v.controle) && v.controle! >= 1 && v.controle! <= 7)) ? "Uma partida privada online não gera slot local, mesmo após a saída dos convidados." : copa || serieFormula ? "Os slots salvam uma partida avulsa, não a sequência da Copa." : undefined,
      botTemporario: (i:number) => { const v=partida.vagas[i];return partida.jogo==="bombas"&&partida.modo!=="campanha"&&!!v&&botTemporarioDaVaga(v,elencoRede.current,conectadosEspelho.current); },
      slotsBloqueados: bombasComRemotos ? true : sala ? sala.estado !== "conectado" || sala.jogadores.some(j=>j.vaga>0&&j.conectado) : undefined,
      onFase: (f: FaseBombas) => paraTodos({ k: "fase", fase: f }),
      onQuadros: sala ? (q: { n: number; eventos: unknown[]; meta: MetaEspelho; quadro: (i: number) => unknown }) => {
        partida.vagas.forEach((v, i) => { if (v.controle !== undefined&&pertenceAVaga(v,conectadosEspelho.current)) transmissor.current?.quadro(v.controle, { n: q.n, s: q.quadro(i), ev: q.eventos, m: q.meta },3,v.idRemoto); });
        const cliente=clienteSala.current;
        if(!cliente||cliente.ingresso.jogo!==partida.jogo||!permiteEspelhoEspectador(partida.jogo))return;
        const destinos=espectadoresAtuais.current;
        const chave=(v:DestinoEspectador)=>`${partida.inicio}:${partida.numero}:${partida.jogo}:${v.vaga}:${v.ordem}:${v.conexao}`;
        const ativos=new Set(destinos.map(chave));
        for(const k of espelhosPublicos.current)if(!ativos.has(k))espelhosPublicos.current.delete(k);
        const publico=destinos.length&&(q.n%6===0||q.meta.fase!=="jogando")?q.quadro(-1):undefined;
        for(const v of destinos){
          const k=chave(v);
          if(!espelhosPublicos.current.has(k)){
            cliente.enviar(pacoteEspectador(v,{k:"partida",jogo:partida.jogo,modo:partida.modo,cenario:partida.cenario,vagas:partida.vagas.map(o=>({nome:o.nome,bot:o.bot,avatar:o.avatar})),eu:-1,vitoriasParaVencer:partida.vitorias,numero:partida.numero,soControle:false}));
            espelhosPublicos.current.add(k);
          }
          if(publico!==undefined)cliente.enviar(pacoteEspectador(v,{k:"quadro",n:q.n,s:publico,ev:q.eventos,m:q.meta}));
        }
      } : undefined,
      onPrivado: (i: number, d: MaoPrivada) => { const v = partida.vagas[i]; if (v?.controle !== undefined) paraVaga(v, { k: "mao", ...d }); },
      onMorte: (i: number) => { const v = partida.vagas[i]; if (v?.controle !== undefined) paraVaga(v, { k: "vibrar", ms: 300, texto: "Você caiu!" }); },
      subtitulo: serieFormula ? `Modo rápido · circuito ${partida.numero}/3` : copa ? `Copa · partida ${Math.min(copa.rodadas, partida.numero)} de ${copa.rodadas}` : undefined,
      avisoFim: <><AvisoRegistro registro={registro} />{proximaPistaFormula && copa?.partidas.length === partida.numero && <ProximoGrandePremio key={partida.numero} nome={PISTAS_MICRO[proximaPistaFormula].nome} avancar={() => comecar(partida.numero + 1)} />}{copa && copa.partidas.length > 0 && <TabelaCopa copa={copa} />}{copaMista?.opcoes.automatico && proximoNome && copa?.partidas.length === partida.numero && <ProximaCopa key={partida.numero} nome={proximoNome} avancar={() => comecar(partida.numero + 1)} />}</>,
      acaoFim: copa ? (copaAcabou
        ? { rotulo: "Ver o pódio", aoClicar: () => encerrarCopa(copa) }
        : serieFormula ? { rotulo: "Largar agora", aoClicar: () => comecar(partida.numero + 1) } : { rotulo: `Próxima partida (${copa.partidas.length + 1}/${copa.rodadas})`, aoClicar: () => comecar(partida.numero + 1) })
        : novosJogadores ? { rotulo: "Começar com quem entrou", aoClicar: () => comecar(partida.numero + 1) } : undefined,
    };
    return (
      <ContextoMonitorLocal.Provider value={monitor}>{partida.jogo === "hexagonos" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando a arena 3D…</div>}>
          <SumoHexagonos key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoHex} cenario={partida.cenario as CenarioHex} {...comuns} />
        </Suspense>
      ) : partida.jogo === "encaixe" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <EncaixeVersus key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoEncaixe} tema={partida.cenario as TemaEncaixe} segundos={copaMista ? 90 : undefined} {...comuns} />
        </Suspense>
      ) : partida.jogo === "duelo" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <DueloMeioDia key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoDuelo} cenario={partida.cenario as CenarioDuelo} {...comuns} />
        </Suspense>
      ) : partida.jogo === "cartas" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <CartasDaVirada key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoCartas} mesa={partida.cenario as MesaCartas} {...comuns} />
        </Suspense>
      ) : partida.jogo === "truco" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <VazaBlefe key={partida.numero} vagas={partida.vagas} modo={partida.modo as "paulista" | "mineiro" | "rapido"} tema={partida.cenario} {...comuns} />
        </Suspense>
      ) : partida.jogo === "domino" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <MesaDomino key={partida.numero} vagas={partida.vagas} tema={partida.cenario} modo={partida.modo as "individual" | "duplas" | "rapido"} {...comuns} />
        </Suspense>
      ) : partida.jogo === "reliquia" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}><ArenaReliquia key={partida.numero} vagas={partida.vagas} modo={partida.modo as "versus"|"coop"|"copa"} arena={partida.cenario as "templo"|"canyon"|"ponte"} {...comuns}/></Suspense>
      ) : partida.jogo === "tycoon" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}><TycoonBoard key={partida.numero} vagas={partida.vagas} modo={partida.modo as "tabuleiro"|"speed"|"alianca"} {...comuns}/></Suspense>
      ) : partida.jogo === "run" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}><RunGun key={partida.numero} vagas={partida.vagas} modo={partida.modo as "copa"|"campanha"} faseRun={partida.cenario as "costa"|"ferrovia"|"fortaleza"} nave={cfg.naveRun} {...comuns}/></Suspense>
      ) : partida.jogo === "fighter" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <ArenaFighter key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoFight} arena={partida.cenario as ArenaFight} {...comuns} />
        </Suspense>
      ) : partida.jogo === "futebol" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <FutebolArcade key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoFut} campo={partida.cenario as CampoFut} {...comuns} />
        </Suspense>
      ) : partida.jogo === "parkour" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <ParkourPrecision key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoParkour} curso={partida.cenario as CursoParkour} {...comuns} />
        </Suspense>
      ) : partida.jogo === "micro" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <MicroPistas key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoMicro} pista={partida.cenario as PistaMicro} aoResultado={ids => { chegadaFormula.current = { inicio: partida.inicio, ids }; }} {...comuns} />
        </Suspense>
      ) : partida.jogo === "arkanoid" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <ArkanoidDuel key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoArkanoid} telaPrincipal={modoTela} {...comuns} />
        </Suspense>
      ) : partida.jogo === "batata" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <BatataQuente key={partida.numero} vagas={partida.vagas} {...comuns} />
        </Suspense>
      ) : partida.jogo === "caos" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <CaosUrbano key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoCaos} cidade={partida.cenario as CidadeCaos} {...comuns} />
        </Suspense>
      ) : partida.jogo === "chefao" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <ChefaoColossal key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoChefao} chefe={partida.cenario as TipoChefe} {...comuns} />
        </Suspense>
      ) : partida.jogo === "ritmo" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <BatalhaBanda key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoRitmo} andamento={partida.cenario as Andamento} {...comuns} />
        </Suspense>
      ) : partida.jogo === "cozinha" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <CozinhaCaotica key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoCozinha} tema={partida.cenario as TemaCozinha} {...comuns} />
        </Suspense>
      ) : partida.jogo === "fps" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <ArenaVoxel key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoFps} mapa={partida.cenario as MapaFps} {...comuns} />
        </Suspense>
      ) : partida.jogo === "tanques" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <TanquesAco key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoTanques} arena={partida.cenario as ArenaTanques} {...comuns} />
        </Suspense>
      ) : partida.jogo === "kart" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <KartTurbo key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoKart} pista={partida.cenario as PistaKart} {...comuns} />
        </Suspense>
      ) : partida.jogo === "mineracao" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <CorridaOuro key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoMineracao} mina={partida.cenario as MinaMineracao} {...comuns} />
        </Suspense>
      ) : partida.jogo === "pescaria" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <PescariaSubmarino key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoPescaria} mar={partida.cenario as MarPescaria} {...comuns} />
        </Suspense>
      ) : partida.jogo === "defesa" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <DefesaBase key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoDefesa} mapa={partida.cenario as MapaDefesa} {...comuns} />
        </Suspense>
      ) : partida.jogo === "limiar" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Abrindo Arqueiros…</div>}>
          <LimiarDosArcos key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoLimiar} bioma={partida.cenario as BiomaLimiar} {...comuns} />
        </Suspense>
      ) : partida.jogo === "torres" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <TorresColapso key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoTorres} paisagem={partida.cenario as Paisagem} {...comuns} />
        </Suspense>
      ) : partida.jogo === "espacial" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <CorridaEspacial key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoEspacial} setor={partida.cenario as Setor} {...comuns} />
        </Suspense>
      ) : partida.jogo === "coroa" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <CoroaMaldita key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoCoroa} arena={partida.cenario as ArenaCoroa} {...comuns} />
        </Suspense>
      ) : partida.jogo === "masmorra" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <FugaMasmorra key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoMasmorra} tema={partida.cenario as TemaMasmorra} {...comuns} />
        </Suspense>
      ) : partida.jogo === "horda" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <HordaZumbi key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoHorda} cenario={partida.cenario as CenarioHorda} {...comuns} />
        </Suspense>
      ) : partida.jogo === "naval" ? (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Carregando…</div>}>
          <GuerraNaval key={partida.numero} vagas={partida.vagas} modo={partida.modo as ModoNaval} tema={partida.cenario as TemaNaval} {...comuns} />
        </Suspense>
      ) : (
        <Suspense fallback={<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950 text-white/70">Preparando a arena…</div>}><BombasTaticas key={partida.numero} vagas={partida.vagas} modo={partida.modo as import("@/react-app/utils/games/bombas").ModoBombas} bioma={partida.cenario as Bioma} etapaInicial={partida.etapaCampanha} inicioDireto={!!copaMista || !!sala} {...comuns}
          codigoSala={sala?.codigo} onAbrirSala={() => { setOndeJogar("celulares"); void abrirSala("bombas"); }}
          modoArena={(cfg.modo === "campanha" ? "sobrevivencia" : cfg.modo) as import("@/react-app/utils/games/bombas").Modo}
          preparacao={<><ConfigPartida jogo="bombas" cfg={cfg} mudar={setCfg} humanos={humanos} />
            <button onClick={() => { setOndeJogar("celulares"); if (!sala) void abrirSala("bombas"); }} className="w-full rounded-xl bg-cyan-400/20 p-3 font-bold">Conectar celulares como joystick</button>
            {sala && <SalaPainel codigo={sala.codigo} estado={sala.estado} jogadores={sala.jogadores} latencias={latencias} euJogo={euJogo} onEuJogo={setEuJogo} onFechar={() => { fecharSala(); setOndeJogar("tela"); }} />}
            {erroSala && <p role="alert" className="text-amber-200">{erroSala}</p>}
            {pads.map(p => <button key={p.indice} disabled={p.indice===padPrincipal} onClick={() => alternarPad(p.indice,!padsJogando.includes(p.indice),false)} className="mr-2 rounded-xl bg-white/10 p-3">Controle {p.indice + 1}: {padsJogando.includes(p.indice) ? "jogando" : "entrar"}</button>)}
          </>}
          onModo={m => {
            if (m === "campanha") setCopa(null);
            let lista = vagas;
            if (m === "campanha") {
              const humanos = lista.filter(v => !v.bot && !v.reserva);
              lista = Array.from({ length: 8 }, (_, i) => humanos[i] ?? { nome: "Aperte Start", bot: null, avatar: avatarDaVaga(i, null), reserva: true, controle: 100 + i });
            } else { vagasDaArenaBombas.current = [...lista]; if (partida.numero === 1) setCopa(cfg.formato === "unica" ? null : novaCopa(cfg.formato, lista.map((v, i) => `P${i + 1} · ${v.nome}`))); }
            setPartida(p => p ? { ...p, modo: m, cenario: cfg.cenario, vagas: lista, vitorias: m === "campanha" ? 1 : cfg.vitorias } : p);
          }} /></Suspense>
      )}</ContextoMonitorLocal.Provider>
    );
  }

  const configuracoesGames = painelControles && <PainelControles onFechar={() => setPainelControles(false)} acoesGerais={
    <><section aria-label="Ações do Nord Games" className="flex flex-wrap gap-2">
      {!modoTela && liberados.has(jogoAtual) && <button type="button" data-tutorial="games-modo-tela" onClick={() => { setPainelControles(false); entrarModoTela(); }}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-bold hover:bg-white/20">
        <Monitor className="h-5 w-5" aria-hidden="true" /> Coop local · Modo Tela
      </button>}
      <Link to="/gestao/games/controle" onClick={() => setPainelControles(false)}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-bold hover:bg-white/20">
        <Smartphone className="h-5 w-5" aria-hidden="true" /> Controle do celular
      </Link>
      {situacaoControleBluetooth() === "app" && <button type="button" onClick={() => { setPainelControles(false); abrirControleBluetooth(usuario?.nome); }}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-bold hover:bg-white/20">
        <Gamepad2 className="h-5 w-5" aria-hidden="true" /> Controle Bluetooth do PC
      </button>}
      {situacaoControleBluetooth() === "atualizar" && <p className="w-full text-xs text-white/60">
        Para usar o celular como controle Bluetooth do PC, atualize o app em Configurações → App Android.
      </p>}
    </section>{seletorP1}</>
  } />;

  if (menuDoJogo) {
    const salaDoJogo = sala?.jogo === menuDoJogo.id ? sala : null;
    const pedido = pedidoOnline?.jogo === menuDoJogo.id ? pedidoOnline : null;
    const conectando = !!pedido && !erroSala;
    const abrirOnline = (tipo: PedidoOnline["tipo"] = "normal", fase?: number) => {
      if (conectando) return;
      som.destravar();
      setEuJogo(true);
      setOndeJogar("celulares");
      setErroSala(null);
      setPedidoOnline({ jogo: menuDoJogo.id, tipo, fase });
      if (salaDoJogo?.estado !== "conectado") void abrirSala(menuDoJogo.id);
    };
    const estadoOnline = pedido && <div className="flex flex-wrap justify-between gap-2 rounded-lg border border-white/20 bg-slate-950/90 px-3 py-2 text-sm text-white">
      {erroSala ? <p role="alert" className="text-amber-200">{erroSala}</p> : <p role="status">Conectando à partida…</p>}
      <div className="flex gap-3">
        {erroSala && <button type="button" onClick={() => abrirOnline(pedido.tipo, pedido.fase)} className="min-h-11 font-bold underline">Tentar novamente</button>}
        <button type="button" onClick={cancelarOnline} className="min-h-11 font-bold underline">Cancelar</button>
      </div>
    </div>;
    let faseSalvaBombas = 0;
    if (menuDoJogo.id === "bombas") {
      try { faseSalvaBombas = Math.min(8, Math.max(0, Number.parseInt(localStorage.getItem("nord-bombas-checkpoint-v1") ?? "", 10) || 0)); } catch { /* sem armazenamento */ }
    }
    return <><MenuArcade padPrincipal={padPrincipal ?? (tokenPrincipal?"none":undefined)} cabecalhoExtra={<div className="fixed right-3 top-3 z-[90] flex flex-wrap items-center gap-2 text-white"><span className="rounded-lg bg-slate-950/85 px-2 py-1 text-xs font-bold" aria-live="polite">{humanos} jogador(es)</span><VinculosLocais vagas={vagas} lobby /><BotaoConfigGames onClick={() => setPainelControles(true)} /></div>} key={menuDoJogo.id} jogoId={menuDoJogo.id} nome={menuDoJogo.nome} tema={menuDoJogo.id === "micro" ? "formula" : menuDoJogo.id === "cartas" ? "uno" : menuDoJogo.id === "bombas" ? "bombas" : menuDoJogo.id === "run" ? "aviacao" : undefined} arte={<CapaJogo jogo={menuDoJogo} />}
      voltar={() => { cancelarOnline(); navegar(abaUrl("biblioteca"), { replace: true }); }} abrirOnline={() => abrirOnline()} cancelarOnline={cancelarOnline}
      fundoJogo={menuDoJogo.id === "bombas" ? <Suspense fallback={<p className="p-4 text-sm text-slate-300" role="status">Carregando arena...</p>}><ArenaBombasAoVivo bioma={cfg.cenario === "gelo" || cfg.cenario === "vulcao" ? cfg.cenario : "fabrica"} /></Suspense> : menuDoJogo.id === "micro" ? <Suspense fallback={<div className="h-full w-full bg-slate-900" />}><MicroAbertura3d pista={cfg.cenario as PistaMicro} /></Suspense> : menuDoJogo.id === "cartas" ? <Suspense fallback={null}><AberturaUno mesa={cfg.cenario as MesaCartas} /></Suspense> : undefined}
      opcoes={<ConfigPartida jogo={menuDoJogo.id} cfg={cfg} mudar={setCfg} humanos={humanos} />}
      salas={<SalasNativas catalogo={vitrine} jogo={menuDoJogo.id} mostrarVazio />}
      historia={menuDoJogo.id === "bombas" ? <div className="space-y-3 text-sm">
        <p className="text-amber-100 font-bold">A Última Centelha</p>
        <p>9 fases, 3 chefes e 3 vidas extras compartilhadas. Você pode começar a campanha e outros jogadores entram depois.</p>
        {faseSalvaBombas > 0 && <button type="button" disabled={conectando} onClick={() => abrirOnline("campanha", faseSalvaBombas)} className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-bold disabled:opacity-50">Continuar da fase {faseSalvaBombas + 1}</button>}
        <button type="button" disabled={conectando} onClick={() => abrirOnline("campanha")} className="w-full rounded-lg bg-amber-300 px-4 py-3 font-black text-slate-950 disabled:opacity-50">Iniciar nova campanha</button>
        {pedido?.tipo === "campanha" && estadoOnline}
      </div> : menuDoJogo.id === "micro" ? <Suspense fallback={<p role="status">Carregando carreira.</p>}><CarreiraMicro /></Suspense> : undefined}
      rapido={menuDoJogo.id === "micro" ? <div className="space-y-4">
        <p className="text-sm text-slate-200">Três circuitos em ordem sorteada, sem repetir. São três voltas por corrida, com 5 segundos até a próxima largada.</p>
        <fieldset className="border-y border-white/15 py-3">
          <legend className="pr-3 text-xs font-black uppercase tracking-[.22em] text-red-200">Dificuldade dos pilotos CPU</legend>
          <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
            {([["facil","Fácil"],["medio","Médio"],["dificil","Difícil"]] as const).map(([valor, nome]) =>
              <label key={valor} className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-white">
                <input type="radio" name="dificuldade-formula" className="accent-red-500" checked={dificuldadeFormula === valor} onChange={() => setDificuldadeFormula(valor)} />{nome}
              </label>)}
          </div>
        </fieldset>
        <BotaoPaddock disabled={conectando} onClick={() => abrirOnline("rapido")}>Iniciar modo rápido</BotaoPaddock>
        {pedido?.tipo === "rapido" && estadoOnline}
      </div> : undefined}
      online={pedido?.tipo === "normal" && estadoOnline} />{configuracoesGames}</>;
  }

  if (modoTela) {
    return <><ModoTela padPrincipal={padPrincipal ?? (tokenPrincipal?"none":undefined)} jogo={jogoAtual} jogosLiberados={liberados} onJogo={id => { if (liberados.has(id)) setJogoAtual(id); }} sala={sala} latencias={latencias} erro={erroSala} vagas={vagas} cfg={cfg} mudarCfg={setCfg} euJogo={euJogo} onEuJogo={setEuJogo} onComecar={jogar} onSair={sairModoTela} onControles={() => setPainelControles(true)} onTentarNovamente={() => void abrirSala()} />{configuracoesGames}</>;
  }

  const campoFiltro = "min-h-10 w-full rounded-lg border border-white/15 bg-slate-900 px-2.5 text-sm text-white focus-visible:outline-cyan-300";
  const classeFiltro = (ativo: boolean) => `inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold focus-visible:outline-cyan-300 ${ativo ? "bg-cyan-300 text-slate-950" : "bg-white/5 text-white/80 ring-1 ring-white/10 hover:bg-white/10"}`;

  return (
    <div className="ng-central-fixa relative isolate text-white" data-nord-p1={padPrincipal ?? (tokenPrincipal?"none":undefined)}>
      <FundoGamer />
      <div className="ng-central-moldura relative">
        <header className="ng-central-cabeca flex flex-wrap items-center gap-4">
          <div className="mr-auto flex min-w-0 items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-500 via-pink-500 to-cyan-400 shadow-[0_0_30px_rgba(217,70,239,.6)]"><Gamepad2 className="h-7 w-7" /></span>
            <div className="min-w-0">
              <h1 className="bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-lime-300 bg-clip-text text-3xl font-black uppercase italic tracking-tight text-transparent sm:text-4xl">Nord Games</h1>
              <p className="text-sm text-white/60">Sozinho, contra bots ou com a turma pelo celular · 1 a 8 jogadores</p>
            </div>
          </div>
          <BotaoConfigGames onClick={() => setPainelControles(true)} />
          {meuAvatar && (
            <span className="flex items-end gap-2 rounded-2xl bg-white/5 px-3 pt-1 ring-1 ring-white/10">
              <AvatarCorpo config={avatarDaVaga(0, meuAvatar)} altura={48} />
              <span className="pb-2 text-sm font-black">{usuario?.nome?.split(" ")[0]}</span>
            </span>
          )}
        </header>

        <nav aria-label="Seções do Nord Games" className="ng-central-nav flex gap-1.5 border-b border-white/10 pb-2">
          {([{ id: "inicio", titulo: "Início", Icone: Home }, { id: "biblioteca", titulo: "Biblioteca", Icone: LibraryBig }, { id: "salas", titulo: "Salas disponíveis", Icone: Users }] as const).map(({ id, titulo, Icone }) => {
            const atual = aba === id;
            return (
              <Link key={id} to={abaUrl(id)} onClick={() => setFichaImportada(null)} aria-current={atual ? "page" : undefined}
                data-tutorial={id === "biblioteca" ? "games-biblioteca" : undefined}
                className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-bold focus-visible:ring-2 focus-visible:ring-cyan-300 ${atual ? "bg-cyan-300 text-slate-950" : "text-white/80 hover:bg-white/10"}`}>
                <Icone className="h-5 w-5" aria-hidden />{titulo}
              </Link>
            );
          })}
          <ControlesConectados rodape={seletorP1} itens={[
            { chave: "p1", nome: usuario?.nome ?? "Você", tipo: modoP1==="teclado"?"Teclado / toque": modoP1==="controle"?(pads.find(p=>p.indice===padPrincipal)?.nome??"Controle desconectado"): modoP1==="compartilhado"?("Compartilhado · "+(tokenCompartilhado?"2 controles":"1 controle")):(pads.find(p => p.indice === padPrincipal)?.nome ?? "Teclado / toque"), Icone: pads.some(p => p.indice === padPrincipal) ? Gamepad2 : Keyboard },
            ...pads.filter(p => p.indice !== padPrincipal&&p.token!==tokenCompartilhado).map(p => ({ chave: p.token, nome: `Controle ${p.indice + 1}`, tipo: p.nome + (p.pendente ? " · confirmar identidade" : padsJogando.includes(p.indice) ? " · jogando" : " · disponível"), Icone: Gamepad2 })),
            ...(sala?.jogadores ?? []).filter(j => j.vaga > 0 && j.conectado).map(j => ({ chave: `celular-${j.vaga}`, nome: j.nome, tipo: "Celular", Icone: Smartphone })),
          ]} />
        </nav>

        <VinculosLocais vagas={vagas} lobby />
        <div className={`ng-central-conteudo ${aba === "biblioteca" ? "ng-central-biblioteca" : ""}`}
          role={aba === "biblioteca" ? undefined : "region"} aria-label={aba === "inicio" ? "Destaques e jogos recentes" : aba === "salas" ? "Lista de salas" : undefined}
          tabIndex={aba === "biblioteca" ? undefined : 0}>
        {aba === "salas" ? <div className="space-y-8"><SalasNativas catalogo={vitrine} />{podeEmular ? <SalasDisponiveisSnes sessao={sessaoSnes} /> : <EmulacaoNaoLiberada />}</div> : aba === "inicio" ? (
          <div className="space-y-4"><LauncherGames catalogo={vitrine} dono={dono} recentes={podeEmular ? recentes : recentes.filter(jogo => jogo.tipo === "nord")} onAbrirRecente={abrirRecente} destaques={destaques} totalJogos={vitrine.length} bibliotecaUrl={abaUrl("biblioteca")} onAbrir={abrirFicha} copa={<ConfigCopa jogos={jogosCopa} pads={pads} padsJogando={padsJogando} padPrincipal={padPrincipal} alternarPad={alternarPadCopa} iniciar={iniciarCopaMista} />} />
          {dono && <ProgressoPerfil key={dono} />}
          {podeAcessar(usuario?.permissoes, "GAMES", "ADMIN") && <PainelTelemetriaGames key={dono} />}
          </div>
        ) : (
          <section aria-labelledby="games-biblioteca" className="ng-bib-secao">
            <BibliotecaImportada sessaoSnes={sessaoSnes} key={dono + ":" + podeEmular} dono={dono} podeEmular={podeEmular} fichaInicial={fichaImportada?.dono === dono ? fichaImportada.chave : null}
              onFecharFicha={() => setFichaImportada(null)} onJogarImportado={registrarRecente} podePublicar={podeAcessar(usuario?.permissoes, "GAMES", "ADMIN")}
              filtros={filtros} jogosNativos={lista} abrirNativo={id => { const jogo = lista.find(j => j.id === id); if (jogo) abrirFicha(jogo); }} buscar={busca => setFiltros(atuais => ({ ...atuais, busca }))} limpar={() => setFiltros(FILTROS_CENTRAL)} filtrosVisuais={
                <section data-tutorial="games-filtros" aria-label="Opções de filtro" className="space-y-3 border-t border-white/10 pt-3">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-300">Plataforma
                      <select className={campoFiltro} value={filtros.plataforma} onChange={e => {
                        const plataforma = e.currentTarget.value;
                        if (plataforma === "" || plataforma === "nord" || plataforma === "snes" || plataforma === "ps2") setFiltros(f => ({ ...f, plataforma, ...(plataforma === "snes" || plataforma === "ps2" ? { categoria: "", dimensao: "", jogadores: null, soFavoritos: false } : {}) }));
                      }}>
                        <option value="">Todas</option><option value="nord">Nord Games</option>{podeEmular && <><option value="snes">Super Nintendo</option><option value="ps2">PlayStation 2</option></>}
                      </select>
                    </label>
                    <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-300">Categoria
                      <select className={campoFiltro} disabled={filtros.plataforma === "snes" || filtros.plataforma === "ps2"} value={filtros.categoria} onChange={e => { const categoria = e.currentTarget.value; setFiltros(f => ({ ...f, categoria })); }}>
                        <option value="">Todas</option>{categorias.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </label>
                    <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-300">Visual
                      <select className={campoFiltro} disabled={filtros.plataforma === "snes" || filtros.plataforma === "ps2"} value={filtros.dimensao} onChange={e => {
                        const dimensao = e.currentTarget.value;
                        if (dimensao === "" || dimensao === "2D" || dimensao === "3D") setFiltros(f => ({ ...f, dimensao }));
                      }}>
                        <option value="">Todos</option><option>2D</option><option>3D</option>
                      </select>
                    </label>
                    <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-300">Jogadores
                      <select className={campoFiltro} disabled={filtros.plataforma === "snes" || filtros.plataforma === "ps2"} value={filtros.jogadores ?? ""} onChange={e => {
                        const jogadores = e.currentTarget.value ? Number(e.currentTarget.value) : null;
                        setFiltros(f => ({ ...f, jogadores }));
                      }}>
                        <option value="">Todos</option>{Array.from({ length: 8 }, (_, i) => <option key={i+1} value={i+1}>{i+1} {i === 0 ? "jogador" : "jogadores"}</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" aria-pressed={filtros.soDisponiveis} onClick={() => setFiltros(f => ({ ...f, soDisponiveis: !f.soDisponiveis }))} className={classeFiltro(filtros.soDisponiveis)}>Só disponíveis</button>
                    <button type="button" aria-pressed={filtros.soFavoritos} disabled={filtros.plataforma === "snes" || filtros.plataforma === "ps2"} onClick={() => setFiltros(f => ({ ...f, soFavoritos: !f.soFavoritos }))} className={classeFiltro(filtros.soFavoritos) + " disabled:opacity-40"}><Heart size={13} aria-hidden />Só favoritos</button>
                    {(filtros.categoria || filtros.dimensao || filtros.jogadores !== null || filtros.soFavoritos) && <p className="text-xs text-slate-400">Esses filtros usam dados dos jogos Nord Games.</p>}
                  </div>
                </section>
              } renderNativo={j => (
                <li key={j.id} data-biblioteca-chave={"nativo-"+j.id} className="group relative self-start">
                  <button type="button" onClick={() => abrirFicha(j)} aria-label={`${j.nome}${j.disponivel ? "" : " (em breve)"}`}
                    className="block w-full overflow-hidden rounded-2xl text-left ring-1 ring-white/10 transition duration-200 hover:-translate-y-1.5 hover:ring-2 hover:ring-cyan-300 hover:shadow-[0_0_34px_rgba(34,211,238,.45)] focus-visible:ring-4 focus-visible:ring-cyan-300">
                    <CapaJogo jogo={j} sobDemanda className={j.disponivel ? "" : "opacity-60 grayscale-[45%]"} />
                    <span className="absolute left-2 top-[16%] z-[2] flex gap-1">
                      <span className="rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-black text-cyan-200">{j.dimensao}</span>
                      <span className="rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-black text-white">1–8P</span>
                    </span>
                    {!j.disponivel && <span className="absolute right-2 top-[16%] z-[2] flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-black text-fuchsia-200"><Lock className="h-3 w-3" />Fase {j.fase}</span>}
                    {j.disponivel && <span className="absolute right-2 top-2 rounded-md bg-lime-400 px-1.5 py-0.5 text-[10px] font-black uppercase text-slate-950 shadow-[0_0_14px_rgba(163,230,53,.8)]">Ver jogo</span>}
                  </button>
                  <button type="button" onClick={() => alternarFavorito(j.id)} aria-label={favoritos.has(j.id) ? `Tirar ${j.nome} dos favoritos` : `Favoritar ${j.nome}`} aria-pressed={favoritos.has(j.id)}
                    className={`absolute bottom-2 right-2 rounded-full p-1.5 shadow ${favoritos.has(j.id) ? "bg-pink-500 text-white shadow-[0_0_14px_rgba(236,72,153,.8)]" : "bg-black/60 text-white/80 hover:bg-black/90 focus-visible:ring-2 focus-visible:ring-cyan-300"}`}>
                    <Heart className="h-4 w-4" fill={favoritos.has(j.id) ? "currentColor" : "none"} />
                  </button>
                </li>
              )} />
          </section>
        )}
        </div>
      </div>

      {aberto && vitrine.some(j => j.id === aberto.id) && <FichaJogo key={aberto.id} nome={aberto.nome}
        subtitulo={`${aberto.categoria} · ${aberto.dimensao} · até ${aberto.maxJogadores} jogadores`}
        descricao={aberto.resumo} capa={<CapaJogo jogo={aberto} />} aoFechar={() => setAberto(null)}
        tema={aberto.id === "run" ? "aviacao" : undefined}
        aoJogar={ehJogavel(aberto.id) ? () => abrirMenuDoJogo(aberto) : undefined}>
        {!ehJogavel(aberto.id) && <p className="text-sm text-slate-400">Ainda não disponível.</p>}
        {ehJogavel(aberto.id) && <FeedbackJogo key={dono + ":" + aberto.id} jogo={aberto.id} conta={dono} descartarRelatorios={descartarRelatorios} monitor={() => relatorios.jogos.get(aberto.id)} lerResumo={() => relatorios.jogos.get(aberto.id)?.resumo() ?? null} />}
      </FichaJogo>}
      {podeEmular && <PlayerSnesNaSala sessao={sessaoSnes} />}
      {configuracoesGames}
    </div>
  );
}
