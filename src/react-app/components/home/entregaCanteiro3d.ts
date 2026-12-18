import { montarAtoresCanteiro } from "./pessoasCanteiro3d.ts";
import * as T from "three";

type Variante = 0 | 1 | 2;
type Pose = (t: number) => void;
type Caixa = [number, number, number, number, number, number, string];

export function montarEntregaCanteiro3d(root: T.Group, variante: Variante, noite: boolean, comAtores = true) {
  const cena = new T.Group();
  cena.name = ["Entrega das chaves", "Residencial com visitantes", "Mudança para o residencial"][variante];
  root.add(cena);
  const caixaGeo = new T.BoxGeometry(1, 1, 1);
  const esfera = new T.IcosahedronGeometry(1, 1);
  const materiais = new Map<string, T.MeshStandardMaterial>();
  const pose: Pose[] = [];
  const lote: Caixa[] = [];
  const temp = new T.Object3D();
  function mat(cor: string) {
    let m = materiais.get(cor);
    if (!m) {
      const luz = cor === "#ffd280";
      m = new T.MeshStandardMaterial({ color: cor, roughness: .78, flatShading: true, emissive: luz ? cor : "#000", emissiveIntensity: luz ? .37 : 0 });
      materiais.set(cor, m);
    }
    return m;
  }
  function bloco(x: number, y: number, z: number, l: number, a: number, p: number, cor: string) {
    lote.push([x, y, z, l, a, p, cor]);
  }
  function malha(pai: T.Object3D, geo: T.BufferGeometry, cor: string, x: number, y: number, z: number, l: number, a = l, p = l) {
    const obj = new T.Mesh(geo, mat(cor));
    obj.position.set(x, y, z);
    obj.scale.set(l, a, p);
    pai.add(obj);
    return obj;
  }
  const parede = ["#d3d5ce", "#e5ceac", "#d9e1d9"][variante];
  const marca = ["#426f78", "#ab5339", "#a3aa94"][variante];
  const esquadria = ["#344c52", "#594237", "#374747"][variante];
  const vidro = noite ? "#53718b" : "#83afbb";

  function predio(x: number, z: number, larg: number, comp: number, andares: number, balcao: boolean) {
    const frente = z + comp / 2;
    const h = andares * 1.28;
    bloco(x, .15 + h / 2, z, larg, h, comp, parede);
    bloco(x, h + .26, z, larg + .24, .22, comp + .24, esquadria);
    bloco(x, .48, frente + .04, larg, .63, .12, esquadria);
    const colunas = Math.floor(larg / 1.22);
    for (let j = 1; j < andares; j++) {
      bloco(x, j * 1.28 + .38, frente + .05, larg, .1, .17, marca);
      for (let i = 0; i < colunas; i++) {
        const px = x + (i - (colunas - 1) / 2) * (larg - .35) / colunas;
        const y = j * 1.28 + .94;
        bloco(px, y, frente + .08, .94, .7, .13, esquadria);
        bloco(px, y, frente + .159, .8, .57, .045, noite && (i + j * 3) % 4 === 1 ? "#ffd280" : vidro);
        bloco(px, y, frente + .2, .035, .59, .035, esquadria);
        if (balcao && i % 2 === 0) {
          bloco(px, y - .44, frente + .37, 1.04, .1, .7, parede);
          bloco(px, y - .22, frente + .72, 1.04, .32, .05, vidro);
          bloco(px, y - .05, frente + .73, 1.06, .045, .06, esquadria);
        }
      }
      for (let i = 0; i < Math.floor(comp / 1.18); i++) {
        const pz = z - comp / 2 + .65 + i * 1.2;
        bloco(x + larg / 2 + .035, j * 1.28 + .91, pz, .09, .63, .82, esquadria);
        bloco(x + larg / 2 + .09, j * 1.28 + .91, pz, .045, .51, .68, noite && (i + j) % 3 === 0 ? "#ffd280" : vidro);
      }
    }
    for (const dx of [-1, 1]) bloco(x + dx * (larg / 2 - .19), h / 2 + .17, frente + .01, .22, h, .09, marca);
  }

  function portaria(x: number, z: number) {
    bloco(x, .98, z, 1.77, 1.76, .14, esquadria);
    bloco(x, .98, z + .09, 1.54, 1.52, .06, vidro);
    bloco(x, .98, z + .145, .073, 1.61, .05, esquadria);
    bloco(x, 1.95, z + .37, 2.7, .16, 1.2, marca);
    bloco(x, 1.811, z + .53, .58, .06, .16, "#ffd280");
    bloco(x - 1.12, 1.05, z + .115, .24, 1.83, .27, esquadria);
    bloco(x + 1.12, 1.05, z + .115, .24, 1.83, .27, esquadria);
    bloco(x, .177, z + .78, 2.22, .13, 1.5, "#b5a99a");
    bloco(x, .13, z + 1.9, 2.8, .08, 2.5, "#c6bbab");
  }

  // Três silhuetas: torre com pódio/platibanda, praça cercada por duas torres, quadra de townhouses.
  if (variante === 0) {
    predio(-1.85, -2.85, 7.15, 4.6, 6, true);
    predio(3.4, -2.8, 3.8, 4.4, 3, false);
    bloco(-1.8, 8.08, -3.5, 2.5, .56, 1.65, marca);
    bloco(-2.6, .12, 1.95, 9.5, .06, 3, "#9ba9a0");
    portaria(-.1, -.43);
  } else if (variante === 1) {
    predio(-5.7, -3.38, 4.7, 3.9, 5, true);
    predio(4.95, -2.92, 4.9, 4.6, 6, true);
    predio(-.65, -4.4, 5.7, 2.8, 2, false);
    bloco(-.25, .12, .48, 4.1, .08, 4, "#bdafa0");
    portaria(-.5, -2.95);
    bloco(-.1, .25, 1.85, 2.1, .24, 1.15, "#a99988");
    bloco(-.1, .38, 1.85, 1.73, .04, .78, "#58a1b0");
    bloco(-.1, .58, 1.85, .1, .39, .1, "#82d6df");
  } else {
    for (let i = 0; i < 4; i++) {
      const x = -7 + i * 4.15, z = -3.35 + (i % 2) * .36, h = i === 1 ? 4 : 3;
      predio(x, z, 3.65, 3.78, h, false);
      bloco(x - .8, h * 1.28 + .37, z, 1.36, .19, 3.84, marca);
      portaria(x, z + 1.93);
    }
    bloco(-.66, .13, 2.56, 16.9, .08, 1.09, "#c6bbab");
  }

  for (let i = 0; i < 8; i++) {
    const x = -10.05 + i * 2.52, z = i % 2 ? 1.31 : .9;
    bloco(x, .2, z, .95, .17, 1.05, "#9a8874");
    bloco(x, .295, z, .82, .08, .91, "#527557");
    for (let j = 0; j < 3; j++) {
      const broto = malha(cena, esfera, j % 2 ? "#72a759" : "#3c7b64", x + (j - 1) * .22, .47 + (j % 2) * .13, z, .29, .27, .29);
      broto.rotation.y = i * .8 + j;
    }
  }
  for (const x of [-8.8, -3.6, 2.1, 8.2]) {
    bloco(x, .81, 3, .08, 1.35, .09, esquadria);
    bloco(x, 1.48, 3, .28, .2, .22, esquadria);
    bloco(x, 1.397, 3.04, .19, .06, .19, "#ffd280");
  }
  for (const x of [-5.5, 5.55]) {
    bloco(x, .37, 2.95, 1.4, .105, .52, "#bd9364");
    bloco(x, .6, 2.72, 1.4, .22, .1, "#bd9364");
    for (const dx of [-.51, .51]) bloco(x + dx, .23, 2.92, .09, .27, .42, esquadria);
  }

  const atores = comAtores ? montarAtoresCanteiro() : null;
  function pessoa(id: number, altura = 1) {
    const corpo = new T.Group(), frente = new T.Group();
    frente.rotation.y = -Math.PI / 2;
    corpo.add(frente);
    cena.add(corpo);
    const animar = atores?.criarPessoa(frente, "engenheiro", id, 0, true, altura);
    return {
      corpo,
      andar(t: number, fase: number, ritmo = 1, carregar = false) {
        animar?.(t + fase * .15, true, carregar ? "carregar" : null, null, ritmo * 1.55);
      },
      conversar(t: number, fase: number, acao = "acenar") {
        animar?.(t + fase * .18, false, acao, null, 0);
      },
    };
  }
  const p1 = pessoa(0), p2 = pessoa(1, .96), p3 = pessoa(2, 1.025), p4 = pessoa(3, variante === 0 ? .72 : .91);

  if (variante === 0) {
    p1.corpo.position.set(-.95, .1, 1.95); p2.corpo.position.set(.42, .1, 1.95);
    p1.corpo.rotation.y = 1.45; p2.corpo.rotation.y = -1.48;
    const chave = new T.Group();
    chave.visible = comAtores;
    cena.add(chave);
    malha(chave, caixaGeo, "#ffd280", 0, 0, 0, .19, .032, .036);
    malha(chave, esfera, "#eab861", -.1, 0, 0, .058);
    p3.corpo.position.set(-4.6, .1, 2.85); p4.corpo.position.set(-3.5, .1, 3.14);
    pose.push(t => {
      const gesto = (1 + Math.sin(t * 1.12)) / 2;
      p1.conversar(t, 0, "aperto"); p2.conversar(t, 1, "aperto");
      chave.position.set(-.53 + .51 * gesto, .64 + .11 * Math.sin(gesto * Math.PI), 1.78);
      chave.rotation.y = .4 * Math.sin(t * 3);
      p3.corpo.rotation.y = .45 * Math.sin(t * .65) + .6;
      p4.corpo.rotation.y = -.54 + .2 * Math.sin(t * 1.2);
      p3.conversar(t, 2); p4.conversar(t, .35);
    });
  } else if (variante === 1) {
    p3.corpo.position.set(.95, .1, 2.73); p4.corpo.position.set(1.84, .1, 2.74);
    p3.corpo.rotation.y = 1.45; p4.corpo.rotation.y = -1.5;
    pose.push(t => {
      [p1, p2].forEach((p, i) => {
        const a = t * .57 + i * .44, x = -3.54 + 1.44 * Math.cos(a), z = 2.2 + .84 * Math.sin(a);
        p.corpo.position.set(x, .1, z);
        p.corpo.rotation.y = Math.atan2(-1.44 * Math.sin(a), .84 * Math.cos(a));
        p.andar(t, i);
      });
      p3.conversar(t, .5); p4.conversar(t, 1.65);
    });
  } else {
    const volumes = new T.Group();
    cena.add(volumes);
    for (let i = 0; i < 4; i++) {
      malha(volumes, caixaGeo, i % 2 ? "#b78c66" : "#d7a679", i * .22 - .28, .37 + (i % 2) * .34, 0, .45, .37, .45);
      malha(volumes, caixaGeo, "#e4c295", i * .22 - .28, .559 + (i % 2) * .34, 0, .08, .014, .45);
    }
    const caixas = new T.Group();
    cena.add(caixas);
    malha(caixas, caixaGeo, "#d5a371", 0, 0, 0, .78, .52, .58);
    malha(caixas, caixaGeo, "#f5d5ac", 0, .265, 0, .12, .018, .58);
    p3.corpo.position.set(6.2, .1, 2.83); p4.corpo.position.set(7.03, .1, 2.86);
    p3.corpo.rotation.y = 1.46; p4.corpo.rotation.y = -1.45;
    volumes.position.set(-5.62, .1, 2.08);
    pose.push(t => {
      const centro = -2.6 + 1.85 * Math.sin(t * .58);
      const sentido = Math.cos(t * .58) >= 0 ? 1 : -1;
      [p1, p2].forEach((p, i) => {
        p.corpo.position.set(centro + (i ? .68 : -.68), .1, 2.42);
        p.corpo.rotation.y = i ? -Math.PI / 2 : Math.PI / 2;
        p.andar(t * .85 * sentido, i * 1.5, .66, true);
      });
      caixas.position.set(centro, .70 + .026 * Math.sin(t * 4), 2.42);
      caixas.rotation.z = .025 * Math.sin(t * 4);
      p3.conversar(t, 0); p4.conversar(t, 1.35);
    });
  }

  const porCor = new Map<string, Caixa[]>();
  lote.forEach(item => {
    const cor = item[6], atual = porCor.get(cor);
    if (atual) atual.push(item);
    else porCor.set(cor, [item]);
  });
  const lotes = Array.from(porCor, ([cor, itens]) => {
    const mesh = new T.InstancedMesh(caixaGeo, mat(cor), itens.length);
    for (const [i, [x, y, z, l, a, p]] of itens.entries()) {
      temp.position.set(x, y, z); temp.scale.set(l, a, p); temp.updateMatrix();
      mesh.setMatrixAt(i, temp.matrix);
    }
    cena.add(mesh);
    return mesh;
  });

  let anterior = NaN;
  function atualizar(t: number, reduzir: boolean) {
    const instante = reduzir ? .6 : t;
    if (instante === anterior) return;
    anterior = instante;
    pose.forEach(f => f(instante));
  }
  atualizar(0, false);
  return { atualizar, dispose() {
    atores?.dispose();
    cena.removeFromParent();
    lotes.forEach(m => m.dispose());
    [caixaGeo, esfera].forEach(g => g.dispose());
    materiais.forEach(m => m.dispose());
  } };
}