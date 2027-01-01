import * as T from "three";
import { ALTURA, LARGURA, escudo, type EstadoChefao, type TipoChefe } from "@/react-app/utils/games/chefao";
import { criarNordRender } from "../../render/nordRender";
import { ControleQualidade, chaveAparelho, PERFIS, type NivelQualidade } from "../../render/qualidadeNordRender";
import { criarPosNordRender } from "../../render/posNordRender";
import { CLIMAS_COLOSSUS, CLIMA_COLOSSUS_W, CLIMA_COLOSSUS_H, pixelsClimaColossus } from "./luzColossus";

type Ponto = { x: number; y: number };
type Quadro = { estado: EstadoChefao; herois: readonly Ponto[]; chefe: Ponto; tempo: number; anteriores: readonly Ponto[]; vencendo: number | null };
const TEMAS = {
  golem: { piso: "#38414e", sombra: "#121926", metal: "#9d7d66", brilho: "#ff9c49", acento: "#d19c68" },
  hidra: { piso: "#203b3b", sombra: "#0a2027", metal: "#378676", brilho: "#c7fe67", acento: "#7aaf88" },
  maquina: { piso: "#292d47", sombra: "#101528", metal: "#778fc4", brilho: "#f56acf", acento: "#9b95d2" },
} as const;

export function posBoss3D(atual: Ponto, anterior: Ponto | undefined, alfa: number): Ponto {
  if (!anterior || Math.hypot(atual.x - anterior.x, atual.y - anterior.y) > 2.5) return atual;
  const t = Math.max(0, Math.min(1, alfa));
  return { x: anterior.x + (atual.x - anterior.x) * t, y: anterior.y + (atual.y - anterior.y) * t };
}

/** A câmera usa as mesmas unidades do HUD; toda altura dos modelos é puramente visual. */
export function criarArenaBigBoss(pai: HTMLElement, hud: HTMLCanvasElement, cores: readonly string[]) {
  const nord = criarNordRender({ alpha: false, antialias: true, powerPreference: "low-power", orcamentoPixels: 1_130_000 });
  if (!nord) return null;
  const gl = nord.renderer, tela = nord.tela;
  tela.setAttribute("aria-hidden", "true");
  tela.style.cssText = "position:absolute;pointer-events:none;visibility:hidden";
  pai.insertBefore(tela, hud);
  const cena = new T.Scene();
  const camera = new T.OrthographicCamera(0, LARGURA, 0, -ALTURA, .1, 70);
  camera.position.z = 28;
  const luz = new T.DirectionalLight(), contorno = new T.DirectionalLight(), ambiente = new T.HemisphereLight();
  luz.target.position.set(LARGURA / 2, -ALTURA / 2, 0);
  contorno.target.position.copy(luz.target.position);
  cena.add(luz, luz.target, contorno, contorno.target, ambiente);
  nord.sombrear(luz, 42, 1024);
  gl.shadowMap.autoUpdate = false;
  gl.shadowMap.needsUpdate = true;
  const pos = criarPosNordRender(nord, cena, camera, "media", { cor: "neutro", vinheta: { forca: .10, suavidade: .48 }, bloom: { forca: .23, raio: .25, limiar: .93 } });
  let storage: Storage | null = null;
  try { storage = window.localStorage; } catch { /* opcional */ }
  let nivel: NivelQualidade = "media";
  const cubo = new T.BoxGeometry(), pedra = new T.DodecahedronGeometry(1), esfera = new T.SphereGeometry(1, 16, 10);
  const coluna = new T.CylinderGeometry(1, 1, 1, 12), pico = new T.ConeGeometry(1, 1, 8);
  const gema = new T.OctahedronGeometry(1), aro = new T.TorusGeometry(1, .043, 7, 36), plano = new T.PlaneGeometry();
  const geos: T.BufferGeometry[] = [cubo, pedra, esfera, coluna, pico, gema, aro, plano];
  const formaPiso = new T.Shape();
  formaPiso.moveTo(-.50, -.50); formaPiso.lineTo(.50, -.50); formaPiso.lineTo(.50, .50); formaPiso.lineTo(-.50, .50); formaPiso.closePath();
  const placaPiso = new T.ExtrudeGeometry(formaPiso, { depth: .08, bevelEnabled: true, bevelThickness: .062, bevelSize: .025, bevelSegments: 1, steps: 1 });
  geos.push(placaPiso);
  const mats: T.Material[] = [];
  function metal(cor: string, acabamento = .1, luz = 0) {
    const m = new T.MeshStandardMaterial({ color: cor, roughness: acabamento > .35 ? .42 : .72, metalness: acabamento, emissive: cor, emissiveIntensity: luz });
    mats.push(m); return m;
  }
  function efeito(cor: string, opacidade: number) {
    const m = new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: opacidade, depthWrite: false, toneMapped: false });
    mats.push(m); return m;
  }
  function malha(g: T.BufferGeometry, m: T.Material, grupo: T.Object3D, x: number, y: number, z: number, a: number, b: number, c: number) {
    const o = new T.Mesh(g, m); grupo.add(o); o.position.set(x, y, z); o.scale.set(a, b, c);
    // Só peças opacas dos atores projetam sombra; avisos, auras e decorações continuam legíveis.
    o.castShadow = grupo !== cena && m instanceof T.MeshStandardMaterial && !m.transparent;
    return o;
  }
  function pivô(p: T.Object3D, x = 0, y = 0, z = 0) {
    const g = new T.Group(); p.add(g); g.position.set(x, y, z); return g;
  }
  function ator() {
    const base = pivô(cena);
    const rig = pivô(base);
    rig.rotation.x = .89;
    return { base, rig };
  }
  const tecido = metal("#17293b", .26), latão = metal("#edc07b", .46, .15);
  const brilho = metal("#d7fffc", .15, .85), cristal = metal("#b99aff", .42, .55);
  const marfim = metal("#e5d8c0", .11), carvão = metal("#151d2e", .25);
  // Sombras geométricas em camadas, sem mapas dinâmicos no celular.
  const sombra = efeito("#050910", .26), sombraMiolo = efeito("#02060d", .33);
  function sombraDe(p: T.Group, x: number, y: number) {
    malha(esfera, sombra, p, 0, -.16, -.13, x, y, .025);
    malha(esfera, sombraMiolo, p, 0, -.08, -.1, x * .74, y * .69, .02);
  }
  const piso = metal("#3b465a", .30), junta = metal("#17202b", .26), orla = metal("#78634c", .55);
  malha(plano, junta, cena, LARGURA / 2, -ALTURA / 2, -1.25, LARGURA, ALTURA, 1);
  const tiles = new T.InstancedMesh(placaPiso, piso, 16 * 10);
  tiles.receiveShadow = true;
  const obj = new T.Object3D(), tom = new T.Color();
  const traço = metal("#53606e", .41);
  const mapasLuz = new Map<TipoChefe, T.DataTexture>();
  const materialLuz = new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: .66 });
  mats.push(materialLuz);
  const luzPiso = malha(plano, materialLuz, cena, LARGURA / 2, -ALTURA / 2, -.92, LARGURA, ALTURA, 1);
  luzPiso.renderOrder = 1;
  function aplicarClima(tipo: TipoChefe) {
    const c = CLIMAS_COLOSSUS[tipo];
    luz.color.set(c.luz); luz.intensity = c.principal;
    luz.position.set(LARGURA / 2 + c.posicao[0], -ALTURA / 2 + c.posicao[1], c.posicao[2]);
    contorno.color.set(c.contorno); contorno.intensity = c.recorte;
    contorno.position.set(LARGURA / 2 - c.posicao[0], -ALTURA / 2 - c.posicao[1], 9);
    ambiente.color.set(c.ceu); ambiente.groundColor.set(c.terra); ambiente.intensity = c.ambiente;
    gl.toneMappingExposure = c.exposicao;
    let textura = mapasLuz.get(tipo);
    if (!textura) {
      textura = new T.DataTexture(pixelsClimaColossus(tipo), CLIMA_COLOSSUS_W, CLIMA_COLOSSUS_H, T.RGBAFormat);
      textura.colorSpace = T.SRGBColorSpace; textura.minFilter = textura.magFilter = T.LinearFilter;
      textura.needsUpdate = true; mapasLuz.set(tipo, textura);
    }
    materialLuz.map = textura; materialLuz.needsUpdate = true;
    tela.dataset.clima = c.nome; gl.shadowMap.needsUpdate = true;
  }
  function ladrilhos(tipo: TipoChefe) {
    const t = TEMAS[tipo]; cena.background = new T.Color(t.sombra); aplicarClima(tipo);
    junta.color.set(t.sombra); orla.color.set(t.acento);
    traço.color.set(t.acento).lerp(tom.set(t.piso), .77);
    obj.rotation.set(0, 0, 0);
    for (let i = 0; i < tiles.count; i++) {
      obj.position.set(2 * (i % 16) + 1, -2 * Math.floor(i / 16) - 1, -1.12);
      obj.scale.set(1.86, 1.86, 1); obj.updateMatrix();
      tiles.setMatrixAt(i, obj.matrix);
      tiles.setColorAt(i, tom.set(t.piso).multiplyScalar(.77 + (i * 47 % 17) * .026));
    }
    tiles.instanceMatrix.needsUpdate = true;
    if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
  }
  piso.color.set("#ffffff"); cena.add(tiles);
  for (const y of [-.14, -ALTURA + .14]) malha(cubo, orla, cena, LARGURA / 2, y, -.9, LARGURA, .15, .17);
  for (const x of [.14, LARGURA - .14]) malha(cubo, orla, cena, x, -ALTURA / 2, -.9, .15, ALTURA, .17);
  for (const r of [3.4, 5.35, 8.25]) {
    const círculo = new T.TorusGeometry(r, .044, 5, 60);
    geos.push(círculo);
    malha(círculo, traço, cena, 16, -9.75, -.966, 1, 1, .40);
  }
  const gravura = new T.InstancedMesh(gema, orla, 44);
  for (let i = 0; i < gravura.count; i++) {
    const s = i % 22; obj.position.set(.55 + s * 1.47, i < 22 ? -.46 : -ALTURA + .46, -.88);
    obj.rotation.z = Math.PI / 4; obj.scale.set(.15, .13, .036); obj.updateMatrix(); gravura.setMatrixAt(i, obj.matrix);
  }
  cena.add(gravura);

  function guardião(cor: string, i: number) {
    const { base, rig } = ator(), torso = pivô(rig), placa = metal(cor, .36, .22);
    sombraDe(base, .55, .33);
    malha(esfera, tecido, torso, 0, .57, 0, .31, .41, .245);
    malha(gema, placa, torso, 0, .78, .175, .32, .37, .15);
    malha(gema, latão, torso, 0, .79, .31, .075, .12, .04);
    malha(esfera, placa, torso, 0, 1.14, 0, .225, .225, .205);
    malha(cubo, tecido, torso, 0, 1.12, .168, .32, .096, .10);
    malha(cubo, brilho, torso, 0, 1.125, .227, .21, .032, .026);
    const membros = [-1, 1].map(s => {
      const braço = pivô(torso, s * .30, .81), perna = pivô(torso, s * .145, .40);
      malha(pedra, placa, braço, 0, -.06, 0, .185, .18, .166);
      malha(esfera, tecido, braço, s * .055, -.19, 0, .092, .15, .094);
      malha(esfera, latão, braço, s * .067, -.313, .047, .091, .098, .09);
      malha(esfera, tecido, perna, 0, -.12, 0, .10, .18, .105);
      malha(cubo, placa, perna, 0, -.32, .045, .20, .13, .29);
      return { braço, perna };
    });
    return { base, torso, membros, i, giro: 0, ritmo: i };
  }
  const herois = cores.slice(0, 8).map(guardião);

  function montanha() {
    const { base, rig } = ator(), corpo = pivô(rig), rocha = metal(TEMAS.golem.metal, .25), lava = metal(TEMAS.golem.brilho, .2, 1.37);
    sombraDe(base, 2.26, 1.28);
    malha(pedra, rocha, corpo, 0, 1.60, 0, 1.34, 1.29, .85).rotation.y = .32;
    malha(pedra, carvão, corpo, 0, .75, 0, .90, .56, .54);
    malha(pedra, rocha, corpo, 0, 2.72, .04, .77, .63, .56);
    malha(gema, lava, corpo, 0, 1.74, .85, .43, .59, .255);
    malha(aro, latão, corpo, 0, 1.75, .80, .54, .65, .12);
    const braços = [-1, 1].map(s => {
      const braço = pivô(corpo, s * 1.13, 2.18); braço.rotation.z = s * .18;
      malha(pedra, rocha, braço, s * .24, 0, 0, .61, .57, .57);
      malha(pedra, carvão, braço, s * .46, -.58, 0, .41, .48, .42);
      malha(pedra, rocha, braço, s * .52, -1.02, .11, .56, .48, .52);
      malha(gema, lava, braço, s * .51, -.95, .51, .22, .21, .13);
      malha(pedra, rocha, corpo, s * .58, .39, .12, .53, .67, .54);
      malha(gema, lava, corpo, s * .25, 2.79, .52, .15, .078, .085);
      return braço;
    });
    return { base, corpo, braços };
  }
  function hidra() {
    const { base, rig } = ator(), corpo = pivô(rig), escama = metal(TEMAS.hidra.metal, .26), crista = metal("#76b689", .28), olho = metal(TEMAS.hidra.brilho, .08, 1.05);
    sombraDe(base, 2.25, 1.28);
    malha(pedra, escama, corpo, 0, .64, 0, 1.31, .76, .81);
    malha(pedra, crista, corpo, 0, .60, .51, .76, .49, .36);
    for (const s of [-1, 1]) malha(pedra, escama, corpo, s * 1.11, .24, .16, .66, .38, .48);
    const pescoços = [-1, 0, 1].map(s => {
      const pescoço = pivô(corpo, s * .66, .80, -.10);
      const h = s === 0 ? 1.48 : 1.00;
      for (let j = 0; j < 6; j++) {
        const t = j / 5;
        malha(esfera, j % 2 ? escama : crista, pescoço, s * t * .48, t * h, .20 * t * t, .30 - .062 * t, .30, .245);
      }
      const cabeça = pivô(pescoço, s * .47, h + .18, .23);
      malha(pedra, escama, cabeça, 0, 0, 0, .47, .33, .46);
      malha(esfera, crista, cabeça, 0, -.11, .31, .35, .16, .39);
      for (const i of [-1, 1]) {
        malha(gema, olho, cabeça, i * .218, .077, .369, .089, .065, .092);
        malha(pico, marfim, cabeça, i * .22, .29, -.13, .105, .44, .105).rotation.z = i * -.35;
      }
      return pescoço;
    });
    return { base, corpo, pescoços };
  }
  function autômato() {
    const { base, rig } = ator(), corpo = pivô(rig), liga = metal(TEMAS.maquina.metal, .53), luzNúcleo = metal(TEMAS.maquina.brilho, .24, 1.19);
    sombraDe(base, 2.3, 1.31);
    malha(pedra, liga, corpo, 0, 1.58, 0, 1.11, 1.13, .82);
    malha(coluna, carvão, corpo, 0, 1.57, .61, .74, .32, .74).rotation.x = Math.PI / 2;
    const rotação = pivô(corpo, 0, 1.57, .84);
    malha(aro, latão, rotação, 0, 0, 0, .71, .71, .66);
    malha(gema, luzNúcleo, rotação, 0, 0, .03, .45, .56, .28);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      malha(gema, brilho, rotação, .7 * Math.cos(a), .7 * Math.sin(a), 0, .13, .13, .07);
    }
    const asas = [-1, 1].map(s => {
      const braço = pivô(corpo, s * 1.05, 1.68);
      malha(pedra, liga, braço, s * .51, 0, 0, .81, .44, .40);
      malha(gema, cristal, braço, s * .98, .08, .12, .31, .45, .26);
      malha(pedra, carvão, corpo, s * .53, .53, 0, .47, .33, .43);
      return braço;
    });
    return { base, corpo, rotação, asas };
  }
  const golem = montanha(), serpente = hidra(), guardiãoArcano = autômato();
  const chefes = { golem, hidra: serpente, maquina: guardiãoArcano };
  const escudoMaterial = efeito("#80caff", .63);
  const selo = malha(aro, escudoMaterial, cena, 0, 0, 1.4, 2.63, 2.63, 1);
  const pilares = Array.from({ length: 3 }, () => {
    const { base, rig } = ator();
    sombraDe(base, .71, .42);
    malha(coluna, carvão, rig, 0, .13, 0, .61, .26, .61);
    malha(coluna, latão, rig, 0, .26, 0, .52, .13, .52);
    const pedra = malha(gema, cristal, rig, 0, .87, 0, .43, .81, .43);
    return { base, pedra };
  });

  const aplicarNivel = (n: NivelQualidade) => {
    nivel = n;
    // O Colossus tem modelos móveis: limitar mapa e resolução inclusive no perfil Ultra.
    const p = PERFIS[n];
    nord.definirPerfil({ ...p, orcamentoPixels: Math.min(1_130_000, p.orcamentoPixels), mapaSombra: Math.min(1024, p.mapaSombra) }, cena);
    luzPiso.visible = n !== "baixa"; pos.definirNivel(n);
    gl.shadowMap.needsUpdate = true; tela.dataset.qualidade = n;
  };
  const qualidade = new ControleQualidade(storage, chaveAparelho(navigator.userAgent, screen.width, screen.height, window.devicePixelRatio || 1), aplicarNivel);
  aplicarNivel(qualidade.nivel);
  let tema: TipoChefe | undefined, desmontado = false, sombraMs = 0;
  const perda = (ev: Event) => { ev.preventDefault(); esconder(); };
  const retorno = () => { gl.shadowMap.needsUpdate = true; };
  function esconder() { tela.style.visibility = "hidden"; }
  tela.addEventListener("webglcontextlost", perda);
  tela.addEventListener("webglcontextrestored", retorno);
  return {
    esconder,
    desenhar(q: Quadro, w: number, h: number, dt: number, x: number, y: number) {
      if (nord.contextoPerdido() || desmontado || w < 1 || h < 1) { esconder(); return false; }
      qualidade.registrar(dt * 1000, !document.hidden);
      if (nord.ajustar(w, h, dt * 1000)) pos.redimensionar(w, h);
      tela.style.width = w + "px"; tela.style.height = h + "px";
      tela.style.left = x + "px"; tela.style.top = y + "px";
      const { estado: e, tempo: t } = q;
      if (tema !== e.chefe.tipo) { tema = e.chefe.tipo; ladrilhos(tema); }
      const p = e.perigos[e.perigos.length - 1];
      const alerta = p && p.dispara > e.passo ? Math.max(0, 1 - (p.dispara - e.passo) / 66) : 0;
      const força = 1 + (e.chefe.fase - 1) * .12;
      contorno.intensity = CLIMAS_COLOSSUS[e.chefe.tipo].recorte * (1 + alerta * .14);
      for (const [id, modelo] of Object.entries(chefes)) {
        modelo.base.visible = id === tema;
        if (modelo.base.visible) {
          modelo.base.position.set(q.chefe.x, -q.chefe.y, 0);
          modelo.corpo.position.y = Math.sin(t * 2.8 * força) * .09 + alerta * .20;
          modelo.corpo.rotation.y = Math.sin(t * 1.4) * .13;
          modelo.corpo.rotation.z = Math.sin(t * 2.0) * .035 + (e.chefe.investindo ? Math.sign(e.chefe.investindo.vx) * .16 : 0);
          modelo.corpo.scale.setScalar(e.chefe.vida <= 0 ? .92 : 1 + alerta * .048);
        }
      }
      golem.braços.forEach((braço, i) => { const s = i ? 1 : -1; braço.rotation.x = -.18 + .19 * Math.sin(t * 2.4 + i) - alerta * 1.6; braço.rotation.z = s * (.22 + alerta * .43); });
      serpente.pescoços.forEach((pescoço, i) => { pescoço.rotation.z = Math.sin(t * 3.05 + i * 1.9) * .17; pescoço.rotation.x = Math.sin(t * 2.37 + i) * .13 - alerta * .32; });
      guardiãoArcano.rotação.rotation.z = t * força * 1.56;
      guardiãoArcano.asas.forEach((asa, i) => { asa.rotation.z = (i ? 1 : -1) * (.14 + Math.sin(t * 4.2) * .24 + alerta * .6); });
      selo.visible = escudo(e); selo.position.set(q.chefe.x, -q.chefe.y, 1.42); escudoMaterial.opacity = .55 + Math.sin(t * 5.2) * .17;
      pilares.forEach((m, i) => {
        const p = e.pilares[i]; m.base.visible = !!p && p.vida > 0;
        if (p && m.base.visible) {
          m.base.position.set(p.x, -p.y, 0); m.pedra.rotation.y = t * 1.7 + i; m.pedra.position.y = .88 + Math.sin(t * 3.2 + i) * .11;
        }
      });
      const dirs = { cima: Math.PI, baixo: 0, esquerda: -Math.PI / 2, direita: Math.PI / 2 };
      herois.forEach(g => {
        const h = e.herois[g.i], pos = q.herois[g.i]; g.base.visible = !!h && !!pos;
        if (!h || !pos) return;
        g.base.position.set(pos.x, -pos.y, .15);
        const mira = dirs[h.dir];
        const antes = q.anteriores[g.i] ?? h;
        const v = Math.hypot(h.x - antes.x, h.y - antes.y);
        const run = v > 2.5 ? 0 : Math.min(1, v / .12);
        g.giro += Math.atan2(Math.sin(mira - g.giro), Math.cos(mira - g.giro)) * .33;
        g.torso.rotation.set(e.passo < h.esquivaAte ? -.46 : 0, g.giro, h.caido ? 1.31 : 0, "ZYX");
        g.torso.position.y = h.caido ? -.12 : Math.sin(t * 2.6 + g.i) * .025 + run * Math.abs(Math.sin(t * 17 + g.ritmo)) * .09 + (q.vencendo === g.i ? Math.abs(Math.sin(t * 7)) * .55 : 0);
        g.membros.forEach(({ braço, perna }, i) => {
          const onda = Math.sin(t * 17 + g.ritmo + i * Math.PI) * run;
          braço.rotation.x = h.caido ? 0 : onda * .63 - (h.recarga > 6 ? .47 : 0);
          perna.rotation.x = h.caido ? 0 : -onda * .83;
        });
      });
      // Atualização a até 30 Hz: a sombra não governa colisões nem a telemetria de combate.
      sombraMs += Math.max(0, Math.min(250, dt * 1000));
      if (nivel !== "baixa" && sombraMs >= 1000 / 30) { gl.shadowMap.needsUpdate = true; sombraMs = 0; }
      if (gl.getContext().isContextLost() || !pos.desenhar()) { esconder(); return false; }
      tela.style.visibility = ""; return true;
    },
    destruir() {
      if (desmontado) return;
      desmontado = true;
      tela.removeEventListener("webglcontextlost", perda);
      tela.removeEventListener("webglcontextrestored", retorno);
      tiles.dispose(); gravura.dispose();
      geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose());
      mapasLuz.forEach(t => t.dispose()); mapasLuz.clear(); pos.destruir(); nord.destruir(); gl.forceContextLoss();
    },
  };
}

