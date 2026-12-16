import * as T from "three";
import { CORES_CABELO, PELES } from "@/react-app/utils/avatar";
import type { EstadoBatata } from "@/react-app/utils/games/batataQuente";
import type { VagaJogo } from "../../comum/MolduraPartida";
import { CORES_JOGADORES } from "../../central/sprites";

type Pos = { x: number; y: number };
type Cor = T.ColorRepresentation;
const VISTA = 0.82;
const incl = Math.sqrt(1 - VISTA * VISTA);
const angulo = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/** Projeção ortográfica: a mesma coordenada do motor cai no mesmo pixel no HUD e no piso. */
export function medidaArena(w: number, h: number) {
  const escala = Math.max(0.1, Math.min(w / 25, h / 16));
  return { escala, margemX: Math.min(34, w * .065), margemY: Math.min(61, h * .135) };
}

export function criarArenaBatata(caixa: HTMLElement, vagas: VagaJogo[], hud: HTMLCanvasElement) {
  let render: T.WebGLRenderer;
  try {
    render = new T.WebGLRenderer({ alpha: false, antialias: true, powerPreference: "low-power" });
  } catch {
    return null;
  }
  const tela = render.domElement;
  tela.setAttribute("aria-hidden", "true");
  tela.style.cssText = hud.style.cssText;
  caixa.insertBefore(tela, hud);
  const cena = new T.Scene();
  cena.background = new T.Color("#071620");
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 150);
  camera.position.set(0, VISTA * 60, incl * 60);
  camera.lookAt(0, 0, 0);
  render.outputColorSpace = T.SRGBColorSpace;
  render.toneMapping = T.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.28;
  const luz = new T.DirectionalLight("#ffe0b1", 2.8);
  luz.position.set(-9, 17, 7);
  const recorte = new T.DirectionalLight("#66d9ff", 1.65);
  recorte.position.set(10, 6, -9);
  cena.add(new T.HemisphereLight("#b6ebff", "#1f2a39", 1.65), luz, recorte);

  const bloco = new T.BoxGeometry(1, 1, 1);
  const esfera = new T.SphereGeometry(1, 16, 10);
  const capsula = new T.CapsuleGeometry(.5, .55, 4, 10);
  const cilindro = new T.CylinderGeometry(1, 1, 1, 24);
  const aro = new T.TorusGeometry(1, .055, 6, 36);
  const disco = new T.CircleGeometry(1, 28);
  const geometria = [bloco, esfera, capsula, cilindro, aro, disco];
  const materiais = new Map<string, T.MeshStandardMaterial>();
  const material = (cor: Cor, metal = 0, brilho = 0) => {
    const chave = [cor, metal, brilho].join("/");
    let m = materiais.get(chave);
    if (!m) {
      m = new T.MeshStandardMaterial({ color: cor, metalness: metal, roughness: metal ? .48 : .73, emissive: cor, emissiveIntensity: brilho });
      materiais.set(chave, m);
    }
    return m;
  };
  function forma(g: T.BufferGeometry, m: T.Material, pai: T.Object3D, x: number, y: number, z: number, a: number, b: number, c: number) {
    const obj = new T.Mesh(g, m);
    obj.position.set(x,y,z); obj.scale.set(a,b,c); pai.add(obj);
    return obj;
  }
  const g = new T.Group();
  cena.add(g);
  const metal = material("#143145", .5), trilho = material("#24495a", .45);
  const azul = material("#70e8f1", .18, .37), ouro = material("#ffc36a", .28, .35);
  const cinza = material("#142231", .25), branco = material("#e7f5f5", .14);
  const grid = material("#294553"), gridForte = material("#3b6068");
  forma(bloco, metal, g, 0, -.53, 0, 21.45, .85, 15.25);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) {
    forma(bloco, material((r + c) % 2 ? "#193d4d" : "#1d4352", .15), g,
      (c - 3.5) * 2.5, -.095, (r - 2.5) * 2.333, 2.475, .18, 2.31);
  }
  for (const lado of [-1,1]) {
    forma(bloco, trilho, g, lado * 10.19, .035, 0, .36, .28, 14.15);
    forma(bloco, trilho, g, 0, .035, lado * 7.18, 20.7, .28, .35);
    forma(bloco, azul, g, lado * 10.23, .188, 0, .075, .06, 13.45);
    forma(bloco, ouro, g, 0, .188, lado * 7.19, 19.65, .06, .072);
    for (const eixo of [-1,1]) {
      forma(bloco, cinza, g, eixo * 10.23, .21, lado * 7.2, .67, .49, .67);
      forma(bloco, azul, g, eixo * 10.23, .48, lado * 7.2, .52, .07, .52);
    }
    for (let k = 0; k < 12; k++) {
      forma(bloco, k % 3 === 0 ? ouro : grid, g, (k - 5.5) * 1.62, .008, lado * 6.62, .63, .018, .09).rotation.y = -.55;
    }
  }
  forma(bloco, gridForte, g, 0, .004, 0, 18, .012, .026);
  const centro = forma(aro, gridForte, g, 0, .018, 0, 2.1, 2.1, .3);
  centro.rotation.x = -Math.PI / 2;
  forma(bloco, gridForte, g, 0, .018, 0, .13, .024, .75);
  forma(bloco, gridForte, g, 0, .019, 0, .75, .024, .13);

  // A arena é estática: uma chamada de desenho por geometria e material.
  const grupos = new Map<string, T.Mesh<T.BufferGeometry, T.Material>[]>();
  for (const child of [...g.children]) {
    const m = child as T.Mesh<T.BufferGeometry, T.Material>;
    const k = m.geometry.uuid + "/" + m.material.uuid;
    const lista = grupos.get(k) ?? [];
    lista.push(m); grupos.set(k, lista);
  }
  const lotes: T.InstancedMesh[] = [];
  for (const lista of grupos.values()) {
    if (lista.length < 2) continue;
    const lote = new T.InstancedMesh(lista[0].geometry, lista[0].material, lista.length);
    lista.forEach((obj, i) => { obj.updateMatrix(); lote.setMatrixAt(i,obj.matrix); g.remove(obj); });
    lote.instanceMatrix.needsUpdate = true; lotes.push(lote); g.add(lote);
  }
  const sombra = new T.MeshBasicMaterial({ color: "#040a10", opacity: .38, transparent: true, depthWrite: false });
  const pessoas = vagas.map(({ avatar }, i) => {
    const raiz = new T.Group(), corpo = new T.Group(), cintura = new T.Group();
    cena.add(raiz); raiz.add(corpo); corpo.add(cintura);
    const uniforme = material(CORES_JOGADORES[i % 8], .08);
    const pele = material(PELES[avatar.pele] ?? PELES.p4);
    const cabelo = material(CORES_CABELO[avatar.corCabelo] ?? CORES_CABELO.preto);
    const cue = forma(aro, material(CORES_JOGADORES[i % 8], .12, .42), raiz, 0, .025, 0, .53, .53, .46);
    cue.rotation.x = -Math.PI / 2;
    forma(disco, sombra, raiz, .08, .02, .09, .57, .47, 1).rotation.x = -Math.PI / 2;
    forma(esfera, cinza, cintura, 0, .79, 0, .37, .33, .23);
    forma(esfera, uniforme, cintura, 0, 1.15, 0, .43, .41, .26);
    forma(bloco, branco, cintura, 0, 1.15, .246, .24, .105, .04);
    forma(capsula, pele, cintura, 0, 1.55, 0, .29, .29, .29);
    forma(esfera, pele, cintura, 0, 1.82, .025, .305, .33, .27);
    forma(esfera, pele, cintura, 0, 1.79, .277, .058, .047, .061);
    if (avatar.capacete) {
      forma(esfera, uniforme, cintura, 0, 2.003, -.025, .344, .205, .305);
      forma(esfera, cinza, cintura, 0, 1.98, .20, .333, .035, .21);
    } else if (avatar.cabelo !== "careca") {
      const alto = avatar.cabelo === "afro" || avatar.cabelo === "topete";
      forma(esfera, cabelo, cintura, -.015, 2.024, -.045, .316, alto ? .245 : .145, .275);
      if (/longo|cachos|rabo|trancas|dreads/i.test(avatar.cabelo)) {
        forma(esfera, cabelo, cintura, 0, 1.75, -.23, .245, .365, .19);
      }
      if (avatar.cabelo === "coque") forma(esfera, cabelo, cintura, 0, 2.16, -.18, .12, .13, .12);
    }
    for (const lado of [-1, 1]) {
      forma(esfera, pele, cintura, lado * .29, 1.79, .03, .058, .097, .06);
      forma(esfera, cinza, cintura, lado * .111, 1.846, .268, .045, .059, .021);
      forma(esfera, branco, cintura, lado * .104, 1.866, .286, .014, .017, .011);
    }
    if (avatar.barba !== "nenhuma") forma(esfera, cabelo, cintura, 0, 1.666, .176, .16, .082, .087);
    const membros = [-1, 1].map(lado => {
      const quadril = new T.Group(), joelho = new T.Group(), ombro = new T.Group(), cotovelo = new T.Group();
      quadril.position.set(lado * .183, .83, 0); cintura.add(quadril);
      forma(capsula, cinza, quadril, 0, -.176, 0, .255, .26, .25);
      joelho.position.y = -.359; quadril.add(joelho);
      forma(capsula, uniforme, joelho, 0, -.139, 0, .214, .225, .206);
      forma(esfera, branco, joelho, 0, -.342, .083, .126, .099, .21);
      forma(esfera, cinza, joelho, 0, -.379, .087, .13, .046, .211);
      ombro.position.set(lado * .385, 1.385, 0); cintura.add(ombro);
      ombro.rotation.z = lado * .21;
      forma(capsula, uniforme, ombro, lado * .039, -.137, 0, .244, .239, .24);
      cotovelo.position.set(lado * .049, -.28, 0); ombro.add(cotovelo);
      forma(capsula, pele, cotovelo, 0, -.095, 0, .181, .155, .182);
      forma(esfera, pele, cotovelo, 0, -.239, .015, .106, .117, .094);
      return { quadril, joelho, ombro, cotovelo };
    });
    const esteira = Array.from({ length: 3 }, () => {
      const o = forma(cilindro, material(CORES_JOGADORES[i % 8], .18, .67), cena, 0, .015, 0, .12, .021, .12);
      o.visible = false; return o;
    });
    return { raiz, corpo, cintura, cue, membros, esteira, passo: i * .82, giro: 0, corrida: 0, ultimoDash: 0, dash: 0 };
  });

  const batata = new T.Group(); cena.add(batata);
  const casca = material("#e39440", .14), ponto = material("#965125");
  forma(esfera, casca, batata, 0, 0, 0, .42, .27, .315).rotation.z = .25;
  for (const [x,y,z] of [[-.19,.18,.152],[.17,.12,.239],[-.12,-.08,.288],[.02,.25,-.09],[.24,-.08,-.21]]) {
    forma(esfera, ponto, batata, x,y,z,.032,.023,.021);
  }
  const indicador = forma(aro, ouro, batata, 0, -.01, 0, .55, .55, .67);
  indicador.rotation.x = -Math.PI / 2;
  const nuvem = Array.from({length: 12}, (_, i) => forma(esfera, i % 2 ? ouro : azul, cena, 0, -3, 0, .12, .12, .12));
  const ondaMat = new T.MeshBasicMaterial({ color: "#ffb954", opacity: .6, transparent: true, depthWrite: false });
  const onda = forma(aro, ondaMat, cena, 0, .09, 0, 1, 1, 1);
  onda.rotation.x = -Math.PI / 2;
  let largura = 20, prof = 14, falhou = false, ultimoPortador: number | null = null;
  let anteriorQueda = 0, efeito = 0, de: Pos = {x: .5, y: .5};
  const perda = (e: Event) => { e.preventDefault(); falhou = true; tela.style.display = "none"; };
  tela.addEventListener("webglcontextlost", perda);
  function redimensionar(w: number, h: number) {
    if (falhou) return;
    const { escala, margemX, margemY } = medidaArena(w, h);
    largura = (w - 2 * margemX) / escala;
    prof = (h - 2 * margemY) / (VISTA * escala);
    g.scale.set(largura / 20, 1, prof / 14);
    camera.left = -w / (2 * escala); camera.right = -camera.left;
    camera.top = h / (2 * escala); camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    render.setPixelRatio(Math.min(w < 570 ? 1.25 : 1.55, window.devicePixelRatio || 1));
    render.setSize(w, h);
  }
  function zerar(estado: EstadoBatata | null) {
    efeito = 0; anteriorQueda = estado?.explosoes ?? 0;
    ultimoPortador = estado?.portador ?? null;
    pessoas.forEach((p, i) => {
      p.dash = 0; p.ultimoDash = estado?.jogadores[i]?.dashAte ?? 0;
      p.passo = i * .82; p.giro = 0; p.corrida = 0;
    });
  }
  function desenhar(e: EstadoBatata, antes: Pos[], alfa: number, dt: number, tempo: number) {
    if (falhou) return false;
    const delta = Math.min(.06, Math.max(0, dt));
    const norm = (a: Pos, b: Pos) => ({ x: T.MathUtils.lerp(a.x, b.x, alfa), y: T.MathUtils.lerp(a.y, b.y, alfa) });
    pessoas.forEach((p,i) => {
      const j = e.jogadores[i];
      p.raiz.visible = !!j?.vivo;
      if (!j?.vivo) { p.esteira.forEach(o => { o.visible = false; }); return; }
      const a = antes[i] ?? j, pos = norm(a, j);
      const dx = (j.x - a.x) * largura, dz = (j.y - a.y) * prof;
      const caminha = Math.hypot(dx,dz) > .0035;
      p.raiz.position.set((pos.x - .5) * largura,0,(pos.y - .5) * prof);
      p.corrida = T.MathUtils.damp(p.corrida, caminha ? 1 : 0, 16, delta);
      if (caminha) p.giro += angulo(p.giro, Math.atan2(dx,dz)) * (1 - Math.exp(-delta * 26));
      p.corpo.rotation.y = p.giro;
      if (j.dashAte > p.ultimoDash) p.dash = .23;
      p.ultimoDash = j.dashAte; p.dash = Math.max(0,p.dash-delta);
      p.passo = (p.passo + delta * (9 + p.dash * 15) * p.corrida) % (2 * Math.PI);
      const passada = Math.sin(p.passo) * p.corrida;
      p.cintura.position.y = .023 * Math.sin(tempo * 5 + i) * (1-p.corrida) + .09 * (1-Math.cos(p.passo * 2)) * p.corrida;
      p.cintura.rotation.x = p.corrida * .12 + p.dash * 1.1;
      p.cintura.rotation.z = passada * .06;
      p.membros.forEach((m,l) => {
        const s = l ? passada : -passada;
        m.quadril.rotation.x = s * .68;
        m.joelho.rotation.x = Math.max(0,-s) * .91;
        m.ombro.rotation.x = e.portador === i && l === 1 ? -.87 - s * .28 : -s * .56 - p.dash;
        m.cotovelo.rotation.x = -.25 - p.corrida * .56 - Math.max(0,s) * .35;
      });
      p.cue.scale.setScalar(e.portador === i ? .67 + Math.sin(tempo*11)*.075 : .53);
      p.esteira.forEach((o,k) => {
        o.visible = p.dash > k * .05;
        const d = .38 + .24 * k;
        o.position.set(p.raiz.position.x - Math.sin(p.giro)*d,.027,p.raiz.position.z - Math.cos(p.giro)*d);
      });
    });
    if (e.explosoes !== anteriorQueda && ultimoPortador !== null) {
      de = e.jogadores[ultimoPortador] ?? de;
      efeito = .48;
    }
    anteriorQueda = e.explosoes; ultimoPortador = e.portador;
    efeito = Math.max(0,efeito-delta);
    onda.visible = efeito > 0;
    const raio = .52 + (.48 - efeito) * 6.1;
    onda.position.set((de.x - .5)*largura,.093,(de.y - .5)*prof);
    onda.scale.set(raio,raio,.44);
    ondaMat.opacity = efeito * 1.4;
    nuvem.forEach((n,i) => {
      n.visible = onda.visible;
      if (!n.visible) return;
      const a = i * Math.PI / 6, t = 1 - efeito / .48;
      n.position.set(onda.position.x + Math.sin(a)*(raio*.8), .15 + Math.sin(t*Math.PI)*(1+i%3*.21), onda.position.z + Math.cos(a)*(raio*.8));
      n.scale.setScalar(.14 - t*.10);
    });
    const p = e.portador === null ? null : pessoas[e.portador];
    batata.visible = !!p?.raiz.visible;
    if (p && batata.visible) {
      const critico = e.pavio < 180;
      batata.position.set(p.raiz.position.x,2.52 + Math.sin(tempo*(critico ? 17 : 7))*.11,p.raiz.position.z);
      batata.rotation.y = tempo * 1.7;
      indicador.scale.setScalar(.52 + Math.sin(tempo*(critico ? 18 : 7))*.055);
    }
    render.render(cena,camera);
    return true;
  }
  return { redimensionar, desenhar, zerar, destruir() {
    tela.removeEventListener("webglcontextlost", perda);
    lotes.forEach(o => o.dispose()); geometria.forEach(o => o.dispose()); materiais.forEach(o => o.dispose());
    sombra.dispose(); ondaMat.dispose();
    render.dispose(); render.forceContextLoss(); tela.remove();
  } };
}
