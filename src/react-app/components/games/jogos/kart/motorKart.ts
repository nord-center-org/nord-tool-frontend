import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import * as THREE from "three";
import type { Entrada } from "@/react-app/utils/games/bombas";
import {
  DESEMPENHO_KART, ITENS_KART, LARGURA_PISTA, RAIO_EXPLOSAO, LARGURA_RAMPA, PISTAS_KART_IDS, RAIO_ARENA, VOLTAS, alturaMissil, estadoGeiser, posicaoMovel, type Armadilha, chaoEm, classificacao, escolherModeloKart,
  novaPartidaKart, passoKart, pistaDe, pontoDoLooping, pontosKart, projetar,
  type EstadoKart, type EventoKart, type ItemKart, type ModoKart, type Pista, type PistaKart,
} from "@/react-app/utils/games/kart";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import { criarRuido } from "@/react-app/utils/games/ruido";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { som } from "../../audio/sintetizador";
import { CORES_JOGADORES } from "../../central/sprites";
import { criarTelaDividida, type ExtraTela } from "../../comum/telaDividida3d";
import { MODELOS_KART, ceuDegrade, criarFabricaKarts, texturaFaixa, texturaXadrez, type ModeloKart } from "./modelosKart";

type Decoracao = "pinheiros" | "cactos" | "torres" | "coqueiros" | "pinheirosNeve" | "rochasLava" | "pirulitos" | "cristais";
interface TemaPista {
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
const COR_ITEM: Record<ItemKart, string> = {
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
const COR_DRIFT = ["#ffffff", "#38bdf8", "#fb923c", "#c084fc"];
const suave = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const saida = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
const vaiVem = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };

/** Asfalto gerado em código com FastNoiseLite: granulado, remendos e pontos claros, sem imagem. Repete sem emenda. */
function texturaAsfalto(cor: string, semente: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!, img = g.createImageData(256, 256);
  const base = new THREE.Color(cor), grao = criarRuido(semente, 0.35, 2), mancha = criarRuido(semente + 7, 0.04, 3);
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
const sortearPista = (): PistaKart => PISTAS_KART_IDS[Math.floor(Math.random() * PISTAS_KART_IDS.length)];

/** Miniatura da opção Aleatória: um "?" grande sobre as cores das pistas. */
function miniaturaAleatoria() {
  const c = document.createElement("canvas");
  c.width = 320; c.height = 200;
  const g = c.getContext("2d")!;
  PISTAS_KART_IDS.forEach((id, i) => { g.fillStyle = PISTAS_KART[id].barreira[0]; g.fillRect(i * 40, 0, 40, 200); });
  g.fillStyle = "rgba(15,23,42,.55)"; g.fillRect(0, 0, 320, 200);
  g.font = "900 120px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#0008"; g.fillText("?", 164, 108); g.fillStyle = "#fff"; g.fillText("?", 160, 102);
  return c.toDataURL("image/png");
}

export function criarMotorKart(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoKart, pistaPedida: string, ganchos: GanchosMotor): MotorJogo {
  const sorteada = pistaPedida === PISTA_ALEATORIA || pistaPedida === PISTA_ALEATORIA_COPA || !PISTAS_KART_IDS.includes(pistaPedida as PistaKart);
  const naCopa = pistaPedida === PISTA_ALEATORIA_COPA;
  const pistaInicial: PistaKart = sorteada ? sortearPista() : pistaPedida as PistaKart;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.setAttribute("aria-label", "Pista do Nord Kart");
  caixa.appendChild(renderer.domElement);
  const cena = new THREE.Scene();
  const descartaveis: { dispose(): void }[] = [];
  const guardar = <T extends { dispose(): void }>(x: T) => { descartaveis.push(x); return x; };

  // ------------------------------------------------------------ cenário (refeito ao trocar de pista)
  const grupoPista = new THREE.Group();
  cena.add(grupoPista);
  let descartaveisPista: { dispose(): void }[] = [];
  const daPista = <T extends { dispose(): void }>(x: T) => { descartaveisPista.push(x); return x; };
  let pistaAtual: PistaKart = pistaInicial, pistaMontada: PistaKart | null = null;
  let P: Pista = pistaDe(pistaAtual), N = P.pontos.length;
  let centro = new THREE.Vector3(), extensao = RAIO_ARENA * 2;
  const faixas: THREE.Texture[] = [];
  const bandeiras: THREE.Object3D[] = [];
  let liquido: THREE.Mesh | null = null;
  /** Armadilhas animadas: obstáculos que andam, gêiseres e o brilho da lava. */
  const moveis: { obj: THREE.Object3D; a: Extract<Armadilha, { tipo: "movel" }>; gira: number }[] = [];
  const geiseres: { coluna: THREE.Mesh; bolhas: THREE.Mesh; a: Extract<Armadilha, { tipo: "geiser" }>; x: number; z: number; y: number }[] = [];
  const brilhos: THREE.MeshStandardMaterial[] = [];
  const geoUm = guardar(new THREE.BoxGeometry(1, 1, 1));

  const maisPerto = (x: number, z: number) => {
    let melhor = 0, md = Infinity;
    for (let i = 0; i < N; i++) { const p = P.pontos[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < md) { md = d; melhor = i; } }
    return { i: melhor, d: Math.sqrt(md) };
  };
  const noFosso = (i: number) => !!P.rampa && i >= P.rampa.buraco0 && i < P.rampa.buraco1;

  function montarCenario(id: PistaKart) {
    grupoPista.clear();
    descartaveisPista.forEach(d => d.dispose());
    descartaveisPista = [];
    faixas.length = 0; bandeiras.length = 0; liquido = null; moveis.length = 0; geiseres.length = 0; brilhos.length = 0;
    pistaAtual = id; pistaMontada = id;
    P = pistaDe(id); N = P.pontos.length;
    const tema = PISTAS_KART[id];
    let semente = 7 + PISTAS_KART_IDS.indexOf(id) * 131;
    const aleat = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
    const add = (...o: THREE.Object3D[]) => grupoPista.add(...o);

    // Céu, névoa, luzes e estrelas.
    cena.background = new THREE.Color(tema.ceu[2]);
    cena.fog = new THREE.Fog(tema.ceu[2], 140, 520);
    add(ceuDegrade(tema.ceu, 700, daPista));
    add(new THREE.HemisphereLight(tema.ambiente[0], tema.ambiente[1], tema.noite ? 1.8 : 1.2));
    const sol = new THREE.DirectionalLight(tema.sol, tema.luz);
    sol.position.set(-60, 45, -80);
    // Luz de preenchimento do lado oposto ao sol: o kart visto pela câmera de perseguição não fica em silhueta.
    const preenche = new THREE.DirectionalLight(tema.noite ? "#c7d2fe" : "#fff4e6", tema.noite ? 1.3 : 0.9);
    preenche.position.set(50, 60, 70);
    add(sol, preenche);
    if (tema.estrelas) {
      const pos: number[] = [];
      for (let k = 0; k < 900; k++) { const a = aleat() * Math.PI * 2, b = aleat() * 0.45 + 0.08, r = 600; pos.push(Math.cos(a) * Math.cos(b * Math.PI) * r, Math.sin(b * Math.PI) * r, Math.sin(a) * Math.cos(b * Math.PI) * r); }
      const g = daPista(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      add(new THREE.Points(g, daPista(new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false }))));
    }

    if (modo !== "gp") {
      centro = new THREE.Vector3(); extensao = RAIO_ARENA * 2.4;
      const chao = new THREE.Mesh(daPista(new THREE.CircleGeometry(160, 48)), daPista(new THREE.MeshStandardMaterial({ color: tema.chao[0], roughness: 1 })));
      chao.rotation.x = -Math.PI / 2;
      const tex = daPista(texturaAsfalto(tema.asfalto, 11)); tex.repeat.set(6, 6);
      const piso = new THREE.Mesh(daPista(new THREE.CircleGeometry(RAIO_ARENA, 64)), daPista(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 })));
      piso.rotation.x = -Math.PI / 2; piso.position.y = 0.03;
      add(chao, piso);
      for (let k = 0; k < 48; k++) {
        const a = (k / 48) * Math.PI * 2, m = new THREE.Mesh(geoUm, daPista(new THREE.MeshStandardMaterial({ color: tema.barreira[k % 3], roughness: 0.5, emissive: tema.noite ? tema.barreira[k % 3] : "#000000", emissiveIntensity: tema.noite ? 0.4 : 0 })));
        m.scale.set(0.5, 1, (Math.PI * 2 * RAIO_ARENA) / 48); m.position.set(Math.cos(a) * (RAIO_ARENA + 0.4), 0.5, Math.sin(a) * (RAIO_ARENA + 0.4)); m.rotation.y = -a;
        add(m);
      }
      return;
    }

    const xs = P.pontos.map(p => p.x), zs = P.pontos.map(p => p.z);
    const [minX, maxX, minZ, maxZ] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    centro = new THREE.Vector3((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
    extensao = Math.max(maxX - minX, maxZ - minZ) + 20;
    const meia = LARGURA_PISTA / 2;

    // Terreno: acompanha a pista perto dela; longe, morros e baixadas de ruído (com água ou lava); cânion no fosso.
    const morro = criarRuido(semente, 0.012, 4), detalhe = criarRuido(semente + 3, 0.09, 2);
    const alturaTerreno = (x: number, z: number) => {
      const { i, d } = maisPerto(x, z);
      if (noFosso(i) && d < 26) return -14 * (1 - suave(20, 26, d));
      const perto = P.alturas[i] * (1 - suave(5.5, 28, d)) - (d < 5.6 ? 0.25 : 0);
      const longe = morro(x, z) * 9 + 1.5;
      return perto * (1 - suave(14, 45, d)) + longe * suave(14, 45, d) * suave(10, 30, d);
    };
    const lado = extensao + 200, seg = 170;
    const geoTerreno = daPista(new THREE.PlaneGeometry(lado, lado, seg, seg));
    geoTerreno.rotateX(-Math.PI / 2);
    geoTerreno.translate(centro.x, 0, centro.z);
    const pos = geoTerreno.attributes.position as THREE.BufferAttribute;
    const cores = new Float32Array(pos.count * 3);
    const c1 = new THREE.Color(tema.chao[0]), c2 = new THREE.Color(tema.chao[1]), pedra = new THREE.Color(tema.montanha), branca = new THREE.Color("#f8fafc"), cor = new THREE.Color();
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k), z = pos.getZ(k), y = alturaTerreno(x, z);
      pos.setY(k, y);
      cor.copy(c1).lerp(c2, detalhe(x, z) * 0.5 + 0.5);
      if (y < -1) cor.lerp(pedra, Math.min(1, -y / 6));
      if (y > 6) cor.lerp(tema.neveNoTopo ? branca : pedra, Math.min(1, (y - 6) / 4));
      cores.set([cor.r, cor.g, cor.b], k * 3);
    }
    geoTerreno.setAttribute("color", new THREE.BufferAttribute(cores, 3));
    geoTerreno.computeVertexNormals();
    add(new THREE.Mesh(geoTerreno, daPista(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }))));
    if (tema.liquido) {
      liquido = new THREE.Mesh(daPista(new THREE.PlaneGeometry(lado, lado)), daPista(new THREE.MeshStandardMaterial({ color: tema.liquido.cor, roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.88, emissive: tema.liquido.cor, emissiveIntensity: tema.liquido.brilho })));
      liquido.rotation.x = -Math.PI / 2; liquido.position.set(centro.x, -1.6, centro.z);
      add(liquido);
    }

    // Montanhas no horizonte (cones irregulares; neve no topo quando o tema pede).
    const matMontanha = daPista(new THREE.MeshStandardMaterial({ color: tema.montanha, roughness: 1, flatShading: true }));
    const matNeve = daPista(new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.9, flatShading: true }));
    const rugas = criarRuido(semente + 9, 0.08, 2);
    for (let k = 0; k < 22; k++) {
      const a = (k / 22) * Math.PI * 2 + aleat() * 0.2, dist = extensao * 0.6 + 140 + aleat() * 80;
      const alt = 50 + aleat() * 70, raio = 35 + aleat() * 35;
      const g = daPista(new THREE.ConeGeometry(raio, alt, 9, 4));
      const pp = g.attributes.position as THREE.BufferAttribute;
      for (let v = 0; v < pp.count; v++) { const f = 1 + rugas(pp.getX(v) + k * 50, pp.getZ(v) + pp.getY(v)) * 0.25; if (pp.getY(v) < alt / 2 - 0.1) { pp.setX(v, pp.getX(v) * f); pp.setZ(v, pp.getZ(v) * f); } }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, matMontanha); m.position.set(centro.x + Math.cos(a) * dist, alt / 2 - 6, centro.z + Math.sin(a) * dist);
      add(m);
      if (tema.neveNoTopo) { const t = new THREE.Mesh(daPista(new THREE.ConeGeometry(raio * 0.32, alt * 0.32, 9)), matNeve); t.position.set(m.position.x, m.position.y + alt * 0.34, m.position.z); add(t); }
    }

    // Pista: fita com asfalto texturizado, relevo e parede inclinada (pela projeção das regras).
    const ponto = (i: number, l: number, y: number) => {
      const p = P.pontos[i], t = P.tangentes[i];
      return projetar(P, i, p.x - Math.sin(t) * l, p.z + Math.cos(t) * l, P.alturas[i] + y);
    };
    const fita = (de: number, ate: number, y: number, material: THREE.Material, cor?: (i: number) => THREE.Color, comUV = false) => {
      const v: number[] = [], c: number[] = [], uv: number[] = [], idx: number[] = [];
      let dist = 0;
      for (let i = 0; i < N; i++) {
        const a = ponto(i, de, y), b = ponto(i, ate, y);
        v.push(a.x, a.y, a.z, b.x, b.y, b.z);
        const k = cor ? cor(i) : new THREE.Color(1, 1, 1);
        c.push(k.r, k.g, k.b, k.r, k.g, k.b);
        if (i > 0) dist += Math.hypot(P.pontos[i].x - P.pontos[i - 1].x, P.pontos[i].z - P.pontos[i - 1].z);
        uv.push(0, dist / 7, 1, dist / 7);
        const j = i + 1;
        if (j >= N || noFosso(i) || noFosso(j) || (P.rampa && j === P.rampa.buraco0)) continue;
        idx.push(i * 2, i * 2 + 1, j * 2, i * 2 + 1, j * 2 + 1, j * 2);
      }
      // Fecha o circuito na largada.
      idx.push((N - 1) * 2, (N - 1) * 2 + 1, 0, (N - 1) * 2 + 1, 1, 0);
      const g = daPista(new THREE.BufferGeometry());
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
      if (comUV) g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return new THREE.Mesh(g, material);
    };
    const texAsfalto = daPista(texturaAsfalto(tema.asfalto, semente));
    const matAsfalto = daPista(new THREE.MeshStandardMaterial({ map: texAsfalto, vertexColors: true, roughness: tema.noite ? 0.35 : 0.5, metalness: 0.15, side: THREE.DoubleSide }));
    const amarelo = new THREE.Color("#facc15"), preto = new THREE.Color("#1f2937"), branco = new THREE.Color("#f8fafc"), vermelho = new THREE.Color("#dc2626"), neutro = new THREE.Color(1, 1, 1);
    const emSalto = (i: number) => (!!P.rampa && i >= P.rampa.ini - 5 && i <= P.rampa.ini) || P.trampolins.some(t => i >= t.ini - 4 && i <= t.ini);
    add(fita(meia, -meia, 0.05, matAsfalto, i => (emSalto(i) ? (i % 2 ? amarelo : preto) : neutro), true));
    const matCor = daPista(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }));
    const zebra = (i: number) => (Math.floor(i / 2) % 2 ? vermelho : branco);
    add(fita(meia + 1.1, meia, 0.08, matCor, zebra), fita(-meia, -meia - 1.1, 0.08, matCor, zebra));
    const corAsfalto = new THREE.Color(tema.asfalto);
    add(fita(0.12, -0.12, 0.07, matCor, i => (Math.floor(i / 3) % 2 ? branco : corAsfalto)));
    // Rampa do fosso, mais larga que a pista, e os paredões do cânion.
    if (P.rampa) {
      const v: number[] = [], c: number[] = [], idx: number[] = [], m = LARGURA_RAMPA / 2;
      for (let k = 0; k <= 6; k++) {
        const i = P.rampa.ini - 6 + k, a = ponto(i, m, 0.03), b = ponto(i, -m, 0.03), cc = k % 2 ? amarelo : preto;
        v.push(a.x, a.y, a.z, b.x, b.y, b.z); c.push(cc.r, cc.g, cc.b, cc.r, cc.g, cc.b);
        if (k < 6) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
      }
      const g = daPista(new THREE.BufferGeometry());
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
      add(new THREE.Mesh(g, matCor));
      const matParedao = daPista(new THREE.MeshStandardMaterial({ color: tema.montanha, roughness: 1 }));
      for (const i of [P.rampa.buraco0, P.rampa.buraco1]) {
        const p = P.pontos[i], h = P.alturas[i], m2 = new THREE.Mesh(geoUm, matParedao);
        m2.scale.set(0.8, h + 14, LARGURA_RAMPA + 2); m2.position.set(p.x, (h - 14) / 2, p.z); m2.rotation.y = -P.tangentes[i];
        add(m2);
      }
    }
    // Saia de concreto embaixo da parede inclinada (o lado de fora fica no alto).
    for (const parede of P.paredes) {
      const v: number[] = [], idx: number[] = [];
      let k = 0;
      for (let i = parede.ini; i <= parede.fim; i++) {
        const j = i % N, th = P.inclinacao[j], l = th < 0 ? -meia - 1.1 : meia + 1.1, a = ponto(j, l, 0.05);
        v.push(a.x, a.y, a.z, a.x, P.alturas[j] - 0.3, a.z);
        if (i < parede.fim) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
        k++;
      }
      const g = daPista(new THREE.BufferGeometry());
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
      add(new THREE.Mesh(g, daPista(new THREE.MeshStandardMaterial({ color: "#9ca3af", roughness: 0.9, side: THREE.DoubleSide }))));
    }

    // Looping: fita vertical, trilhos de neon e pilares.
    if (P.looping) {
      const L = P.looping, t0 = P.tangentes[L.ini], nx = -Math.sin(t0), nz = Math.cos(t0);
      const v: number[] = [], uv: number[] = [], idx: number[] = [], passos = 120, borda: THREE.Vector3[][] = [[], []];
      for (let k = 0; k <= passos; k++) {
        const q = pontoDoLooping(P, k / passos), larg = 3.9;
        v.push(q.x + nx * larg, q.y + 0.05, q.z + nz * larg, q.x - nx * larg, q.y + 0.05, q.z - nz * larg);
        uv.push(0, k / 6, 1, k / 6);
        borda[0].push(new THREE.Vector3(q.x + nx * (larg + 0.2), q.y + 0.5, q.z + nz * (larg + 0.2)));
        borda[1].push(new THREE.Vector3(q.x - nx * (larg + 0.2), q.y + 0.5, q.z - nz * (larg + 0.2)));
        if (k < passos) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
      }
      const g = daPista(new THREE.BufferGeometry());
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      add(new THREE.Mesh(g, daPista(new THREE.MeshStandardMaterial({ map: texAsfalto, roughness: 0.5, side: THREE.DoubleSide }))));
      const matTrilho = daPista(new THREE.MeshStandardMaterial({ color: tema.barreira[0], emissive: tema.barreira[0], emissiveIntensity: 0.7, metalness: 0.5 }));
      for (const b of borda) add(new THREE.Mesh(daPista(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b), 120, 0.2, 6)), matTrilho));
      const matPilar = daPista(new THREE.MeshStandardMaterial({ color: "#94a3b8", metalness: 0.7, roughness: 0.35 }));
      for (const u of [0.25, 0.75]) {
        const q = pontoDoLooping(P, u);
        for (const s of [1, -1]) { const pilar = new THREE.Mesh(geoUm, matPilar); pilar.scale.set(0.55, q.y - L.base + 1, 0.55); pilar.position.set(q.x + nx * 4.7 * s, L.base + (q.y - L.base) / 2, q.z + nz * 4.7 * s); add(pilar); }
      }
    }

    // Faixas de turbo.
    for (const f of P.turbos) {
      const tex = daPista(texturaFaixa(daPista));
      tex.repeat.set(Math.max(1, Math.round(f.meia)), 1.5);
      faixas.push(tex);
      const p = P.pontos[f.idx], t = P.tangentes[f.idx];
      const m = new THREE.Mesh(daPista(new THREE.PlaneGeometry(1, 1)), daPista(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.95 })));
      m.scale.set(f.meia * 2, 3.6, 1);
      m.rotation.order = "YXZ";
      m.rotation.set(-Math.PI / 2, -t - Math.PI / 2, 0);
      m.position.set(p.x - Math.sin(t) * f.lado, P.alturas[f.idx] + 0.11, p.z + Math.cos(t) * f.lado);
      add(m);
    }

    // Armadilhas: poças (lama, gelo, lava), obstáculos que atravessam a pista e gêiseres, com a cara de cada pista.
    {
      const corPoca = (ef: string) => ef === "gelo" ? { color: "#c7f0ff", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.8 }
        : ef === "lava" ? { color: "#ff5a1f", emissive: "#ff3d00", emissiveIntensity: 1.2, roughness: 0.6 }
          : id === "doces" ? { color: "#4a2412", roughness: 0.25 } : id === "deserto" ? { color: "#c9954a", roughness: 1 } : { color: "#5b3a1e", roughness: 0.9 };
      for (const a of P.armadilhas) {
        if (a.tipo === "poca") {
          const mat = daPista(new THREE.MeshStandardMaterial(corPoca(a.efeito)));
          if (a.efeito === "lava") brilhos.push(mat);
          const v: number[] = [], idx: number[] = [];
          const comp = a.fim - a.ini;
          for (let k = 0; k <= comp; k++) {
            const j = (a.ini + k) % N, borda = Math.sin((Math.PI * k) / comp) ** 0.35, mm = a.meia * (0.55 + 0.45 * borda);
            const p1 = ponto(j, a.lado - mm, 0.08), p2 = ponto(j, a.lado + mm, 0.08);
            v.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
            if (k < comp) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
          }
          const g = daPista(new THREE.BufferGeometry());
          g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
          add(new THREE.Mesh(g, mat));
        } else if (a.tipo === "movel") {
          const obj = new THREE.Group();
          const m = (cor: string, extra: THREE.MeshStandardMaterialParameters = {}) => daPista(new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...extra }));
          const peca = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(daPista(geo), mat); o.position.set(x, y, z); o.scale.set(sx, sy, sz); obj.add(o); return o; };
          let gira = 0;
          if (id === "verde") { // ovelha
            peca(new THREE.IcosahedronGeometry(0.8, 1), m("#f8fafc", { flatShading: true }), 0, 0.9, 0, 1.25, 0.9, 0.9);
            peca(new THREE.BoxGeometry(0.45, 0.45, 0.5), m("#1f2937"), 0.95, 1.1, 0);
            for (const [x, z] of [[0.5, 0.35], [0.5, -0.35], [-0.5, 0.35], [-0.5, -0.35]]) peca(new THREE.BoxGeometry(0.16, 0.5, 0.16), m("#1f2937"), x, 0.25, z);
          } else if (id === "deserto" || id === "vulcao") { // pedra rolando
            peca(new THREE.DodecahedronGeometry(a.raio, 0), m(id === "vulcao" ? "#3f2a22" : "#a16207", { flatShading: true }), 0, a.raio, 0); gira = 1;
          } else if (id === "neon") { // poste de laser
            peca(new THREE.CylinderGeometry(0.35, 0.5, 0.4, 12), m("#1e1b4b", { metalness: 0.6 }), 0, 0.2, 0);
            const raio = peca(new THREE.CylinderGeometry(0.16, 0.16, 4.2, 10), m("#f0abfc", { emissive: "#e879f9", emissiveIntensity: 2.2 }), 0, 2.3, 0);
            brilhos.push(raio.material as THREE.MeshStandardMaterial);
            peca(new THREE.SphereGeometry(0.4, 14, 10), m("#f5d0fe", { emissive: "#e879f9", emissiveIntensity: 2 }), 0, 4.5, 0);
          } else if (id === "praia") { // caranguejo
            peca(new THREE.SphereGeometry(0.7, 16, 10), m("#ef4444"), 0, 0.45, 0, 1.2, 0.5, 1);
            for (const sz of [1, -1]) { peca(new THREE.SphereGeometry(0.28, 10, 8), m("#dc2626"), 0.75, 0.5, 0.75 * sz, 1.3, 0.8, 0.8); peca(new THREE.SphereGeometry(0.1, 8, 6), m("#111827"), 0.45, 0.85, 0.2 * sz); }
          } else if (id === "neve") { // bola de neve
            peca(new THREE.IcosahedronGeometry(a.raio, 2), m("#f8fafc", { roughness: 0.9 }), 0, a.raio, 0); gira = 1;
          } else if (id === "doces") { // pirulito gigante
            peca(new THREE.CylinderGeometry(0.12, 0.12, 2.6, 8), m("#f5f5f4"), 0, 1.3, 0);
            const d = peca(new THREE.CylinderGeometry(1.05, 1.05, 0.25, 24), m("#ec4899", { emissive: "#be185d", emissiveIntensity: 0.3 }), 0, 2.9, 0); d.rotation.x = Math.PI / 2;
            const e2 = peca(new THREE.TorusGeometry(0.6, 0.12, 8, 20), m("#fde047"), 0, 2.9, 0.14); e2.rotation.y = 0;
          } else { // asteroide
            peca(new THREE.DodecahedronGeometry(a.raio, 1), m("#78716c", { flatShading: true }), 0, a.raio + 0.6, 0); gira = 2;
          }
          add(obj);
          moveis.push({ obj, a, gira });
        } else {
          const cor = id === "praia" ? "#7dd3fc" : id === "vulcao" ? "#fb923c" : id === "neon" ? "#22d3ee" : "#a78bfa";
          const q = ponto(a.idx, a.lado, 0);
          const base = new THREE.Mesh(daPista(new THREE.CylinderGeometry(1.3, 1.6, 0.25, 18)), daPista(new THREE.MeshStandardMaterial({ color: "#1f2937", roughness: 0.8 })));
          base.position.set(q.x, q.y + 0.1, q.z); add(base);
          const matCol = daPista(new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 1.4, transparent: true, opacity: 0.85 }));
          const coluna = new THREE.Mesh(daPista(new THREE.CylinderGeometry(0.7, 1.1, 1, 16, 1, true)), matCol);
          coluna.position.set(q.x, q.y, q.z); add(coluna);
          const bolhas = new THREE.Mesh(daPista(new THREE.SphereGeometry(1, 16, 10)), matCol);
          bolhas.position.set(q.x, q.y + 0.2, q.z); add(bolhas);
          geiseres.push({ coluna, bolhas, a, x: q.x, z: q.z, y: q.y });
        }
      }
    }

    // Largada: pórtico com bandeira quadriculada, faixa no chão e balões.
    {
      const p = P.pontos[0], t = P.tangentes[0], nx = -Math.sin(t), nz = Math.cos(t);
      const matPortico = daPista(new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.5, roughness: 0.35 }));
      for (const s of [1, -1]) { const c = new THREE.Mesh(geoUm, matPortico); c.scale.set(0.6, 7, 0.6); c.position.set(p.x + nx * (meia + 1.6) * s, 3.5, p.z + nz * (meia + 1.6) * s); add(c); }
      const xadrez = daPista(texturaXadrez(daPista));
      const faixa = new THREE.Mesh(geoUm, daPista(new THREE.MeshStandardMaterial({ map: xadrez })));
      faixa.scale.set(0.4, 1.4, LARGURA_PISTA + 3.8); faixa.position.set(p.x, 6.6, p.z); faixa.rotation.y = -t;
      const linha = new THREE.Mesh(daPista(new THREE.PlaneGeometry(1, 1)), daPista(new THREE.MeshStandardMaterial({ map: xadrez })));
      linha.scale.set(1.2, LARGURA_PISTA, 1); linha.rotation.order = "YXZ"; linha.rotation.set(-Math.PI / 2, -t, 0); linha.position.set(p.x, P.alturas[0] + 0.09, p.z);
      add(faixa, linha);
      const geoBalao = daPista(new THREE.SphereGeometry(0.9, 16, 12));
      tema.barreira.forEach((c, k) => {
        const b = new THREE.Mesh(geoBalao, daPista(new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, emissive: c, emissiveIntensity: 0.15 })));
        b.position.set(p.x + nx * (meia + 1.6) + (k - 1) * 0.9, 9 + k * 0.7, p.z + nz * (meia + 1.6));
        b.scale.y = 1.2; add(b); bandeiras.push(b);
      });
    }

    // Túnel na reta mais longa perto da largada.
    {
      let melhor = Math.floor(N * 0.04), menor = Infinity;
      for (let i = Math.floor(N * 0.03); i < Math.floor(N * 0.11); i++) { let c = 0; for (let k = 0; k < 16; k++) c += Math.abs(P.tangentes[(i + k + 1) % N] - P.tangentes[(i + k) % N]); if (c < menor) { menor = c; melhor = i; } }
      const mid = melhor + 8, p = P.pontos[mid], t = P.tangentes[mid];
      const geoArco = daPista(new THREE.CylinderGeometry(meia + 3, meia + 3, 16, 24, 1, true, 0, Math.PI));
      const arco = new THREE.Mesh(geoArco, daPista(new THREE.MeshStandardMaterial({ color: tema.noite ? "#334155" : "#a8a29e", roughness: 0.85, side: THREE.DoubleSide })));
      arco.rotation.order = "YXZ"; arco.rotation.set(0, -t, Math.PI / 2);
      arco.position.set(p.x, P.alturas[mid], p.z);
      add(arco);
      const matLuz = daPista(new THREE.MeshBasicMaterial({ color: "#fde68a" }));
      for (let k = -2; k <= 2; k++) {
        const l = new THREE.Mesh(geoUm, matLuz); l.scale.set(0.8, 0.12, 0.3);
        l.position.set(p.x + Math.cos(t) * k * 3.5, P.alturas[mid] + meia + 2.7, p.z + Math.sin(t) * k * 3.5); l.rotation.y = -t;
        add(l);
      }
    }

    // Barreiras coloridas (instanciadas) e bandeirolas nas laterais, longe das outras partes da pista.
    {
      const lugares: { x: number; z: number; y: number; a: number; c: number }[] = [];
      for (let i = 0; i < N; i += 2) {
        if (noFosso(i) || P.inclinacao[i] !== 0 || (P.looping && i >= P.looping.ini - 3 && i <= P.looping.fim + 3) || (P.rampa && i >= P.rampa.ini - 8 && i <= P.rampa.buraco1 + 2)) continue;
        const p = P.pontos[i], t = P.tangentes[i];
        for (const s of [1, -1]) {
          const x = p.x - Math.sin(t) * (meia + 5.4) * s, z = p.z + Math.cos(t) * (meia + 5.4) * s;
          if (maisPerto(x, z).d < meia + 4.8) continue;
          lugares.push({ x, z, y: P.alturas[i], a: t, c: Math.floor(i / 2) % 3 });
        }
      }
      const inst = new THREE.InstancedMesh(daPista(new THREE.BoxGeometry(2.1, 0.9, 0.35)), daPista(new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.1 })), Math.max(1, lugares.length));
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), um = new THREE.Vector3(1, 1, 1), cc = new THREE.Color(), eixoY = new THREE.Vector3(0, 1, 0);
      inst.count = lugares.length;
      lugares.forEach((l, k) => {
        q.setFromAxisAngle(eixoY, -l.a);
        m4.compose(new THREE.Vector3(l.x, l.y + 0.45, l.z), q, um);
        inst.setMatrixAt(k, m4);
        inst.setColorAt(k, cc.set(tema.barreira[l.c]));
      });
      add(inst);
      if (tema.noite && lugares.length) {
        const luzes = new THREE.InstancedMesh(geoUm, daPista(new THREE.MeshBasicMaterial({ color: tema.barreira[0] })), lugares.length);
        lugares.forEach((l, k) => { q.setFromAxisAngle(eixoY, -l.a); m4.compose(new THREE.Vector3(l.x, l.y + 0.95, l.z), q, new THREE.Vector3(2, 0.06, 0.1)); luzes.setMatrixAt(k, m4); });
        add(luzes);
      }
      const matMastro = daPista(new THREE.MeshStandardMaterial({ color: "#cbd5e1", metalness: 0.7, roughness: 0.3 }));
      const geoFlamula = daPista(new THREE.PlaneGeometry(1.2, 2.2));
      for (let i = 10; i < N; i += 34) {
        if (noFosso(i)) continue;
        const p = P.pontos[i], t = P.tangentes[i], s = Math.floor(i / 34) % 2 ? 1 : -1;
        const x = p.x - Math.sin(t) * (meia + 7) * s, z = p.z + Math.cos(t) * (meia + 7) * s;
        if (maisPerto(x, z).d < meia + 6) continue;
        const mastro = new THREE.Mesh(geoUm, matMastro); mastro.scale.set(0.15, 6, 0.15); mastro.position.set(x, P.alturas[i] + 3, z);
        const fl = new THREE.Mesh(geoFlamula, daPista(new THREE.MeshStandardMaterial({ color: tema.barreira[Math.floor(i / 34) % 3], side: THREE.DoubleSide, roughness: 0.7 })));
        fl.position.set(x, P.alturas[i] + 4.8, z); fl.rotation.y = -t;
        add(mastro, fl); bandeiras.push(fl);
      }
    }

    // Decoração do tema, fora da pista.
    const tronco = daPista(new THREE.CylinderGeometry(0.22, 0.32, 1.6, 6));
    const matTronco = daPista(new THREE.MeshStandardMaterial({ color: "#6b4226", roughness: 1 }));
    const cone = daPista(new THREE.ConeGeometry(1.4, 2.6, 7));
    const dode = daPista(new THREE.DodecahedronGeometry(1.3, 0));
    const octa = daPista(new THREE.OctahedronGeometry(1.1, 0));
    const cil = daPista(new THREE.CylinderGeometry(0.35, 0.4, 3, 8));
    const disco = daPista(new THREE.CylinderGeometry(1.2, 1.2, 0.3, 20));
    const mat = (c: string, e = 0, extra: THREE.MeshStandardMaterialParameters = {}) => daPista(new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, flatShading: true, emissive: e ? c : "#000000", emissiveIntensity: e, ...extra }));
    const md = {
      folha: mat("#166534"), folhaClara: mat("#15803d"), neve: mat("#f8fafc"), cacto: mat("#4d7c0f"), rocha: mat(tema.montanha),
      lava: mat("#f97316", 1.4), coco: mat("#65a30d"), neonA: mat(tema.barreira[0], 0.9), neonB: mat(tema.barreira[1], 0.9), predio: mat("#111827"),
      doces: [mat("#f472b6", 0.1), mat("#a3e635", 0.1), mat("#fde047", 0.1)], palito: mat("#fef3c7"), cristal: mat("#a78bfa", 0.8, { transparent: true, opacity: 0.85 }),
    };
    for (let k = 0; k < 220; k++) {
      const x = centro.x + (aleat() - 0.5) * (extensao + 90), z = centro.z + (aleat() - 0.5) * (extensao + 90);
      if (maisPerto(x, z).d < meia + 8) continue;
      const y = alturaTerreno(x, z);
      if (y < -1.2) continue;
      const e = 0.7 + aleat() * 0.9, r = aleat(), g = new THREE.Group();
      g.position.set(x, y, z); g.rotation.y = r * 6; g.scale.setScalar(e);
      const peca = (geo: THREE.BufferGeometry, m: THREE.Material, px: number, py: number, pz: number, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.scale.set(sx, sy, sz); g.add(o); return o; };
      switch (tema.decoracao) {
        case "pinheiros": case "pinheirosNeve":
          if (r < 0.8) { peca(tronco, matTronco, 0, 0.8, 0); peca(cone, md.folha, 0, 2.4, 0, 1, 1.1, 1); peca(cone, md.folhaClara, 0, 3.6, 0, 0.75, 0.9, 0.75); if (tema.decoracao === "pinheirosNeve") peca(cone, md.neve, 0, 4.3, 0, 0.45, 0.5, 0.45); }
          else peca(dode, md.rocha, 0, 0.6, 0, 1.3, 0.8, 1);
          break;
        case "cactos":
          if (r < 0.6) { peca(cil, md.cacto, 0, 1.5, 0); const b = peca(cil, md.cacto, 0.6, 1.8, 0, 0.6, 0.4, 0.6); b.rotation.z = -0.9; }
          else peca(dode, md.rocha, 0, 1.2, 0, 1.4, 1.8 + r, 1.2);
          break;
        case "coqueiros":
          if (r < 0.7) {
            const t1 = peca(tronco, matTronco, 0.2, 1.5, 0, 1, 2, 1); t1.rotation.z = -0.15;
            for (let f = 0; f < 6; f++) { const fo = peca(cone, md.coco, Math.cos(f) * 0.9 + 0.4, 3.2, Math.sin(f) * 0.9, 0.35, 1.2, 0.35); fo.rotation.set(Math.sin(f) * 1.1, 0, -Math.cos(f) * 1.1); }
          } else peca(dode, md.rocha, 0, 0.4, 0, 1.2, 0.6, 1);
          break;
        case "torres": {
          const alt = 4 + aleat() * 16;
          peca(geoUm, md.predio, 0, alt / 2, 0, 2 + aleat() * 2, alt, 2 + aleat() * 2);
          peca(geoUm, r < 0.5 ? md.neonA : md.neonB, 0, alt + 0.1, 0, 2.6, 0.15, 2.6);
          break;
        }
        case "rochasLava":
          peca(dode, md.rocha, 0, 0.8, 0, 1.3, 1 + r, 1.1);
          if (r < 0.4) peca(octa, md.lava, 0.6, 0.3, 0.4, 0.6, 0.3, 0.6);
          break;
        case "pirulitos": {
          peca(cil, md.palito, 0, 1.5, 0, 0.25, 1, 0.25);
          const dd = peca(disco, md.doces[k % 3], 0, 3.3, 0); dd.rotation.x = Math.PI / 2;
          break;
        }
        case "cristais":
          peca(octa, md.cristal, 0, 1.4, 0, 0.8, 1.8 + r, 0.8);
          if (r < 0.5) peca(octa, md.cristal, 0.9, 0.8, 0.3, 0.5, 1, 0.5);
          break;
      }
      add(g);
    }
    // Planeta no céu do espaço; nuvens nos dias claros.
    if (id === "espaco") {
      const pl = new THREE.Mesh(daPista(new THREE.SphereGeometry(70, 32, 24)), daPista(new THREE.MeshStandardMaterial({ color: "#6366f1", roughness: 0.8, emissive: "#312e81", emissiveIntensity: 0.4 })));
      pl.position.set(centro.x + 260, 160, centro.z - 380);
      const anel = new THREE.Mesh(daPista(new THREE.TorusGeometry(110, 6, 2, 64)), daPista(new THREE.MeshBasicMaterial({ color: "#c4b5fd", transparent: true, opacity: 0.6 })));
      anel.position.copy(pl.position); anel.rotation.set(1.2, 0.3, 0);
      add(pl, anel);
    } else if (!tema.noite) {
      const matNuvem = daPista(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, flatShading: true, transparent: true, opacity: 0.92 }));
      const geoNuvem = daPista(new THREE.IcosahedronGeometry(5, 1));
      for (let k = 0; k < 14; k++) {
        const g = new THREE.Group();
        for (let j = 0; j < 5; j++) { const b = new THREE.Mesh(geoNuvem, matNuvem); b.position.set(j * 5 - 10, aleat() * 3, aleat() * 4); b.scale.set(1, 0.55, 0.8); g.add(b); }
        g.position.set(centro.x + (aleat() - 0.5) * extensao * 2.2, 70 + aleat() * 30, centro.z + (aleat() - 0.5) * extensao * 2.2);
        add(g);
      }
    }
  }

  // ------------------------------------------------------------ itens
  const geoCaixa = guardar(new THREE.BoxGeometry(1.2, 1.2, 1.2));
  const texCaixa = guardar(texturaCaixa(false)), texFalsa = guardar(texturaCaixa(true));
  const matCaixa = guardar(new THREE.MeshStandardMaterial({ map: texCaixa, emissiveMap: texCaixa, emissive: "#ffffff", emissiveIntensity: 0.45, transparent: true, opacity: 0.82, roughness: 0.15, metalness: 0.2 }));
  const matFalsa = guardar(new THREE.MeshStandardMaterial({ map: texFalsa, emissiveMap: texFalsa, emissive: "#ffffff", emissiveIntensity: 0.35, transparent: true, opacity: 0.88, roughness: 0.2 }));
  const geoNucleo = guardar(new THREE.IcosahedronGeometry(0.32, 0)), matNucleo = guardar(new THREE.MeshBasicMaterial({ color: "#fffbeb" }));
  const geoAnel = guardar(new THREE.TorusGeometry(0.95, 0.07, 6, 28)), matAnel = guardar(new THREE.MeshBasicMaterial({ color: "#fde68a", transparent: true, opacity: 0.7 }));
  /** Caixa de item: cubo de cristal com "?", núcleo brilhante dentro e anel girando no chão. */
  const novaCaixa = (falsa: boolean) => {
    const g = new THREE.Group();
    const cubo = new THREE.Mesh(geoCaixa, falsa ? matFalsa : matCaixa); g.add(cubo);
    if (!falsa) { g.add(new THREE.Mesh(geoNucleo, matNucleo)); const anel = new THREE.Mesh(geoAnel, matAnel); anel.rotation.x = Math.PI / 2; anel.position.y = -1.0; anel.name = "anel"; g.add(anel); }
    cena.add(g);
    return g;
  };
  let caixas: THREE.Group[] = [];
  let alturaCaixas: number[] = [];
  let caixaViva: boolean[] = [];
  // Míssil: corpo, ponta, aletas e chama.
  const matMissil = guardar(new THREE.MeshStandardMaterial({ color: "#ef4444", emissive: "#7f1d1d", emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.3 }));
  const matPonta = guardar(new THREE.MeshStandardMaterial({ color: "#f8fafc", metalness: 0.6, roughness: 0.2 }));
  const matChamaM = guardar(new THREE.MeshBasicMaterial({ color: "#fb923c", transparent: true, opacity: 0.85 }));
  const geoCorpoM = guardar(new THREE.CylinderGeometry(0.22, 0.22, 1.0, 10)), geoPontaM = guardar(new THREE.ConeGeometry(0.22, 0.45, 10)), geoAleta = guardar(new THREE.BoxGeometry(0.3, 0.04, 0.5));
  const geoChamaM = guardar(new THREE.ConeGeometry(0.18, 0.6, 8));
  const novoMissil = () => {
    const g = new THREE.Group();
    const corpo = new THREE.Mesh(geoCorpoM, matMissil); corpo.rotation.z = -Math.PI / 2; g.add(corpo);
    const ponta = new THREE.Mesh(geoPontaM, matPonta); ponta.rotation.z = -Math.PI / 2; ponta.position.x = 0.72; g.add(ponta);
    for (let k = 0; k < 4; k++) { const a = new THREE.Mesh(geoAleta, matMissil); a.position.x = -0.42; a.rotation.x = (k * Math.PI) / 2; a.translateZ(0.25); g.add(a); }
    const chama = new THREE.Mesh(geoChamaM, matChamaM); chama.rotation.z = Math.PI / 2; chama.position.x = -0.8; g.add(chama);
    cena.add(g);
    return g;
  };
  // Bomba: esfera escura com faixa e pavio aceso que pisca mais rápido perto de explodir.
  const geoBomba = guardar(new THREE.SphereGeometry(0.55, 18, 14)), matBomba = guardar(new THREE.MeshStandardMaterial({ color: "#1e1b4b", roughness: 0.35, metalness: 0.4 }));
  const geoFaixaB = guardar(new THREE.TorusGeometry(0.55, 0.07, 6, 24)), matFaixaB = guardar(new THREE.MeshStandardMaterial({ color: "#a855f7", emissive: "#a855f7", emissiveIntensity: 0.6 }));
  const geoPavio = guardar(new THREE.SphereGeometry(0.16, 8, 6)), matPavio = guardar(new THREE.MeshBasicMaterial({ color: "#fde047" }));
  const novaBomba = () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geoBomba, matBomba));
    const f = new THREE.Mesh(geoFaixaB, matFaixaB); f.rotation.x = Math.PI / 2; g.add(f);
    const p = new THREE.Mesh(geoPavio, matPavio); p.position.y = 0.66; p.name = "pavio"; g.add(p);
    cena.add(g);
    return g;
  };
  // Explosões: esfera que cresce e some; aura do fantasma.
  const geoExplosao = guardar(new THREE.SphereGeometry(1, 20, 14));
  const explosoes: { m: THREE.Mesh; t: number; raio: number }[] = [];
  const explosao = (x: number, y: number, z: number, raio: number) => {
    const m = new THREE.Mesh(geoExplosao, new THREE.MeshBasicMaterial({ color: "#fb923c", transparent: true, opacity: 0.9, depthWrite: false }));
    m.position.set(x, y + 0.5, z); cena.add(m); explosoes.push({ m, t: 0, raio });
  };
  const matAura = guardar(new THREE.MeshBasicMaterial({ color: "#e0e7ff", transparent: true, opacity: 0.18, depthWrite: false }));
  // Clarão do raio na tela.
  const clarao = document.createElement("div");
  clarao.style.cssText = "position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,#fffbeb,#facc15aa 60%,transparent);opacity:0;transition:opacity .45s";
  caixa.appendChild(clarao);
  /** Roleta do quadro de poder: até quando ela gira, por jogador. */
  const roleta: number[] = vagas.map(() => 0);
  const geoOleo = guardar(new THREE.CircleGeometry(1.2, 20)), matOleo = guardar(new THREE.MeshBasicMaterial({ color: "#0a0a0a", transparent: true, opacity: 0.8 }));
  const geoBalao = guardar(new THREE.SphereGeometry(0.45, 14, 10));
  const geoAlvo = guardar(new THREE.SphereGeometry(0.8, 16, 12)), matAlvo = guardar(new THREE.MeshStandardMaterial({ color: "#fde047", emissive: "#ca8a04", emissiveIntensity: 0.4 }));
  const geoSombra = guardar(new THREE.CircleGeometry(1.3, 16)), matSombra = guardar(new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.38, depthWrite: false }));
  const reserva = { misseis: [] as THREE.Object3D[], oleos: [] as THREE.Object3D[], alvos: [] as THREE.Object3D[], bombas: [] as THREE.Object3D[], falsas: [] as THREE.Object3D[] };
  const usar = <T extends THREE.Object3D>(lista: T[], n: number, criar: () => T) => {
    while (lista.length < n) { const m = criar(); if (!m.parent) cena.add(m); lista.push(m); }
    lista.forEach((m, i) => { m.visible = i < n; });
    return lista;
  };
  const alturaEm = (x: number, z: number) => (modo === "gp" ? P.alturas[maisPerto(x, z).i] : 0);
  const montarCaixas = (e: EstadoKart) => {
    caixas.forEach(c => cena.remove(c));
    caixas = e.caixas.map(() => novaCaixa(false));
    alturaCaixas = e.caixas.map(c => alturaEm(c.x, c.z));
    caixaViva = e.caixas.map(() => true);
  };

  // ------------------------------------------------------------ karts e pilotos 3D
  const fabrica = criarFabricaKarts(guardar);
  const geoEscudo = guardar(new THREE.SphereGeometry(1.8, 16, 12)), matEscudo = guardar(new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.25, depthWrite: false }));
  const geoFaisca = guardar(new THREE.BoxGeometry(0.16, 0.16, 0.16));
  let estado: EstadoKart | null = null;
  const karts = vagas.map((_v, i) => {
    const cor = CORES_JOGADORES[i % 8];
    const pintura = guardar(new THREE.MeshStandardMaterial({ color: cor, roughness: 0.28, metalness: 0.45 }));
    const detalhe = guardar(new THREE.MeshStandardMaterial({ color: new THREE.Color(cor).offsetHSL(0, 0, -0.22), roughness: 0.4, metalness: 0.3 }));
    const g = new THREE.Group();
    g.rotation.order = "YZX";
    const modelo = fabrica.montar(MODELOS_KART[i % MODELOS_KART.length].id, pintura, detalhe);
    g.add(modelo.g);
    const escudo = new THREE.Mesh(geoEscudo, matEscudo); escudo.position.y = 0.8; g.add(escudo);
    const aura = new THREE.Mesh(geoEscudo, matAura); aura.position.y = 0.8; aura.scale.setScalar(1.15); g.add(aura);
    const baloes = [0, 1, 2].map(k => { const b = new THREE.Mesh(geoBalao, guardar(new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.25 }))); b.position.set(-1.0, 2.2 + k * 0.15, (k - 1) * 0.55); g.add(b); return b; });
    const sombra = new THREE.Mesh(geoSombra, matSombra); sombra.rotation.x = -Math.PI / 2;
    cena.add(g, sombra);
    return { g, modelo, pintura, detalhe, escudo, aura, baloes, sombra, escala: 1, x: 0, z: 0, y: 0, ang: 0, trilho: -1, giroAte: 0, giroIni: 0, giroDur: 1, truqueIni: -1, eraTruque: false };
  });
  const trocarKart = (i: number, id: string) => {
    const k = karts[i];
    if (!k) return;
    k.g.remove(k.modelo.g);
    k.modelo = fabrica.montar(id as ModeloKart, k.pintura, k.detalhe);
    k.g.add(k.modelo.g);
    if (estado) escolherModeloKart(estado, i, id);
  };
  const barra = (rotulo: string, v: number) => `<div style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;justify-content:center"><span style="width:70px;text-align:right;opacity:.85">${rotulo}</span><span style="width:90px;height:7px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden"><span style="display:block;height:100%;width:${Math.round(((v - 0.82) / 0.4) * 100)}%;background:#facc15"></span></span></div>`;
  const tela = criarTelaDividida({
    caixa, renderer, vagas, opcoes: MODELOS_KART, titulo: "Escolha seu kart", fov: 64, aoEscolher: trocarKart,
    // Quem não entrou na garagem corre como bot.
    aoLargar: participa => { if (estado) participa.forEach((p, i) => { const k = estado!.karts[i]; if (k && !p && !k.bot) k.bot = "medio"; }); },
    ficha: id => { const d = DESEMPENHO_KART[id as ModeloKart]; return d ? `<div style="margin:6px 0;display:grid;gap:3px">${barra("Velocidade", d.velocidade)}${barra("Aceleração", d.aceleracao)}${barra("Curva", d.curva)}</div>` : ""; },
    cenario: modo === "gp" && !naCopa ? {
      opcoes: [{ id: PISTA_ALEATORIA, nome: "Aleatória", descricao: "Sorteia uma das 8 pistas", cor: "#a855f7" },
        ...PISTAS_KART_IDS.map(id => ({ id, nome: PISTAS_KART[id].nome, descricao: DESCRICAO_PISTA[id], cor: PISTAS_KART[id].barreira[0] }))],
      atual: sorteada ? PISTA_ALEATORIA : pistaInicial, titulo: "Escolha a pista",
      aoEscolher: id => trocarPista(id === PISTA_ALEATORIA ? sortearPista() : id as PistaKart),
      miniatura: id => id === PISTA_ALEATORIA ? miniaturaAleatoria() : miniaturaPista(id as PistaKart),
    } : undefined,
  });

  const faiscas: { m: THREE.Mesh; v: THREE.Vector3; t: number }[] = [];
  const faisca = (x: number, y: number, z: number, cor: string, n: number, forca: number) => {
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(geoFaisca, new THREE.MeshBasicMaterial({ color: cor }));
      m.position.set(x, y + 0.5, z); cena.add(m);
      faiscas.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * forca, Math.random() * forca, (Math.random() - 0.5) * forca), t: 0 });
    }
  };

  let pendentes: unknown[] = [];
  let tempo = 0;

  function efeitosDoPasso(e: EstadoKart) {
    for (const ev of e.eventos as EventoKart[]) {
      const humano = "jogador" in ev && !vagas[ev.jogador]?.bot;
      const k = "jogador" in ev ? e.karts[ev.jogador] : null;
      const tremer = (forca: number) => { const v = tela.vistas.find(x => "jogador" in ev && x.i === ev.jogador); if (v) v.tremor = forca; };
      if (ev.tipo === "caixa") { som.moeda(); roleta[ev.jogador] = tempo + 0.9; if (humano) ganchos.vibrarLocal(ev.jogador, 30); }
      else if (ev.tipo === "explosao") { som.explosao(1.2); explosao(ev.x, ev.y, ev.z, RAIO_EXPLOSAO); faisca(ev.x, ev.y, ev.z, "#fb923c", 22, 9); faisca(ev.x, ev.y, ev.z, "#fde047", 12, 7); }
      else if (ev.tipo === "raio") { som.explosao(0.8); clarao.style.transition = "none"; clarao.style.opacity = "0.85"; requestAnimationFrame(() => { clarao.style.transition = "opacity .45s"; clarao.style.opacity = "0"; }); }
      else if (ev.tipo === "falsa") som.bloco();
      else if (ev.tipo === "usou") { if (ev.item === "fantasma") som.escudo(); else if (ev.item === "turbo" || ev.item === "turboTriplo") som.powerup(); else som.arremesso(); }
      else if (ev.tipo === "turbo" && k) { som.powerup(); faisca(k.x, k.y, k.z, COR_DRIFT[ev.nivel], 12, 5); }
      else if (ev.tipo === "faixa" && k) { if (humano) som.powerup(); faisca(k.x, k.y, k.z, "#67e8f9", 10, 4); }
      else if (ev.tipo === "salto") { if (humano) som.arremesso(); }
      else if (ev.tipo === "truque" && k) { if (humano) som.clique(); faisca(k.x, k.y + 1, k.z, "#fde047", 10, 4); }
      else if (ev.tipo === "pouso" && k) { if (ev.truque) { som.powerup(); faisca(k.x, k.y, k.z, "#fde047", 14, 5); } else if (humano) som.bloco(); }
      else if (ev.tipo === "caiu") { if (humano) { som.morte(); ganchos.vibrarLocal(ev.jogador, 200); } }
      else if (ev.tipo === "looping") { if (humano) som.powerup(); }
      else if (ev.tipo === "giro") { som.explosao(1); faisca(ev.x, k?.y ?? 0, ev.z, "#fb923c", 14, 6); if (humano) ganchos.vibrarLocal(ev.jogador, 150); tremer(0.5); }
      else if (ev.tipo === "escudo") som.escudo();
      else if (ev.tipo === "balao") { som.chute(); faisca(ev.x, 0, ev.z, CORES_JOGADORES[ev.jogador % 8], 16, 7); }
      else if (ev.tipo === "fora") { som.morte(); ganchos.morte(ev.jogador); }
      else if (ev.tipo === "alvo") { som.moeda(); faisca(ev.x, 0, ev.z, "#fde047", 16, 7); }
      else if (ev.tipo === "volta") { if (humano) som.contagem(ev.volta >= VOLTAS); }
      else if (ev.tipo === "chegou") { if (humano) som.vitoria(); }
      else if (ev.tipo === "batida") { if (Math.random() < 0.3) som.bloco(); }
    }
  }

  const guardarAnteriores = (e: EstadoKart) => e.karts.forEach((k, i) => { if (karts[i]) Object.assign(karts[i], { x: k.x, z: k.z, y: k.y ?? 0, ang: k.ang, trilho: k.trilho ?? -1 }); });
  const novaPartida = (id: PistaKart) => {
    estado = novaPartidaKart({ modo, pista: id, semente: (Math.random() * 1e9) | 0, jogadores: vagas.map(v => ({ bot: v.bot })) });
    tela.escolhas.forEach((m, i) => escolherModeloKart(estado!, i, m));
    guardarAnteriores(estado);
    montarCaixas(estado);
  };
  /** P1 trocou a pista na garagem: refaz o cenário e o grid. */
  function trocarPista(id: PistaKart) {
    if (modo !== "gp") return;
    if (pistaMontada !== id) montarCenario(id);
    if (estado && estado.pista !== id) novaPartida(id);
  }

  /** Quadro do poder no canto da tela: roleta ao pegar a caixa, depois o ícone, o nome e as cargas. */
  function quadroDoPoder(e: EstadoKart, i: number) {
    const k = e.karts[i];
    const girando = tempo < roleta[i];
    const it: ItemKart | null = girando ? ITENS_KART[Math.floor(tempo * 14) % ITENS_KART.length] : k.item;
    const cor = it ? COR_ITEM[it] : "#475569";
    const icone = it ? ICONE_ITEM[it] : "";
    const cargas = !girando && it === "turboTriplo" ? (k.cargas > 0 ? k.cargas : 3) : 0;
    const selo = cargas ? `<span style="position:absolute;right:-6px;bottom:-6px;font-weight:900;font-size:13px;padding:1px 7px;border-radius:999px;background:#0f172a;border:2px solid ${cor}">×${cargas}</span>` : "";
    const nome = it && !girando ? `<div style="margin-top:4px;font-weight:900;font-size:11px;letter-spacing:.06em;text-transform:uppercase;text-shadow:0 2px 0 #0009">${NOME_ITEM[it]}</div><div style="font-size:10px;opacity:.75">B usa</div>` : "";
    return `<div style="display:flex;flex-direction:column;align-items:center"><div style="position:relative;width:62px;height:62px;border-radius:16px;display:grid;place-items:center;font-size:34px;background:radial-gradient(circle at 35% 30%,${cor}55,rgba(2,6,23,.85) 70%);border:3px solid ${cor};box-shadow:${it ? `0 0 16px ${cor}88` : "none"};opacity:${it || girando ? 1 : 0.55}">${icone}${selo}</div>${nome}</div>`;
  }

  function redimensionar() { tela.redimensionar(); }
  redimensionar();
  const frente = new THREE.Vector3(), tremorV = new THREE.Vector3();
  montarCenario(pistaInicial);

  return {
    // A geometria e o estado mudaram: um slot antigo permanece guardado, mas não deve ser lido como a nova pista.
    slot: criarSlotNativo("kart", [modo, pistaPedida, "natal-v1"], vagas,
      () => ({ estado, tempo, extra: tela.extra() }),
      novo => {
        estado = novo.estado; tempo = novo.tempo; pendentes = [];
        tela.aplicarExtra(novo.extra);
        if (estado) {
          if (modo === "gp" && pistaMontada !== estado.pista) montarCenario(estado.pista);
          guardarAnteriores(estado);
          montarCaixas(estado);
        }
      }),
    start(indice: number) { return tela.entrar(indice); },
    iniciarRodada() {
      pendentes = [];
      faiscas.splice(0).forEach(f => cena.remove(f.m));
      explosoes.splice(0).forEach(x => { cena.remove(x.m); (x.m.material as THREE.Material).dispose(); });
      roleta.fill(0);
      tela.iniciar();
      novaPartida(pistaAtual);
    },
    passo(entradas: Entrada[]) {
      const e = estado;
      if (!e) return null;
      guardarAnteriores(e);
      if (tela.passo(entradas)) return null;
      if (!e.terminado) { passoKart(e, entradas); efeitosDoPasso(e); if (pendentes.length < 400) pendentes.push(...e.eventos); }
      return e.terminado ? { vencedor: e.vencedor, pontos: pontosKart(e) } : null;
    },
    desenhar(alfa: number, dt: number, fase: FasePartida, vencedor: number | null) {
      const e = estado;
      if (!e) return;
      if (modo === "gp" && pistaMontada !== e.pista) montarCenario(e.pista);
      tempo += dt;
      faixas.forEach(t => { t.offset.y = -tempo * 2.5; });
      bandeiras.forEach((b, k) => { b.rotation.x = Math.sin(tempo * 3 + k) * 0.15; });
      if (liquido) liquido.position.y = -1.6 + Math.sin(tempo * 0.8) * 0.08;
      if (modo === "gp") {
        const passo = e.passo + alfa;
        for (const mv of moveis) {
          const q = posicaoMovel(P, mv.a, passo), qa = posicaoMovel(P, mv.a, passo - 1);
          const i = mv.a.idx, chaoY = P.alturas[i];
          mv.obj.position.set(q.x, chaoY + (mv.gira === 2 ? Math.sin(tempo * 1.5 + i) * 0.4 : 0), q.z);
          const vx = q.x - qa.x, vz = q.z - qa.z, vel = Math.hypot(vx, vz);
          if (vel > 1e-4) mv.obj.rotation.y = -Math.atan2(vz, vx);
          if (mv.gira === 1) mv.obj.children[0].rotation.z -= vel / Math.max(0.5, mv.a.raio);
          if (mv.gira === 2) mv.obj.children[0].rotation.set(tempo * 0.7, tempo * 0.5, 0);
        }
        for (const g of geiseres) {
          const est = estadoGeiser(g.a, e.passo);
          const altura = est === 2 ? 6 + Math.sin(tempo * 20) * 0.4 : 0.01;
          g.coluna.visible = est === 2;
          g.coluna.scale.set(1, altura, 1); g.coluna.position.y = g.y + altura / 2;
          g.bolhas.visible = est >= 1;
          const pulso = est === 1 ? 0.5 + Math.abs(Math.sin(tempo * 12)) * 0.5 : 1.2;
          g.bolhas.scale.set(pulso, pulso * 0.5, pulso);
          if (est === 2 && Math.random() < 0.5) faisca(g.x, g.y + altura, g.z, "#ffffff", 1, 3);
        }
        brilhos.forEach((b, k) => { b.emissiveIntensity = 1.1 + Math.sin(tempo * 3 + k) * 0.5; });
      }
      if (caixas.length !== e.caixas.length) montarCaixas(e);
      e.caixas.forEach((c, i) => {
        const g = caixas[i], viva = e.passo >= c.voltaEm, y = alturaCaixas[i] + 1.25;
        // Pegou: estouro colorido; volta crescendo do nada.
        if (caixaViva[i] && !viva) ["#f472b6", "#facc15", "#4ade80", "#38bdf8"].forEach(cor => faisca(c.x, y - 0.5, c.z, cor, 5, 6));
        caixaViva[i] = viva;
        const cresce = viva ? Math.min(1, (e.passo - c.voltaEm) / 25) : 0;
        g.visible = cresce > 0;
        g.scale.setScalar(saida(cresce) * (1 + Math.sin(tempo * 4 + i) * 0.04));
        g.position.set(c.x, y + Math.sin(tempo * 2.5 + i) * 0.18, c.z);
        g.children[0].rotation.set(tempo * 0.7 + i, tempo * 1.1, 0.4);
        g.children[1]?.rotation.set(tempo * 2, tempo * 3, 0);
        const anel = g.getObjectByName("anel"); if (anel) { anel.rotation.z = tempo * 2; anel.position.y = -1.0 - Math.sin(tempo * 2.5 + i) * 0.18; }
      });
      usar(reserva.misseis, e.misseis.length, novoMissil).forEach((m, i) => {
        const s = e.misseis[i]; if (!s) return;
        m.position.set(s.x, alturaMissil(e, s) + 0.7, s.z); m.rotation.set(Math.sin(tempo * 12) * 0.3, -s.ang, 0);
        if (Math.random() < 0.5) faisca(s.x - Math.cos(s.ang) * 0.9, alturaMissil(e, s) + 0.3, s.z - Math.sin(s.ang) * 0.9, "#fdba74", 1, 1);
      });
      usar(reserva.bombas, e.bombas.length, novaBomba).forEach((m, i) => {
        const b = e.bombas[i]; if (!b) return;
        m.position.set(b.x, b.y + 0.55, b.z); m.rotation.set(tempo * 5, 0, tempo * 3);
        const p = m.getObjectByName("pavio"); if (p) p.visible = b.pavio < 0 || Math.sin(tempo * (b.pavio < 15 ? 40 : 18)) > 0;
      });
      usar(reserva.falsas, e.falsas.length, () => novaCaixa(true)).forEach((m, i) => {
        const f = e.falsas[i]; if (!f) return;
        m.position.set(f.x, alturaEm(f.x, f.z) + 1.25 + Math.sin(tempo * 2.5 + i) * 0.18, f.z); m.children[0].rotation.set(tempo * 0.7, tempo * 1.1, 0.4);
      });
      for (let k = explosoes.length - 1; k >= 0; k--) {
        const x = explosoes[k]; x.t += dt;
        const t = x.t / 0.45, mat = x.m.material as THREE.MeshBasicMaterial;
        x.m.scale.setScalar(x.raio * saida(t)); mat.opacity = 0.9 * (1 - t); mat.color.setHSL(0.08 - t * 0.06, 1, 0.55 + 0.2 * (1 - t));
        if (t >= 1) { cena.remove(x.m); mat.dispose(); explosoes.splice(k, 1); }
      }
      usar(reserva.oleos, e.oleos.length, () => { const m = new THREE.Mesh(geoOleo, matOleo); m.rotation.x = -Math.PI / 2; return m; }).forEach((m, i) => { const o = e.oleos[i]; if (o) m.position.set(o.x, alturaEm(o.x, o.z) + 0.12, o.z); });
      usar(reserva.alvos, e.alvos.length, () => new THREE.Mesh(geoAlvo, matAlvo)).forEach((m, i) => { const a = e.alvos[i]; if (a) m.position.set(a.x, 1.4 + Math.sin(tempo * 2 + i) * 0.3, a.z); });

      e.karts.forEach((k, i) => {
        const o = karts[i];
        const visivel = !k.fora;
        o.g.visible = o.sombra.visible = visivel;
        if (!visivel) return;
        let da = k.ang - o.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
        const noTrilho = (k.trilho ?? -1) >= 0;
        const interp = (o.trilho >= 0) === noTrilho ? alfa : 1;
        let x = o.x + (k.x - o.x) * interp, z = o.z + (k.z - o.z) * interp, y = o.y + ((k.y ?? 0) - o.y) * interp;
        const ang = o.ang + da * interp;
        let inclinacao = 0, rolagem = 0;
        if (modo === "gp") {
          if (noTrilho) inclinacao = Math.PI * 2 * (o.trilho >= 0 ? o.trilho + (k.trilho - o.trilho) * alfa : k.trilho);
          else {
            if (k.noAr) inclinacao = Math.max(-0.5, Math.min(0.5, Math.atan2(k.vy, Math.max(0.05, k.vel)) * 0.7));
            else inclinacao = Math.atan2(P.alturas[(k.idx + 2) % N] - P.alturas[(k.idx - 2 + N) % N], 4);
            const pr = projetar(P, k.idx, x, z, y);
            x = pr.x; y = pr.y; z = pr.z; rolagem = pr.rolagem;
          }
        }
        // Giro de 360° quando atingido: uma volta só, que desacelera, e o kart termina olhando para a frente.
        if (k.giroAte > e.passo && o.giroAte !== k.giroAte) { o.giroAte = k.giroAte; o.giroIni = tempo; o.giroDur = Math.max(0.6, (k.giroAte - e.passo) / 60); }
        const giro = o.giroAte > 0 && tempo - o.giroIni < o.giroDur ? saida((tempo - o.giroIni) / o.giroDur) * Math.PI * 2 : 0;
        // Manobra no ar: um parafuso completo.
        if (k.truque && !o.eraTruque) o.truqueIni = tempo;
        o.eraTruque = !!k.truque;
        const parafuso = o.truqueIni >= 0 && tempo - o.truqueIni < 0.5 ? vaiVem((tempo - o.truqueIni) / 0.5) * Math.PI * 2 : 0;
        const comemora = fase !== "jogando" && fase !== "contagem" && vencedor === i;
        o.g.position.set(x, y + (comemora ? Math.abs(Math.sin(tempo * 6)) * 0.35 : 0), z);
        o.g.rotation.set(-rolagem + parafuso + (k.caiuAte > 0 ? tempo * 4 : 0), -ang - giro + k.drift * 0.3, inclinacao);
        o.escudo.visible = e.passo < k.escudoAte;
        const fantasma = e.passo < (k.fantasmaAte ?? 0);
        o.aura.visible = fantasma;
        o.modelo.g.visible = !fantasma || Math.sin(tempo * 30) > -0.3;
        o.escala += ((e.passo < (k.encolhidoAte ?? 0) ? 0.6 : 1) - o.escala) * Math.min(1, dt * 8);
        o.g.scale.setScalar(o.escala);
        o.modelo.chamas.forEach(c => { c.visible = e.passo < k.turboAte; c.scale.y = 0.4 + Math.random() * 0.5; });
        o.modelo.capacete.rotation.y = k.drift * -0.25;
        o.baloes.forEach((b, j) => { b.visible = e.modo === "baloes" && j < k.baloes; b.position.y = 2.2 + j * 0.15 + Math.sin(tempo * 3 + j + i) * 0.1; });
        const chao = modo === "gp" ? chaoEm(P, k.idx, k.x, k.z) : 0;
        const chaoTela = modo === "gp" ? projetar(P, k.idx, x, z, chao).y : 0;
        o.sombra.visible = chao > -50 && !noTrilho && k.caiuAte === 0;
        o.sombra.position.set(x, chaoTela + 0.13, z);
        o.sombra.scale.setScalar(Math.max(0.4, 1 - Math.max(0, y - chaoTela) * 0.08));
        frente.set(Math.cos(ang), 0, Math.sin(ang));
        if (k.drift !== 0 && Math.random() < 0.6) {
          const nivel = k.carga >= 150 ? 3 : k.carga >= 90 ? 2 : k.carga >= 40 ? 1 : 0;
          faisca(x - frente.x * 1.1 + frente.z * 0.7 * k.drift, y - 0.3, z - frente.z * 1.1 - frente.x * 0.7 * k.drift, COR_DRIFT[nivel], 1, 2);
        }
        if (e.passo < k.turboAte && Math.random() < 0.6) faisca(x - frente.x * 1.5, y, z - frente.z * 1.5, "#f97316", 1, 1.5);
      });

      // Câmeras: rumo e altura suavizados; no fosso usa a borda da rampa (não mergulha no buraco); no looping, entra e
      // sai devagar da vista lateral; garagem gira em volta do kart. O tremor só entra na hora de desenhar.
      for (const v of tela.vistas) {
        const o = karts[v.i], k = e.karts[v.i];
        if (!o || !k) continue;
        v.tremor = Math.max(0, v.tremor - dt * 2.5);
        const gp = o.g.position;
        const vv = v as typeof v & { loopEm?: number };
        if (tela.naGaragem) {
          const a = tempo * 0.5 + v.i;
          v.base.set(gp.x + Math.cos(a) * 4.6, gp.y + 1.7, gp.z + Math.sin(a) * 4.6);
          v.olharSuave.set(gp.x, gp.y + 0.7, gp.z);
          v.pronta = false;
        } else {
          const noLoop = modo === "gp" && (k.trilho ?? -1) >= 0 && !!P.looping;
          if (noLoop) vv.loopEm = tempo;
          const transicao = vv.loopEm !== undefined && tempo - vv.loopEm < 1.6;
          if (!v.pronta) v.rumo = k.ang;
          else { const d = Math.atan2(Math.sin(k.ang - v.rumo), Math.cos(k.ang - v.rumo)); v.rumo += d * Math.min(1, dt * (noLoop ? 1.5 : 5)); }
          let ref = 0;
          if (modo === "gp") {
            const chao = chaoEm(P, k.idx, k.x, k.z);
            const chaoReal = chao < -50 ? (P.rampa?.base ?? 0) : projetar(P, k.idx, gp.x, gp.z, chao).y;
            ref = k.caiuAte > 0 ? (P.rampa?.base ?? 0) : Math.max(chaoReal, Math.min(gp.y, chaoReal + 3));
          }
          if (noLoop) {
            const L = P.looping!, q = pontoDoLooping(P, 0.5), t0 = P.tangentes[L.ini];
            v.pos.set(q.x - Math.sin(t0) * 24, L.base + L.raio * 0.9, q.z + Math.cos(t0) * 24);
            v.olhar.copy(gp);
          } else {
            v.pos.set(gp.x - Math.cos(v.rumo) * 9.5, ref + 4.0, gp.z - Math.sin(v.rumo) * 9.5);
            v.olhar.set(gp.x + Math.cos(v.rumo) * 8, ref + 1.3, gp.z + Math.sin(v.rumo) * 8);
          }
          if (!v.pronta) { v.base.copy(v.pos); v.olharSuave.copy(v.olhar); v.pronta = true; }
          else {
            const vel = noLoop ? 1.6 : transicao ? 2.2 : 8;
            v.base.lerp(v.pos, Math.min(1, dt * vel));
            v.olharSuave.lerp(v.olhar, Math.min(1, dt * (noLoop || transicao ? 4 : 10)));
          }
        }
        v.camera.position.copy(v.base);
        if (v.tremor > 0.02) v.camera.position.add(tremorV.set(Math.sin(tempo * 61) * v.tremor * 0.4, Math.cos(tempo * 53) * v.tremor * 0.4, 0));
        v.camera.lookAt(v.olharSuave);
      }
      const cm = tela.cameraMapa;
      const dist = (extensao / (2 * Math.tan((cm.fov * Math.PI) / 360) * Math.min(1, cm.aspect))) * 0.9;
      cm.position.set(centro.x, dist * 0.85, centro.z + dist * 0.45);
      cm.lookAt(centro.x, 0, centro.z + 2);

      for (let k = faiscas.length - 1; k >= 0; k--) {
        const f = faiscas[k];
        f.t += dt; f.v.y -= 9 * dt; f.m.position.addScaledVector(f.v, dt);
        if (f.t > 0.8) { cena.remove(f.m); (f.m.material as THREE.Material).dispose(); faiscas.splice(k, 1); }
      }
      tela.renderizar(cena, () => {});
      const pos = classificacao(e);
      tela.textos(
        i => {
          const k = e.karts[i];
          const item = "";
          if (e.modo === "gp") return k.posicao ? `🏁 Chegou em ${k.posicao}º` : `Volta ${Math.min(VOLTAS, k.volta + 1)}/${VOLTAS}${item}`;
          return e.karts.length === 1 ? `🎈 ${k.estouros}/10${item}` : `${"🎈".repeat(Math.max(0, k.baloes)) || "fora"}${item}`;
        },
        i => (e.modo === "gp" && e.karts.length > 1 ? `${pos[i]}º` : ""),
        i => quadroDoPoder(e, i),
      );
    },
    placar() {
      const e = estado;
      if (!e) return { tempo: 0, jogadores: [] };
      const pos = classificacao(e);
      const restante = e.modo === "gp" ? Math.floor(e.passo / 60) : Math.max(0, Math.ceil((e.meta - e.passo) / 60));
      return {
        tempo: restante,
        jogadores: e.karts.map(k => ({
          vivo: !k.fora,
          texto: e.modo === "gp"
            ? `${k.posicao ? `🏁 ${k.posicao}º` : `${pos[k.id]}º · volta ${Math.min(VOLTAS, k.volta + 1)}/${VOLTAS}`}${k.item ? ` · ${ICONE_ITEM[k.item]}` : ""}`
            : e.karts.length === 1 ? `🎈 ${k.estouros}/10${k.item ? ` · ${ICONE_ITEM[k.item]}` : ""}` : `${"🎈".repeat(Math.max(0, k.baloes))}${k.fora ? "fora" : ""}${k.item ? ` · ${ICONE_ITEM[k.item]}` : ""}`,
        })),
      };
    },
    redimensionar,
    quadro() { return estado ? serializar({ ...estado, eventos: [], extra: tela.extra() }) : null; },
    tirarEventos() { const l = pendentes.map(x => serializar(x)); pendentes = []; return l; },
    aplicar(s: unknown, eventos: unknown[]) {
      const e = desserializar(s) as (EstadoKart & { extra?: ExtraTela }) | null;
      if (!e || !Array.isArray(e.karts)) return;
      guardarAnteriores(estado ?? e);
      estado = e;
      tela.aplicarExtra(e.extra);
      e.eventos = eventos.map(x => desserializar(x)) as EventoKart[];
      efeitosDoPasso(e);
    },
    destruir() {
      faiscas.forEach(f => (f.m.material as THREE.Material).dispose());
      explosoes.forEach(x => (x.m.material as THREE.Material).dispose());
      clarao.remove();
      descartaveisPista.forEach(d => d.dispose());
      descartaveis.forEach(d => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      tela.destruir();
    },
  };
}
