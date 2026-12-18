import * as T from "three";
import type { PoseNpc, SlugNpc } from "@/react-app/utils/centralEquipe/rotinaNpc";
import { passo3d, piso3d } from "@/react-app/utils/centralEquipe/passoEscritorio3d";
import { ANGULO_CADEIRA, caixa, estender, esfera, POSTOS_3D, tubo } from "./escritorioModelo3d";

export type Estilo = {
  pele: number; cabelo: number; manga: number; jeans: number; bota: number;
  penteado: "preso" | "curto" | "longo" | "chanel" | "topete" | "espetado";
  mangaLonga?: boolean; feminino?: boolean; oculos?: number; fones?: "cabeca" | "pescoco"; barba?: boolean; lapis?: boolean; tablet?: boolean;
};

// Mesmas pessoas da Lista (apresentacao-<slug>.webp): cabelo, roupa, botas e acessórios.
const fisionomia: Record<SlugNpc, Estilo> = {
  rodolfo: { pele:0xd9a27c,cabelo:0x2f201b,manga:0xf3f1ea,jeans:0x3f5f86,bota:0x6b4428,penteado:"topete" },
  "livia-guedes": { feminino:true,pele:0xc98d6a,cabelo:0x17161c,manga:0x3d4046,jeans:0x5a83ad,bota:0x5d3d27,penteado:"preso",mangaLonga:true,fones:"cabeca",lapis:true },
  "helena-cifra": { feminino:true,pele:0xe8b993,cabelo:0xcda56c,manga:0x26416a,jeans:0xc6a97e,bota:0x6b4428,penteado:"longo",mangaLonga:true,oculos:0x9a7650 },
  "bento-vilar": { pele:0xd8a47c,cabelo:0x121418,manga:0x1e2024,jeans:0x2a2c30,bota:0x18191c,penteado:"espetado",fones:"pescoco" },
  "tomas-nogueira": { pele:0xd39c76,cabelo:0x7c4024,manga:0x5f6c40,jeans:0x8b8058,bota:0x7a4e2c,penteado:"topete",barba:true },
  "clara-sampaio": { feminino:true,pele:0xf0c29f,cabelo:0xc8582a,manga:0xf4f2ed,jeans:0x4d75a1,bota:0x7a4e2c,penteado:"chanel",oculos:0x3b2c28,tablet:true },
};

const uniforme = 0xf2801c, reflexo = 0xe9ef4a, faixa = 0xb9bec2;
const v = (x: number, y: number, z: number) => new T.Vector3(x,y,z);
const suavizar=(x:number)=> x*x*(3-2*x);
const giro=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const limitar=(x:number,max:number)=>Math.max(-max,Math.min(max,x));

const bolaFina=new T.SphereGeometry(1,40,28);
const gauss=(a:number,b:number)=>Math.exp(-(a*a+b*b));
/** Molda um ponto da esfera unitária no formato de rosto de animação. */
function moldarCabeca(u:T.Vector3) {
  let { x, y, z } = u;
  const frente=Math.max(0,z), baixo=Math.max(0,-y);
  // Mandíbula afina para o queixo; crânio cheio em cima e atrás.
  x*=1-.32*baixo**1.4;
  z*=1-.08*baixo**2;
  const queixo=gauss(x/.3,(y+.88)/.18)*frente; y-=.05*queixo; z+=.13*queixo;
  const nuca=gauss(x/.8,(y-.05)/.7)*Math.max(0,-z); z-=.16*nuca;
  for(const lado of [-1,1]) {
    const b=gauss((x-lado*.5)/.28,(y+.36)/.24)*frente; z+=.05*b;
    const o=gauss((x-lado*.34)/.15,(y+.0)/.12)*frente; z-=.07*o;
    const arcada=gauss((x-lado*.34)/.2,(y-.17)/.07)*frente; z+=.035*arcada;
    const asa=gauss((x-lado*.1)/.06,(y+.36)/.05)*frente; z+=.05*asa; x+=lado*.01*asa;
  }
  // Nariz: ponte suave e ponta redonda, como no perfil da referência.
  const ponte=gauss(x/.075,(y+.15)/.17)*frente; z+=.13*ponte;
  const ponta=gauss(x/.11,(y+.32)/.09)*frente; z+=.3*ponta; y-=.02*ponta;
  // Boca e lábios levemente projetados, sulco entre nariz e lábio.
  const labios=gauss(x/.28,(y+.56)/.09)*frente; z+=.04*labios;
  const testa=gauss(x/.6,(y-.36)/.22)*frente; z+=.025*testa;
  return new T.Vector3(x*.185,y*.225,z*.172);
}
const cabecaForma=(()=>{
  const g=new T.SphereGeometry(1,64,48), pos=g.attributes.position, u=new T.Vector3();
  for(let k=0;k<pos.count;k++) { u.fromBufferAttribute(pos,k); const p=moldarCabeca(u); pos.setXYZ(k,p.x,p.y,p.z); }
  g.computeVertexNormals();
  return g;
})();
const suave=(a:number,b:number,x:number)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
const moldesCabelo=new Map<string,T.BufferGeometry>();
/**
 * Cabelo esculpido do mesmo molde da cabeça: cobre crânio e nuca a partir da linha de cabelo,
 * com volume e sulcos de mechas próprios de cada penteado (massa única e lisa, como nos desenhos).
 */
function cabeloMolde(penteado:string) {
  const pronto=moldesCabelo.get(penteado); if(pronto) return pronto;
  const g=new T.SphereGeometry(1,128,96), pos=g.attributes.position, u=new T.Vector3(), radial=new T.Vector3();
  const tons=new Float32Array(pos.count*3);
  const alto=penteado==="topete"||penteado==="espetado";
  const solto=penteado==="chanel"||penteado==="longo";
  const RISCA=.24;
  for(let k=0;k<pos.count;k++) {
    u.fromBufferAttribute(pos,k);
    const frente=Math.max(0,u.z), atras=Math.max(0,-u.z);
    // Vales entre mechas: estreitos e fundos, seguindo o sentido do penteado.
    // Penteados femininos: fios saem da risca lateral e descem para os lados (sulcos atravessados, não em gomos).
    const fase=penteado==="topete" ? u.x*8.5+.9*u.z+.5*Math.sin(u.z*4) : alto ? u.x*9+.4*u.z : u.z*6.5+.8*Math.abs(u.x-RISCA)+.3*Math.sin(u.y*5);
    const vale=(1-Math.abs(Math.sin(fase)))**(alto ? 4 : 6);
    let linha=-.25+.68*frente**1.3+.1*Math.abs(u.x)*frente-.45*atras**1.2+(alto ? -.04*frente+.07*vale*frente**3 : 0);
    if(!alto) linha-=.1*frente**2*suave(RISCA,-.5,u.x); // franja varrida cobrindo o canto da testa
    if(solto) linha=Math.min(linha,-.78+2.6*Math.max(0,frente-.42)); // chanel/longo descem pelas laterais e nuca
    const t=suave(0,.14,u.y-linha);
    const p=moldarCabeca(u).multiplyScalar(.9+.18*t);
    radial.copy(p).normalize();
    let d=0;
    if(penteado==="topete") {
      // Topete: massa alta sobre a testa, penteada para cima e para trás, com sulcos de mechas no sentido do penteado.
      const volume=gauss(u.x/.6,(u.y-.58)/.4)*suave(-.4,.75,u.z);
      d+=.05*volume;
      const beira=gauss(u.x/.55,(u.y-.5)/.22)*frente**2;
      p.z-=.015*beira; p.y+=(.06*beira+.075*volume)*t;
      d-=.03*vale*t*suave(-.2,.4,u.y)*(.4+volume);
    } else if(penteado==="espetado") {
      // Curto arrepiado: frente levantada em pontas largas, laterais rentes.
      const volume=gauss(u.x/.58,(u.y-.62)/.36)*suave(-.4,.5,u.z);
      const ponta=Math.abs(Math.cos(fase))**5*gauss(u.x/.6,(u.y-.6)/.3)*suave(.05,.6,u.z);
      d+=.05*volume+.035*ponta;
      p.y+=(.05*ponta+.03*volume)*t;
      d-=.02*vale*t;
    } else {
      // Penteados presos, chanel e longos: fios que descem do alto da cabeça, sulcos em leque.
      d+=.015*gauss(u.x/.8,(u.y-.7)/.4);
      d-=.012*gauss((u.x-RISCA)/.05,(u.y-.6)/.4)*suave(-.2,.4,u.z); // risca
      d-=.008*vale*t;
      if(solto) {
        // Volume que abre para baixo, arredondado nas pontas como um chanel.
        const baixo=suave(.35,-.55,u.y)*(1-suave(.4,.75,u.z));
        d+=(penteado==="chanel" ? .05 : .04)*baixo+.015*(1-frente);
      }
    }
    p.addScaledVector(radial,d*t);
    pos.setXYZ(k,p.x,p.y,p.z);
    // Tons pintados: vales escuros, cristas e faixa de brilho no alto mais claras (o material multiplica pela cor do cabelo).
    const brilho=gauss(u.x/.7,(u.y-.62)/.16)*suave(-.2,.6,u.z);
    const tom=Math.min(1,.62+.16*(1-vale)+.3*brilho*(1-vale)-.1*suave(.3,-.6,u.y)*(solto ? .3 : 1));
    tons[k*3]=tons[k*3+1]=tons[k*3+2]=tom;
  }
  g.setAttribute("color",new T.BufferAttribute(tons,3));
  g.computeVertexNormals();
  moldesCabelo.set(penteado,g);
  return g;
}
/** Calota de cima do globo ocular: pálpebra superior. */
const ABERTURA_PALPEBRA=.31;
const palpebraForma=new T.SphereGeometry(1,28,14,0,Math.PI*2,0,Math.PI*ABERTURA_PALPEBRA);
const dedoForma=new T.CapsuleGeometry(.0092,.03,4,10);
const BAIXO=new T.Vector3(0,-1,0);

/** Mão com palma, quatro dedos levemente dobrados e polegar. O eixo -Y aponta para as pontas dos dedos. */
function criarMao(pai:T.Object3D,pele:number,lado:number) {
  const mao=new T.Group(); pai.add(mao);
  const material=new T.MeshStandardMaterial({ color:pele });
  const peca=(x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{
    const m=new T.Mesh(bolaFina,material); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.castShadow=true; mao.add(m); return m;
  };
  peca(0,-.012,0,.022,.04,.037);
  for(let k=0;k<4;k++) {
    const z=-.024+k*.016, comprimento=k===0||k===3 ? .85 : 1;
    const dedo=new T.Mesh(dedoForma,material);
    dedo.position.set(-lado*.004,-.06+(k===0||k===3 ? .006 : 0),z);
    dedo.scale.set(1,comprimento,1);
    dedo.rotation.z=lado*.22; dedo.castShadow=true;
    mao.add(dedo);
  }
  const polegar=new T.Mesh(dedoForma,material);
  polegar.position.set(-lado*.016,-.022,.03); polegar.rotation.set(.75,0,lado*.5); polegar.scale.set(1.08,.85,1.08);
  polegar.castShadow=true; mao.add(polegar);
  return mao;
}
type Perfil=[number,number][];
/** Raio do perfil torneado na altura y (interpolação linear). */
function raio(perfil:Perfil,y:number) {
  for(let k=1;k<perfil.length;k++) {
    const [r0,y0]=perfil[k-1], [r1,y1]=perfil[k];
    if(y<=y1) return r0+(r1-r0)*Math.max(0,(y-y0)/(y1-y0||1));
  }
  return perfil[perfil.length-1][0];
}
/** Superfície de revolução em torno do eixo vertical; "abertura" deixa uma fenda na frente (colete aberto). */
function torneado(pai:T.Object3D,cor:number,perfil:Perfil,sx:number,sz:number,abertura=0) {
  const forma=new T.LatheGeometry(perfil.map(([r,y])=>new T.Vector2(r,y)),40,abertura,Math.PI*2-2*abertura);
  const malha=new T.Mesh(forma,new T.MeshStandardMaterial({ color:cor, side:abertura ? T.DoubleSide : T.FrontSide }));
  malha.scale.set(sx,1,sz); malha.castShadow=true; malha.receiveShadow=true;
  malha.userData.geometriaPropria=true;
  pai.add(malha);
  return malha;
}
const canoFino=new T.CylinderGeometry(.96,1,1,28);

let texturaFios: T.CanvasTexture | undefined;
/** Relevo de fios penteados (listras finas de alturas variadas), compartilhado por todos os cabelos. */
function fios() {
  if(texturaFios) return texturaFios;
  const lona=document.createElement("canvas"); lona.width=256; lona.height=64;
  const ctx=lona.getContext("2d")!;
  ctx.fillStyle="#808080"; ctx.fillRect(0,0,256,64);
  for(let x=0;x<256;x+=2) {
    const tom=90+Math.floor(Math.random()*120);
    ctx.fillStyle=`rgb(${tom},${tom},${tom})`; ctx.fillRect(x,0,1+Math.random()*2,64);
  }
  texturaFios=new T.CanvasTexture(lona);
  texturaFios.wrapS=texturaFios.wrapT=T.RepeatWrapping;
  texturaFios.repeat.set(3,1);
  return texturaFios;
}

/** Troca os materiais lisos por materiais de pele, cabelo, tecido, couro e colete, e suaviza as formas. */
function vestir(grupo:T.Group,estilo:Estilo) {
  const fisico=(cor:number,o:T.MeshPhysicalMaterialParameters)=>new T.MeshPhysicalMaterial({ color:cor, ...o });
  const claro=(cor:number,q:number)=>new T.Color(cor).lerp(new T.Color(0xffffff),q);
  const papeis=new Map<number,T.Material>();
  const papel=(cor:number,criar:()=>T.Material)=>{ if(!papeis.has(cor)) papeis.set(cor,criar()); };
  papel(estilo.pele,()=>fisico(estilo.pele,{ roughness:.48, sheen:.7, sheenRoughness:.45, sheenColor:new T.Color(0xffb49c), clearcoat:.1, clearcoatRoughness:.55 }));
  papel(estilo.cabelo,()=>fisico(estilo.cabelo,{ roughness:.45, sheen:1, sheenRoughness:.3, sheenColor:claro(estilo.cabelo,.45), clearcoat:.2, clearcoatRoughness:.4, bumpMap:fios(), bumpScale:2.2 }));
  papel(estilo.manga,()=>fisico(estilo.manga,{ roughness:.85, sheen:.6, sheenRoughness:.6, sheenColor:claro(estilo.manga,.5) }));
  papel(estilo.jeans,()=>fisico(estilo.jeans,{ roughness:.92, sheen:.5, sheenRoughness:.7, sheenColor:claro(estilo.jeans,.45) }));
  papel(estilo.bota,()=>fisico(estilo.bota,{ roughness:.42, clearcoat:.55, clearcoatRoughness:.35 }));
  papel(uniforme,()=>fisico(uniforme,{ roughness:.7, sheen:.4, sheenColor:new T.Color(0xffc080) }));
  papel(reflexo,()=>fisico(reflexo,{ roughness:.3, emissive:new T.Color(reflexo), emissiveIntensity:.12, clearcoat:.6 }));
  papel(faixa,()=>fisico(faixa,{ roughness:.22, metalness:.55 }));
  for(const cor of [0xfbf8f4,0x5a3825,0x120d10]) papel(cor,()=>fisico(cor,{ roughness:.12, clearcoat:1, clearcoatRoughness:.05 }));
  grupo.traverse(obj=>{
    if(!(obj instanceof T.Mesh)) return;
    const g=obj.geometry;
    if(g instanceof T.SphereGeometry && g.parameters.widthSegments===24) obj.geometry=bolaFina;
    if(g instanceof T.CylinderGeometry && g.parameters.radialSegments===14) obj.geometry=canoFino;
    const m=obj.material;
    if(!(m instanceof T.MeshStandardMaterial) || m instanceof T.MeshPhysicalMaterial || m.transparent) return;
    const novo=papeis.get(m.color.getHex());
    if(novo) {
      if(m.side===T.DoubleSide && novo.side!==T.DoubleSide) { obj.material=novo.clone(); obj.material.side=T.DoubleSide; }
      else obj.material=novo;
      if(obj.userData.geometriaPropria) m.dispose();
    }
    obj.castShadow=true;
  });
}

/** Pose com o ponto já no chão 3D (operários do canteiro), em vez do ponto na arte 2D da sala. */
export type Trabalho = "martelar" | "assentar" | "pa" | "amarrar" | "vibrar" | "prancheta" | "beber";
export type PosePessoa = PoseNpc & { mundo?: { x: number; z: number }; trabalho?: Trabalho };
/** Gesto de trabalho: cotovelo e mão (no espaço do tronco) e quanto o tronco inclina para a frente. */
function gestoTrabalho(tr: Trabalho, lado: number, t: number): [T.Vector3, T.Vector3, number] {
  const s = Math.sin, direito = lado === 1;
  switch (tr) {
    case "martelar": return direito ? [v(.25, .2, .14), v(.2, .27 + .14 * Math.max(0, s(t * 7)), .3), .3] : [v(-.24, .17, .12), v(-.12, .14, .3), .3];
    case "assentar": { const c = .5 + .5 * s(t * 1.6); return [v(lado * .22, .17, .16), v(lado * .14, .04 + .12 * c, .34), .5 + .12 * c]; }
    case "pa": { const c = .5 + .5 * s(t * 2.2); return [v(lado * .2, .16, .14), v(lado * .07 + (direito ? 0 : .07), .02 + .26 * c, .3 + .08 * c), .25 + .2 * (1 - c)]; }
    case "amarrar": return [v(lado * .2, .15, .16), v(lado * .05 + .015 * s(t * 12 + lado), .05 + .015 * s(t * 9), .3), .62];
    case "vibrar": return [v(lado * .22, .17, .14), v(lado * .08 + .006 * s(t * 40), .08, .3), .28];
    case "prancheta": return direito ? [v(.24, .18, .12), v(.07 + .02 * s(t * 6), .25, .25), .12] : [v(-.22, .18, .12), v(-.06, .23, .27), .12];
    case "beber": { const c = Math.min(1, Math.max(0, s(t * .9) * 1.6)); return direito ? [v(.24, .24, .16), v(.06, .3 + .2 * c, .17), -.05 * c] : [v(-.21, .02, .03), v(-.2, -.13, .06), 0]; }
  }
}

export function criarPersonagem3d(cena:T.Object3D,slug:SlugNpc) {
  const posto=POSTOS_3D[slug];
  return montarPessoa3d(cena,fisionomia[slug],posto,posto.frente+ANGULO_CADEIRA[slug]);
}

/** Operário do canteiro: o mesmo boneco detalhado da equipe, com capacete na cor da função. */
export function criarOperario3d(cena:T.Object3D,estilo:Estilo,capacete:number) {
  const pessoa=montarPessoa3d(cena,estilo,{ x:0, z:0, frente:0 },0);
  const casco=new T.Mesh(new T.SphereGeometry(.215,28,14,0,Math.PI*2,0,Math.PI/2),new T.MeshPhysicalMaterial({ color:capacete, roughness:.35, clearcoat:.6 }));
  casco.position.set(0,.06,-.005); casco.scale.set(1,.95,1.08); casco.castShadow=true; pessoa.cabeca.add(casco);
  const aba=new T.Mesh(new T.CylinderGeometry(.235,.235,.015,28),casco.material); aba.position.set(0,.065,.03); aba.scale.set(1,1,1.12); pessoa.cabeca.add(aba);
  return pessoa;
}

function montarPessoa3d(cena:T.Object3D,estilo:Estilo,posto:Readonly<{x:number;z:number;frente:number}>,repouso:number) {
  const grupo = new T.Group();
  const tronco = new T.Group();
  const cabeca = new T.Group();
  cena.add(grupo); grupo.add(tronco); tronco.add(cabeca);
  grupo.position.set(posto.x,0,posto.z);
  grupo.rotation.y=repouso;
  // Tronco torneado: quadril da calça, cinto, camisa com cintura e peito, colete aberto na frente.
  const SX=1.2, SZ=.76, abertura=.34;
  torneado(tronco,estilo.jeans,[[0,-.09],[.12,-.08],[.155,-.03],[.162,.05],[.155,.09]],SX,SZ);
  torneado(tronco,0x3a2a20,[[.158,.058],[.158,.088]],SX*1.01,SZ*1.02);
  const camisa:Perfil=[[.15,.08],[.168,.15],[.186,.28],[.178,.36],[.14,.415],[.075,.445],[.06,.46]];
  torneado(tronco,estilo.manga,[[0,.07],...camisa],SX,SZ);
  const colete:Perfil=[[.168,.075],[.18,.15],[.197,.28],[.188,.36],[.15,.405]];
  torneado(tronco,uniforme,colete,SX,SZ,abertura);
  // Faixas refletivas acompanham a curva do colete: amarelo com prata no meio.
  for(const y of [.125,.2]) {
    const r=raio(colete,y)+.003;
    torneado(tronco,reflexo,[[r,y-.024],[r,y+.024]],SX,SZ,abertura);
    torneado(tronco,faixa,[[r+.003,y-.008],[r+.003,y+.008]],SX,SZ,abertura);
  }
  // Debrum escuro: barra de baixo e bordas da abertura, como no desenho.
  const debrum=0x8a3c14;
  torneado(tronco,debrum,[[raio(colete,.075)+.004,.072],[raio(colete,.095)+.004,.092]],SX,SZ,abertura);
  for(const lado of [-1,1]) {
    const phi=lado*(abertura+.012), pontos:T.Vector3[]=[];
    for(let y=.074;y<=.4;y+=.02) { const r=raio(colete,y)+.003; pontos.push(new T.Vector3(Math.sin(phi)*r*SX,y,Math.cos(phi)*r*SZ)); }
    const borda=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pontos),24,.007,6,false),new T.MeshStandardMaterial({ color:debrum }));
    borda.userData.geometriaPropria=true; borda.castShadow=true; tronco.add(borda);
  }
  for(const lado of [-1,1]) for(const frente of [true,false]) {
    const phi=(frente ? abertura+.3 : Math.PI-.42)*lado, y=.27, r=raio(colete,y)+.005;
    const alca=caixa(tronco,reflexo,Math.sin(phi)*r*SX,y,Math.cos(phi)*r*SZ,.048,.25,.012);
    alca.rotation.y=phi; alca.rotation.x=frente ? -.12 : .12;
    const prata=caixa(tronco,faixa,Math.sin(phi)*(r+.004)*SX,y,Math.cos(phi)*(r+.004)*SZ,.018,.25,.008);
    prata.rotation.copy(alca.rotation);
  }
  if(estilo.mangaLonga && estilo.fones==="cabeca") esfera(tronco,estilo.manga,0,.405,-.075,.13,.06,.09);
  else if(estilo.penteado!=="espetado") for(const lado of [-1,1]) {
    const gola=esfera(tronco,new T.Color(estilo.manga).lerp(new T.Color(0xffffff),.08).getHex(),lado*.05,.425,.065,.05,.018,.04);
    gola.rotation.z=lado*.35;
  }
  const crachaPhi=-(abertura+.5), crachaR=raio(colete,.3)+.01;
  const cracha=caixa(tronco,0xe8e5dc,Math.sin(crachaPhi)*crachaR*SX,.31,Math.cos(crachaPhi)*crachaR*SZ,.05,.062,.008);
  cracha.rotation.y=crachaPhi;
  caixa(cracha,0x527291,0,.3,.6,.8,.25,.5);
  tubo(tronco,estilo.pele,0,.5,-.005,.055,.13,.05);
  cabeca.position.set(0,.675,.004);
  cabeca.scale.setScalar(1);
  // Cabeça esculpida numa superfície só: crânio, queixo fino, bochechas, nariz e órbitas, sem emendas.
  const rosto=new T.Mesh(cabecaForma,new T.MeshStandardMaterial({ color:estilo.pele }));
  rosto.position.set(0,-.006,.008); rosto.castShadow=true; rosto.receiveShadow=false; cabeca.add(rosto); // sem sombra própria: o nariz manchava a bochecha
  const naFace=(x:number,y:number,afastar=0)=>{
    const p=moldarCabeca(new T.Vector3(x,y,Math.sqrt(Math.max(0,1-x*x-y*y))));
    return p.add(v(0,-.006,.008+afastar));
  };
  const olhos: { peca:T.Group; iris:T.Group; palpebra:T.Group; sobrancelha:T.Mesh; lado:number }[]=[];
  const feminino=!!estilo.feminino;
  const corada=new T.MeshStandardMaterial({ color:0xf08070, roughness:.9, transparent:true, opacity:.28, depthWrite:false });
  const traco=new T.MeshStandardMaterial({ color:0x24191a });
  const corPalpebra=new T.Color(estilo.pele).lerp(new T.Color(0x9a5a44),.08).getHex();
  for(const lado of [-1,1]) {
    const orelha=esfera(cabeca,estilo.pele,lado*.176,-.045,-.005,.022,.05,.034); orelha.rotation.y=lado*.3;
    esfera(cabeca,new T.Color(estilo.pele).lerp(new T.Color(0xa0503c),.18).getHex(),lado*.188,-.045,.0,.008,.032,.02).rotation.y=lado*.3;
    const bochecha=new T.Mesh(bolaFina,corada); cabeca.add(bochecha);
    bochecha.position.copy(naFace(lado*.55,-.34,-.004)); bochecha.scale.set(.036,.022,.012); bochecha.rotation.y=lado*.5;
    // Olho: globo no fundo da órbita, íris grande com pupila e brilho, pálpebra de pele por cima e linha de cílios.
    const peca=new T.Group(); peca.position.copy(naFace(lado*.34,.0,-.033)); peca.rotation.y=lado*.12; peca.scale.setScalar(1.24); cabeca.add(peca);
    esfera(peca,0xfbf8f4,0,0,0,.046,.048,.04);
    const iris=new T.Group(); iris.position.z=.028; peca.add(iris);
    esfera(iris,0x4a2c1c,0,-.002,0,.03,.032,.014);
    esfera(iris,0x7a4a2c,0,-.008,.004,.019,.016,.011);
    esfera(iris,0x0f0b0c,0,-.002,.008,.014,.016,.008);
    esfera(iris,0xfffffe,.01,.012,.012,.007,.008,.004);
    const palpebra=new T.Group(); peca.add(palpebra);
    const casca=new T.Mesh(palpebraForma,new T.MeshStandardMaterial({ color:corPalpebra })); casca.scale.set(.05,.051,.045); palpebra.add(casca);
    const cilio=new T.Mesh(new T.TorusGeometry(.05*Math.sin(Math.PI*ABERTURA_PALPEBRA),feminino?.0065:.005,6,24,Math.PI),traco);
    cilio.rotation.x=Math.PI/2; cilio.position.y=.051*Math.cos(Math.PI*ABERTURA_PALPEBRA); cilio.scale.set(1,.9,1); palpebra.add(cilio);
    if(feminino) { const ponta=esfera(palpebra,0x24191a,lado*.042,.012,.012,.012,.004,.004); ponta.rotation.z=lado*.5; }
    palpebra.rotation.x=-.05;
    const sobrancelha=esfera(cabeca,estilo.cabelo,0,0,0,.052,.016,.018);
    sobrancelha.position.copy(naFace(lado*.36,.2,.002)); sobrancelha.rotation.set(-.25,lado*.2,-lado*.06);
    olhos.push({ peca,iris,palpebra,sobrancelha,lado });
  }
  // Boca: sorriso fino com lábio inferior.
  const boca=new T.Group(); boca.position.copy(naFace(0,-.57,.004)); cabeca.add(boca);
  const sobrancelhaY=olhos[0].sobrancelha.position.y;
  const sorriso=new T.Mesh(new T.TorusGeometry(.05,.0045,6,20,Math.PI*.42),new T.MeshStandardMaterial({ color:0x6e2a22 }));
  sorriso.rotation.z=Math.PI*1.29; sorriso.position.y=.042; sorriso.scale.set(1,.75,1); boca.add(sorriso);
  esfera(boca,new T.Color(estilo.pele).lerp(new T.Color(0xc8706a),.4).getHex(),0,-.011,-.003,.026,.008,.01);
  const corCouro=new T.Color(estilo.cabelo).lerp(new T.Color(0x6a6470),new T.Color(estilo.cabelo).getHSL({h:0,s:0,l:0}).l<.12 ? .12 : 0).multiplyScalar(1.28);
  const couro=new T.Mesh(cabeloMolde(estilo.penteado),new T.MeshPhysicalMaterial({ color:corCouro, vertexColors:true, roughness:.45, sheen:1, sheenRoughness:.3, sheenColor:new T.Color(estilo.cabelo).lerp(new T.Color(0xffffff),.45), clearcoat:.2, clearcoatRoughness:.4 }));
  couro.position.set(0,-.006,.008); couro.castShadow=true; cabeca.add(couro);
  if(estilo.penteado==="preso") {
    // Coque alto de cachos, como na Lista.
    for(const [x,y,z,r] of [[0,.29,-.04,.10],[-.06,.27,.0,.06],[.06,.275,-.07,.062],[.02,.335,-.07,.06],[-.05,.31,-.09,.055]]) esfera(cabeca,estilo.cabelo,x,y,z,r,r*.92,r);
    if(estilo.lapis) {
      const lapis=tubo(cabeca,0xf2c230,.06,.31,-.02,.011,.2); lapis.rotation.set(.3,0,-1.1);
      esfera(cabeca,0x3a2f2a,.152,.355,-.005,.011,.013,.011);
    }
  }
  if(estilo.penteado==="chanel"||estilo.penteado==="longo") {
    for(const lado of [-1,1]) {
      const comprido=estilo.penteado==="longo";
      if(comprido) for(let k=0;k<4;k++) esfera(cabeca,estilo.cabelo,lado*(.17+(k%2)*.03),-.06-k*.085,-.02-(k%2)*.04,.075,.07,.085);
    }
  }
  if(estilo.barba) {
    esfera(cabeca,estilo.cabelo,0,-.135,.095,.12,.06,.075);
    for(const lado of [-1,1]) {
      esfera(cabeca,estilo.cabelo,lado*.1,-.115,.1,.06,.05,.06);
      esfera(cabeca,estilo.cabelo,lado*.165,-.05,.05,.03,.07,.05);
    }
  }
  if(estilo.oculos!==undefined) {
    const aroGeom=new T.TorusGeometry(.052,.0065,7,20), aroMat=new T.MeshStandardMaterial({color:estilo.oculos,roughness:.5,metalness:.3});
    for(const lado of [-1,1]) {
      const aro=new T.Mesh(aroGeom,aroMat);
      cabeca.add(aro); aro.position.set(lado*.078,.018,.192);
    }
    caixa(cabeca,estilo.oculos,0,.024,.192,.05,.01,.009);
  }
  if(estilo.fones) {
    const preto=0x1c1d21;
    const arco=new T.Mesh(new T.TorusGeometry(estilo.fones==="cabeca"?.205:.12,.014,8,24,Math.PI),new T.MeshStandardMaterial({color:preto,roughness:.6}));
    if(estilo.fones==="cabeca") {
      cabeca.add(arco); arco.position.set(0,.03,-.01);
      for(const lado of [-1,1]) esfera(cabeca,preto,lado*.2,-.01,-.005,.035,.06,.055);
    } else {
      // Fones pendurados no pescoço, conchas para a frente.
      tronco.add(arco); arco.position.set(0,.42,.0); arco.rotation.x=Math.PI/2;
      for(const lado of [-1,1]) esfera(tronco,preto,lado*.1,.41,.1,.05,.058,.035).rotation.y=lado*.5;
    }
  }
  const calca = estilo.jeans;
  const pernas=[-1,1].map(lado=>({
    lado, coxa:tubo(grupo,calca,0,0,0,.08,1), joelho:esfera(grupo,calca,0,0,0,.079,.079,.079), canela:tubo(grupo,calca,0,0,0,.071,1),
    pe:esfera(grupo,estilo.bota,0,0,0,.084,.075,.14), sola:esfera(grupo,0x2a2522,0,0,0,.088,.025,.142),
    cano:tubo(grupo,estilo.bota,0,0,0,.072,.07), barra:tubo(grupo,new T.Color(estilo.jeans).lerp(new T.Color(0xffffff),.14).getHex(),0,0,0,.076,.04),
  }));
  const bracos: { lado:number; manga:T.Mesh; cotovelo:T.Mesh; pulso:T.Mesh; mao:T.Object3D; tablet?:T.Group }[]=[-1,1].map(lado=>({
    lado, manga:tubo(tronco,estilo.manga,0,0,0,.062,1), cotovelo:esfera(tronco,estilo.mangaLonga?estilo.manga:estilo.pele,0,0,0,.05,.05,.05),
    pulso:tubo(tronco,estilo.mangaLonga?estilo.manga:estilo.pele,0,0,0,estilo.mangaLonga?.052:.042,1), mao:criarMao(tronco,estilo.pele,lado),
  }));
  for(const lado of [-1,1]) esfera(tronco,estilo.manga,lado*.2,.335,0,.074,.072,.076);
  if(estilo.tablet) {
    const tablet=new T.Group(); tronco.add(tablet);
    caixa(tablet,0x22262d,0,0,0,.13,.17,.014);
    caixa(tablet,0x6fa8d8,0,0,.008,.11,.145,.004);
    bracos[0].tablet=tablet;
  }
  vestir(grupo,estilo);
  let olharGravado=0;
  // Juntas calculadas a cada quadro (pernas no espaço do grupo, braços no espaço do tronco): o modelo esculpido segue estas posições.
  const juntas={
    pernas:pernas.map(p=>({ lado:p.lado, quadril:new T.Vector3(), joelho:new T.Vector3(), tornozelo:new T.Vector3() })),
    bracos:bracos.map(b=>({ lado:b.lado, ombro:new T.Vector3(), cotovelo:new T.Vector3(), mao:new T.Vector3() })),
  };

  return {
    grupo, tronco, cabeca, juntas,
    atualizar(pose:PosePessoa|undefined, agora:number, delta:number, indice:number, camera:Readonly<T.Vector3>, soTronco=false) {
      const t=agora/1000 + indice*1.7;
      const andar=pose?.momento==="andando";
      const sentado = !pose ? 1 : ["levantando","sentando"].includes(pose.momento) ? 1-suavizar(pose.transicao ?? 1) : 0;
      const ciclo = passo3d(pose?.fase ?? 0);
      const movimento = andar ? suavizar(pose.passada ?? 1) : 0;
      const ponto = pose ? (pose.mundo ?? piso3d(pose.ponto.x,pose.ponto.y)) : posto;
      const virar = (pose?.direcao ?? repouso);
      const alvo = sentado>.01 ? virar + giro(virar,repouso)*sentado : virar;
      if(delta>0) grupo.rotation.y += giro(grupo.rotation.y,alvo) * (1-Math.exp(-delta/100));
      grupo.position.set(ponto.x+(posto.x-ponto.x)*sentado,0,ponto.z+(posto.z-ponto.z)*sentado);
      const locX = ciclo.peso * movimento;
      const hipY = .78 - .274 * sentado + ciclo.quique * movimento;
      const hipZ = -.115*sentado;
      tronco.position.set(locX,hipY,hipZ);
      const conversa=pose?.momento==="falando";
      // Personagens alternam a concentração na bancada com olhadas curtas ao redor.
      // O tronco e a cabeça compartilham a rotação, sem travar os pés nem virar um sprite para a câmera.
      const faseOlhar=(t*.153+indice*.22+.49)%1;
      const verSala=Math.sin(Math.PI*Math.max(0,Math.min(1,(faseOlhar-.11)/.76)))**2;
      const sala=Math.atan2(camera.x-grupo.position.x,camera.z-grupo.position.z);
      const cabecaEmRelacao=giro(grupo.rotation.y,sala);
      const acompanhar = conversa ? .18 : sentado*verSala*.90 + (.13*movimento);
      const direcaoDoOlhar=limitar(cabecaEmRelacao,1.72)*acompanhar;
      if(delta>0) olharGravado+=(direcaoDoOlhar-olharGravado)*(1-Math.exp(-delta/175));
      const olhar=olharGravado;
      tronco.rotation.set(.053 + .14*sentado + .08*movimento - .15*sentado*verSala,
        ciclo.ombros*movimento+olhar*.42, .019*Math.sin(t*2)+ciclo.peso*movimento);
      cabeca.rotation.set(.033 + .045*Math.sin(t*1.72) + .10*sentado - .18*sentado*verSala,
        .093*Math.sin(t*1.15)+olhar*.74, .052*Math.sin(t*1.64));
      if(soTronco)return;
      const cicloPiscar=(t+indice*.23)%3.37;
      const piscada=cicloPiscar<.16?Math.sin(Math.PI*cicloPiscar/.16)**2:0;
      for(const olho of olhos) {
        olho.palpebra.rotation.x = -.05 + 1.35*piscada;
        olho.iris.position.x=.008*limitar(olhar,1);
        olho.sobrancelha.position.y=sobrancelhaY+(conversa?.012:0)+.006*verSala*olho.lado;
      }
      boca.scale.y=conversa ? 1 + .9*(1+Math.sin(t*19)) : 1;
      for(const perna of pernas) {
        const {lado,coxa,joelho,canela,pe,sola,cano,barra}=perna;
        const passo=lado<0 ? ciclo.esquerda : ciclo.direita;
        const hip=v(lado*.10+locX,hipY,hipZ);
        const tornozelo=v(lado*.133,.09+passo.altura*movimento,.31*sentado+passo.frente*movimento);
        const joelhoAlvo=v(lado*(.125+.033*sentado),hipY- .35+.295*sentado+passo.altura*.42*movimento,
          tornozelo.z*.51 + .107 + .105*sentado);
        const j=juntas.pernas[pernas.indexOf(perna)]; j.quadril.copy(hip); j.joelho.copy(joelhoAlvo); j.tornozelo.copy(tornozelo);
        estender(coxa,hip,joelhoAlvo);
        joelho.position.copy(joelhoAlvo);
        estender(canela,joelhoAlvo,tornozelo);
        pe.position.copy(tornozelo).add(v(0,-.018,.060));
        sola.position.copy(tornozelo).add(v(0,-.065,.060));
        cano.position.copy(tornozelo).add(v(0,.01,.0)); cano.quaternion.copy(canela.quaternion);
        barra.position.copy(tornozelo).add(v(0,.075,0)).lerp(joelhoAlvo,.12); barra.quaternion.copy(canela.quaternion);
        pe.rotation.x = -.7 * passo.altura * movimento;
      }
      // Braços como pêndulo a partir do ombro: balançam em oposição à perna do mesmo lado,
      // o antebraço dobra mais na ida para a frente, e as poses sentado/falando entram por mistura suave.
      const falar=conversa ? .5+.5*Math.sin(t*2.2) : 0;
      const trabalho = pose?.trabalho && !andar && sentado<.01 ? pose.trabalho : undefined;
      if(trabalho) tronco.rotation.x += gestoTrabalho(trabalho,1,t)[2];
      for(const braco of bracos) {
        const {lado,manga,cotovelo,pulso,mao}=braco;
        const passo=lado<0 ? ciclo.esquerda : ciclo.direita;
        const frente=-(passo.frente/.29)*.42*movimento + .03*Math.sin(t*1.3+lado);
        const abrir=.09+.05*movimento;
        const ombro=v(lado*.206,.33,.002);
        const d1=v(lado*Math.sin(abrir),-Math.cos(frente)*Math.cos(abrir),Math.sin(frente)*Math.cos(abrir));
        const dobra=.2+.55*Math.max(0,frente)+.12*movimento;
        const d2=v(lado*Math.sin(abrir*.4),-Math.cos(frente+dobra),Math.sin(frente+dobra));
        const cot=ombro.clone().addScaledVector(d1,.18);
        const m=cot.clone().addScaledVector(d2,.17);
        if(braco.tablet) {
          // Clara segura o tablet junto ao peito enquanto anda ou conversa.
          cot.lerp(v(-.2,.15,.07),.85); m.lerp(v(-.11,.21,.21),.85);
        }
        const digitar=(1-verSala*.87)*(.011*Math.sin(t*13+lado*2)+.005*Math.sin(t*23+lado*2));
        cot.lerp(v(lado*.222,.172,.125),sentado);
        m.lerp(v(lado*.188,.197+digitar,.304),sentado);
        const g=lado===1 ? falar*(1-sentado) : falar*.3*(1-sentado);
        cot.lerp(v(lado*.25,.17,.12),g);
        m.lerp(v(lado*.21,.31+.04*Math.sin(t*5),.3),g);
        if(trabalho) { const [c2,m2]=gestoTrabalho(trabalho,lado,t); cot.copy(c2); m.copy(m2); }
        const jb=juntas.bracos[bracos.indexOf(braco)]; jb.ombro.copy(ombro); jb.cotovelo.copy(cot); jb.mao.copy(m);
        estender(manga,ombro,cot);
        cotovelo.position.copy(cot);
        estender(pulso,cot,m);
        mao.position.copy(m);
        mao.quaternion.setFromUnitVectors(BAIXO,m.clone().sub(cot).normalize());
        if(braco.tablet) {
          braco.tablet.visible=sentado<.5;
          braco.tablet.position.copy(m).add(v(.05,.05,.03));
          braco.tablet.rotation.set(-.5,.35,0);
        }
      }
    },
  };
}
