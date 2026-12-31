import type { Entrada } from "./bombas.ts";
import { pistaDe, dist, angulo, LARGURA_PISTA, LARGURA_RAMPA, GRAVIDADE, lateralEm, posicaoMovel, estadoGeiser, noTrecho, chaoEm, pontoDoLooping } from "./kartNatalPistas.ts";
import { VEL_MAX, RAIO_ARENA, RAIO_KART, NIVEIS_DRIFT, TURBO_DO_NIVEL, desempenho, atualizarIndice, type EstadoKart, type Kart } from "./kartNatalEstado.ts";
import { usarItem, atingir, sortearItem, chaoDoPonto } from "./kartNatalItens.ts";
const cruzou = (antes: number, depois: number, alvo: number) => antes < alvo && depois >= alvo && depois - antes < 10;

function reaparecer(e: EstadoKart, k: Kart) {
  const P = pistaDe(e.pista), n = P.pontos.length, r = P.rampa!;
  const i = (r.ini - 14 + n) % n, p = P.pontos[i];
  Object.assign(k, { x: p.x, z: p.z, ang: P.tangentes[i], idx: i, vel: VEL_MAX * 0.35, y: P.alturas[i], vy: 0, noAr: false, truque: false, caiuAte: 0, drift: 0, carga: 0 });
  k.invulAte = e.passo + 60;
}

/** Looping e queda: devolve true quando o kart está preso a eles neste passo. */
function trechosEspeciais(e: EstadoKart, k: Kart, ent: Entrada) {
  if (k.caiuAte > 0) {
    k.vel = 0; k.vy -= GRAVIDADE * 2; k.y += k.vy;
    if (e.passo >= k.caiuAte) reaparecer(e, k);
    k.usarAnterior = ent.b;
    return true;
  }
  if (k.trilho >= 0) {
    const P = pistaDe(e.pista), L = P.looping!;
    k.vel = Math.max(k.vel, VEL_MAX * 0.95);
    // Um pouco mais lento que a pista, para o giro do looping aparecer.
    k.trilho += (k.vel * 0.62) / (L.raio * Math.PI * 2 + (L.fim - L.ini));
    if (k.trilho >= 1) {
      const p = P.pontos[L.fim];
      Object.assign(k, { x: p.x, z: p.z, ang: P.tangentes[L.fim], idx: L.fim, y: L.base, vy: 0, trilho: -1 });
    } else {
      const q = pontoDoLooping(P, k.trilho);
      k.x = q.x; k.z = q.z; k.y = q.y; k.ang = q.ang;
      k.idx = Math.min(L.fim, L.ini + Math.round(k.trilho * (L.fim - L.ini)));
    }
    if (ent.b && !k.usarAnterior) usarItem(e, k);
    k.usarAnterior = ent.b;
    return true;
  }
  return false;
}

// Verifica altura real do objeto somente depois do teste XZ. Caixas flutuam acima do solo;
// oleo ocupa apenas a superficie. A altura de um fosso nao representa uma superficie valida.
function aoAlcanceVertical(e: EstadoKart, k: Kart, p: { x: number; z: number }, offset: number, tolerancia: number) {
  const chao = chaoDoPonto(e, p.x, p.z);
  return chao > -50 && Math.abs(k.y - chao - offset) <= tolerancia;
}

export function mover(e: EstadoKart, k: Kart, ent: Entrada) {
  if (k.fora) return;
  if (e.modo === "gp" && trechosEspeciais(e, k, ent)) return;
  const girando = e.passo < k.giroAte;
  const turbo = e.passo < k.turboAte;
  // Bots dirigem com volante analógico (eixoX); pessoas, com as setas.
  const analogico = !!k.bot && ent.eixoX !== undefined;
  const curva = girando ? 0 : analogico ? Math.max(-1, Math.min(1, ent.eixoX!)) : ent.direcao === "esquerda" ? -1 : ent.direcao === "direita" ? 1 : 0;
  const freio = !girando && ent.direcao === "baixo";
  // Drift: segurar A numa curva com velocidade; soltar dispara o turbo do nível alcançado.
  if (!girando && !k.noAr && ent.a && Math.abs(curva) > 0.2 && k.drift === 0 && k.vel > VEL_MAX * 0.6) k.drift = Math.sign(curva) as -1 | 1;
  // Manobra no ar: A na borda, sem drift.
  if (k.noAr && ent.a && !k.aAnterior && k.drift === 0 && !k.truque) { k.truque = true; e.eventos.push({ tipo: "truque", jogador: k.id }); }
  k.aAnterior = ent.a;
  if (k.drift !== 0 && !k.noAr && (!ent.a || girando)) {
    const nivel = NIVEIS_DRIFT.filter(l => k.carga >= l).length - 1;
    if (nivel > 0) { k.turboAte = Math.max(k.turboAte, e.passo + TURBO_DO_NIVEL[nivel]); e.eventos.push({ tipo: "turbo", jogador: k.id, nivel }); }
    k.drift = 0; k.carga = 0;
  }
  let fatorCurva = curva;
  if (k.drift !== 0) { k.carga++; fatorCurva = k.drift * (Math.sign(curva) === k.drift ? 0.9 + 0.45 * Math.abs(curva) : curva === 0 ? 0.9 : 0.45); }
  if (k.noAr) fatorCurva *= 0.35;
  const d = desempenho(k);
  k.ang = angulo(k.ang + fatorCurva * 0.042 * d.curva * (0.35 + 0.65 * Math.min(1, k.vel / VEL_MAX)));
  let alvoVel = VEL_MAX * d.velocidade * (turbo ? 1.5 : 1) * (k.bot && k.ia ? k.ia.ritmo : 1) * (e.passo < k.fantasmaAte ? 1.06 : 1) * (e.passo < k.encolhidoAte ? 0.75 : 1);
  const idxAntes = k.idx;
  let longe = 0;
  if (e.modo === "gp") {
    longe = atualizarIndice(e, k);
    const P = pistaDe(e.pista), n = P.pontos.length;
    if (longe > LARGURA_PISTA / 2 && !turbo && !k.noAr) alvoVel *= 0.55;
    // Subida segura, descida embala.
    const inclinacao = (P.alturas[(k.idx + 2) % n] - P.alturas[(k.idx - 2 + n) % n]) / 4;
    if (!k.noAr) alvoVel *= 1 - Math.max(-0.3, Math.min(0.3, inclinacao)) * 0.6;
    // Armadilhas da pista.
    let escorrega = false;
    if (!k.noAr) for (const a of P.armadilhas) {
      if (a.tipo === "poca") {
        if (!noTrecho(n, k.idx, a.ini, a.fim) || Math.abs(lateralEm(P, k.idx, k.x, k.z) - a.lado) > a.meia + 0.4) continue;
        if (a.efeito === "lama") alvoVel *= turbo ? 0.8 : 0.5;
        else if (a.efeito === "gelo") escorrega = true;
        else atingir(e, k, 45);
      } else if (a.tipo === "movel") {
        if (dist(posicaoMovel(P, a, e.passo), k) < a.raio + RAIO_KART) atingir(e, k, 50);
      } else if (estadoGeiser(a, e.passo) === 2 && Math.abs(((k.idx - a.idx + n + n / 2) % n) - n / 2) < 1.6 && Math.abs(lateralEm(P, a.idx, k.x, k.z) - a.lado) < 1.8) {
        if (e.passo >= k.invulAte && e.passo >= k.fantasmaAte) { k.vy = 0.3; k.noAr = true; }
        atingir(e, k, 40);
      }
    }
    // No gelo, o kart quase não obedece o volante e escorrega na direção em que vinha.
    if (escorrega) { k.ang = angulo(k.ang - fatorCurva * 0.042 * d.curva * 0.65); if (k.drift === 0) k.vel = Math.max(k.vel, Math.min(VEL_MAX, k.vel * 1.01)); }
    // Muro invisível longe da pista: volta para dentro.
    if (longe > LARGURA_PISTA / 2 + 6) { const p = pistaDe(e.pista).pontos[k.idx]; k.x += (p.x - k.x) * 0.08; k.z += (p.z - k.z) * 0.08; k.vel *= 0.9; }
  }
  if (girando) k.vel *= 0.9;
  else if (freio) k.vel = Math.max(0, k.vel - 0.012);
  else if (!k.noAr) k.vel += (alvoVel - k.vel) * (turbo ? 0.08 : 0.025 * d.aceleracao);
  k.x += Math.cos(k.ang) * k.vel;
  k.z += Math.sin(k.ang) * k.vel;
  if (e.modo === "gp") vertical(e, k, idxAntes, longe);
  if (e.modo === "baloes") {
    const r = Math.hypot(k.x, k.z);
    if (r > RAIO_ARENA - RAIO_KART) { k.x *= (RAIO_ARENA - RAIO_KART) / r; k.z *= (RAIO_ARENA - RAIO_KART) / r; k.vel *= 0.5; k.ang = angulo(k.ang + Math.PI * 0.6); }
  }
  // Item: B usa (na borda), caixas e óleo.
  if (ent.b && !k.usarAnterior && !girando) usarItem(e, k);
  k.usarAnterior = ent.b;
  for (const c of e.caixas) {
    if (e.passo < c.voltaEm || dist(c, k) > 1.4 || !aoAlcanceVertical(e, k, c, 0.6, 1.6)) continue;
    c.voltaEm = e.passo + 180;
    if (!k.item) { k.item = sortearItem(e, k); e.eventos.push({ tipo: "caixa", jogador: k.id, item: k.item }); }
  }
  for (const o of e.oleos) if (o.ate > e.passo && dist(o, k) < 1.3 && aoAlcanceVertical(e, k, o, 0, 0.75)) { o.ate = 0; atingir(e, k, 45); }
  for (const f of e.falsas) if (f.ate > e.passo && dist(f, k) < 1.4 && e.passo >= k.fantasmaAte && aoAlcanceVertical(e, k, f, 0.6, 1.6)) { f.ate = 0; e.eventos.push({ tipo: "explosao", x: f.x, z: f.z, y: k.y }); atingir(e, k, 55); }
  for (let i = e.alvos.length - 1; i >= 0; i--) {
    if (dist(e.alvos[i], k) < 1.6) { e.eventos.push({ tipo: "alvo", x: e.alvos[i].x, z: e.alvos[i].z }); e.alvos.splice(i, 1); k.estouros++; }
  }
}

/** Altura: segue o chão, salta na rampa (e nas lombadas mais fortes), pousa, cai no fosso; entra no looping e nas faixas. */
function vertical(e: EstadoKart, k: Kart, idxAntes: number, longe: number) {
  const P = pistaDe(e.pista), r = P.rampa, L = P.looping, naPista = longe < LARGURA_PISTA / 2;
  if (L && !k.noAr && naPista && cruzou(idxAntes, k.idx, L.ini)) {
    k.trilho = 0; k.drift = 0; k.carga = 0;
    e.eventos.push({ tipo: "looping", jogador: k.id });
    return;
  }
  for (const f of P.turbos) {
    if (!cruzou(idxAntes, k.idx, f.idx) || k.noAr) continue;
    const p = P.pontos[f.idx], t = P.tangentes[f.idx], lateral = -(k.x - p.x) * Math.sin(t) + (k.z - p.z) * Math.cos(t);
    if (Math.abs(lateral - f.lado) <= f.meia + 0.6) { k.turboAte = Math.max(k.turboAte, e.passo + 55); e.eventos.push({ tipo: "faixa", jogador: k.id }); }
  }
  const chao = chaoEm(P, k.idx, k.x, k.z);
  for (const t of P.trampolins) {
    if (k.noAr || !naPista || !cruzou(idxAntes, k.idx, t.ini)) continue;
    k.vy = t.forca + k.vel * 0.3; k.noAr = true;
    e.eventos.push({ tipo: "salto", jogador: k.id });
  }
  // Na borda da rampa decola quem está no chão ou num pulinho rente (vindo embalado de uma lombada).
  const pulinho = k.noAr && Math.abs(k.vy) < 0.05 && !!r && k.y - P.alturas[r.ini] < 1.2 && cruzou(idxAntes, k.idx, r.ini);
  if (r && (pulinho || !k.noAr) && longe < LARGURA_RAMPA / 2 && (cruzou(idxAntes, k.idx, r.ini) || (!k.noAr && k.idx >= r.ini && k.idx <= r.buraco0))) {
    k.vy = 0.12 + k.vel * 0.55; k.noAr = true;
    e.eventos.push({ tipo: "salto", jogador: k.id });
  }
  if (k.noAr) {
    k.y += k.vy; k.vy -= GRAVIDADE * P.gravidade;
    if (k.y <= chao) {
      k.y = chao; k.vy = 0; k.noAr = false;
      e.eventos.push({ tipo: "pouso", jogador: k.id, truque: k.truque });
      if (k.truque) k.turboAte = Math.max(k.turboAte, e.passo + 45);
      k.truque = false;
    } else if (r && chao < -50 && k.y < r.base - 1.5 && longe < LARGURA_PISTA / 2 + 6) {
      k.caiuAte = e.passo + 80; k.drift = 0; k.carga = 0;
      e.eventos.push({ tipo: "caiu", jogador: k.id, x: k.x, z: k.z });
    }
    return;
  }
  if (chao < -50) {
    // Entrou no fosso sem saltar (devagar ou pela lateral): despenca.
    k.noAr = true; k.vy = 0;
    return;
  }
  // Lombada: o chão some mais rápido do que a gravidade puxa, o kart decola um pouco.
  const queda = k.y - chao;
  if (queda > 0.35 && k.vel > VEL_MAX * 0.8) { k.noAr = true; k.vy = 0; return; }
  k.vy = chao - k.y; k.y = chao;
}
