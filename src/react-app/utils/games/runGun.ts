/** 1945: arcade vertical. Coordenadas normalizadas, a origem fica no topo. */
import type { Dificuldade, Direcao } from "./bombas.ts";

export const RUN_TPS = 60, RUN_COPA = 120 * RUN_TPS, RUN_CAMPANHA = 240 * RUN_TPS;
export const RUN_COMBO_TICKS = 320;
export const RUN_VERSAO = "voo-vertical-v1";
export type ModoRun = "copa" | "campanha";
export const SETORES_RUN = ["costa", "ferrovia", "fortaleza"] as const;
export type FaseRun = typeof SETORES_RUN[number];
export const ROTULOS_RUN: Record<FaseRun, string> = { costa: "Mar de Nuvens", ferrovia: "Cânion de Cobre", fortaleza: "Fortaleza Celeste" };
export const NAVES_RUN = {
  falcao: { nome:"Falcão", tiro:"Canhão equilibrado", especial:"Pulso circular", velocidade:1, recarga:9, dano:16, cor:"#b9faff" },
  raia: { nome:"Raia", tiro:"Rajada em leque", especial:"Tormenta frontal", velocidade:.92, recarga:13, dano:12, cor:"#ffc778" },
  vespa: { nome:"Vespa", tiro:"Laser rápido", especial:"Escudo de emergência", velocidade:1.23, recarga:5, dano:9, cor:"#dc9fff" },
} as const;
export type NaveTipoRun = keyof typeof NAVES_RUN;
export const ID_NAVES_RUN = ["falcao","raia","vespa"] as const;
export function ehNaveRun(valor: unknown): valor is NaveTipoRun {
  return ID_NAVES_RUN.some(n => n === valor);
}
export function pressaoRun(jogadores: readonly Pick<NaveRun,"pontos">[]) {
  return Math.min(7, Math.sqrt(Math.max(0,...jogadores.map(p=>p.pontos))/155));
}
export const estrelasRun = (pontos:number) => pontos >= 3600 ? 3 : pontos >= 1800 ? 2 : pontos >= 800 ? 1 : 0;
export const multiplicadorRun = (sequencia:number) => Math.min(5,1+Math.floor(Math.max(0,sequencia-1)/3));
export interface NaveRun {
  id: number; bot: Dificuldade | null; x: number; y: number; inclinacao: number; hp: number;
  vidas: number; pontos: number; pulsos: number; nivel: number; recarga: number;
  protecao: number; respawn: number; vivo: boolean; botaoPulso: boolean; nave?: NaveTipoRun; combo?: number; comboAte?: number;
}
export interface InimigoRun {
  id: number; x: number; y: number; centro: number; hp: number; maxHp: number;
  tipo: "asa" | "interceptor" | "nau"; recarga: number; idade: number;
}
export interface BalaRun { x: number; y: number; vx: number; vy: number; dano: number; dono: number; hostil: boolean; }
export interface EstadoRun {
  passo: number; restante: number; modo: ModoRun; fase: FaseRun; faseInicial: FaseRun;
  jogadores: NaveRun[]; inimigos: InimigoRun[]; balas: BalaRun[];
  bonus: { x: number; y: number; tipo: "nivel" | "pulso" }[];
  pulsos: { x: number; y: number; idade: number; dono: number }[];
  proximaOnda?: number; seed: number; terminou: boolean; vencedor: number | null;
}
export interface EntradaRun { x: number; y: number; tiro: boolean; pulso: boolean; }

const PARADO: EntradaRun = { x: 0, y: 0, tiro: false, pulso: false };
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const posicao = (id: number) => ({ x: .16 + (id % 4) * .227, y: .79 + Math.floor(id / 4) * .13 });
function sorte(e: EstadoRun) {
  e.seed = (Math.imul(e.seed, 1664525) + 1013904223) >>> 0;
  return e.seed / 4294967296;
}
export function criarEstadoRun(o: { jogadores: number; modo: ModoRun; fase: FaseRun; seed: number; bots?: (Dificuldade | null)[]; nave?: NaveTipoRun }): EstadoRun {
  const fase = SETORES_RUN.includes(o.fase) ? o.fase : "costa";
  return {
    passo: 0, restante: o.modo === "copa" ? RUN_COPA : RUN_CAMPANHA, modo: o.modo, fase, faseInicial: fase,
    jogadores: Array.from({ length: clamp(o.jogadores, 1, 8) }, (_, id) => ({
      id, bot: o.bots?.[id] ?? null, ...posicao(id), inclinacao: 0, hp: 100, vidas: 3, pontos: 0,
      pulsos: 3, nivel: 1, recarga: 0, protecao: 100, respawn: 0, vivo: true, botaoPulso: false, nave: id === 0 ? o.nave ?? "falcao" : ID_NAVES_RUN[id % ID_NAVES_RUN.length], combo:0, comboAte:0,
    })),
    inimigos: [], balas: [], bonus: [], pulsos: [], seed: o.seed >>> 0, terminou: false, vencedor: null,
  };
}

export function entradaRun(d: Direcao | null, x: number | undefined, y: number | undefined, a: boolean, b: boolean): EntradaRun {
  const dx = x ?? (d === "direita" ? 1 : d === "esquerda" ? -1 : 0);
  const dy = y ?? (d === "baixo" ? 1 : d === "cima" ? -1 : 0);
  return { x: Number.isFinite(dx) ? clamp(dx, -1, 1) : 0, y: Number.isFinite(dy) ? clamp(dy, -1, 1) : 0, tiro: a, pulso: b };
}

export function pensarBotRun(e: EstadoRun, p: NaveRun): EntradaRun {
  if (!p.bot || !p.vivo) return PARADO;
  const ritmo = p.bot === "dificil" ? 1 : p.bot === "medio" ? .78 : .57;
  const alcance = p.bot === "dificil" ? 24 : p.bot === "medio" ? 16 : 10;
  let desvio: number | undefined;
  let cedo = alcance;
  for (const b of e.balas) {
    if (!b.hostil || b.vy <= 0 || b.y > p.y) continue;
    const t = (p.y - b.y) / b.vy;
    const x = b.x + t * b.vx;
    if (t < cedo && Math.abs(p.x - x) < .072) {
      cedo = t;
      desvio = p.x < .17 ? x + .16 : p.x > .83 || x >= p.x ? x - .16 : x + .16;
    }
  }
  let alvo: InimigoRun | undefined;
  for (const n of e.inimigos) {
    if (n.hp > 0 && n.y >= 0 && n.y < p.y - .08 && (!alvo || Math.abs(p.x - n.x) < Math.abs(p.x - alvo.x))) alvo = n;
  }
  const bonus = e.bonus.find(b => Math.hypot(b.x - p.x, b.y - p.y) < .21);
  // Desvio e pontaria usam uma estimativa em janelas, não perseguem o ponto exato a cada frame.
  const intervalo = p.bot === "dificil" ? 22 : p.bot === "medio" ? 30 : 41;
  const tempo = e.passo + p.id * 9;
  const janela = Math.floor(tempo / intervalo);
  const erro = Math.sin(janela * 2.87 + p.id * 2.13 + .8) * (p.bot === "dificil" ? .026 : p.bot === "medio" ? .056 : .097);
  const mira = alvo ? alvo.x + erro : posicao(p.id).x;
  const x = desvio ?? bonus?.x ?? mira;
  const y = desvio === undefined && bonus ? bonus.y : posicao(p.id).y;
  return {
    x: clamp((x - p.x) / .10, -1, 1) * ritmo, y: clamp((y - p.y) / .09, -1, 1) * ritmo,
    tiro: !!alvo && tempo % intervalo >= Math.floor(intervalo * .29) && Math.abs(p.x - mira) < (p.bot === "facil" ? .11 : .076),
    pulso: !p.botaoPulso && p.pulsos > 0 && cedo < 6 && p.hp < 48 && p.protecao === 0,
  };
}

function chegada(e: EstadoRun) {
  const tempo = (e.modo === "copa" ? RUN_COPA : RUN_CAMPANHA) - e.restante;
  if (e.modo === "campanha") e.fase = SETORES_RUN[(SETORES_RUN.indexOf(e.faseInicial) + Math.min(2, Math.floor(tempo / 4800))) % 3];
  const chefe = e.modo === "copa" ? tempo === 5400 : tempo % 4800 === 3480;
  const pressao = pressaoRun(e.jogadores);
  const intervalo = Math.max(48, 96 - Math.floor(pressao * 6));
  if (!chefe && (e.passo < (e.proximaOnda ?? 30) || e.inimigos.length >= 18)) return;
  if (!chefe) e.proximaOnda = e.passo + intervalo;
  const forte = Math.floor(tempo / 2400 + pressao);
  const tipo = chefe ? "nau" : e.passo > 30 && sorte(e) < .30 + pressao * .05 ? "interceptor" : "asa";
  const total = chefe ? 1 : Math.min(4, 2 + Math.floor(forte / 2));
  const meio = chefe ? .5 : .28 + sorte(e) * .44;
  for (let i = 0; i < total; i++) {
    const x = meio + (i - (total - 1) / 2) * .13;
    const hp = chefe ? 270 + e.jogadores.length * 65 : tipo === "interceptor" ? 58 + forte * 5 : 24 + forte * 3;
    e.inimigos.push({ id: e.passo * 8 + i, x, y: -.10 - i * .065, centro: x, hp, maxHp: hp, tipo, recarga: 75 + i * 20, idade: 0 });
  }
}
function dano(p: NaveRun, quanto: number) {
  if (p.protecao > 0) return;
  p.hp = Math.max(0, p.hp - quanto);
  p.combo = 0; p.comboAte = 0;
  p.protecao = 32;
  if (!p.hp) { p.vidas--; p.vivo = false; p.respawn = 85; }
}

export function passoRun(e0: EstadoRun, ins: EntradaRun[]): EstadoRun {
  if (e0.terminou) return e0;
  const e: EstadoRun = {
    ...e0, passo: e0.passo + 1, restante: e0.restante - 1,
    jogadores: e0.jogadores.map(p => ({ ...p })), inimigos: e0.inimigos.map(n => ({ ...n })),
    balas: e0.balas.map(b => ({ ...b })), bonus: e0.bonus.map(b => ({ ...b })),
    pulsos: e0.pulsos.filter(a => a.idade < 35).map(a => ({ ...a, idade: a.idade + 1 })),
  };
  chegada(e);
  const abater = (n: InimigoRun, p: NaveRun, valor: number) => {
    n.hp -= valor;
    if (n.hp > 0) return;
    const anteriores = e.passo < (p.comboAte ?? 0) ? p.combo ?? 0 : 0;
    p.combo = anteriores + 1;
    p.comboAte = e.passo + RUN_COMBO_TICKS;
    const antes = p.pontos;
    p.pontos += multiplicadorRun(p.combo) * (n.tipo === "nau" ? 450 : n.tipo === "interceptor" ? 80 : 35);
    if (Math.floor(p.pontos/800)>Math.floor(antes/800)) p.pulsos = Math.min(5,p.pulsos+1);
    if ((n.tipo === "nau" || sorte(e) < .28) && e.bonus.length < 12) e.bonus.push({ x: n.x, y: n.y, tipo: sorte(e) < .72 ? "nivel" : "pulso" });
  };
  for (const p of e.jogadores) {
    if (!p.vivo) {
      if (p.vidas > 0 && --p.respawn <= 0) Object.assign(p, posicao(p.id), { hp: 100, vivo: true, protecao: 150, inclinacao: 0, nivel: Math.max(1, p.nivel - 1), botaoPulso: true });
      continue;
    }
    const q = p.bot ? pensarBotRun(e, p) : ins[p.id] ?? PARADO;
    const modelo = p.nave ?? "falcao", ficha = NAVES_RUN[modelo];
    const mult = Math.max(1, Math.hypot(q.x, q.y));
    p.x = clamp(p.x + q.x * .0098 * ficha.velocidade / mult, .055, .945);
    p.y = clamp(p.y + q.y * .0065 * ficha.velocidade / mult, .15, .94);
    p.inclinacao += (q.x - p.inclinacao) * .22;
    p.protecao = Math.max(0, p.protecao - 1);
    p.recarga = Math.max(0, p.recarga - 1);
    if (q.pulso && !p.botaoPulso && p.pulsos > 0) {
      p.pulsos--; p.protecao = Math.max(modelo === "vespa" ? 210 : 70, p.protecao);
      if(modelo === "vespa") p.hp=Math.min(100,p.hp+30);
      e.pulsos.push({ x: p.x, y: p.y, idade: 0, dono: p.id });
      if (modelo === "raia") {
        for(let asa=-3;asa<=3;asa++) e.balas.push({x:p.x+asa*.016,y:p.y-.029,vx:asa*.0028,vy:-.022,dano:62,dono:p.id,hostil:false});
      } else {
        e.balas = e.balas.filter(b => !b.hostil || Math.hypot(b.x - p.x, b.y - p.y) > .43);
        if(modelo === "falcao") for (const n of e.inimigos) if (n.hp > 0 && n.y > 0 && Math.hypot(n.x - p.x, n.y - p.y) < .52) abater(n, p, 85);
      }
    }
    p.botaoPulso = q.pulso;
    if (q.tiro && p.recarga === 0) {
      p.recarga = ficha.recarga;
      const leques = modelo === "raia" ? [-p.nivel,0,p.nivel] : p.nivel === 1 ? [0] : p.nivel === 2 ? [-1, 1] : [-1, 0, 1];
      for (const asa of leques) e.balas.push({ x: p.x + asa * .018, y: p.y - .029, vx: asa * (modelo === "vespa" ? .0005 : .0015), vy: modelo === "vespa" ? -.026 : -.019, dano: ficha.dano, dono: p.id, hostil: false });
    }
  }
  const pressao = pressaoRun(e.jogadores);
  for (const n of e.inimigos) {
    if (n.hp <= 0) continue;
    n.idade++;
    n.y += n.tipo === "nau" ? n.y < .19 ? .0028 : 0 : (n.tipo === "asa" ? .0032 : .0044) * (1+pressao*.052);
    n.x = clamp(n.centro + Math.sin(n.idade * (n.tipo === "interceptor" ? .044 : .025)) * (n.tipo === "asa" ? .055 : .16), .07, .93);
    if (n.y < .015 || n.y > .91 || --n.recarga > 0) continue;
    n.recarga = Math.round((n.tipo === "nau" ? 42 : n.tipo === "interceptor" ? 75 : 110)/(1+pressao*.10));
    const alvo = e.jogadores.reduce<NaveRun | undefined>((a, p) => p.vivo && (!a || Math.abs(n.x - p.x) < Math.abs(n.x - a.x)) ? p : a, undefined);
    const deriva = clamp(((alvo?.x ?? n.x) - n.x) * .016, -.006, .006);
    for (const d of n.tipo === "nau" ? [-1, 0, 1] : [0]) e.balas.push({ x: n.x + d * .033, y: n.y + .026, vx: deriva + d * .004, vy: .0082 + pressao*.00035, dono: n.id, dano: n.tipo === "nau" ? 34 : 23, hostil: true });
  }
  for (const b of e.balas) {
    b.x += b.vx; b.y += b.vy;
    if (b.hostil) {
      const p = e.jogadores.find(p => p.vivo && p.protecao === 0 && Math.abs(p.x - b.x) < .034 && Math.abs(p.y - b.y) < .025);
      if (p) { dano(p, b.dano); b.y = 5; }
    } else {
      const n = e.inimigos.find(n => n.hp > 0 && Math.abs(n.x - b.x) < (n.tipo === "nau" ? .105 : .045) && Math.abs(n.y - b.y) < (n.tipo === "nau" ? .052 : .031));
      if (n) { abater(n, e.jogadores[b.dono], b.dano); b.y = -5; }
    }
  }
  for (const p of e.jogadores) if (p.vivo && e.inimigos.some(n => n.hp > 0 && Math.abs(n.x - p.x) < (n.tipo === "nau" ? .10 : .042) && Math.abs(n.y - p.y) < .038)) dano(p, 38);
  for (const b of e.bonus) {
    b.y += .003;
    const p = e.jogadores.find(p => p.vivo && Math.hypot(p.x - b.x, p.y - b.y) < .045);
    if (!p) continue;
    if (b.tipo === "nivel") p.nivel = Math.min(3, p.nivel + 1); else p.pulsos = Math.min(5, p.pulsos + 1);
    p.pontos += 15; b.y = 2;
  }
  e.inimigos = e.inimigos.filter(n => n.hp > 0 && n.y < 1.11 && (n.tipo !== "nau" || n.idade < 1260));
  e.balas = e.balas.filter(b => b.x >= -.1 && b.x <= 1.1 && b.y >= -.1 && b.y <= 1.08).slice(-550);
  e.bonus = e.bonus.filter(b => b.y < 1.09);
  if (e.restante <= 0 || e.jogadores.every(p => p.vidas <= 0)) {
    e.terminou = true;
    e.vencedor = [...e.jogadores].sort((a, b) => b.pontos - a.pontos || b.vidas - a.vidas || a.id - b.id)[0]?.id ?? null;
  }
  return e;
}
