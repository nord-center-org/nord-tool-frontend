import * as T from "three";
import { ESCALA_CACHORRO_CANTEIRO } from "./escalaCanteiro";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** Pet do desfile. O focinho aponta para +X, como os outros atores do canteiro. */
export function criarCachorroCanteiro3d() {
  const objeto = new T.Group();
  objeto.name = "Cachorro do canteiro";
  objeto.scale.setScalar(ESCALA_CACHORRO_CANTEIRO);
  objeto.userData.modelo = "cachorro-pet-3d";
  const corpo = new T.Group();
  const cabeca = new T.Group();
  const rabo = new T.Group();
  objeto.add(corpo);
  corpo.add(cabeca, rabo);
  cabeca.position.set(.255, .423, 0);
  rabo.position.set(-.27, .418, 0);

  // Uma malha por junta, com cores na geometria; nenhum mapa, esqueleto ou sombra extra.
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82 });
  const esferas = new T.SphereGeometry(1, 12, 8);
  const pelagem = "#c4824c", dourada = "#db9d61", creme = "#f6d7aa";
  const orelha = "#75432f", nariz = "#342328", olho = "#281d24", brilho = "#fff4da";
  type Parte = [cor: string, x: number, y: number, z: number, sx: number, sy: number, sz: number, inclinacao?: number];

  const colorir = (g: T.BufferGeometry, cor: string) => {
    const color = new T.Color(cor);
    const valores = new Float32Array(g.getAttribute("position").count * 3);
    for (let i = 0; i < valores.length; i += 3) {
      valores[i] = color.r; valores[i + 1] = color.g; valores[i + 2] = color.b;
    }
    g.setAttribute("color", new T.BufferAttribute(valores, 3));
    return g;
  };
  const montar = (p: T.Group, partes: Parte[], curvas: T.BufferGeometry[] = []) => {
    const formas = partes.map(([cor, x, y, z, sx, sy, sz, incl = 0]) =>
      colorir(esferas.clone().scale(sx, sy, sz).rotateZ(incl).translate(x, y, z), cor));
    formas.push(...curvas);
    const malha = mergeGeometries(formas);
    formas.forEach(g => g.dispose());
    if (!malha) throw new Error("Não foi possível montar o cachorro do canteiro.");
    const m = new T.Mesh(malha, material);
    p.add(m);
    return malha;
  };

  const geometrias = [
    montar(corpo, [
      [pelagem, -.032, .345, 0, .277, .134, .119],
      [dourada, .152, .362, 0, .135, .149, .126, -.11],
      [creme, .179, .323, 0, .089, .108, .112, -.13],
      [pelagem, -.216, .345, 0, .105, .129, .113],
      ["#2c7772", .201, .42, 0, .062, .106, .11, -.23],
    ]),
    montar(rabo, [
      [pelagem, -.035, .039, 0, .069, .044, .045, -.53],
      [creme, -.183, .148, 0, .04, .036, .035, -.62],
    ], [
      colorir(new T.TubeGeometry(new T.CatmullRomCurve3([
        new T.Vector3(0, 0, 0), new T.Vector3(-.066, .052, 0),
        new T.Vector3(-.137, .088, 0), new T.Vector3(-.181, .147, 0),
      ]), 8, .03, 7, false), pelagem),
    ]),
  ];

  const rosto: Parte[] = [
    [dourada, .011, .044, 0, .131, .127, .118],
    [creme, .101, .012, 0, .095, .065, .09],
    [creme, .077, .064, 0, .058, .086, .067, .32],
    ["#ebbd8e", .113, -.023, 0, .068, .033, .073],
    [nariz, .177, .03, 0, .037, .026, .049],
    ["#705a57", .199, .041, .014, .013, .007, .012],
  ];
  for (const lado of [-1, 1]) {
    rosto.push(
      ["#b57042", .057, .094, lado * .087, .044, .043, .027],
      [olho, .073, .079, lado * .101, .024, .03, .016, -.13],
      [brilho, .083, .09, lado * .113, .009, .01, .005],
    );
  }
  geometrias.push(montar(cabeca, rosto));

  const orelhas = [-1, 1].map(lado => {
    const junta = new T.Group();
    junta.position.set(-.062, .111, lado * .087);
    cabeca.add(junta);
    geometrias.push(montar(junta, [
      [orelha, -.016, -.053, lado * .011, .051, .094, .035, -.2],
      ["#a56854", .001, -.069, lado * .028, .031, .06, .019, -.21],
    ]));
    return junta;
  });

  const patas = [-.191, .139].flatMap((x, dupla) => [-1, 1].map(lado => {
    const junta = new T.Group();
    junta.position.set(x, .288, lado * .082);
    corpo.add(junta);
    geometrias.push(montar(junta, [
      [pelagem, dupla === 0 ? .014 : 0, -.055, 0, .056, .094, .051, dupla ? .03 : .25],
      [creme, .014, -.162, 0, .041, .077, .038, -.07],
      [creme, .033, -.239, 0, .061, .043, .047],
    ]));
    return junta;
  }));

  esferas.dispose();
  let ultimoTempo: number | undefined;
  let trote = 0, faro = 0;
  function atualizar(tempo: number, andando: boolean, acao?: string | null, _marca?: string | null, velocidade = 1.15) {
    if (!Number.isFinite(tempo)) return;
    const marcha = andando ? 1 : 0, fareja = acao === "farejar" ? 1 : 0;
    if (ultimoTempo === undefined || tempo === 0 || tempo < ultimoTempo) {
      trote = marcha; faro = fareja;
    } else {
      const dt = Math.min(.15, Math.max(0, tempo - ultimoTempo));
      const blend = 1 - Math.exp(-12 * dt);
      trote += (marcha - trote) * blend;
      faro += (fareja - faro) * blend;
    }
    ultimoTempo = tempo;

    const fase = tempo * (9.4 + Math.min(2.3, Math.max(0, velocidade)) * 1.33);
    corpo.position.y = .009 * trote * (1 - Math.cos(fase * 2)) * (1 - faro);
    cabeca.rotation.z = -.96 * faro + .055 * Math.sin(fase) * trote + .028 * Math.sin(tempo * 3.5);
    cabeca.rotation.y = .16 * Math.sin(tempo * 5.2) * faro;
    rabo.rotation.y = Math.sin(tempo * (8.7 + 2.1 * faro)) * (.38 + .12 * faro);
    rabo.rotation.z = -.06 + .09 * Math.sin(tempo * 4.3);

    orelhas.forEach((e, i) => {
      e.rotation.z = .15 * Math.sin(fase - .5 + i * .24) * trote - .16 * faro;
      e.rotation.x = (i === 0 ? -1 : 1) * (.26 + .065 * Math.sin(tempo * 5 + i));
    });
    patas.forEach((p, i) => {
      const passada = fase + (i === 0 || i === 3 ? 0 : Math.PI);
      p.rotation.z = .42 * Math.sin(passada) * trote * (1 - faro);
      p.position.y = .288 + .037 * Math.max(0, Math.sin(passada)) * trote * (1 - faro);
    });
  }

  return {
    objeto,
    atualizar,
    dispose() {
      geometrias.forEach(g => g.dispose());
      material.dispose();
    },
  };
}


// Atlas único para a versão 2D: sem WebGL extra, sem redesenhar ou subir a textura por quadro.
const LARGURA_QUADRO = 144, ALTURA_QUADRO = 112, COLUNAS = 4, LINHAS = 4;
let atlas2d: { material: T.MeshBasicMaterial; textura: T.CanvasTexture; usuarios: number } | undefined;

function pintarCachorro2d(ctx: CanvasRenderingContext2D, quadro: number) {
  const modo = quadro < 8 ? "andar" : quadro < 12 ? "farejar" : "parado";
  const fase = modo === "andar" ? quadro * Math.PI / 4 : (quadro % 4) * Math.PI / 2;
  const andando = modo === "andar", farejando = modo === "farejar";
  const pelagem = "#c4824c", dourada = "#db9d61", creme = "#f6d7aa";
  const elipse = (cor: string, x: number, y: number, rx: number, ry: number, a = 0) => {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, 2 * Math.PI);
    ctx.fillStyle = cor; ctx.fill();
  };
  const perna = (x: number, f: number, tras: boolean) => {
    const ciclo = fase + f;
    ctx.save();
    ctx.translate(x, 70 - (andando ? 4 * Math.max(0, Math.sin(ciclo)) : 0));
    ctx.rotate(andando ? .39 * Math.sin(ciclo) : 0);
    elipse(tras ? "#9d613c" : pelagem, 0, 9, 8, 15, .1);
    elipse(tras ? "#d5ad82" : creme, 1, 21, 5, 11, -.08);
    elipse(tras ? "#d5ad82" : creme, 4, 30, 8, 5);
    ctx.restore();
  };

  perna(45, Math.PI, true); perna(94, 0, true);
  ctx.save();
  ctx.translate(32, 61);
  ctx.rotate(.22 * Math.sin(fase));
  elipse(pelagem, -9, -6, 15, 5, .56);
  elipse(pelagem, -19, -14, 9, 5, .75);
  elipse(creme, -23, -19, 5, 5, .7);
  ctx.restore();
  elipse(pelagem, 64, 65, 41, 18);
  elipse(dourada, 90, 61, 18, 22, .15);
  elipse(creme, 95, 68, 10, 15, .18);
  perna(44, 0, false); perna(90, Math.PI, false);
  elipse("#2c7772", 98, 53, 7, 12, .38);

  ctx.save();
  ctx.translate(102, 49);
  ctx.rotate(farejando ? .83 + .08 * Math.sin(fase) : andando ? .075 * Math.sin(fase) : -.06);
  elipse("#875037", -11, -5, 9, 17, .21);
  elipse(dourada, 1, -5, 18, 16);
  elipse(creme, 11, 1, 14, 9, .05);
  elipse(creme, 7, -11, 8, 12, -.26);
  elipse("#ebbd8e", 14, 6, 9, 4, -.09);
  elipse("#342328", 24, -1, 6, 4, .12);
  elipse("#8b7671", 26, -2, 2, 1);
  elipse("#a15d38", 5, -10, 6, 5, -.1);
  elipse("#281d24", 7, -9, 3.3, 4.1, -.1);
  elipse("#fff4da", 8, -10, 1.2, 1.3);
  elipse("#75432f", -12, 0, 8.1, 15, .28 + .085 * Math.sin(fase));
  elipse("#a56854", -13, 3, 4, 9, .24 + .085 * Math.sin(fase));
  ctx.restore();
}

function obterAtlasCachorro2d() {
  if (atlas2d) return atlas2d;
  const imagem = document.createElement("canvas");
  imagem.width = LARGURA_QUADRO * COLUNAS;
  imagem.height = ALTURA_QUADRO * LINHAS;
  const ctx = imagem.getContext("2d");
  if (!ctx) return undefined;
  for (let i = 0; i < COLUNAS * LINHAS; i++) {
    ctx.save();
    ctx.translate((i % COLUNAS) * LARGURA_QUADRO, Math.floor(i / COLUNAS) * ALTURA_QUADRO);
    pintarCachorro2d(ctx, i);
    ctx.restore();
  }
  const textura = new T.CanvasTexture(imagem);
  textura.colorSpace = T.SRGBColorSpace;
  textura.generateMipmaps = false;
  textura.minFilter = T.LinearFilter;
  const material = new T.MeshBasicMaterial({
    map: textura, side: T.DoubleSide, transparent: true, alphaTest: .06, depthWrite: false,
  });
  atlas2d = { material, textura, usuarios: 0 };
  return atlas2d;
}

/** Silhueta 2D do mesmo pet no cenário; a virada do ator continua controlada pelo desfile. */
export function criarCachorroCanteiro2d(): { objeto: T.Group; atualizar: (tempo: number, andando: boolean, acao?: string | null) => void; dispose: () => void } {
  const recurso = obterAtlasCachorro2d();
  if (!recurso) {
    const objeto = new T.Group();
    return { objeto, atualizar() {}, dispose() {} };
  }
  recurso.usuarios++;
  const objeto = new T.Group();
  objeto.name = "Cachorro 2D do canteiro";
  objeto.scale.setScalar(ESCALA_CACHORRO_CANTEIRO);
  objeto.userData.modelo = "cachorro-pet-2d";
  const geometria = new T.PlaneGeometry(.91, .708);
  const plano = new T.Mesh(geometria, recurso.material);
  plano.position.y = .3;
  objeto.add(plano);
  const uv = geometria.getAttribute("uv");
  let atual = -1, descartado = false;
  function atualizar(tempo: number, andando: boolean, acao?: string | null) {
    if (descartado || !Number.isFinite(tempo)) return;
    const volta = (velocidade: number, total: number) => ((Math.floor(tempo * velocidade) % total) + total) % total;
    const quadro = acao === "farejar" ? 8 + volta(5, 4) : andando ? volta(13, 8) : 12 + volta(5, 4);
    if (quadro === atual) return;
    atual = quadro;
    const margemX = .5 / (LARGURA_QUADRO * COLUNAS), margemY = .5 / (ALTURA_QUADRO * LINHAS);
    const esquerda = (quadro % COLUNAS) / COLUNAS + margemX;
    const direita = esquerda + 1 / COLUNAS - 2 * margemX;
    const cima = 1 - Math.floor(quadro / COLUNAS) / LINHAS - margemY;
    const baixo = cima - 1 / LINHAS + 2 * margemY;
    uv.setXY(0, esquerda, cima).setXY(1, direita, cima).setXY(2, esquerda, baixo).setXY(3, direita, baixo);
    uv.needsUpdate = true;
  }
  atualizar(0, false);
  return {
    objeto, atualizar,
    dispose() {
      if (descartado) return;
      descartado = true;
      geometria.dispose();
      if (--recurso.usuarios === 0) {
        recurso.material.dispose();
        recurso.textura.dispose();
        if (atlas2d === recurso) atlas2d = undefined;
      }
    },
  };
}
