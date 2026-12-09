import * as T from "three";
import type { Canteiro } from "@/react-app/utils/centralEquipe/iaOperarios";
import { CHAO, caixa, cilindro, concretoCor, palete } from "./canteiroObra3d";

/**
 * Máquinas trabalhando no canteiro, todas ligadas entre si:
 * - caminhão de paletes parado na entrada; o bobcat tira os paletes, leva até a área de descarga ao pé da grua;
 * - a grua gira, corre o carrinho, desce o gancho, iça o palete da área de descarga e põe na laje de cima;
 * - as BTs (caminhões betoneira) entram de ré pelo portão de veículos, encostam no cocho da bomba-lança, despejam e saem;
 *   enquanto despejam, a lança vai concretando os baldrames da fundação (o concreto sobe dentro das formas);
 * - a escavadeira (PC) cava a cava dos fundos e carrega o caminhão caçamba, que bascula quando enche.
 */
const amarelo = 0xf2c230, grafite = 0x2a2f33, vidro = 0x9fc3d6, cinzaAco = 0x8a8f94, concretoFresco = 0x8f8c86;

const suave = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
function angDif(a: number, b: number) {
  let d = (b - a) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return d;
}
const aproximar = (atual: number, alvo: number, passo: number) => (Math.abs(alvo - atual) <= passo ? alvo : atual + Math.sign(alvo - atual) * passo);
const girarPara = (atual: number, alvo: number, passo: number) => {
  const d = angDif(atual, alvo);
  return Math.abs(d) <= passo ? alvo : atual + Math.sign(d) * passo;
};
function roda(pai: T.Object3D, x: number, y: number, z: number, r: number, largura: number) {
  const m = cilindro(pai, 0x22262a, x, y, z, r, largura); m.rotation.z = Math.PI / 2;
  cilindro(pai, 0x9aa3a8, x + Math.sign(x) * (largura / 2 + .005), y, z, r * .45, .02).rotation.z = Math.PI / 2;
  return m;
}
/** Barra reta entre dois pontos (tirantes, cabos). */
function barra(pai: T.Object3D, a: T.Vector3, b: T.Vector3, espessura: number, cor: number) {
  const m = caixa(pai, cor, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, espessura, espessura, a.distanceTo(b));
  m.lookAt(pai.localToWorld(b.clone()));
  return m;
}
/** Giroflex: luz âmbar no teto das máquinas, pisca em todas ao mesmo tempo. */
const GIROFLEX = new T.MeshStandardMaterial({ color: 0xffa000, emissive: 0xff7a00, emissiveIntensity: 1, roughness: .3 });
function giroflex(pai: T.Object3D, x: number, y: number, z: number) {
  const m = new T.Mesh(new T.CylinderGeometry(.09, .1, .16, 10), GIROFLEX); m.position.set(x, y, z); pai.add(m);
  return m;
}
/** Poeira e fumaça: sprites macios que sobem, crescem e somem (piscina reaproveitada, sem criar objetos a cada quadro). */
function criarParticulas(cena: T.Object3D) {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const ctx = c.getContext("2d");
  if (ctx) {
    const gr = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.5, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 64, 64);
  }
  const mapa = new T.CanvasTexture(c);
  const pool = Array.from({ length: 160 }, () => {
    const m = new T.SpriteMaterial({ map: mapa, transparent: true, depthWrite: false, opacity: 0 });
    m.userData.outlineParameters = { visible: false };
    const sp = new T.Sprite(m); sp.visible = false; cena.add(sp);
    return { sp, m, vida: 0, total: 1, vel: new T.Vector3(), tamanho: 1, opac: .5 };
  });
  let prox = 0;
  const vento = new T.Vector3(.35, 0, .2);
  return {
    soltar(p: T.Vector3, cor: number, tamanho: number, vida: number, subida: number, opac = .45, espalha = .3) {
      const q = pool[prox = (prox + 1) % pool.length];
      q.sp.position.copy(p); q.m.color.setHex(cor); q.vida = q.total = vida; q.tamanho = tamanho; q.opac = opac; q.sp.visible = true;
      q.vel.set((Math.random() - .5) * espalha, subida, (Math.random() - .5) * espalha);
    },
    atualizar(dt: number) {
      for (const q of pool) {
        if (q.vida <= 0) continue;
        q.vida -= dt;
        const u = 1 - q.vida / q.total;
        q.sp.position.addScaledVector(q.vel, dt).addScaledVector(vento, dt);
        q.vel.multiplyScalar(1 - .5 * dt);
        q.sp.scale.setScalar(q.tamanho * (1 + 1.6 * u));
        q.m.opacity = q.opac * (1 - u) * Math.min(1, u / .12);
        if (q.vida <= 0) q.sp.visible = false;
      }
    },
  };
}

/** Cabine de caminhão na frente (+z local), com para-brisa, grade e para-choque. */
function cabineCaminhao(pai: T.Object3D, cor: number, z: number) {
  caixa(pai, cor, 0, 1.75, z, 2.35, 1.9, 1.6);
  caixa(pai, vidro, 0, 2.15, z + .81, 2.1, .8, .02);
  for (const s of [-1, 1]) caixa(pai, vidro, s * 1.18, 2.15, z + .2, .02, .7, .9);
  caixa(pai, grafite, 0, .95, z + .82, 2.3, .4, .12);
  for (const s of [-.85, .85]) caixa(pai, 0xfff3cf, s, 1.05, z + .83, .3, .15, .04);
  // Escapamento vertical atrás da cabine, giroflex no teto e retrovisores.
  cilindro(pai, 0x3c3f42, 1.05, 2.3, z - .88, .06, 1.6);
  giroflex(pai, .6, 2.78, z - .3);
  for (const s of [-1, 1]) caixa(pai, grafite, s * 1.32, 2.1, z + .6, .06, .35, .2);
}
/** Ponto de saída do escapamento de um caminhão montado com cabineCaminhao(…, z). */
const ESCAPE = (z: number) => new T.Vector3(1.05, 3.15, z - .88);

// ------------------------------------------------------------------------------------------------ grua
const GRUA = { x: 15.5, z: -17, altura: 16.6 };
const LAJE_TOPO = CHAO + 4 * 2.9 + .09;
const SEGURO = CHAO + 14.2; // gancho acima do prédio
const LINGA = 1.25; // do gancho ao fundo do palete

function criarGrua(cena: T.Object3D) {
  const base = new T.Group(); base.position.set(GRUA.x, CHAO, GRUA.z); cena.add(base);
  const H = GRUA.altura;
  caixa(base, concretoCor, 0, .3, 0, 2.4, .6, 2.4);
  for (const sx of [-.45, .45]) for (const sz of [-.45, .45]) caixa(base, amarelo, sx, H / 2, sz, .1, H, .1);
  for (let i = 0; i < H / 1.2; i++) {
    caixa(base, amarelo, 0, .6 + i * 1.2, .45, .9, .06, .06).rotation.z = i % 2 ? .75 : -.75;
    caixa(base, amarelo, .45, .6 + i * 1.2, 0, .06, .06, .9).rotation.x = i % 2 ? .75 : -.75;
  }
  const giro = new T.Group(); giro.position.y = H; base.add(giro);
  caixa(giro, 0x5d666e, 0, -.1, 0, 1.3, .3, 1.3);
  // Lança (para +z), contralança com contrapeso, torre do topo e tirantes.
  caixa(giro, amarelo, 0, .25, 9, .6, .55, 18.5);
  for (let i = 0; i < 15; i++) caixa(giro, amarelo, 0, .25, 1 + i * 1.2, .62, .5, .05).rotation.x = i % 2 ? .6 : -.6;
  caixa(giro, amarelo, 0, .25, -3.5, .6, .45, 7);
  caixa(giro, concretoCor, 0, -.35, -6.2, 1.4, 1.5, 1.3);
  caixa(giro, amarelo, 0, 2.2, 0, .35, 4, .35);
  barra(giro, new T.Vector3(0, 4.2, 0), new T.Vector3(0, .5, 12.5), .05, 0x3c3f42);
  barra(giro, new T.Vector3(0, 4.2, 0), new T.Vector3(0, .5, -6.5), .05, 0x3c3f42);
  caixa(giro, 0x2a3440, .9, -.6, .8, 1, 1.2, 1.2); caixa(giro, vidro, .9, -.5, 1.41, .9, .8, .02);
  // Carrinho, cabo e gancho.
  const carro = new T.Group(); carro.position.y = -.1; giro.add(carro);
  caixa(carro, 0x5d666e, 0, 0, 0, .8, .3, 1);
  const cabo = caixa(carro, 0x1f2328, 0, -.5, 0, .035, 1, .035); cabo.castShadow = false;
  const gancho = new T.Group(); carro.add(gancho);
  caixa(gancho, amarelo, 0, 0, 0, .4, .5, .28);
  cilindro(gancho, 0x3c3f42, 0, -.35, 0, .06, .25);
  const lingas = new T.Group(); gancho.add(lingas); lingas.visible = false;
  for (const sx of [-.5, .5]) for (const sz of [-.4, .4]) barra(lingas, new T.Vector3(0, -.4, 0), new T.Vector3(sx, -LINGA, sz), .02, 0x2e7d32);
  return { giro, carro, cabo, gancho, lingas };
}

// ------------------------------------------------------------------------------------------------ bomba-lança e BTs
const BOMBA = { x: 27, z: -1.3 }; // de frente para −z; cocho atrás (z ≈ 3,9)
const TORRE_LANCA = new T.Vector3(27, CHAO + 2.7, -3.3);
const L1 = 7, L2 = 10, PONTA_Y = 6; // ponta da lança 6 m acima do chão; dali desce o mangote
// Baldrames concretados, na ordem: do mais perto da bomba para o mais longe (z em mundo), x de 21,5 a 13,5.
const LINHAS_BALDRAME = [2, -1, -4];
const PEDACOS = 8;

function criarBomba(cena: T.Object3D) {
  const g = new T.Group(); g.position.set(BOMBA.x, CHAO, BOMBA.z); g.rotation.y = Math.PI; cena.add(g);
  caixa(g, grafite, 0, .8, 0, 2.2, .35, 10);
  cabineCaminhao(g, 0xf5f1e8, 4.2);
  caixa(g, 0xc62828, 0, 1.35, -.6, 2.4, .7, 7.4);
  caixa(g, 0xf5f1e8, 0, 1.75, -.6, 2.42, .12, 7.4);
  for (const z of [4.1, 1.4, -1.6, -3.3]) for (const s of [-1.08, 1.08]) roda(g, s, .52, z, .52, .42);
  // Cocho atrás, com concreto.
  caixa(g, cinzaAco, 0, 1.25, -5.25, 1.7, .8, 1.1); caixa(g, concretoFresco, 0, 1.6, -5.25, 1.5, .05, .9);
  // Patolas abertas.
  for (const z of [2.6, -3.2]) for (const s of [-1, 1]) {
    caixa(g, amarelo, s * 2.1, 1.25, z, 1.8, .25, .3);
    caixa(g, amarelo, s * 3, .65, z, .25, 1.2, .25);
    caixa(g, 0x5d666e, s * 3, .05, z, .7, .1, .7);
  }
  // Lança: torre giratória, dois braços (IK) e o trecho final pendurado com o mangote.
  const torre = new T.Group(); torre.position.copy(TORRE_LANCA); cena.add(torre);
  cilindro(torre, 0x5d666e, 0, -.35, 0, .75, .7);
  const s1 = new T.Group(); torre.add(s1);
  caixa(s1, amarelo, 0, 0, L1 / 2, .45, .5, L1); cilindro(s1, grafite, 0, 0, 0, .32, .6).rotation.z = Math.PI / 2;
  cilindro(s1, cinzaAco, 0, .32, L1 / 2, .09, L1).rotation.x = Math.PI / 2;
  const s2 = new T.Group(); s2.position.z = L1; s1.add(s2);
  caixa(s2, amarelo, 0, 0, L2 / 4, .4, .45, L2 / 2); caixa(s2, amarelo, 0, 0, 3 * L2 / 4, .34, .38, L2 / 2);
  cilindro(s2, grafite, 0, 0, 0, .28, .55).rotation.z = Math.PI / 2;
  cilindro(s2, cinzaAco, 0, .28, L2 / 2, .08, L2).rotation.x = Math.PI / 2;
  const ponta = new T.Group(); ponta.position.z = L2; s2.add(ponta);
  caixa(ponta, amarelo, 0, -1.25, 0, .26, 2.5, .26);
  cilindro(ponta, 0x1f2328, 0, -3.5, 0, .08, 2);
  const jorro = cilindro(ponta, concretoFresco, 0, -4.5 - (PONTA_Y - 4.5 - .2) / 2, 0, .1, PONTA_Y - 4.5 - .2);
  jorro.visible = false; jorro.castShadow = false;
  const posicionar = (alvo: T.Vector3) => {
    const dx = alvo.x - TORRE_LANCA.x, dz = alvo.z - TORRE_LANCA.z;
    torre.rotation.y = Math.atan2(dx, dz);
    const dh = Math.hypot(dx, dz), dy = CHAO + PONTA_Y - TORRE_LANCA.y;
    const r = Math.min(Math.hypot(dh, dy), L1 + L2 - .01);
    const e = Math.acos(T.MathUtils.clamp((r * r - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));
    const a1 = Math.atan2(dy, dh) + Math.atan2(L2 * Math.sin(e), L1 + L2 * Math.cos(e));
    s1.rotation.x = -a1; s2.rotation.x = e; ponta.rotation.x = a1 - e;
  };
  // Concreto dentro das formas de baldrame: cresce por pedaço quando a lança passa.
  const enchimentos = LINHAS_BALDRAME.map(z => Array.from({ length: PEDACOS }, (_, i) => {
    const m = caixa(cena, concretoFresco, 21.5 - (i + .5), CHAO, z, 1.02, .01, .27);
    m.visible = false; m.castShadow = false;
    return m;
  }));
  return { posicionar, jorro, enchimentos };
}

function criarBT(cena: T.Object3D, corCabine: number, corFaixa: number) {
  const g = new T.Group(); g.visible = false; cena.add(g);
  caixa(g, grafite, 0, .78, 0, 2.2, .32, 7.6);
  cabineCaminhao(g, corCabine, 2.9);
  for (const z of [2.9, -1.6, -2.9]) for (const s of [-1.05, 1.05]) roda(g, s, .5, z, .5, .4);
  caixa(g, 0x5d666e, 0, 1.15, -1, 2, .4, 4.6);
  const tambor = new T.Group(); tambor.position.set(0, 2.25, -1.1); tambor.rotation.x = .2; g.add(tambor);
  const giro = new T.Group(); tambor.add(giro);
  const perfil = [[.3, -2.4], [1.0, -1.8], [1.2, -.6], [1.15, .6], [.85, 1.6], [.45, 2.3], [.35, 2.45]].map(([r, y]) => new T.Vector2(r, y));
  const casco = new T.Mesh(new T.LatheGeometry(perfil, 28), new T.MeshStandardMaterial({ color: 0xf5f1e8, roughness: .5 }));
  casco.rotation.x = -Math.PI / 2; casco.castShadow = true; giro.add(casco);
  // Faixas em espiral: mostram o tambor girando.
  for (let k = 0; k < 3; k++) {
    const faixa = new T.Group(); faixa.rotation.z = k * 2 * Math.PI / 3; giro.add(faixa);
    for (let i = 0; i < 5; i++) {
      const zf = -1.6 + i * .75, raio = 1.17 - Math.abs(zf + .2) * .12;
      const p = caixa(faixa, corFaixa, 0, raio, zf, .5, .04, .7); p.rotation.z = i * .35;
      p.position.applyAxisAngle(new T.Vector3(0, 0, 1), i * .35);
    }
  }
  const bica = new T.Group(); bica.position.set(0, 1.85, -3.55); g.add(bica);
  caixa(bica, cinzaAco, 0, -.25, -.45, .4, .08, 1.1).rotation.x = -.5;
  const jorro = cilindro(bica, concretoFresco, 0, -.75, -.95, .09, .55); jorro.visible = false; jorro.castShadow = false;
  return { g, giro, jorro };
}

// ------------------------------------------------------------------------------------------------ escavadeira e caçamba
const PC = { x: 38, z: -10 };
const CACAMBA = { x: 43.5, z: -8.5 };
function criarEscavadeira(cena: T.Object3D) {
  const g = new T.Group(); g.position.set(PC.x, CHAO, PC.z); cena.add(g);
  for (const s of [-1.2, 1.2]) {
    caixa(g, grafite, s, .42, 0, .65, .84, 4.2);
    for (let i = 0; i < 5; i++) cilindro(g, 0x4a5056, s, .42, -1.6 + i * .8, .3, .7).rotation.z = Math.PI / 2;
  }
  caixa(g, grafite, 0, .8, 0, 1.8, .4, 2);
  const sup = new T.Group(); sup.position.y = 1.05; g.add(sup);
  cilindro(sup, 0x3c3f42, 0, 0, 0, .9, .2);
  caixa(sup, amarelo, 0, .55, -.4, 2.6, .9, 2.9);
  caixa(sup, amarelo, 0, .65, -1.95, 2.6, 1.1, .6);
  caixa(sup, grafite, .4, 1.1, -1.2, .9, .1, 1);
  const cab = new T.Group(); cab.position.set(-.75, 1, .7); sup.add(cab);
  giroflex(cab, 0, 1.68, -.3);
  cilindro(sup, 0x3c3f42, .75, 1.55, -1.35, .06, .6);
  caixa(cab, amarelo, 0, .8, 0, 1, 1.6, 1.3);
  caixa(cab, vidro, 0, .95, .66, .9, 1.1, .02); caixa(cab, vidro, -.51, .95, 0, .02, 1.1, 1.1);
  const lanca = new T.Group(); lanca.position.set(.35, 1.35, 1.1); sup.add(lanca);
  caixa(lanca, amarelo, 0, 0, 2.6, .42, .55, 5.2);
  cilindro(lanca, cinzaAco, 0, -.35, 1.6, .08, 2.6).rotation.x = Math.PI / 2;
  const braco = new T.Group(); braco.position.z = 5.2; lanca.add(braco);
  caixa(braco, amarelo, 0, 0, 1.5, .34, .45, 3);
  const concha = new T.Group(); concha.position.z = 3; braco.add(concha);
  caixa(concha, 0x5d666e, 0, -.2, .35, .95, .55, .7);
  for (let i = 0; i < 4; i++) caixa(concha, 0x3c3f42, -.36 + i * .24, -.48, .68, .1, .12, .14);
  const terra = new T.Mesh(new T.SphereGeometry(.42, 10, 8), new T.MeshStandardMaterial({ color: 0x7a5c3e, roughness: 1 }));
  terra.position.set(0, .05, .35); terra.scale.y = .6; terra.visible = false; concha.add(terra);
  return { sup, lanca, braco, concha, terra };
}
function criarCacamba(cena: T.Object3D) {
  const g = new T.Group(); g.position.set(CACAMBA.x, CHAO, CACAMBA.z); cena.add(g);
  caixa(g, grafite, 0, .8, 0, 2.2, .35, 7);
  cabineCaminhao(g, 0xe96e36, 2.7);
  for (const z of [2.7, -1.6, -2.9]) for (const s of [-1.08, 1.08]) roda(g, s, .52, z, .52, .42);
  const bascula = new T.Group(); bascula.position.set(0, 1.05, -3.3); g.add(bascula);
  caixa(bascula, 0xe96e36, 0, .05, 2.25, 2.35, .1, 4.5);
  for (const s of [-1.13, 1.13]) caixa(bascula, 0xe96e36, s, .6, 2.25, .1, 1.1, 4.5);
  caixa(bascula, 0xe96e36, 0, .6, 4.47, 2.35, 1.1, .1);
  caixa(bascula, 0xd0602e, 0, .6, .03, 2.35, 1.1, .08);
  const carga = caixa(bascula, 0x7a5c3e, 0, .1, 2.25, 2.1, 1, 4.3); carga.visible = false;
  const monte = new T.Mesh(new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0x7a5c3e, roughness: 1 }));
  monte.position.set(CACAMBA.x, CHAO, CACAMBA.z - 6.2); monte.scale.set(1.4, .5, 1.2); cena.add(monte);
  return { bascula, carga, monte };
}

// ------------------------------------------------------------------------------------------------ bobcat e caminhão de paletes
const CARRETA = { x: 38, z: 10.5 };
const VAGAS_CARRETA = [41.6, 40.3, 39, 37.7, 36.4];
const VAGAS_DESCARGA = [18.4, 19.8, 21.2, 22.6, 24].map(x => new T.Vector3(x, CHAO, -11.45));
const VAGAS_LAJE = [6, 7.6, 9.2].flatMap(x => [-18, -16].map(z => new T.Vector3(x, LAJE_TOPO, z)));
const BASE_BOBCAT = { x: 33.5, z: 5.5 };
const VAGAS_ESTOQUE = [25.6, 27, 28.4, 29.8].map(x => new T.Vector3(x, CHAO, -21.45));
const VAGA_CIMENTO = new T.Vector3(16.5, CHAO, -10.45);
function criarCarreta(cena: T.Object3D) {
  const g = new T.Group(); g.position.set(CARRETA.x, CHAO, CARRETA.z); g.rotation.y = -Math.PI / 2; cena.add(g);
  caixa(g, grafite, 0, .8, -.6, 2.2, .35, 8.6);
  cabineCaminhao(g, 0x1565c0, 3.1);
  for (const z of [3.1, -2.2, -3.5]) for (const s of [-1.08, 1.08]) roda(g, s, .52, z, .52, .42);
  caixa(g, 0x8a7a63, 0, 1.12, -1.15, 2.4, .12, 6.4);
  for (const s of [-1.18, 1.18]) caixa(g, 0x5d666e, s, 1.3, -1.15, .05, .25, 6.4);
  caixa(g, 0x3c3f42, 0, 1.75, 2.15, 2.3, 1.1, .12);
  return g;
}
function criarBobcat(cena: T.Object3D) {
  const g = new T.Group(); g.position.set(BASE_BOBCAT.x, CHAO, BASE_BOBCAT.z); cena.add(g);
  for (const s of [-.78, .78]) for (const z of [-.55, .55]) roda(g, s, .32, z, .32, .25);
  caixa(g, 0xf5f1e8, 0, .75, -.25, 1.3, .7, 1.9);
  caixa(g, grafite, 0, 1.1, -.95, 1.3, .3, .5);
  const gaiola = new T.Group(); gaiola.position.set(0, 1.1, 0); g.add(gaiola);
  giroflex(gaiola, 0, 1.13, -.35);
  cilindro(g, 0x3c3f42, .45, 1.35, -1.05, .04, .4);
  for (const sx of [-.55, .55]) for (const sz of [-.55, .55]) caixa(gaiola, grafite, sx, .5, sz, .07, 1, .07);
  caixa(gaiola, grafite, 0, 1.02, 0, 1.2, .06, 1.2);
  caixa(gaiola, vidro, 0, .5, .56, 1.05, .9, .02);
  for (const s of [-.72, .72]) caixa(g, 0xf5f1e8, s, 1.25, .2, .14, .2, 1.9).rotation.x = .25;
  const garfo = new T.Group(); garfo.position.set(0, .1, 1.25); g.add(garfo);
  caixa(garfo, grafite, 0, .45, 0, 1.2, .9, .08);
  for (const s of [-.3, .3]) caixa(garfo, grafite, s, .02, .55, .1, .05, 1.1);
  return { g, garfo };
}

type Lugar = { onde: "carreta" | "descarga" | "estoque" | "cimento"; vaga: number };
type Passo =
  | { tipo: "mover"; pts: { x: number; z: number }[]; re?: boolean }
  | { tipo: "garfo"; y: number }
  | { tipo: "pegar"; de: Lugar }
  | { tipo: "soltar"; em: Lugar }
  | { tipo: "esperar"; s: number };

/** Monta as máquinas; devolve a função que anima tudo a cada quadro. */
export function montarMaquinas(cena: T.Object3D, canteiro?: Canteiro) {
  const grua = criarGrua(cena);
  const bomba = criarBomba(cena);
  const bts = [criarBT(cena, 0xf5f1e8, 0xe96e36), criarBT(cena, 0x1565c0, 0x1565c0)];
  const pc = criarEscavadeira(cena);
  const fumaca = criarParticulas(cena);
  let bobAndando = false, relogio = 0;
  const cac = criarCacamba(cena);
  const carreta = criarCarreta(cena);
  const bob = criarBobcat(cena);

  // Paletes: na carreta, na área de descarga e na laje.
  const naCarreta: (T.Object3D | null)[] = [];
  const encherCarreta = () => VAGAS_CARRETA.forEach((x, i) => {
    if (naCarreta[i]) return;
    naCarreta[i] = palete(cena, x, CHAO + 1.18, CARRETA.z, i % 3 === 2 ? "cimento" : "blocos");
  });
  encherCarreta();
  const naDescarga: (T.Object3D | null)[] = VAGAS_DESCARGA.map((v, i) => (i < 2 ? palete(cena, v.x, v.y, v.z, i ? "cimento" : "blocos") : null));
  const naLaje: (T.Object3D | null)[] = VAGAS_LAJE.map((v, i) => (i < 2 ? palete(cena, v.x, v.y, v.z) : null));
  let proximaLaje = 2;
  void carreta;
  const noEstoque: (T.Object3D | null)[] = VAGAS_ESTOQUE.map((v, i) => (i < 2 ? palete(cena, v.x, v.y, v.z, "blocos") : null));
  const naBetoneira: (T.Object3D | null)[] = [null];
  let sacosAntes = 0;
  const vagas = { carreta: naCarreta, descarga: naDescarga, estoque: noEstoque, cimento: naBetoneira };
  const posicao = (l: Lugar) => (l.onde === "descarga" ? VAGAS_DESCARGA[l.vaga] : l.onde === "estoque" ? VAGAS_ESTOQUE[l.vaga] : VAGA_CIMENTO);
  let sorte = 12345;
  const acaso = () => { sorte = (sorte * 16807) % 2147483647; return sorte / 2147483647; };

  // ---- bobcat: fila de passos
  let fila: Passo[] = [], rumoBob = -Math.PI / 2, carregado: T.Object3D | null = null;
  // Escolhe o próximo serviço conforme o que falta: bloco para a grua, cimento na betoneira, estoque nos fundos ou
  // reabastecer a grua com o estoque. Cada serviço tem seu trajeto; o sorteio só desempata entre os possíveis.
  const planejar = () => {
    const tipo = (p: T.Object3D | null) => (p ? (p.userData.carga as string) : "");
    const livre = (l: (T.Object3D | null)[]) => l.findIndex(p => !p);
    const opcoes: { peso: number; de: Lugar; em: Lugar }[] = [];
    const bloco = naCarreta.findIndex(p => p && tipo(p) !== "cimento"), cimento = naCarreta.findIndex(p => tipo(p) === "cimento");
    const dLivre = livre(naDescarga), eLivre = livre(noEstoque), eCheio = noEstoque.findIndex(Boolean);
    if (bloco >= 0 && dLivre >= 0) opcoes.push({ peso: 3, de: { onde: "carreta", vaga: bloco }, em: { onde: "descarga", vaga: dLivre } });
    if (cimento >= 0 && !naBetoneira[0]) opcoes.push({ peso: 4, de: { onde: "carreta", vaga: cimento }, em: { onde: "cimento", vaga: 0 } });
    if (eLivre >= 0) {
      const qualquer = naCarreta.findIndex(Boolean);
      if (qualquer >= 0) opcoes.push({ peso: 1.2, de: { onde: "carreta", vaga: qualquer }, em: { onde: "estoque", vaga: eLivre } });
    }
    if (eCheio >= 0 && dLivre >= 0) opcoes.push({ peso: naCarreta.some(Boolean) ? 1 : 3, de: { onde: "estoque", vaga: eCheio }, em: { onde: "descarga", vaga: dLivre } });
    if (!opcoes.length) {
      if (!naCarreta.some(Boolean)) encherCarreta(); // chegou outro caminhão de paletes
      fila = [{ tipo: "esperar", s: 3 }]; return;
    }
    let r = acaso() * opcoes.reduce((s, o) => s + o.peso, 0), escolha = opcoes[0];
    for (const o of opcoes) { r -= o.peso; if (r <= 0) { escolha = o; break; } }
    const { de, em } = escolha;
    fila = [];
    // Ir buscar.
    let x0: number, z0: number;
    if (de.onde === "carreta") {
      const bx = VAGAS_CARRETA[de.vaga];
      fila.push({ tipo: "mover", pts: [{ x: bx, z: 5.5 }, { x: bx, z: 7.85 }] }, { tipo: "garfo", y: 1.12 }, { tipo: "pegar", de },
        { tipo: "garfo", y: 1.4 }, { tipo: "mover", pts: [{ x: bx, z: 5.5 }], re: true }, { tipo: "garfo", y: .35 });
      x0 = bx; z0 = 5.5;
    } else {
      const sx = VAGAS_ESTOQUE[de.vaga].x;
      fila.push({ tipo: "mover", pts: [{ x: 30.8, z: 5.5 }, { x: 30.8, z: -18 }, { x: sx, z: -18 }, { x: sx, z: -19.6 }] },
        { tipo: "garfo", y: .03 }, { tipo: "pegar", de }, { tipo: "garfo", y: .35 }, { tipo: "mover", pts: [{ x: sx, z: -18 }], re: true });
      x0 = sx; z0 = -18;
    }
    void x0;
    // Levar.
    const viaLeste = z0 > 0 ? [{ x: 30.8, z: 5.5 }] : [{ x: 30.8, z: -18 }];
    let volta: { x: number; z: number }[];
    if (em.onde === "estoque") {
      const sx = VAGAS_ESTOQUE[em.vaga].x;
      fila.push({ tipo: "mover", pts: [...viaLeste, { x: 30.8, z: -18 }, { x: sx, z: -18 }, { x: sx, z: -19.6 }] });
      fila.push({ tipo: "garfo", y: .02 }, { tipo: "soltar", em }, { tipo: "garfo", y: .1 }, { tipo: "mover", pts: [{ x: sx, z: -18 }], re: true });
      volta = [{ x: 30.8, z: -18 }, { x: 30.8, z: 5.5 }];
    } else {
      const dx = em.onde === "descarga" ? VAGAS_DESCARGA[em.vaga].x : VAGA_CIMENTO.x, parar = em.onde === "descarga" ? -9.6 : -8.6;
      fila.push({ tipo: "mover", pts: [...viaLeste, { x: 30.8, z: -8.3 }, { x: dx, z: -8.3 }, { x: dx, z: parar }] });
      fila.push({ tipo: "garfo", y: .02 }, { tipo: "soltar", em }, { tipo: "garfo", y: .1 }, { tipo: "mover", pts: [{ x: dx, z: -8.3 }], re: true });
      volta = [{ x: 30.8, z: -8.3 }, { x: 30.8, z: 5.5 }];
    }
    fila.push({ tipo: "mover", pts: [...volta, { x: BASE_BOBCAT.x, z: BASE_BOBCAT.z }] });
  };
  const andarBobcat = (dt: number) => {
    if (!fila.length) planejar();
    const p = fila[0];
    if (p.tipo === "esperar") { p.s -= dt; if (p.s <= 0) fila.shift(); return; }
    if (p.tipo === "garfo") {
      bob.garfo.position.y = aproximar(bob.garfo.position.y, p.y, .6 * dt);
      if (bob.garfo.position.y === p.y) fila.shift();
      return;
    }
    if (p.tipo === "pegar") {
      const lista = vagas[p.de.onde], pal = lista[p.de.vaga];
      if (pal) { lista[p.de.vaga] = null; bob.garfo.add(pal); pal.position.set(0, .05, .62); pal.rotation.set(0, 0, 0); carregado = pal; }
      fila.shift(); return;
    }
    if (p.tipo === "soltar") {
      if (carregado) {
        const v = posicao(p.em);
        cena.attach(carregado); carregado.position.set(v.x, CHAO, v.z); carregado.rotation.set(0, carregado.rotation.y, 0);
        vagas[p.em.onde][p.em.vaga] = carregado; carregado = null;
      }
      fila.shift(); return;
    }
    // mover: gira no lugar (esterçamento por derrapagem) e depois anda reto.
    const alvo = p.pts[0], dx = alvo.x - bob.g.position.x, dz = alvo.z - bob.g.position.z, d = Math.hypot(dx, dz);
    if (d < .02) { p.pts.shift(); if (!p.pts.length) fila.shift(); return; }
    const rumo = Math.atan2(dx, dz) + (p.re ? Math.PI : 0);
    if (Math.abs(angDif(rumoBob, rumo)) > .02) { rumoBob = girarPara(rumoBob, rumo, 1.8 * dt); bob.g.rotation.y = rumoBob; return; }
    bobAndando = true;
    const passo = Math.min(d, (p.re ? 1.4 : 2.4) * dt);
    bob.g.position.x += dx / d * passo; bob.g.position.z += dz / d * passo;
  };

  // ---- grua: máquina de estados
  type EstadoGrua = "ocioso" | "indo" | "descendo" | "subindo" | "levando" | "baixando" | "voltando";
  let eg: EstadoGrua = "ocioso", giroG = Math.PI * 1.25, raioG = 8, cabo = 3, vagaG = -1, pendurado: T.Object3D | null = null, esperaG = 0;
  let alvoGiro = giroG, alvoRaio = raioG;
  const mirar = (v: T.Vector3) => { const dx = v.x - GRUA.x, dz = v.z - GRUA.z; alvoGiro = Math.atan2(dx, dz); alvoRaio = Math.hypot(dx, dz); };
  const caboPara = (yGancho: number) => GRUA.altura - .1 - (yGancho - CHAO);
  const andarGrua = (dt: number) => {
    const chegouPlano = () => giroG === alvoGiro && raioG === alvoRaio;
    giroG = girarPara(giroG, alvoGiro, .28 * dt); raioG = aproximar(raioG, alvoRaio, 1.4 * dt);
    const pronto = (alvoCabo: number) => { cabo = aproximar(cabo, alvoCabo, 1.7 * dt); return cabo === alvoCabo; };
    switch (eg) {
      case "ocioso": {
        esperaG -= dt;
        // Só iça palete longe do bobcat.
        const j = naDescarga.findIndex(p => p && p.position.distanceTo(bob.g.position) > 3.2);
        if (j >= 0 && esperaG <= 0) { vagaG = j; mirar(VAGAS_DESCARGA[j]); eg = "indo"; }
        else { pronto(caboPara(SEGURO)); }
        break;
      }
      case "indo": if (pronto(caboPara(SEGURO)) && chegouPlano()) eg = "descendo"; break;
      case "descendo":
        if (pronto(caboPara(CHAO + LINGA + .05))) {
          const pal = naDescarga[vagaG];
          if (pal) { naDescarga[vagaG] = null; grua.gancho.add(pal); pal.position.set(0, -LINGA, 0); pal.rotation.set(0, 0, 0); pendurado = pal; grua.lingas.visible = true; }
          eg = "subindo";
        }
        break;
      case "subindo": if (pronto(caboPara(SEGURO))) { vagaG = proximaLaje; mirar(VAGAS_LAJE[vagaG]); eg = "levando"; } break;
      case "levando": if (pronto(caboPara(SEGURO)) && chegouPlano()) eg = "baixando"; break;
      case "baixando":
        if (pronto(caboPara(LAJE_TOPO + LINGA + .05))) {
          const antigo = naLaje[vagaG]; if (antigo) cena.remove(antigo); // os pedreiros já usaram o anterior
          if (pendurado) { cena.attach(pendurado); pendurado.position.y = LAJE_TOPO; naLaje[vagaG] = pendurado; pendurado = null; }
          grua.lingas.visible = false; proximaLaje = (proximaLaje + 1) % VAGAS_LAJE.length;
          eg = "voltando";
        }
        break;
      case "voltando": if (pronto(caboPara(SEGURO))) { eg = "ocioso"; esperaG = 2; } break;
    }
    grua.giro.rotation.y = giroG; grua.carro.position.z = raioG;
    grua.cabo.scale.y = cabo; grua.cabo.position.y = -cabo / 2; grua.gancho.position.y = -cabo;
  };

  // ---- BTs e bomba
  type EstadoBT = "fora" | "entrando" | "despejando" | "saindo";
  const Z_FORA = 24, Z_COCHO = 8.7;
  let ebt: EstadoBT = "fora", tbt = 3, qual = 0, concretado = 0;
  const alvoLanca = new T.Vector3(21.5, 0, LINHAS_BALDRAME[0]), pontaAtual = alvoLanca.clone();
  const TOTAL = LINHAS_BALDRAME.length * PEDACOS, VELOCIDADE = PEDACOS / 24; // uma linha por caminhão (24 s)
  const pontoConcretagem = (m: number) => {
    const linha = Math.min(LINHAS_BALDRAME.length - 1, Math.floor(m / PEDACOS));
    return new T.Vector3(21.5 - Math.min(PEDACOS, m - linha * PEDACOS), 0, LINHAS_BALDRAME[linha]);
  };
  const andarBTs = (dt: number) => {
    const bt = bts[qual];
    tbt -= dt;
    const despejando = ebt === "despejando";
    if (canteiro) canteiro.concretando = despejando;
    bt.giro.rotation.z += (despejando ? -4 : 1.2) * dt;
    switch (ebt) {
      case "fora":
        if (tbt <= 0) {
          if (concretado >= TOTAL) { concretado = 0; bomba.enchimentos.flat().forEach(m => { m.visible = false; }); }
          ebt = "entrando"; tbt = 9; bt.g.visible = true;
        }
        break;
      case "entrando": {
        bt.g.position.set(BOMBA.x, CHAO, Z_COCHO + (Z_FORA - Z_COCHO) * (1 - suave(1 - tbt / 9)));
        if (tbt <= 0) { ebt = "despejando"; tbt = 24; bt.jorro.visible = true; }
        break;
      }
      case "despejando":
        concretado = Math.min(TOTAL, concretado + VELOCIDADE * dt);
        if (tbt <= 0 || concretado >= TOTAL && concretado % PEDACOS === 0) { ebt = "saindo"; tbt = 8; bt.jorro.visible = false; }
        break;
      case "saindo":
        bt.g.position.set(BOMBA.x, CHAO, Z_COCHO + (Z_FORA - Z_COCHO) * suave(1 - tbt / 8));
        if (tbt <= 0) { ebt = "fora"; tbt = 4; bt.g.visible = false; qual = (qual + 1) % bts.length; }
        break;
    }
    // Lança: a ponta segue o ponto de concretagem; o concreto sobe nos pedaços já passados.
    alvoLanca.copy(pontoConcretagem(concretado));
    pontaAtual.x = aproximar(pontaAtual.x, alvoLanca.x, 1.5 * dt); pontaAtual.z = aproximar(pontaAtual.z, alvoLanca.z, 1.5 * dt);
    bomba.posicionar(pontaAtual);
    const jorrando = despejando && pontaAtual.distanceTo(alvoLanca) < .3;
    bomba.jorro.visible = jorrando;
    if (jorrando) bomba.jorro.scale.x = bomba.jorro.scale.z = .2 + Math.random() * .04;
    bomba.enchimentos.forEach((linha, l) => linha.forEach((m, i) => {
      const cheio = T.MathUtils.clamp(concretado - (l * PEDACOS + i), 0, 1);
      m.visible = cheio > 0;
      m.scale.y = Math.max(.01, .18 * cheio); m.position.y = CHAO + m.scale.y / 2;
    }));
  };

  // ---- escavadeira e caçamba
  const YAW_CAVA = Math.PI, YAW_CACAMBA = Math.atan2(CACAMBA.x - PC.x, CACAMBA.z - 1.2 - PC.z);
  const QUADROS: [number, number, number, number, number][] = [ // t, giro, lança, braço, concha
    [0, YAW_CAVA, .55, -1.6, -.4], [2, YAW_CAVA, .05, -1.1, .2], [4, YAW_CAVA, .1, -1.9, -1.2], [5.5, YAW_CAVA, .75, -1.8, -1.3],
    [8, YAW_CACAMBA, .85, -1.9, -1.3], [9.5, YAW_CACAMBA, .85, -1.6, .7], [12, YAW_CAVA, .55, -1.6, -.4],
  ];
  let tpc = 0, cargas = 0, tbas = -1;
  const andarEscavadeira = (dt: number) => {
    const antes = tpc;
    tpc = (tpc + dt) % 12;
    let k = 0;
    while (k < QUADROS.length - 2 && tpc >= QUADROS[k + 1][0]) k++;
    const [t0, g0, b0, a0, c0] = QUADROS[k], [t1, g1, b1, a1, c1] = QUADROS[k + 1];
    const u = suave((tpc - t0) / (t1 - t0));
    pc.sup.rotation.y = g0 + angDif(g0, g1) * u;
    pc.lanca.rotation.x = -(b0 + (b1 - b0) * u);
    pc.braco.rotation.x = -(a0 + (a1 - a0) * u);
    pc.concha.rotation.x = -(c0 + (c1 - c0) * u);
    pc.terra.visible = tpc >= 3.5 && tpc < 9;
    if (antes < 9 && tpc >= 9 && tbas < 0) cargas++;
    if (cargas >= 6 && tbas < 0) tbas = 0;
    // Caçamba: carga sobe a cada concha; cheia, bascula atrás e volta.
    if (tbas >= 0) {
      tbas += dt;
      const ang = tbas < 3 ? suave(tbas / 3) : tbas < 6 ? 1 : 1 - suave((tbas - 6) / 3);
      cac.bascula.rotation.x = -.85 * ang;
      if (tbas > 3 && tbas < 6) { cargas = Math.max(0, 6 * (1 - (tbas - 3) / 3)); cac.monte.scale.y = Math.min(1.1, cac.monte.scale.y + .03 * dt); }
      if (tbas >= 9) { tbas = -1; cargas = 0; cac.bascula.rotation.x = 0; }
    }
    cac.carga.visible = cargas > .05;
    cac.carga.scale.y = Math.max(.02, Math.min(1, cargas / 6) * .8); cac.carga.position.y = .1 + cac.carga.scale.y / 2;
  };

  andarGrua(0); andarBTs(0); andarEscavadeira(0);
  return {
    atualizar(dtMs: number) {
      if (dtMs <= 0) return;
      const dt = Math.min(.1, dtMs / 1000);
      bobAndando = false; relogio += dt;
      andarBobcat(dt); andarGrua(dt); andarBTs(dt); andarEscavadeira(dt);
      // Giroflex girando: pulso duplo, como o de verdade.
      const fase = (relogio * 1.6) % 1;
      GIROFLEX.emissiveIntensity = fase < .12 || (fase > .22 && fase < .34) ? 3 : .25;
      // Fumaça de escapamento (mais forte com esforço) e poeira do chão.
      const p = new T.Vector3(), chance = (por: number) => Math.random() < por * dt;
      const cavando = tpc > 1.8 && tpc < 5.5;
      if (chance(cavando ? 7 : 3)) fumaca.soltar(pc.sup.localToWorld(p.set(.75, 1.9, -1.35)), cavando ? 0x4a4a4a : 0x7a7a7a, .35, 2.2, 1.1, cavando ? .5 : .3);
      if (tpc > 2 && tpc < 4 && chance(8)) fumaca.soltar(pc.concha.localToWorld(p.set(0, -.3, .4)), 0xb59a76, .8, 1.8, .5, .5, 1.2);
      if (tpc > 9 && tpc < 9.8 && chance(14)) fumaca.soltar(pc.concha.localToWorld(p.set(0, -.5, .4)), 0xa88d6c, 1, 2, .3, .5, 1.5);
      if (tbas > 3 && tbas < 6 && chance(12)) fumaca.soltar(cac.bascula.localToWorld(p.set((Math.random() - .5) * 2, .2, -.4)), 0xa88d6c, 1.4, 2.6, .6, .55, 2);
      if (bobAndando && chance(9)) fumaca.soltar(bob.g.localToWorld(p.set((Math.random() - .5) * 1.4, .15, -.9)), 0xd8c3a0, .55, 1.3, .35, .35, .6);
      if (chance(bobAndando ? 5 : 1.5)) fumaca.soltar(bob.g.localToWorld(p.set(.45, 1.6, -1.05)), 0x6b6b6b, .22, 1.6, .9, .3);
      const bt = bts[qual];
      if (bt.g.visible) {
        const andando = ebt === "entrando" || ebt === "saindo";
        if (chance(andando ? 6 : 3)) fumaca.soltar(bt.g.localToWorld(p.copy(ESCAPE(2.9))), andando ? 0x4f4f4f : 0x777777, .35, 2, 1.2, .35);
        if (andando && chance(10)) fumaca.soltar(bt.g.localToWorld(p.set((Math.random() - .5) * 2.2, .2, -3.4)), 0xd8c3a0, .9, 1.6, .4, .35, 1);
      }
      if (ebt === "despejando" && chance(4)) fumaca.soltar(new T.Vector3(BOMBA.x - 1.05, CHAO + 3.15, BOMBA.z - 4.2 + .88), 0x555555, .4, 2.2, 1.3, .4);
      fumaca.atualizar(dt);
      // Cada quatro traços na betoneira gastam um palete de cimento.
      if (canteiro && naBetoneira[0] && canteiro.sacosUsados - sacosAntes >= 4) { cena.remove(naBetoneira[0]); naBetoneira[0] = null; sacosAntes = canteiro.sacosUsados; }
    },
  };
}
