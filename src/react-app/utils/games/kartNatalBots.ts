import type { Dificuldade, Direcao, Entrada } from "./bombas.ts";
import { criarRuido } from "./ruido.ts";
import { pistaDe, dist, angulo, LARGURA_PISTA, lateralMovel, estadoGeiser, noTrecho, type Pista, type Ponto } from "./kartNatalPistas.ts";
import { progresso, VEL_MAX, type EstadoKart, type Kart, type IaKart } from "./kartNatalEstado.ts";
const ERRO_BOT: Record<Dificuldade, number> = { facil: 0.35, medio: 0.15, dificil: 0.04 };

/**
 * Jeito de cada bot (fixo pela vaga e pelo nível): habilidade (traçado e reflexo), ousadia (drift, ultrapassagem,
 * freio) e ritmo. Os desvios vêm de ruído contínuo (FastNoiseLite): o bot "passeia" na pista como alguém dirigindo,
 * erra de vez em quando, abre por fora para ultrapassar e demora um pouco para usar o item.
 */
const BASE_NIVEL: Record<Dificuldade, { hab: number; reacao: number; erro: number; ritmo: number }> = {
  facil: { hab: 0.35, reacao: 0.16, erro: 1 / 700, ritmo: 0.9 },
  medio: { hab: 0.65, reacao: 0.24, erro: 1 / 1600, ritmo: 0.96 },
  dificil: { hab: 0.9, reacao: 0.34, erro: 1 / 4500, ritmo: 1.0 },
};
const ruidoBots = criarRuido(4242, 0.012, 2);
const fracao = (x: number) => x - Math.floor(x);
function jeitoDo(k: Kart) {
  const b = BASE_NIVEL[k.bot ?? "medio"], h = fracao(Math.sin((k.id + 1) * 91.7) * 43758.5453);
  return { hab: Math.min(1, b.hab + (h - 0.5) * 0.2), ousadia: fracao(h * 7.13), reacao: b.reacao * (0.8 + h * 0.4), erro: b.erro, ritmo: b.ritmo + (h - 0.5) * 0.04 };
}

function iaDe(k: Kart): IaKart {
  return (k.ia ??= { volante: 0, faixa: 0, itemDesde: -1, usarItemEm: 0, erroAte: 0, errando: 0, driftando: false, ritmo: 1 });
}

/** Quanto a pista vira nos próximos `n` pontos (positivo vira para o lado +n). */
function curvaAFrente(P: Pista, idx: number, de: number, n: number) {
  const N = P.pontos.length;
  let c = 0;
  for (let k = de; k < de + n; k++) c += angulo(P.tangentes[(idx + k + 1) % N] - P.tangentes[(idx + k) % N]);
  return c;
}

function decisaoNaPista(e: EstadoKart, k: Kart): Entrada {
  const P = pistaDe(e.pista), N = P.pontos.length, jeito = jeitoDo(k), ia = iaDe(k);
  const meia = LARGURA_PISTA / 2;
  // Ritmo: o bot dosa a pressa pelo que vê (um pouco mais lento se abriu muita vantagem sobre as pessoas, mais
  // ligeiro se ficou para trás), como faz quem disputa de verdade.
  const pessoas = e.karts.filter(o => !o.bot);
  let ajuste = 0;
  if (pessoas.length) {
    const melhor = Math.max(...pessoas.map(o => progresso(e, o))), dif = progresso(e, k) - melhor;
    ajuste = dif > N * 0.12 ? -0.05 : dif < -N * 0.12 ? 0.04 : 0;
  }
  ia.ritmo = jeito.ritmo + ajuste;
  // Traçado: mira um ponto à frente, entra por dentro da curva (mais quem tem mais habilidade) e passeia na faixa.
  const olhar = Math.round(6 + (k.vel / VEL_MAX) * 6);
  const curva = curvaAFrente(P, k.idx, 2, 18);
  const apex = Math.sign(curva) * Math.min(3, Math.abs(curva) * 3.2) * jeito.hab;
  const passeio = ruidoBots(e.passo, k.id * 97) * (2.2 - jeito.hab * 1.4);
  // Ultrapassagem: alguém logo à frente na mesma faixa? Abre para o lado com mais espaço.
  const frente = e.karts.find(o => o.id !== k.id && !o.fora && o.trilho < 0 && progresso(e, o) - progresso(e, k) > 0 && progresso(e, o) - progresso(e, k) < 9);
  let faixaAlvo = 0;
  if (frente) {
    const p = P.pontos[frente.idx], t = P.tangentes[frente.idx];
    const lateral = -(frente.x - p.x) * Math.sin(t) + (frente.z - p.z) * Math.cos(t);
    faixaAlvo = (lateral > 0 ? -1 : 1) * (2 + jeito.ousadia * 1.5);
  }
  ia.faixa += (faixaAlvo - ia.faixa) * 0.04;
  // Erro de vez em quando: abre a curva ou passa reto por um instante.
  if (e.passo >= ia.erroAte && e.sorteio() < jeito.erro) { ia.erroAte = e.passo + 40 + Math.floor(e.sorteio() * 50); ia.errando = e.sorteio() < 0.5 ? -1 : 1; }
  const erro = e.passo < ia.erroAte ? ia.errando * 3.5 : 0;
  // Chegando no looping, na rampa do fosso ou num trampolim: alinha no meio e vai com tudo (sem freio, erro ou drift).
  const ate = (alvoIdx: number) => ((alvoIdx - k.idx + N) % N);
  const preparando = [P.looping?.ini, P.rampa?.ini, ...P.trampolins.map(t => t.ini)].some(x => x !== undefined && ate(x) < 45);
  if (preparando) { ia.erroAte = Math.min(ia.erroAte, e.passo); ia.faixa *= 0.9; }
  let lateral = preparando ? passeio * 0.2 : Math.max(-meia + 0.8, Math.min(meia - 0.8, apex + passeio + ia.faixa + erro));
  // Desvio das armadilhas à frente: quem tem mais habilidade enxerga antes e desvia melhor.
  const visao = 10 + Math.round(jeito.hab * 20);
  for (const a of P.armadilhas) {
    const idxA = a.tipo === "poca" ? a.ini : a.idx, falta = ate(idxA);
    const dentro = a.tipo === "poca" && noTrecho(N, k.idx, a.ini, a.fim);
    if (!dentro && (falta > visao || falta < 1)) continue;
    if (a.tipo === "poca" && a.efeito === "gelo") continue;
    const centro = a.tipo === "poca" ? a.lado : a.tipo === "geiser" ? a.lado : lateralMovel(a, e.passo + Math.round(falta / Math.max(0.1, k.vel)));
    const folga = (a.tipo === "poca" ? a.meia : a.tipo === "geiser" ? 1.8 : a.raio) + 1.6;
    if (a.tipo === "geiser" && estadoGeiser(a, e.passo + Math.round(falta / Math.max(0.1, k.vel))) === 0) continue;
    if (Math.abs(lateral - centro) >= folga) continue;
    const ir = centro > 0 ? centro - folga : centro + folga;
    const outro = centro > 0 ? centro + folga : centro - folga;
    const destino = Math.abs(ir) <= meia - 0.8 ? ir : outro;
    lateral += (Math.max(-meia + 0.8, Math.min(meia - 0.8, destino)) - lateral) * (0.35 + 0.6 * jeito.hab);
  }
  const pi = (k.idx + olhar) % N, alvoP = P.pontos[pi], ta = P.tangentes[pi];
  const alvo = { x: alvoP.x - Math.sin(ta) * lateral, z: alvoP.z + Math.cos(ta) * lateral };
  const dif = angulo(Math.atan2(alvo.z - k.z, alvo.x - k.x) - k.ang);
  // Volante analógico com tempo de reação: gira aos poucos, nada de pulsos esquerda-direita.
  const quer = Math.max(-1, Math.min(1, dif * 2.6));
  ia.volante += (quer - ia.volante) * jeito.reacao;
  // Freio curto antes de curva fechada, para quem é mais cauteloso.
  const fechada = Math.abs(curvaAFrente(P, k.idx, 4, 14));
  const freia = !preparando && !k.noAr && fechada > 1.15 && k.vel > VEL_MAX * 0.92 && jeito.ousadia < 0.45 && e.passo >= ia.erroAte;
  // Drift nas curvas longas (o fácil quase não usa); solta quando a curva abre.
  if (!ia.driftando && !preparando && k.bot !== "facil" && fechada > 0.75 - jeito.ousadia * 0.2 && k.vel > VEL_MAX * 0.72 && Math.abs(ia.volante) > 0.35) ia.driftando = true;
  if (ia.driftando && (preparando || fechada < 0.3 || k.noAr || k.vel < VEL_MAX * 0.5)) ia.driftando = false;
  // Manobra no salto: um toque de A no ar (mais certeiro quem tem mais habilidade).
  const truque = k.noAr && !k.truque && !k.aAnterior && k.vy < 0.12 && ruidoBots(e.passo * 3, k.id * 31) < jeito.hab - 0.3;
  // Item: espera um pouco (como quem olha o retrovisor) e usa na hora certa.
  let b = false;
  if (!k.item) ia.itemDesde = -1;
  else {
    if (ia.itemDesde < 0) { ia.itemDesde = e.passo; ia.usarItemEm = e.passo + 30 + Math.floor(e.sorteio() * 150); }
    if (e.passo >= ia.usarItemEm) {
      const atras = e.karts.some(o => o.id !== k.id && !o.fora && progresso(e, k) - progresso(e, o) > 0 && progresso(e, k) - progresso(e, o) < 10);
      const misselVindo = e.misseis.some(m => m.dono !== k.id && dist(m, k) < 14);
      const perto = e.karts.some(o => o.id !== k.id && !o.fora && progresso(e, o) - progresso(e, k) > 0 && progresso(e, o) - progresso(e, k) < 25);
      if (k.item === "turbo") b = fechada < 0.4;
      else if (k.item === "turboTriplo") b = fechada < 0.4 && e.passo >= k.turboAte && e.passo % 10 < 5;
      else if (k.item === "escudo") b = misselVindo || e.passo - ia.itemDesde > 900;
      else if (k.item === "oleo" || k.item === "caixaFalsa") b = atras || e.passo - ia.itemDesde > 900;
      else if (k.item === "fantasma") b = misselVindo || fechada < 0.3;
      else if (k.item === "raio") b = true;
      else if (k.item === "bomba") b = perto || e.passo - ia.itemDesde > 700;
      else b = !!frente || e.karts.some(o => o.id !== k.id && !o.fora && progresso(e, o) - progresso(e, k) > 0 && progresso(e, o) - progresso(e, k) < 40) || e.passo - ia.itemDesde > 600;
    }
  }
  const v = ia.volante;
  const direcao: Direcao | null = freia ? "baixo" : v > 0.15 ? "direita" : v < -0.15 ? "esquerda" : null;
  return { direcao, eixoX: v, a: ia.driftando || truque, b };
}

export function decisaoDoBot(e: EstadoKart, k: Kart): Entrada {
  if (e.modo === "gp") return decisaoNaPista(e, k);
  const nivel = k.bot ?? "medio";
  let alvo: Ponto;
  if (e.alvos.length) {
    alvo = e.alvos.reduce((a, b) => (dist(k, a) < dist(k, b) ? a : b));
  } else {
    const outros = e.karts.filter(o => o.id !== k.id && !o.fora);
    const caixa = e.caixas.filter(c => e.passo >= c.voltaEm).sort((a, b) => dist(k, a) - dist(k, b))[0];
    alvo = !k.item && caixa ? caixa : outros.length ? outros.reduce((a, b) => (dist(k, a) < dist(k, b) ? a : b)) : { x: 0, z: 0 };
  }
  const ia = iaDe(k), jeito = jeitoDo(k);
  const desejado = Math.atan2(alvo.z - k.z, alvo.x - k.x) + ruidoBots(e.passo, k.id * 53) * ERRO_BOT[nivel];
  const dif = angulo(desejado - k.ang);
  ia.volante += (Math.max(-1, Math.min(1, dif * 2.6)) - ia.volante) * jeito.reacao;
  const v = ia.volante;
  const direcao: Direcao | null = v > 0.15 ? "direita" : v < -0.15 ? "esquerda" : null;
  const a = nivel !== "facil" && Math.abs(dif) > 0.35 && k.vel > VEL_MAX * 0.7 && (k.drift !== 0 || Math.abs(dif) > 0.5);
  let b = false;
  if (k.item) {
    if (k.item === "turbo" || k.item === "turboTriplo" || k.item === "escudo" || k.item === "fantasma") b = e.passo % 10 < 5;
    else if (k.item === "bomba") b = e.karts.some(o => o.id !== k.id && !o.fora && dist(o, k) < 14 && Math.abs(angulo(Math.atan2(o.z - k.z, o.x - k.x) - k.ang)) < 0.5);
    else if (k.item === "missil") b = e.karts.some(o => o.id !== k.id && !o.fora && dist(o, k) < 25 && Math.abs(angulo(Math.atan2(o.z - k.z, o.x - k.x) - k.ang)) < 0.6);
    else b = e.karts.some(o => o.id !== k.id && dist(o, k) < 8 && Math.abs(angulo(Math.atan2(o.z - k.z, o.x - k.x) - k.ang)) > 2.4);
    b = b && e.sorteio() < 0.2;
  }
  return { direcao, eixoX: v, a, b };
}
