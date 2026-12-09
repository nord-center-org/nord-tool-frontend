import { ESCALA_VEICULO_CANTEIRO } from "./escalaCanteiro.ts";
import * as THREE from "three";

interface MaquinaCanteiro3d {
  objeto: THREE.Group;
  atualizar(tempo: number, andando: boolean, acao?: string): void;
  dispose(): void;
}

const ACO = "#46526a";
const BORRACHA = "#20293a";
const AMARELO = "#f6ac2c";
const LARANJA = "#ec6b34";
const VIDRO = "#76bcc8";

function kit() {
  const objeto = new THREE.Group();
  const materiais = new Map<string, THREE.MeshStandardMaterial>();
  const geometrias = new Set<THREE.BufferGeometry>();
  const rodas: THREE.Group[] = [];
  function peca(pai: THREE.Group, g: THREE.BufferGeometry, cor: string, x: number, y: number, z = 0) {
    let m = materiais.get(cor);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color: cor, roughness: cor === VIDRO ? 0.27 : 0.72, metalness: cor === ACO ? 0.32 : 0.07,
      });
      materiais.set(cor, m);
    }
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    pai.add(mesh);
    geometrias.add(g);
    return mesh;
  }
  function bloco(pai: THREE.Group, cor: string, w: number, h: number, d: number, x: number, y: number, z = 0) {
    return peca(pai, new THREE.BoxGeometry(w, h, d), cor, x, y, z);
  }
  function cilindro(pai: THREE.Group, cor: string, r1: number, r2: number, h: number, x: number, y: number, z = 0) {
    return peca(pai, new THREE.CylinderGeometry(r1, r2, h, 14), cor, x, y, z);
  }
  function junta(pai: THREE.Group, x: number, y: number, z = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    pai.add(g);
    return g;
  }
  function barra(pai: THREE.Group, cor: string, largura: number, espessura: number, x1: number, y1: number, x2: number, y2: number, z: number) {
    const l = Math.hypot(x2 - x1, y2 - y1);
    const b = bloco(pai, cor, l, largura, espessura, (x1 + x2) / 2, (y1 + y2) / 2, z);
    b.rotation.z = Math.atan2(y2 - y1, x2 - x1);
    return b;
  }
  function eixo(x: number, r: number, distanciaZ: number, cor: string) {
    for (const sinal of [-1, 1]) {
      const z = distanciaZ * sinal;
      const roda = junta(objeto, x, r + 0.01, z);
      cilindro(roda, BORRACHA, r, r, 0.19, 0, 0).rotation.x = Math.PI / 2;
      cilindro(roda, cor, r * 0.56, r * 0.56, 0.026, 0, 0, sinal * 0.102).rotation.x = Math.PI / 2;
      cilindro(roda, ACO, r * 0.24, r * 0.24, 0.032, 0, 0, sinal * 0.124).rotation.x = Math.PI / 2;
      for (let i = 0; i < 3; i++) {
        const detalhe = bloco(roda, "#e2e8f0", r * 0.68, r * 0.095, 0.012, 0, 0, sinal * 0.125);
        detalhe.rotation.z = Math.PI / 3 * i;
      }
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5;
        const d = bloco(roda, "#343e50", r * 0.29, r * 0.075, 0.158, Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98);
        d.rotation.z = a + Math.PI / 2;
      }
      roda.userData.raio = r;
      rodas.push(roda);
    }
  }
  function cabine(x: number, y: number, w: number, h: number, d: number, cor: string) {
    bloco(objeto, cor, w, h * 0.38, d, x, y + h * 0.19);
    bloco(objeto, VIDRO, w * 0.90, h * 0.60, d * 0.96, x, y + h * 0.65);
    bloco(objeto, cor, w + 0.08, 0.068, d + 0.07, x, y + h);
    for (const z of [-d / 2, d / 2]) {
      for (const k of [-1, 1]) {
        bloco(objeto, cor, 0.062, h * 0.71, 0.037, x + k * w * 0.46, y + h * 0.62, z);
      }
      bloco(objeto, "#d3eff0", w * 0.36, 0.045, 0.012, x + w * 0.15, y + h * 0.8, z);
      bloco(objeto, ACO, 0.11, 0.043, 0.032, x + w * 0.18, y + h * 0.25, z);
      const operador = peca(objeto, new THREE.SphereGeometry(0.086, 10, 8), "#a86d51", x + w * 0.05, y + h * 0.54, z * 1.027);
      operador.scale.z = 0.45;
      peca(objeto, new THREE.SphereGeometry(0.092, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), AMARELO, x + w * 0.05, y + h * 0.561, z * 1.073);
    }
  }
  function sinalizador(x: number, y: number) {
    cilindro(objeto, ACO, 0.065, 0.065, 0.034, x, y);
    const lampada = cilindro(objeto, "#ff982c", 0.049, 0.057, 0.066, x, y + 0.048);
    return (t: number) => {
      lampada.material.emissive.setHex(0xff6a10);
      lampada.material.emissiveIntensity = 0.17 + 0.75 * Math.pow((Math.sin(t * 7) + 1) * 0.5, 5);
    };
  }
  function balde(pai: THREE.Group, w: number, h: number, d: number) {
    const b = junta(pai, 0, 0);
    bloco(b, ACO, w * 0.93, 0.044, d, w * 0.31, -h * 0.48);
    bloco(b, ACO, 0.052, h, d, -w * 0.15, 0);
    for (const z of [-d * 0.48, d * 0.48]) {
      const forma = new THREE.Shape();
      forma.moveTo(-w * 0.18, h * 0.5);
      forma.lineTo(w * 0.28, h * 0.27);
      forma.lineTo(w * 0.78, -h * 0.5);
      forma.lineTo(-w * 0.18, -h * 0.5);
      forma.closePath();
      peca(b, new THREE.ExtrudeGeometry(forma, { depth: 0.025, bevelEnabled: false }), "#536078", 0, 0, z);
    }
    for (let i = -2; i <= 2; i++) {
      bloco(b, "#a7b3c1", 0.10, 0.042, d * 0.12, w * 0.83, -h * 0.48, i * d * 0.18);
    }
    return b;
  }
  return { objeto, materiais, geometrias, rodas, roda: eixo, peca, bloco, cilindro, junta, barra, cabine, sinalizador, balde };
}

export function criarMaquinaCanteiro3d(tipo: string): MaquinaCanteiro3d | null {
  if (!["betoneira", "retro", "bobcat", "empilhadeira"].includes(tipo)) return null;
  const k = kit();
  const { objeto, peca, bloco, cilindro, barra, junta, balde, cabine, roda, sinalizador } = k;
  let animar: (tempo: number, andando: boolean, acao: string | undefined, fase: number, ganho: number) => void;
  if (tipo === "betoneira") {
    bloco(objeto, ACO, 2.11, 0.145, 0.66, 0, 0.37);
    bloco(objeto, "#203661", 0.61, 0.12, 0.74, 0.83, 0.43);
    cabine(0.74, 0.46, 0.57, 0.62, 0.64, "#315fa5");
    for (const z of [-0.29, 0.29]) {
      bloco(objeto, "#fff0b0", 0.05, 0.099, 0.126, 1.072, 0.52, z);
      bloco(objeto, "#da553e", 0.075, 0.084, 0.11, -1.07, 0.43, z);
    }
    const apoio = junta(objeto, -0.27, 0.81);
    apoio.rotation.z = 0.14;
    const tambor = junta(apoio, 0, 0);
    const perfil = [[0.10,-0.64],[0.24,-0.56],[0.355,-0.32],[0.362,0.15],[0.29,0.36],[0.13,0.52],[0,0.53]];
    peca(tambor, new THREE.LatheGeometry(perfil.map(([r,x]) => new THREE.Vector2(r,x)), 20), LARANJA, 0, 0).rotation.z = -Math.PI / 2;
    // Painted tabs on the actual spinning surface, so side view still shows rotation.
    for (let j = 0; j < 7; j++) {
      const a = Math.PI * 2 * j / 7;
      const guia = junta(tambor, 0, 0);
      guia.rotation.x = a;
      for (let i = 0; i < 3; i++) {
        const faixa = bloco(guia, j % 2 ? "#ffb17d" : "#fff1d5", 0.13, 0.025, 0.061, -0.22 + i * 0.14, 0.361, i * 0.023);
        faixa.rotation.y = -0.18;
      }
    }
    const calha = bloco(objeto, ACO, 0.34, 0.072, 0.23, -1.04, 0.55);
    calha.rotation.z = 0.29;
    roda(-0.77, 0.176, 0.31, "#aec1d0");
    roda(-0.40, 0.176, 0.31, "#aec1d0");
    roda(0.75, 0.187, 0.31, "#aec1d0");
    const piscar = sinalizador(0.73, 1.14);
    animar = (t) => { tambor.rotation.x = t * 2.35; piscar(t); };
  } else if (tipo === "retro") {
    bloco(objeto, AMARELO, 1.54, 0.27, 0.61, 0.06, 0.42);
    bloco(objeto, "#c8782b", 1.57, 0.085, 0.65, 0.03, 0.33);
    cabine(-0.22, 0.53, 0.62, 0.67, 0.60, AMARELO);
    bloco(objeto, "#df8f29", 0.57, 0.24, 0.54, 0.46, 0.60);
    cilindro(objeto, ACO, 0.042, 0.05, 0.29, 0.53, 0.86, 0.14);
    for (let i = 0; i < 4; i++) bloco(objeto, ACO, 0.03, 0.08, 0.012, 0.42 + i * 0.071, 0.61, 0.281);
    roda(-0.48, 0.285, 0.32, AMARELO);
    roda(0.56, 0.189, 0.32, AMARELO);
    const traseiro = junta(objeto, -0.69, 0.63);
    barra(traseiro, AMARELO, 0.105, 0.24, 0, 0, -0.53, 0, 0);
    barra(traseiro, "#ea8736", 0.058, 0.055, -0.02, 0.11, -0.43, 0.11, 0.15);
    const cotovelo = junta(traseiro, -0.53, 0);
    cilindro(cotovelo, ACO, 0.081, 0.081, 0.27, 0, 0).rotation.x = Math.PI / 2;
    barra(cotovelo, AMARELO, 0.09, 0.20, 0, 0, -0.48, 0, 0);
    const concha = junta(cotovelo, -0.48, 0);
    const pa = balde(concha, 0.23, 0.18, 0.38);
    pa.rotation.y = Math.PI;
    const frontal = junta(objeto, 0.57, 0.50);
    for (const lado of [-1, 1]) barra(frontal, AMARELO, 0.086, 0.07, 0, 0, 0.51, -0.20, lado * 0.24);
    balde(junta(frontal, 0.50, -0.19), 0.39, 0.22, 0.71);
    const piscar = sinalizador(-0.27, 1.26);
    animar = (t, andando, acao, fase, ganho) => {
      const cavando = acao === "cavar" ? Math.sin(fase * Math.PI * 1.1) * ganho : 0;
      traseiro.rotation.z = -0.52 + cavando * 0.20;
      cotovelo.rotation.z = 1.18 + cavando * 1.28;
      concha.rotation.z = -0.54 + cavando * 0.84;
      frontal.rotation.z = andando ? 0.05 + Math.sin(t * 6) * 0.013 : 0.02;
      piscar(t);
    };
  } else if (tipo === "bobcat") {
    bloco(objeto, "#e8edf4", 1.15, 0.33, 0.66, -0.15, 0.43);
    bloco(objeto, "#ee664e", 1.16, 0.075, 0.67, -0.15, 0.34);
    cabine(-0.13, 0.52, 0.57, 0.63, 0.61, "#3b4559");
    for (const z of [-0.315, 0.315]) {
      for (const x of [-0.27,-0.19,-0.11,-0.03]) bloco(objeto, "#46506a", 0.019, 0.19, 0.022, x, 0.93, z);
    }
    roda(-0.48, 0.215, 0.34, "#e3e8ed");
    roda(0.28, 0.215, 0.34, "#e3e8ed");
    const braco = junta(objeto, -0.51, 0.76);
    for (const z of [-0.34, 0.34]) {
      barra(braco, "#f0f3f6", 0.115, 0.082, 0, 0, 0.78, 0, z);
      barra(braco, "#d0d6de", 0.11, 0.08, 0.77, 0, 1.00, -0.38, z);
      barra(braco, ACO, 0.054, 0.059, 0.31, -0.12, 0.86, -0.18, z);
    }
    const concha = balde(junta(braco, 1.0, -0.36), 0.38, 0.24, 0.73);
    const terra = junta(concha, 0.08, -0.04);
    for (let i = 0; i < 5; i++) {
      const torr = peca(terra, new THREE.IcosahedronGeometry(0.147, 0), i % 2 ? "#966546" : "#b17e56", i % 2 ? 0.08 : -0.02, Math.abs(i - 2) * -0.011, (i - 2) * 0.116);
      torr.scale.set(1.22, 0.57, 1.22);
    }
    const descarga = junta(objeto, 0.96, 0.34);
    for (let i = 0; i < 9; i++) peca(descarga, new THREE.IcosahedronGeometry(0.043, 0), "#a57050", 0, 0, (i % 3 - 1) * 0.12);
    const piscar = sinalizador(-0.18, 1.2);
    animar = (t, andando, acao, fase, ganho) => {
      const despeja = acao === "despejar";
      braco.rotation.z = despeja ? ganho * 0.68 : (andando ? Math.sin(t * 7) * 0.017 : 0);
      concha.rotation.z = despeja ? -ganho * 1.16 : 0.08;
      terra.visible = !despeja || fase < 0.63;
      descarga.visible = despeja && fase > 0.52 && fase < 1.36;
      for (let i = 0; i < descarga.children.length; i++) {
        const pedra = descarga.children[i];
        const p = Math.max(0, Math.min(1, (fase - 0.53 - i * 0.023) * 2.1));
        pedra.position.x = p * (0.33 + i * 0.015);
        pedra.position.y = (1 - p * p) * (0.83 - i * 0.015) - 0.31;
        pedra.rotation.z = p * (i + 1);
        pedra.visible = p > 0 && p < 1;
      }
      piscar(t);
    };
  } else {
    bloco(objeto, LARANJA, 1.10, 0.31, 0.58, -0.32, 0.43);
    bloco(objeto, "#b24c38", 0.29, 0.22, 0.61, -0.77, 0.57);
    cabine(-0.27, 0.56, 0.61, 0.65, 0.53, "#303b4e");
    roda(-0.66, 0.162, 0.29, "#e4eaf2");
    roda(0.12, 0.231, 0.30, "#e4eaf2");
    for (const z of [-0.168, 0.168]) bloco(objeto, ACO, 0.09, 1.18, 0.065, 0.31, 0.75, z);
    bloco(objeto, ACO, 0.08, 0.054, 0.42, 0.32, 1.34);
    const elevador = junta(objeto, 0.39, 0.15);
    bloco(elevador, ACO, 0.072, 0.28, 0.43, 0, 0.12);
    for (const z of [-0.145, 0.145]) {
      bloco(elevador, "#8797ab", 0.69, 0.048, 0.076, 0.34, 0, z);
      bloco(elevador, "#bb8965", 0.65, 0.066, 0.076, 0.38, 0.047, z);
    }
    for (let i = 0; i < 3; i++) bloco(elevador, "#b78461", 0.13, 0.049, 0.51, 0.16 + i * 0.22, 0.087);
    for (const x of [0.23, 0.50]) for (const z of [-0.109, 0.109]) {
      bloco(elevador, "#b9c5cd", 0.255, 0.21, 0.205, x, 0.215, z);
      bloco(elevador, "#d5dce0", 0.255, 0.028, 0.207, x, 0.285, z);
    }
    bloco(elevador, "#c9d3db", 0.26, 0.19, 0.26, 0.34, 0.415);
    const piscar = sinalizador(-0.34, 1.26);
    animar = (t, andando) => {
      const ciclo = THREE.MathUtils.smoothstep(Math.sin(t * 1.42), -0.28, 0.85);
      elevador.position.y = 0.15 + ciclo * (andando ? 0.19 : 0.46);
      piscar(t);
    };
  }

  objeto.scale.setScalar(ESCALA_VEICULO_CANTEIRO);
  let ultimoT: number | undefined;
  let giro = 0;
  let fase = 0;
  let ultimaAcao: string | undefined;
  let ganho = 0;
  return {
    objeto,
    atualizar(tempo, andando, acao) {
      const dt = ultimoT === undefined ? 0 : Math.min(Math.max(tempo - ultimoT, 0), 0.1);
      ultimoT = tempo;
      if (andando) giro += dt * 1.45;
      if (acao !== ultimaAcao) {
        ultimaAcao = acao;
        fase = 0;
      }
      if (acao) fase += dt;
      const descendo = acao === "despejar" && fase > 1.48;
      ganho = THREE.MathUtils.damp(ganho, acao && !descendo ? 1 : 0, 6, dt);
      for (const r of k.rodas) r.rotation.z = -giro / (r.userData.raio as number);
      animar(tempo, andando, acao, fase, ganho);
    },
    dispose() {
      for (const g of k.geometrias) g.dispose();
      for (const m of k.materiais.values()) m.dispose();
      objeto.clear();
    },
  };
}
