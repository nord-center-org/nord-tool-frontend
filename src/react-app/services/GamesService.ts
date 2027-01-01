import type {ContratoSala} from "@/react-app/utils/games/contratoSala";
import type { EstadoInicialSalaSnes, SaveSnes } from "../components/games/rede/estadoInicialSnes";
import { apiFetch } from "./apiClient";
import { cabecalhoDispositivoSnes } from "./dispositivoSnes";

export interface GameTotais { nrPartidas: number; nrVitorias: number; nrRecorde: number; nrJogos: number; nrVitoriasDificil: number; nrVitoriasOito: number }
export interface GameRanking { idUsuario: number; nmNome: string; dsAvatar: string | null; nrPartidas: number; nrVitorias: number; nrRecorde: number }
export interface GameConquista { cdConquista: string; nmConquista: string; txDescricao: string; dhCriacao: string | null }
export interface GamePartida {
  id: number; cdJogo: string; cdModo: string; nrPontos: number; inVitoria: boolean; nrColocacao: number; nrJogadores: number;
  nrBots: number; cdDificuldade: string | null; nrDuracaoS: number; idCopa: number | null; dhCriacao: string;
}
export interface GameResumo { meus: GameTotais; ranking: GameRanking[]; conquistas: GameConquista[]; historico: GamePartida[] }
export interface GameProgresso { xp:number; nivel:number; xpNoNivel:number; xpProximoNivel:number; totais:GameTotais; conquistas:GameConquista[] }
export interface GameRegistro { nrRecorde: number; inNovoRecorde: boolean; novas: GameConquista[] }
export interface GameCopa { id: number; nrRodadas: number; nrColocacao: number; txResultado: string; dhCriacao: string }

export interface NovaPartida {
  cdJogo: string; cdModo: string; nrPontos: number; inVitoria: boolean; nrColocacao: number; nrJogadores: number;
  nrBots: number; cdDificuldade: string | null; nrDuracaoS: number; idCopa?: number | null;
}

export const gamesService = {
  registrarPartida: (p: NovaPartida) => apiFetch<GameRegistro>("/games/partidas", { method: "POST", body: JSON.stringify(p) }),
  resumo: (jogo: string, signal?:AbortSignal) => apiFetch<GameResumo>(`/games/resumo?jogo=${encodeURIComponent(jogo)}`,{signal,cache:"no-store"}),
  progresso: (signal?:AbortSignal) => apiFetch<GameProgresso>("/games/progresso",{signal,cache:"no-store"}),
  conquistas: async () => (await apiFetch<GameConquista[]>("/games/conquistas")) ?? [],
  favoritos: (signal?: AbortSignal) => apiFetch<string[]>("/games/favoritos", { signal }),
  salvarFavoritos: (jogos: string[], signal?: AbortSignal) => apiFetch<string[]>("/games/favoritos", { method: "PUT", body: JSON.stringify({ jogos }), signal }),
  registrarCopa: (nrRodadas: number, nrColocacao: number, resultado: unknown) =>
    apiFetch<GameCopa>("/games/copas", { method: "POST", body: JSON.stringify({ nrRodadas, nrColocacao, txResultado: JSON.stringify(resultado) }) }),
  copas: (signal?:AbortSignal) => apiFetch<GameCopa[]>("/games/copas",{signal,cache:"no-store"}),
};

export interface GameSala { codigo: string; jogo: string; vaga: number; anfitriao: boolean; bilhete: string; espectador?: boolean; contrato?:ContratoSala }

export interface PrivacidadeSalaNativa { suportada: boolean; privada: boolean; convite: string | null; expiraEm: string | null }

export interface ReplaySnes { geracao: number; quadros: unknown[]; disponivel: boolean; ate: number }

export interface SalaSnesPublica { codigo: string; jogo: string; jogadores: number; espectadores: number; anfitriaoConectado: boolean; emPartida: boolean; anfitriaoNome?: string; maxJogadores?: number; nomesJogadores?: string[]; podeSincronizar?: boolean; modo?:string|null; contrato?:ContratoSala; privada?:boolean }

/** Salas do multiplayer (celular como controle). */
export const salasService = {
  criar: (jogo: string, signal?: AbortSignal) => apiFetch<GameSala>("/games/salas", {
    signal, method: "POST", body: JSON.stringify({ jogo }),
    headers: jogo.startsWith("sn-") ? cabecalhoDispositivoSnes() : undefined,
  }),
  restaurarSnes: (jogo: string, save: SaveSnes, signal?: AbortSignal) => {
    const parametros = new URLSearchParams({ jogo, motor: save.motor, sha256: save.rom });
    return apiFetch<GameSala>(`/games/salas/snes/restaurar?${parametros}`, {
      method: "POST", signal, cache: "no-store", body: save.estado,
      headers: { ...cabecalhoDispositivoSnes(), "Content-Type": "application/octet-stream" },
    });
  },
  estadoInicialSnes: (codigo: string, signal?: AbortSignal) => apiFetch<EstadoInicialSalaSnes>(
    `/games/salas/snes/${encodeURIComponent(codigo)}/estado-inicial`,
    { cache: "no-store", signal, headers: cabecalhoDispositivoSnes() },
  ),
  listarNativas: (signal?: AbortSignal) => apiFetch<SalaSnesPublica[]>("/games/salas", { cache: "no-store", signal }),
  listarSnes: (signal?: AbortSignal) => apiFetch<SalaSnesPublica[]>("/games/salas/snes", { cache: "no-store", signal }),
  quadrosSnes: (codigo: string, desde: number, signal?: AbortSignal) => apiFetch<ReplaySnes>(`/games/salas/snes/${encodeURIComponent(codigo)}/quadros?desde=${desde}`, { cache: "no-store", signal, headers: cabecalhoDispositivoSnes() }),
  encerrarSnes: (codigo: string, signal?: AbortSignal) => apiFetch<void>(`/games/salas/snes/${encodeURIComponent(codigo)}`, { method: "DELETE", signal, headers: cabecalhoDispositivoSnes() }),
  entrarSnes: (codigo: string) => apiFetch<GameSala>(`/games/salas/snes/${encodeURIComponent(codigo)}/entrar`, { method: "POST", headers: cabecalhoDispositivoSnes() }),
  entrar: (codigo: string, convite?: string, assistir=false) => apiFetch<GameSala>(`/games/salas/${encodeURIComponent(codigo)}/entrar${assistir?"?assistir=true":""}`, {
    method: "POST", ...(convite ? { body: JSON.stringify({ convite }) } : {}),
  }),
  privacidade: (codigo: string, signal?: AbortSignal) => apiFetch<PrivacidadeSalaNativa>(`/games/salas/${encodeURIComponent(codigo)}/privacidade`, { cache: "no-store", signal }),
  alterarPrivacidade: (codigo: string, privada: boolean) => apiFetch<PrivacidadeSalaNativa>(`/games/salas/${encodeURIComponent(codigo)}/privacidade?privada=${privada}`, { method: "PUT", cache: "no-store" }),
  renovarConvite: (codigo: string) => apiFetch<PrivacidadeSalaNativa>(`/games/salas/${encodeURIComponent(codigo)}/convite`, { method: "POST", cache: "no-store" }),
};
