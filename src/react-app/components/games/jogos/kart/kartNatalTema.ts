import * as THREE from "three";
import { criarRuido } from "../../../../utils/games/ruido.ts";
import { LARGURA_PISTA, PISTAS_KART_IDS, pistaDe, type PistaKart } from "../../../../utils/games/kartNatalPistas.ts";
import type { ItemKart } from "../../../../utils/games/kartNatalEstado.ts";
type Decoracao = "pinheiros" | "cactos" | "torres" | "coqueiros" | "pinheirosNeve" | "rochasLava" | "pirulitos" | "cristais";
export interface TemaPista {
  nome: string;
  /** Céu: topo, meio e horizonte. */
  ceu: [string, string, string];
  sol: string; luz: number; ambiente: [number, number];
  chao: [string, string]; asfalto: string; montanha: string; neveNoTopo: boolean;
  /** Água (ou lava) nas baixadas. */
  liquido: { cor: string; brilho: number } | null;
  decoracao: Decoracao; barreira: [string, string, string]; noite: boolean; estrelas: boolean;
}

export const PISTAS_KART: Record<PistaKart, TemaPista> = {
  verde: { nome: "Circuito do Lago", ceu: ["#1e2b52", "#e88a5a", "#fbd3a0"], sol: "#ffb27a", luz: 1.6, ambiente: [0xffe2c4, 0x3b4a2a], chao: ["#3f6212", "#6b8e23"], asfalto: "#2f3238", montanha: "#4b5563", neveNoTopo: true, liquido: { cor: "#1e4d7a", brilho: 0.05 }, decoracao: "pinheiros", barreira: ["#0d9488", "#f97316", "#f1f5f9"], noite: false, estrelas: false },
  deserto: { nome: "Cânion do Deserto", ceu: ["#6b2410", "#f08a3c", "#fde3a7"], sol: "#ffd08a", luz: 1.7, ambiente: [0xffe4c4, 0x6b3410], chao: ["#b45309", "#e0a040"], asfalto: "#4a3f37", montanha: "#9a3412", neveNoTopo: false, liquido: null, decoracao: "cactos", barreira: ["#dc2626", "#f8fafc", "#facc15"], noite: false, estrelas: false },
  neon: { nome: "Cidade Neon", ceu: ["#05010f", "#1a0f45", "#5b21b6"], sol: "#a5b4fc", luz: 0.8, ambiente: [0x8b5cf6, 0x0b0820], chao: ["#0f0a2e", "#1e1b4b"], asfalto: "#16161d", montanha: "#2e1065", neveNoTopo: false, liquido: { cor: "#0e7490", brilho: 0.6 }, decoracao: "torres", barreira: ["#22d3ee", "#d946ef", "#0f172a"], noite: true, estrelas: true },
  praia: { nome: "Praia Tropical", ceu: ["#0369a1", "#38bdf8", "#e0f7ff"], sol: "#fff7d6", luz: 1.8, ambiente: [0xffffff, 0x8a7a3a], chao: ["#e6c56a", "#f5e1a0"], asfalto: "#3a3d44", montanha: "#166534", neveNoTopo: false, liquido: { cor: "#06b6d4", brilho: 0.15 }, decoracao: "coqueiros", barreira: ["#f97316", "#f8fafc", "#06b6d4"], noite: false, estrelas: false },
  neve: { nome: "Pico Nevado", ceu: ["#1e3a8a", "#8fb8f0", "#eef4fb"], sol: "#ffffff", luz: 1.5, ambiente: [0xeaf2ff, 0x9aa8bb], chao: ["#dfe7f1", "#f8fafc"], asfalto: "#363c48", montanha: "#5b6b80", neveNoTopo: true, liquido: { cor: "#7dd3fc", brilho: 0.1 }, decoracao: "pinheirosNeve", barreira: ["#2563eb", "#f8fafc", "#dc2626"], noite: false, estrelas: false },
  vulcao: { nome: "Vulcão", ceu: ["#120504", "#5c1a0c", "#e2551a"], sol: "#ff8a4c", luz: 1.1, ambiente: [0xff9a6a, 0x1c0a05], chao: ["#1c1917", "#3f3a36"], asfalto: "#231f1f", montanha: "#292524", neveNoTopo: false, liquido: { cor: "#f97316", brilho: 1.6 }, decoracao: "rochasLava", barreira: ["#f97316", "#1c1917", "#facc15"], noite: true, estrelas: false },
  doces: { nome: "Vale dos Doces", ceu: ["#c0266d", "#f7a8cf", "#fff0f7"], sol: "#fff1f8", luz: 1.6, ambiente: [0xfff0f6, 0xb05c8a], chao: ["#f0abfc", "#fbcfe8"], asfalto: "#5b3a29", montanha: "#c084fc", neveNoTopo: true, liquido: { cor: "#f472b6", brilho: 0.2 }, decoracao: "pirulitos", barreira: ["#ec4899", "#f8fafc", "#a3e635"], noite: false, estrelas: false },
  espaco: { nome: "Anel Orbital", ceu: ["#000000", "#070b1f", "#1b1747"], sol: "#c7d2fe", luz: 1.0, ambiente: [0x9aa5ff, 0x0b0b1a], chao: ["#30343c", "#4b5059"], asfalto: "#0f1421", montanha: "#3f4450", neveNoTopo: false, liquido: null, decoracao: "cristais", barreira: ["#a78bfa", "#22d3ee", "#0f172a"], noite: true, estrelas: true },
};
/** Uma linha sobre cada pista, mostrada no cartão do menu. */
export const DESCRICAO_PISTA: Record<PistaKart, string> = {
  verde: "Clássica: looping, salto no lago, lama e ovelhas", deserto: "Dunas enormes, cânion largo e pedras rolando",
  neon: "Esquinas, duas paredes, lasers e muito turbo", praia: "Ondas pra pular, caranguejos e jatos d'água",
  neve: "Zigue-zague morro abaixo, gelo e bolas de neve", vulcao: "Salto na lava, beiradas de fogo e gêiseres",
  doces: "Cinco trampolins, chocolate e pirulitos", espaco: "Gravidade baixa, fosso gigante e asteroides",
};

/** Miniatura da pista para o menu: céu do tema, traçado com zebra, looping e linha de chegada, vistos de cima. */
export function miniaturaPista(id: PistaKart) {
  const c = document.createElement("canvas");
  c.width = 320; c.height = 200;
  const g = c.getContext("2d")!, tema = PISTAS_KART[id], P = pistaDe(id);
  const fundo = g.createLinearGradient(0, 0, 0, 200);
  fundo.addColorStop(0, tema.ceu[1]); fundo.addColorStop(1, tema.chao[0]);
  g.fillStyle = fundo; g.fillRect(0, 0, 320, 200);
  const xs = P.pontos.map(p => p.x), zs = P.pontos.map(p => p.z);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  const esc = Math.min(280 / (x1 - x0), 160 / (z1 - z0)), ox = 160 - ((x0 + x1) / 2) * esc, oz = 100 - ((z0 + z1) / 2) * esc;
  const caminho = () => { g.beginPath(); P.pontos.forEach((p, i) => (i ? g.lineTo(p.x * esc + ox, p.z * esc + oz) : g.moveTo(p.x * esc + ox, p.z * esc + oz))); g.closePath(); };
  g.lineJoin = "round";
  caminho(); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = LARGURA_PISTA * esc + 10; g.stroke();
  caminho(); g.strokeStyle = "#f8fafc"; g.lineWidth = LARGURA_PISTA * esc + 4; g.setLineDash([6, 6]); g.stroke();
  caminho(); g.strokeStyle = "#dc2626"; g.lineDashOffset = 6; g.stroke(); g.setLineDash([]);
  caminho(); g.strokeStyle = tema.asfalto; g.lineWidth = LARGURA_PISTA * esc; g.stroke();
  const marca = (i: number, cor: string) => { const p = P.pontos[i]; g.fillStyle = cor; g.beginPath(); g.arc(p.x * esc + ox, p.z * esc + oz, 5, 0, Math.PI * 2); g.fill(); };
  if (P.looping) marca(P.looping.ini, tema.barreira[0]);
  if (P.rampa) marca(P.rampa.ini, "#facc15");
  // Armadilhas: poças em faixa colorida, obstáculos e gêiseres em pontinhos.
  for (const a of P.armadilhas) {
    if (a.tipo === "poca") {
      g.strokeStyle = a.efeito === "gelo" ? "#bae6fd" : a.efeito === "lava" ? "#f97316" : "#78350f"; g.lineWidth = Math.max(2, a.meia * esc * 1.4);
      g.beginPath();
      for (let k = a.ini; k <= a.fim; k++) { const q = P.pontos[k % P.pontos.length], t = P.tangentes[k % P.pontos.length], x = (q.x - Math.sin(t) * a.lado) * esc + ox, z = (q.z + Math.cos(t) * a.lado) * esc + oz; if (k === a.ini) g.moveTo(x, z); else g.lineTo(x, z); }
      g.stroke();
    } else marca(a.idx, a.tipo === "geiser" ? "#22d3ee" : "#f8fafc");
  }
  const p0 = P.pontos[0], t0 = P.tangentes[0];
  g.save(); g.translate(p0.x * esc + ox, p0.z * esc + oz); g.rotate(t0);
  for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? "#111" : "#fff"; g.fillRect(-2, -LARGURA_PISTA * esc / 2 + (k * LARGURA_PISTA * esc) / 4, 4, (LARGURA_PISTA * esc) / 4); }
  g.restore();
  return c.toDataURL("image/png");
}

export const ICONE_ITEM: Record<ItemKart, string> = {
  turbo: "⚡", turboTriplo: "⚡", missil: "🚀", bomba: "💣", oleo: "🛢", caixaFalsa: "❗", escudo: "🛡", raio: "🌩", fantasma: "👻",
};
export const NOME_ITEM: Record<ItemKart, string> = {
  turbo: "Turbo", turboTriplo: "Turbo triplo", missil: "Míssil", bomba: "Bomba", oleo: "Óleo", caixaFalsa: "Caixa falsa", escudo: "Escudo", raio: "Raio", fantasma: "Fantasma",
};
export const COR_ITEM: Record<ItemKart, string> = {
  turbo: "#f97316", turboTriplo: "#fb923c", missil: "#ef4444", bomba: "#a855f7", oleo: "#64748b", caixaFalsa: "#dc2626", escudo: "#38bdf8", raio: "#facc15", fantasma: "#e2e8f0",
};

/** Face da caixa de item: degradê arco-íris com "?" (ou "!" vermelho na caixa falsa), desenhada em código. */
export function texturaCaixa(falsa: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 128, 128);
  if (falsa) { grad.addColorStop(0, "#7f1d1d"); grad.addColorStop(1, "#ef4444"); }
  else ["#f472b6", "#facc15", "#4ade80", "#38bdf8", "#a78bfa"].forEach((cor, i) => grad.addColorStop(i / 4, cor));
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 10; g.strokeRect(5, 5, 118, 118);
  g.fillStyle = "#ffffff"; g.font = "900 86px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 8; g.fillText(falsa ? "!" : "?", 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export const COR_DRIFT = ["#ffffff", "#38bdf8", "#fb923c", "#c084fc"];
export const suave = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const saida = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
export const vaiVem = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };

/** Asfalto gerado em código com FastNoiseLite: granulado, remendos e pontos claros, sem imagem. Repete sem emenda. */
export function texturaAsfalto(cor: string, semente: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!, img = g.createImageData(256, 256);
  // Os bytes do Canvas sao sRGB; nao gravar canais lineares em uma textura sRGB.
  const base = new THREE.Color(cor).convertLinearToSRGB(), grao = criarRuido(semente, 0.35, 2), mancha = criarRuido(semente + 7, 0.04, 3);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    // Amostra num toro (dois círculos) para a textura emendar nas bordas.
    const a = (x / 256) * Math.PI * 2, b = (y / 256) * Math.PI * 2;
    const u = Math.cos(a) * 40 + Math.cos(b) * 13, w = Math.sin(a) * 40 + Math.sin(b) * 13;
    const v = 1 + grao(u * 1.7, w * 1.7 + Math.sin(b) * 9) * 0.13 + mancha(u, w) * 0.12;
    const k = (y * 256 + x) * 4, ponto = grao(x * 3.1 + 500, y * 2.7) > 0.8 ? 1.4 : 1;
    img.data[k] = Math.min(255, base.r * 255 * v * ponto); img.data[k + 1] = Math.min(255, base.g * 255 * v * ponto); img.data[k + 2] = Math.min(255, base.b * 255 * v * ponto); img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/**
 * Motor do Nord Kart Deluxe (three.js): pistas temáticas em 3D (relevo, looping, parede inclinada, trampolins, rampa
 * com fosso, faixas de turbo, túnel, barreiras e bandeirolas), karts procedurais no estilo da capa com piloto de
 * capacete, tela dividida por pessoa e garagem (kart e pista) antes da largada.
 */
/** Pista "aleatoria": o menu já abre na opção Aleatória. "aleatoria:copa": sorteia direto, sem menu (a Copa é sempre aleatória). */
export const PISTA_ALEATORIA = "aleatoria";
export const PISTA_ALEATORIA_COPA = "aleatoria:copa";
export const sortearPista = (): PistaKart => PISTAS_KART_IDS[Math.floor(Math.random() * PISTAS_KART_IDS.length)];

/** Miniatura da opção Aleatória: um "?" grande sobre as cores das pistas. */
export function miniaturaAleatoria() {
  const c = document.createElement("canvas");
  c.width = 320; c.height = 200;
  const g = c.getContext("2d")!;
  PISTAS_KART_IDS.forEach((id, i) => { g.fillStyle = PISTAS_KART[id].barreira[0]; g.fillRect(i * 40, 0, 40, 200); });
  g.fillStyle = "rgba(15,23,42,.55)"; g.fillRect(0, 0, 320, 200);
  g.font = "900 120px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#0008"; g.fillText("?", 164, 108); g.fillStyle = "#fff"; g.fillText("?", 160, 102);
  return c.toDataURL("image/png");
}
