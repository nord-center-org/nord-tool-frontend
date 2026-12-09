import * as T from "three";
import { ESCALA_FOTO, obterTexturas } from "../escadinha/texturas3d";
import { ACESSO, ALTO, CAMINHOS, PE_DIREITO } from "@/react-app/utils/centralEquipe/iaOperarios";

/**
 * Canteiro de obras em volta da engenharia: prédio em estrutura (pilares, lajes, alvenaria de bloco, andaime e
 * tela), prédio em fundação (escavação, sapatas, arranques de pilar e formas), baias de material, almoxarifado,
 * caminho seguro e montes de terra. Texturas de bloco e concreto do estudo da Escadinha (1,2 m por imagem).
 * A câmera olha da frente-direita: o prédio alto fica atrás, o resto na frente, para não tapar a sala.
 */
export const CHAO = -.72;
const materiais = new Map<string, T.MeshStandardMaterial>();
export function material(cor: T.ColorRepresentation, mapa?: T.Texture, rugosidade = .9) {
  const chave = `${String(cor)}|${mapa?.uuid ?? ""}|${rugosidade}`;
  let m = materiais.get(chave);
  if (!m) { m = new T.MeshStandardMaterial({ color: cor, map: mapa, roughness: rugosidade }); materiais.set(chave, m); }
  return m;
}
const geoCaixa = new T.BoxGeometry(1, 1, 1);
const geoCilindro = new T.CylinderGeometry(.5, .5, 1, 12);
export function caixa(pai: T.Object3D, cor: T.ColorRepresentation, x: number, y: number, z: number, sx: number, sy: number, sz: number, mapa?: T.Texture) {
  const m = new T.Mesh(geoCaixa, material(cor, mapa));
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; pai.add(m);
  return m;
}
export function cilindro(pai: T.Object3D, cor: T.ColorRepresentation, x: number, y: number, z: number, r: number, h: number) {
  const m = new T.Mesh(geoCilindro, material(cor));
  m.position.set(x, y, z); m.scale.set(r * 2, h, r * 2); m.castShadow = true; m.receiveShadow = true; pai.add(m);
  return m;
}
/** Textura repetida na escala real: cada imagem cobre ESCALA_FOTO metros. */
function emEscala(base: T.Texture, largura: number, altura: number) {
  const t = base.clone(); t.needsUpdate = true;
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(largura / ESCALA_FOTO, altura / ESCALA_FOTO);
  return t;
}

/** Placa de identificação/sinalização (texto pintado numa lona), virada para +z do pai. */
export function placa(pai: T.Object3D, linhas: readonly string[], x: number, y: number, z: number, largura: number, fundo = "#f2c230", tinta = "#1f2328") {
  const lona = document.createElement("canvas"); lona.width = 512; lona.height = 128 * linhas.length;
  const ctx = lona.getContext("2d");
  if (ctx) {
    ctx.fillStyle = fundo; ctx.fillRect(0, 0, lona.width, lona.height);
    ctx.strokeStyle = tinta; ctx.lineWidth = 10; ctx.strokeRect(5, 5, lona.width - 10, lona.height - 10);
    ctx.fillStyle = tinta; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    linhas.forEach((l, i) => { ctx.font = `bold ${i ? 54 : 68}px sans-serif`; ctx.fillText(l, 256, 64 + i * 128); });
  }
  const textura = new T.CanvasTexture(lona); textura.colorSpace = T.SRGBColorSpace; textura.anisotropy = 4;
  const altura = largura * lona.height / lona.width;
  const m = new T.Mesh(new T.PlaneGeometry(largura, altura), new T.MeshStandardMaterial({ map: textura, roughness: .8 }));
  m.position.set(x, y, z); pai.add(m);
  return m;
}
/** Placa num poste fincado no chão. */
export function placaEmPoste(pai: T.Object3D, linhas: readonly string[], x: number, z: number, giro: number, fundo?: string, tinta?: string) {
  const g = new T.Group(); g.position.set(x, CHAO, z); g.rotation.y = giro; pai.add(g);
  cilindro(g, 0x5d666e, 0, .8, -.02, .03, 1.6);
  placa(g, linhas, 0, 1.45, 0, 1.0, fundo, tinta);
  return g;
}

export const concretoCor = 0xb9b6ae, aco = 0x8a4b2a, madeiraForma = 0xc79a5b, amarelo = 0xf2c230, laranja = 0xe96e36;

/** Prédio em estrutura: 4 pavimentos de pilar e laje, alvenaria nos dois primeiros, andaime e tela na fachada. */
function predioEstrutura(cena: T.Object3D, x: number, z: number) {
  const g = new T.Group(); g.position.set(x, CHAO, z); cena.add(g);
  const { bloco, concreto } = obterTexturas();
  const L = 9, P = 7, pe = 2.9, andares = 4;
  const vaosX = [-L / 2, -L / 6, L / 6, L / 2], vaosZ = [-P / 2, 0, P / 2];
  const lajeMapa = emEscala(concreto, L, P);
  for (let a = 0; a < andares; a++) {
    for (const px of vaosX) for (const pz of vaosZ) caixa(g, concretoCor, px, a * pe + pe / 2, pz, .3, pe, .3, emEscala(concreto, .3, pe));
    caixa(g, concretoCor, 0, (a + 1) * pe, 0, L + .4, .18, P + .4, lajeMapa);
    // Vigas de borda.
    for (const pz of [-P / 2, P / 2]) caixa(g, concretoCor, 0, (a + 1) * pe - .25, pz, L, .35, .2);
  }
  // Escoras sob a última laje (concretagem recente).
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
    cilindro(g, 0x9aa3a8, -3.6 + i * 1.45, (andares - 1) * pe + pe / 2, -2.5 + j * 1.7, .03, pe - .2);
  }
  // Alvenaria de bloco nos dois primeiros pavimentos, com vãos de janela.
  for (let a = 0; a < 2; a++) {
    const y = a * pe + (pe - .2) / 2;
    for (const pz of [-P / 2, P / 2]) {
      for (let k = 0; k < 3; k++) {
        const cx = -L / 3 + k * L / 3;
        caixa(g, 0xd6d3d1, cx - 1.05, y, pz, .9, pe - .2, .14, emEscala(bloco, .9, pe - .2));
        caixa(g, 0xd6d3d1, cx + 1.05, y, pz, .9, pe - .2, .14, emEscala(bloco, .9, pe - .2));
        caixa(g, 0xd6d3d1, cx, y - .85, pz, 1.2, .95, .14, emEscala(bloco, 1.2, .95));
        caixa(g, 0xd6d3d1, cx, y + 1.05, pz, 1.2, .55, .14, emEscala(bloco, 1.2, .55));
      }
    }
  }
  // Andaime fachadeiro na frente (lado +z), com tábuas e guarda-corpo, e tela de proteção laranja.
  const frente = P / 2 + .9;
  for (let k = 0; k <= 6; k++) for (const d of [0, .8]) cilindro(g, 0x3a5d82, -L / 2 + k * L / 6, andares * pe / 2 + .3, frente + d, .03, andares * pe + .6);
  for (let a = 1; a <= andares; a++) {
    caixa(g, madeiraForma, 0, a * pe - .05, frente + .4, L, .05, .8);
    caixa(g, amarelo, 0, a * pe + 1, frente + .8, L, .05, .05);
    caixa(g, amarelo, 0, a * pe + .5, frente + .8, L, .05, .05);
  }
  // Guarda-corpo (NR-18) nas lajes sem alvenaria: travessões a 1,2 m e 0,7 m e rodapé, nos lados sem andaime.
  for (let a = 2; a <= andares; a++) {
    const y = a * pe + .09;
    const lados: [number, number, number, number][] = [[0, -P / 2 - .12, L + .3, 0], [-L / 2 - .12, 0, P + .3, 1], [L / 2 + .12, 0, P + .3, 1]];
    for (const [cx, cz, comp, eixo] of lados) {
      const sx = eixo ? .05 : comp, sz = eixo ? comp : .05;
      caixa(g, amarelo, cx, y + 1.2, cz, sx, .05, sz); caixa(g, amarelo, cx, y + .7, cz, sx, .05, sz);
      caixa(g, madeiraForma, cx, y + .1, cz, eixo ? .03 : comp, .2, eixo ? comp : .03);
      const n = Math.round(comp / 1.5);
      for (let k = 0; k <= n; k++) {
        const t = -comp / 2 + k * comp / n;
        cilindro(g, 0x5d666e, cx + (eixo ? 0 : t), y + .6, cz + (eixo ? t : 0), .025, 1.2);
      }
    }
  }
  // Próximo pavimento começando na laje de cima: arranques de aço nos pilares e formas de pilar com gravatas.
  const topo = andares * pe + .09;
  vaosX.forEach((px, i) => vaosZ.forEach((pz, j) => {
    if ((i + j) % 3 === 0) {
      caixa(g, 0x8f3a22, px, topo + 1.4, pz, .42, 2.8, .42);
      for (let k = 0; k < 6; k++) caixa(g, madeiraForma, px, topo + .3 + k * .45, pz, .52, .07, .52);
    } else {
      for (const bx of [-.1, .1]) for (const bz of [-.1, .1]) cilindro(g, aco, px + bx, topo + .7, pz + bz, .012, 1.4);
      for (let e = 0; e < 5; e++) caixa(g, aco, px, topo + .2 + e * .25, pz, .24, .015, .24);
    }
  }));
  // Bandeja de proteção no 1º pavimento: plataforma inclinada para fora em volta do prédio (atrás e nos lados).
  for (const [cx, cz, comp, giro] of [[0, -P / 2 - .7, L + 2.6, 0], [-L / 2 - .7, 0, P + 1.4, Math.PI / 2], [L / 2 + .7, 0, P + 1.4, -Math.PI / 2]] as const) {
    const b = new T.Group(); b.position.set(cx, pe + .3, cz); b.rotation.y = giro; g.add(b);
    const plano = caixa(b, madeiraForma, 0, 0, 0, comp, .04, 1.5); plano.rotation.x = -.6;
    caixa(b, madeiraForma, 0, .45, -.65, comp, .5, .03);
    for (let k = 0; k <= Math.round(comp / 2); k++) caixa(b, 0x5d666e, -comp / 2 + k * comp / Math.round(comp / 2), -.25, .3, .05, .05, 1.2).rotation.x = .9;
  }
  // Tubo coletor de entulho: anéis do último pavimento até a caçamba no chão, atrás do prédio.
  const tuboX = 2, tuboZ = -P / 2 - .55;
  for (let y = .9; y < andares * pe; y += .95) {
    const anel = new T.Mesh(new T.CylinderGeometry(.36, .28, 1, 14, 1, true), new T.MeshStandardMaterial({ color: laranja, roughness: .6, side: T.DoubleSide }));
    anel.position.set(tuboX, y + .5, tuboZ); anel.castShadow = true; g.add(anel);
  }
  for (let a = 1; a < andares; a++) caixa(g, 0x5d666e, tuboX, a * pe + .3, tuboZ + .3, .08, .08, .7);
  const cac = new T.Group(); cac.position.set(tuboX, 0, tuboZ - 1.1); g.add(cac);
  caixa(cac, laranja, 0, .5, 0, 2.6, 1, 1.5); caixa(cac, 0x9b8f80, 0, .95, 0, 2.3, .2, 1.2);

  const tela = new T.Mesh(new T.PlaneGeometry(L, andares * pe), new T.MeshStandardMaterial({ color: laranja, transparent: true, opacity: .35, side: T.DoubleSide, depthWrite: false }));
  tela.position.set(0, andares * pe / 2 + .3, frente + .85); g.add(tela);
  return g;
}

/** Prédio em fundação: escavação, sapatas com arranques de aço, formas de baldrame e estacas cravadas. */
function predioFundacao(cena: T.Object3D, x: number, z: number) {
  const g = new T.Group(); g.position.set(x, CHAO, z); cena.add(g);
  const { concreto } = obterTexturas();
  const L = 9, P = 7;
  // Cava: fundo de terra rebaixado e taludes.
  caixa(g, 0x8a6a48, 0, -.6, 0, L + 1, .05, P + 1);
  for (const [sx, sz, w, d] of [[0, P / 2 + .75, L + 2.5, .5], [0, -P / 2 - .75, L + 2.5, .5], [L / 2 + .75, 0, .5, P + 2], [-L / 2 - .75, 0, .5, P + 2]] as const) {
    caixa(g, 0x9b7a55, sx, -.3, sz, w, .6, d);
  }
  const vaosX = [-L / 2 + .5, -L / 6, L / 6, L / 2 - .5], vaosZ = [-P / 2 + .5, 0, P / 2 - .5];
  for (const px of vaosX) for (const pz of vaosZ) {
    caixa(g, concretoCor, px, -.4, pz, 1.3, .4, 1.3, emEscala(concreto, 1.3, 1.3));
    caixa(g, concretoCor, px, -.05, pz, .5, .3, .5);
    // Arranque do pilar: 4 barras e estribos.
    for (const bx of [-.1, .1]) for (const bz of [-.1, .1]) cilindro(g, aco, px + bx, .8, pz + bz, .012, 1.4);
    for (let e = 0; e < 5; e++) caixa(g, aco, px, .3 + e * .25, pz, .24, .015, .24);
  }
  // Formas de baldrame entre as sapatas (tábuas dos dois lados).
  for (const pz of vaosZ) for (const lado of [-.15, .15]) caixa(g, madeiraForma, 0, -.05, pz + lado, L - 1, .5, .03);
  for (const px of vaosX) for (const lado of [-.15, .15]) caixa(g, madeiraForma, px + lado, -.05, 0, .03, .5, P - 1);
  // Gabarito em volta (tábuas e pontaletes) e linha de nylon.
  for (const [sx, sz, w, d] of [[0, P / 2 + 1.6, L + 4, .04], [0, -P / 2 - 1.6, L + 4, .04], [L / 2 + 2, 0, .04, P + 3.2], [-L / 2 - 2, 0, .04, P + 3.2]] as const) {
    caixa(g, madeiraForma, sx, .5, sz, w, .15, d);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) caixa(g, madeiraForma, sx * (L / 2 + 2), .3, sz * (P / 2 + 1.6), .08, .6, .08);
  // Betoneira.
  const bet = new T.Group(); bet.position.set(-4.2, 0, -6.4); g.add(bet);
  caixa(bet, 0x3c6e9f, 0, .35, 0, .9, .1, .6);
  const tambor = cilindro(bet, laranja, 0, .9, 0, .38, .8); tambor.rotation.z = .6;
  for (const sx of [-.4, .4]) cilindro(bet, 0x2a2f33, sx, .18, .32, .18, .08).rotation.x = Math.PI / 2;
  return g;
}

/** Baias de material: muretas de bloco com areia, brita e pilha de blocos. */
function baias(cena: T.Object3D, x: number, z: number) {
  // Boca das baias virada para o caminho seguro.
  const g = new T.Group(); g.position.set(x, CHAO, z); g.rotation.y = Math.PI; cena.add(g);
  const { bloco } = obterTexturas();
  const largura = 2.2, fundo = 2.2, n = 3;
  for (let i = 0; i <= n; i++) caixa(g, 0xd6d3d1, -n * largura / 2 + i * largura, .5, 0, .19, 1, fundo, emEscala(bloco, fundo, 1));
  caixa(g, 0xd6d3d1, 0, .5, -fundo / 2, n * largura + .19, 1, .19, emEscala(bloco, n * largura, 1));
  const conteudo: [number, number][] = [[0xe0c48f, .45], [0x8f8e8a, .4]];
  conteudo.forEach(([cor, alto], i) => {
    const monte = new T.Mesh(new T.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), material(cor, undefined, 1));
    monte.position.set(-n * largura / 2 + largura * (i + .5), 0, -.15); monte.scale.set(.95, alto * 1.8, .85);
    monte.castShadow = true; monte.receiveShadow = true; g.add(monte);
  });
  // Terceira baia: pilha de blocos em paletes.
  const bx = -n * largura / 2 + largura * 2.5;
  caixa(g, madeiraForma, bx, .07, -.1, 1.2, .14, 1.0);
  for (let c = 0; c < 4; c++) caixa(g, 0xc9c6c2, bx, .32 + c * .2, -.1, 1.1, .19, .9, emEscala(bloco, 1.1, .19));
  // Identificação de cada baia (material), presa na mureta do fundo, voltada para a boca.
  const nomes = [["AREIA", "MÉDIA LAVADA"], ["BRITA", "Nº 1"], ["BLOCOS", "CONCRETO 14×19×39"]] as const;
  nomes.forEach((linhas, i) => {
    const cx = -n * largura / 2 + largura * (i + .5);
    cilindro(g, 0x5d666e, cx - .5, 1.2, -fundo / 2 + .12, .025, .5); cilindro(g, 0x5d666e, cx + .5, 1.2, -fundo / 2 + .12, .025, .5);
    placa(g, linhas, cx, 1.35, -fundo / 2 + .16, 1.3, "#ffffff", "#1f4e79");
  });
  return g;
}

/** Almoxarifado: contêiner com porta, janela, placa e prateleira de EPI do lado de fora. */
function almoxarifado(cena: T.Object3D, x: number, z: number, giro: number) {
  const g = new T.Group(); g.position.set(x, CHAO, z); g.rotation.y = giro; cena.add(g);
  const C = 6.06, P = 2.44, A = 2.6;
  caixa(g, 0x2f6a8f, 0, A / 2, 0, C, A, P);
  for (let i = 0; i < 20; i++) caixa(g, 0x285a7a, -C / 2 + .15 + i * .3, A / 2, P / 2 + .01, .08, A - .2, .02);
  caixa(g, 0xe7e1d6, 1.6, 1.05, P / 2 + .03, .9, 2.05, .04);
  caixa(g, 0x5d666e, 1.95, 1.05, P / 2 + .06, .05, .2, .04);
  caixa(g, 0x91c2da, -1.2, 1.6, P / 2 + .03, 1.4, .8, .04);
  // Placa.
  const lona = document.createElement("canvas"); lona.width = 256; lona.height = 64;
  const ctx = lona.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f2c230"; ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = "#1f2328"; ctx.font = "bold 30px sans-serif"; ctx.textAlign = "center"; ctx.fillText("ALMOXARIFADO", 128, 43);
  }
  const textura = new T.CanvasTexture(lona); textura.colorSpace = T.SRGBColorSpace;
  const placa = new T.Mesh(new T.PlaneGeometry(2.4, .6), new T.MeshStandardMaterial({ map: textura, roughness: .8 }));
  placa.position.set(0, A + .45, P / 2 + .05); g.add(placa);
  caixa(g, 0x5d666e, -.9, A + .2, P / 2 + .03, .05, .4, .05); caixa(g, 0x5d666e, .9, A + .2, P / 2 + .03, .05, .4, .05);
  // Rampa e degrau.
  caixa(g, concretoCor, 1.6, .1, P / 2 + .5, 1.2, .2, .8);
  return g;
}

/** Caminho seguro: piso de concreto com faixas amarelas e guarda-corpo zebrado dos dois lados. */
function caminhoSeguro(cena: T.Object3D, pontos: readonly (readonly [number, number])[]) {
  const g = new T.Group(); cena.add(g);
  const { concreto } = obterTexturas();
  for (let i = 1; i < pontos.length; i++) {
    const [ax, az] = pontos[i - 1], [bx, bz] = pontos[i];
    const dx = bx - ax, dz = bz - az, comp = Math.hypot(dx, dz), ang = Math.atan2(dx, dz);
    const trecho = new T.Group(); trecho.position.set((ax + bx) / 2, CHAO, (az + bz) / 2); trecho.rotation.y = ang; g.add(trecho);
    const piso = caixa(trecho, 0xd9d4ca, 0, .02, 0, 1.5, .04, comp + 1.5, emEscala(concreto, 1.5, comp + 1.5));
    piso.castShadow = false;
    for (const lado of [-.68, .68]) {
      caixa(trecho, amarelo, lado, .045, 0, .1, .01, comp + 1.5).castShadow = false;
      const postes = Math.max(2, Math.round(comp / 1.5) + 1);
      for (let k = 0; k < postes; k++) {
        const pz = -comp / 2 + k * comp / (postes - 1);
        cilindro(trecho, k % 2 ? laranja : 0xf5f1e8, lado * 1.12, .5, pz, .035, 1);
      }
      caixa(trecho, amarelo, lado * 1.12, 1, 0, .05, .06, comp);
      caixa(trecho, 0x1f2328, lado * 1.12, .55, 0, .04, .04, comp);
    }
  }
  return g;
}

/** Montes de terra da escavação, achatados e irregulares. */
function montesDeTerra(cena: T.Object3D, lista: readonly (readonly [number, number, number])[]) {
  const geo = new T.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [x, z, r] of lista) {
    const monte = new T.Mesh(geo, material(0x8a6a48, undefined, 1));
    monte.position.set(x, CHAO, z); monte.scale.set(r, r * .55, r * .85); monte.rotation.y = x * 1.7;
    monte.castShadow = true; monte.receiveShadow = true; cena.add(monte);
    const topo = new T.Mesh(geo, material(0x9b7a55, undefined, 1));
    topo.position.set(x + r * .2, CHAO, z - r * .1); topo.scale.set(r * .6, r * .7, r * .5); cena.add(topo);
  }
}

/** Área de vivência: contêiner de refeitório/vestiário com bebedouro, banco e mesa ao lado. */
function vivencia(cena: T.Object3D, x: number, z: number) {
  const g = new T.Group(); g.position.set(x, CHAO, z); g.rotation.y = Math.PI / 2; cena.add(g);
  const C = 6.06, P = 2.44, A = 2.6;
  caixa(g, 0xe7e1d6, 0, A / 2, 0, C, A, P);
  for (let i = 0; i < 20; i++) caixa(g, 0xd8d1c4, -C / 2 + .15 + i * .3, A / 2, P / 2 + .01, .08, A - .2, .02);
  caixa(g, 0x91c2da, -1.6, 1.6, P / 2 + .03, 1.2, .7, .04); caixa(g, 0x91c2da, .4, 1.6, P / 2 + .03, 1.2, .7, .04);
  caixa(g, 0x5d666e, 2.1, 1.05, P / 2 + .03, .9, 2.05, .04);
  placa(g, ["ÁREA DE VIVÊNCIA", "REFEITÓRIO • VESTIÁRIO"], 0, A + .45, P / 2 + .05, 2.6, "#2e7d32", "#ffffff");
  // Bebedouro, banco e mesa à sombra do toldo.
  caixa(g, 0x5d666e, 0, A - .05, P / 2 + 1.1, C, .06, 2.2);
  for (const sx of [-C / 2 + .1, C / 2 - .1]) caixa(g, 0x5d666e, sx, (A - .1) / 2, P / 2 + 2.1, .06, A - .1, .06);
  caixa(g, 0xdcdedb, -1.2, .5, P / 2 + .4, .4, 1, .4); cilindro(g, 0x548aaa, -1.2, 1.2, P / 2 + .4, .15, .38);
  caixa(g, madeiraForma, .9, .75, P / 2 + 1.3, 1.8, .06, .8);
  for (const sz of [.65, 1.95]) caixa(g, madeiraForma, .9, .45, P / 2 + sz, 1.8, .05, .3);
  return g;
}

/** Tapume de chapa em volta do canteiro, com portão de entrada e faixa institucional. */
function tapume(cena: T.Object3D, x0: number, x1: number, z0: number, z1: number, portoes: readonly (readonly [number, number])[]) {
  const g = new T.Group(); cena.add(g);
  const trecho = (ax: number, az: number, bx: number, bz: number) => {
    const comp = Math.hypot(bx - ax, bz - az); if (comp < .1) return;
    const m = caixa(g, 0xdfe3e6, (ax + bx) / 2, CHAO + 1.1, (az + bz) / 2, comp, 2.2, .05);
    m.rotation.y = Math.atan2(bx - ax, bz - az) - Math.PI / 2;
    const faixa = caixa(g, 0x2e7d32, (ax + bx) / 2, CHAO + 1.9, (az + bz) / 2, comp, .25, .06);
    faixa.rotation.y = m.rotation.y;
  };
  trecho(x0, z0, x1, z0); trecho(x1, z0, x1, z1); trecho(x0, z0, x0, z1);
  let de = x0;
  for (const [a, b] of portoes) {
    trecho(de, z1, a, z1); de = b;
    for (const px of [a, b]) caixa(g, 0x5d666e, px, CHAO + 1.2, z1, .15, 2.4, .15);
  }
  trecho(de, z1, x1, z1);
  return g;
}

/** Peças soltas que dão vida ao canteiro: caçamba de entulho, banheiro químico, carrinhos, feixes de aço, torre de luz. */
function miudezas(cena: T.Object3D) {
  const cac = new T.Group(); cac.position.set(-10.5, CHAO, 11.5); cena.add(cac);
  caixa(cac, laranja, 0, .55, 0, 3, 1.1, 1.6);
  caixa(cac, 0x9b8f80, 0, 1.0, 0, 2.7, .3, 1.3);
  for (let i = 0; i < 6; i++) caixa(cac, [0xb9b6ae, 0xc79a5b, 0x8a8f94][i % 3], -1 + i * .4, 1.2, (i % 2 - .5) * .5, .35, .2, .25).rotation.y = i;
  const ban = new T.Group(); ban.position.set(-12, CHAO, 7); cena.add(ban);
  caixa(ban, 0x1565c0, 0, 1.15, 0, 1.1, 2.3, 1.1); caixa(ban, 0x0d47a1, 0, 2.35, 0, 1.2, .12, 1.2);
  caixa(ban, 0xffffff, 0, 1.7, .56, .5, .18, .02);
  const carrinho = (x: number, z: number, giro: number, cheio: number) => {
    const c = new T.Group(); c.position.set(x, CHAO, z); c.rotation.y = giro; cena.add(c);
    const cacamba = caixa(c, 0x2e7d32, 0, .5, 0, .6, .3, .9); cacamba.rotation.x = -.15;
    if (cheio) caixa(c, cheio, 0, .66, 0, .5, .05, .75);
    cilindro(c, 0x2a2f33, 0, .18, .5, .17, .08).rotation.z = Math.PI / 2;
    for (const s of [-.22, .22]) caixa(c, 0x5d666e, s, .45, -.55, .04, .04, .8).rotation.x = .25;
  };
  carrinho(-1.2, 10.6, .4, 0xe0c48f); carrinho(11.6, -8.8, -.6, 0xb9b6ae); carrinho(13.6, 4.5, 1.2, 0);
  const torre = new T.Group(); torre.position.set(-11, CHAO, -10); cena.add(torre);
  caixa(torre, 0xf2c230, 0, .4, 0, 1.4, .8, 1);
  cilindro(torre, 0x8a8f94, 0, 3.4, 0, .06, 6);
  for (let i = 0; i < 4; i++) caixa(torre, 0xfff3cf, -.45 + i * .3, 6.3, .1, .26, .3, .08);
}

/** Torre de escada (lances em zigue-zague, os mesmos que a IA percorre) e mastro da cremalheira com as plataformas. */
function acessoPredio(cena: T.Object3D) {
  const g = new T.Group(); g.position.y = CHAO; cena.add(g);
  const { escadaX: x, escadaZ: z, elevadorX: ex, elevadorZ: ez } = ACESSO, pe = PE_DIREITO, tubo = 0x3a5d82;
  for (const sx of [-.95, .95]) for (const sz of [-1.75, 1.75]) cilindro(g, tubo, x + sx, (ALTO + 1.2) / 2, z + sz, .035, ALTO + 1.2);
  const lance = (x0: number, y0: number, z0: number, y1: number, z1: number) => {
    const comp = Math.hypot(y1 - y0, z1 - z0), m = caixa(g, 0x8a8f94, x0, (y0 + y1) / 2, (z0 + z1) / 2, .8, .06, comp);
    m.rotation.x = (z1 < z0 ? 1 : -1) * Math.atan2(y1 - y0, Math.abs(z1 - z0));
    const degraus = Math.round(comp / .28);
    for (let i = 0; i < degraus; i++) {
      const t = (i + .5) / degraus;
      caixa(g, 0x5d666e, x0, y0 + (y1 - y0) * t + .04, z0 + (z1 - z0) * t, .8, .03, .1);
    }
    const corrimao = caixa(g, amarelo, x0 + (x0 < x ? -.42 : .42), (y0 + y1) / 2 + .9, (z0 + z1) / 2, .04, .04, comp);
    corrimao.rotation.x = m.rotation.x;
  };
  for (let k = 0; k < 2; k++) {
    lance(x - .45, k * pe, z + 1.2, k * pe + pe / 2, z - 1.2);
    caixa(g, 0x8a8f94, x, k * pe + pe / 2 - .03, z - 1.45, 1.8, .06, .5);
    lance(x + .45, k * pe + pe / 2, z - 1.2, (k + 1) * pe, z + 1.2);
    caixa(g, 0x8a8f94, x, (k + 1) * pe - .03, z + 1.45, 1.8, .06, .5);
  }
  caixa(g, madeiraForma, (x + .9 + 3.9) / 2, ALTO - .03, -14.0, 3.9 - x - .9 + .3, .06, .9);
  // Cremalheira: mastro treliçado, portão no térreo e passarela até o andaime no 3º pavimento.
  const mx = ex - 1.0, topo = ALTO + 3.5;
  for (const sz of [-.25, .25]) for (const sx of [-.2, .2]) caixa(g, 0x8a8f94, mx + sx, topo / 2, ez + sz, .05, topo, .05);
  for (let i = 0; i < topo / .6; i++) caixa(g, 0x8a8f94, mx, .3 + i * .6, ez, .05, .05, .5).rotation.x = i % 2 ? .7 : -.7;
  caixa(g, 0x2a2f33, mx + .25, topo / 2, ez, .04, topo, .12);
  caixa(g, amarelo, ex, .05, ez + 1.1, 1.6, .1, .8);
  for (const sx of [-.8, .8]) caixa(g, amarelo, ex + sx, .6, ez + 1.4, .05, 1.1, .05);
  caixa(g, madeiraForma, (ex + .75 + 3.9) / 2, ALTO - .03, ez, 3.9 - ex - .75 + .2, .06, 1.0);
  // Água no pavimento (NR-18): garrafão na laje onde os pedreiros trabalham.
  caixa(g, 0xdcdedb, 4.6, ALTO + .45, -16.9, .35, .9, .35);
  cilindro(g, 0x548aaa, 4.6, ALTO + 1.1, -16.9, .14, .36);
  return g;
}

/** Gerador de acaso com semente: o canteiro sai igual em toda visita. */
function sorteio(semente: number) {
  let t = semente;
  return () => { t += 0x6d2b79f5; let r = Math.imul(t ^ (t >>> 15), t | 1); r ^= r + Math.imul(r ^ (r >>> 7), r | 61); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
/** Palete com carga: blocos de concreto, sacos de cimento ou tijolo. */
export function palete(pai: T.Object3D, x: number, y: number, z: number, carga: "blocos" | "cimento" | "tijolo" = "blocos", giro = 0) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = giro; g.userData.carga = carga; pai.add(g);
  caixa(g, 0xb8915a, 0, .07, 0, 1.2, .14, 1.0);
  if (carga === "cimento") {
    for (let c = 0; c < 5; c++) for (const sx of [-.3, .3]) caixa(g, c % 2 ? 0xd9cfb8 : 0xcfc4aa, sx, .22 + c * .15, 0, .56, .14, .9);
  } else {
    const { bloco } = obterTexturas();
    const cor = carga === "tijolo" ? 0xb9643f : 0xc9c6c2;
    caixa(g, cor, 0, .14 + .45, 0, 1.12, .9, .92, carga === "blocos" ? emEscala(bloco, 1.12, .9) : undefined);
    caixa(g, 0x9fb7c9, 0, .14 + .91, 0, 1.13, .02, .93); // filme plástico no topo
  }
  return g;
}

/** Pátio de estoque nos fundos: paletes, aço, andaime, formas, escoras, tubos, gerador, caixa d'água e ferramentaria. */
function estoqueFundos(cena: T.Object3D) {
  const g = new T.Group(); g.position.y = CHAO; cena.add(g);
  const r = sorteio(77);
  // Paletes de bloco, tijolo e cimento em fileiras, empilhados em duas alturas.
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
    const carga = j === 2 ? "tijolo" : "blocos";
    palete(g, -14 + i * 1.5, 0, -28.5 + j * 1.4, carga, (r() - .5) * .08);
    if (r() > .35) palete(g, -14 + i * 1.5, 1.05, -28.5 + j * 1.4, carga, (r() - .5) * .08);
  }
  for (let i = 0; i < 3; i++) palete(g, -4.2 + i * 1.4, 0, -28.4, "cimento");
  const lona = caixa(g, 0x2f6a8f, -2.8, .95, -28.4, 4.3, .06, 1.2); lona.rotation.z = .03;
  // Aço: barras de 12 m sobre caibros, separadas por bitola, com placa.
  for (let f = 0; f < 3; f++) {
    for (const sx of [-4.5, 0, 4.5]) caixa(g, madeiraForma, 7.5 + sx, .06, -28.8 + f * 1.2, .12, .12, .9);
    for (let i = 0; i < 14; i++) cilindro(g, aco, 7.5, .14 + Math.floor(i / 7) * .05, -29.1 + f * 1.2 + (i % 7) * .08, .018 + f * .006, 11.5).rotation.z = Math.PI / 2;
  }
  placa(g, ["AÇO CA-50", "8 • 10 • 12,5 mm"], 7.5, 1.0, -27.1, 1.6, "#ffffff", "#1f4e79");
  // Andaime desmontado: quadros empilhados e tubos.
  for (let i = 0; i < 8; i++) {
    const q = new T.Group(); q.position.set(15.5, .05 + i * .07, -28.6); g.add(q);
    for (const sx of [-.5, .5]) caixa(q, 0x3a5d82, sx, 0, 0, .05, .05, 1.8);
    for (const sz of [-.8, 0, .8]) caixa(q, 0x3a5d82, 0, 0, sz, 1.0, .04, .04);
  }
  for (let i = 0; i < 24; i++) cilindro(g, 0x8a8f94, 18.4 + (i % 6) * .1, .05 + Math.floor(i / 6) * .09, -28.6, .024, 6).rotation.x = Math.PI / 2;
  // Formas de compensado plastificado e pontaletes.
  for (let k = 0; k < 3; k++) for (let i = 0; i < 10; i++) caixa(g, 0x8f3a22, 22.5 + k * 2.6, .1 + i * .02, -28.6, 2.2, .018, 1.1).rotation.y = (r() - .5) * .06;
  for (let i = 0; i < 18; i++) caixa(g, madeiraForma, 31.5, .05 + Math.floor(i / 6) * .08, -29.3 + (i % 6) * .14, 3, .08, .08);
  // Escoras metálicas amarradas.
  for (let i = 0; i < 16; i++) cilindro(g, 0x9aa3a8, 35.5, .05 + Math.floor(i / 8) * .07, -29.4 + (i % 8) * .09, .03, 3.2).rotation.z = Math.PI / 2;
  // Tubos de PVC e de esgoto.
  for (let i = 0; i < 9; i++) cilindro(g, i % 3 ? 0xe0e0dc : 0xe27b2e, 39.5, .1 + Math.floor(i / 3) * .1, -29.2 + (i % 3) * .1, .05, 6).rotation.z = Math.PI / 2;
  // Caixa d'água IBC, gerador e tambores.
  const ibc = new T.Group(); ibc.position.set(-14.4, 0, -21.5); g.add(ibc);
  caixa(ibc, 0xb8915a, 0, .07, 0, 1.2, .14, 1); caixa(ibc, 0xeeeeea, 0, .7, 0, 1.1, 1.1, .95); caixa(ibc, 0x8a8f94, 0, .7, 0, 1.16, 1.14, .02);
  const ger = new T.Group(); ger.position.set(-14, 0, -18.8); g.add(ger);
  caixa(ger, 0xf2c230, 0, .6, 0, 1, 1.2, 2.2); caixa(ger, 0x2a2f33, 0, 1.25, -.6, .2, .3, .2);
  for (let i = 0; i < 5; i++) cilindro(g, i % 2 ? 0x1565c0 : 0xe96e36, -12.2 + (i % 3) * .65, .45, -23.4 + Math.floor(i / 3) * .65, .29, .9);
  // Contêiner da ferramentaria.
  const fer = new T.Group(); fer.position.set(-7.5, 0, -20.6); g.add(fer);
  caixa(fer, 0x7a8a3e, 0, 1.3, 0, 6.06, 2.6, 2.44);
  for (let i = 0; i < 20; i++) caixa(fer, 0x6b7a35, -2.88 + i * .3, 1.3, 1.23, .08, 2.4, .02);
  placa(fer, ["FERRAMENTARIA"], 0, 3.05, 1.24, 2.4);
  // Madeira (caibros e tábuas) e sarrafos soltos.
  for (let i = 0; i < 20; i++) caixa(g, i % 2 ? 0xc79a5b : 0xb8874e, -12.1 - (i % 5) * .2, .06 + Math.floor(i / 5) * .1, -14, .18, .09, 4.5);
  placaEmPoste(cena, ["ESTOQUE", "MATERIAIS"], -1.2, -25.8, 0);
}

/** Sujeira de obra: manchas de terra e barro, marcas de pneu, poças, entulho e sobras espalhadas. */
function sujeira(cena: T.Object3D) {
  const g = new T.Group(); g.position.y = CHAO; cena.add(g);
  const r = sorteio(5);
  const mancha = new T.CircleGeometry(1, 20);
  // Manchas de barro irregulares (contorno com ruído), não círculos.
  const formas = Array.from({ length: 6 }, (_, k) => {
    const contorno = new T.Shape(), n = 28;
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2;
      const raio = 1 + .28 * Math.sin(a * 3 + k) + .16 * Math.sin(a * 5 + k * 2.3) + .1 * Math.sin(a * 9 + k * .7);
      const px = Math.cos(a) * raio, py = Math.sin(a) * raio;
      if (i === 0) contorno.moveTo(px, py); else contorno.lineTo(px, py);
    }
    return new T.ShapeGeometry(contorno);
  });
  // Decalques no chão: cada camada numa altura própria e com polygon offset, senão piscam (z-fighting) de longe.
  const decalques = new Map<string, T.MeshStandardMaterial>();
  const decalque = (cor: number, camada: number, brilho = false) => {
    const chave = `${cor}|${camada}`;
    let m = decalques.get(chave);
    if (!m) {
      m = new T.MeshStandardMaterial({ color: cor, roughness: brilho ? .15 : 1, metalness: brilho ? .2 : 0,
        polygonOffset: true, polygonOffsetFactor: -2 * camada, polygonOffsetUnits: -4 * camada });
      decalques.set(chave, m);
    }
    return m;
  };
  const barro = [0xc9ab84, 0xbf9e76, 0xb08d66, 0xd2b791];
  // Manchas: mais densas nas áreas de máquina (leste e fundos), nunca dentro da sala.
  for (let i = 0; i < 46; i++) {
    const x = -15 + r() * 61, z = -30 + r() * 44;
    if (x > -6.5 && x < 6.5 && z > -7.2 && z < 5.5) continue;
    const m = new T.Mesh(formas[i % formas.length], decalque(barro[i % 4], 1 + (i % 4)));
    m.rotation.x = -Math.PI / 2; m.rotation.z = r() * 6;
    const raio = .8 + r() * 2.6; m.scale.set(raio, raio * (.4 + r() * .6), 1);
    m.position.set(x, .01 + (i % 4) * .006, z); m.receiveShadow = true; g.add(m);
  }
  // Marcas de pneu: da entrada de veículos até a bomba, e no trajeto do bobcat.
  const trilha = (pts: readonly (readonly [number, number])[], bitola: number) => {
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i], comp = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bx - ax, bz - az);
      for (const lado of [-bitola / 2, bitola / 2]) {
        const t = new T.Mesh(geoCaixa, decalque(0x6b5238, 5));
        t.position.set((ax + bx) / 2 + Math.cos(ang) * lado, .04, (az + bz) / 2 - Math.sin(ang) * lado);
        t.scale.set(.35, .004, comp + .4); t.rotation.y = ang; t.receiveShadow = true; g.add(t);
      }
    }
  };
  trilha([[27, 16], [27, 3]], 1.9);
  trilha([[38, 8], [38, 5.5], [30.8, 5.5], [30.8, -8.3], [16, -8.3]], 1.2);
  trilha([[30.8, -8.3], [30.8, -18], [25.5, -18]], 1.2);
  trilha([[43.5, -5], [43.5, -12]], 1.9);
  // Poças.
  for (const [x, z, s] of [[24.2, 9, 1.1], [31.5, -2, .8], [11.5, -9.6, .7], [-10.5, 4.5, .6], [36, 2, 1.2]] as const) {
    const p = new T.Mesh(mancha, decalque(0x6f7b80, 7, true));
    p.rotation.x = -Math.PI / 2; p.scale.set(s, s * .6, 1); p.position.set(x, .06, z); g.add(p);
  }
  // Entulho e sobras: pedaços de bloco, sarrafos, sacos vazios, mangueira.
  for (let i = 0; i < 60; i++) {
    const x = -15 + r() * 61, z = -30 + r() * 44;
    if (x > -6.5 && x < 6.5 && z > -7.2 && z < 5.5) continue;
    if (Math.abs(x - 27) < 2 && z > 3) continue; // pista dos caminhões livre
    const tipo = i % 4;
    const peca = tipo === 0 ? caixa(g, 0xc9c6c2, x, .07, z, .2, .14, .39)
      : tipo === 1 ? caixa(g, 0xc79a5b, x, .02, z, .06, .03, .9 + r())
        : tipo === 2 ? caixa(g, 0xd9cfb8, x, .03, z, .4, .05, .6)
          : caixa(g, 0x9b8f80, x, .04, z, .3, .08, .25);
    peca.rotation.y = r() * 6; peca.castShadow = false;
  }
  // Monte de entulho junto da caçamba.
  const geo = new T.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [x, z, s, cor] of [[-8.3, 12.3, 1.1, 0x9b8f80], [-7.6, 13, .6, 0xb9b6ae]] as const) {
    const m = new T.Mesh(geo, material(cor, undefined, 1)); m.position.set(x, 0, z); m.scale.set(s, s * .5, s * .8); g.add(m);
  }
}

/** Placa de obra no tapume, extintores nas instalações e quadro elétrico de obra com cabo até o prédio. */
function seguranca(cena: T.Object3D) {
  const g = new T.Group(); g.position.y = CHAO; cena.add(g);
  // Placa de obra (lado de fora do tapume, para a rua).
  const lona = document.createElement("canvas"); lona.width = 1024; lona.height = 640;
  const ctx = lona.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 1024, 640);
    ctx.fillStyle = "#1f4e79"; ctx.fillRect(0, 0, 1024, 150);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 84px sans-serif"; ctx.textAlign = "center"; ctx.fillText("NORDTOOL", 512, 105);
    ctx.fillStyle = "#1f2328"; ctx.textAlign = "left";
    const linhas = [["bold 44px sans-serif", "OBRA: EDIFÍCIO RESIDENCIAL"], ["36px sans-serif", "4 pavimentos • fundação em sapatas"], ["36px sans-serif", "Responsável técnico: Eng. Rodolfo"],
      ["36px sans-serif", "Alvará de construção nº 2026/0000"], ["36px sans-serif", "Início: 03/2026 • Previsão: 12/2027"]] as const;
    linhas.forEach(([fonte, texto], i) => { ctx.font = fonte; ctx.fillText(texto, 50, 220 + i * 80); });
    ctx.fillStyle = "#f2c230"; ctx.fillRect(0, 600, 1024, 40);
  }
  const textura = new T.CanvasTexture(lona); textura.colorSpace = T.SRGBColorSpace; textura.anisotropy = 4;
  const placaObra = new T.Mesh(new T.PlaneGeometry(4, 2.5), new T.MeshStandardMaterial({ map: textura, roughness: .7 }));
  placaObra.position.set(-9, 2.6, 15.1); g.add(placaObra);
  for (const sx of [-1.6, 1.6]) caixa(g, 0x5d666e, -9 + sx, 1.9, 15.15, .1, 3.8, .1);
  // Extintores com placa de sinalização.
  for (const [x, z, giro] of [[9.3, 9.1, Math.PI], [-11.7, 2.5, 0], [-4.2, -19.1, 0], [-1.4, 5.2, 0]] as const) {
    const e = new T.Group(); e.position.set(x, 0, z); e.rotation.y = giro; g.add(e);
    cilindro(e, 0xc62828, 0, .45, 0, .09, .55); cilindro(e, 0x1f2328, 0, .78, 0, .04, .1);
    caixa(e, 0xc62828, 0, 1.25, -.02, .3, .3, .02); caixa(e, 0x5d666e, 0, .7, -.08, .04, 1.4, .04);
  }
  // Respingos de concreto em volta do cocho da bomba e da bica da BT.
  const mancha = new T.CircleGeometry(1, 16);
  for (let i = 0; i < 9; i++) {
    const m = new T.Mesh(mancha, new T.MeshStandardMaterial({ color: i % 2 ? 0xa9a59d : 0x9a968e, roughness: .95, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -24 }));
    m.rotation.x = -Math.PI / 2; const r = .3 + (i % 4) * .25; m.scale.set(r, r * .7, 1);
    m.position.set(27 + Math.sin(i * 2.4) * 1.3, .07, 4.3 + Math.cos(i * 1.7) * .9); g.add(m);
  }
  // Sinalização de carga suspensa na área de descarga e limite de velocidade na entrada de veículos.
  placaEmPoste(cena, ["PROIBIDO PERMANECER", "SOB CARGA SUSPENSA"], 25, -13.4, -Math.PI / 2, "#c62828", "#ffffff");
  placaEmPoste(cena, ["VELOCIDADE", "MÁX. 10 km/h"], 24.4, 13.6, 0, "#ffffff", "#c62828");
  placaEmPoste(cena, ["ATENÇÃO", "MÁQUINAS EM MOVIMENTO"], 24.2, -1, Math.PI / 2);
  // Caixa d'água elevada de obra (torre metálica) ao lado da vivência.
  const cx = new T.Group(); cx.position.set(-14.2, 0, 4.6); g.add(cx);
  for (const sx of [-.6, .6]) for (const sz of [-.6, .6]) caixa(cx, 0x5d666e, sx, 2.2, sz, .08, 4.4, .08);
  for (let k = 1; k < 4; k++) { caixa(cx, 0x5d666e, 0, k * 1.1, .6, 1.2, .05, .05); caixa(cx, 0x5d666e, 0, k * 1.1, -.6, 1.2, .05, .05); }
  caixa(cx, 0x5d666e, 0, 4.4, 0, 1.6, .1, 1.6);
  const tanque = new T.Mesh(new T.CylinderGeometry(.8, .7, 1.1, 20), new T.MeshStandardMaterial({ color: 0x2f6a8f, roughness: .5 }));
  tanque.position.y = 5.05; tanque.castShadow = true; cx.add(tanque);
  cilindro(cx, 0x2f6a8f, 0, 5.65, 0, .82, .1);
  cilindro(cx, 0x2a2f33, .5, 2.4, .5, .03, 4.6);
  // Quadro elétrico de obra (com aterramento) e cabo correndo pelo chão até a torre do prédio.
  const q = new T.Group(); q.position.set(-1.5, 0, -9.6); g.add(q);
  caixa(q, 0x5d666e, 0, .8, 0, .12, 1.6, .12); caixa(q, 0xb0b6ba, 0, 1.3, .12, .6, .8, .25);
  caixa(q, 0xf2c230, 0, 1.45, .25, .22, .22, .01);
  const cabo = [[-1.5, -9.4], [.4, -10], [1.2, -12.9]] as const;
  for (let i = 1; i < cabo.length; i++) {
    const [ax, az] = cabo[i - 1], [bx, bz] = cabo[i], comp = Math.hypot(bx - ax, bz - az);
    const c = caixa(g, 0x1f2328, (ax + bx) / 2, .03, (az + bz) / 2, .05, .05, comp); c.rotation.y = Math.atan2(bx - ax, bz - az); c.castShadow = false;
  }
}

/** Monta o canteiro completo em volta da sala de engenharia (sala em x ±5,7 e z de −6,4 a 4,7). */
export function montarCanteiro(cena: T.Scene) {
  const canteiro = new T.Group(); canteiro.name = "canteiro"; cena.add(canteiro);
  predioEstrutura(canteiro, 8, -17);
  predioFundacao(canteiro, 17.5, -1);
  baias(canteiro, -4, 11);
  almoxarifado(canteiro, 6.5, 10.5, Math.PI);
  // Do pé da sala até o almoxarifado, a fundação e as baias, sempre por fora das áreas de risco.
  for (const trecho of CAMINHOS) caminhoSeguro(canteiro, trecho);
  vivencia(canteiro, -13.2, -1);
  acessoPredio(canteiro);
  miudezas(canteiro);
  tapume(canteiro, -16, 47, -31, 15, [[0, 4], [25, 30]]);
  estoqueFundos(canteiro);
  seguranca(canteiro);
  sujeira(canteiro);
  // Sinalização (NR-18): caminho seguro, EPI na entrada do canteiro e escavação.
  placaEmPoste(canteiro, ["CAMINHO SEGURO", "USE ESTE TRAJETO"], .6, 7.0, 0, "#2e7d32", "#ffffff");
  placaEmPoste(canteiro, ["USO OBRIGATÓRIO", "CAPACETE • BOTA • COLETE"], 2, 15.6, 0, "#1565c0", "#ffffff");
  placaEmPoste(canteiro, ["PERIGO", "ESCAVAÇÃO"], 11.3, 3.8, Math.PI / 2);
  placaEmPoste(canteiro, ["ÁREA DE ESTOQUE", "MATERIAIS"], -1.6, 9.6, 0);
  montesDeTerra(canteiro, [[16.5, 6.5, .9], [36, -23.5, 2.2], [40.5, -24.5, 1.8], [44.6, -21, 1.5], [44, -15.5, 1.6]]);
  placaEmPoste(canteiro, ["ENTRADA DE", "VEÍCULOS"], 31, 13.6, 0, "#f2c230");
  placaEmPoste(canteiro, ["ÁREA DE", "DESCARGA"], 17.2, -10.2, 0);
  // Cones e cavaletes marcando a cava.
  for (const [cx, cz] of [[12, -5], [12, 3], [12, -1]] as const) {
    const cone = new T.Mesh(new T.ConeGeometry(.18, .5, 12), material(laranja));
    cone.position.set(cx, CHAO + .25, cz); cone.castShadow = true; canteiro.add(cone);
    caixa(canteiro, 0xf5f1e8, cx, CHAO + .32, cz, .2, .06, .2);
  }
  return canteiro;
}
