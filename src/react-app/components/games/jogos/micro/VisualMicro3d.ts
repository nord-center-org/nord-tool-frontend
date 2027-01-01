import * as T from "three";
import { criarNordRender } from "../../render/nordRender";
import { ControleQualidade, PERFIS, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { criarPosNordRender, type PosNordRender } from "../../render/posNordRender";
import { LUZ_MICRO } from "./luzMicro";
import { criarMaterialNord, type MaterialNord, type MaterialNordHandle } from "../../render/materiais/materialNordRender";
import { FAMILIA_MICRO, geometriaMonopostoMicro, geometriaBoxMicro, geometriaCopaMicro, geometriaMarcoMicro, locaisDecorMicro, uvFaixaMicro, geometriaPainelBoxMicro, geometriaRodaMicro, POS_RODAS_MICRO } from "./modelosMicro";
import { INCLINACAO_MICRO, pontosCircuitoMicro, orientacaoMicro, enquadramentoMicro, suavizarEnquadramentoMicro } from "./cameraMicro";
import { atualizarMovimentoMicro, type MovimentoMicro } from "./movimentoMicro";
import { criarEfeitosMicro } from "./efeitosMicro";
import type { EventoEfeitoMicro } from "./efeitosMicroRegras";
import { MICRO_LARGADA, MICRO_MEIA_PISTA, PISTAS_MICRO, alturaVisualMicro, desvioPistaMicro, pontoPistaMicro, trechoMicro, type PistaMicro } from "@/react-app/utils/games/microCorrida";

const TAU = Math.PI * 2;
const N = 192;
type Pose = { x: number; y: number; angulo: number; turbo: boolean; fora: boolean; impacto: number };

export function criarVisualMicro3d(caixa: HTMLElement, pista: PistaMicro, cores: string[], previa = false, reduzirConta=()=>false) {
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
  // Câmera partilhada 2.5D, orienta a pista pelo formato da tela sem alterar o controle.
  const limitesCircuito = pontosCircuitoMicro(pista);
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)");
  let yaw = 0, meiaAltura = 0;
  function orientar(novoYaw: number) {
    yaw = novoYaw;
    const r = 2.8 * Math.tan(INCLINACAO_MICRO);
    camera.position.set(Math.sin(yaw)*r, 2.8, Math.cos(yaw)*r);
    camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
  }
  orientar(0);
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
  const instancias = new Set<T.InstancedMesh>();
  const geom = <G extends T.BufferGeometry>(g: G) => { geometrias.add(g); return g; };
  const mat = (color: string | number, roughness = .8) => {
    const m = new T.MeshStandardMaterial({ color, roughness, side: T.DoubleSide, shadowSide: T.FrontSide });
    materiais.add(m); return m;
  };
  // Banco de superfícies original Material Maker; mapas pequenos e compartilhados.
  // Os alvos GPU são refeitos ao restaurar o contexto, mantendo os materiais usados nas malhas.
  const banco = new Map<MaterialNord, { handle: MaterialNordHandle; seed: number; usos: { material: T.MeshStandardMaterial; cor: boolean }[] }>();
  const sementes = { pedra: 41, metal: 17, vidro: 23 };
  const painel = (tipo: keyof typeof sementes, color: string | number, roughness: number, cor = true) => {
    let entrada = banco.get(tipo);
    if (!entrada) {
      const seed = sementes[tipo];
      entrada = { handle: criarMaterialNord(renderer, tipo, previa ? 0 : 1, seed), seed, usos: [] };
      banco.set(tipo, entrada);
    }
    const m = entrada.handle.material.clone();
    m.color.set(color); m.roughness = roughness; m.metalness = tipo === "metal" ? .25 : 0;
    m.side = T.DoubleSide; m.shadowSide = T.FrontSide;
    m.bumpScale = .0004; m.normalScale.setScalar(.24);
    if (!cor) m.map = null;
    materiais.add(m); entrada.usos.push({ material: m, cor });
    tela.dataset.materiais = [...banco.values()].map(e => e.handle.via).join(",");
    return m;
  };
  function renovarMapas() {
    for (const [tipo, entrada] of banco) {
      const novo = criarMaterialNord(renderer, tipo, previa ? 0 : 1, entrada.seed);
      for (const { material: m, cor } of entrada.usos) {
        m.map = cor ? novo.material.map : null; m.roughnessMap = novo.material.roughnessMap;
        m.normalMap = novo.material.normalMap; m.bumpMap = novo.material.bumpMap; m.needsUpdate = true;
      }
      entrada.handle.destruir(); entrada.handle = novo;
    }
    tela.dataset.materiais = [...banco.values()].map(e => e.handle.via).join(",");
  }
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
    g.setAttribute("position", new T.Float32BufferAttribute(data, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uvFaixaMicro(data), 2)); g.computeVertexNormals();
    mesh(g, material, scene, 0, 0, 0);
  }
  function faixa(a: number, b: number, h: number, m: T.Material, filtro: (i: number) => boolean = () => true) {
    const vertices: number[] = [];
    for (let i = 0; i < N; i++) if (filtro(i)) face(vertices, vertice(ang(i), a, h, true), vertice(ang(i + 1), a, h, true), vertice(ang(i + 1), b, h, true), vertice(ang(i), b, h, true));
    if (vertices.length) quads(vertices, m);
  }

  const terra = painel("pedra", tema.externo, .94, false);
  const verde = painel("pedra", tema.grama, .94, false);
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
  faixa(-b, b, .001, painel("pedra", tema.asfalto, .88, false), i => !tipoEm(i));
  faixa(-b, b, .001, painel("pedra", 0xba8a4c, .96, false), i => tipoEm(i) === "areia");
  faixa(-b, b, .001, mat(0x202837), i => tipoEm(i) === "tunel");
  faixa(-b, b, .001, painel("metal", 0x557180, .72, false), i => tipoEm(i) === "ponte");
  const agua = mat(0x247e9c, .36), parede = painel("pedra", 0x7a8791, .94), ferragem = painel("metal", 0xe0b96f, .68);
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

  // Pavilhões moldados; cinco famílias de cenário, sem alargar o traçado nem cobrir a faixa.
  const familia = FAMILIA_MICRO[pista];
  const coresFamilia = {
    garagem: [0x7f8d8c, 0xd65d42, 0x4d814d], deserto: [0xbca17f, 0x8f664a, 0xa78c65],
    costa: [0xa1adb0, 0x40889a, 0x447e64], urbano: [0x8792a9, 0x6d61a8, 0x557365], frio: [0xbac7d3, 0x6b90bf, 0x93b3d3],
  } as const;
  const [corParede, corTeto, corCopa] = coresFamilia[familia];
  const bordaPaisagem = painel("pedra", corParede, .88), telhado = painel("metal", corTeto, .72, false);
  const arvore = mat(corCopa, .91), tronco = mat(0x6a5240, .95);
  const cone = geom(new T.ConeGeometry(1, 1, 6));
  const boxGeo = geometriaBoxMicro(familia), tr = geom(boxGeo.tronco), tel = geom(boxGeo.cobertura);
  const copaGeo = geom(geometriaCopaMicro(familia));
  const vidro = painel("vidro", 0xa6d4e4, .28, false);
  const portaBox = geom(geometriaPainelBoxMicro(-.36,.36,.04,.31));
  const janelasBox = [-1,1].map(l=>geom(geometriaPainelBoxMicro(l*.31-.10,l*.31+.10,.35,.47)));
  function box(grupo: T.Object3D, x: number, z: number, largura: number, profundidade: number, altura: number, angulo = 0, apoio = 0) {
    const base = new T.Group(); base.position.set(x, apoio, z); base.rotation.y = angulo; grupo.add(base);
    for (const [geo, material] of [[tr, bordaPaisagem], [tel, telhado]] as const) {
      const m = mesh(geo, material, base, 0, 0, 0); m.scale.set(largura, altura, profundidade); m.castShadow = true;
    }
    for (const [geo, material] of [[portaBox, escuro], ...janelasBox.map(g=>[g,vidro] as const)] as const) {
      const painel = mesh(geo, material, base, 0, 0, 0); painel.scale.set(largura, altura, profundidade);
    }
  }
  for (const { x, z, raio, indice: i } of locaisDecorMicro(pista)) {
    if (i % 4 === 0 && raio >= .023) box(scene, x, z, raio*1.50, raio*.78, raio*1.04, i*.14, -.004);
    else {
      const alturaTronco = familia === "deserto" || familia === "frio" ? 0 : raio*.66;
      if (alturaTronco) cubo(scene, tronco, x, -.004 + alturaTronco/2, z, raio*.25, alturaTronco, raio*.25);
      const copa = mesh(copaGeo, arvore, scene, x, -.004 + alturaTronco, z);
      copa.scale.set(raio*.70, raio*(1.25+.15*(i%2)), raio*.70); copa.castShadow = true;
    }
  }
  // Paisagem além do campo jogável (.035–.965), enquadra também telas altas/largas.
  // Malhas instanciadas: todos os circuitos continuam compartilhados, sem criar obstáculos novos.
  const borda: { x:number; z:number; rot:number; escala:number }[] = [];
  for (let i = 0; i < 8; i++) for (const lado of [-1,1]) {
    const t = -.48 + i * .138 + ((i * 7 % 5) - 2) * .009, variar = (i % 3) * .018;
    borda.push({ x: lado*(.585+variar), z:t, rot:i*.52, escala: .024+(i%3)*.006 });
    borda.push({ x:t, z:lado*(.585+variar), rot:-i*.47, escala:.024+(i%3)*.006 });
  }
  function instanciar(g:T.BufferGeometry, m:T.Material, altura:number, perfil:number, troncos=false) {
    const grupo=new T.InstancedMesh(g,m,borda.length), obj=new T.Object3D();
    borda.forEach((p,i)=>{
      obj.position.set(p.x, -.010 + (troncos ? p.escala*altura/2 : p.escala*altura), p.z);
      obj.rotation.set(0,p.rot,0);
      obj.scale.set(p.escala*(troncos ? .25 : 1), p.escala*perfil, p.escala*(troncos ? .25 : 1));
      obj.updateMatrix();grupo.setMatrixAt(i,obj.matrix);
    });grupo.instanceMatrix.needsUpdate=true;grupo.computeBoundingSphere();grupo.castShadow=true;grupo.receiveShadow=true;
    scene.add(grupo);instancias.add(grupo);
  }
  // Uma base contínua ancora a paisagem até no perfil sem sombras; não são ilhas flutuantes.
  const margem = mat(new T.Color(tema.externo).lerp(new T.Color(tema.grama), .32).getHex(), .95);
  for (const lado of [-1,1]) {
    const vertical=mesh(geom(new T.PlaneGeometry(.16,1.38)),margem,scene,lado*.616,-.010,0);
    vertical.rotation.x=-Math.PI/2;
    const horizontal=mesh(geom(new T.PlaneGeometry(1.07,.16)),margem,scene,0,-.010,lado*.616);
    horizontal.rotation.x=-Math.PI/2;
  }
  if (familia === "urbano") {
    instanciar(tr,bordaPaisagem,0,2.1);instanciar(tel,telhado,0,2.1);
  } else if (familia === "deserto" || familia === "frio") instanciar(copaGeo,arvore,0,1.65);
  else { instanciar(caixaBase,tronco,.48,.48,true);instanciar(copaGeo,arvore,.48,1.4); }

  const centro = new T.Group(); scene.add(centro);
  const concreto = painel("pedra", corParede, .92, false);
  cubo(centro, concreto, 0, -.001, 0, .225, .003, .125);
  // Pit lane cenográfica dentro do miolo; não cria outra pista ou regra de pneu.
  const boxPista = mesh(geom(new T.PlaneGeometry(.214, .038)), painel("pedra", 0x39444d, .88, false), centro, 0, .001, -.039);
  boxPista.rotation.x = -Math.PI / 2;
  for (const lado of [-1,1]) cubo(centro, branco, 0, .002, -.039 + lado*.016, .207, .001, .0018);
  for (let i = -1; i <= 1; i++) {
    if (familia !== "garagem" && i === 1) {
      const marco = mesh(geom(geometriaMarcoMicro(familia)), telhado, centro, .069, 0, .025);
      marco.scale.set(.040, .067, .040); marco.castShadow = true;
    } else {
      box(centro, i * .069, .025, .055, .049, familia === "urbano" ? .050 : .041);
      cubo(centro, branco, i*.069, .003, -.013, .045, .001, .002);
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
  grid.position.set(pgrid[0], -.004, pgrid[2]); scene.add(grid);
  cubo(grid, escuro, 0, .015, 0, .050, .033, .018);
  cubo(grid, telhado, 0, .034, 0, .064, .007, .023);

  const pneu = mat(0x111820, .94), aro = painel("metal", 0x818c96, .45), cockpit = mat(0x172639, .75), capacete = mat(0xd5e5ef, .42);
  const sombra = basico(0x04090a, .30), turbo = basico(0x7dd3fc, .68), poeira = basico(0xcbb991, .47);
  const sombraGeo = geom(new T.CircleGeometry(1, 16));
  // Props são cenográficos e o arcade permite sair da pista. A câmera nunca omite a vaga sob um deles.
  const obstaculos = scene.children.flatMap(obj=>{
    if (obj instanceof T.Light) return [];
    const caixa = new T.Box3().setFromObject(obj);
    return !caixa.isEmpty() && caixa.max.y>.012 ? [{obj,caixa}] : [];
  });
  const raioCamera=new T.Raycaster(), ndc=new T.Vector2(), alvoCamera=new T.Vector3(), pontaCamera=new T.Vector3();
  let ocultos: {id:number;x:number;y:number;angulo:number}[]=[];
  const monoposto = geometriaMonopostoMicro();
  geom(monoposto.corpo); geom(monoposto.escuro); geom(monoposto.capacete);
  // As quatro rodas agora são instâncias independentemente orientadas, sem duplicar a geometria.
  monoposto.pneus.dispose(); monoposto.aros.dispose();
  const roda = geometriaRodaMicro(), pneus = new T.InstancedMesh(geom(roda.pneu), pneu, cores.length*4), aros = new T.InstancedMesh(geom(roda.aro), aro, cores.length*4);
  for (const lote of [pneus, aros]) {
    lote.instanceMatrix.setUsage(T.DynamicDrawUsage); lote.frustumCulled = false; lote.castShadow = true; lote.receiveShadow = true;
    scene.add(lote); instancias.add(lote);
  }
  const rodaObj = new T.Object3D(), matrizRoda = new T.Matrix4();
  const movimentos: (MovimentoMicro|undefined)[] = Array(cores.length).fill(undefined);
  const carros = cores.map(cor => {
    const porta = new T.Group(); scene.add(porta);
    const modelo = new T.Group(); porta.add(modelo);
    const corpo = painel("metal", cor, .55, false);
    const disco = mesh(sombraGeo, sombra, porta, -.002, .0045, .004);
    disco.scale.set(.028, .017, 1); disco.rotation.x = -Math.PI / 2;
    for (const [g, m] of [[monoposto.corpo, corpo], [monoposto.escuro, cockpit], [monoposto.capacete, capacete]] as const) {
      const o = mesh(g, m, modelo, 0, 0, 0); o.castShadow = true;
    }
    const fogo = mesh(cone, turbo, porta, -.039, .007, 0);
    fogo.rotation.z = Math.PI / 2; fogo.scale.set(.006, .027, .006);
    const rastro = mesh(sombraGeo, poeira, porta, -.038, .005, 0);
    rastro.rotation.x = -Math.PI / 2; rastro.scale.set(.013, .009, 1);
    return { porta, modelo, fogo, rastro, corpo };
  });

  let w = 1, h = 1, ultimoQuadro = 0, morto = false;
  function enquadrar(poses: Pose[], dt: number) {
    const alvo = enquadramentoMicro(limitesCircuito, poses, w, h, yaw);
    const nova = suavizarEnquadramentoMicro(meiaAltura, alvo, dt, reduzir.matches);
    if (meiaAltura === nova) return;
    meiaAltura = nova;
    camera.left = -nova*w/h; camera.right = nova*w/h;
    camera.top = nova; camera.bottom = -nova;
    camera.updateProjectionMatrix();
  }
  let pos: PosNordRender | null = null, armazenamento: Storage | null = null;
  let efeitos = previa ? null : criarEfeitosMicro(renderer,scene,pista);
  const perfilEfeitos=(n:NivelQualidade):NivelQualidade=>reduzir.matches||reduzirConta()?"baixa":n;
  // No perfil médio o framebuffer direto preserva depth do Effekseer nativo. Alta/Ultra usam Points dentro do pós.
  const nivelPos = (n:NivelQualidade):NivelQualidade => n === "media" ? "baixa" : n;
  // A vitrine roda propositalmente a 30 FPS; nunca usar essa cadência para medir o aparelho.
  if (!previa) try { armazenamento = window.localStorage; } catch { /* modo privado: qualidade só nesta partida */ }
  const ajustarPerfil = (nivel: NivelQualidade) => {
    nord.definirPerfil(PERFIS[nivel], scene);
    // Sombra de contato barata permanece na baixa; nos outros níveis só um reforço discreto.
    sombra.opacity = PERFIS[nivel].sombras ? .12 : .30;
    tela.dataset.qualidade = nivel;
    efeitos?.perfil(perfilEfeitos(nivel));
    try { pos?.definirNivel(nivelPos(nivel)); } catch { pos?.destruir(); pos = null; }
  };
  const qualidade = previa ? null : new ControleQualidade(armazenamento,
    chaveAparelho(navigator.userAgent, screen.width, screen.height, window.devicePixelRatio || 1), ajustarPerfil);
  const nivel = qualidade?.nivel ?? "baixa";
  ajustarPerfil(nivel);
  if (!previa) try { pos = criarPosNordRender(nord, scene, camera, nivelPos(nivel), {
    cor: luz.cor, bloom: { forca: .17, raio: .2, limiar: 1.1 }, vinheta: { forca: .10, suavidade: .4 },
  }); } catch { pos = null; }
  const reiniciarMedicao = () => { ultimoQuadro = 0; };
  const perder = () => { tela.hidden = true; reiniciarMedicao(); efeitos?.destruir(); efeitos=null; };
  const voltar = () => { reiniciarMedicao(); if (!morto) { renovarMapas(); if(!previa){efeitos=criarEfeitosMicro(renderer,scene,pista);efeitos.perfil(perfilEfeitos(qualidade?.nivel??"baixa"));} } };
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
  function detectarOcultos(poses: Pose[]) {
    ocultos=[];
    for(const [id,p] of poses.entries()){
      const altura=alturaCarro(p.x,p.y)+.022;
      alvoCamera.set(p.x-.5,altura,p.y-.5); proj.copy(alvoCamera).project(camera);
      ndc.set(proj.x,proj.y); raioCamera.setFromCamera(ndc,camera);
      raioCamera.far=alvoCamera.clone().sub(raioCamera.ray.origin).dot(raioCamera.ray.direction)-.003;
      if(raioCamera.far<=0 || !obstaculos.some(({obj,caixa})=>raioCamera.ray.intersectsBox(caixa)&&raioCamera.intersectObject(obj,true).length>0))continue;
      const x=(ndc.x+1)*w/2,y=(1-ndc.y)*h/2;
      pontaCamera.set(p.x-.5+Math.cos(p.angulo)*.015,altura,p.y-.5+Math.sin(p.angulo)*.015).project(camera);
      ocultos.push({id,x,y,angulo:Math.atan2((ndc.y-pontaCamera.y)*h,(pontaCamera.x-ndc.x)*w)});
    }
    tela.dataset.ocultos=String(ocultos.length);
  }
  return {
    redimensionar(largura: number, altura: number) {
      w = Math.max(1, largura); h = Math.max(1, altura);
      orientar(orientacaoMicro(limitesCircuito,w,h)); meiaAltura = 0; enquadrar([],0);
      ajustarBuffer();
    },
    reiniciarMovimento() { movimentos.fill(undefined); meiaAltura = 0; ocultos=[]; efeitos?.limpar(); },
    eventos(eventos: readonly EventoEfeitoMicro[]) { efeitos?.emitir(eventos); },
    sinalizarOcultos() { return ocultos; },
    escalaTela() { return h/(2*Math.max(.20,meiaAltura)); },
    desenhar(poses: Pose[], ativo = true) {
      if (morto || nord.contextoPerdido() || renderer.getContext().isContextLost()) { tela.hidden = true; return false; }
      const agora = performance.now(), dtMs = ultimoQuadro && !document.hidden ? agora - ultimoQuadro : 0;
      ultimoQuadro = document.hidden ? 0 : agora;
      const dt = Math.min(.1,dtMs/1000), animar = ativo && !document.hidden;
      enquadrar(poses, animar ? dt : 0);
      poses.forEach((p, i) => {
        const model = carros[i]; if (!model) return;
        const mov = atualizarMovimentoMicro(movimentos[i],p,dt,animar,reduzir.matches); movimentos[i] = mov;
        model.porta.position.set(p.x - .5, alturaCarro(p.x, p.y), p.y - .5);
        model.porta.rotation.y = -p.angulo;
        model.modelo.rotation.set(mov.rolagem,0,mov.arfagem);
        model.porta.updateMatrixWorld(true);
        POS_RODAS_MICRO.forEach((r,j)=>{
          rodaObj.position.set(r.x,r.y,r.z);
          rodaObj.rotation.set(0,r.frente?mov.esterco:0,mov.fase,"YXZ"); rodaObj.updateMatrix();
          matrizRoda.multiplyMatrices(model.porta.matrixWorld,rodaObj.matrix);
          pneus.setMatrixAt(i*4+j,matrizRoda); aros.setMatrixAt(i*4+j,matrizRoda);
        });
        model.corpo.emissive.setHex(p.impacto > 5 ? 0x8e2215 : 0x000000);
        model.fogo.visible = previa && p.turbo; model.rastro.visible = previa && p.fora && !p.turbo;
      });
      pneus.instanceMatrix.needsUpdate=true; aros.instanceMatrix.needsUpdate=true;
      qualidade?.registrar(dtMs, animar); ajustarBuffer(animar ? dtMs || undefined : undefined);
      efeitos?.perfil(perfilEfeitos(qualidade?.nivel??"baixa"));efeitos?.passo(animar?dt:0);
      // O pós já faz fallback direto recuperando o framebuffer; não tente renderizar novamente se falhar.
      const desenhou = pos ? pos.desenhar() : nord.desenhar(scene, camera);
      tela.hidden = !desenhou;
      if(desenhou){efeitos?.desenhar(camera);detectarOcultos(poses);}
      if(efeitos)tela.dataset.efeitos=JSON.stringify(efeitos.diagnostico);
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
      pos?.destruir(); efeitos?.destruir(); sol.shadow.dispose();
      instancias.forEach(m => m.dispose()); instancias.clear();
      geometrias.forEach(g => g.dispose()); materiais.forEach(m => m.dispose());
      banco.forEach(e => e.handle.destruir()); banco.clear();
      nord.destruir();
    },
  };
}
