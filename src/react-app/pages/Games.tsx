import { useFavoritosGames } from "@/react-app/hooks/useFavoritosGames";
import {destinosEspectadores,permiteEspelhoEspectador,type DestinoEspectador} from "@/react-app/utils/games/espectador";
import {pertenceAVaga,entradaDaIdentidade,mapaElenco,vagaRedeValida,enderecarMensagemSala} from "@/react-app/utils/games/presenca";
import {criarRecebedorCheckpointSalaWilddraw,mensagensCheckpointSalaWilddraw} from "@/react-app/components/games/jogos/limiar/checkpointSalaWilddraw";
import {pacoteCheckpointSalaWilddraw,validarCheckpointSalaWilddraw} from "@/react-app/components/games/jogos/limiar/configCheckpointSalaWilddraw";
import {permitePartidaLocalOfflineWilddraw} from "@/react-app/utils/games/pedidoOfflineWilddraw";
import { nomeExibicaoJogo, nomeBotNordTool } from "@/react-app/utils/games/nomesPartida";
import "@/react-app/components/games/central/CentralGamesFixa.css";
import {avatarComEquipamentosWilddraw,equipamentosDeAvatarSerializadoWilddraw,aprimoramentosDeAvatarSerializadoWilddraw} from "@/react-app/components/games/jogos/limiar/equipamentoVisualAvatarWilddraw";
import {lerInventarioWilddraw,aparenciaEquipamentosWilddraw,EVENTO_INVENTARIO_WILDDRAW,chaveInventarioWilddraw,recuperarRecompensasPendentesWilddraw} from "@/react-app/components/games/jogos/limiar/dadosInventarioWilddraw";
import {chaveRecompensasWilddraw} from "@/react-app/components/games/jogos/limiar/recompensasCapituloWilddraw";
import {chaveForjaRegionalWilddraw} from "@/react-app/components/games/jogos/limiar/ledgerForjaRegionalWilddraw";
import {aparenciaAprimoramentosWilddraw} from "@/react-app/components/games/jogos/limiar/aprimoramentosWilddraw";
import {chaveAprimoramentosWilddraw,EVENTO_APRIMORAMENTOS_WILDDRAW} from "@/react-app/components/games/jogos/limiar/ledgerAprimoramentosWilddraw";
import {chaveFamiliaresPermanentesWilddraw} from "@/react-app/components/games/jogos/limiar/ledgerFamiliaresPermanentesWilddraw";
import {chaveEvolucaoWilddraw,EVENTO_EVOLUCAO_WILDDRAW} from "@/react-app/components/games/jogos/limiar/evolucaoPermanenteWilddraw";
import {avatarComCosmeticoCristalinoWilddraw,cosmeticoDeAvatarSerializadoWilddraw} from "@/react-app/components/games/jogos/limiar/cosmeticosVisuaisWilddraw";
import {lerCosmeticoCristalinoWilddraw,chaveCosmeticoCristalinoWilddraw,EVENTO_BAZAR_CRISTALINO_WILDDRAW} from "@/react-app/components/games/jogos/limiar/bazarCristalinoWilddraw";
import {chaveFichasEventoWilddraw,EVENTO_FICHAS_EVENTO_WILDDRAW,recuperarFichasPendentesWilddraw} from "@/react-app/components/games/jogos/limiar/fichasEventoWilddraw";
import {chaveLojaWilddraw} from "@/react-app/components/games/jogos/limiar/ledgerLojaWilddraw";
import {definirContaCameraWilddraw} from "@/react-app/components/games/jogos/limiar/preferenciaCameraWilddraw";
import {avatarComBiotipoWilddraw,biotipoDeAvatarSerializadoWilddraw,lerBiotipoWilddraw,salvarBiotipoWilddraw,type BiotipoWilddraw} from "@/react-app/components/games/jogos/limiar/perfilAvatarWilddraw";
import CarregamentoWilddraw from "@/react-app/components/games/jogos/limiar/CarregamentoWilddraw";
import EntradaWilddraw from "@/react-app/components/games/jogos/limiar/EntradaWilddraw";
import { abrirCampanhaWilddraw, inicioCampanhaWilddraw, lerCampanhaWilddraw, listarCapitulosWilddraw, salvarCapituloWilddraw, type CapituloWilddraw } from "@/react-app/components/games/jogos/limiar/campanhaWilddraw";
import { sortearBiomaWilddraw } from "@/react-app/components/games/jogos/limiar/catalogoBiomasWilddraw";
import type { QuadroEvento } from "@/react-app/components/games/jogos/limiar/replayEventoWilddraw";
import { wilddrawEventosService } from "@/react-app/services/wilddrawEventosService";
import { ApiError } from "@/react-app/services/apiClient";
import { gerarPedidoTreinoEventoWilddraw, type PedidoWilddraw, type RegraEventoWilddraw } from "@/react-app/components/games/jogos/limiar/eventosWilddraw";
import { armazenamentoJogos, lerPreferenciasJogos, salvarPreferenciasJogos } from "@/react-app/utils/games/preferenciasJogos";
import { sortearSerieFormula } from "@/react-app/utils/games/microSerie";
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams, useLocation } from "react-router";
import { Gamepad2, Heart, Home, Keyboard, LibraryBig, Lock, Medal, Monitor, Smartphone, Users } from "lucide-react";
import BotaoConfigGames from "@/react-app/components/games/entrada/BotaoConfigGames";
import PainelControles from "@/react-app/components/games/entrada/PainelControles";
import { DiagnosticoSala, ehEcoLatencia } from "@/react-app/components/games/rede/diagnosticoSala";
import type { Leitura as LeituraLatencia } from "@/react-app/components/games/rede/latencia";
import { gamepadsConectados, gamepadDoP1 } from "@/react-app/components/games/entrada/entrada";
import LauncherGames from "@/react-app/components/games/central/LauncherGames";
import EmulacaoNaoLiberada from "@/react-app/components/games/central/EmulacaoNaoLiberada";
import BibliotecaImportada from "@/react-app/components/games/central/BibliotecaImportada";
import ControlesConectados from "@/react-app/components/games/central/ControlesConectados";
import NavegacaoGamepadCentral from "@/react-app/components/games/entrada/NavegacaoGamepadCentral";
import CapaJogo from "@/react-app/components/games/central/CapaJogo";
import { CORES_JOGADORES, avatarDaVaga } from "@/react-app/components/games/central/sprites";
import FichaJogo from "@/react-app/components/games/central/FichaJogo";
import { ConfigCopa, ProximaCopa, type OpcoesCopaMista } from "@/react-app/components/games/central/ConfigCopa";
import { AberturaCopa, VinhetaCopa, type VagaAbertura } from "@/react-app/components/games/central/AberturaCopa";
import { PodioCopa, TabelaCopa } from "@/react-app/components/games/central/CopaTelas";
import { PlayerSnesNaSala, SalasDisponiveisSnes, SalasNativas } from "@/react-app/components/games/rede/SalaSnesOnline";
import { comNomesAtuais, lerJogosRecentes, registrarJogoRecente, type JogoRecente } from "@/react-app/utils/games/jogosRecentes";
import { useSessaoSnes } from "@/react-app/components/games/rede/useSessaoSnes";
import SalaPainel from "@/react-app/components/games/central/SalaPainel";
import SalaAmigos from "@/react-app/components/games/central/SalaAmigos";
import TutorialCurtoAcesso from "@/react-app/components/games/central/TutorialCurto";
import {salaAceitaParaConvite} from "@/react-app/utils/games/convite";
import ModoTela from "@/react-app/components/games/central/ModoTela";
import FundoGamer from "@/react-app/components/games/central/FundoGamer";
import PerfilGames from "@/react-app/components/games/central/PerfilGames";
import {avatarContaGames} from "@/react-app/utils/games/perfilGames";
import ConfigPartida from "@/react-app/components/games/central/ConfigPartida";
import MenuArcade, { BotaoPaddock } from "@/react-app/components/games/central/MenuArcade";
import { configPadrao, ehJogavel, modoEfetivo, MODOS_COPA_RAPIDA, type ConfigJogo } from "@/react-app/utils/games/registroJogos";
import { ClienteSala, type EstadoConexao,type MensagemSala } from "@/react-app/components/games/rede/ClienteSala";
import type { FaseBombas, ResultadoBombas, VagaBombas } from "@/react-app/components/games/jogos/bombas/BombasTaticas";
import { som } from "@/react-app/components/games/audio/sintetizador";
import { useAuth } from "@/react-app/hooks/useAuth";
import { podeAcessar } from "@/react-app/utils/sessao";
import { avatarService } from "@/react-app/services/AvatarService";
import { gamesService, salasService, type GameRegistro } from "@/react-app/services/GamesService";
import { RecebedorEntradaRede, permiteEntradaDireta } from "@/react-app/utils/games/entradaRede";
import { EntradasRemotas, type JogadorSala, type MaoPrivada } from "@/react-app/utils/games/sala";
import type { MetaEspelho } from "@/react-app/utils/games/espelho";
import { TransmissorEspelho } from "@/react-app/components/games/rede/Espelho";
import { lerAvatar } from "@/react-app/utils/avatar";
import { abrirControleBluetooth, situacaoControleBluetooth } from "@/react-app/utils/controleBluetooth";
import { classificacao, colocacoes, novaCopa, registrarPartida, resumoDaCopa, sortearCopa, terminou, type Copa } from "@/react-app/utils/games/copa";
import { pontosBombas } from "@/react-app/utils/games/pontuacao";
import { CATEGORIAS, FILTROS_CENTRAL, JOGOS, JOGOS_DA_VITRINE, destaquesCompletos, filtrarJogos, type FiltrosCentral, type Jogo } from "@/react-app/utils/games/catalogo";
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
const HubArqueiros = lazy(() => import("@/react-app/components/games/jogos/limiar/HubArqueiros"));
const carregarWilddraw = () => import("@/react-app/components/games/jogos/limiar/LimiarDosArcos");
const LimiarDosArcos = lazy(carregarWilddraw);
const DURACAO_ENTRADA_WILDDRAW = 5000;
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

const DESTAQUES = destaquesCompletos(JOGOS_DA_VITRINE).filter(j=>ehJogavel(j.id));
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

const JOGOS_COPA = JOGOS_DA_VITRINE.filter(j => j.disponivel && !!MODOS_COPA_RAPIDA[j.id]);
type PedidoOnline = { jogo: string; tipo: "normal" | "rapido" | "campanha"; fase?: number; apresentacaoAte?: number; wilddraw?: PedidoWilddraw; destaque?: boolean };

interface Partida { jogo: string; vagas: VagaBombas[]; modo: string; cenario: string; vitorias: number; dificuldade: Dificuldade; inicio: number; numero: number; etapaCampanha?: number; sementeWilddraw?: number; capituloWilddraw?: number; qualidadeCampoV2?:true; capituloReplayWilddraw?:true; eventoWilddraw?:RegraEventoWilddraw; tentativaWilddraw?:string; reliquiaWilddraw?:PedidoWilddraw["reliquia"]; localOfflineWilddraw?:true; checkpointSalaWilddraw?:unknown }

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
  const localizacao=useLocation();
  const destaquePendente=useRef<{jogo:string;dono:string;origem:string;prazo:number}|null>(null);
  const navegar = useNavigate();
  const parametroAba = buscaUrl.get("aba");
  const menuId = buscaUrl.get("jogo");
  const menuDoJogo = JOGOS_DA_VITRINE.find(j => j.id === menuId && ehJogavel(j.id));
  const aba = parametroAba === "salas" || parametroAba === "biblioteca" ? parametroAba : "inicio";
  const dono = usuario?.id ? String(usuario.id) : "";
  const contextoOfflineWilddraw=useRef({dono,menuId});contextoOfflineWilddraw.current={dono,menuId};
  const [historico, setHistorico] = useState(() => ({ dono, jogos: lerJogosRecentes(armazenamentoJogos(), dono) }));
  const recentes = comNomesAtuais(historico.dono === dono ? historico.jogos : lerJogosRecentes(armazenamentoJogos(), dono), nomeAtualDoJogo)
    .filter(j=>j.tipo!=="nord"||JOGOS_DA_VITRINE.some(item=>"nativo-"+item.id===j.chave));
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
  const {favoritos,alternarFavorito}=useFavoritosGames(dono);
  const [aberto, setAberto] = useState<Jogo | null>(null);
  const [avatarRecebido, setMeuAvatar] = useState<{ dsConfig: string | null; idUsuario: number } | null>(null);
  const meuAvatar=useMemo(()=>avatarContaGames(usuario?.id,avatarRecebido),[usuario?.id,avatarRecebido]);
  const [partida, setPartida] = useState<Partida | null>(null);
  const partidaAtualRef=useRef(partida);partidaAtualRef.current=partida;
  const [estadoEvento,setEstadoEvento]=useState<{carregando?:boolean;mensagem?:string;repetir?:()=>void}>({});
  const [voltaEventos,setVoltaEventos]=useState(false);
  const iniciandoEvento=useRef(false);
  const idReplay=partida?.tentativaWilddraw;
  const enviarReplay=useCallback((quadros:QuadroEvento[])=>{
    if(!idReplay)return;
    const enviar=()=>{
      setEstadoEvento({carregando:true,mensagem:"Validando sua pontuação…"});
      void wilddrawEventosService.finalizar(idReplay,quadros)
        .then(r=>setEstadoEvento({mensagem:`${r.pontuacao.toLocaleString("pt-BR")} pontos registrados no ranking.`}))
        .catch(e=>setEstadoEvento({mensagem:"Não foi possível registrar a pontuação.",repetir:!(e instanceof ApiError)||(e.status>=500||e.status===429)?enviar:undefined}));
    };
    if(quadros.length)enviar();else setEstadoEvento({mensagem:"A partida excedeu o limite de gravação do ranking."});
  },[idReplay]);
  const [sementeEntradaWilddraw]=useState(()=>Math.floor(Math.random()*0x100000000));
  const [progressoWilddraw,setProgressoWilddraw]=useState<{dono:string;valor:CapituloWilddraw}|null>(null);
  const campanhaSalva=useMemo(()=>lerCampanhaWilddraw(armazenamentoJogos(),dono),[dono]);
  const campanha=progressoWilddraw?.dono===dono?progressoWilddraw.valor:campanhaSalva??{...inicioCampanhaWilddraw(sementeEntradaWilddraw),qualidadeCampoV2:true as const};
  const historicoCampanha=useMemo(()=>listarCapitulosWilddraw(armazenamentoJogos(),dono,campanha),[dono,campanha]);
  useEffect(()=>{
    if(menuId!=="limiar"||!dono)return;
    const valor=abrirCampanhaWilddraw(armazenamentoJogos(),dono,()=>sementeEntradaWilddraw);
    setProgressoWilddraw(atual=>atual?.dono===dono&&atual.valor.raiz===valor.raiz&&atual.valor.capitulo>=valor.capitulo
      ?atual:{dono,valor});
  },[dono,menuId,sementeEntradaWilddraw]);
  const aoLiberarCapitulo=useCallback((novo:CapituloWilddraw)=>{
    const salvo=salvarCapituloWilddraw(armazenamentoJogos(),dono,novo);
    if(salvo)setProgressoWilddraw({dono,valor:salvo});
  },[dono]);
  // Jogo em preparação e a preparação de cada jogo (cada um guarda a sua).
  const [jogoSelecionado, setJogoAtual] = useState("bombas");
  const jogoAtual = menuDoJogo?.id ?? jogoSelecionado;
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
  // Multiplayer: sala aberta nesta tela e os celulares como controle.
  const [ondeJogar, setOndeJogar] = useState<"tela" | "celulares">("tela");
  const [modoTela, setModoTela] = useState(false);
  const [salaBruta, setSala] = useState<{ dono:string; codigo: string; jogo: string; estado: EstadoConexao; aceita: boolean; jogadores: JogadorSala[] } | null>(null);
  const sala=salaBruta?.dono===dono?salaBruta:null;
  const donoSalaRender=useRef(dono);donoSalaRender.current=dono;
  const donoSalaAtivo=useRef(dono);
  const tentativaSala=useRef<AbortController|null>(null);
  const cancelarRecuperacaoSala=useRef<(()=>void)|null>(null);
  const partidaCheckpointRef=useRef(partida),salaCheckpointRef=useRef(sala),enviandoCheckpointRef=useRef(false),bloqueioRetomadaSala=useRef<string|null>(null);
  partidaCheckpointRef.current=partida;salaCheckpointRef.current=sala;
  const diagnosticoSala=useRef(new DiagnosticoSala());
  const [latencias,setLatencias]=useState<LeituraLatencia[]>([]);
  const [erroSala, setErroSala] = useState<string | null>(null);
  const abrindoSala = useRef<AbortController | null>(null);
  const [pedidoOnline, setPedidoOnline] = useState<PedidoOnline | null>(null);
  const [amigos,setAmigos]=useState<{jogo:Jogo;dono:string}|null>(null);
  const comecouAmigos=useRef(false);
  const amigosJogo=amigos?.dono===dono?amigos.jogo:null;
  const [entradaWilddrawAtiva,setEntradaWilddrawAtiva]=useState<number|null>(null);
  const [apresentacaoConcluida, setApresentacaoConcluida] = useState<number | null>(null);
  const [MotorWilddraw, setMotorWilddraw] = useState<Awaited<ReturnType<typeof carregarWilddraw>>["default"] | null>(null);
  const ArenaWilddraw = MotorWilddraw ?? LimiarDosArcos;
  const [preferenciaBiotipoWilddraw,setPreferenciaBiotipoWilddraw]=useState<{idUsuario?:number;valor:BiotipoWilddraw;persistido:boolean}>(()=>({idUsuario:usuario?.id,valor:lerBiotipoWilddraw(usuario?.id),persistido:true}));
  const biotipoWilddraw=preferenciaBiotipoWilddraw.idUsuario===usuario?.id?preferenciaBiotipoWilddraw.valor:lerBiotipoWilddraw(usuario?.id);
  const mudarBiotipoWilddraw=(valor:BiotipoWilddraw)=>{const persistido=salvarBiotipoWilddraw(usuario?.id,valor);setPreferenciaBiotipoWilddraw({idUsuario:usuario?.id,valor,persistido});};
  useEffect(()=>definirContaCameraWilddraw(usuario?.id),[usuario?.id]);
  const ajustesBiotipoWilddraw={valor:biotipoWilddraw,onChange:mudarBiotipoWilddraw,persistido:preferenciaBiotipoWilddraw.idUsuario!==usuario?.id||preferenciaBiotipoWilddraw.persistido};
  const [revisaoEquipamentos,setRevisaoEquipamentos]=useState(0);
  useEffect(()=>{const atualizar=(ev:Event)=>{if((ev as CustomEvent<number>).detail===usuario?.id)setRevisaoEquipamentos(n=>n+1);};const outra=(ev:StorageEvent)=>{if(usuario?.id&&(ev.key===chaveInventarioWilddraw(usuario.id)||ev.key===chaveRecompensasWilddraw(usuario.id)||ev.key===chaveForjaRegionalWilddraw(usuario.id)||ev.key===chaveAprimoramentosWilddraw(usuario.id)||ev.key===chaveFamiliaresPermanentesWilddraw(usuario.id)||ev.key===chaveEvolucaoWilddraw(usuario.id)||ev.key===chaveCosmeticoCristalinoWilddraw(usuario.id)||ev.key===chaveLojaWilddraw(usuario.id)||ev.key===chaveFichasEventoWilddraw(usuario.id)))setRevisaoEquipamentos(n=>n+1);};window.addEventListener(EVENTO_INVENTARIO_WILDDRAW,atualizar);window.addEventListener("storage",outra);window.addEventListener(EVENTO_APRIMORAMENTOS_WILDDRAW,atualizar);window.addEventListener(EVENTO_EVOLUCAO_WILDDRAW,atualizar);window.addEventListener(EVENTO_BAZAR_CRISTALINO_WILDDRAW,atualizar);window.addEventListener(EVENTO_FICHAS_EVENTO_WILDDRAW,atualizar);if(usuario?.id){void recuperarRecompensasPendentesWilddraw(usuario.id);void recuperarFichasPendentesWilddraw(usuario.id);}return ()=>{window.removeEventListener(EVENTO_INVENTARIO_WILDDRAW,atualizar);window.removeEventListener("storage",outra);window.removeEventListener(EVENTO_APRIMORAMENTOS_WILDDRAW,atualizar);window.removeEventListener(EVENTO_EVOLUCAO_WILDDRAW,atualizar);window.removeEventListener(EVENTO_BAZAR_CRISTALINO_WILDDRAW,atualizar);window.removeEventListener(EVENTO_FICHAS_EVENTO_WILDDRAW,atualizar);};},[usuario?.id]);
  const avatarEntradaWilddraw = useMemo(() => {const inventario=lerInventarioWilddraw(usuario?.id);return avatarComCosmeticoCristalinoWilddraw(avatarComEquipamentosWilddraw(avatarComBiotipoWilddraw(avatarDaVaga(0,meuAvatar),biotipoWilddraw),aparenciaEquipamentosWilddraw(inventario),aparenciaAprimoramentosWilddraw(usuario?.id,inventario)),lerCosmeticoCristalinoWilddraw(usuario?.id));},[meuAvatar,biotipoWilddraw,usuario?.id,revisaoEquipamentos]);
  const apresentarAte = pedidoOnline?.apresentacaoAte;
  const apresentacaoPronta = apresentarAte === undefined || apresentacaoConcluida === apresentarAte;
  useEffect(() => {
    if (apresentarAte === undefined || erroSala) return;
    const id = window.setTimeout(() => setApresentacaoConcluida(apresentarAte), Math.max(0, apresentarAte - performance.now()));
    return () => window.clearTimeout(id);
  }, [apresentarAte, erroSala]);
  // Mantém a apresentação original até o JS da arena realmente estar pronto.
  // O cancelamento/início de outro pedido invalida a resposta atrasada.
  useEffect(() => {
    if ((menuId!=="limiar"&&pedidoOnline?.jogo !== "limiar") || MotorWilddraw || erroSala) return;
    let ativo = true;
    void carregarWilddraw().then(m => { if (ativo) setMotorWilddraw(() => m.default); })
      .catch(() => { if (ativo&&pedidoOnline?.jogo==="limiar") setErroSala("Não foi possível preparar a arena. Tente novamente."); });
    return () => { ativo = false; };
  }, [menuId,pedidoOnline, MotorWilddraw, erroSala]);
  const [euJogo, setEuJogo] = useState(true);
  const [painelControles, setPainelControles] = useState(false);
  // Controles de videogame conectados nesta tela e quais entram como jogadores próprios (o 1º livre joga com você).
  const [pads, setPads] = useState(gamepadsConectados);
  const [padsJogando, setPadsJogando] = useState<string[]>([]);
  const padsSelecionados=padsJogando.flatMap(t=>pads.filter(p=>p.token===t));
  const indicesPadsJogando=padsSelecionados.map(p=>p.indice);
  useEffect(() => {
    const atualizar = () => {
      const agora = gamepadsConectados();
      setPads(p => (JSON.stringify(p)===JSON.stringify(agora) ? p : agora));
      // Tokens permanecem na selecao durante uma reconexao inequívoca.
    };
    window.addEventListener("gamepadconnected", atualizar);
    window.addEventListener("gamepaddisconnected", atualizar);
    const t = window.setInterval(atualizar, 1500);
    return () => { window.removeEventListener("gamepadconnected", atualizar); window.removeEventListener("gamepaddisconnected", atualizar); window.clearInterval(t); };
  }, []);
  const clienteSala = useRef<ClienteSala | null>(null);
  // Espelho: o jogo inteiro em cada celular (conexão direta pelo Wi-Fi ou, na falta dela, pela sala).
  const transmissor = useRef<TransmissorEspelho | null>(null);
  const conectadosEspelho = useRef(new Set<number>());
  const faseWilddrawRef=useRef<FaseBombas>("contagem");
  const remotas = useMemo(() => new EntradasRemotas(), []);
  const recebedorEntrada=useMemo(()=>new RecebedorEntradaRede(remotas),[remotas]);
  const identidadesRede=useRef(new Map<number,number>());
  const jogoRedeAtivo=useRef<string|null>(null);
  const elencoRedeAtivo=useRef<Map<number,number>|null>(null);
  const vagasAvisadas=useRef(new Map<number,number>());
  const espectadoresAtuais=useRef<DestinoEspectador[]>([]);
  const espelhosPublicos=useRef(new Set<string>());
  const faseRedeRef=useRef<FaseBombas>("contagem");
  const enviarParaIdentidade=useCallback((msg:MensagemSala)=>{
    if(donoSalaRender.current!==dono||donoSalaAtivo.current!==dono)return;
    const envelope=permiteEntradaDireta(jogoRedeAtivo.current)
      ?enderecarMensagemSala(msg,identidadesRede.current,espectadoresAtuais.current):msg;
    if(envelope)clienteSala.current?.enviar(envelope);
  },[dono]);
  const pertence=useCallback((jogo:string,v:VagaBombas)=>!permiteEntradaDireta(jogo)||
    (jogoRedeAtivo.current===jogo&&pertenceAVaga(v,identidadesRede.current)&&entradaDaIdentidade(v.controle!,identidadesRede.current,elencoRedeAtivo.current)),[]);
  const entradaDaPessoa=useCallback((vaga:number)=>entradaDaIdentidade(vaga,identidadesRede.current,elencoRedeAtivo.current),[]);
  const redefinirElenco=(lista:VagaBombas[]|null)=>{
    const novo=lista?mapaElenco(lista):null;
    for(const [v,id] of elencoRedeAtivo.current??[])if(novo?.get(v)!==id)remotas.soltar(v);
    for(const [v,id] of novo??[])if(elencoRedeAtivo.current?.get(v)!==id)remotas.soltar(v);
    elencoRedeAtivo.current=novo;vagasAvisadas.current.clear();espelhosPublicos.current.clear();
  };
  const jogoDiretoAtivo=useRef(false);
  useEffect(()=>{
    if(!sala||sala.estado!=="conectado"||!permiteEntradaDireta(sala.jogo))return;
    const medir=()=>{const vagas=sala.jogadores.filter(j=>j.conectado);setLatencias(diagnosticoSala.current.tick(vagas,performance.now(),(vaga,d)=>enviarParaIdentidade({t:"para",vaga,d})));};
    const primeiro=window.setTimeout(medir,0),timer=window.setInterval(medir,1000);return()=>{window.clearTimeout(primeiro);window.clearInterval(timer);};
  },[sala,enviarParaIdentidade]);
  const vagasDaCopa = useRef<VagaBombas[]>([]);
  const vagasDaArenaBombas = useRef<VagaBombas[]>([]);

  useEffect(() => {
    const id=usuario?.id;if(!id)return;
    const ctrl=new AbortController();
    avatarService.meu(ctrl.signal).then(a=>{
      if(!ctrl.signal.aborted&&a?.idUsuario===id)setMeuAvatar({dsConfig:a.dsConfig,idUsuario:id});
    }).catch(()=>{if(!ctrl.signal.aborted)setMeuAvatar({dsConfig:null,idUsuario:id});});
    return()=>ctrl.abort();
  }, [usuario?.id]);

  const recentesChaves=useMemo(()=>new Set(recentes.map(j=>j.chave)),[recentes]);
  const lista=useMemo(()=>filtrarJogos(JOGOS_DA_VITRINE,filtros,favoritos,recentesChaves),[filtros,favoritos,recentesChaves]);

  const comSala = (ondeJogar === "celulares" || modoTela) && !!sala;
  const euNaArena = (ondeJogar === "celulares" || modoTela) ? euJogo : true;
  // Vagas: quem está na tela (se joga), os celulares conectados e os bots escolhidos (0 a 7: sozinho também vale).
  const [sementeBotPartida]=useState(()=>Math.floor(Math.random()*0x100000000));
  const vagas: VagaBombas[] = useMemo(() => {
    const lista: VagaBombas[] = [];
    if (euNaArena) lista.push({ nome: nomeExibicaoJogo(usuario?.nome,"Você"), bot: null, avatar: jogoAtual==="limiar"?avatarEntradaWilddraw:avatarDaVaga(0, meuAvatar) });
    padsJogando.flatMap(t=>pads.filter(p=>p.token===t)).slice(0,8-lista.length).forEach(p=>lista.push({nome:`Controle ${p.indice+1}`,bot:null,avatar:avatarDaVaga(lista.length,null),gamepad:p.indice,gamepadToken:p.token}));
    if (comSala && sala) {
      sala.jogadores.filter(j => j.vaga > 0 && j.conectado && (!permiteEntradaDireta(jogoAtual)||identidadesRede.current.get(j.vaga)===j.idUsuario)).slice(0, 8 - lista.length)
        .forEach(j => lista.push({ nome: nomeExibicaoJogo(j.nome), bot: null, avatar: jogoAtual==="limiar"?avatarComCosmeticoCristalinoWilddraw(avatarComEquipamentosWilddraw(avatarComBiotipoWilddraw(lerAvatar(j.avatar,j.idUsuario),biotipoDeAvatarSerializadoWilddraw(j.avatar)),equipamentosDeAvatarSerializadoWilddraw(j.avatar),aprimoramentosDeAvatarSerializadoWilddraw(j.avatar)),cosmeticoDeAvatarSerializadoWilddraw(j.avatar)):lerAvatar(j.avatar, j.idUsuario), controle: j.vaga, ...(permiteEntradaDireta(jogoAtual)?{idRemoto:j.idUsuario}:{}) }));
    }
    const bots = Math.min(cfg.bots, 8 - lista.length);
    for (let n = 1; n <= bots; n++) lista.push({ nome: nomeBotNordTool(lista,sementeBotPartida), bot: cfg.dificuldade, avatar: avatarDaVaga(lista.length, null) });
    return lista;
  }, [cfg.bots, cfg.dificuldade, meuAvatar, usuario, comSala, sala, euNaArena, padsJogando,pads,jogoAtual,avatarEntradaWilddraw]);
  const humanos = vagas.filter(v => !v.bot).length;

  // Avisos para os celulares (a tela é quem manda).
  const paraTodos = (d: unknown) => clienteSala.current?.enviar({ t: "todos", d });
  const paraVaga = (vaga: number, d: unknown) => enviarParaIdentidade({ t: "para", vaga, d });

  const abrirSala = async (jogo = jogoAtual) => {
    if (!dono||donoSalaRender.current!==dono||donoSalaAtivo.current!==dono||abrindoSala.current) return;
    const tentativa = new AbortController();
    tentativaSala.current=tentativa;
    const atual=()=>tentativaSala.current===tentativa&&!tentativa.signal.aborted&&donoSalaRender.current===dono;
    abrindoSala.current = tentativa;
    setErroSala(null);
    try {
      const ingresso = await salasService.criar(jogo, tentativa.signal);
      if (!atual()) return;
      if (!ingresso) throw new Error("Não deu para abrir a sala");
      cancelarRecuperacaoSala.current?.();cancelarRecuperacaoSala.current=null;
      clienteSala.current?.fechar();
      transmissor.current?.fechar();
      conectadosEspelho.current.clear();
      if(jogoDiretoAtivo.current||permiteEntradaDireta(jogo))recebedorEntrada.limpar();identidadesRede.current.clear();jogoDiretoAtivo.current=permiteEntradaDireta(jogo);remotas.limpar();
      vagasAvisadas.current.clear();espectadoresAtuais.current=[];espelhosPublicos.current.clear();jogoRedeAtivo.current=jogo;
      elencoRedeAtivo.current=permiteEntradaDireta(jogo)&&partidaAtualRef.current?.jogo===jogo?mapaElenco(partidaAtualRef.current.vagas):null;
      transmissor.current = new TransmissorEspelho(msg => {if(atual())enviarParaIdentidade(msg)},(vaga,d)=>{if(atual()&&permiteEntradaDireta(jogo)&&entradaDaPessoa(vaga))recebedorEntrada.receber(vaga,d,"direto");});
      diagnosticoSala.current=new DiagnosticoSala();setLatencias([]);
      setSala({ dono, codigo: ingresso.codigo, jogo, estado: "conectando", aceita: false, jogadores: [] });
      const receptorCheckpoint=criarRecebedorCheckpointSalaWilddraw();
      let esperaCheckpoint=false,elencoCheckpoint:JogadorSala[]=[],timerCheckpoint:ReturnType<typeof setTimeout>|undefined;
      cancelarRecuperacaoSala.current=()=>{esperaCheckpoint=false;receptorCheckpoint.limpar();clearTimeout(timerCheckpoint);};
      const falhouRetomada=()=>{
        if(!atual())return;
        esperaCheckpoint=false;receptorCheckpoint.limpar();clearTimeout(timerCheckpoint);
        setPedidoOnline(null);setEntradaWilddrawAtiva(null);
        setErroSala("O checkpoint da partida não pôde ser retomado. A sala foi preservada; não inicie uma nova partida por cima.");
      };
      clienteSala.current = new ClienteSala(ingresso, m => {
        if(!atual())return;
        if(m.t.startsWith("wd-retomar-")){
          if(!esperaCheckpoint)return;
          const origemCheckpoint=clienteSala.current;
          void receptorCheckpoint.receber(m).then(bruto=>{
            if(!atual()||bruto===undefined||!esperaCheckpoint||clienteSala.current!==origemCheckpoint||!usuario?.id)return;
            const salvo=validarCheckpointSalaWilddraw(bruto,ingresso.codigo,usuario.id,elencoCheckpoint);
            if(!salvo){falhouRetomada();return;}
            esperaCheckpoint=false;clearTimeout(timerCheckpoint);setPedidoOnline(null);setEntradaWilddrawAtiva(null);setErroSala(null);
            setModoTela(salvo.modoTela);setEuJogo(!salvo.modoTela);setOndeJogar("celulares");
            setPartida({...salvo.partida,checkpointSalaWilddraw:salvo.checkpoint});
          }).catch(()=>{if(clienteSala.current===origemCheckpoint)falhouRetomada();});
          return;
        }
        if (m.t === "entrada") {const vaga=Number(m.vaga);if(ehEcoLatencia(m.d)){if(permiteEntradaDireta(jogo))diagnosticoSala.current.receber(vaga,m.d,performance.now());return;}if(!permiteEntradaDireta(jogo)){remotas.receber(vaga,m.d,m.wd===true,performance.now(),false);}else{if(!entradaDaPessoa(vaga))return;const r=recebedorEntrada.receber(vaga,m.d,"sala");if(r.confirmar)enviarParaIdentidade({t:"para",vaga,d:{k:"entradaDiretaOk",geracao:r.confirmar}});}}
        else if (m.t === "sinal" && (!permiteEntradaDireta(jogo)||identidadesRede.current.has(Number(m.vaga)))) void transmissor.current?.receberSinal(Number(m.vaga), m.d);
        else if (m.t === "sala" || m.t === "jogadores") {
          const lista = (m.jogadores as JogadorSala[]) ?? [];
          espectadoresAtuais.current=permiteEspelhoEspectador(jogo)?destinosEspectadores(m.espectadoresVagas):[];
          if(permiteEntradaDireta(jogo)){diagnosticoSala.current.atualizarVagas(lista.filter(j=>j.conectado));setLatencias(diagnosticoSala.current.leituras(performance.now()));}
          elencoCheckpoint=lista;
          if(jogo==="limiar"&&m.t==="sala"&&m.anfitriao===true&&m.emPartida===true&&
             !(partidaCheckpointRef.current?.jogo==="limiar"&&salaCheckpointRef.current?.codigo===ingresso.codigo)){
            bloqueioRetomadaSala.current=ingresso.codigo;setPedidoOnline(null);setEntradaWilddrawAtiva(null);
            receptorCheckpoint.limpar();clearTimeout(timerCheckpoint);
            if(m.wdRetomadaDisponivel!==true)falhouRetomada();
            else{esperaCheckpoint=true;setErroSala("Retomando a partida da sala.");timerCheckpoint=setTimeout(falhouRetomada,20000);}
          }
          if(permiteEntradaDireta(jogo)){
          const identidadeNova=mapaElenco(lista.filter(j=>j.conectado).map(j=>({controle:j.vaga,idRemoto:j.idUsuario})));
          for(const [v,id] of identidadesRede.current)if(identidadeNova.get(v)!==id){recebedorEntrada.esquecer(v);transmissor.current?.desconectar(v);conectadosEspelho.current.delete(v);vagasAvisadas.current.delete(v);}
          identidadesRede.current=identidadeNova;
          lista.filter(j=>!j.conectado).forEach(j=>recebedorEntrada.esquecer(j.vaga));
          }else lista.filter(j => !j.conectado).forEach(j => remotas.soltar(j.vaga));
          // Conexão direta com cada celular que entrou (ou voltou); fecha a de quem saiu.
          const agora = new Set(lista.filter(j => j.vaga > 0 && j.conectado).map(j => j.vaga));
          agora.forEach(v => { if (!conectadosEspelho.current.has(v)) void transmissor.current?.conectar(v); });
          conectadosEspelho.current.forEach(v => { if (!agora.has(v)) {transmissor.current?.desconectar(v);remotas.soltar(v);} });
          conectadosEspelho.current = agora;
          setSala(atual => atual && { ...atual, aceita: atual.aceita || (m.t === "sala" && m.anfitriao === true), jogadores: lista });
        }
      }, (estado, motivo) => {
        if(!atual())return;
        if(estado!=="conectado"){
          espectadoresAtuais.current=[];espelhosPublicos.current.clear();
          diagnosticoSala.current.atualizarVagas([]);setLatencias([]);
          if(permiteEntradaDireta(jogo)){recebedorEntrada.limpar();identidadesRede.current.clear();vagasAvisadas.current.clear();conectadosEspelho.current.forEach(v=>transmissor.current?.desconectar(v));conectadosEspelho.current.clear();}
        }
        setSala(atual => atual && { ...atual, estado });
        if (estado === "fechada") {
          clearTimeout(timerCheckpoint);esperaCheckpoint=false;receptorCheckpoint.limpar();
          if(jogo==="limiar"&&motivo==="Conectado em outro aparelho"){
            transmissor.current?.fechar();transmissor.current=null;conectadosEspelho.current.clear();
            setPartida(null);setPedidoOnline(null);setEntradaWilddrawAtiva(null);setModoTela(false);
          }
          setErroSala(motivo ?? "A sala foi fechada");
        }
      });
    } catch (e) {
      if (atual()) setErroSala((e as Error).message || "Não deu para abrir a sala");
    } finally {
      if (abrindoSala.current === tentativa) abrindoSala.current = null;
    }
  };

  const fecharSala = useCallback((encerrar=true) => {
    tentativaSala.current=null;cancelarRecuperacaoSala.current?.();cancelarRecuperacaoSala.current=null;
    bloqueioRetomadaSala.current=null;
    abrindoSala.current?.abort();
    abrindoSala.current = null;
    transmissor.current?.fechar();
    transmissor.current = null;
    conectadosEspelho.current.clear();if(jogoDiretoAtivo.current)recebedorEntrada.limpar();identidadesRede.current.clear();vagasAvisadas.current.clear();espectadoresAtuais.current=[];espelhosPublicos.current.clear();jogoDiretoAtivo.current=false;jogoRedeAtivo.current=null;
    clienteSala.current?.fechar(encerrar?{ t: "fechar" }:undefined);
    clienteSala.current = null;
    remotas.limpar();elencoRedeAtivo.current=null;setSala(null);diagnosticoSala.current=new DiagnosticoSala();setLatencias([]);
  }, [recebedorEntrada,remotas]);

  useEffect(() => () => {
    tentativaSala.current=null;cancelarRecuperacaoSala.current?.();cancelarRecuperacaoSala.current=null;
    abrindoSala.current?.abort();
    transmissor.current?.fechar();
    clienteSala.current?.fechar({ t: "fechar" });
  }, []);

  useEffect(()=>{
    if(donoSalaAtivo.current===dono)return;
    donoSalaAtivo.current=dono;destaquePendente.current=null;
    // Trocar de conta corta transporte e dados locais, sem enviar encerramento para uma partida de outra identidade.
    fecharSala(false);setPedidoOnline(null);setAmigos(null);setOndeJogar("tela");setErroSala(null);setModoTela(false);setPartida(null);setCopa(null);setPodio(null);setCopaMista(null);setSerieFormula(null);setAberturaCopa(null);setVinhetaCopa(null);
  },[dono,fecharSala]);
  useEffect(()=>{
    if(!amigos)return;
    if(amigos.dono!==dono){setAmigos(null);return;}
    if(aba!=="inicio"||menuId){setAmigos(null);fecharSala();setOndeJogar("tela");setErroSala(null);}
  },[amigos,dono,aba,menuId,fecharSala]);
  const prontaAmigos=!!amigosJogo&&salaAceitaParaConvite(amigosJogo.id,sala,erroSala);
  useEffect(()=>{
    if(!amigosJogo||prontaAmigos||erroSala)return;
    const t=window.setTimeout(()=>{fecharSala();setErroSala("A sala não respondeu. Tente novamente.");},10_000);
    return()=>window.clearTimeout(t);
  },[amigosJogo,prontaAmigos,erroSala,fecharSala]);

  // Modo Tela: esta tela vira o servidor; por padrão ninguém joga nela (todos pelos celulares).
  const entrarModoTela = (jogo = jogoAtual) => {
    som.destravar();
    redefinirElenco(null);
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
    if (numero <= rodadaIniciada.current || !modo) return;
    rodadaIniciada.current = numero;
    registrarNativo(jogo);
    setRegistro(null);
    setPartida(null);
    setVinhetaCopa({ jogo, vagas: elenco, modo, cenario: jogo === "kart" ? "aleatoria:copa" : configPadrao(jogo).cenario, vitorias: 1, dificuldade, inicio: Date.now(), numero });
  };

  const alternarPadCopa = (i: number, entrar: boolean) => setPadsJogando(a => {
    const vistos=gamepadsConectados(),p=vistos.find(x=>x.indice===i);if(!p)return a;
    if (!entrar) return a.filter(x => x !== p.token);
    const outros=vistos.filter(x=>a.includes(x.token)).map(x=>x.indice);
    return outros.length<7&&!a.includes(p.token)&&i!==gamepadDoP1(outros)?[...a,p.token]:a;
  });
  const iniciarCopaMista = (opcoes: OpcoesCopaMista, repetir = false) => {
    som.destravar();
    sorteioCopa.current = null;
    setAberturaCopa({ opcoes, repetir });
  };
  const comecarCopaMista = (ordem: string[]) => {
    const sorteio = sorteioCopa.current;
    if (!sorteio || !ordem[0]) return;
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

  const comecar = (numero: number, serie = serieFormula, elencoFormula?: VagaBombas[], modoPedido = cfg.modo, etapaCampanha = 0, wilddraw?: PedidoWilddraw, localOfflineWilddraw?:true) => {
    const rapido = !!serie;
    if (copaMista) {
      const jogo = copaMista.ordem[numero - 1];
      if (jogo) abrirRodadaCopa(jogo, numero, copaMista.opcoes.dificuldade, vagasDaCopa.current);
      return;
    }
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
    const cenario = serie ? serie.ordem[numero - 1] : jogo==="limiar"
      ?(modoPedido==="expedicao"?wilddraw?.capitulo?.bioma??campanha.bioma:wilddraw?.bioma??sortearBiomaWilddraw())
      :cfg.cenario;
    if (rapido && (!cenario || numero <= provaFormulaIniciada.current)) return;
    if (rapido) provaFormulaIniciada.current = numero;
    const modo = rapido ? "voltas" : modoEfetivo(jogo, modoPedido, n);
    redefinirElenco(permiteEntradaDireta(jogo)?daPartida:null);faseRedeRef.current="contagem";
    daPartida.forEach((v, i) => { if (v.controle !== undefined&&pertence(jogo,v)) paraVaga(v.controle, { k: "lugar", indice: i, cor: CORES_JOGADORES[i], jogo, modo }); });
    const vitorias = rapido || n === 1 ? 1 : cfg.vitorias;
    // Cada celular recebe o que precisa para desenhar o mesmo jogo (nome, avatar e se é bot; nada da conta).
    const vagasEspelho = daPartida.map(v => ({ nome: v.nome, bot: v.bot, avatar: v.avatar }));
    daPartida.forEach((v, i) => {
      if (v.controle !== undefined&&pertence(jogo,v)){
        transmissor.current?.partida(v.controle, { jogo, modo, cenario, vagas: vagasEspelho, eu: i, vitoriasParaVencer: vitorias, numero, soControle: modoTela && jogo !== "arkanoid" });
        if(v.idRemoto!==undefined)vagasAvisadas.current.set(v.controle,v.idRemoto);
      }
    });
    // Sozinho: cada tentativa é uma partida; Times só com número par.
    clienteSala.current?.enviar({ t: "fase", emPartida: true, modo });
    registrarNativo(jogo);
    const capitulo=jogo==="limiar"&&modo==="expedicao"?(wilddraw?.capitulo??campanha):undefined;
    const sementeWilddraw=jogo==="limiar"?(capitulo?.raiz??wilddraw?.evento?.semente??Math.floor(Math.random()*0x100000000)):undefined;
    if(capitulo)aoLiberarCapitulo(capitulo);
    if(jogo==="limiar")faseWilddrawRef.current="contagem";
    setPartida({ jogo, vagas: daPartida, modo, cenario, vitorias, dificuldade: serie?.dificuldade ?? cfg.dificuldade, inicio: Date.now(), numero, etapaCampanha, sementeWilddraw, capituloWilddraw:capitulo?.capitulo, qualidadeCampoV2:capitulo?.qualidadeCampoV2, capituloReplayWilddraw:capitulo&&wilddraw?.capituloReplay?true:undefined, eventoWilddraw:wilddraw?.evento,reliquiaWilddraw:capitulo?wilddraw?.reliquia:undefined,localOfflineWilddraw });
  };

  function registrarNativo(id: string) {
    const jogo = JOGOS_DA_VITRINE.find(item => item.id === id);
    if (jogo) registrarRecente({ chave: "nativo-" + id, tipo: "nord", nome: jogo.nome });
  }

  const abrirRecente = (recente: JogoRecente) => {
    if (recente.tipo === "nord") {
      const jogo = JOGOS_DA_VITRINE.find(item => "nativo-" + item.id === recente.chave);
      if(jogo?.disponivel&&ehJogavel(jogo.id))abrirMenuDoJogo(jogo);else if(jogo)abrirFicha(jogo);
      return;
    }
    if (!podeEmular) return;
    setFiltros(FILTROS_CENTRAL);
    setFichaImportada({ dono, chave: recente.chave });
    navegar(abaUrl("biblioteca"));
  };

  const abrirMenuDoJogo = (jogo: Jogo) => {
    setJogoAtual(jogo.id);
    setOndeJogar(sala?.jogo === jogo.id ? "celulares" : "tela");
    setAberto(null);
    setErroSala(null);
    const params = new URLSearchParams(buscaUrl);
    params.set("jogo", jogo.id);
    navegar(`/gestao/games?${params.toString()}`);
  };

  const abrirFicha = (jogo: Jogo) => {
    if (jogo.id === "limiar") abrirMenuDoJogo(jogo);
    else setAberto(jogo);
  };

  // A capa do Wilddraw abre o hub; campanha e eventos nunca começam por escolha implícita.
  // Nos demais jogos, o clique só pede a sala depois de a rota correta estar confirmada.
  const jogarAgoraDestaque=(jogo:Jogo)=>{
    if(!jogo.disponivel||!ehJogavel(jogo.id)||abrindoSala.current)return;
    if(destaquePendente.current&&performance.now()<=destaquePendente.current.prazo)return;
    destaquePendente.current=null;
    som.destravar();
    if(sala&&sala.jogo!==jogo.id)fecharSala();
    if(jogo.id==="limiar"){abrirMenuDoJogo(jogo);return;}
    destaquePendente.current={jogo:jogo.id,dono,origem:localizacao.key,prazo:performance.now()+5000};
    abrirMenuDoJogo(jogo);
  };

  const abrirAmigos=(jogo:Jogo)=>{
    if(!dono||donoSalaAtivo.current!==dono||!jogo.disponivel||!ehJogavel(jogo.id)||abrindoSala.current||amigosJogo)return;
    if(jogo.id==="limiar"){abrirMenuDoJogo(jogo);return;} // capítulos e modos no hub próprio.
    som.destravar();destaquePendente.current=null;comecouAmigos.current=false;
    if(sala&&sala.jogo!==jogo.id)fecharSala();
    setJogoAtual(jogo.id);setEuJogo(true);setOndeJogar("celulares");setErroSala(null);setPedidoOnline(null);setAmigos({jogo,dono});
    if(!salaAceitaParaConvite(jogo.id,sala))void abrirSala(jogo.id);
  };
  const fecharAmigos=()=>{setAmigos(null);fecharSala();setOndeJogar("tela");setErroSala(null);};
  const iniciarAmigos=()=>{
    if(comecouAmigos.current||amigos?.dono!==dono||!amigosJogo||jogoAtual!==amigosJogo.id||!salaAceitaParaConvite(amigosJogo.id,sala,erroSala)||!humanos)return;
    comecouAmigos.current=true;setAmigos(null);
    jogarModo(jogoAtual==="bombas"&&cfg.modo==="campanha"?configPadrao(jogoAtual).modo:cfg.modo);
  };

  const jogarModo = (modoPedido: string, etapaCampanha = 0, wilddraw?: PedidoWilddraw) => {
    if (ondeJogar === "celulares" && (!sala || sala.estado !== "conectado" || humanos === 0)) {
      setErroSala("Conecte pelo menos um celular antes de começar.");
      return;
    }
    setSerieFormula(null);
    if (jogoAtual === "bombas" && modoPedido === "campanha" && etapaCampanha === 0) {
      try { localStorage.removeItem("nord-bombas-checkpoint-v1"); } catch { /* armazenamento indisponivel */ }
    }
    setCopa(jogoAtual === "limiar" || cfg.formato === "unica" || jogoAtual === "bombas" && modoPedido === "campanha" ? null : novaCopa(cfg.formato, vagas.map(v => v.nome)));
    comecar(1, null, undefined, modoPedido, etapaCampanha, wilddraw);
  };
  const jogar = () => jogarModo(cfg.modo);

  const iniciarSerieFormula = () => {
    if (sala?.jogo !== "micro" || sala.estado !== "conectado" || humanos === 0) return;
    provaFormulaIniciada.current = 0;
    setPodio(null);
    const serie = { ordem: sortearSerieFormula(Object.keys(PISTAS_MICRO) as PistaMicro[]), dificuldade: dificuldadeFormula };
    const elenco = vagas.map(v => v.bot ? { ...v, bot: serie.dificuldade } : v);
    if (elenco.length === 1) elenco.push({ nome: nomeBotNordTool(elenco,sementeBotPartida), bot: serie.dificuldade, avatar: avatarDaVaga(1, null) });
    setSerieFormula(serie);
    setCopa(novaCopa(3, elenco.map(v => v.nome)));
    comecar(1, serie, elenco);
  };

  const salaPronta = sala?.jogo === pedidoOnline?.jogo && sala?.estado === "conectado" && sala.aceita;

  // Consome a intenção uma vez na nova rota. Se o usuário voltou/cancelou, não reabre a sala.
  useEffect(()=>{
    const escolha=destaquePendente.current;
    if(!escolha)return;
    if(escolha.dono!==dono||performance.now()>escolha.prazo){destaquePendente.current=null;return;}
    if(localizacao.key===escolha.origem)return;
    destaquePendente.current=null;
    if(menuId!==escolha.jogo)return;
    setEuJogo(true);setOndeJogar("celulares");setErroSala(null);
    setPedidoOnline({jogo:escolha.jogo,tipo:"normal",destaque:true});
    if(sala?.jogo!==escolha.jogo||sala.estado!=="conectado")void abrirSala(escolha.jogo);
  });

  // Liga a partida ao clique original depois que o backend confirma a vaga de anfitrião.
  // Este efeito lê a configuração e o elenco do render mais recente, sem guardar callbacks antigos.
  useEffect(() => {
    if (!pedidoOnline) return;
    if (menuId !== pedidoOnline.jogo) {
      setEntradaWilddrawAtiva(null);
      setPedidoOnline(null);
      fecharSala();
      return;
    }
    if (bloqueioRetomadaSala.current!==null&&bloqueioRetomadaSala.current===sala?.codigo)return;
    if (!salaPronta || !humanos || erroSala || !apresentacaoPronta || (pedidoOnline.jogo === "limiar" && !MotorWilddraw)) return;
    setPedidoOnline(null);
    if (pedidoOnline.tipo === "rapido") iniciarSerieFormula();
    else if (pedidoOnline.tipo === "campanha") jogarModo("campanha", pedidoOnline.fase ?? 0);
    else if (pedidoOnline.jogo === "limiar") jogarModo(pedidoOnline.wilddraw?.modo ?? "expedicao", 0, pedidoOnline.wilddraw);
    else if(pedidoOnline.destaque&&jogoAtual==="bombas"&&cfg.modo==="campanha")jogarModo(configPadrao(jogoAtual).modo);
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
    setEntradaWilddrawAtiva(null);
    if (!pedidoOnline) return;
    setPedidoOnline(null);
    setErroSala(null);
    fecharSala();
  };

  const sair = () => {
    redefinirElenco(null);
    setEntradaWilddrawAtiva(null);
    setAberturaCopa(null);
    setVinhetaCopa(null);
    setSerieFormula(null);
    setCopaMista(null);
    setAberto(null);
    if (partida?.jogo === "limiar" && !modoTela) navegar("/gestao/games?aba=biblioteca&jogo=limiar", { replace: true });
    else navegar(abaUrl("biblioteca"), { replace: true });
    setPartida(null);
    setCopa(null);
    clienteSala.current?.enviar({ t: "fase", emPartida: false });
    paraTodos({ k: "fase", fase: "lobby" });
  };

  // Fim de uma partida: guarda na conta (recorde, conquistas) e, na Copa, soma a colocação na tabela.
  const aoTerminar = useCallback((r: ResultadoBombas & { pontos?: number[] }) => {
    if (!partida || r.retomadaDeSlot || partida.localOfflineWilddraw) return;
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
      if (v.controle === undefined || v.reserva || !pertence(partida.jogo,v)) return;
      const res = resultadoDe(i);
      paraVaga(v.controle, { k: "fim", jogo: partida.jogo, modo: partida.modo, ...res, jogadores: participantes, bots: nrBots, dificuldade: nrBots ? partida.dificuldade : null, duracao });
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
  }, [partida, copa, pertence]);

  const encerrarCopa = (final: Copa) => {
    redefinirElenco(null);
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
    const candidatos: VagaBombas[] = (partida.modo === "campanha" ? sala?.jogadores ?? [] : []).filter(j => vagaRedeValida(j.vaga) && j.conectado && identidadesRede.current.get(j.vaga)===j.idUsuario).map(j => ({ nome: nomeExibicaoJogo(j.nome), bot: null, avatar: lerAvatar(j.avatar, j.idUsuario), controle: j.vaga, idRemoto:j.idUsuario }));
    const temLocal = partida.vagas.some(v => !v.reserva && v.controle === undefined && v.gamepad === undefined);
    const livresPads = pads.filter(p=>!p.ocupado&&!p.pendente&&!p.aguardandoRetorno&&!partida.vagas.some(v=>v.gamepadToken?v.gamepadToken===p.token:v.gamepad===p.indice));
    (partida.modo === "campanha" ? livresPads.slice(temLocal&&!pads.some(p=>p.automatico)?1:0) : []).forEach(p => candidatos.push({ nome: `Controle ${p.indice + 1}`, bot: null, avatar: avatarDaVaga(p.indice, null), gamepad: p.indice, gamepadToken:p.token }));
    let mudou = false;
    candidatos.forEach(v => {
      if (partida.vagas.some(o => v.controle !== undefined ? o.controle === v.controle : (v.gamepadToken?o.gamepadToken===v.gamepadToken:o.gamepad===v.gamepad))) return;
      const indice = partida.vagas.findIndex(o => o.reserva && (o.controle ?? 100) >= 100 && o.gamepad === undefined);
      if (indice >= 0) { if (v.gamepad !== undefined) delete partida.vagas[indice].controle; Object.assign(partida.vagas[indice], v, { reserva: true }); if(vagaRedeValida(v.controle)&&v.idRemoto!==undefined){remotas.soltar(v.controle);elencoRedeAtivo.current?.set(v.controle,v.idRemoto);vagasAvisadas.current.delete(v.controle);} mudou = true; }
    });
    partida.vagas.forEach((v, i) => {
      if (v.controle === undefined || v.controle >= 100 || !pertence(partida.jogo,v)) return;
      enviarParaIdentidade({ t: "para", vaga: v.controle, d: { k: "lugar", indice: i, cor: CORES_JOGADORES[i], jogo: "bombas", modo: partida.modo } });
      transmissor.current?.partida(v.controle, { jogo: "bombas", modo: partida.modo, cenario: partida.cenario, vagas: partida.vagas.map(o => ({ nome: o.nome, bot: o.bot, avatar: o.avatar })), eu: i, vitoriasParaVencer: partida.vitorias, numero: partida.numero, soControle: modoTela });
      enviarParaIdentidade({ t: "para", vaga: v.controle, d: { k: "fase", fase: faseRedeRef.current } });
    });
    if (mudou) setPartida(p => p ? { ...p } : p);
  }, [partida, sala?.jogadores, pads, modoTela, pertence, remotas]);

  // Retomada dos demais jogos nativos: apenas a mesma conta já admitida, sem reiniciar host.
  useEffect(()=>{
    if(!partida||partida.jogo==="bombas"||!permiteEntradaDireta(partida.jogo)||sala?.estado!=="conectado")return;
    const elenco=partida.vagas.map(v=>({nome:v.nome,bot:v.bot,avatar:v.avatar}));
    partida.vagas.forEach((v,i)=>{
      if(!vagaRedeValida(v.controle)||v.idRemoto===undefined||!pertence(partida.jogo,v)||vagasAvisadas.current.get(v.controle)===v.idRemoto)return;
      enviarParaIdentidade({t:"para",vaga:v.controle,d:{k:"lugar",indice:i,cor:CORES_JOGADORES[i],jogo:partida.jogo,modo:partida.modo}});
      transmissor.current?.partida(v.controle,{jogo:partida.jogo,modo:partida.modo,cenario:partida.cenario,vagas:elenco,eu:i,vitoriasParaVencer:partida.vitorias,numero:partida.numero,soControle:modoTela&&partida.jogo!=="arkanoid"});
      enviarParaIdentidade({t:"para",vaga:v.controle,d:{k:"fase",fase:faseRedeRef.current}});
      vagasAvisadas.current.set(v.controle,v.idRemoto);
    });
  },[partida,sala?.estado,sala?.jogadores,modoTela,pertence]);

  // Depois da reconexão, reenvia somente vagas já admitidas, sem mudar o motor.
  // Uma conta nova nunca recebe a vaga antiga: o servidor a reserva até o lobby.
  useEffect(()=>{
    if(partida?.jogo!=="limiar"||sala?.estado!=="conectado")return;
    const elenco=partida.vagas.map(v=>({nome:v.nome,bot:v.bot,avatar:v.avatar}));
    partida.vagas.forEach((v,i)=>{
      if(v.controle===undefined||!sala.jogadores.some(j=>j.vaga===v.controle&&j.conectado))return;
      enviarParaIdentidade({t:"para",vaga:v.controle,d:{k:"lugar",indice:i,cor:CORES_JOGADORES[i],jogo:"limiar",modo:partida.modo}});
      transmissor.current?.partida(v.controle,{jogo:"limiar",modo:partida.modo,cenario:partida.cenario,vagas:elenco,eu:i,vitoriasParaVencer:partida.vitorias,numero:partida.numero,soControle:modoTela});
      enviarParaIdentidade({t:"para",vaga:v.controle,d:{k:"fase",fase:faseWilddrawRef.current}});
    });
  },[partida,sala?.estado,sala?.jogadores,modoTela]);

  // O diálogo permanece o mesmo até o canvas real da partida estar pronto.
  useEffect(() => {
    if (entradaWilddrawAtiva===null || partida?.jogo!=="limiar") return;
    let frame=0;
    const checar=()=>{
      const canvas=document.querySelector<HTMLCanvasElement>(".wilddraw-moldura canvas[data-visual]");
      if(canvas?.isConnected && canvas.width>0 && canvas.height>0){
        setEntradaWilddrawAtiva(null);
      }else frame=requestAnimationFrame(checar);
    };
    frame=requestAnimationFrame(checar);
    return ()=>cancelAnimationFrame(frame);
  },[entradaWilddrawAtiva,partida?.jogo]);
  const iniciarWilddrawNesteAparelho=async(solicitacao:PedidoWilddraw)=>{
    if(!permitePartidaLocalOfflineWilddraw(solicitacao)||iniciandoEvento.current||menuId!=="limiar")return;
    iniciandoEvento.current=true;som.destravar();
    const origem=contextoOfflineWilddraw.current;
    setEstadoEvento({carregando:true,mensagem:"Preparando a partida neste aparelho…"});
    try{
      const modulo=await carregarWilddraw();
      if(contextoOfflineWilddraw.current.dono!==origem.dono||contextoOfflineWilddraw.current.menuId!==origem.menuId)return;
      const elenco:VagaBombas[]=[{nome:nomeExibicaoJogo(usuario?.nome,"Você"),bot:null,avatar:avatarEntradaWilddraw}];
      padsSelecionados.slice(0,7).forEach(p=>elenco.push({nome:"Controle "+(p.indice+1),bot:null,avatar:avatarDaVaga(elenco.length,null),gamepad:p.indice,gamepadToken:p.token}));
      const totalBots=Math.min(cfg.bots,8-elenco.length);for(let n=0;n<totalBots;n++)elenco.push({nome:nomeBotNordTool(elenco,sementeBotPartida),bot:cfg.dificuldade,avatar:avatarDaVaga(elenco.length,null)});
      fecharSala();setPedidoOnline(null);setErroSala(null);setCopa(null);setCopaMista(null);setSerieFormula(null);
      setMotorWilddraw(()=>modulo.default);setModoTela(false);setEuJogo(true);setOndeJogar("tela");
      setVoltaEventos(solicitacao.modo!=="expedicao");setEntradaWilddrawAtiva(performance.now());
      comecar(1,null,elenco,solicitacao.modo,0,solicitacao,true);setEstadoEvento({});
    }catch{
      if(contextoOfflineWilddraw.current.dono===origem.dono&&contextoOfflineWilddraw.current.menuId===origem.menuId)setEstadoEvento({mensagem:"Não foi possível abrir a arena offline. Prepare o jogo uma vez com conexão."});
    }finally{iniciandoEvento.current=false;}
  };
  const entradaWilddraw=entradaWilddrawAtiva===null?null:<EntradaWilddraw key={entradaWilddrawAtiva}
    avatar={avatarEntradaWilddraw} idUsuario={usuario?.id}
    aguardandoRede={!!pedidoOnline&&apresentacaoPronta&&!salaPronta}
    preparandoArena={!!partida||apresentacaoPronta&&!MotorWilddraw}
    erro={pedidoOnline?erroSala:null}
    jogarNesteAparelho={erroSala&&permitePartidaLocalOfflineWilddraw(pedidoOnline?.wilddraw)?()=>void iniciarWilddrawNesteAparelho(pedidoOnline!.wilddraw!):undefined}
    cancelar={()=>{if(partida?.jogo==="limiar"){fecharSala();sair();}else cancelarOnline();}}
    tentarNovamente={()=>{
      if(!pedidoOnline)return;
      const ate=performance.now()+DURACAO_ENTRADA_WILDDRAW;
      setErroSala(null);setEntradaWilddrawAtiva(ate);setPedidoOnline({...pedidoOnline,apresentacaoAte:ate});
      if(sala?.estado!=="conectado")void abrirSala("limiar");
    }}/>;

  if (aberturaCopa) {
    const { opcoes, repetir } = aberturaCopa;
    const adicionais = indicesPadsJogando.slice(0, 7);
    const bots = Math.max(adicionais.length === 0 ? 1 : 0, Math.min(7 - adicionais.length, opcoes.bots));
    const total = repetir ? vagasDaCopa.current.length : 1 + adicionais.length + bots;
    const elegiveis = JOGOS_COPA.filter(j => opcoes.jogos.includes(j.id) && total >= j.minJogadores && total <= j.maxJogadores);
    const elenco: VagaBombas[] = repetir ? vagasDaCopa.current : [
      { nome: nomeExibicaoJogo(usuario?.nome,"Você"), bot: null, avatar: avatarDaVaga(0, meuAvatar) },
      ...padsSelecionados.slice(0,7).map((p,n)=>({nome:"Controle "+(p.indice+1),bot:null,avatar:avatarDaVaga(n+1,null),gamepad:p.indice,gamepadToken:p.token})),
    ];
    if (!repetir) for (let i=0;i<bots;i++) elenco.push({nome:nomeBotNordTool(elenco,sementeBotPartida),bot:opcoes.dificuldade,avatar:avatarDaVaga(elenco.length,null)});
    const vagasAbertura: VagaAbertura[] = elenco.map((v, i) => ({ nome: v.nome, tipo: v.bot ? "bot" : i === 0 ? "voce" : "pad" }));
    const sortear = () => {
      const ordem = sortearCopa(elegiveis.map(j => j.id), opcoes.rodadas);
      if (ordem.length) sorteioCopa.current = { opcoes: { ...opcoes, bots }, elenco: [...elenco] };
      return ordem;
    };
    return <AberturaCopa jogos={elegiveis} rodadas={opcoes.rodadas} vagas={vagasAbertura} pads={pads} padsJogando={adicionais} tokensJogando={padsJogando}
      alternarPad={alternarPadCopa} pularLobby={repetir}
      sortear={sortear}
      onComecar={comecarCopaMista} onCancelar={() => { sorteioCopa.current = null; setAberturaCopa(null); }} />;
  }
  if (vinhetaCopa) {
    return <VinhetaCopa key={vinhetaCopa.numero} numero={vinhetaCopa.numero} rodadas={copa?.rodadas ?? vinhetaCopa.numero} id={vinhetaCopa.jogo}
      nome={JOGOS_COPA.find(j => j.id === vinhetaCopa.jogo)?.nome ?? vinhetaCopa.jogo} onFim={() => { setPartida({ ...vinhetaCopa, inicio: Date.now() }); setVinhetaCopa(null); }} />;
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
    const novosJogadores = !!sala && vagas.some(v => v.controle !== undefined &&
      !partida.vagas.some(atual => atual.controle === v.controle));
    const proximaPistaFormula = serieFormula?.ordem[partida.numero];
    const proximoId = copaMista?.ordem[partida.numero];
    const proximoNome = proximoId ? JOGOS_COPA.find(j => j.id === proximoId)?.nome : undefined;
    // O que todo jogo recebe: fim, celulares, Copa e o aviso de recorde/conquistas.
    const comuns = {
      vitoriasParaVencer: partida.vitorias,
      telaLimpa: true,
      placarSobreposto: !["bombas", "cartas", "domino", "micro", "run"].includes(partida.jogo),
      umaRodada: !!copaMista || !!serieFormula,
      onSair: sair,
      onCoopLocal: !sala && !copaMista && !partida.localOfflineWilddraw ? () => entrarModoTela(partida.jogo) : undefined,
      onFim: aoTerminar,
      remotas: sala ? remotas : undefined,
      botTemporario:(i:number)=>{const v=partida.vagas[i];return partida.jogo==="bombas"&&vagaRedeValida(v?.controle)&&v.idRemoto!==undefined&&!pertence(partida.jogo,v);},
      latencias,
      slotsMotivo: (["cartas","naval","truco"].includes(partida.jogo)&&partida.vagas.some(v=>v.controle!==undefined&&v.controle>=0&&v.controle<8))?"Uma partida privada online não gera slot local, mesmo após a saída dos convidados.":copa || serieFormula ? "Os slots salvam uma partida avulsa, não a sequência da Copa." : undefined,
      slotsBloqueados: sala ? sala.estado !== "conectado" || sala.jogadores.some(j=>j.vaga>0&&j.conectado) : undefined,
      onFase: (f: FaseBombas) => { if(partida.jogo==="limiar")faseWilddrawRef.current=f;else faseRedeRef.current=f;paraTodos({ k: "fase", fase: f }); },
      onQuadros: sala ? (q: { n: number; eventos: unknown[]; meta: MetaEspelho; quadro: (i: number) => unknown }) => {
        partida.vagas.forEach((v, i) => { if (v.controle !== undefined&&pertence(partida.jogo,v)) transmissor.current?.quadro(v.controle, { n: q.n, s: q.quadro(i), ev: q.eventos, m: q.meta }); });
        // Não distribui nenhuma mão, frota ou checkpoint privado. Espectador não tem canal de entrada.
        if(permiteEspelhoEspectador(partida.jogo)&&jogoRedeAtivo.current===partida.jogo){
          const destinos=espectadoresAtuais.current;
          const chave=(v:DestinoEspectador)=>`${partida.inicio}:${partida.numero}:${partida.jogo}:${v.vaga}:${v.ordem}:${v.conexao}`;
          const ativos=new Set(destinos.map(chave));
          for(const k of espelhosPublicos.current)if(!ativos.has(k))espelhosPublicos.current.delete(k);
          const publico=destinos.length&&(q.n%6===0||q.meta.fase!=="jogando")?q.quadro(-1):undefined;
          for(const v of destinos){
            const k=chave(v);
            if(!espelhosPublicos.current.has(k)){
              transmissor.current?.partida(v.vaga,{jogo:partida.jogo,modo:partida.modo,cenario:partida.cenario,vagas:partida.vagas.map(o=>({nome:o.nome,bot:o.bot,avatar:o.avatar})),eu:-1,vitoriasParaVencer:partida.vitorias,numero:partida.numero,soControle:false});
              espelhosPublicos.current.add(k);
            }
            if(publico!==undefined)transmissor.current?.quadro(v.vaga,{n:q.n,s:publico,ev:q.eventos,m:q.meta},6);
          }
        }
      } : undefined,
      onPrivado: (i: number, d: MaoPrivada) => { const v = partida.vagas[i]; if (v?.controle !== undefined&&pertence(partida.jogo,v)) paraVaga(v.controle, { k: "mao", ...d }); },
      onMorte: (i: number) => { const v = partida.vagas[i]; if (v?.controle !== undefined&&pertence(partida.jogo,v)) paraVaga(v.controle, { k: "vibrar", ms: 300, texto: "Você caiu!" }); },
      subtitulo: serieFormula ? `Modo rápido · circuito ${partida.numero}/3` : copa ? `Copa · partida ${Math.min(copa.rodadas, partida.numero)} de ${copa.rodadas}` : undefined,
      avisoFim: <><AvisoRegistro registro={registro} />{proximaPistaFormula && copa?.partidas.length === partida.numero && <ProximoGrandePremio key={partida.numero} nome={PISTAS_MICRO[proximaPistaFormula].nome} avancar={() => comecar(partida.numero + 1)} />}{copa && copa.partidas.length > 0 && <TabelaCopa copa={copa} />}{copaMista?.opcoes.automatico && proximoNome && copa?.partidas.length === partida.numero && <ProximaCopa key={partida.numero} nome={proximoNome} avancar={() => comecar(partida.numero + 1)} />}</>,
      acaoFim: copa ? (copaAcabou
        ? { rotulo: "Ver o pódio", aoClicar: () => encerrarCopa(copa) }
        : serieFormula ? { rotulo: "Largar agora", aoClicar: () => comecar(partida.numero + 1) } : { rotulo: `Próxima partida (${copa.partidas.length + 1}/${copa.rodadas})`, aoClicar: () => comecar(partida.numero + 1) })
        : novosJogadores ? { rotulo: "Começar com quem entrou", aoClicar: () => partida.jogo==="limiar"
          ?comecar(partida.numero+1,null,undefined,partida.modo,0,{modo:partida.modo as ModoLimiar,bioma:partida.modo==="expedicao"?campanha.bioma:undefined,capitulo:partida.capituloReplayWilddraw&&partida.capituloWilddraw&&partida.sementeWilddraw!==undefined?{raiz:partida.sementeWilddraw,capitulo:partida.capituloWilddraw,bioma:partida.cenario as BiomaLimiar,qualidadeCampoV2:partida.qualidadeCampoV2}:undefined,capituloReplay:partida.capituloReplayWilddraw,evento:partida.eventoWilddraw,reliquia:partida.reliquiaWilddraw})
          :comecar(partida.numero+1) } : undefined,
    };
    return (<>{entradaWilddraw}
      {partida.jogo === "hexagonos" ? (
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
        <Suspense fallback={entradaWilddrawAtiva===null?<CarregamentoWilddraw tipo="fase" texto="Preparando a arena…"/>:null}>
          <ArenaWilddraw preferenciaBiotipo={ajustesBiotipoWilddraw} idUsuarioSaldo={usuario?.id}
            checkpointSalaWilddraw={partida.checkpointSalaWilddraw}
            onFalhaCheckpointSalaWilddraw={()=>{setPartida(null);setPedidoOnline(null);setErroSala("Checkpoint incompatível. A sala foi preservada.");}}
            onCheckpointSalaWilddraw={sala?.estado==="conectado"&&!idReplay&&!partida.localOfflineWilddraw&&!partida.capituloReplayWilddraw&&!partida.eventoWilddraw?.edicao&&usuario?.id?estado=>{
              const cliente=clienteSala.current;
              if(!cliente||enviandoCheckpointRef.current||!cliente.ingresso.anfitriao)return;
              const pacote=pacoteCheckpointSalaWilddraw(sala.codigo,usuario.id,modoTela,partida,sala.jogadores,estado);
              if(!pacote)return;enviandoCheckpointRef.current=true;
              void mensagensCheckpointSalaWilddraw(pacote).then(msgs=>{
                if(clienteSala.current===cliente&&partidaCheckpointRef.current?.jogo==="limiar"&&partidaCheckpointRef.current.inicio===partida.inicio&&partidaCheckpointRef.current.numero===partida.numero)cliente.enviarCheckpointWilddraw(msgs);
              }).catch(()=>undefined).finally(()=>{enviandoCheckpointRef.current=false;});
            }:undefined}
            vagasPendentesWilddraw={sala?.estado==="conectado"&&!idReplay&&!partida.capituloReplayWilddraw&&!partida.eventoWilddraw?.treinoEvento?()=>vagas.filter(v=>v.controle!==undefined&&!partida.vagas.some(atual=>atual.controle===v.controle)):undefined}
            aoAdmitirWilddraw={i=>{
              const entrada=partida.vagas[i];if(entrada?.controle===undefined)return;
              remotas.soltar(entrada.controle); // não reaproveitar comandos enviados enquanto aguardava
              paraVaga(entrada.controle,{k:"lugar",indice:i,cor:CORES_JOGADORES[i],jogo:"limiar",modo:partida.modo});
              const elenco=partida.vagas.map(v=>({nome:v.nome,bot:v.bot,avatar:v.avatar}));
              partida.vagas.forEach((v,k)=>{if(v.controle!==undefined)transmissor.current?.partida(v.controle,{jogo:"limiar",modo:partida.modo,cenario:partida.cenario,vagas:elenco,eu:k,vitoriasParaVencer:partida.vitorias,numero:partida.numero,soControle:modoTela});});
              paraVaga(entrada.controle,{k:"fase",fase:"jogando"});
              setPartida(p=>p===partida?{...p}:p);
            }}
            key={idReplay??partida.numero} sementeInicial={partida.sementeWilddraw} capituloInicial={partida.capituloWilddraw} qualidadeCampoV2={partida.qualidadeCampoV2} capituloReplay={partida.capituloReplayWilddraw} evento={partida.eventoWilddraw} reliquia={partida.reliquiaWilddraw} aoLiberarCapitulo={aoLiberarCapitulo} vagas={partida.vagas} modo={partida.modo as ModoLimiar} bioma={partida.cenario as BiomaLimiar} {...comuns}
            {...(idReplay?{enviarReplay,onFim:undefined,onCoopLocal:undefined,slotsMotivo:"Eventos com ranking não permitem carregar ou salvar a partida.",acaoFim:{rotulo:"Voltar aos eventos",aoClicar:sair},
              avisoFim:<div className="mt-3 text-sm" role="status">{estadoEvento.mensagem}{estadoEvento.repetir&&<button type="button" className="ml-2 underline" onClick={estadoEvento.repetir}>Tentar salvar novamente</button>}</div>}:undefined)}
            {...(partida.eventoWilddraw?.treinoEvento?{onFim:undefined,onCoopLocal:undefined,slotsMotivo:"Treino local não salva slots nem registra ranking.",acaoFim:{rotulo:"Voltar aos eventos",aoClicar:sair}}:undefined)} />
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
            {sala && <SalaPainel nomeJogo={nomeAtualDoJogo(sala.jogo)??sala.jogo} codigo={sala.codigo} estado={sala.estado} aceita={sala.aceita} jogadores={sala.jogadores} latencias={latencias} euJogo={euJogo} onEuJogo={setEuJogo} onFechar={() => { fecharSala(); setOndeJogar("tela"); }} />}
            {erroSala && <p role="alert" className="text-amber-200">{erroSala}</p>}
            {pads.map(p => <button key={p.token} onClick={() => setPadsJogando(a=>a.includes(p.token)?a.filter(t=>t!==p.token):a.filter(t=>pads.some(o=>o.token===t)).length<8?[...a,p.token]:a)} className="mr-2 rounded-xl bg-white/10 p-3">Controle {p.indice + 1}: {padsJogando.includes(p.token) ? "jogando" : "entrar"}</button>)}
          </>}
          onModo={m => {
            if (m === "campanha") setCopa(null);
            let lista = vagas;
            if (m === "campanha") {
              const humanos = lista.filter(v => !v.bot && !v.reserva);
              lista = Array.from({ length: 8 }, (_, i) => humanos[i] ?? { nome: "Aperte Start", bot: null, avatar: avatarDaVaga(i, null), reserva: true, controle: 100 + i });
            } else { vagasDaArenaBombas.current = [...lista]; if (partida.numero === 1) setCopa(cfg.formato === "unica" ? null : novaCopa(cfg.formato, lista.map(v => v.nome))); }
            redefinirElenco(permiteEntradaDireta(partida.jogo)?lista:null);
            setPartida(p => p ? { ...p, modo: m, cenario: cfg.cenario, vagas: lista, vitorias: m === "campanha" ? 1 : cfg.vitorias } : p);
          }} /></Suspense>
      )}
    </>);
  }

  const configuracoesGames = painelControles && <PainelControles onFechar={() => setPainelControles(false)} acoesGerais={<>
    <section aria-label="Ações do Nord Games" className="flex flex-wrap gap-2">
      {!modoTela && <button type="button" data-tutorial="games-modo-tela" onClick={() => { setPainelControles(false); entrarModoTela(); }}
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
    </section>
  </>} />;

  if (menuDoJogo) {
    const salaDoJogo = sala?.jogo === menuDoJogo.id ? sala : null;
    const pedido = pedidoOnline?.jogo === menuDoJogo.id ? pedidoOnline : null;
    const conectando = !!pedido && !erroSala;
    const abrirOnline = (tipo: PedidoOnline["tipo"] = "normal", fase?: number, wilddraw?: PedidoWilddraw, destaque=false) => {
      if (conectando) return;
      som.destravar();
      setEuJogo(true);
      setOndeJogar("celulares");
      setErroSala(null);
      const apresentacaoAte = menuDoJogo.id === "limiar" ? performance.now() + DURACAO_ENTRADA_WILDDRAW : undefined;
      // O efeito de preparação acompanha o pedido e não libera a partida antes do módulo.
      if(apresentacaoAte!==undefined)setEntradaWilddrawAtiva(apresentacaoAte);
      setPedidoOnline({ jogo: menuDoJogo.id, tipo, fase, apresentacaoAte, wilddraw, destaque });
      if (salaDoJogo?.estado !== "conectado") void abrirSala(menuDoJogo.id);
    };
    const estadoOnline = pedido && <div className="flex flex-wrap justify-between gap-2 rounded-lg border border-white/20 bg-slate-950/90 px-3 py-2 text-sm text-white">
      {erroSala ? <p role="alert" className="text-amber-200">{erroSala}</p> : <p role="status">Conectando à partida…</p>}
      <div className="flex gap-3">
        {erroSala && <button type="button" onClick={() => abrirOnline(pedido.tipo,pedido.fase,pedido.wilddraw,pedido.destaque)} className="min-h-11 font-bold underline">Tentar novamente</button>}
        <button type="button" onClick={cancelarOnline} className="min-h-11 font-bold underline">Cancelar</button>
      </div>
    </div>;
    if (menuDoJogo.id === "limiar") {
      const vagasPreparadas = 1 + vagas.filter(v => v.bot || v.gamepad !== undefined).length;
      const voltarAoCatálogo = () => { cancelarOnline(); setVoltaEventos(false);setEstadoEvento({});navegar(abaUrl("biblioteca"), { replace: true }); };
      const jogarWilddraw = async (solicitacao:PedidoWilddraw) => {
        const evento=solicitacao.evento,edicao=evento?.edicao;
        if(solicitacao.treinoEvento||evento?.treinoEvento){
          if(iniciandoEvento.current||conectando)return;
          if(!usuario?.id){setEstadoEvento({mensagem:"Entre na sua conta para receber fichas de participação local."});return;}
          const treino=edicao?gerarPedidoTreinoEventoWilddraw(edicao,new Date()):undefined;
          if(!treino?.evento||!treino.bioma||!treino.evento.treinoEvento){setEstadoEvento({mensagem:"Esta edição não está disponível para treino."});return;}
          iniciandoEvento.current=true;som.destravar();
          setEstadoEvento({carregando:true,mensagem:"Preparando treino local."});
          try{
            const modulo=await carregarWilddraw();setMotorWilddraw(()=>modulo.default);
            fecharSala();setPedidoOnline(null);setErroSala(null);setCopa(null);setCopaMista(null);setSerieFormula(null);
            setModoTela(false);setOndeJogar("tela");setVoltaEventos(true);setEstadoEvento({});
            setPartida({jogo:"limiar",vagas:[{nome:usuario.nome??"Arqueiro",bot:null,avatar:avatarEntradaWilddraw}],modo:treino.modo,
              cenario:treino.bioma,vitorias:1,dificuldade:cfg.dificuldade,inicio:Date.now(),numero:1,
              sementeWilddraw:treino.evento.semente,eventoWilddraw:treino.evento});
          }catch{setEstadoEvento({mensagem:"Não foi possível preparar o treino local."});}
          finally{iniciandoEvento.current=false;}
          return;
        }
        if(!edicao||!evento){setEstadoEvento({});if(!navigator.onLine&&permitePartidaLocalOfflineWilddraw(solicitacao)){await iniciarWilddrawNesteAparelho(solicitacao);return;}abrirOnline("normal",undefined,solicitacao);return;}
        if(iniciandoEvento.current||conectando)return;
        if(!navigator.onLine){setEstadoEvento({mensagem:"O ranking oficial exige conexão. Escolha o treino local ou outro modo."});return;}
        if(!usuario?.id){setEstadoEvento({mensagem:"Entre na sua conta para disputar o ranking."});return;}
        iniciandoEvento.current=true;
        som.destravar();
        setEstadoEvento({carregando:true,mensagem:"Reservando sua tentativa de hoje…"});
        try{
          const modulo = await carregarWilddraw(); setMotorWilddraw(() => modulo.default);
          const t=await wilddrawEventosService.iniciar(edicao);
          fecharSala();setPedidoOnline(null);setErroSala(null);setCopa(null);setCopaMista(null);setSerieFormula(null);
          setVoltaEventos(true);setEstadoEvento({});
          setPartida({jogo:"limiar",vagas:[{nome:usuario.nome??"Arqueiro",bot:null,avatar:avatarEntradaWilddraw}],modo:t.modo,
            cenario:t.bioma,vitorias:1,dificuldade:cfg.dificuldade,inicio:Date.now(),numero:1,
            sementeWilddraw:t.semente,eventoWilddraw:{...evento,semente:t.semente,limite:t.limite},tentativaWilddraw:t.idTentativa});
        }catch(e){
          setEstadoEvento({mensagem:e instanceof ApiError&&e.cdErro==="WILDDRAW_TENTATIVA_DIARIA"?"Você já usou sua tentativa de hoje.":e instanceof ApiError&&e.cdErro==="WILDDRAW_EVENTO_INDISPONIVEL"?"Esta edição não está disponível.":"Não foi possível iniciar o evento agora."});
        }finally{iniciandoEvento.current=false;}
      };
      return <>{entradaWilddraw}
        <Suspense fallback={<CarregamentoWilddraw tipo="abertura" voltar={voltarAoCatálogo}/>}>
          <HubArqueiros
            preferenciaBiotipo={ajustesBiotipoWilddraw} idUsuario={usuario?.id} nomeJogador={usuario?.nome} avatarJogador={avatarEntradaWilddraw} campanha={campanha} capitulos={historicoCampanha} conectando={conectando||!!estadoEvento.carregando} podePareo={vagasPreparadas>1}
            voltar={voltarAoCatálogo} jogar={p => void jogarWilddraw(p)} abrirEventos={voltaEventos} avisoEvento={estadoEvento.mensagem}
            aoRestaurarMetadados={()=>{const salvo=lerCampanhaWilddraw(armazenamentoJogos(),dono);if(salvo)setProgressoWilddraw({dono,valor:salvo});setPreferenciaBiotipoWilddraw({idUsuario:usuario?.id,valor:lerBiotipoWilddraw(usuario?.id),persistido:true});}}
            entrada={pedido ? {
              chave: pedido.apresentacaoAte ?? 0, avatar: avatarEntradaWilddraw, idUsuario: usuario?.id,
              aguardandoRede: apresentacaoPronta && !salaPronta, preparandoArena: apresentacaoPronta && !MotorWilddraw, erro: erroSala, cancelar: cancelarOnline,
              tentarNovamente: () => abrirOnline(pedido.tipo, pedido.fase, pedido.wilddraw), jogarNesteAparelho: erroSala&&permitePartidaLocalOfflineWilddraw(pedido.wilddraw)?()=>void iniciarWilddrawNesteAparelho(pedido.wilddraw!):undefined,
            } : undefined}
            bots={cfg.bots} maxBots={Math.max(0,8-Math.max(1,humanos))} mudarBots={bots=>setCfg({...cfg,bots})} />
        </Suspense>{estadoEvento.carregando&&iniciandoEvento.current&&<CarregamentoWilddraw tipo="fase" texto={estadoEvento.mensagem??"Preparando a arena."}/>}</>;
    }
    let faseSalvaBombas = 0;
    if (menuDoJogo.id === "bombas") {
      try { faseSalvaBombas = Math.min(8, Math.max(0, Number.parseInt(localStorage.getItem("nord-bombas-checkpoint-v1") ?? "", 10) || 0)); } catch { /* sem armazenamento */ }
    }
    return <><div className="fixed right-3 top-3 z-[90] flex items-center gap-2">{!pedido&&!painelControles&&<TutorialCurtoAcesso key={dono+":"+menuDoJogo.id} jogo={menuDoJogo.id} conta={dono}/>}<BotaoConfigGames onClick={() => setPainelControles(true)} /></div><MenuArcade key={menuDoJogo.id} jogoId={menuDoJogo.id} nome={menuDoJogo.nome} tema={menuDoJogo.id === "micro" ? "formula" : menuDoJogo.id === "cartas" ? "uno" : menuDoJogo.id === "bombas" ? "bombas" : menuDoJogo.id === "run" ? "aviacao" : undefined} arte={<CapaJogo jogo={menuDoJogo} />}
      voltar={() => { cancelarOnline(); navegar(abaUrl("biblioteca"), { replace: true }); }} abrirOnline={() => abrirOnline("normal",undefined,undefined,pedido?.destaque)} cancelarOnline={cancelarOnline}
      fundoJogo={menuDoJogo.id === "bombas" ? <Suspense fallback={<p className="p-4 text-sm text-slate-300" role="status">Carregando arena...</p>}><ArenaBombasAoVivo bioma={cfg.cenario === "gelo" || cfg.cenario === "vulcao" ? cfg.cenario : "fabrica"} /></Suspense> : menuDoJogo.id === "micro" ? <Suspense fallback={<div className="h-full w-full bg-slate-900" />}><MicroAbertura3d pista={cfg.cenario as PistaMicro} /></Suspense> : menuDoJogo.id === "cartas" ? <Suspense fallback={null}><AberturaUno mesa={cfg.cenario as MesaCartas} /></Suspense> : undefined}
      opcoes={<ConfigPartida jogo={menuDoJogo.id} cfg={cfg} mudar={setCfg} humanos={humanos} />}
      salas={<SalasNativas catalogo={JOGOS_DA_VITRINE} jogo={menuDoJogo.id} mostrarVazio />}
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
    return <><ModoTela jogo={jogoAtual} onJogo={setJogoAtual} sala={sala} erro={erroSala} vagas={vagas} cfg={cfg} mudarCfg={setCfg} euJogo={euJogo} onEuJogo={setEuJogo} onComecar={jogar} onSair={sairModoTela} onControles={() => setPainelControles(true)} onTentarNovamente={() => void abrirSala()} />{configuracoesGames}</>;
  }

  const campoFiltro = "min-h-10 w-full rounded-lg border border-white/15 bg-slate-900 px-2.5 text-sm text-white focus-visible:outline-cyan-300";
  const classeFiltro = (ativo: boolean) => `inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold focus-visible:outline-cyan-300 ${ativo ? "bg-cyan-300 text-slate-950" : "bg-white/5 text-white/80 ring-1 ring-white/10 hover:bg-white/10"}`;

  return (
    <div className="ng-central-fixa relative isolate text-white">
      <NavegacaoGamepadCentral outros={indicesPadsJogando} tokensOutros={padsJogando} onVoltar={() => { if (aba !== "inicio") navegar(abaUrl("inicio")); }} />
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
          {meuAvatar&&usuario&&<PerfilGames key={dono} nome={usuario.nome} avatar={meuAvatar}/>}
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
          <ControlesConectados itens={[
            { chave: "p1", nome: usuario?.nome ?? "Você", tipo: pads.find(p => p.indice === gamepadDoP1(indicesPadsJogando))?.nome ?? "Teclado / toque", Icone: pads.some(p => p.indice === gamepadDoP1(indicesPadsJogando)) ? Gamepad2 : Keyboard },
            ...pads.filter(p => p.indice !== gamepadDoP1(indicesPadsJogando)).map(p => ({ chave: `pad-${p.indice}`, nome: `Controle ${p.indice + 1}`, tipo: p.nome + (padsJogando.includes(p.token) ? " · jogando" : " · disponível"), Icone: Gamepad2 })),
            ...(sala?.jogadores ?? []).filter(j => j.vaga > 0 && j.conectado).map(j => ({ chave: `celular-${j.vaga}`, nome: j.nome, tipo: "Celular", Icone: Smartphone })),
          ]} />
        </nav>

        <div className={`ng-central-conteudo ${aba === "biblioteca" ? "ng-central-biblioteca" : ""}`}
          role={aba === "biblioteca" ? undefined : "region"} aria-label={aba === "inicio" ? "Destaques e jogos recentes" : aba === "salas" ? "Lista de salas" : undefined}
          tabIndex={aba === "biblioteca" ? undefined : 0}>
        {aba === "salas" ? <div className="space-y-8"><SalasNativas catalogo={JOGOS_DA_VITRINE} />{podeEmular ? <SalasDisponiveisSnes sessao={sessaoSnes} /> : <EmulacaoNaoLiberada />}</div> : aba === "inicio" ? (
          <><LauncherGames dono={dono} recentes={podeEmular ? recentes : recentes.filter(jogo => jogo.tipo === "nord")} onAbrirRecente={abrirRecente} destaques={DESTAQUES} totalJogos={JOGOS_DA_VITRINE.length} bibliotecaUrl={abaUrl("biblioteca")} onAbrir={abrirFicha} onJogarAgora={jogarAgoraDestaque} onAmigos={abrirAmigos} suspenso={painelControles||!!amigosJogo} copa={<ConfigCopa key={dono} jogos={JOGOS_COPA} pads={pads} padsJogando={indicesPadsJogando} tokensJogando={padsJogando} alternarPad={alternarPadCopa} iniciar={iniciarCopaMista} />} />{amigosJogo&&<SalaAmigos key={amigosJogo.id} jogo={amigosJogo} sala={sala} erro={erroSala} humanos={humanos} latencias={latencias} euJogo={euJogo} onEuJogo={setEuJogo} onFechar={fecharAmigos} onTentar={()=>{if(amigos?.dono!==dono)return;fecharSala();void abrirSala(amigosJogo.id);}} onComecar={iniciarAmigos} opcoes={<ConfigPartida jogo={amigosJogo.id} cfg={cfg} mudar={setCfg} humanos={humanos}/>}/>}</>
        ) : (
          <section aria-labelledby="games-biblioteca" className="ng-bib-secao">
            <BibliotecaImportada sessaoSnes={sessaoSnes} key={dono + ":" + podeEmular} dono={dono} podeEmular={podeEmular} fichaInicial={fichaImportada?.dono === dono ? fichaImportada.chave : null}
              onFecharFicha={() => setFichaImportada(null)} onJogarImportado={registrarRecente} podePublicar={podeAcessar(usuario?.permissoes, "GAMES", "ADMIN")}
              filtros={filtros} recentesChaves={recentesChaves} jogosNativos={lista} abrirNativo={id => { const jogo = lista.find(j => j.id === id); if (jogo) abrirFicha(jogo); }} buscar={busca => setFiltros(atuais => ({ ...atuais, busca }))} limpar={() => setFiltros(FILTROS_CENTRAL)} filtrosVisuais={
                <section data-tutorial="games-filtros" aria-label="Opções de filtro" className="space-y-3 border-t border-white/10 pt-3">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-300">Plataforma
                      <select aria-label="Plataforma" className={campoFiltro} value={filtros.plataforma} onChange={e => {
                        const plataforma = e.currentTarget.value;
                        if (plataforma === "" || plataforma === "nord" || plataforma === "snes" || plataforma === "ps2") setFiltros(f => ({ ...f, plataforma, ...(plataforma === "snes" || plataforma === "ps2" ? { categoria: "", dimensao: "", jogadores: null, soFavoritos: false } : {}) }));
                      }}>
                        <option value="">Todas</option><option value="nord">Nord Games</option>{podeEmular && <><option value="snes">Super Nintendo</option><option value="ps2">PlayStation 2</option></>}
                      </select>
                    </label>
                    <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-300">Categoria
                      <select aria-label="Categoria" className={campoFiltro} disabled={filtros.plataforma === "snes" || filtros.plataforma === "ps2"} value={filtros.categoria} onChange={e => { const categoria = e.currentTarget.value; setFiltros(f => ({ ...f, categoria })); }}>
                        <option value="">Todas</option>{CATEGORIAS.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </label>
                    <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-300">Visual
                      <select aria-label="Visual" className={campoFiltro} disabled={filtros.plataforma === "snes" || filtros.plataforma === "ps2"} value={filtros.dimensao} onChange={e => {
                        const dimensao = e.currentTarget.value;
                        if (dimensao === "" || dimensao === "2D" || dimensao === "3D") setFiltros(f => ({ ...f, dimensao }));
                      }}>
                        <option value="">Todos</option><option>2D</option><option>3D</option>
                      </select>
                    </label>
                    <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-300">Jogadores
                      <select aria-label="Jogadores" className={campoFiltro} disabled={filtros.plataforma === "snes" || filtros.plataforma === "ps2"} value={filtros.jogadores ?? ""} onChange={e => {
                        const jogadores = e.currentTarget.value ? Number(e.currentTarget.value) : null;
                        setFiltros(f => ({ ...f, jogadores }));
                      }}>
                        <option value="">Todos</option>{Array.from({ length: 8 }, (_, i) => <option key={i+1} value={i+1}>{i+1} {i === 0 ? "jogador" : "jogadores"}</option>)}
                      </select>
                    </label>
                  </div>
                  <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-300">Conexão
                    <select aria-label="Conexão" className={campoFiltro} value={filtros.conexao} onChange={e=>{const conexao=e.currentTarget.value;if(conexao===""||conexao==="local"||conexao==="online")setFiltros(f=>({...f,conexao}));}}>
                      <option value="">Todas</option><option value="local">Local / offline após carregar</option><option value="online">Com sala online</option>
                    </select>
                  </label>
                  <p className="text-xs text-slate-400">Jogos locais não precisam de sala; o acesso inicial e downloads podem exigir internet.</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" aria-pressed={filtros.soDisponiveis} onClick={() => setFiltros(f => ({ ...f, soDisponiveis: !f.soDisponiveis }))} className={classeFiltro(filtros.soDisponiveis)}>Só disponíveis</button>
                    <button type="button" aria-pressed={filtros.soFavoritos} disabled={filtros.plataforma === "snes" || filtros.plataforma === "ps2"} onClick={() => setFiltros(f => ({ ...f, soFavoritos: !f.soFavoritos }))} className={classeFiltro(filtros.soFavoritos) + " disabled:opacity-40"}><Heart size={13} aria-hidden />Só favoritos</button>
                    <button type="button" aria-pressed={filtros.soRecentes} onClick={()=>setFiltros(f=>({...f,soRecentes:!f.soRecentes}))} className={classeFiltro(filtros.soRecentes)}>Recentes</button>
                    {(filtros.categoria || filtros.dimensao || filtros.jogadores !== null || filtros.soFavoritos) && <p className="text-xs text-slate-400">Esses filtros usam dados dos jogos Nord Games.</p>}
                  </div>
                </section>
              } renderNativo={j => (
                <li key={j.id} data-biblioteca-chave={"nativo-"+j.id} className="group relative self-start">
                  <button type="button" onClick={() => abrirFicha(j)} aria-label={`${j.nome}${j.disponivel ? "" : " (em breve)"}`}
                    className="block w-full overflow-hidden rounded-2xl text-left ring-1 ring-white/10 transition duration-200 hover:-translate-y-1.5 hover:ring-2 hover:ring-cyan-300 hover:shadow-[0_0_34px_rgba(34,211,238,.45)] focus-visible:ring-4 focus-visible:ring-cyan-300">
                    <CapaJogo jogo={j} className={j.disponivel ? "" : "opacity-60 grayscale-[45%]"} />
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

      {aberto && <FichaJogo key={aberto.id} nome={aberto.nome}
        subtitulo={`${aberto.categoria} · ${aberto.dimensao} · até ${aberto.maxJogadores} jogadores`}
        descricao={aberto.resumo} capa={<CapaJogo jogo={aberto} />} aoFechar={() => setAberto(null)}
        tema={aberto.id === "run" ? "aviacao" : undefined}
        aoJogar={ehJogavel(aberto.id) ? () => abrirMenuDoJogo(aberto) : undefined}>
        {!ehJogavel(aberto.id) && <p className="text-sm text-slate-400">Ainda não disponível.</p>}
      </FichaJogo>}
      {podeEmular && <PlayerSnesNaSala sessao={sessaoSnes} />}
      {configuracoesGames}
    </div>
  );
}
