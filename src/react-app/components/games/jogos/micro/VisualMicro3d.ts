import * as T from "three";
import { criarNordRender } from "../../render/nordRender";
import { ControleQualidade, PERFIS, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { criarPosNordRender, type PosNordRender } from "../../render/posNordRender";
import { LUZ_MICRO } from "./luzMicro";
import { MICRO_LARGADA, MICRO_MEIA_PISTA, PISTAS_MICRO, alturaVisualMicro, desvioPistaMicro, pontoPistaMicro, trechoMicro, type PistaMicro } from "@/react-app/utils/games/microCorrida";

const TAU = Math.PI * 2;
const N = 192;
type Pose = { x: number; y: number; angulo: number; turbo: boolean; fora: boolean; impacto: number };

export function criarVisualMicro3d(caixa: HTMLElement, pista: PistaMicro, cores: string[], previa = false) {
  const luz = LUZ_MICRO[pista];
  const criado = criarNordRender({ sombras: !previa, dinamica: !previa, exposicao: luz.exposicao, antialias: true, powerPreference: "high-performance" });
  if (!criado) return null;
  const nord = criado;
  const { tela, renderer } = nord;
  renderer.shadowMap.type = T.PCFShadowMap;
  tela.dataset.clima = luz.clima;
  tela.className = "pointer-events-none absolute inset-0 rounded-xl";
  tela.setAttribute("aria-hidden", "true");
  caixa.prepend(tela);
  const scene = new T.Scene();
  const tema = PISTAS_MICRO[pista];
  scene.background = new T.Color(tema.externo);
  const camera = new T.OrthographicCamera(-.55, .55, .55, -.55, .03, 8);
  // Sem perspectiva: o tamanho na tela não muda com a distância. A leve inclinação revela as laterais.
  camera.position.set(0, 2.8, .50);
  camera.lookAt(0, 0, 0);
  const sol = new T.DirectionalLight(luz.sol, luz.forca);
  sol.position.set(...luz.posicao);
  const fill = new T.DirectionalLight(luz.adicional, luz.preenchimento);
  fill.position.set(-luz.posicao[0], .7, -luz.posicao[2]);
  scene.add(sol, fill, new T.HemisphereLight(luz.ceu, luz.terra, luz.ambiente));
  nord.sombrear(sol, 1.6);
  // A pista usa unidades normalizadas: bias de metros do renderer comum seria grande demais.
  sol.shadow.bias = -.00035; sol.shadow.normalBias = .0016; sol.shadow.radius = 3;

  const geometrias = new Set<T.BufferGeometry>();
  const materiais = new Set<T.Material>();
  const geom = <G extends T.BufferGeometry>(g: G) => { geometrias.add(g); return g; };
  const mat = (color: string | number, roughness = .8) => {
    const m = new T.MeshStandardMaterial({ color, roughness, side: T.DoubleSide, shadowSide: T.FrontSide });
    materiais.add(m); return m;
  };
  const basico = (color: string | number, opacity = 1) => {
    const m = new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1, depthWrite: opacity === 1, side: T.DoubleSide });
    materiais.add(m); return m;
  };
  function mesh(g: T.BufferGeometry, m: T.Material, grupo: T.Object3D, x: number, y: number, z: number) {
    const objeto = new T.Mesh(g, m);
    objeto.receiveShadow = m instanceof T.MeshStandardMaterial;
    objeto.castShadow = objeto.receiveShadow && ["BoxGeometry", "ConeGeometry", "CylinderGeometry"].includes(g.type);
    objeto.position.set(x, y, z); grupo.add(objeto); return objeto;
  }
  const caixaBase = geom(new T.BoxGeometry(1, 1, 1));
  function cubo(grupo: T.Object3D, m: T.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
    const o = mesh(caixaBase, m, grupo, x, y, z);
    o.scale.set(w, h, d); return o;
  }
  function vertice(a: number, faixa: number, altura: number, acompanhar = false) {
    const p = pontoPistaMicro(pista, a, faixa);
    return [p.x - .5, altura + (acompanhar ? alturaVisualMicro(pista, a) : 0), p.y - .5] as const;
  }
  type V = readonly [number, number, number];
  const face = (data: number[], a: V, b: V, c: V, d: V) => data.push(...a, ...b, ...d, ...b, ...c, ...d);
  const ang = (i: number) => MICRO_LARGADA + i / N * TAU;
  function quads(data: number[], material: T.Material) {
    const g = geom(new T.BufferGeometry());
    g.setAttribute("position", new T.Float32BufferAttribute(data, 3)); g.computeVertexNormals();
    mesh(g, material, scene, 0, 0, 0);
  }
  function faixa(a: number, b: number, h: number, m: T.Material, filtro: (i: number) => boolean = () => true) {
    const vertices: number[] = [];
    for (let i = 0; i < N; i++) if (filtro(i)) face(vertices, vertice(ang(i), a, h, true), vertice(ang(i + 1), a, h, true), vertice(ang(i + 1), b, h, true), vertice(ang(i), b, h, true));
    if (vertices.length) quads(vertices, m);
  }

  const terra = mat(tema.externo);
  const verde = mat(tema.grama);
  const branco = mat(0xf8fafc);
  const escuro = mat(0x14212b);
  const grama = mesh(geom(new T.PlaneGeometry(6, 6)), terra, scene, 0, -.013, 0);
  grama.rotation.x = -Math.PI / 2;
  const ilha: number[] = [];
  for (let i = 0; i < N; i++) ilha.push(0, -.004, 0, ...vertice(ang(i + 1), -MICRO_MEIA_PISTA, -.004), ...vertice(ang(i), -MICRO_MEIA_PISTA, -.004));
  quads(ilha, verde);
  const b = MICRO_MEIA_PISTA;
  faixa(-b - .011, b + .027, -.003, mat(pista === "cafe" ? 0xcfaf76 : pista === "oficina" ? 0x526d5b : 0x365e78));
  const tipoEm = (i: number) => trechoMicro(pista, ang(i + .5))?.tipo;
  faixa(-b, b, .001, mat(tema.asfalto), i => !tipoEm(i));
  faixa(-b, b, .001, mat(0xba8a4c), i => tipoEm(i) === "areia");
  faixa(-b, b, .001, mat(0x202837), i => tipoEm(i) === "tunel");
  faixa(-b, b, .001, mat(0x557180), i => tipoEm(i) === "ponte");
  const agua = mat(0x247e9c), parede = mat(0x596271), ferragem = mat(0xf4c76b);
  for (const trecho of tema.trechos ?? []) {
    const e = ang(trecho.inicio * N), f = ang(trecho.fim * N), meio = (e + f) / 2;
    if (trecho.tipo === "ponte") {
      const p = vertice(meio, 0, -.0018);
      const aguaPlano = mesh(geom(new T.CircleGeometry(.1, 28)), agua, scene, p[0], p[1], p[2]);
      aguaPlano.rotation.x = -Math.PI / 2; aguaPlano.scale.set(1.35, 1.15, 1);
    }
    if (trecho.tipo === "areia") {
      const marcas: number[] = [];
      for (let j = 1; j <= 8; j++) {
        const a = e + (f - e) * j / 9;
        const l = .005 + (j % 3) * .016;
        face(marcas, vertice(a, l, .0025), vertice(a+.017, l, .0025),
          vertice(a+.017, l+.012, .0025), vertice(a, l+.012, .0025));
      }
      quads(marcas, basico(0xfde3a2, .35)); continue;
    }
    // Laterais dão altura e profundidade sem tapar o carro na câmera de cima.
    for (const lado of [-1, 1]) {
      const f = lado * (b + .001);
      const lateral: number[] = [];
      const altura = trecho.tipo === "ponte" ? .013 : .026;
      for (let j = 0; j < 24; j++) {
        const a = e + (ang(trecho.fim * N) - e) * j / 24;
        const z = e + (ang(trecho.fim * N) - e) * (j + 1) / 24;
        face(lateral, vertice(a, f, .002, true), vertice(z, f, .002, true),
          vertice(z, f, altura, true), vertice(a, f, altura, true));
      }
      quads(lateral, trecho.tipo === "ponte" ? ferragem : parede);
    }
    if (trecho.tipo === "tunel") {
      for (const a of [e, f]) {
        for (const lado of [-1, 1]) {
          const p = vertice(a, lado * (b + .006), 0);
          cubo(scene, parede, p[0], .016, p[2], .014, .034, .014);
          cubo(scene, branco, p[0], .034, p[2], .010, .004, .010);
        }
      }
    }
  }
  for (const lado of [-1, 1]) {
    const f = b * lado;
    const a = Math.min(f - lado * .011, f), z = Math.max(f - lado * .011, f);
    faixa(a, z, .003, mat(tema.p1), i => (i >> 1) % 2 === 0);
    faixa(a, z, .003, mat(tema.p2), i => (i >> 1) % 2 === 1);
    const borda: number[] = [];
    for (let i = 0; i < N; i++) face(borda, vertice(ang(i), f, .003, true), vertice(ang(i + 1), f, .003, true), vertice(ang(i + 1), f, -.003, true), vertice(ang(i), f, -.003, true));
    quads(borda, mat(0x435260));
  }
  faixa(-.001, .001, .0021, basico(0xe2e8f0, .24), i => i % 6 < 2 && i >= 4);
  const linhaClara: number[] = [], linhaEscura: number[] = [];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) {
    const a = -b + 2 * b * i / 10, z = -b + 2 * b * (i + 1) / 10;
    const ini = MICRO_LARGADA + j * .024, fim = ini + .024;
    face((i + j) % 2 ? linhaClara : linhaEscura, vertice(ini, a, .0042), vertice(fim, a, .0042), vertice(fim, z, .0042), vertice(ini, z, .0042));
  }
  quads(linhaClara, branco); quads(linhaEscura, escuro);

  // Decoração no miolo, longe da faixa compartilhada com a simulação.
  const bordaPaisagem = mat(pista === "oficina" ? 0x7c8992 : pista === "cafe" ? 0xba8050 : 0x357297);
  const telhado = mat(pista === "oficina" ? 0xe76d51 : pista === "cafe" ? 0xe4c98a : 0x68c0dd);
  const arvore = mat(pista === "cafe" ? 0x7b9639 : 0x3b7a55);
  const cone = geom(new T.ConeGeometry(1, 1, 6));
  for (let i = 0; i < 12; i++) {
    const p = vertice(ang(i * N / 12), -b - .064 - .012 * (i % 3), 0);
    if (i % 4 === 0) {
      const base = new T.Group(); base.position.set(p[0], 0, p[2]); base.rotation.y = i * .14; scene.add(base);
      cubo(base, bordaPaisagem, 0, .013, 0, .082, .032, .033);
      for (let j = 0; j < 3; j++) cubo(base, telhado, 0, .021 + j * .006, -.014 + j * .012, .076, .006, .011);
    } else {
      cubo(scene, bordaPaisagem, p[0], .007, p[2], .009, .019, .009);
      const copa = mesh(cone, arvore, scene, p[0], .026, p[2]); copa.scale.set(.018, .044, .018);
    }
  }
  const centro = new T.Group(); scene.add(centro);
  const concreto = mat(pista === "cafe" ? 0xaf8d66 : pista === "brinquedo" ? 0x376f8b : 0x687d75);
  cubo(centro, concreto, 0, -.001, 0, .245, .003, .122);
  if (pista === "oficina") {
    // Boxes alinhados com a reta, portas escuras e coberturas contrastantes.
    for (let i = -1; i <= 1; i++) {
      cubo(centro, escuro, i * .067, .014, .015, .054, .029, .065);
      cubo(centro, telhado, i * .067, .031, .015, .057, .008, .072);
      cubo(centro, branco, i * .067, .013, -.018, .037, .020, .002);
    }
  } else if (pista === "cafe") {
    const toldoVermelho = mat(0xb7562d);
    for (const x of [-.071, .071]) {
      cubo(centro, bordaPaisagem, x, .014, 0, .056, .028, .077);
      for (let i = -2; i <= 2; i++) cubo(centro, i % 2 ? telhado : toldoVermelho, x + .014*i, .031, 0, .014, .008, .090);
    }
  } else {
    const azul = mat(0x1f8ac1), magenta = mat(0xda587d);
    for (let i = -2; i <= 2; i++) {
      const altura = .018 + .008 * (2 - Math.abs(i));
      const bloco = cubo(centro, i % 2 ? azul : magenta, i * .046, altura / 2, .017 * (i % 2), .039, altura, .051);
      bloco.rotation.y = i * .16;
    }
  }
  // Três placas dão referência de setor sem colocar HUD em cima da pista.
  for (let i = 1; i <= 3; i++) {
    const p = vertice(MICRO_LARGADA + i * Math.PI / 2, b + .019, 0);
    cubo(scene, escuro, p[0], .004, p[2], .020, .010, .014);
    cubo(scene, mat(0xf5bb4c), p[0], .010, p[2], .016, .006, .010);
  }
  const grid = new T.Group();
  const pgrid = vertice(MICRO_LARGADA + .105, -b - .037, 0);
  grid.position.set(pgrid[0], 0, pgrid[2]); scene.add(grid);
  cubo(grid, escuro, 0, .015, 0, .050, .033, .018);
  cubo(grid, telhado, 0, .034, 0, .064, .007, .023);

  const pneu = mat(0x111820, .94), aro = mat(0x677783, .38), cockpit = mat(0x172639, .4);
  const motor = mat(0x354355, .55), faixo = mat(0xffffff, .42);
  const sombra = basico(0x04090a, .30), turbo = basico(0x7dd3fc, .68), poeira = basico(0xcbb991, .47);
  const pneuGeo = geom(new T.CylinderGeometry(1, 1, 1, 12));
  const sombraGeo = geom(new T.CircleGeometry(1, 16));
  const carros = cores.map(cor => {
    const porta = new T.Group(); scene.add(porta);
    const modelo = new T.Group(); porta.add(modelo);
    const corpo = mat(cor, .42);
    const disco = mesh(sombraGeo, sombra, porta, -.002, .0045, .004);
    disco.scale.set(.028, .017, 1); disco.rotation.x = -Math.PI / 2;
    cubo(modelo, motor, -.004, .008, 0, .036, .011, .019);
    cubo(modelo, corpo, -.006, .0165, 0, .024, .013, .019);
    const nariz = mesh(cone, corpo, modelo, .012, .014, 0);
    nariz.rotation.z = -Math.PI / 2; nariz.scale.set(.009, .027, .009);
    cubo(modelo, cockpit, -.003, .023, 0, .013, .011, .010);
    cubo(modelo, faixo, -.003, .029, 0, .004, .003, .004);
    cubo(modelo, corpo, -.025, .021, 0, .009, .006, .034);
    cubo(modelo, corpo, .024, .009, 0, .008, .005, .033);
    for (const eixo of [-.016, .013]) for (const lado of [-1, 1]) {
      const z = lado * .014;
      const roda = mesh(pneuGeo, pneu, modelo, eixo, .009, z);
      roda.scale.set(.009, .008, .009); roda.rotation.x = Math.PI / 2;
      const tampo = mesh(pneuGeo, aro, modelo, eixo, .009, z + lado * .0041);
      tampo.scale.set(.0045, .0012, .0045); tampo.rotation.x = Math.PI / 2;
    }
    const fogo = mesh(cone, turbo, porta, -.039, .007, 0);
    fogo.rotation.z = Math.PI / 2; fogo.scale.set(.006, .027, .006);
    const rastro = mesh(sombraGeo, poeira, porta, -.038, .005, 0);
    rastro.rotation.x = -Math.PI / 2; rastro.scale.set(.013, .009, 1);
    return { porta, modelo, fogo, rastro, corpo };
  });

  let w = 1, h = 1, ultimoQuadro = 0, morto = false;
  let pos: PosNordRender | null = null, armazenamento: Storage | null = null;
  // A vitrine roda propositalmente a 30 FPS; nunca usar essa cadência para medir o aparelho.
  if (!previa) try { armazenamento = window.localStorage; } catch { /* modo privado: qualidade só nesta partida */ }
  const ajustarPerfil = (nivel: NivelQualidade) => {
    nord.definirPerfil(PERFIS[nivel], scene);
    // Sombra de contato barata permanece na baixa; nos outros níveis só um reforço discreto.
    sombra.opacity = PERFIS[nivel].sombras ? .12 : .30;
    tela.dataset.qualidade = nivel;
    try { pos?.definirNivel(nivel); } catch { pos?.destruir(); pos = null; }
  };
  const qualidade = previa ? null : new ControleQualidade(armazenamento,
    chaveAparelho(navigator.userAgent, screen.width, screen.height, window.devicePixelRatio || 1), ajustarPerfil);
  const nivel = qualidade?.nivel ?? "baixa";
  ajustarPerfil(nivel);
  if (!previa) try { pos = criarPosNordRender(nord, scene, camera, nivel, {
    cor: luz.cor, bloom: { forca: .17, raio: .2, limiar: 1.1 }, vinheta: { forca: .10, suavidade: .4 },
  }); } catch { pos = null; }
  const reiniciarMedicao = () => { ultimoQuadro = 0; };
  const perder = () => { tela.hidden = true; reiniciarMedicao(); };
  const voltar = () => { reiniciarMedicao(); };
  tela.addEventListener("webglcontextlost", perder);
  tela.addEventListener("webglcontextrestored", voltar);
  document.addEventListener("visibilitychange", reiniciarMedicao);
  function ajustarBuffer(dtMs?: number) {
    if (nord.ajustar(w, h, dtMs)) {
      tela.style.width = `${w}px`; tela.style.height = `${h}px`;
      try { pos?.redimensionar(w, h); } catch { pos?.destruir(); pos = null; }
    }
  }
  const proj = new T.Vector3();
  const alturaCarro = (x: number, y: number) =>
    Math.abs(desvioPistaMicro(pista, x, y)) <= b + .003 ? alturaVisualMicro(pista, Math.atan2(y - .5, x - .5)) : 0;
  return {
    redimensionar(largura: number, altura: number) {
      w = largura; h = altura;
      const unidade = Math.min(w, h), escala = .53;
      camera.left = -escala * w / unidade; camera.right = escala * w / unidade;
      camera.top = escala * h / unidade; camera.bottom = -escala * h / unidade;
      camera.updateProjectionMatrix();
      ajustarBuffer();
    },
    desenhar(poses: Pose[]) {
      if (morto || nord.contextoPerdido() || renderer.getContext().isContextLost()) { tela.hidden = true; return false; }
      poses.forEach((p, i) => {
        const model = carros[i]; if (!model) return;
        model.porta.position.set(p.x - .5, alturaCarro(p.x, p.y), p.y - .5);
        model.porta.rotation.y = -p.angulo;
        model.corpo.emissive.setHex(p.impacto > 5 ? 0x8e2215 : 0x000000);
        model.fogo.visible = p.turbo; model.rastro.visible = p.fora && !p.turbo;
      });
      const agora = performance.now(), dtMs = ultimoQuadro && !document.hidden ? agora - ultimoQuadro : 0;
      ultimoQuadro = document.hidden ? 0 : agora;
      qualidade?.registrar(dtMs, !document.hidden); ajustarBuffer(dtMs || undefined);
      // O pós já faz fallback direto recuperando o framebuffer; não tente renderizar novamente se falhar.
      const desenhou = pos ? pos.desenhar() : nord.desenhar(scene, camera);
      tela.hidden = !desenhou;
      return desenhou;
    },
    telaPara(x: number, y: number) {
      proj.set(x - .5, .035 + alturaCarro(x, y), y - .5).project(camera);
      return { x: (proj.x + 1) * w / 2, y: (1 - proj.y) * h / 2 };
    },
    destruir() {
      if (morto) return;
      morto = true;
      tela.removeEventListener("webglcontextlost", perder);
      tela.removeEventListener("webglcontextrestored", voltar);
      document.removeEventListener("visibilitychange", reiniciarMedicao);
      pos?.destruir(); sol.shadow.dispose();
      geometrias.forEach(g => g.dispose()); materiais.forEach(m => m.dispose());
      nord.destruir();
    },
  };
}
