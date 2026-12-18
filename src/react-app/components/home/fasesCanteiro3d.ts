import { montarAtoresCanteiro } from "./pessoasCanteiro3d.ts";
import * as T from "three";

type Fase = "fundacao" | "acabamento";
type Variante = 0 | 1 | 2;

export function montarFaseCanteiro3d(root: T.Group, fase: Fase, variante: Variante, noite: boolean, comAtores = true) {
  const obra = new T.Group();
  root.add(obra);
  const cubo = new T.BoxGeometry(1, 1, 1);
  const cilindro = new T.CylinderGeometry(1, 1, 1, 12);
  const esfera = new T.IcosahedronGeometry(1, 1);
  const geos = [cubo, cilindro, esfera] as T.BufferGeometry[];
  const cores = new Map<string, T.MeshStandardMaterial>();
  const animacoes: ((t: number) => void)[] = [];
  const aco = "#3f515b";
  const concreto = "#aebbb8";
  const laranja = "#e7823d";
  const ouro = "#efb24c";
  const madeira = "#a67357";
  const chapa = "#d5dad4";
  function material(cor: string, em: boolean) {
    const chave = cor + Number(em);
    let m = cores.get(chave);
    if (!m) {
      m = new T.MeshStandardMaterial({ color: cor, roughness: .78, metalness: cor === aco ? .25 : .04, side: T.DoubleSide, emissive: em ? cor : "#000000", emissiveIntensity: em ? 1.4 : 0 });
      cores.set(chave, m);
    }
    return m;
  }
  function grupo(pai: T.Group, x: number, y: number, z: number) {
    const g = new T.Group();
    g.position.set(x, y, z);
    pai.add(g);
    return g;
  }
  function peca(pai: T.Group, geometria: T.BufferGeometry, cor: string, x: number, y: number, z: number, a: number, b: number, c: number, em = false) {
    const m = new T.Mesh(geometria, material(cor, em));
    m.position.set(x, y, z);
    m.scale.set(a, b, c);
    pai.add(m);
    return m;
  }
  function caixa(pai: T.Group, cor: string, x: number, y: number, z: number, w: number, h: number, d: number, em = false) {
    return peca(pai, cubo, cor, x, y, z, w, h, d, em);
  }
  function eixo(pai: T.Group, cor: string, x: number, y: number, z: number, r: number, h: number) {
    return peca(pai, cilindro, cor, x, y, z, r, h, r);
  }
  const atores = comAtores ? montarAtoresCanteiro() : null;
  function trabalhador(pai: T.Group, x: number, y: number, z: number, seed: number) {
    const pessoa = grupo(pai, x, y, z);
    if (!atores) return pessoa;
    const animar = atores.criarPessoa(pessoa, seed % 2 ? "pintor" : "engenheiro", seed, 0);
    animacoes.push(t => animar(t + seed * .15, false, seed % 2 ? "apontar" : "planta", null, 0));
    return pessoa;
  }
  // Static repeated boxes/columns share single instance batch per material.
  function lote(pai: T.Group, cor: string, itens: number[][], geo: T.BufferGeometry = cubo) {
    const mesh = new T.InstancedMesh(geo, material(cor, false), itens.length);
    const dummy = new T.Object3D();
    itens.forEach(([x,y,z,w,h,d], i) => {
      dummy.position.set(x,y,z);
      dummy.scale.set(w,h,d);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.computeBoundingSphere();
    pai.add(mesh);
  }

  if (fase === "fundacao") {
    const fundacao = grupo(obra, variante === 0 ? -2.2 : variante === 2 ? -3 : .3, .1, -.8);
    const compr = variante === 0 ? 12.4 : variante === 1 ? 13.2 : 10.7;
    const prof = variante === 0 ? 5.9 : variante === 1 ? 5.1 : 6.2;
    caixa(fundacao, "#9b765d", 0, .009, 0, compr, .022, prof);
    caixa(fundacao, "#825e49", 0, .025, 0, compr - .55, .022, prof - .52);
    const vigas: number[][] = [];
    const blocos: number[][] = [];
    const barras: number[][] = [];
    if (variante !== 1) {
      const linhas = variante === 2 ? [-2.30, -.83, .75, 2.04] : [-2.1, 0, 2.1];
      const colunas = variante === 2 ? [-4.4,-1.4,1.6,4.4] : [-5.2,-1.7,1.7,5.2];
      for (const z of linhas) {
        vigas.push([0,.23,z,compr-.90,.38,.33]);
        for (const x of colunas) blocos.push([x,.28,z,.85,.45,.85]);
      }
      for (const x of colunas) vigas.push([x,.22,0,.33,.36,prof-.62]);
      for (const [x,,z] of blocos) for (const dx of [-.13,.13]) for (const dz of [-.13,.13]) barras.push([x+dx,.68,z+dz,.032,.50,.032]);
      lote(fundacao, concreto, vigas);
      lote(fundacao, chapa, blocos);
      lote(fundacao, "#765244", barras);
      if (variante === 2) {
        for (const z of [.35, 1.58]) caixa(fundacao, madeira, 1.5, .64, z, 4.6, .095, .21);
        for (const x of [.25, 1.4, 2.55]) caixa(fundacao, madeira, x, .64, .98, .21, .095, 1.28);
        trabalhador(fundacao, -3, .41, .85, 0);
      }
    }
    if (variante > 0) {
      const pilhas: number[][] = [];
      for (let x = -4.5; x <= 4.5; x += 2.2) for (let z = -1.82; z < 1.83; z += 1.24) pilhas.push([x, .08, z, .28, .13, .28]);
      lote(fundacao, "#b2a492", pilhas, cilindro);
      const perf = grupo(obra, variante === 1 ? -5.8 : 5.5, .10, -2.0);
      for (const z of [-.52,.52]) {
        caixa(perf, "#293c46", 0, .30, z, 2.03, .43, .32);
        const ranhuras: number[][] = [];
        for (let i = 0; i < 10; i++) for (const y of [.107, .50]) ranhuras.push([-.91 + i * .2,y,z,.10,.034,.35]);
        lote(perf, aco, ranhuras);
      }
      caixa(perf, ouro, -.20, .73, 0, 1.71, .56, 1.14);
      caixa(perf, "#547783", -.15, 1.21, .20, .82, .65, .68);
      caixa(perf, laranja, -.16, 1.57, .18, .94, .08, .74);
      caixa(perf, aco, .86, 3.78, -.06, .19, 6.99, .31);
      caixa(perf, ouro, 1.075, 3.78, .08, .13, 6.99, .19);
      caixa(perf, aco, 1.0, 7.27, .045, .61, .14, .37);
      caixa(perf, ouro, 1.04, 1.88, -.03, .46, 2.67, .17).rotation.z = -.27;
      const conjunto = grupo(perf, 1.39, 0, .16);
      caixa(conjunto, aco, -.10, 5.25, 0, .42, .41, .41);
      const semFim = grupo(conjunto, 0, 0, 0);
      eixo(semFim, aco, 0, 2.90, 0, .075, 4.43);
      // Continuous helical flight: two radii over eight full turns.
      const vertices: number[] = [], indices: number[] = [];
      const segmentos = 192;
      for (let i = 0; i <= segmentos; i++) {
        const a = i / segmentos * Math.PI * 16;
        const h = .69 + 4.36 * i / segmentos;
        for (const raio of [.075, .265]) vertices.push(raio * Math.cos(a), h, raio * Math.sin(a));
        if (i > 0) { const n = i * 2; indices.push(n-2,n-1,n,n-1,n+1,n); }
      }
      const helice = new T.BufferGeometry();
      helice.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
      helice.setIndex(indices);
      helice.computeVertexNormals();
      geos.push(helice);
      peca(semFim, helice, "#52636d", 0,0,0,1,1,1);
      const terra = grupo(perf, 1.39, 0, .16);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.39996;
        peca(terra, esfera, i % 2 ? "#88563f" : "#a57152", Math.cos(a) * (.34 + i*.014), .10, Math.sin(a) * (.34 + i*.014), .12, .085, .12);
      }
      animacoes.push(t => {
        const ciclo = .5 + .5 * Math.cos(t * 1.10);
        conjunto.position.y = -.52 + ciclo * .80;
        semFim.rotation.y = -t * 4.4;
        terra.scale.setScalar(1 + (1 - ciclo) * .23);
      });
      trabalhador(perf, 2.0, 0, .71, 1);
    }
    if (variante === 0) {
      for (const z of [-1.45, 1.41]) for (const x of [6.8,8.2]) {
        caixa(obra, madeira, x, .24, z, 1.04, .25, .73);
        for (let i = 0; i < 3; i++) caixa(obra, "#bb8b68", x + (i-1)*.29, .40 + i*.015, z, .21, .085, .83);
      }
      trabalhador(obra, 5.5, .11, 1.8, 0);
    }
  } else {
    const levels = variante === 1 ? 5 : variante === 2 ? 4 : 4;
    const cols = variante === 0 ? 6 : variante === 1 ? 7 : 6;
    const alturaPiso = 1.35;
    const w = cols * 2.28;
    const topo = .29 + levels * alturaPiso;
    const zFrente = variante === 2 ? -.83 : -.92;
    const predio = grupo(obra, variante === 2 ? -1.3 : .35, .12, zFrente);
    const frente = variante === 2 ? "#d8c9b5" : "#c4d1cc";
    const tons = variante === 0 ? ["#899d9d", "#68838b"] : variante === 1 ? ["#a56557", "#bd8071"] : ["#d79763", "#b47257"];
    const pilares: number[][] = [];
    const peitoris: number[][] = [];
    const janelas: number[][] = [];
    const luzes: number[][] = [];
    const placas: number[][] = [];
    caixa(predio, "#415663", 0, .12, -2.3, w + .35, .24, 4.86);
    caixa(predio, frente, 0, topo * .5, -2.33, w, topo, 4.66);
    caixa(predio, chapa, 0, topo, -2.28, w + .29, .16, 4.84);
    for (let c = 0; c <= cols; c++) {
      const x = -w * .5 + c * 2.28;
      pilares.push([x,topo * .5,.08,.145,topo,.17]);
      if (variante === 1 && c % 3 === 0) pilares.push([x,topo * .5,-4.68,.22,topo,.11]);
    }
    for (let y = 0; y < levels; y++) {
      const base = .22 + y * alturaPiso;
      peitoris.push([0,base,.13,w + .17,.14,.19]);
      for (let x = 0; x < cols; x++) {
        const centro = -w * .5 + (x + .5) * 2.28;
        if (variante !== 2 && x === 0 && y === 0) {
          placas.push([centro,base+.60,.125,1.62,1.05,.09]);
          continue;
        }
        const janela = [centro,base+.70,.047,variante === 1 ? 1.26 : 1.47,.91,.15];
        if (noite && (x * 11 + y * 3) % 5 === 0) luzes.push(janela);
        else janelas.push(janela);
        peitoris.push([centro,base+.231,.157,1.69,.077,.21]);
        if (variante === 1 || variante === 2) placas.push([centro+1.0,base+.70,.13,.30,1.07,.20]);
        if (variante === 2 && y % 2 === x % 2) {
          peitoris.push([centro,base+.33,.28,1.82,.09,.62]);
          placas.push([centro,base+.55,.59,1.82,.30,.064]);
        }
      }
    }
    lote(predio, tons[0], pilares);
    lote(predio, chapa, peitoris);
    lote(predio, "#436779", janelas);
    lote(predio, tons[1], placas);
    for (const [x,y,z,a,b,c] of luzes) caixa(predio, "#eab160", x,y,z,a,b,c,true);
    for (const z of [-4.35,-.22]) caixa(predio, tons[0], 0, topo+.18, z, w,.23,.11);
    const posicoes = variante === 0 ? [-4.55, 3.85] : variante === 1 ? [-5.85, -.2, 5.3] : [-4.5, 1.0, 4.8];
    for (let i = 0; i < posicoes.length; i++) {
      const x = posicoes[i];
      const yInicial = .7 + ((i * 2 + variante) % 4) * .82;
      const sistema = grupo(predio, x, 0, .96);
      const largura = i % 2 === 0 ? 2.64 : 2.28;
      for (const lado of [-1,1]) caixa(sistema, aco, lado * (largura*.42),topo+.26,-.22,.13,.11,2.00);
      const cordas = [-largura*.42,largura*.42].map(xx => caixa(sistema, "#394b56", xx,topo*.5,0,.023,topo,.023));
      const balancim = grupo(sistema,0,yInicial,0);
      caixa(balancim, aco,0,.056,0,largura,.11,.78);
      caixa(balancim, ouro,0,.143,.365,largura,.145,.06);
      for (const lado of [-1,1]) {
        caixa(balancim, aco,lado*largura*.48,.32,.0,.055,.55,.74);
        caixa(balancim, ouro,lado*largura*.48,.56,.0,.056,.049,.79);
      }
      for (const x of [-largura*.316,0,largura*.316]) caixa(balancim, aco,x,.32,.38,.027,.37,.035);
      caixa(balancim, aco,0,.5,.38,largura,.045,.044);
      const operario = trabalhador(balancim, -.44,.12,-.027,i);
      operario.rotation.y = i % 2 ? -.64 : .86;
      caixa(balancim, laranja,.63,.23,-.13,.23,.25,.23);
      animacoes.push(t => {
        const y = Math.max(.42, yInicial + Math.sin(t * .61 + i * 1.8) * .42);
        balancim.position.y = y;
        for (const cabo of cordas) {
          cabo.scale.y = topo + .25 - y;
          cabo.position.y = (topo + .25 + y) * .5;
        }
        operario.rotation.y = (i % 2 ? -.64 : .86) + Math.sin(t * 1.24 + i) * .22;
      });
    }
    trabalhador(predio, variante === 1 ? 5.8 : -5.15, .12, 2.06, 1);
  }

  for (const animar of animacoes) animar(0);
  return {
    atualizar(t: number, reduzir: boolean) {
      for (const animar of animacoes) animar(reduzir ? 0 : t);
    },
    dispose() {
      atores?.dispose();
      obra.removeFromParent();
      obra.traverse(o => { if (o instanceof T.InstancedMesh) o.dispose(); });
      for (const geo of geos) geo.dispose();
      for (const m of cores.values()) m.dispose();
      obra.clear();
    },
  };
}
