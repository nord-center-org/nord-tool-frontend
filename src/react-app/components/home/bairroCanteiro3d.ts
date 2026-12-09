import * as T from "three";

type Periodo = "manha" | "tarde" | "noite";
type Variante = 0 | 1 | 2;
type Tipo = "casa" | "geminada" | "predio" | "torre";
type Peca = { x: number; y: number; z: number; w: number; h: number; d: number; cor: string | T.Color };

const FACHADAS = [
  ["#f0ddbd", "#d2ab8e", "#a6b4ac", "#c3a481", "#d7c7a4", "#b1b6bf"],
  ["#e5bd99", "#cd927a", "#bcb4ab", "#e4cdac", "#aaaeb8", "#c4ada2"],
  ["#b4bdcf", "#d3ba9f", "#a3aba6", "#c7b9bc", "#b2b9c6", "#bbb4a4"],
] as const;
const TELHADOS = ["#836661", "#785b59", "#637782", "#8b7561", "#80645b", "#726d69"] as const;

/** Silhueta em camadas, sem textura externa: fachada, vegetação e iluminação agrupadas por material. */
export function montarBairroCanteiro3d(root: T.Group, periodo: Periodo, variante: Variante): { dispose(): void } {
  const bairro = new T.Group();
  bairro.name = "Bairro do canteiro";
  root.add(bairro);
  const volume: Peca[] = [], telha: Peca[] = [], vidro: Peca[] = [], brilho: Peca[] = [], arvores: Peca[] = [];
  const noite = periodo === "noite";
  let semente = 58_643 + variante * 7_911;
  const sorte = () => {
    semente = (Math.imul(semente, 1_664_525) + 1_013_904_223) >>> 0;
    return semente / 4_294_967_296;
  };
  const aleatorio = (a: number, b: number) => a + sorte() * (b - a);
  const caixa = (x: number, y: number, z: number, w: number, h: number, d: number, cor: Peca["cor"]) =>
    volume.push({ x, y, z, w, h, d, cor });
  const corEmCamada = (cor: string, camada: number) =>
    new T.Color(cor).lerp(new T.Color(noite ? "#39465c" : periodo === "tarde" ? "#c2a391" : "#c1cad4"), camada * .20);

  function janela(x: number, y: number, z: number, w: number, h: number, lateral: boolean, camada: number, sacada: boolean) {
    const f = .045;
    const chaveLampada = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43_758.5453;
    const luz = chaveLampada - Math.floor(chaveLampada);
    const a = noite && luz < (camada === 0 ? .41 : .26);
    const pintura = corEmCamada(camadasVidro[camada], camada);
    const lista = a ? brilho : vidro;
    const cor = a ? (luz < .18 ? "#ebae68" : "#eace88") : pintura;
    // A frente dos prédios olha para o canteiro (+Z), com uma segunda face na lateral.
    lista.push(lateral
      ? { x, y, z, w: f, h, d: w, cor }
      : { x, y, z, w, h, d: f, cor });
    if (camada === 0) {
      const esquadria = a ? "#866b50" : noite ? "#505963" : "#aab2b2";
      if (lateral) caixa(x + .03, y, z, f, h, .04, esquadria);
      else caixa(x, y, z + .03, .045, h, f, esquadria);
      if (sacada && !lateral) {
        caixa(x, y - h * .48, z + .32, w * 1.38, .12, .72, "#b8b2a7");
        caixa(x, y - h * .36, z + .66, w * 1.39, .13, .065, noite ? "#536271" : "#819399");
      }
    }
  }
  const camadasVidro = noite ? ["#29374a", "#354253", "#485464"] : ["#71878b", "#829393", "#a5b0b1"];

  function predio(tipo: Tipo, x: number, z: number, largura: number, camada: number) {
    const chao = -.12;
    const profundidade = largura * aleatorio(.69, .89);
    const cores = FACHADAS[variante];
    const indice = Math.floor(sorte() * cores.length);
    const fachada = corEmCamada(cores[indice], camada);
    const beiral = corEmCamada(TELHADOS[indice], camada);
    const friso = fachada.clone().lerp(new T.Color(noite ? "#697181" : "#e6ddc9"), .25);
    const andares = tipo === "torre" ? (camada === 0 ? 4 : 5) + Math.floor(sorte() * 2) :
      tipo === "predio" ? 3 + Math.floor(sorte() * 2) : tipo === "geminada" ? 2 : 1;
    const peDireito = tipo === "casa" ? 1.05 : tipo === "geminada" ? .88 : aleatorio(.88, 1.02);
    const altura = andares * peDireito + .36;
    const frente = z + profundidade / 2;
    caixa(x, chao + altura / 2, z, largura, altura, profundidade, fachada);
    if (tipo === "casa" || tipo === "geminada") {
      const cume = largura * (tipo === "casa" ? .22 : .14);
      telha.push({ x, y: chao + altura - .025, z, w: largura + .22, h: cume, d: profundidade + .26, cor: beiral });
      caixa(x, chao + altura - .035, z, largura + .19, .12, profundidade + .19, beiral);
      if (camada === 0 && sorte() < .55) caixa(x + largura * .25, chao + altura + cume * .52, z - .27, .27, .55, .33, fachada);
    } else {
      caixa(x, chao + altura + .02, z, largura + .12, .12, profundidade + .14, friso);
      if (sorte() < .69) {
        const topo = aleatorio(.27, .67);
        caixa(x - largura * .12, chao + altura + topo / 2, z - profundidade * .12, largura * .40, topo, profundidade * .45, fachada);
        caixa(x - largura * .12, chao + altura + topo, z - profundidade * .12, largura * .42, .09, profundidade * .47, beiral);
        if (camada !== 0 && tipo === "torre" && sorte() < .43) caixa(x - largura * .12, chao + altura + topo + .31, z - profundidade * .12, .06, .64, .06, beiral);
      }
    }
    const colunas = largura > 4.1 ? 4 : largura > 2.6 ? 3 : 2;
    const passo = largura / (colunas + .36);
    for (let andar = 0; andar < andares; andar++) {
      const y = chao + .38 + (andar + .50) * peDireito;
      if (andar > 0 && camada < 2 && (tipo === "predio" || tipo === "torre") && andar % 2 === 0)
        caixa(x, y - peDireito * .52, frente + .026, largura + .05, .055, .075, friso);
      for (let j = 0; j < colunas; j++) {
        const wx = x + (j - (colunas - 1) * .5) * passo;
        if (andar === 0 && j === Math.floor((colunas - 1) / 2) && camada < 2) {
          const porta = corEmCamada(noite ? "#4f4b4b" : "#827668", camada);
          caixa(wx, chao + .39, frente + .015, passo * .40, .76, .07, porta);
          continue;
        }
        janela(wx, y, frente + .028, passo * .53, peDireito * .52, false, camada,
          andar > 0 && (tipo === "predio" || tipo === "torre") && (j + indice) % 2 === 0);
      }
      if (camada < 2) janela(x + largura / 2 + .028, y, z + profundidade * .14, passo * .47, peDireito * .48, true, camada, false);
    }
  }

  function arvore(x: number, z: number, porte: number, camada: number) {
    const cor = corEmCamada(sorte() < .5 ? "#778963" : "#657f68", camada);
    caixa(x, porte * .37 - .12, z, .10 * porte, .74 * porte, .11 * porte, corEmCamada("#7d6655", camada));
    arvores.push(
      { x, y: porte * .89 - .12, z, w: porte * .81, h: porte * 1.02, d: porte * .76, cor },
      { x: x - porte * .21, y: porte * .85 - .12, z: z + porte * .11, w: porte * .51, h: porte * .63, d: porte * .55, cor: cor.clone().lerp(new T.Color("#a1a17a"), .23) },
    );
  }

  // Mais baixo perto da ação e no miolo; torres recuadas apenas desenham o horizonte.
  for (const camada of [2, 1, 0]) {
    const z = [-13.2, -19.7, -28.4][camada];
    const alcance = [47, 54, 60][camada];
    let x = -alcance + aleatorio(0, 2);
    while (x < alcance) {
      const largura = aleatorio(camada === 0 ? 2.05 : 2.7, camada === 0 ? 3.65 : 5.1);
      const centro = Math.abs(x) < 9;
      const dado = sorte();
      const tipo: Tipo = camada === 0
        ? (dado < .47 || centro ? "casa" : dado < .82 ? "geminada" : "predio")
        : (dado < .27 || centro && dado < .9 ? "geminada" : dado < .71 ? "predio" : "torre");
      if (camada < 2 && sorte() < .19) {
        if (!centro || camada === 1) {
          arvore(x + largura * .36, z + .7, aleatorio(.85, 1.44), camada);
          arvore(x + largura * .67, z + .24, aleatorio(.60, 1.12), camada);
        }
      } else predio(tipo, x + largura / 2, z + aleatorio(-.53, .46), largura, camada);
      x += largura + aleatorio(.32, .96);
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = (i < 5 ? -1 : 1) * aleatorio(10, 39);
    arvore(x, -11.55 - aleatorio(0, .52), aleatorio(.67, 1.25), 0);
  }

  const perfil = new T.Shape();
  perfil.moveTo(-.5, 0); perfil.lineTo(.5, 0); perfil.lineTo(0, 1); perfil.closePath();
  const geometriaTelha = new T.ExtrudeGeometry(perfil, { depth: 1, bevelEnabled: false, steps: 1 });
  geometriaTelha.translate(0, 0, -.5);
  const geometriaCaixa = new T.BoxGeometry();
  const geometriaCopa = new T.IcosahedronGeometry(.5, 0);
  const superficies = new T.MeshLambertMaterial({ color: "#ffffff" });
  const folhas = new T.MeshLambertMaterial({ color: "#ffffff", flatShading: true });
  const janelas = new T.MeshBasicMaterial({ color: "#ffffff" });
  const luzes = new T.MeshBasicMaterial({ color: "#ffffff" });
  const objeto = new T.Object3D();
  const lotes: T.InstancedMesh[] = [];
  function agrupar(pecas: Peca[], geometria: T.BufferGeometry, material: T.Material) {
    if (!pecas.length) return;
    const mesh = new T.InstancedMesh(geometria, material, pecas.length);
    for (const [i, p] of pecas.entries()) {
      objeto.position.set(p.x, p.y, p.z);
      objeto.scale.set(p.w, p.h, p.d);
      objeto.updateMatrix();
      mesh.setMatrixAt(i, objeto.matrix);
      mesh.setColorAt(i, typeof p.cor === "string" ? new T.Color(p.cor) : p.cor);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    bairro.add(mesh);
    lotes.push(mesh);
  }
  agrupar(volume, geometriaCaixa, superficies);
  agrupar(telha, geometriaTelha, superficies);
  agrupar(vidro, geometriaCaixa, janelas);
  agrupar(brilho, geometriaCaixa, luzes);
  agrupar(arvores, geometriaCopa, folhas);

  return {
    dispose() {
      root.remove(bairro);
      for (const mesh of lotes) mesh.dispose();
      geometriaCaixa.dispose(); geometriaTelha.dispose(); geometriaCopa.dispose();
      superficies.dispose(); folhas.dispose(); janelas.dispose(); luzes.dispose();
    },
  };
}
