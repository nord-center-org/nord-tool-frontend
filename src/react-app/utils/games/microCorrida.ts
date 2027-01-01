/** Motor determinista de corrida arcade, sem DOM, relógio ou aleatoriedade externa. */
import type { Direcao, Dificuldade } from "./bombas.ts";
import { PISTAS_NOVAS } from "./microPistasCatalogo.ts";

export const MICRO_TPS = 60, MICRO_TEMPO = 90 * MICRO_TPS, MICRO_VOLTAS = 3;
export type ModoMicro = "voltas" | "copa";
type PistaClassica = "oficina" | "cafe" | "brinquedo";
export type PistaMicro = PistaClassica | keyof typeof PISTAS_NOVAS;
type TrechoMicro = { inicio: number; fim: number; tipo: "tunel" | "ponte" | "areia" };
type TemaMicro = { nome: string; p1: string; p2: string; grama: string; externo: string; asfalto: string; trechos?: readonly TrechoMicro[] };
export interface CarroMicro {
  id: number; bot: Dificuldade | null; x: number; y: number; vx: number; vy: number; angulo: number;
  turbo: number; voltas: number; checkpoint: number; pontos: number; vivo: boolean;
  asfalto: boolean; acelerando: boolean; impulsionando: boolean; impacto: number;
  inicioVolta: number; melhorVolta: number | null; direcaoSuavizada?: number; decisaoBot?: DecisaoBot;
}
export interface MelhoriasMicro { motor: number; aderencia: number; turbo: number }
export interface EstadoMicro { melhorias?: MelhoriasMicro; passo: number; restante: number; modo: ModoMicro; pista: PistaMicro; carros: CarroMicro[]; terminou: boolean; vencedor: number | null }
export interface EntradaMicro { x: number; y: number; turbo: boolean }

const TAU = 2 * Math.PI;
export const MICRO_LARGADA = -Math.PI / 2;
export const MICRO_SETOR = Math.PI / 2;
export const MICRO_MEIA_PISTA = .071;
interface DecisaoBot { faixa: number; pressaoFreio: number; frear: boolean; turbo: boolean }
const INPUT_NEUTRO: EntradaMicro = { x: 0, y: 0, turbo: false };
const limitar = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));
const mod = (x: number, n: number) => ((x % n) + n) % n;
export const diferencaAngularMicro = (a: number, b: number) => mod(a - b + Math.PI, TAU) - Math.PI;

export const PISTAS_MICRO: Record<PistaMicro, TemaMicro> = {
  ...PISTAS_NOVAS,
  oficina: { nome: "Bancada da Oficina", p1: "#e2e8f0", p2: "#fb3b52", grama: "#28614b", externo: "#16332d", asfalto: "#333a44" },
  cafe: { nome: "Mesa do Café", p1: "#fef3c7", p2: "#f97316", grama: "#4a6640", externo: "#453327", asfalto: "#403e43" },
  brinquedo: { nome: "Circuito de Brinquedo", p1: "#dbeafe", p2: "#38bdf8", grama: "#34595a", externo: "#17284a", asfalto: "#333b56" },
};

/** Retas e curvas de raio variado, mantendo um único cruzamento por setor. */
function raio(pista: PistaMicro, a: number) {
  if (Object.prototype.hasOwnProperty.call(PISTAS_NOVAS, pista)) return PISTAS_NOVAS[pista as keyof typeof PISTAS_NOVAS].raio(a);
  const c = Math.cos(a), s = Math.sin(a);
  if (pista === "oficina") {
    // Duas retas largas ligadas por curvas longas (circuito rápido).
    return 1 / (Math.abs(c / .391) ** 3.2 + Math.abs(s / .255) ** 3.2) ** (1 / 3.2);
  }
  if (pista === "cafe") {
    // Curva do lago seguida por um miolo de raio menor.
    return .318 + .047 * Math.sin(a + .37) + .031 * Math.sin(3 * a + 1.05) + .026 * Math.cos(2 * a - .6);
  }
  // Chicane encadeada no miolo e saída mais aberta até a reta.
  return .319 + .029 * Math.cos(2 * a + .45) + .043 * Math.cos(4 * a + .25) + .018 * Math.sin(a - .4);
}
export const MICRO_PISTAS = Object.keys(PISTAS_MICRO) as PistaMicro[];
export function trechoMicro(pista: PistaMicro, angulo: number) {
  const progresso = mod(angulo - MICRO_LARGADA, TAU) / TAU;
  return PISTAS_MICRO[pista].trechos?.find(t => progresso >= t.inicio && progresso < t.fim);
}
export function alturaVisualMicro(pista: PistaMicro, angulo: number) {
  const t = trechoMicro(pista, angulo);
  if (t?.tipo !== "ponte") return 0;
  const fase = (mod(angulo - MICRO_LARGADA, TAU) / TAU - t.inicio) / (t.fim - t.inicio);
  return .025 * Math.sin(Math.PI * fase) ** 2;
}

export function pontoPistaMicro(pista: PistaMicro, a: number, faixa = 0) {
  const r = raio(pista, a) + faixa;
  return { x: .5 + Math.cos(a) * r, y: .5 + Math.sin(a) * r };
}

function tangente(pista: PistaMicro, a: number) {
  const p = pontoPistaMicro(pista, a), q = pontoPistaMicro(pista, a + .005);
  return Math.atan2(q.y - p.y, q.x - p.x);
}

export function desvioPistaMicro(pista: PistaMicro, x: number, y: number) {
  return Math.hypot(x - .5, y - .5) - raio(pista, Math.atan2(y - .5, x - .5));
}

export function criarEstadoMicro(op: { jogadores: number; modo: ModoMicro; pista: PistaMicro; bots?: (Dificuldade | null)[]; melhorias?: MelhoriasMicro }): EstadoMicro {
  const n = limitar(op.jogadores, 1, 8);
  // Mantém as filas separadas também nas curvas mais fechadas.
  const filas = [MICRO_LARGADA - .09];
  for (let i = 1; i < Math.ceil(n / 2); i++) {
    const anterior = filas[i - 1];
    const p = pontoPistaMicro(op.pista, anterior, -.027);
    let a = anterior;
    for (let j = 0; j < 25; j++) {
      a -= .01;
      const q = pontoPistaMicro(op.pista, a, -.027);
      if (Math.hypot(q.x - p.x, q.y - p.y) >= .043) break;
    }
    filas.push(a);
  }
  return { ...(op.melhorias ? { melhorias: { ...op.melhorias } } : {}), passo: 0, restante: MICRO_TEMPO, modo: op.modo, pista: op.pista, terminou: false, vencedor: null,
    carros: Array.from({ length: n }, (_, id) => {
      const a = filas[Math.floor(id / 2)];
      const p = pontoPistaMicro(op.pista, a, id % 2 === 0 ? -.027 : .027);
      return { id, bot: op.bots?.[id] ?? null, ...p, vx: 0, vy: 0, angulo: tangente(op.pista, a),
        turbo: 100, voltas: 0, checkpoint: 1, pontos: 0, vivo: true, asfalto: true, acelerando: false,
        impulsionando: false, impacto: 0, inicioVolta: -1, melhorVolta: null };
    }),
  };
}

function botMicro(c: CarroMicro, e: EstadoMicro): EntradaMicro {
  const pista = e.pista;
  const a = Math.atan2(c.y - .5, c.x - .5);
  const v = Math.hypot(c.vx, c.vy);
  const seed = (c.id * 11 + pista.split("").reduce((total, char) => total + char.charCodeAt(0), 0)) % 9;
  const preferencia = (seed % 3 - 1) * .013;
  const cautela = seed % 2 ? .86 : 1.06;
  const ritmo = (c.bot === "dificil" ? 1 : c.bot === "facil" ? .72 : .86) * (.97 + seed % 4 * .02);
  const raioAtual = desvioPistaMicro(pista, c.x, c.y);
  const antecipacao = .18 + Math.min(.08, v * 8) + (1 - cautela) * .12;
  const curva = Math.abs(diferencaAngularMicro(tangente(pista, a + antecipacao), tangente(pista, a)));
  // Volante contínuo, mas o piloto reavalia tráfego/aceleração de 4 a 7 vezes por segundo.
  const intervalo = 8 + seed % 7;
  let decisao = c.decisaoBot;
  if (!decisao || (e.passo + c.id) % intervalo === 0) {
    let frente: CarroMicro | undefined, menor = .32, ocupacaoInterior = 0, ocupacaoExterior = 0;
    for (const outro of e.carros) {
      if (outro.id === c.id || Math.hypot(outro.x - c.x, outro.y - c.y) > .125 || !outro.asfalto) continue;
      const distancia = diferencaAngularMicro(Math.atan2(outro.y - .5, outro.x - .5), a);
      if (distancia < -.06 || distancia > .32) continue;
      const faixa = desvioPistaMicro(pista, outro.x, outro.y);
      if (faixa < -.012) ocupacaoInterior++;
      if (faixa > .012) ocupacaoExterior++;
      if (distancia > 0 && distancia < menor && Math.abs(faixa - raioAtual) < .034) {
        frente = outro;
        menor = distancia;
      }
    }
    const curvaForte = curva > .57;
    let faixa = preferencia + (curvaForte ? -.009 : .004);
    let ceder = false;
    if (frente) {
      // Aproveita a outra faixa só se houver espaço; espera em vez de espremer o adversário.
      const faixaFrente = desvioPistaMicro(pista, frente.x, frente.y);
      const interior = ocupacaoInterior === 0 && faixaFrente > -.008;
      const exterior = ocupacaoExterior === 0 && faixaFrente < .008;
      if (!curvaForte && (interior || exterior)) faixa = interior && (!exterior || preferencia < 0) ? -.039 : .039;
      else ceder = menor < .17 && v >= Math.hypot(frente.vx, frente.vy) - .00035;
    }
    const alvo = ritmo * (.0090 - Math.min(.0023, curva * .00255 * cautela));
    decisao = { faixa, pressaoFreio: ceder ? .7 : .31, frear: ceder || v > alvo + .0002,
      turbo: !frente && c.bot === "dificil" && c.turbo > (cautela > 1 ? 48 : 34) && curva < .14 && v > .004 };
    c.decisaoBot = decisao;
  }
  const alvo = pontoPistaMicro(pista, a + .145 + v * 10 + (cautela - 1) * .045, decisao.faixa);
  const erro = diferencaAngularMicro(Math.atan2(alvo.y - c.y, alvo.x - c.x), c.angulo);
  return { x: limitar(erro * (5.6 + cautela * .45), -1, 1), y: decisao.frear ? decisao.pressaoFreio : -ritmo,
    turbo: decisao.turbo && Math.abs(erro) < .12 };
}
function mover(c: CarroMicro, q: EntradaMicro, pista: PistaMicro, up?: MelhoriasMicro) {
  const nivel = (valor = 0) => Number.isFinite(valor) ? limitar(valor, 0, 3) : 0;
  const x = limitar(Number.isFinite(q.x) ? q.x : 0, -1, 1);
  const y = limitar(Number.isFinite(q.y) ? q.y : 0, -1, 1);
  const acelerador = Math.max(0, -y), freio = Math.max(0, y);
  const asfalto = Math.abs(desvioPistaMicro(pista, c.x, c.y)) <= MICRO_MEIA_PISTA;
  const vel = Math.hypot(c.vx, c.vy);
  const areia = asfalto && trechoMicro(pista, Math.atan2(c.y - .5, c.x - .5))?.tipo === "areia";
  c.impulsionando = q.turbo && acelerador > .05 && asfalto && !areia && c.turbo > 1.4;
  c.acelerando = acelerador > .05;
  c.turbo = limitar(c.turbo + (c.impulsionando ? -1.55 * (1 - .11 * nivel(up?.turbo)) : (q.turbo ? 0 : asfalto ? .34 : .12)), 0, 100);
  const velocidadeNormalizada = Math.min(1, vel / .008);
  if (!c.bot) {
    // Suaviza a entrada digital, mas recentraliza rápido ao soltar a direção.
    const centro = Math.abs(x) < .075;
    const alvo = centro ? 0 : x * (.60 + .40 * x * x);
    const atual = c.direcaoSuavizada ?? 0;
    const suavizado = atual + (alvo - atual) * (centro ? .52 : .25);
    c.direcaoSuavizada = Math.abs(suavizado) < .002 ? 0 : suavizado;
  }
  const giro = c.bot
    ? x * (.022 + .037 * Math.min(1, vel / .006))
    : (c.direcaoSuavizada ?? 0) * (.014 + .050 * velocidadeNormalizada - .031 * velocidadeNormalizada ** 2);
  c.angulo = diferencaAngularMicro(c.angulo + giro * (areia ? .88 : asfalto ? 1 : .76), 0);
  const fx = Math.cos(c.angulo), fy = Math.sin(c.angulo);
  const lateral = c.vx * -fy + c.vy * fx;
  const aderencia = areia ? .124 + .018 * nivel(up?.aderencia) : asfalto ? (freio > .05 ? .19 : .20) + .025 * nivel(up?.aderencia) : .08;
  const max = areia ? .007 : asfalto ? (c.impulsionando ? .0132 : .0106) * (1 + .035 * nivel(up?.motor)) : .0037;
  const frente = limitar((c.vx * fx + c.vy * fy) * (areia ? .973 : asfalto ? .985 : .88)
    + acelerador * (c.impulsionando ? .00042 : .00026) * (1 + (asfalto ? .05 * nivel(up?.motor) : 0)) - freio * .00065, 0, max);
  const derrapagem = Math.abs(lateral) > 1e-7 ? lateral * (1 - aderencia) : 0;
  c.vx = frente * fx - derrapagem * fy;
  c.vy = frente * fy + derrapagem * fx;
  const nx = c.x + c.vx, ny = c.y + c.vy;
  c.x = limitar(nx, .035, .965);
  c.y = limitar(ny, .035, .965);
  c.impacto = Math.max(0, c.impacto - 1);
  if (c.x !== nx || c.y !== ny) { c.vx *= .28; c.vy *= .28; c.impacto = 12; }
  c.asfalto = Math.abs(desvioPistaMicro(pista, c.x, c.y)) <= MICRO_MEIA_PISTA;
}

function contato(a: CarroMicro, b: CarroMicro) {
  const distancia = Math.hypot(b.x - a.x, b.y - a.y);
  if (distancia >= .033) return;
  // Coincidências exatas (inclusive após reconexão) não podem deixar dois carros fundidos.
  // Usa a mesma normal em todos os replays; a resposta usual continua inalterada.
  if (distancia > .00001) {
    const f = (.033 - distancia) * .5 / distancia, dx = (b.x - a.x) * f, dy = (b.y - a.y) * f;
    a.x = limitar(a.x - dx, .035, .965); a.y = limitar(a.y - dy, .035, .965);
    b.x = limitar(b.x + dx, .035, .965); b.y = limitar(b.y + dy, .035, .965);
  } else {
    // Separar sobre o próprio raio mantém o ângulo e não fabrica uma passagem pelo gate.
    const f = (.033 - distancia) * .5, fallback = (a.id * 3 + b.id * 5) * TAU / 8;
    for (const [c, sinal] of [[a, -1], [b, 1]] as const) {
      const x = c.x - .5, y = c.y - .5, r = Math.hypot(x, y);
      const theta = r > .00001 ? Math.atan2(y, x) : fallback;
      c.x = limitar(c.x + sinal * Math.cos(theta) * f, .035, .965);
      c.y = limitar(c.y + sinal * Math.sin(theta) * f, .035, .965);
    }
  }
  if (a.impacto || b.impacto) return;
  a.vx *= .88; a.vy *= .88; b.vx *= .88; b.vy *= .88;
  a.impacto = b.impacto = 10;
}

function cruzou(c: CarroMicro, prev: CarroMicro, eixo: number, pista: PistaMicro) {
  const anterior = Math.atan2(prev.y - .5, prev.x - .5);
  if (!(diferencaAngularMicro(anterior, eixo) < 0
    && diferencaAngularMicro(Math.atan2(c.y - .5, c.x - .5), eixo) >= 0)) return false;
  // Checa o ponto REAL em que o segmento cruzou a linha do gate, não apenas
  // a posição final: entrar no asfalto depois da linha não concede checkpoint.
  const dx = c.x - prev.x, dy = c.y - prev.y, cos = Math.cos(eixo), sin = Math.sin(eixo);
  const den = cos * dy - sin * dx;
  if (!(den > 0)) return false;
  const t = -(cos * (prev.y - .5) - sin * (prev.x - .5)) / den;
  if (t < 0 || t > 1) return false;
  return Math.abs(desvioPistaMicro(pista, prev.x + t * dx, prev.y + t * dy)) <= MICRO_MEIA_PISTA;
}

export function progressoMicro(c: CarroMicro) {
  const a = Math.atan2(c.y - .5, c.x - .5);
  // A posição só vale dentro do setor que o piloto realmente conquistou.
  const ganho = diferencaAngularMicro(a, MICRO_LARGADA + (c.checkpoint - 1) * MICRO_SETOR);
  return c.checkpoint - 1 + limitar(ganho / MICRO_SETOR, -.48, .999);
}

export function classificacaoMicro(e: EstadoMicro) {
  return [...e.carros].sort((a, b) => progressoMicro(b) - progressoMicro(a) || a.id - b.id);
}

export function passoMicro(anterior: EstadoMicro, entradas: EntradaMicro[]): EstadoMicro {
  if (anterior.terminou) return anterior;
  const e = { ...anterior, passo: anterior.passo + 1, restante: Math.max(0, anterior.restante - 1), carros: anterior.carros.map(c => ({ ...c })) };
  e.carros.forEach(c => mover(c, c.bot ? botMicro(c, anterior) : entradas[c.id] ?? INPUT_NEUTRO, e.pista, c.id === 0 && !c.bot ? e.melhorias : undefined));
  for (let i = 0; i < e.carros.length; i++) for (let j = i + 1; j < e.carros.length; j++) contato(e.carros[i], e.carros[j]);

  const concluintes: CarroMicro[] = [];
  for (const c of e.carros) {
    const prev = anterior.carros[c.id];
    const a = Math.atan2(prev.y - .5, prev.x - .5), b = Math.atan2(c.y - .5, c.x - .5);
    const delta = diferencaAngularMicro(b, a);
    c.asfalto = Math.abs(desvioPistaMicro(e.pista, c.x, c.y)) <= MICRO_MEIA_PISTA;
    if (c.asfalto && delta > 0 && delta < .16) {
      if (c.inicioVolta < 0 && cruzou(c, prev, MICRO_LARGADA, e.pista)) c.inicioVolta = e.passo;
      if (cruzou(c, prev, MICRO_LARGADA + c.checkpoint * MICRO_SETOR, e.pista)) {
        if (c.checkpoint % 4 === 0) {
          c.voltas++;
          if (c.inicioVolta >= 0) {
            const t = e.passo - c.inicioVolta;
            c.melhorVolta = Math.min(t, c.melhorVolta ?? t);
          }
          c.inicioVolta = e.passo;
          if (e.modo === "voltas" && c.voltas >= MICRO_VOLTAS) concluintes.push(c);
        }
        c.checkpoint++;
      }
    }
    c.pontos = 25 * (c.checkpoint - 1);
  }
  if (concluintes.length || e.restante === 0) {
    e.terminou = true;
    const ordem = classificacaoMicro(e);
    e.vencedor = concluintes.length ? ordem.find(c => concluintes.includes(c))?.id ?? null
      : (e.carros.length > 1 || e.modo === "copa" && e.carros[0].voltas > 0) ? ordem[0]?.id ?? null : null;
  }
  return e;
}

export function entradaMicro(d: Direcao | null, x: number | undefined, y: number | undefined, a: boolean, b = false): EntradaMicro {
  return { x: x ?? (d === "direita" ? 1 : d === "esquerda" ? -1 : 0), y: b ? 1 : y ?? (d === "baixo" ? 1 : d === "cima" ? -1 : 0), turbo: a };
}
