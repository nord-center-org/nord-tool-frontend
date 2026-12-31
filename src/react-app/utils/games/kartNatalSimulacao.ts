import type { Entrada } from "./bombas.ts";
import { dist, angulo, GRAVIDADE } from "./kartNatalPistas.ts";
import { RAIO_KART, RAIO_ARENA, PONTOS_POSICAO, classificacao, type EstadoKart } from "./kartNatalEstado.ts";
import { atingir, alvoDoMissil, alturaMissil, chaoDoPonto, explodir } from "./kartNatalItens.ts";
import { decisaoDoBot } from "./kartNatalBots.ts";
import { mover } from "./kartNatalMovimento.ts";
export function passoKart(e: EstadoKart, entradas: Entrada[]) {
  e.eventos = [];
  if (e.terminado) return;
  e.passo++;
  for (const k of e.karts) {
    // Quem já chegou segue andando (o bot dirige por ele), sem contar mais nada.
    const ent = k.bot || k.posicao !== null ? decisaoDoBot(e, k) : entradas[k.id] ?? { direcao: null, a: false, b: false };
    mover(e, k, ent);
  }
  // Batidas entre karts: se afastam; na arena, quem está no turbo estoura um balão de quem levou.
  for (let i = 0; i < e.karts.length; i++) for (let j = i + 1; j < e.karts.length; j++) {
    const a = e.karts[i], b = e.karts[j];
    if (a.fora || b.fora || a.trilho >= 0 || b.trilho >= 0 || a.caiuAte > 0 || b.caiuAte > 0 || Math.abs(a.y - b.y) > 1.5 || e.passo < a.fantasmaAte || e.passo < b.fantasmaAte) continue;
    const d = dist(a, b);
    if (d > 0 && d < RAIO_KART * 2) {
      const f = (RAIO_KART * 2 - d) / 2 / d;
      a.x += (a.x - b.x) * f; a.z += (a.z - b.z) * f; b.x += (b.x - a.x) * f; b.z += (b.z - a.z) * f;
      if (e.passo % 6 === 0) e.eventos.push({ tipo: "batida", x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 });
      if (e.modo === "baloes") {
        if (e.passo < a.turboAte && e.passo >= b.turboAte) atingir(e, b, 40);
        else if (e.passo < b.turboAte && e.passo >= a.turboAte) atingir(e, a, 40);
      }
    }
  }
  for (const m of e.misseis) {
    const alvo = alvoDoMissil(e, m);
    const giro = e.modo === "baloes" ? 0.05 : 0.09;
    if (alvo) m.ang = m.ang + Math.max(-giro, Math.min(giro, angulo(Math.atan2(alvo.z - m.z, alvo.x - m.x) - m.ang)));
    m.x += Math.cos(m.ang) * 0.62; m.z += Math.sin(m.ang) * 0.62; m.vida--;
    const atingido = e.karts.find(k => k.id !== m.dono && !k.fora && dist(k, m) < 1.3 && Math.abs(k.y - alturaMissil(e, m)) < 2);
    if (atingido) { atingir(e, atingido, 60); m.vida = 0; }
    if (e.modo === "baloes" && Math.hypot(m.x, m.z) > RAIO_ARENA) m.vida = 0;
    for (let i = e.alvos.length - 1; i >= 0 && m.vida > 0; i--) {
      if (dist(e.alvos[i], m) < 1.6) { e.eventos.push({ tipo: "alvo", x: e.alvos[i].x, z: e.alvos[i].z }); e.alvos.splice(i, 1); e.karts[m.dono].estouros++; m.vida = 0; }
    }
  }
  for (const b of e.bombas) {
    if (b.pavio < 0) {
      b.x += b.vx; b.z += b.vz; b.y += b.vy; b.vy -= GRAVIDADE * 1.4;
      const chao = chaoDoPonto(e, b.x, b.z);
      if (b.y <= chao && chao > -50) { b.y = chao; b.vx *= 0.3; b.vz *= 0.3; b.vy = 0; b.pavio = 45; }
      else if (b.y < -20 || (e.modo === "baloes" && Math.hypot(b.x, b.z) > RAIO_ARENA)) b.pavio = 0;
      const acertou = e.karts.some(k => k.id !== b.dono && !k.fora && e.passo >= k.fantasmaAte && dist(k, b) < 1.4 && Math.abs(k.y - b.y) < 1.6);
      if (acertou) b.pavio = 1;
    } else { b.x += b.vx; b.z += b.vz; b.vx *= 0.85; b.vz *= 0.85; }
    if (b.pavio > 0 && --b.pavio === 0) explodir(e, b);
  }
  e.bombas = e.bombas.filter(b => b.pavio !== 0);
  e.misseis = e.misseis.filter(m => m.vida > 0);
  e.oleos = e.oleos.filter(o => o.ate > e.passo);
  e.falsas = e.falsas.filter(f => f.ate > e.passo);
  verificarFim(e);
}

function verificarFim(e: EstadoKart) {
  const humanos = e.karts.filter(k => !k.bot);
  if (e.modo === "gp") {
    const todosChegaram = e.karts.every(k => k.posicao !== null) || (humanos.length > 0 && humanos.every(k => k.posicao !== null));
    if (e.karts.length === 1) { if (e.karts[0].posicao !== null) return terminar(e, e.karts[0].tempo! <= e.meta ? 0 : null); if (e.passo > e.meta * 2) return terminar(e, null); return; }
    // Em GP de demonstração/autônomo, os bots podem cruzar de verdade após o limite original.
    // Mantém o encerramento humano e o prazo de 15s; somente estende a corrida de bots incompleta, uma vez.
    if (!todosChegaram && humanos.length === 0 && e.fimEm !== null && e.passo >= e.fimEm) {
      const primeiro = Math.min(...e.karts.flatMap(k => k.tempo === null ? [] : [k.tempo]));
      if (Number.isFinite(primeiro)) e.fimEm = Math.max(e.fimEm, primeiro + 45 * 60);
    }
    if (todosChegaram || (e.fimEm !== null && e.passo >= e.fimEm)) {
      const pos = classificacao(e);
      return terminar(e, pos.indexOf(1));
    }
    return;
  }
  if (e.karts.length === 1) {
    if (e.alvos.length === 0) return terminar(e, 0);
    if (e.passo >= e.meta) return terminar(e, null);
    return;
  }
  const vivos = e.karts.filter(k => !k.fora);
  if (vivos.length <= 1) return terminar(e, vivos.length ? vivos[0].id : null);
  if (e.passo >= e.meta) {
    const max = Math.max(...vivos.map(k => k.baloes));
    const lideres = vivos.filter(k => k.baloes === max);
    terminar(e, lideres.length === 1 ? lideres[0].id : null);
  }
}

function terminar(e: EstadoKart, vencedor: number | null) {
  e.terminado = true;
  e.vencedor = vencedor;
  e.eventos.push({ tipo: "fim" });
}

/** Pontos de cada um no fim: Grande Prêmio pela posição, arena pelos balões e estouros. */
export function pontosKart(e: EstadoKart): number[] {
  if (e.modo === "gp") {
    if (e.karts.length === 1) { const k = e.karts[0]; return [k.tempo !== null ? Math.max(0, 1000 + (e.meta - k.tempo) * 2) : 0]; }
    const pos = classificacao(e);
    return e.karts.map(k => PONTOS_POSICAO[pos[k.id] - 1] ?? 0);
  }
  return e.karts.map(k => k.baloes * 100 + k.estouros * 50);
}
