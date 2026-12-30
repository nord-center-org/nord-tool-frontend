import { pistaDe, dist, chaoEm } from "./kartNatalPistas.ts";
import { ITENS_KART, classificacao, progresso, type EstadoKart, type Kart, type ItemKart, type Bomba, type Missil } from "./kartNatalEstado.ts";
/**
 * Peso de cada poder conforme a posição (f = 0 na frente, 1 no fim): quem lidera tira defesa e armadilha; quem está
 * atrás tira turbo, fantasma e raio para voltar à briga.
 */
const PESO_ITEM: Record<ItemKart, (f: number) => number> = {
  turbo: f => 0.04 + 0.22 * f,
  turboTriplo: f => Math.max(0, f - 0.35) * 0.5,
  missil: f => 0.1 + 0.16 * f,
  bomba: f => 0.12 + 0.06 * f,
  oleo: f => 0.22 - 0.16 * f,
  caixaFalsa: f => 0.2 - 0.16 * f,
  escudo: f => 0.26 - 0.18 * f,
  raio: f => Math.max(0, f - 0.65) * 0.25,
  fantasma: f => Math.max(0, f - 0.25) * 0.18,
};
const ITENS_ARENA: readonly ItemKart[] = ["missil", "bomba", "escudo", "oleo", "caixaFalsa", "fantasma", "turbo"];

export function sortearItem(e: EstadoKart, k: Kart): ItemKart {
  const lista = e.modo === "baloes" ? ITENS_ARENA : ITENS_KART;
  const pos = classificacao(e)[k.id], f = e.karts.length > 1 ? (pos - 1) / (e.karts.length - 1) : 0.5;
  const pesos = lista.map(it => (e.modo === "baloes" ? 1 : PESO_ITEM[it](f)));
  let r = e.sorteio() * pesos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lista.length; i++) { r -= pesos[i]; if (r <= 0) return lista[i]; }
  return lista[lista.length - 1];
}

/** Atingido (míssil, óleo ou batida no turbo): o escudo segura; sem escudo, roda e, na arena, perde um balão. */
export function atingir(e: EstadoKart, k: Kart, giro: number) {
  if (k.fora || e.passo < k.invulAte || e.passo < k.fantasmaAte || k.trilho >= 0 || k.caiuAte > 0) return;
  if (e.passo < k.escudoAte) { k.escudoAte = 0; k.invulAte = e.passo + 30; e.eventos.push({ tipo: "escudo", jogador: k.id }); return; }
  k.giroAte = e.passo + giro; k.vel = 0; k.drift = 0; k.carga = 0; k.invulAte = e.passo + (e.modo === "baloes" ? 150 : 90);
  e.eventos.push({ tipo: "giro", jogador: k.id, x: k.x, z: k.z });
  if (e.modo === "baloes") {
    k.baloes--;
    e.eventos.push({ tipo: "balao", jogador: k.id, restam: k.baloes, x: k.x, z: k.z });
    if (k.baloes <= 0) { k.fora = true; e.eventos.push({ tipo: "fora", jogador: k.id }); }
  }
}

export function usarItem(e: EstadoKart, k: Kart) {
  const it = k.item;
  if (!it) return;
  e.eventos.push({ tipo: "usou", jogador: k.id, item: it });
  if (it === "turboTriplo") {
    // Três cargas: cada B gasta uma.
    if (k.cargas <= 0) k.cargas = 3;
    k.cargas--;
    k.turboAte = e.passo + 60;
    if (k.cargas > 0) return;
  }
  k.item = null;
  const atrasX = k.x - Math.cos(k.ang) * 2.4, atrasZ = k.z - Math.sin(k.ang) * 2.4;
  if (it === "turbo") k.turboAte = e.passo + 75;
  else if (it === "escudo") k.escudoAte = e.passo + 8 * 60;
  else if (it === "oleo") e.oleos.push({ x: atrasX, z: atrasZ, ate: e.passo + 20 * 60, dono: k.id });
  else if (it === "caixaFalsa") { e.falsas.push({ x: atrasX, z: atrasZ, ate: e.passo + 25 * 60, dono: k.id }); e.eventos.push({ tipo: "falsa", jogador: k.id, x: atrasX, z: atrasZ }); }
  else if (it === "fantasma") k.fantasmaAte = e.passo + 4.5 * 60;
  else if (it === "bomba") {
    const v = Math.max(k.vel, 0.2) + 0.5;
    e.bombas.push({ x: k.x + Math.cos(k.ang) * 1.4, z: k.z + Math.sin(k.ang) * 1.4, y: k.y + 1, vx: Math.cos(k.ang) * v, vz: Math.sin(k.ang) * v, vy: 0.22, dono: k.id, pavio: -1 });
  } else if (it === "raio") {
    e.eventos.push({ tipo: "raio", jogador: k.id });
    for (const o of e.karts) {
      if (o.id === k.id || o.fora || o.posicao !== null || e.passo < o.fantasmaAte) continue;
      if (e.passo < o.escudoAte) { o.escudoAte = 0; e.eventos.push({ tipo: "escudo", jogador: o.id }); continue; }
      o.encolhidoAte = e.passo + 3 * 60;
      atingir(e, o, 35);
    }
  } else if (it === "missil") e.misseis.push({ x: k.x + Math.cos(k.ang) * 1.4, z: k.z + Math.sin(k.ang) * 1.4, ang: k.ang, dono: k.id, vida: 360 });
}

/** Raio da explosão da bomba. */
export const RAIO_EXPLOSAO = 4.5;
export function explodir(e: EstadoKart, b: Bomba) {
  e.eventos.push({ tipo: "explosao", x: b.x, z: b.z, y: b.y });
  for (const k of e.karts) if (!k.fora && dist(k, b) < RAIO_EXPLOSAO && Math.abs(k.y - b.y) < 3) atingir(e, k, 70);
}

/** Altura do chão sob um ponto qualquer (bombas e itens largados). */
export function chaoDoPonto(e: EstadoKart, x: number, z: number) {
  if (e.modo !== "gp") return 0;
  const P = pistaDe(e.pista);
  let melhor = 0, md = Infinity;
  for (let i = 0; i < P.pontos.length; i += 2) { const d = (P.pontos[i].x - x) ** 2 + (P.pontos[i].z - z) ** 2; if (d < md) { md = d; melhor = i; } }
  return chaoEm(P, melhor, x, z);
}

/** O míssil persegue: na corrida, o kart logo à frente de quem atirou; na arena, o mais perto. */
/** O míssil acompanha o chão da pista. */
export function alturaMissil(e: EstadoKart, m: Missil) {
  if (e.modo !== "gp") return 0;
  const P = pistaDe(e.pista);
  let melhor = 0, md = Infinity;
  for (let i = 0; i < P.pontos.length; i += 2) { const d = dist(m, P.pontos[i]); if (d < md) { md = d; melhor = i; } }
  return Math.max(0, P.alturas[melhor]);
}

export function alvoDoMissil(e: EstadoKart, m: Missil): Kart | null {
  const dono = e.karts[m.dono];
  const vivos = e.karts.filter(k => k.id !== m.dono && !k.fora && k.posicao === null);
  if (!vivos.length) return null;
  if (e.modo === "baloes") return vivos.reduce((a, b) => (dist(m, a) < dist(m, b) ? a : b));
  const meu = progresso(e, dono);
  const frente = vivos.filter(k => progresso(e, k) > meu).sort((a, b) => progresso(e, a) - progresso(e, b))[0];
  return frente ?? vivos.reduce((a, b) => (dist(m, a) < dist(m, b) ? a : b));
}
