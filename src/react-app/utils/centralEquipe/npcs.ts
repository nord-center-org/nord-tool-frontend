import { ESCRITORIO } from "./escritorio.ts";

export type Ponto = Readonly<{ x: number; y: number; atras?: true }>;
export type AcaoNpc = "sentado" | "levantando" | "andando" | "conversando" | "observando" | "sentando";
export type RoteiroNpc = Readonly<{ pontos: readonly Ponto[]; paradouro: "bancada" | "colega"; espera: number }>;
export type QuadroNpc = Readonly<{ ponto: Ponto; acao: AcaoNpc; lado: "esquerda" | "direita"; linha: number; quadro: number }>;

const estacao = { x: 1495, y: 618, atras: true } as const;
// Centros dos corredores, em pixels da imagem oficial. O primeiro trecho
// fica atrás da bancada; os seguintes contornam a cadeira e a mesa.
const saida = [
  estacao,
  { x: 1535, y: 584, atras: true },
  { x: 1572, y: 566, atras: true },
  { x: 1622, y: 582, atras: true },
  { x: 1677, y: 620, atras: true },
  { x: 1728, y: 691 },
  { x: 1701, y: 754 },
  { x: 1620, y: 802 },
  { x: 1519, y: 831 },
] as const satisfies readonly Ponto[];
const destinos = [
  { paradouro: "colega", pontos: [...saida, { x: 1472, y: 819 }] },
  { paradouro: "bancada", pontos: [...saida, { x: 1435, y: 854 }, { x: 1340, y: 892 }] },
] as const;

export function escolherRoteiroNpc(aleatorio: number, anterior?: RoteiroNpc["paradouro"]): RoteiroNpc {
  const preferido = aleatorio < .64 ? 0 : 1;
  const escolha = anterior === destinos[preferido].paradouro ? 1 - preferido : preferido;
  return { ...destinos[escolha], espera: 4500 + Math.min(1, Math.max(0, aleatorio)) * 3500 };
}

const VELOCIDADE = 87; // pixels da arte por segundo, não depende do zoom
const TRANSICAO = 620;
const PARADA = 3400;
const distancia = (a: Ponto, b: Ponto) => Math.hypot(a.x - b.x, a.y - b.y);
const comprimento = (rota: readonly Ponto[]) => rota.slice(1).reduce((total, p, i) => total + distancia(rota[i], p), 0);
const duracaoDeIda = (rota: RoteiroNpc) => comprimento(rota.pontos) / VELOCIDADE * 1000;

export function duracaoNpc(rota: RoteiroNpc) {
  return rota.espera + TRANSICAO * 2 + duracaoDeIda(rota) * 2 + PARADA;
}

function passo(rota: readonly Ponto[], distanciaTotal: number) {
  let faltam = Math.max(0, distanciaTotal);
  for (let i = 1; i < rota.length; i++) {
    const a = rota[i - 1], b = rota[i];
    const d = distancia(a, b);
    if (faltam <= d || i === rota.length - 1) {
      const t = d > 0 ? Math.min(faltam / d, 1) : 1;
      return { ponto: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t,
        ...(a.atras && b.atras ? { atras: true as const } : {}) },
        lado: b.x < a.x ? "esquerda" as const : "direita" as const };
    }
    faltam -= d;
  }
  return { ponto: rota[0], lado: "direita" as const };
}

export function quadroNpc(rota: RoteiroNpc, milissegundos: number): QuadroNpc {
  const t = Math.max(0, milissegundos) - rota.espera;
  const ida = duracaoDeIda(rota);
  if (t < 0 || t >= TRANSICAO * 2 + ida * 2 + PARADA) {
    return { ponto: rota.pontos[0], acao: "sentado", lado: "direita", linha: 0, quadro: 0 };
  }
  if (t < TRANSICAO || t >= TRANSICAO + ida * 2 + PARADA) {
    const sentando = t >= TRANSICAO;
    const etapa = sentando ? t - TRANSICAO - ida * 2 - PARADA : t;
    return { ponto: rota.pontos[0], acao: sentando ? "sentando" : "levantando", lado: "direita",
      linha: 4, quadro: sentando ? (etapa < 300 ? 1 : 0) : (etapa < 300 ? 0 : 1) };
  }
  const u = t - TRANSICAO;
  if (u >= ida && u < ida + PARADA) {
    const conversa = rota.paradouro === "colega";
    return { ponto: rota.pontos[rota.pontos.length - 1], acao: conversa ? "conversando" : "observando",
      lado: "esquerda", linha: conversa ? 3 : 8, quadro: Math.floor((u - ida) / (conversa ? 350 : 290)) % (conversa ? 4 : 6) };
  }
  const voltando = u >= ida + PARADA;
  const progresso = (voltando ? u - ida - PARADA : u) * VELOCIDADE / 1000;
  const deslocamento = passo(voltando ? [...rota.pontos].reverse() : rota.pontos, progresso);
  return { ...deslocamento, acao: "andando", linha: deslocamento.lado === "direita" ? 1 : 2,
    quadro: Math.floor(progresso / 9) % 8 };
}

export function posicaoNpc(ponto: Ponto) {
  return { left: `${100 * ponto.x / ESCRITORIO.largura}%`, top: `${100 * ponto.y / ESCRITORIO.altura}%` };
}
