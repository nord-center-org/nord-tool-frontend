import * as T from "three";
import { montarCanteiro } from "./canteiroObra3d";
import { montarOperarios } from "./operarios3d";
import { montarMaquinas } from "./maquinasObra3d";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { montarAtoNpc, NOMES_NPC, type SlugNpc } from "@/react-app/utils/centralEquipe/rotinaNpc";
import { piso3d } from "@/react-app/utils/centralEquipe/passoEscritorio3d";

const cubo = new T.BoxGeometry(1, 1, 1);
const borda = new RoundedBoxGeometry(1,1,1,2,.09);
const bola = new T.SphereGeometry(1, 24, 16);
const cilindro = new T.CylinderGeometry(.96, 1, 1, 14);
const geometriaCone = new T.CylinderGeometry(.038,.122,.32,18);
const materiais = new Map<T.ColorRepresentation, T.MeshStandardMaterial>();
export const UP = new T.Vector3(0,1,0);
export const azimute = (x: number, z: number) => Math.atan2(x, z);
export type Vista = { x: number; z: number; frente: number };

function material(cor: T.ColorRepresentation) {
  let mat = materiais.get(cor);
  if (!mat) { mat = new T.MeshStandardMaterial({ color: cor, roughness: .84 }); materiais.set(cor, mat); }
  return mat;
}

function malha(pai: T.Object3D, forma: T.BufferGeometry, cor: T.ColorRepresentation, x: number, y: number, z: number, sx: number, sy: number, sz: number) {
  const m = new T.Mesh(forma, material(cor));
  pai.add(m);
  m.position.set(x,y,z);
  m.scale.set(sx,sy,sz);
  if (forma !== cubo) m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function caixa(pai: T.Object3D, cor: T.ColorRepresentation, x: number, y: number, z: number, sx: number, sy: number, sz: number) {
  return malha(pai, cubo, cor, x, y, z, sx, sy, sz);
}

function arredondar(pai: T.Object3D, cor: T.ColorRepresentation, x: number, y: number, z: number, sx: number, sy: number, sz: number) {
  return malha(pai, borda, cor, x, y, z, sx, sy, sz);
}

export function esfera(pai: T.Object3D, cor: T.ColorRepresentation, x: number, y: number, z: number, sx: number, sy: number, sz: number) {
  return malha(pai, bola, cor, x, y, z, sx, sy, sz);
}

export function tubo(pai: T.Object3D, cor: T.ColorRepresentation, x: number, y: number, z: number, sx: number, sy: number, sz = sx) {
  return malha(pai, cilindro, cor, x, y, z, sx, sy, sz);
}

export function estender(segmento: T.Mesh, a: T.Vector3, b: T.Vector3) {
  const eixo = b.clone().sub(a);
  segmento.position.copy(a).lerp(b, .5);
  segmento.scale.y = eixo.length() + .04;
  segmento.quaternion.setFromUnitVectors(UP, eixo.normalize());
}

export const POSTOS_3D = Object.fromEntries(NOMES_NPC.map(slug => {
  const [a,b] = montarAtoNpc(slug,.95,[]).pontos.map(p => piso3d(p.x,p.y));
  return [slug, { ...a, frente: azimute(a.x-b.x, a.z-b.z) }];
})) as Record<SlugNpc, Vista>;
// Cadeiras quase retas: a sala é organizada, só uma folga natural de quem levantou.
export const ANGULO_CADEIRA:Readonly<Record<SlugNpc,number>> = {
  rodolfo:.06, "livia-guedes":-.04, "helena-cifra":.03, "bento-vilar":-.05, "tomas-nogueira":.04, "clara-sampaio":-.03,
};

const inox = 0x273443, papel = 0xf2efdf, vidro = 0x91c2da, madeira = 0xc8874e;

function lona(w:number,h:number,pintar:(ctx:CanvasRenderingContext2D)=>void) {
  const c=document.createElement("canvas"); c.width=w; c.height=h;
  const ctx=c.getContext("2d"); if(ctx) pintar(ctx);
  const textura=new T.CanvasTexture(c);
  textura.colorSpace=T.SRGBColorSpace; textura.anisotropy=4;
  return textura;
}

function veios() {
  return lona(512,128,ctx=>{
    ctx.fillStyle="#ebe2d5";ctx.fillRect(0,0,512,128);
    let seed=42;
    const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<340;i++) {
      const y=r()*128, x=r()*520-50, len=18+r()*400, rumo=r()*8-4;
      ctx.beginPath(); ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+len*.30,y+rumo,x+len*.67,y-rumo*.6,x+len,y+rumo*.32);
      ctx.lineWidth=.2 + r()*1.8;
      ctx.strokeStyle=i%7===0 ? "rgba(255,250,232,.32)" : `rgba(113,78,44,${.034+r()*.112})`;
      ctx.stroke();
    }
    for(const [x,y] of [[135,56],[409,94]]) {
      for(let n=0;n<8;n++) {
        ctx.beginPath(); ctx.ellipse(x,y,4+n*4,1.5+n*.66,.026,0,Math.PI*2);
        ctx.lineWidth=.8;ctx.strokeStyle=`rgba(111,68,39,${.18-n*.015})`;ctx.stroke();
      }
    }
  });
}

function blueprint() {
  return lona(448,288,ctx=>{
    ctx.fillStyle="#245891";ctx.fillRect(0,0,448,288);
    ctx.lineWidth=1;ctx.strokeStyle="#537aab";
    for(let x=0;x<448;x+=14){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,288);ctx.stroke();}
    for(let y=0;y<288;y+=14){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(448,y);ctx.stroke();}
    ctx.strokeStyle="#c2e2ff";ctx.lineWidth=2;
    const reta=(...n:number[])=>{ctx.beginPath();ctx.moveTo(n[0],n[1]);for(let i=2;i<n.length;i+=2)ctx.lineTo(n[i],n[i+1]);ctx.stroke();};
    ctx.strokeRect(26,25,396,230);ctx.strokeRect(76,61,258,151);
    reta(76,117,166,117,166,62);reta(211,62,211,169,334,169);reta(114,118,114,212);reta(266,169,266,212);
    ctx.strokeRect(338,216,83,39);reta(111,47,303,47);reta(62,77,62,202);
    for(const [x,y] of [[106,118],[211,105],[266,169]]){ctx.beginPath();ctx.arc(x,y,16,0,Math.PI*.5);ctx.stroke();}
    ctx.fillStyle="#d8ebff";ctx.font="11px monospace";ctx.fillText("NORD / ESTUDO A-01",85,236);
  });
}

function tampoTexturizado(m:T.Mesh,textura:T.Texture,cache:Map<number,T.MeshStandardMaterial>,cor:number) {
  let mat=cache.get(cor);
  if (!mat) { mat=new T.MeshStandardMaterial({color:cor,map:textura,roughness:.67}); cache.set(cor,mat); }
  m.material=mat;
}

function notebook(p: T.Object3D,x:number,z:number) {
  const base = arredondar(p, 0x9fa9b2,x,.94,z,.47,.04,.34);
  base.castShadow = true;
  const monitor = new T.Group();
  monitor.position.set(x,.96,z+.15); monitor.rotation.x = .16; p.add(monitor);
  arredondar(monitor,inox,0,.165,0,.47,.33,.03);
  caixa(monitor,0x22405d,0,.165,-.018,.426,.284,.01);
  caixa(monitor,0x4683ad,0,.250,-.024,.394,.034,.006);
  caixa(monitor,0x4d899e,-.127,.152,-.024,.112,.146,.006);
  caixa(monitor,0x8ec0c7,.065,.192,-.025,.19,.014,.006);
  caixa(monitor,0x5aaabc,.034,.154,-.025,.129,.007,.006);
  caixa(monitor,0xbca577,.053,.128,-.025,.166,.007,.006);
  caixa(monitor,0x517e9b,.023,.104,-.025,.112,.007,.006);
  caixa(p,0x525e62,x,.965,z-.05,.33,.01,.13);
}

function cadeira(p: T.Object3D, giro:number) {
  const pivo=new T.Group();p.add(pivo);pivo.rotation.y=giro;
  const cadeira = new T.Group();
  cadeira.position.z = -.15;
  pivo.add(cadeira);
  tubo(cadeira,inox,0,.24,0,.075,.42);
  arredondar(cadeira,0x394451,0,.48,0,.58,.115,.47);
  arredondar(cadeira,0x64707d,0,.695,-.21,.53,.46,.103).rotation.x = -.10;
  arredondar(cadeira,0x384453,0,.696,-.147,.485,.43,.061).rotation.x = -.10;
  for (const lado of [-1,1]) {
    caixa(cadeira,inox,lado*.265,.50,-.02,.045,.24,.31);
    caixa(cadeira,0x465c72,lado*.26,.62,-.02,.065,.055,.30);
  }
  for (let i=0;i<5;i++) {
    const a = Math.PI*2*i/5;
    const raio = .25;
    const b = caixa(cadeira,inox,Math.sin(a)*raio*.5,.105,Math.cos(a)*raio*.5,.045,.036,raio);
    b.rotation.y = a;
    const roda=esfera(cadeira,inox,Math.sin(a)*raio,.06,Math.cos(a)*raio,.052,.055,.035);
    roda.rotation.y=a;
  }
}

function plantas(p:T.Object3D,x:number,z:number,t=.75,y=0) {
  const plant=new T.Group(); plant.position.set(x,y,z); plant.scale.setScalar(t); p.add(plant);
  tubo(plant,0xb77b57,0,.21,0,.20,.42);
  tubo(plant,0xd49f78,0,.408,0,.205,.043);
  tubo(plant,0x463a27,0,.43,0,.17,.03);
  const fern = x < -4;
  for(let i=0;i<11;i++) {
    const a=2.399*i;
    const cor=[0x246045,0x367c46,0x6c943b,0x3b7938,0x588746][i%5];
    const d=.105+i*.011, h=.49+i*.045;
    const folha=new T.Group(); plant.add(folha);
    folha.position.set(Math.sin(a)*d,h,Math.cos(a)*d);
    folha.rotation.set(.55*Math.cos(a),a,-.65*Math.sin(a));
    esfera(folha,cor,0,0,0,fern?.061:.071,.236,.024);
    esfera(folha,0x92a841,0,.005,.020,.009,.157,.006);
    if(fern) for(let j=0;j<3;j++) for(const lado of [-1,1]) {
      esfera(folha,cor,lado*(.057-j*.014),-.075+j*.080,0,.060-j*.011,.047,.018).rotation.z=-lado*.46;
    }
  }
}

function montarPosto(p:T.Object3D,slug:SlugNpc,textura:T.Texture,wood:Map<number,T.MeshStandardMaterial>) {
  const {x,z,frente} = POSTOS_3D[slug];
  const grupo = new T.Group(); grupo.position.set(x,0,z); grupo.rotation.y=frente; p.add(grupo);
  // Mesas na escala dos armários e da copa: tampo de ~1,7 m (Rodolfo ~2,1 m) por 80 cm.
  const largo=slug==="rodolfo"?2.06:1.66;
  const topo=arredondar(grupo,madeira,0,.87,.87,largo,.115,.80);
  tampoTexturizado(topo,textura,wood,madeira);
  topo.castShadow=true;
  caixa(grupo,0xdeab75,0,.876,.464,largo,.09,.023);
  for(const s of [-1,1]) caixa(grupo,inox,s*(largo*.42),.41,.87,.062,.83,.58);
  const posGaveta=(slug==="rodolfo" ? 1 : -1)*(largo*.355);
  arredondar(grupo,inox,posGaveta,.386,.865,.30,.763,.46);
  for(let i=0;i<3;i++) {
    const gaveta=arredondar(grupo,madeira,posGaveta,.15+i*.225,.621,.272,.202,.045);
    tampoTexturizado(gaveta,textura,wood,i%2 ? 0xa87544 : 0xb27d4d);
    arredondar(grupo,0x2f383f,posGaveta,.16+i*.225,.589,.074,.024,.021);
  }
  cadeira(grupo,ANGULO_CADEIRA[slug]);
  notebook(grupo,slug==="rodolfo" ? -.31 : .07,.82);
  if(slug==="rodolfo") {
    notebook(grupo,.30,.84);
    const casco=esfera(grupo,0xf0bc2b,.716,1.009,.945,.125,.106,.146);
    casco.castShadow=true;
    esfera(grupo,0xffca2c,.716,.964,.927,.141,.017,.178);
  }
  else {
    caixa(grupo,papel,-.43,.94,.75,.27,.018,.34).rotation.y=.17;
    tubo(grupo,0xc9a793,.49,1.005,1.02,.050,.14);
    tubo(grupo,0x572f1d,.49,1.078,1.02,.042,.01);
  }
  if (slug==="livia-guedes" || slug==="helena-cifra") {
    for (let i=0;i<2;i++) {
      const plano=tubo(grupo,0xf2eee5,-.40+i*.095,.963,1.032,.038,.354);
      plano.rotation.set(.07, .10, Math.PI/2);
      const ponta=tubo(grupo,0xd0bfa4,-.567+i*.095,.963,1.032,.026,.006);
      ponta.rotation.z=Math.PI/2;
    }
    caixa(grupo,0xc77938,.409,.94,.567,.164,.026,.127).rotation.y=.12;
  }
  if (slug==="clara-sampaio") {
    caixa(grupo,inox,-.40,.955,.58,.265,.030,.175).rotation.y=.17;
    caixa(grupo,0x637f96,-.40,.972,.58,.232,.009,.143).rotation.y=.17;
  }
  if(slug === "bento-vilar" || slug === "tomas-nogueira") {
    arredondar(grupo,0x365e7a,-.414,.954,.992,.31,.042,.219).rotation.y=.08;
    arredondar(grupo,0xc9a46c,-.419,.98,.996,.29,.015,.195).rotation.y=.08;
    arredondar(grupo,0x7c4c34,.436,.966,.588,.245,.028,.120).rotation.y=-.15;
  }
}

/** Tapete de lã com borda e listras, pintado numa lona; redondo ou retangular, rente ao piso. */
function tapete(cena:T.Object3D,x:number,z:number,largura:number,fundo:number,base:string,borda:string,redondo=false) {
  const textura=lona(256,256,ctx=>{
    ctx.fillStyle=borda; ctx.fillRect(0,0,256,256);
    ctx.fillStyle=base;
    if(redondo){ ctx.beginPath(); ctx.arc(128,128,112,0,Math.PI*2); ctx.fill(); }
    else ctx.fillRect(18,18,220,220);
    ctx.strokeStyle="rgba(255,248,232,.55)"; ctx.lineWidth=5;
    if(redondo) for(const r of [92,60]){ ctx.beginPath(); ctx.arc(128,128,r,0,Math.PI*2); ctx.stroke(); }
    else { ctx.strokeRect(34,34,188,188); ctx.strokeRect(54,54,148,148); }
    for(let i=0;i<1400;i++){ ctx.fillStyle=i%2?"rgba(0,0,0,.05)":"rgba(255,255,255,.05)"; ctx.fillRect((i*67)%256,(i*29)%256,2,2); }
  });
  const forma=redondo ? new T.CircleGeometry(.5,48) : new T.PlaneGeometry(1,1);
  const malha=new T.Mesh(forma,new T.MeshStandardMaterial({map:textura,roughness:1,transparent:redondo,alphaTest:redondo?.5:0}));
  malha.rotation.x=-Math.PI/2; malha.position.set(x,.008,z); malha.scale.set(largura,fundo,1);
  malha.receiveShadow=true; cena.add(malha);
  return malha;
}

/** Quadro com as fotos da equipe: as artes dos seis integrantes num mural de cortiça com moldura. */
function fotosEquipe() {
  const c=document.createElement("canvas"); c.width=512; c.height=320;
  const ctx=c.getContext("2d");
  const textura=new T.CanvasTexture(c); textura.colorSpace=T.SRGBColorSpace; textura.anisotropy=4;
  if(!ctx) return textura;
  ctx.fillStyle="#c9a476"; ctx.fillRect(0,0,512,320);
  for(let i=0;i<900;i++){ ctx.fillStyle=i%2?"rgba(120,80,40,.18)":"rgba(255,235,200,.16)"; ctx.fillRect((i*97)%512,(i*53)%320,2,2); }
  ctx.fillStyle="#2a3440"; ctx.font="bold 22px sans-serif"; ctx.textAlign="center"; ctx.fillText("NOSSA EQUIPE",256,34);
  NOMES_NPC.forEach((slug,i)=>{
    const x=24+(i%3)*162, y=52+Math.floor(i/3)*130, giro=((i*37)%7-3)*.012;
    ctx.save(); ctx.translate(x+70,y+60); ctx.rotate(giro);
    ctx.fillStyle="rgba(0,0,0,.25)"; ctx.fillRect(-66,-54,140,120);
    ctx.fillStyle="#fbf8f0"; ctx.fillRect(-70,-58,140,120);
    ctx.fillStyle="#dfe9ef"; ctx.fillRect(-62,-50,124,92);
    ctx.fillStyle="#d64545"; ctx.beginPath(); ctx.arc(0,-56,5,0,Math.PI*2); ctx.fill();
    ctx.restore();
    const img=new Image();
    img.onload=()=>{ ctx.save(); ctx.translate(x+70,y+60); ctx.rotate(giro); ctx.drawImage(img,-46,-50,92,92); ctx.restore(); textura.needsUpdate=true; };
    img.src=`/assets/team/${slug}.webp`;
  });
  return textura;
}

/**
 * Engenharia organizada: armários, mural da equipe, porta para o canteiro, estante dos capacetes e copa com
 * cafeteira na parede do fundo; impressora no canto da frente.
 */
function decorarEngenharia(cena:T.Scene, fundos:T.Object3D, zParede:number, tabuaMapa:T.Texture, tabuas:Map<number,T.MeshStandardMaterial>) {
  const naParede=(x:number,y:number,dz:number)=>{ const g=new T.Group(); g.position.set(x,y,zParede+dz); cena.add(g); fundos.attach(g); return g; };
  // Armários de aço (duas colunas de três portas) com etiquetas.
  const armarios=naParede(-.85,0,.42);
  for(let i=0;i<4;i++) {
    const x=-.54+i*.36;
    arredondar(armarios,0x6f8597,x,.93,0,.35,1.86,.5);
    for(let j=0;j<3;j++) {
      caixa(armarios,0x8aa0b1,x,.34+j*.6,.255,.31,.55,.01);
      caixa(armarios,0x2b3540,x+.11,.44+j*.6,.265,.022,.12,.02);
      caixa(armarios,papel,x-.06,.52+j*.6,.262,.1,.05,.005);
      for(let k=0;k<3;k++) caixa(armarios,0x58697a,x,.5+j*.6+k*.03,.262,.18,.008,.004);
    }
  }
  for(let i=0;i<5;i++) caixa(armarios,[0x3a6ea5,0xd9a13b,0x5c8f52,0xb04a3a,0x7d6aa8][i],-.55+i*.09,1.99,0,.075,.26,.3);
  // Mural com as fotos da equipe.
  const mural=naParede(.55,1.62,.2);
  caixa(mural,0x5a3b25,0,0,0,1.06,.7,.05);
  const foto=caixa(mural,0xffffff,0,0,.03,.98,.62,.01);
  const mapaFotos=fotosEquipe(); cena.userData.texturasEscritorio.push(mapaFotos);
  foto.material=new T.MeshStandardMaterial({map:mapaFotos,roughness:.9});
  // Porta de saída para o canteiro: batente, folha de madeira, visor, maçaneta e placa.
  const porta=naParede(1.75,0,.12);
  caixa(porta,0x2c3640,0,1.08,0,1.12,2.2,.12);
  const folha=arredondar(porta,madeira,0,1.04,.06,.96,2.06,.06);
  tampoTexturizado(folha,tabuaMapa,tabuas,0xb5763f);
  caixa(porta,vidro,0,1.62,.095,.36,.5,.01);
  esfera(porta,0xd8d2c4,.36,1.0,.11,.04,.04,.04);
  caixa(porta,0xd8d2c4,.3,1.0,.12,.14,.025,.025);
  caixa(porta,0x2f8f4e,0,2.32,.08,.46,.16,.02);
  caixa(porta,0xffffff,0,2.32,.092,.36,.05,.005);
  // Relógio acima da porta.
  const relogio=naParede(1.75,2.58,.16);
  tubo(relogio,0x2c3640,0,0,0,.16,.04).rotation.x=Math.PI/2;
  tubo(relogio,0xf6f2e8,0,0,.022,.14,.01).rotation.x=Math.PI/2;
  caixa(relogio,0x222222,0,.04,.03,.012,.09,.006); caixa(relogio,0x222222,.03,0,.03,.07,.012,.006);
  // Extintor ao lado da porta.
  const extintor=naParede(1.02,0,.25);
  arredondar(extintor,0x913836,0,.42,0,.16,.5,.16);
  arredondar(extintor,0x313740,0,.69,0,.126,.065,.092);
  arredondar(extintor,0xf8eedf,0,.44,.085,.105,.14,.02);
  caixa(extintor,0xd23b2f,0,1.05,-.1,.22,.3,.01);
  // Estante dos capacetes, coletes nos ganchos e botas embaixo.
  const estante=naParede(2.95,0,.3);
  for(const lado of [-1,1]) caixa(estante,0x45505b,lado*.55,.9,0,.05,1.8,.36);
  for(let n=0;n<3;n++) {
    caixa(estante,0x9aa7b2,0,.5+n*.5,0,1.1,.035,.36);
    for(let i=0;i<4;i++) {
      const cor=[0xf2c230,0xf7f4ec,0xf2c230,0x3a7bd5,0xf7f4ec,0xe36b2c][(n*4+i)%6];
      const x=-.39+i*.26;
      esfera(estante,cor,x,.585+n*.5,0,.11,.085,.125);
      esfera(estante,cor,x,.54+n*.5,.03,.125,.012,.15);
    }
  }
  caixa(estante,0xf2c230,0,1.84,0,1.0,.07,.04);
  for(let i=0;i<3;i++) {
    caixa(estante,0x3a3f45,-.3+i*.3,.12,.04,.12,.22,.24);
    caixa(estante,0x3a3f45,-.3+i*.3,.05,.12,.12,.08,.14);
  }
  // Copa: balcão com pia, cafeteira, xícaras, armário aéreo, geladeira (o bebedouro fica na parede da direita).
  const copa=naParede(4.45,0,.38);
  const balcao=arredondar(copa,0xdcd6cb,-.15,.45,0,1.8,.9,.6);
  balcao.castShadow=true;
  for(let i=0;i<4;i++) {
    caixa(copa,0xc9c1b3,-.95+i*.45+.075,.42,.305,.4,.7,.01);
    caixa(copa,0x5d666e,-.95+i*.45+.075,.72,.315,.12,.02,.02);
  }
  const tampoCopa=caixa(copa,0x4b4f52,-.15,.92,0,1.86,.05,.64);
  tampoCopa.castShadow=true;
  caixa(copa,0x9aa4ab,.45,.95,0,.44,.02,.34);
  caixa(copa,0x7c868d,.45,.955,0,.38,.012,.28);
  tubo(copa,0xc2c9ce,.45,1.1,-.17,.02,.3);
  const bico=tubo(copa,0xc2c9ce,.45,1.24,-.08,.018,.18); bico.rotation.x=Math.PI/2;
  // Cafeteira: corpo preto, jarra de vidro com café, botão aceso.
  arredondar(copa,0x1f2328,-.55,1.14,-.05,.3,.4,.28);
  arredondar(copa,0x1f2328,-.55,1.33,-.0,.3,.06,.34);
  tubo(copa,0x6b3d1f,-.55,1.01,.06,.085,.1);
  tubo(copa,vidro,-.55,1.04,.06,.1,.17);
  esfera(copa,0x45d36b,-.44,1.2,.1,.015,.015,.01);
  for(let i=0;i<4;i++) {
    tubo(copa,[0xf5f1e8,0xd64545,0x3a7bd5,0xf2c230][i],-.15+i*.1,1.0,.18,.035,.07);
  }
  tubo(copa,0xc9a46c,-1.02,1.02,.1,.07,.15);
  caixa(copa,0x3c3f42,-1.02,1.11,.1,.05,.03,.03);
  for(let i=0;i<3;i++) {
    caixa(copa,0xe7e1d6,-.75+i*.6,1.95,-.08,.56,.62,.36);
    caixa(copa,0x5d666e,-.55+i*.6,1.72,.105,.12,.02,.02);
  }
  arredondar(copa,0xeef1f2,1.12,.82,0,.62,1.64,.62);
  caixa(copa,0xc7ccd0,1.12,1.18,.315,.58,.01,.01);
  caixa(copa,0x8e979e,.88,1.4,.32,.03,.3,.03); caixa(copa,0x8e979e,.88,.7,.32,.03,.4,.03);
  // Bebedouro na parede da direita, livre da estante dos capacetes e do caminho das mesas.
  const galao=new T.Group(); galao.position.set(5.22,0,-3.55); galao.rotation.y=-Math.PI/2; cena.add(galao);
  arredondar(galao,0xdcdedb,0,.50,0,.42,1.0,.4);
  caixa(galao,0x54606a,0,.71,.205,.18,.14,.02);
  tubo(galao,0x548aaa,0,1.2,0,.15,.38);
  // Impressora multifuncional no canto da frente, sobre um gabinete com papel.
  const impressora=new T.Group(); impressora.position.set(5.0,0,4.05); impressora.rotation.y=-Math.PI*.75; cena.add(impressora);
  arredondar(impressora,0x5d666e,0,.36,0,.7,.72,.55);
  for(let i=0;i<2;i++) caixa(impressora,0x7c868d,0,.2+i*.3,.28,.6,.24,.01);
  arredondar(impressora,0xe9ebec,0,.92,0,.62,.4,.5);
  caixa(impressora,0x2b3540,0,1.06,.18,.5,.06,.16);
  caixa(impressora,0xd4d8db,0,1.14,-.02,.56,.05,.42);
  caixa(impressora,papel,0,.86,.28,.4,.015,.18);
  caixa(impressora,0x2d6ea8,.18,1.08,.255,.12,.05,.01);
  esfera(impressora,0x45d36b,.27,1.08,.26,.012,.012,.01);
}

function parede(cena:T.Object3D, sentido:"x"|"z", pos:number, centro:number, largura:number, janela:boolean) {
  const parede = new T.Group(); cena.add(parede);
  if(sentido==="x") { parede.position.set(pos,0,centro); parede.rotation.y=Math.PI/2; }
  else parede.position.set(centro,0,pos);
  arredondar(parede,inox,0,.13,0,largura,.26,.16);
  arredondar(parede,0x273745,0,2.81,0,largura,.16,.20);
  caixa(parede,0x668192,0,2.885,.019,largura,.04,.192);
  if(janela) {
    const glass = new T.MeshPhysicalMaterial({color:vidro, roughness:.16, metalness:.12, transparent:true, opacity:.14, depthWrite:false, side:T.DoubleSide});
    for(let i=0;i<5;i++) {
      const u=largura/5;
      const a=-largura/2+u/2 + i*u;
      arredondar(parede,0x3c4951,a-u/2,.3+1.24,0,.074,2.49,.10);
      caixa(parede,0x8e7662,a-u/2,.3+1.24,-.055,.023,2.49,.025);
      const painel = new T.Mesh(cubo,glass);
      parede.add(painel); painel.position.set(a,1.56,0); painel.scale.set(u-.08,2.45,.038);
    }
    const batente=arredondar(parede,0x31353b,.02,1.54,0,.085,2.49,.112);
    batente.castShadow=true;
    for(const lateral of [-1,1]) {
      arredondar(parede,0xc19362,lateral*.10,1.46,-.058,.041,.31,.051);
      arredondar(parede,0x705744,lateral*.10,1.45,-.030,.06,.42,.022);
    }
  } else {
    caixa(parede,0x40516c,0,1.57,0,largura,2.46,.11);
    for(let i=0;i<Math.ceil(largura/.32);i++) {
      const x=i*.32-largura/2+.1;
      arredondar(parede,0x63748a,x,1.57,.07,.093,2.45,.085);
      caixa(parede,0x718395,x+.042,1.57,.07,.021,2.45,.032);
    }
  }
  for(const lado of [-1,1]) {
    arredondar(parede,inox,lado*largura/2,1.5,0,.18,2.82,.18);
    arredondar(parede,0x85909c,lado*largura/2,2.815,0,.25,.25,.27);
    tubo(parede,0x2c3740,lado*largura/2,2.945,0,.064,.015,.062);
  }
  return parede;
}

export function montarEscritorio3d(cena:T.Scene) {
  // Céu e névoa na mesma cor: o horizonte não tem emenda.
  cena.background = new T.Color(0xdcd6c8);
  cena.fog = new T.Fog(0xdcd6c8, 60, 240);
  // Cúpula do céu dentro da névoa: passa pelo mesmo tom de cor do chão distante, sem faixa no horizonte.
  const ceu=new T.Mesh(new T.SphereGeometry(600,32,16),new T.MeshBasicMaterial({ color:0xdcd6c8, side:T.BackSide, fog:true }));
  cena.add(ceu);
  const x = -.02, z = -.82, w = 11.35, d = 11.04;
  const tabuaMapa=veios(), tabuas=new Map<number,T.MeshStandardMaterial>();
  const entorno=lona(512,512,ctx=>{
    const clima=ctx.createLinearGradient(30,180,490,350);
    clima.addColorStop(0,"#b7c6c7");clima.addColorStop(.33,"#d4b18b");
    clima.addColorStop(.49,"#ead2a8");clima.addColorStop(.62,"#c4a582");clima.addColorStop(1,"#87939c");
    ctx.fillStyle=clima;ctx.fillRect(0,0,512,512);
    const sol=ctx.createRadialGradient(208,318,4,208,318,127);
    sol.addColorStop(0,"rgba(255,228,176,.65)");sol.addColorStop(1,"rgba(255,228,176,0)");
    ctx.fillStyle=sol;ctx.fillRect(0,0,512,512);
  });
  cena.userData.texturasEscritorio=[tabuaMapa,entorno];
  // Terreno sem fim: plano enorme que some na névoa da mesma cor do céu, sem borda visível ao afastar.
  const cascalho=lona(256,256,ctx=>{
    ctx.fillStyle="#cdb796";ctx.fillRect(0,0,256,256);
    for(let i=0;i<2600;i++) {
      const t=Math.random();
      ctx.fillStyle=t<.5?"rgba(120,98,70,.16)":t<.8?"rgba(255,244,220,.18)":"rgba(90,80,70,.12)";
      ctx.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2.4,1+Math.random()*2.4);
    }
  });
  cascalho.wrapS=cascalho.wrapT=T.RepeatWrapping;
  cascalho.repeat.set(160,160);
  const terreno=new T.Mesh(new T.PlaneGeometry(1600,1600),new T.MeshStandardMaterial({ color:0xf1e4cf, map:cascalho, roughness:1 }));
  terreno.rotation.x=-Math.PI/2;terreno.position.y=-.72;terreno.receiveShadow=true;
  cena.add(terreno);
  const patio=new T.Mesh(new T.CircleGeometry(26,64),new T.MeshStandardMaterial({ map:entorno, color:0xf4e5d4, roughness:1, transparent:true, opacity:.55, depthWrite:false }));
  patio.rotation.x=-Math.PI/2;patio.position.y=-.715;patio.receiveShadow=true;
  cena.add(patio);
  cena.userData.texturasEscritorio.push(cascalho);
  arredondar(cena,0x2d3c53,x,-.35,z,w+.17,.29,d+.17);
  caixa(cena,0x6a7b87,x,-.242,z,w+.16,.033,d+.16);
  caixa(cena,0x805736,x,-.132,z,w,.14,d);
  for(let i=0;i<35;i++) {
    const linha=-d/2 + (i+.5)*d/35 + z;
    for(let j=0;j<3;j++) {
      const tabua = w/3;
      const cor=[0xbc926a,0xcba376,0xb78862,0xc59b71,0xc89a6a,0xd0a478][(i*7+j*11+i*j)%6];
      const piso=caixa(cena,cor,(j-1)*tabua+x,-.035,linha,tabua-.018,.065,d/35-.012);
      tampoTexturizado(piso,tabuaMapa,tabuas,cor);
    }
  }
  const janela = parede(cena,"x", x-w/2, z,d,true);
  const fundos = parede(cena,"z", z-d/2, x,w,false);
  // Móveis de reunião e quadro técnico na parede alta, fora das rotas.
  const mesa=new T.Group(); mesa.position.set(-3.25,0,-4.15); cena.add(mesa);
  const tampo=tubo(mesa,madeira,0,.86,0,.75,.11,.63);
  tampoTexturizado(tampo,tabuaMapa,tabuas,madeira);
  tubo(mesa,inox,0,.39,0,.10,.84);
  tubo(mesa,inox,0,.08,0,.35,.11);
  caixa(mesa,papel,.13,.93,.20,.29,.022,.34).rotation.y=-.32;
  caixa(mesa,papel,-.34,.93,-.16,.23,.022,.29).rotation.y=.16;
  for(const [a,b] of [[0,.97],[0,-.91],[.97,0],[-.97,0]]) {
    tubo(mesa,madeira,a,.45,b,.22,.1);
    for(let i=0;i<3;i++) tubo(mesa,inox,a+Math.cos(i*2.094)*.13,.21,b+Math.sin(i*2.094)*.13,.026,.42);
  }
  const quadro = new T.Group(); quadro.position.set(-2.98,1.93,z-d/2+.13); fundos.attach(quadro); cena.updateMatrixWorld(true);
  caixa(quadro,0xa2a7a6,0,0,0,2.25,1.13,.07);
  caixa(quadro,0xf6edd8,0,0,.043,2.15,1.03,.04);
  for(let i=0;i<12;i++) caixa(quadro,[0xf3ca64,0x7ebac6,0xa9c790,0xe99885][i%4],(i%6)*.325-.83,Math.floor(i/6)*.38-.18,.074,.168,.17,.018).rotation.z=(i%3-1)*.106;
  plantas(cena,-5.10,3.93,1.13);
  plantas(cena,5.01,.35,.96);
  plantas(cena,-4.81,-5.64,1.25);
  for(const slug of NOMES_NPC) montarPosto(cena,slug,tabuaMapa,tabuas);

  const mapaProjeto=blueprint(); cena.userData.texturasEscritorio.push(mapaProjeto);
  const display=new T.Group();display.position.set(-4.49,1.47,-5.92);
  fundos.attach(display);
  arredondar(display,inox,0,0,0,1.19,.82,.12);
  const tela=caixa(display,0xffffff,0,0,.068,1.084,.70,.018);
  tela.material = new T.MeshStandardMaterial({color:0xe1eafd,map:mapaProjeto,emissive:0x375b9c,emissiveMap:mapaProjeto,emissiveIntensity:.34});
  arredondar(display,0x75889a,0,-.56,0,.105,.27,.073);

  for (const [a,b] of [[-5.21,-5.48],[1.72,4.08]]) {
    arredondar(cena,0x523933,a,.030,b,.27,.06,.26);
    const cone=new T.Mesh(geometriaCone,material(0xe96e36));
    cone.position.set(a,.212,b); cone.castShadow=true; cena.add(cone);
    tubo(cena,0xf8e8d8,a,.205,b,.082,.069);
  }
  decorarEngenharia(cena,fundos,z-d/2,tabuaMapa,tabuas);
  montarCanteiro(cena);
  const turma=montarOperarios(cena);
  cena.userData.liberarTurma3d=turma.dispose;
  const maquinas=montarMaquinas(cena,turma.canteiro);
  // Tapetes: redondo sob a mesa de reunião e um sob cada dupla de mesas.
  tapete(cena,-3.25,-4.15,2.9,2.9,"#3f6f7c","#2c4f59",true);
  tapete(cena,-3.03,2.2,3.7,2.5,"#b4553a","#7e3a28");
  tapete(cena,2.48,-2.88,3.85,4.8,"#4d6b8a","#334a61");
  tapete(cena,2.35,2.2,2.0,2.7,"#8a7a4d","#625634");

  return (camera:T.Camera, dt=0) => {
    turma.atualizar(dt); maquinas.atualizar(dt);
    // Cutaway de verdade: a parede no lado do observador baixa, não cobre os personagens.
    janela.scale.y = camera.position.x < x-w/2 ? .14 : 1;
    fundos.scale.y = camera.position.z < z-d/2 ? .14 : 1;
    // O exterior só aparece do lado oposto ao observador: nunca cobre o escritório durante a órbita.
  };
}

export function liberarModelo3d(cena:T.Scene) {
  cena.userData.liberarTurma3d?.();
  const vistos = new Set<T.Material>();
  cena.traverse(obj => {
    if (!(obj instanceof T.Mesh)) return;
    if (obj.userData.geometriaPropria) obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for(const mat of mats) {
      if (vistos.has(mat)) continue;
      vistos.add(mat);
      if (obj.userData.texturaPropria) (mat as T.MeshStandardMaterial).map?.dispose();
      if (![...materiais.values()].includes(mat as T.MeshStandardMaterial)) mat.dispose();
    }
  });
  for(const tex of (cena.userData.texturasEscritorio ?? []) as T.Texture[]) tex.dispose();
}
