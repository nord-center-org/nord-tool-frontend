import * as T from "three";
import type { DataComemorativa } from "@/react-app/utils/avatar";
import type { CenarioCanteiro } from "./cenariosCanteiro";
import { montarFaseCanteiro3d } from "./fasesCanteiro3d";
import { montarEntregaCanteiro3d } from "./entregaCanteiro3d";
import { montarBairroCanteiro3d } from "./bairroCanteiro3d";
import { montarDesfile3d } from "./desfileCanteiro3d";
import { montarAtmosferaCanteiro3d } from "./atmosferaCanteiro3d";
import type { Periodo } from "@/react-app/utils/cena";

const PALETA = {
  manha: { ceu: "#a9d1df", nevoa: "#a9d1df", ambiente: "#cdeaff", sol: "#fff0d4", luz: 2.55, piso: "#698c8c", noite: false },
  tarde: { ceu: "#c99b97", nevoa: "#c99b97", ambiente: "#aab8e6", sol: "#ffcb86", luz: 2.8, piso: "#7d818a", noite: false },
  noite: { ceu: "#13253b", nevoa: "#182d46", ambiente: "#739fdb", sol: "#a1c7ff", luz: 1.25, piso: "#344e57", noite: true },
} as const;

export function montarObra3d(host: HTMLElement, periodo: Periodo, publico: boolean, tema: DataComemorativa | null, cenario: CenarioCanteiro, semAtores = false, piso?: HTMLElement | null) {
  const cores = PALETA[periodo];
  const renderer = new T.WebGLRenderer({ alpha: false, antialias: true, powerPreference: "low-power" });
  const limpezas: Array<() => void> = [];
  function liberar() {
    // A montagem também pode falhar depois de reservar o contexto WebGL.
    for (const limpar of limpezas.splice(0).reverse()) {
      try { limpar(); } catch (erro) {
        if (import.meta.env.DEV) console.warn("Erro ao liberar o canteiro 3D.", erro);
      }
    }
  }
  limpezas.push(() => renderer.domElement.remove(), () => renderer.forceContextLoss(), () => renderer.dispose());
  try {
  renderer.setClearColor(cores.ceu);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.45));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%;";
  host.append(canvas);
  const scene = new T.Scene();
  limpezas.push(() => scene.traverse(n => { if (n instanceof T.InstancedMesh) n.dispose(); }));
  scene.fog = new T.Fog(cores.nevoa, 36, 86);
  const camera = new T.PerspectiveCamera(33, 1, .1, 140);
  scene.add(new T.HemisphereLight(cores.ambiente, "#38434b", cores.noite ? 2.25 : 2.2));
  const sol = new T.DirectionalLight(cores.sol, cores.luz);
  sol.position.set(-13, 18, 8);
  scene.add(sol);
  const geo = new T.BoxGeometry(1, 1, 1);
  const mats = new Map<string, T.MeshStandardMaterial>();
  limpezas.push(() => geo.dispose(), () => mats.forEach(m => m.dispose()));
  function materia(cor: string, em = false) {
    const id = cor + Number(em);
    let m = mats.get(id);
    if (!m) {
      m = new T.MeshStandardMaterial({ color: cor, roughness: .87, emissive: em ? cor : "#000000", emissiveIntensity: em ? .9 : 0 });
      mats.set(id, m);
    }
    return m;
  }
  function caixa(parent: T.Object3D, x:number,y:number,z:number, a:number,b:number,c:number, cor:string, em = false) {
    const m = new T.Mesh(geo, materia(cor, em));
    m.position.set(x,y,z); m.scale.set(a,b,c); parent.add(m); return m;
  }
  function segmento(parent: T.Object3D, A: number[], B: number[], w: number, cor: string) {
    const a = new T.Vector3(...A), b = new T.Vector3(...B), meio = a.clone().lerp(b,.5);
    const m = caixa(parent,meio.x,meio.y,meio.z,w,a.distanceTo(b),w,cor);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
    return m;
  }
  const diorama = new T.Group();
  scene.add(diorama);
  const white = "#e1e7e5", blue = "#23798d", slate = "#233d4b", amber = "#ffae38", asphalt = "#314450";
  caixa(diorama, 0, -.55, 0, 125, .9, 18, "#193748");
  caixa(diorama, 0, -.04, 0, 124.8, .16, 17.7, cores.piso);
  caixa(diorama, 0, .06, 5.1, 124.8, .13, 3.15, asphalt);
  caixa(diorama, 0, .09, 3.3, 124.8, .2, .36, "#a9a992");
  caixa(diorama, 0, .09, 6.91, 124.8, .2, .32, "#a9a992");
  for (const z of [-7.4, 7.5]) for (let x=-12;x<=12;x+=3)
    caixa(diorama,x,.05,z,2.5,.028,.065,"#7598a0");
  for (let x=-24;x<25;x+=2) caixa(diorama,x,.143,5.02,.82,.016,.055,"#c3c7ad");
  for (let x=-12.5; x<13; x+=.52) if(Math.abs(x+6.7)>1.35) caixa(diorama,x,.25,3.28,.25,.14,.16, Math.round((x+12.5)/.52)%2 ? "#2d596e" : amber);

  const entradaCondominio = cenario.fase === "entrega";
  caixa(diorama,-6.7,.163,3.39,2.65,.052,1.98,entradaCondominio ? "#a1a494" : "#8c8c77");
  for (const x of [-8.07,-5.33]) {
    caixa(diorama,x,.29,3.26,.40,.28,.46,"#626e72");
    caixa(diorama,x,1.04,3.26,.115,1.72,.14,entradaCondominio ? "#426764" : "#e7a43d");
  }
  caixa(diorama,-6.7,1.96,3.26,2.82,.13,.22,entradaCondominio ? "#426764" : "#e7a43d");

  // Edifício em fases: estrutura aberta, núcleo do elevador e fachada já montada.
  const janelasNoturnas: T.MeshStandardMaterial[]=[];
  const predio = new T.Group(); predio.position.set(1.4,.3,-1.68); diorama.add(predio);
  if (cenario.fase === "estrutura" && cenario.variante === 0) {
  caixa(diorama, 2,.21,-1.7,12,.32,7.8,"#b7b4a4");
  caixa(diorama, 1.5,.36,-1.1,11.3,.045,7.1,"#51717e");
  for (let f=0;f<5;f++) {
    const y=.26+f*1.18;
    const width=f>=3 ? 8.3 : 10;
    caixa(predio,-.25,y,0,width,.185,6.35,white);
    caixa(predio,-.25,y+.012,3.2,width,.13,.16, f>=3?amber:"#aac1c7");
    for(let i=0;i<(f>=3?5:6);i++){
      const x=-4.55+i*1.67;
      for(const z of [-2.83,0,2.86]) caixa(predio,x,y+.55,z,.16,1.09,.2, f>=3 ? "#738e99" : "#9aabb0");
      if (f < 3 && i < 5) {
        const lum = cores.noite && (i*7+f*3)%5===0;
        caixa(predio,x+.82,y+.51,-3.02,1.54,.69,.09,lum ? "#f6be78" : (i%2===0?"#517f95":"#365a72"),lum);
        if(lum && !janelasNoturnas.includes(materia("#f6be78",true))) janelasNoturnas.push(materia("#f6be78",true));
        if(i>1) caixa(predio,x+.82,y+.51,3.03,1.52,.63,.075,lum ? "#f6be78" : "#47788e",lum);
      }
    }
    if (f>=3) for(let i=0;i<7;i++) caixa(predio,-4.1+i*1.15,y+.37,3.14,.045,.49,.047,amber);
  }
  caixa(predio,-2.43,2.62,-1.46,1.84,5.24,1.65,"#8a9e9f");
  caixa(predio,-2.43,5.4,-1.46,1.99,.32,1.85,white);
  caixa(predio,-2.43,5.69,-1.46,.58,.23,.72,blue);
  for(let i=0;i<6;i++){ caixa(predio,-.3+i*.27,5.24,.12,.105,.66,.105,"#765645"); caixa(predio,-.3+i*.27,5.24,1.08,.105,.66,.105,"#765645"); }
  } else if (cenario.fase === "estrutura") {
    const gemeas = cenario.variante === 1;
    const torres = gemeas ? [[-4.4, -1.25, 5.9, 5, 4.3], [3.6, -2.35, 5.2, 7, 4.3]]
                        : [[0, -1.8, 11, 6, 5.6]];
    for (const [cx, cz, largura, andares, prof] of torres) {
      caixa(diorama,cx,.21,cz,largura+.85,.31,prof+.9,"#b7b4a4");
      for (let andar=0;andar<andares;andar++) {
        const h=.42+andar*.98;
        const recuo=gemeas ? (andar >= andares-1 ? .56 : 0) : Math.max(0, andar-1)*1.35;
        const w=largura-recuo, x=cx+(gemeas?0:-recuo*.31), frente=cz+prof*.5;
        caixa(diorama,x,h,cz,w,.15,prof,white);
        caixa(diorama,x,h+.026,frente,w,.093,.14,andar>=andares-2?amber:"#83a0a9");
        const linhasPilares = [frente-.13,cz,cz-prof*.5+.12];
        for(const z of linhasPilares) {
          for(let i=0;i<5;i++) {
          const xp=x+(i-2)*(w-.51)/4;
          caixa(diorama,xp,h+.5,z,.145,.95,.14,andar>=andares-1?"#876957":"#9baaad");
          if(z===frente-.13 && i<4 && andar<andares-2) caixa(diorama,xp+(w-.51)/8,h+.55,z-.12,(w-.7)/4,.61,.06,"#4c7485");
          if(z===frente-.13 && i<4) caixa(diorama,xp+(w-.51)/8,h+.36,z+.12,(w-.51)/4,.031,.03,amber);
        }
        }
        if(!gemeas&&andar>1) caixa(diorama,x+w/2-.35,h+.14,frente-.55,.61,.2,.84,"#698f76");
      }
      caixa(diorama,cx-.8,andarNucleo(andares)/2,cz-1.05,1.08,andarNucleo(andares),1.35,"#799396");
    }
  }
  function andarNucleo(andares: number) { return andares*.98+.21; }
  // Contêineres de obra e madeira.
  for (const [x,z,cor] of [[-9.1,-2.8,"#317b93"],[-9,1.4,"#ce8b49"],[9.75,.8,"#507984"]] as const) {
    caixa(diorama,x,.73,z,3.7,1.35,1.75,cor);
    caixa(diorama,x,1.45,z,3.79,.15,1.85,white);
    for(let p=0;p<10;p++) caixa(diorama,x-1.66+p*.35,.8,z+.9,.06,1.11,.08,slate);
    caixa(diorama,x+.87,.83,z+.98,.83,1.06,.13,"#95bec5");
  }
  for(let i=0;i<9;i++) caixa(diorama,8.7+(i%3)*.38,.23+Math.floor(i/3)*.16,-3.3,1.6,.14,.34,"#a88e64");
  // Copas irregulares com luz e sombra, galhos visiveis e folhagem em dois planos.
  const geoCopa = new T.IcosahedronGeometry(1, 1);
  const geoGalho = new T.CylinderGeometry(.55, 1, 1, 7);
  limpezas.push(() => geoCopa.dispose(), () => geoGalho.dispose());
  const arvores = [
    [-10.65, 6.98, .86, .2], [-7.65, 7.3, .60, 1.8],
    [8.45, 7.24, .66, 3.8], [11.35, 6.95, .91, 5.1],
    [-11.25, -4.3, 1.03, 2.5], [10.65, -4.75, .97, 4.4],
  ] as const;
  const copas = new T.InstancedMesh(geoCopa, materia("#ffffff"), arvores.length * 9);
  const galhos = new T.InstancedMesh(geoGalho, materia("#775640"), arvores.length * 4);
  const folhagens = ["#286653", "#387b5e", "#428865", "#57956a", "#6ca772", "#7eaf75"];
  const pose = new T.Object3D();
  const cima = new T.Vector3(0, 1, 0);
  const direcao = new T.Vector3();
  const corCopa = new T.Color();
  arvores.forEach(([x,z,escala,fase], i) => {
    const base = .13;
    for (let j = 0; j < 4; j++) {
      const angulo = fase + j * 2.4;
      const inicio = j === 0 ? 0 : .71 + j * .12;
      const fim = j === 0 ? 1.87 : 1.76 + j * .16;
      const dx = (j === 0 ? .13 : .53) * Math.cos(angulo) * escala;
      const dz = (j === 0 ? .13 : .53) * Math.sin(angulo) * escala;
      direcao.set(dx, (fim - inicio) * escala, dz);
      pose.position.set(x + dx / 2, base + (inicio + fim) * escala / 2, z + dz / 2);
      const comprimento = direcao.length();
      pose.quaternion.setFromUnitVectors(cima, direcao.normalize());
      const largura = (j === 0 ? .12 : .048) * escala;
      pose.scale.set(largura, comprimento, largura);
      pose.updateMatrix();
      galhos.setMatrixAt(i * 4 + j, pose.matrix);
    }
    for (let j = 0; j < 9; j++) {
      const angulo = fase + j * 2.4;
      const raio = j < 2 ? .14 : .48 + .18 * Math.cos(j * 1.72 + fase);
      const tamanho = (.51 + .11 * Math.cos(j * 1.65)) * escala;
      pose.position.set(x + Math.sin(angulo) * raio * escala, base + (j < 2 ? 2.65 - j * .25 : 2.03 + .22 * Math.sin(angulo * 2)) * escala, z + Math.cos(angulo) * raio * escala);
      pose.rotation.set(angulo * .15, angulo, angulo * -.12);
      pose.scale.set(tamanho * 1.25, tamanho * (1.02 + .17 * Math.sin(fase)), tamanho * .94);
      pose.updateMatrix();
      const id = i * 9 + j;
      copas.setMatrixAt(id, pose.matrix);
      copas.setColorAt(id, corCopa.set(folhagens[(i * 3 + j + (j < 2 ? 3 : 0)) % folhagens.length]));
    }
    caixa(diorama,x,.09,z,1.2*escala,.16,1.05*escala,"#8b8e77");
    caixa(diorama,x,.16,z,.97*escala,.035,.83*escala,"#555749");
  });
  diorama.add(galhos, copas);

  // Detalhes legíveis quando a câmera deixa aparecer a profundidade da fachada.
  if(cenario.fase === "estrutura" && cenario.variante === 0) {
  const estrutura = "#516b77", passarela = "#b6a581", risco = "#e5c068";
  for (const x of [-4.1, -2.3, -.5, 1.3, 3.1, 4.9]) {
    for (const z of [1.83, 2.44]) caixa(diorama,x,1.7,z,.067,3.24,.067,estrutura);
    for(let nivel=0;nivel<3;nivel++){
      const y=.85+nivel*1.02;
      caixa(diorama,x-.82,y,2.13,1.75,.08,.59,passarela);
      caixa(diorama,x-.82,y+.44,2.44,1.77,.054,.059,risco);
      segmento(diorama,[x-1.7,y+.1,2.44],[x,y+.94,2.44],.035,estrutura);
    }
  }
  for(let i=0;i<8;i++){
    const x=-2.91+i*.23;
    caixa(predio,x,5.04,.9,.043,.61,.043,"#74605a");
    caixa(predio,x,5.04,.66,.043,.61,.043,"#74605a");
  }
  }
  if(cenario.fase !== "entrega") for(const x of [6.1,8.05,10]) {
    caixa(diorama,x,.32,-2.8,1.55,.088,.92,"#796d54");
    for(let i=0;i<4;i++) caixa(diorama,x-.58+i*.38,.53,-2.8,.325,.31,.84,"#ab7b57");
    caixa(diorama,x,.71,-2.8,1.56,.045,.84,"#dbc6a2");
    for(const dx of [-.34,.34]) caixa(diorama,x+dx,.694,-2.8,.045,.08,.865,"#47494c");
  }
  if(cenario.fase !== "entrega") for(let i=0;i<4;i++){
    const x=7.8+i*.53;
    caixa(diorama,x,.22,2.37,.39,.14,.39,"#747a67");
    caixa(diorama,x,.45,2.37,.16,.39,.16,amber);
  }
  for(let i=0;i<6;i++) caixa(diorama,-11+i*.31,.147,5.1,.13,.012,2.62,"#cbd2bf");

  // Grua treliçada, com balanço do contrapeso e carga presa ao cabo.
  const torre = new T.Group(); torre.position.set(-4.7,.09,-2.65); diorama.add(torre);
  const amarelo="#e5a23d";
  caixa(torre,0,.17,0,1.8,.27,1.8,slate);
  for(const x of [-.4,.4]) for(const z of [-.4,.4]) caixa(torre,x,3.91,z,.105,7.52,.105,amarelo);
  for(let i=0;i<10;i++){
    const y=.5+i*.71;
    segmento(torre,[-.4,y,.4],[.4,y+.71,.4],.069,amarelo);
    segmento(torre,[.4,y,-.4],[.4,y+.71,.4],.069,amarelo);
    caixa(torre,0,y+.71,.4,.88,.067,.067,amarelo);
    caixa(torre,.4,y+.71,0,.067,.067,.88,amarelo);
  }
  const braco = new T.Group(); braco.position.y=7.7; torre.add(braco);
  caixa(braco,2.4,0,0,10.4,.15,.36,amarelo);
  caixa(braco,0,-.26,.41,.84,.55,.78,"#74a8b9");
  caixa(braco,-2.14,-.18,0,1.12,.49,.71,"#889598");
  segmento(braco,[-2.5,.11,0],[0,1.29,0],.078,amarelo);
  segmento(braco,[0,1.29,0],[7.3,.08,0],.071,amarelo);
  for(let i=0;i<10;i++) segmento(braco,[-2.4+i*.93,.04,.2],[-2.05+i*.93,.32,-.2],.055,amarelo);
  const cabo = caixa(braco,5.1,-1,0,.034,1.5,.034,slate);
  const carga = new T.Group(); braco.add(carga);
  const alertas = [-2.45, 6.95].map(x => caixa(braco,x,.29,0,.17,.16,.165,"#ff3d44",true).material);
  const natal = tema === "natal" ? ["#ffe583","#81e6a8","#ff776c","#97c5f3"].map((cor,i) =>
    caixa(braco,1+i*1.45,.29,.17,.14,.14,.14,cor,true).material) : [];
  const soldaGeo = new T.BufferGeometry();
  const fagulhas = new Float32Array(14*3);
  soldaGeo.setAttribute("position", new T.BufferAttribute(fagulhas,3));
  const soldaMat = new T.PointsMaterial({color:"#ffd980",size:.115,transparent:true,depthWrite:false});
  const solda = new T.Points(soldaGeo,soldaMat); solda.position.set(2.05,5.72,1.05); scene.add(solda);
  limpezas.push(() => soldaGeo.dispose(), () => soldaMat.dispose());
  const atmosfera=montarAtmosferaCanteiro3d(scene,periodo,tema);
  limpezas.push(() => atmosfera.dispose());
  const desfile=semAtores ? null : montarDesfile3d(scene,host,cenario);
  limpezas.push(() => desfile?.dispose());
  caixa(carga,0,-.12,0,1.27,.23,.7,"#a57d57");
  for(let i=0;i<5;i++) caixa(carga,0,.015,-.28+i*.14,1.23,.09,.11,"#d2a474");

  const bairroRoot = new T.Group();
  const faseRoot = new T.Group();
  scene.add(bairroRoot,faseRoot);
  const bairro = montarBairroCanteiro3d(bairroRoot,periodo,cenario.variante);
  limpezas.push(() => bairro.dispose());
  const fase = cenario.fase === "estrutura" ? null : cenario.fase === "entrega"
    ? montarEntregaCanteiro3d(faseRoot,cenario.variante,cores.noite,!semAtores)
    : montarFaseCanteiro3d(faseRoot,cenario.fase,cenario.variante,cores.noite,!semAtores);
  limpezas.push(() => fase?.dispose());
  // Repetições estáticas usam lotes por material, sem tirar o movimento das peças.
  function agruparEstatico(root:T.Object3D) {
    const lotes = new Map<T.Material, T.Mesh[]>();
    root.updateMatrixWorld(true);
    root.traverse(n=>{ if(n instanceof T.Mesh && n.geometry===geo && !Array.isArray(n.material)) {
      const l=lotes.get(n.material)??[]; l.push(n); lotes.set(n.material,l);
    }});
    for(const [m,l] of lotes){
      if(l.length<3) continue;
      const inst=new T.InstancedMesh(geo,m,l.length);
      l.forEach((n,i)=>{inst.setMatrixAt(i,n.matrixWorld); n.removeFromParent();}); scene.add(inst);
    }
  }
  // A grua é temporariamente destacada para que seus nós fiquem animáveis.
  torre.removeFromParent();
  agruparEstatico(diorama);
  diorama.add(torre);
  torre.visible = cenario.fase === "estrutura";
  let ratio = 1, raf = 0, anterior = 0, t = 0, ultimoFrame = 0;
  let visivel = true, encerrado = false;
  const reduzir = false;
  let ultimoPulso = -1;
  // Limites dos elementos que contam a cena, nao do chao infinito ou da cidade.
  const limitesVista = [
    [-11.35, .03, 7.55], [12.05, .03, 7.55],
    [-11.65, 3.3, 7.65], [12.35, 3.3, 7.65],
    [-11.9, 3.5, -4.3], [11.55, 3.5, -4.75],
    ...(cenario.fase === "fundacao" ? [[-7.2, 7.75, .2], [7.2, 7.75, .2]] :
      [[-7.2, 8.35, -.8], [-4.7, 9.15, -2.65], [7.25, 8.25, .55]]),
  ].map(p => new T.Vector3(...p));
  const pontoVista = new T.Vector3();
  function posicionarCamera(respiro: number) {
    const centroX = publico && ratio > 1.5 ? -1.35 : -.35;
    const centroY = publico ? 3.15 : 2.98;
    camera.position.set(centroX + 5.65 + respiro, centroY + 4.65, 32);
    camera.lookAt(centroX, centroY, 0);
    camera.updateMatrixWorld();
  }
  let dimensoesPiso: { w: number; h: number; dx: number; dy: number; largura: number } | null = null;
  let recorteAnterior = "";
  const bordaEsquerda = new T.Vector3(), bordaDireita = new T.Vector3();
  function recortarPiso() {
    if (!piso || !dimensoesPiso || renderer.getContext().isContextLost()) return;
    const { w, h, dx, dy, largura } = dimensoesPiso;
    // A linha projetada acompanha a câmera e fica além do meio-fio e da calçada.
    bordaEsquerda.set(-12, 0, 8.45).project(camera);
    bordaDireita.set(12, 0, 8.45).project(camera);
    const x = dx + (bordaEsquerda.x + 1) * w / 2;
    const y = dy + (1 - bordaEsquerda.y) * h / 2;
    const inclinacao = (bordaEsquerda.y - bordaDireita.y) * h / ((bordaDireita.x - bordaEsquerda.x) * w);
    if (!Number.isFinite(inclinacao)) return;
    const esq = Math.ceil(y - x * inclinacao + 16);
    const dir = Math.ceil(y + (largura - x) * inclinacao + 16);
    const chave = esq + ":" + dir;
    if (chave === recorteAnterior) return;
    recorteAnterior = chave;
    piso.style.setProperty("--nt-via-esq", esq + "px");
    piso.style.setProperty("--nt-via-dir", dir + "px");
  }
  function limparRecorte() {
    recorteAnterior = "";
    piso?.style.removeProperty("--nt-via-esq");
    piso?.style.removeProperty("--nt-via-dir");
  }
  if (piso) canvas.addEventListener("webglcontextlost", limparRecorte);
  limpezas.push(() => { canvas.removeEventListener("webglcontextlost", limparRecorte); limparRecorte(); });
  function resize() {
    const { clientWidth:w, clientHeight:h } = host;
    if (!w || !h || encerrado) return;
    ratio = w / h;
    if (piso) {
      const recorte = piso.getBoundingClientRect();
      const cena = host.getBoundingClientRect();
      dimensoesPiso = { w, h, dx: cena.left - recorte.left, dy: cena.top - recorte.top, largura: recorte.width };
    }
    // Aproxima em monitores largos. Em recortes estreitos, o canteiro inteiro
    // determina o campo de visao, com margem para o movimento da grua e da camera.
    let meiaAbertura = (publico ? 6.75 : 5.55) / 32.7;
    for (const respiro of [-.8, 0, .8]) {
      posicionarCamera(respiro);
      for (const limite of limitesVista) {
        pontoVista.copy(limite).applyMatrix4(camera.matrixWorldInverse);
        const profundidade = -pontoVista.z;
        meiaAbertura = Math.max(meiaAbertura,
          Math.abs(pontoVista.x) / (profundidade * ratio * .94),
          Math.abs(pontoVista.y) / (profundidade * .90));
      }
    }
    camera.aspect = ratio;
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(meiaAbertura));
    camera.updateProjectionMatrix(); renderer.setSize(w,h,false); desenhar();
  }
  function desenhar() {
    posicionarCamera(reduzir ? 0 : Math.sin(t*.13)*.8);
    braco.rotation.y = -.33 + (reduzir ? .12 : Math.sin(t*.27)*.44);
    const queda=reduzir ? 1.82 : 1.77 + Math.sin(t*.70)*.91;
    const carroGrua=reduzir ? 5.1 : 4.9 + Math.sin(t*.29)*1.25;
    cabo.position.set(carroGrua,-queda/2,0); cabo.scale.y=queda; carga.position.set(carroGrua,-queda-.06,0);
    carga.rotation.z=reduzir ? 0 : Math.sin(t*.95)*.055;
    const pulso = reduzir ? .75 : .4 + 1.1 * Math.max(0, Math.sin(t*4.5));
    alertas.forEach(m=>{m.emissiveIntensity=pulso;});
    natal.forEach((m,i)=>{m.emissiveIntensity=reduzir ? .75 :.35+Math.max(0,Math.sin(t*3+i))*.95;});
    janelasNoturnas.forEach(m=>{m.emissiveIntensity=reduzir ? .8 :.7+Math.sin(t*1.4)*.19;});
    solda.visible= !reduzir && cenario.fase === "estrutura";
    soldaMat.opacity=reduzir?0: Math.pow(Math.max(0,Math.cos(t*6)),.8);
    for(let i=0;i<14;i++){
      const p=(t*2.8+i*.067)%1;
      fagulhas[i*3]=Math.sin(i*12.4)*p*.84;
      fagulhas[i*3+1]=p*(.78-p*1.04)*(1+i%3*.25);
      fagulhas[i*3+2]=Math.cos(i*12.4)*p*.41;
    }
    soldaGeo.attributes.position.needsUpdate=true;
    atmosfera.atualizar(t,reduzir);
    fase?.atualizar(t,reduzir);
    desfile?.atualizar(t,reduzir,camera);
    recortarPiso();
    renderer.render(scene,camera);
    if (import.meta.env.DEV && Math.floor(t * 4) !== ultimoPulso) {
      ultimoPulso = Math.floor(t * 4); canvas.dataset.quadroObra = String(ultimoPulso);
    }
  }
  function frame(now:number){
    if(encerrado || !visivel || document.hidden){raf=0; anterior=0; return;}
    if(anterior) t+=Math.min(.05,(now-anterior)/1000);
    anterior=now;
    if(now-ultimoFrame>=30){ultimoFrame=now; desenhar();}
    raf=requestAnimationFrame(frame);
  }
  function atualizarLoop(){
    const podeRodar = !encerrado && visivel && !document.hidden;
    if (podeRodar) {
      if (!raf) { anterior=0; raf=requestAnimationFrame(frame); }
      return;
    }
    if (raf) { cancelAnimationFrame(raf); raf=0; anterior=0; }
  }
  const obs = new ResizeObserver(resize);
  limpezas.push(() => obs.disconnect());
  obs.observe(host);
  const inter = new IntersectionObserver(([e])=>{visivel=e.isIntersecting; atualizarLoop();});
  limpezas.push(() => inter.disconnect());
  inter.observe(host);
  document.addEventListener("visibilitychange",atualizarLoop);
  limpezas.push(() => { encerrado = true; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", atualizarLoop); });
  resize(); atualizarLoop();
  return {
    canvas,
    passar(numero: number){ desfile?.passar(numero,t); desenhar(); },
    dispose: liberar,
  };
  } catch (erro) {
    liberar();
    host.replaceChildren();
    throw erro;
  }
}
