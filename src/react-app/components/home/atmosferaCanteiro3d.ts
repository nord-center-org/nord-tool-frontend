import * as T from "three";
import type { DataComemorativa } from "@/react-app/utils/avatar";
import type { Periodo } from "@/react-app/utils/cena";

type Animacao = (t: number) => void;

export function montarAtmosferaCanteiro3d(scene: T.Scene, periodo: Periodo, tema: DataComemorativa | null) {
  const grupo = new T.Group();
  grupo.name = "Atmosfera do canteiro";
  scene.add(grupo);
  const animacoes: Animacao[] = [];
  const geos = new Set<T.BufferGeometry>();
  const materiais = new Map<string, T.Material>();
  const guardar = <G extends T.BufferGeometry>(g: G) => { geos.add(g); return g; };
  const esfera = guardar(new T.SphereGeometry(1, 16, 10));
  const bola = guardar(new T.IcosahedronGeometry(1, 0));
  const bloco = guardar(new T.BoxGeometry(1, 1, 1));
  const cone = guardar(new T.ConeGeometry(1, 1, 10));
  const noite = periodo === "noite";
  const tarde = periodo === "tarde";
  const paleta = ["#ff696b", "#ffd66b", "#60e2a0", "#76b9ff", "#e6a4ff", "#fe964f"];
  const cor = new T.Color();
  let seed = 111936;
  const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

  function mat(c: string, ambiente = false, opacidade = 1) {
    const chave = [c, ambiente, opacidade].join("/");
    if (!materiais.has(chave)) {
      materiais.set(chave, ambiente
        ? new T.MeshBasicMaterial({ color: c, fog: false, toneMapped: false, opacity: opacidade, transparent: opacidade < 1, depthWrite: opacidade === 1 })
        : new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: .8 }));
    }
    return materiais.get(chave)!;
  }

  function objeto(pai: T.Object3D, g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, a: number, b = a, c = a) {
    const ob = new T.Mesh(g, m);
    ob.position.set(x, y, z);
    ob.scale.set(a, b, c);
    pai.add(ob);
    return ob;
  }

  function particulas(qtd: number, tamanho: number) {
    const pos = new Float32Array(qtd * 3), cores = new Float32Array(qtd * 3);
    const g = guardar(new T.BufferGeometry());
    const p = new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage);
    const c = new T.BufferAttribute(cores, 3).setUsage(T.DynamicDrawUsage);
    g.setAttribute("position", p);
    g.setAttribute("color", c);
    const material = new T.PointsMaterial({ size: tamanho, vertexColors: true, fog: false, toneMapped: false, sizeAttenuation: false, transparent: true, depthWrite: false });
    materiais.set("pts" + materiais.size, material);
    const pontos = new T.Points(g, material);
    pontos.frustumCulled = false;
    grupo.add(pontos);
    return { por(i: number, x: number, y: number, z: number, brilho: number, tinta: string) {
      p.setXYZ(i, x, y, z);
      cor.set(tinta).multiplyScalar(brilho);
      c.setXYZ(i, cor.r, cor.g, cor.b);
    }, enviar() { p.needsUpdate = c.needsUpdate = true; } };
  }

  const astro = new T.Group();
  astro.position.set(tarde ? 2.6 : 1.8, tarde ? 5.4 : 5.95, -13.5);
  grupo.add(astro);
  const luz = noite ? "#eaf4ff" : tarde ? "#ffcca1" : "#fff1ac";
  objeto(astro, esfera, mat(luz, true), 0, 0, 0, .7);
  const halo = objeto(astro, esfera, mat(luz, true, .12), 0, 0, 0, .92);
  const halo2 = objeto(astro, esfera, mat(luz, true, .055), 0, 0, 0, 1.17);
  animacoes.push(t => { halo.scale.setScalar(.92 + .07 * Math.sin(t * .65)); halo2.scale.setScalar(1.17 + .07 * Math.cos(t * .58)); });
  if (noite) {
    const estrelas = particulas(44, 2.4);
    const pontos = Array.from({ length: 44 }, () => ({ x: -19 + rand() * 32, y: 4.3 + rand() * 7, z: -15 - rand() * 8, fase: rand() * 6 }));
    animacoes.push(t => {
      pontos.forEach(({ x, y, z, fase }, i) => estrelas.por(i, x, y, z, .72 + .26 * Math.sin(t * 1.8 + fase), "#f4f7ff"));
      estrelas.enviar();
    });
  }

  const nuvem = mat(noite ? "#4e6791" : tarde ? "#f5d1d1" : "#edf6ff", true, .58);
  for (let i = 0; i < 4; i++) {
    const n = new T.Group();
    const y = 5 + i * .58, z = -14 - i * 2.2, s = .78 + rand() * .65;
    grupo.add(n);
    const tufos = new T.InstancedMesh(esfera, nuvem, 4);
    const dummy = new T.Object3D();
    for (let j = 0; j < 4; j++) {
      dummy.position.set((j - 1.5) * .86, .25 * Math.sin(j * 1.5), j * .24);
      dummy.scale.set(1.06, .35 + rand() * .23, .4);
      dummy.updateMatrix();
      tufos.setMatrixAt(j, dummy.matrix);
    }
    n.add(tufos); n.scale.setScalar(s);
    animacoes.push(t => { n.position.set(-22 + (4 + i * 9 + t * (.27 + i * .06)) % 43, y, z); });
  }

  if (!noite || tema === "halloween") {
    const morcego = tema === "halloween";
    const asa = guardar(new T.BufferGeometry());
    asa.setAttribute("position", new T.Float32BufferAttribute(
      morcego ? [0,0,0, -.58,0,.17, -.48,0,-.23, 0,0,0, -.48,0,-.23, -.23,0,-.11] :
        [0,0,0, -.56,0,.10, -.31,0,-.11, 0,0,0, -.31,0,-.11, -.08,0,-.16], 3));
    const pena = new T.MeshBasicMaterial({ color: morcego ? "#161423" : "#26384e", side: T.DoubleSide, fog: false });
    materiais.set("penas", pena);
    for (let i = 0; i < 5; i++) {
      const ave = new T.Group();
      const esquerda = objeto(ave, asa, pena, 0, 0, 0, 1);
      const direita = objeto(ave, asa, pena, 0, 0, 0, -1, 1, 1);
      objeto(ave, bola, pena, 0, 0, .02, .095, .095, .25);
      grupo.add(ave);
      animacoes.push(t => {
        ave.position.set(-20 + (13 + i * .8 + t * 1.35) % 39, 6.1 + i * .14 + Math.sin(t + i) * .17, -11 - i * .37);
        ave.rotation.y = Math.PI / 2;
        esquerda.rotation.z = .8 * Math.cos(t * (morcego ? 11 : 8) + i * .55);
        direita.rotation.z = -esquerda.rotation.z;
      });
    }
  }

  if (tema === "anoNovo") {
    const pts = particulas(90, 3);
    const faíscas = Array.from({ length: 90 }, () => ({ a: rand() * Math.PI * 2, v: .85 + rand() * 1.9, z: rand() - .5 }));
    animacoes.push(t => {
      faíscas.forEach((p, i) => {
        const rajada = Math.floor(i / 30), f = (.52 + t * .52 + rajada * .34) % 1;
        const r = Math.pow(f, .68) * p.v;
        pts.por(i, -6 + rajada * 4 + Math.cos(p.a) * r, 6 + (rajada % 2) * 1.2 + Math.sin(p.a) * r - f * f * 1.3,
          -15 + p.z * r, 1 - f * .83, paleta[(rajada * 2 + Math.floor(i / 9)) % paleta.length]);
      });
      pts.enviar();
    });
  }

  if (tema === "carnaval") {
    const pts = particulas(68, 4.6);
    const papel = Array.from({ length: 68 }, () => ({ x: -12 + rand() * 24, z: -7 + rand() * 15, f: rand(), v: .095 + rand() * .13 }));
    animacoes.push(t => {
      papel.forEach((p, i) => {
        const f = (p.f + t * p.v) % 1;
        pts.por(i, p.x + Math.sin(t * 2 + i) * .43, .25 + (1 - f) * 7, p.z + .6 * Math.cos(t + i), .7 + .3 * Math.cos(t * 5 + i), paleta[i % paleta.length]);
      });
      pts.enviar();
    });
  }

  if (tema === "junina") {
    const pano = guardar(new T.BufferGeometry());
    pano.setAttribute("position", new T.Float32BufferAttribute([-.23,0,0,.23,0,0,-.23,-.46,0,.23,0,0,.23,-.46,0,-.23,-.46,0,-.23,-.46,0,0,-.29,0,.23,-.46,0], 3));
    const corda = guardar(new T.BufferGeometry().setFromPoints(Array.from({ length: 17 }, (_, i) => new T.Vector3(-12 + i * 1.5, 5.85 - .7 * Math.sin(i * Math.PI / 16), -10))));
    const cordaMat = new T.LineBasicMaterial({ color: "#d4ad8d" });
    materiais.set("corda", cordaMat);
    grupo.add(new T.Line(corda, cordaMat));
    const tecido = paleta.map(c => { const m = new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }); materiais.set("pano" + c, m); return m; });
    for (let i = 0; i < 16; i++) {
      const bandeira = objeto(grupo, pano, tecido[i % tecido.length], -11.25 + i * 1.5, 5.85 - .7 * Math.sin((i + .5) * Math.PI / 16), -10, 1.4);
      animacoes.push(t => { bandeira.rotation.x = .23 * Math.sin(t * 2.7 + i * .7); });
    }
    const fogo = new T.Group();
    fogo.position.set(-7.7, .15, 4.5); grupo.add(fogo);
    for (let i = 0; i < 4; i++) objeto(fogo, bloco, mat("#62442e"), 0, .14, 0, .95, .21, .22).rotation.y = i * Math.PI / 4;
    const brasa = objeto(fogo, cone, mat("#ff853e", true), 0, .55, 0, .4, .96, .4);
    const chama = objeto(fogo, cone, mat("#fff29b", true), .04, .45, .03, .24, .67, .25);
    animacoes.push(t => { brasa.scale.y = .93 + .18 * Math.cos(t * 8); chama.scale.y = .69 + .08 * Math.sin(t * 11); chama.rotation.z = .13 * Math.sin(t * 7); });
  }

  if (tema === "halloween") {
    for (const [i, x] of [-8.1, 7.4].entries()) {
      const abobora = new T.Group();
      abobora.position.set(x, .44, 6.1 - i * 1.65); grupo.add(abobora);
      for (let j = 0; j < 6; j++) objeto(abobora, esfera, mat(j % 2 ? "#c85016" : "#ef771c"), .32 * Math.cos(j * Math.PI / 3), 0, .28 * Math.sin(j * Math.PI / 3), .34, .42, .35);
      objeto(abobora, bloco, mat("#55633b"), 0, .44, 0, .17, .24, .16).rotation.z = .21;
      const olhos = [-.17, .17].map((px, k) => { const o = objeto(abobora, cone, mat("#ffe16e", true), px, .075, .56, .105, .16, .055); o.rotation.z = k ? -.24 : .24; return o; });
      const boca = objeto(abobora, bloco, mat("#ffe16e", true), 0, -.15, .54, .27, .065, .07);
      animacoes.push(t => { const brilho = .94 + .13 * Math.sin(t * 6 + i); olhos.forEach(o => { o.scale.y = .16 * brilho; }); boca.scale.y = .065 * brilho; });
    }
  }

  if (tema === "pascoa") {
    for (let i = 0; i < 7; i++) {
      const ovo = objeto(grupo, esfera, mat(paleta[i % paleta.length]), -8.6 + i * 2.45, .3, 6.25 - (i % 3) * .62, .23, .31, .25);
      animacoes.push(t => { ovo.rotation.z = .2 * Math.sin(t * 2 + i); });
    }
  }

  if (tema === "natal") {
    const arvore = new T.Group();
    arvore.position.set(8.1, .1, 4.2); grupo.add(arvore);
    objeto(arvore, bloco, mat("#754d3a"), 0, .29, 0, .38, .62, .42);
    for (let i = 0; i < 3; i++) objeto(arvore, cone, mat(i % 2 ? "#27684d" : "#218a5a"), 0, 1 + i * .57, 0, 1.01 - i * .22, 1.32, 1.01 - i * .22);
    const topo = objeto(arvore, bola, mat("#fff299", true), 0, 2.89, 0, .24);
    const enfeites: T.Mesh[] = [];
    for (let i = 0; i < 20; i++) {
      const ang = i * 2.4, y = .66 + i * .097, r = 1.05 - y * .28;
      enfeites.push(objeto(arvore, bola, mat(paleta[i % paleta.length], true), Math.sin(ang) * r, y, Math.cos(ang) * r, .086));
    }
    animacoes.push(t => { topo.rotation.y = t * .9; enfeites.forEach((e, i) => e.scale.setScalar(.075 + .027 * Math.sin(t * 3 + i))); });
  }

  let ultimo = NaN;
  function atualizar(t: number, reduzir: boolean) {
    const tempo = reduzir ? 0 : t;
    if (tempo === ultimo) return;
    ultimo = tempo;
    animacoes.forEach(animar => animar(tempo));
  }
  atualizar(0, false);
  return { atualizar, dispose() {
    grupo.removeFromParent();
    grupo.traverse(o => { if (o instanceof T.InstancedMesh) o.dispose(); });
    geos.forEach(g => g.dispose());
    materiais.forEach(m => m.dispose());
  } };
}