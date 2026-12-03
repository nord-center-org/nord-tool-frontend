/** Regras puras da Batata Quente: perseguição, dash, transferência e eliminação em arena. */
import { rng, type Dificuldade } from "./bombas.ts";

export const BATATA_TPS = 60;
export const BATATA_DURACAO = 90 * BATATA_TPS;
export const BATATA_DASH_RECARGA = 2 * BATATA_TPS;
export const BATATA_TRANSFERENCIA_BLOQUEIO = 36;
export const BATATA_REAPARECE = 2 * BATATA_TPS;

export interface EntradaBatata { x: number; y: number; dash: boolean }
export interface JogadorBatata {
  id: number; bot: Dificuldade | null; x: number; y: number;
  vivo: boolean; pontos: number; dashAte: number; protegidoAte: number;
}
export interface EstadoBatata {
  semente: number; passo: number; restante: number; jogadores: JogadorBatata[];
  portador: number | null; pavio: number; esperaNova: number; explosoes: number;
  terminou: boolean; vencedor: number | null; evento: string;
}
export interface EventoBatata { tipo: "transferencia" | "explosao" | "nova-batata" | "fim"; jogador?: number; texto: string }

function sortear(e: EstadoBatata): number {
  const n = rng(e.semente)();
  e.semente = (Math.imul(e.semente, 1664525) + 1013904223) >>> 0;
  return n;
}
function pavioAleatorio(e: EstadoBatata): number {
  return Math.max(4 * BATATA_TPS, (7 + Math.floor(sortear(e) * 5)) * BATATA_TPS - Math.max(0, e.explosoes - 1) * BATATA_TPS);
}
function vivos(e: EstadoBatata) { return e.jogadores.filter(p => p.vivo); }
function encerrar(e: EstadoBatata, vencedor: number | null, eventos: EventoBatata[]) {
  e.terminou = true; e.vencedor = vencedor;
  e.evento = vencedor === null ? "Empate" : "Jogador " + (vencedor + 1) + " venceu";
  eventos.push({ tipo: "fim", jogador: vencedor ?? undefined, texto: e.evento });
}
function vencedorPorSobrevivencia(e: EstadoBatata): number | null {
  const sobreviventes = vivos(e);
  if (sobreviventes.length === 1) return sobreviventes[0].id;
  if (!sobreviventes.length) return e.jogadores.slice().sort((a, b) => b.pontos - a.pontos)[0]?.id ?? null;
  return sobreviventes.slice().sort((a, b) => b.pontos - a.pontos || a.id - b.id)[0].id;
}

export function criarEstadoBatata(op: { semente: number; bots?: (Dificuldade | null)[] }): EstadoBatata {
  const bots = op.bots?.slice(0, 7) ?? ["medio", "medio", "medio"];
  const n = Math.max(1, Math.min(8, bots.length + 1));
  const jogadores = Array.from({ length: n }, (_, id) => {
    const ang = -Math.PI / 2 + 2 * Math.PI * id / n;
    return { id, bot: id === 0 ? null : bots[id - 1] ?? "medio", x: .5 + Math.cos(ang) * .32,
      y: .5 + Math.sin(ang) * .32, vivo: true, pontos: 0, dashAte: 0, protegidoAte: 0 };
  });
  const e: EstadoBatata = { semente: op.semente >>> 0, passo: 0, restante: BATATA_DURACAO, jogadores,
    portador: n > 1 ? Math.floor(rng(op.semente)() * n) : 0, pavio: 0, esperaNova: 0, explosoes: 0,
    terminou: false, vencedor: null, evento: "Corra e passe a batata!" };
  e.pavio = pavioAleatorio(e);
  return e;
}

/** Passo determinístico de 1/60 s. As posições usam coordenadas normalizadas entre 0 e 1. */
export function passoBatata(estado: EstadoBatata, entradas: EntradaBatata[]): { estado: EstadoBatata; eventos: EventoBatata[] } {
  if (estado.terminou) return { estado, eventos: [] };
  const e: EstadoBatata = { ...estado, jogadores: estado.jogadores.map(p => ({ ...p })) };
  const eventos: EventoBatata[] = [];
  e.passo++; e.restante--;
  const raio = .035;
  for (const p of e.jogadores) {
    if (!p.vivo) continue;
    const input = entradas[p.id] ?? { x: 0, y: 0, dash: false };
    let dx = Math.max(-1, Math.min(1, input.x)), dy = Math.max(-1, Math.min(1, input.y));
    const mag = Math.hypot(dx, dy);
    if (mag > 1) { dx /= mag; dy /= mag; }
    const correndo = input.dash && e.passo >= p.dashAte;
    if (correndo) p.dashAte = e.passo + BATATA_DASH_RECARGA;
    const carrega = p.id === e.portador;
    const velocidade = (carrega ? .0025 * 1.15 : .0025) * (correndo ? 2.2 : 1);
    p.x = Math.max(raio, Math.min(1 - raio, p.x + dx * velocidade));
    p.y = Math.max(raio, Math.min(1 - raio, p.y + dy * velocidade));
    p.pontos++;
  }
  if (e.portador !== null) {
    const portador = e.jogadores[e.portador];
    if (portador?.vivo) {
      const alvo = e.jogadores.find(p => p.vivo && p.id !== portador.id && e.passo >= p.protegidoAte
        && Math.hypot(p.x - portador.x, p.y - portador.y) <= raio * 2);
      if (alvo) {
        const anterior = portador.id;
        portador.protegidoAte = e.passo + BATATA_TRANSFERENCIA_BLOQUEIO;
        alvo.protegidoAte = e.passo + BATATA_TRANSFERENCIA_BLOQUEIO;
        e.portador = alvo.id;
        e.evento = "Batata passou para o jogador " + (alvo.id + 1);
        eventos.push({ tipo: "transferencia", jogador: alvo.id, texto: e.evento + " (veio de " + (anterior + 1) + ")" });
      }
    }
  } else if (e.esperaNova > 0) {
    e.esperaNova--;
    if (e.esperaNova === 0) {
      const alvos = vivos(e);
      if (alvos.length > 1) {
        e.portador = alvos[Math.floor(sortear(e) * alvos.length)].id;
        e.pavio = pavioAleatorio(e);
        e.evento = "Uma nova batata entrou na arena";
        eventos.push({ tipo: "nova-batata", jogador: e.portador, texto: e.evento });
      }
    }
  }
  if (e.portador !== null && --e.pavio <= 0) {
    const dono = e.portador;
    const p = e.jogadores[dono];
    if (p) p.vivo = false;
    e.portador = null;
    e.explosoes++;
    e.esperaNova = BATATA_REAPARECE;
    e.evento = "Explosão! Jogador " + (dono + 1) + " foi eliminado";
    eventos.push({ tipo: "explosao", jogador: dono, texto: e.evento });
    if (vivos(e).length <= 1) { encerrar(e, vivos(e)[0]?.id ?? null, eventos); return { estado: e, eventos }; }
  }
  if (e.restante <= 0) { encerrar(e, vencedorPorSobrevivencia(e), eventos); return { estado: e, eventos }; }
  return { estado: e, eventos };
}

/** Vetor de perseguição/fuga para os bots. */
export function direcaoBotBatata(e: EstadoBatata, jogador: number, tick: number): EntradaBatata {
  const p = e.jogadores[jogador];
  if (!p?.vivo) return { x: 0, y: 0, dash: false };
  const alvo = e.portador === jogador
    ? e.jogadores.filter(x => x.vivo && x.id !== jogador).sort((a, b) => distancia(p, b) - distancia(p, a))[0]
    : e.portador === null ? null : e.jogadores[e.portador];
  if (!alvo) return { x: Math.sin(tick / 53 + jogador) * .7, y: Math.cos(tick / 61 + jogador) * .7, dash: tick % 95 === jogador * 4 };
  const sinal = e.portador === jogador ? -1 : 1;
  const x = alvo.x - p.x, y = alvo.y - p.y, d = Math.hypot(x, y) || 1;
  const perto = d < .18;
  return { x: sinal * x / d, y: sinal * y / d, dash: perto && tick % 80 === jogador * 5 };
}
function distancia(a: {x:number;y:number}, b: {x:number;y:number}) { return Math.hypot(a.x - b.x, a.y - b.y); }
