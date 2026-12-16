import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { FUNCOES } from "../../utils/avatar.ts";
import { CORES_CALCA, CORES_CALCADO, CORES_INTIMA, PECAS_INTEIRAS, pecasAvatar, type IntimaBaixo, type AvatarConfigEstudio as AvatarConfig, type PecaBaixo, type PecaCima } from "../../utils/avatarEstudio.ts";
import { PALETA_ESTUDIO } from "../../utils/avatarEstudio.ts";
import { esqueletoCorpoHumano, pesoBracoCorpoHumano } from "./corpoHumano.ts";
import { subdividirTecido, type AtributoTecido } from "./subdivisaoTecido.ts";
import { oclusaoCavidades } from "./oclusaoAvatar.ts";
import { afastarDaPele, normaisCorpo, roupaSimulada, vestirRoupaSimulada } from "./roupasSimuladas.ts";
import { POS_BASE_BLENDER } from "./dadosBaseAvatarBlender.ts";
import { SAPATO_ESTUDIO, superficieEstudio, TECIDO_DA_PECA } from "./superficieEstudio3d.ts";

type Calcado = NonNullable<AvatarConfig["calcado"]>;
type Vinculo = {a:number;b:number;t:number;barra:boolean};
type Molde = {vinculos:Vinculo[];faces:number[];bordas:Array<[number,number]>};
/** Recorte de uma peça justa ao corpo, em coordenadas da base de referência (m). */
type Corte = {chave:string;volume:number;suavizar:number;regiao:(x:number,y:number,z:number,braco:number)=>number;tronco?:number;pernas?:number};
type Gola = "redonda"|"v"|"colarinho"|"alta"|"alca";
type CorteCima = {manga:number;semManga?:boolean;gola:Gola;barra:number;volume:number;suavizar:number;
  vista?:"botoes"|"polo"|"ziper";punho?:boolean;golaAlta?:number;cor:string};

let referencia:Float32Array|undefined;
const moldes=new WeakMap<object,Map<string,Molde>>();
const suave=T.MathUtils.smoothstep;
function posOriginal(){
  if(!referencia){
    const bytes=Uint8Array.from(atob(POS_BASE_BLENDER),c=>c.charCodeAt(0)),raw=new DataView(bytes.buffer);
    referencia=Float32Array.from({length:bytes.length/2},(_,i)=>raw.getInt16(i*2,true)/10000);
  }
  return referencia;
}

// Marcos da base de referência: pulso ~1.03, cotovelo ~1.18, cintura 1.039, joelho ~.48, tornozelo ~.07.
export const CORTES_CIMA:Record<PecaCima,CorteCima>={
  camiseta:{manga:1.222,gola:"redonda",barra:1.0,volume:.012,suavizar:16,cor:"#357177"},
  regata:{manga:2,semManga:true,gola:"redonda",barra:1.0,volume:.009,suavizar:8,cor:"#b9483f"},
  mangaLonga:{manga:1.035,gola:"redonda",barra:1.0,volume:.012,suavizar:10,punho:true,cor:"#6d5a7a"},
  polo:{manga:1.235,gola:"colarinho",barra:.995,volume:.013,suavizar:10,vista:"polo",golaAlta:.022,cor:"#3c547f"},
  camisaSocial:{manga:1.03,gola:"colarinho",barra:.985,volume:.014,suavizar:20,vista:"botoes",punho:true,golaAlta:.028,cor:"#dddcd0"},
  moletom:{manga:1.03,gola:"alta",barra:.975,volume:.026,suavizar:30,punho:true,cor:"#59626b"},
  jaqueta:{manga:1.03,gola:"alta",barra:.965,volume:.031,suavizar:30,vista:"ziper",punho:true,golaAlta:.045,cor:"#2f3a4a"},
  vestido:{manga:2,semManga:true,gola:"alca",barra:1.0,volume:.009,suavizar:9,cor:"#8f4c5c"},
  vestidoLongo:{manga:2,semManga:true,gola:"v",barra:1.0,volume:.009,suavizar:9,cor:"#343b4d"},
  macacao:{manga:1.235,gola:"colarinho",barra:.95,volume:.02,suavizar:12,vista:"ziper",golaAlta:.02,cor:"#2c4f7c"},
};
const CORES_BAIXO:Record<PecaBaixo,string>={calca:"#393948",jeans:"#4b6080",legging:"#222228",bermuda:"#9c8a63",short:"#4b6080",saia:"#343b4d",saiaLonga:"#716194"};
/** Barra (y de referência), folga e suavização das peças de baixo justas. Saias são feitas à parte. */
const CORTES_BAIXO:Record<Exclude<PecaBaixo,"saia"|"saiaLonga">,{barra:number;volume:number;suavizar:number;solta:number}>={
  calca:{barra:.066,volume:.018,suavizar:14,solta:.85},jeans:{barra:.066,volume:.015,suavizar:12,solta:.6},legging:{barra:.075,volume:.004,suavizar:4,solta:0},
  bermuda:{barra:.43,volume:.02,suavizar:14,solta:.9},short:{barra:.70,volume:.012,suavizar:10,solta:.5},
};

function linhaGola(g:Gola,x:number,z:number){
  const ax=Math.abs(x),frente=suave(z,-.055,.028);
  if(g==="colarinho"||g==="alta"){
    const fechado=g==="alta"?.012:.035;
    return 1.475-frente*fechado*(1-suave(ax,.018,.05))-.03*(1-frente)*(1-suave(ax,.027,.07));
  }
  if(g==="v")return 1.462-frente*Math.max(0,.17-1.9*ax)-.046*(1-frente)*(1-suave(ax,.027,.08));
  if(g==="alca")return 1.44-frente*.095*(1-suave(ax,.03,.085))-.07*(1-frente)*(1-suave(ax,.03,.085));
  // Decote redondo de verdade: um arco, não um degrau.
  const arco=Math.sqrt(Math.max(0,1-(ax/.088)**2));
  return 1.468-frente*.088*arco-.04*(1-frente)*arco;
}
function regiaoCima(k:CorteCima){
  return (x:number,y:number,z:number,braco:number)=>{
    const ax=Math.abs(x);
    const gola=linhaGola(k.gola,x,z)-y;
    const barra=y-(k.barra-.010*(1-suave(z,-.055,.028))+.006*Math.sin(ax*13));
    if(k.semManga){
      // Cava: o tronco termina antes do braço; perto do ombro sobra só a alça.
      const alca=k.gola==="alca"?.085:.125;
      const cava=T.MathUtils.lerp(.168-ax,alca-ax,suave(y,1.29,1.37));
      return Math.min(barra,gola,cava,(.35-braco)*.2);
    }
    // O braço (pelos pesos do esqueleto) leva a manga; o resto do corpo, o tronco até a barra.
    const b=suave(braco,.3,.7);
    const manga=(y-k.manga)*b+barra*(1-b);
    return Math.min(manga,gola);
  };
}
function regiaoBaixo(barra:number,cintura=1.039){
  return (x:number,y:number,z:number,braco:number)=>{
    const ax=Math.abs(x);
    // A margem diagonal separa mãos e antebraços da cintura na malha original.
    const membro=T.MathUtils.lerp(.55,.208-ax-.72*Math.max(0,z-.085),suave(y,.685,.825));
    return Math.min(cintura-y,y-barra,membro,(.3-braco)*.2);
  };
}
/** Roupa íntima de baixo: cós abaixo do umbigo e cava da perna subindo para o quadril (mais alta na calcinha). */
function regiaoIntimaBaixo(tipo:IntimaBaixo){
  if(tipo==="boxer")return regiaoBaixo(.66,.975);
  if(tipo==="hotpants")return regiaoBaixo(.74,.955);
  const cos=tipo==="calcinha"?.948:.962;
  const [interna,externa]=tipo==="calcinha"?[.80,.885]:[.792,.9];
  return (x:number,y:number,z:number,braco:number)=>{
    const ax=Math.abs(x);
    // a cava acompanha a perna: rente à virilha por dentro, alta no quadril por fora; atrás desce um pouco (cobre o glúteo)
    const atras=1-suave(z,-.06,.0);
    const cava=y-(T.MathUtils.lerp(interna,externa,suave(ax,.04,.15))-.03*atras*suave(ax,.02,.1));
    const membro=T.MathUtils.lerp(.55,.208-ax-.72*Math.max(0,z-.085),suave(y,.685,.825));
    return Math.min(cos-.006*(1-atras)-y,cava,membro,(.3-braco)*.2);
  };
}
/** Sutiã: bojos até o alto do busto, faixa por baixo, alças sobre o ombro; o top é uma regata curta. */
function regiaoSutia(){
  return (x:number,y:number,z:number,braco:number)=>{
    const ax=Math.abs(x), frente=suave(z,-.03,.05);
    const topo=T.MathUtils.lerp(1.236,1.256+.075*suave(ax,.0,.075)-.045*suave(ax,.11,.16),frente);
    const corpo=Math.min(y-1.192,topo-y);
    const alca=Math.min(.015-Math.abs(ax-.088-.012*(1-frente)),1.5-y,y-1.2);
    return Math.min(Math.max(corpo,alca),(.3-braco)*.2);
  };
}
function regiaoSapato(calcado:Calcado){
  return (_x:number,y:number,z:number)=>{
    const frente=suave(z,-.017,.080);
    const topo=calcado==="botina"?.159:calcado==="tenis"?.107:calcado==="social"?.082:.092;
    return T.MathUtils.lerp(topo,calcado==="social"||calcado==="casual"?.058:.048,frente)-y;
  };
}

function molde(corte:Corte,idx:T.BufferAttribute,orig:Float32Array){
  const cache=moldes.get(idx.array)??new Map<string,Molde>();
  moldes.set(idx.array,cache);
  const existente=cache.get(corte.chave);
  if(existente)return existente;
  const sc=new Float32Array(orig.length/3);
  const bracos=pesoBracoCorpoHumano();
  for(let i=0;i<sc.length;i++)sc[i]=corte.regiao(orig[3*i],orig[3*i+1],orig[3*i+2],bracos?.[i]??0);
  const vinculos:Vinculo[]=[],faces:number[]=[],vertices=new Map<number,number>();
  function ponto(a:number,b:number,t:number){
    if(a>b){[a,b]=[b,a];t=1-t;}
    // Um vértice único por aresta cortada mantém a borda contínua.
    if(t<=1e-5){b=a;t=0;}else if(t>=1-1e-5){a=b;t=0;}
    const key=a*sc.length+b;
    let j=vertices.get(key);
    if(j===undefined){j=vinculos.length;vinculos.push({a,b,t,barra:a!==b||Math.abs(sc[a])<1e-5});vertices.set(key,j);}
    return j;
  }
  for(let i=0;i<idx.count;i+=3){
    const tri=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)], poligono:number[]=[];
    for(let k=0;k<3;k++){
      const a=tri[k], b=tri[(k+1)%3], sa=sc[a], sb=sc[b];
      if(sa>=0)poligono.push(ponto(a,a,0));
      if((sa>=0)!==(sb>=0))poligono.push(ponto(a,b,sa/(sa-sb)));
    }
    for(let k=1;k+1<poligono.length;k++){
      const a=poligono[0], b=poligono[k], c=poligono[k+1];
      if(a!==b&&a!==c&&b!==c)faces.push(a,b,c);
    }
  }
  const arestas=new Map<number,{origem:number;destino:number;n:number}>();
  for(let i=0;i<faces.length;i+=3)for(let k=0;k<3;k++){
    const a=faces[i+k],b=faces[i+(k+1)%3],chave=Math.min(a,b)*vinculos.length+Math.max(a,b);
    const aresta=arestas.get(chave);
    if(aresta)aresta.n++;else arestas.set(chave,{origem:a,destino:b,n:1});
  }
  const bordas:Array<[number,number]>=[];
  for(const e of arestas.values())if(e.n===1)bordas.push([e.origem,e.destino]);
  const resultado={vinculos,faces,bordas};cache.set(corte.chave,resultado);return resultado;
}

/**
 * Suavização de Taubin sobre a superfície do tecido: apaga os relevos da anatomia
 * (mamilos, abdômen, vincos) como um pano de verdade, sem encolher a peça. Bordas ficam presas.
 */
function suavizarTecido(coords:Float32Array,faces:number[],n:number,presos:Set<number>,passos:number){
  if(!passos)return;
  const viz:number[][]=Array.from({length:n},()=>[]);
  for(let i=0;i<faces.length;i+=3)for(let k=0;k<3;k++){
    const a=faces[i+k],b=faces[i+(k+1)%3];
    viz[a].push(b);viz[b].push(a);
  }
  const tmp=new Float32Array(n*3);
  for(let passo=0;passo<passos*2;passo++){
    const f=passo%2?-.53:.5;
    tmp.set(coords.subarray(0,n*3));
    for(let i=0;i<n;i++){
      const v=viz[i];
      if(!v.length||presos.has(i))continue;
      let sx=0,sy=0,sz=0;
      for(const j of v){sx+=tmp[3*j];sy+=tmp[3*j+1];sz+=tmp[3*j+2];}
      const m=1/v.length;
      coords[3*i]+=f*(sx*m-tmp[3*i]);coords[3*i+1]+=f*(sy*m-tmp[3*i+1]);coords[3*i+2]+=f*(sz*m-tmp[3*i+2]);
    }
  }
}

/**
 * Forma de calçado: o sapato não copia os dedos do pé. Da bola do pé para a frente, a casca vai para a superfície
 * de uma superelipse ajustada ao pé (bico liso e cheio, sola reta), como a forma de um sapato de verdade.
 * Do meio do pé para trás e na boca do sapato, nada muda.
 */
function formaDeCalcado(coords:Float32Array,faces:number[],n:number,presos:Set<number>,pele:ArrayLike<number>,ref:ArrayLike<number>,folga=.007){
  const formas:((j:number)=>boolean)[]=[];
  for(const lado of [1,-1]){
    // Pele do pé deste lado (coordenadas posadas) e o eixo do pé no chão (calcanhar → dedos).
    const ids:number[]=[];
    for(let i=0;i<pele.length/3;i++)if(ref[3*i+1]<.07&&ref[3*i]*lado>.03)ids.push(i);
    if(ids.length<30)continue;
    let mx=0,mz=0;for(const i of ids){mx+=pele[3*i];mz+=pele[3*i+2];}mx/=ids.length;mz/=ids.length;
    let sxx=0,sxz=0,szz=0;for(const i of ids){const dx=pele[3*i]-mx,dz=pele[3*i+2]-mz;sxx+=dx*dx;sxz+=dx*dz;szz+=dz*dz;}
    const ang=.5*Math.atan2(2*sxz,sxx-szz);let ax=Math.cos(ang),az=Math.sin(ang);
    if(az<0){ax=-ax;az=-az;}
    const lx=az,lz=-ax; // lateral
    const U=(i:number)=>(pele[3*i]-mx)*ax+(pele[3*i+2]-mz)*az, S=(i:number)=>(pele[3*i]-mx)*lx+(pele[3*i+2]-mz)*lz;
    let umin=Infinity,umax=-Infinity;for(const i of ids){const u=U(i);umin=Math.min(umin,u);umax=Math.max(umax,u);}
    const cu=umin+.68*(umax-umin);
    let smin=Infinity,smax=-Infinity,ytop=-Infinity;
    for(const i of ids){const u=U(i);if(u<cu-.012)continue;const sv=S(i);smin=Math.min(smin,sv);smax=Math.max(smax,sv);
      if(Math.abs(u-cu)<.015)ytop=Math.max(ytop,pele[3*i+1]);}
    if(!isFinite(ytop))continue;
    const cs=(smin+smax)/2, cy=.45*ytop, B=(smax-smin)/2+folga, A=umax-cu+folga+.004, Hc=ytop-cy+folga+.006, Hb=cy+.009, P=2.8;
    formas.push(j=>{
      const x=coords[3*j],y=coords[3*j+1],z=coords[3*j+2];
      if(x*lado<.02)return false;
      const u=(x-mx)*ax+(z-mz)*az-cu, sv=(x-mx)*lx+(z-mz)*lz-cs, dy=y-cy;
      const w=suave(u,-.03,.005); if(w<=0)return false;
      // Ponto da superelipse na direção do vértice, vista do centro da bola do pé (só para a frente: u ≥ 0).
      const uu=Math.max(u,0), qa=uu/A, qb=sv/B, qh=dy/(dy>0?Hc:Hb);
      const F=Math.pow(Math.abs(qa),P)+Math.pow(Math.abs(qb),P)+Math.pow(Math.abs(qh),P);
      if(F<1e-9)return true;
      const k=Math.pow(F,-1/P);
      const nu=uu*k+(u-uu), ns=sv*k, ny=dy*k;
      const tx=mx+(nu+cu)*ax+(ns+cs)*lx, tz=mz+(nu+cu)*az+(ns+cs)*lz, ty=Math.max(-.009,cy+ny);
      coords[3*j]+=(tx-x)*w;coords[3*j+1]+=(ty-y)*w;coords[3*j+2]+=(tz-z)*w;
      return true;
    });
  }
  // Projetar e relaxar algumas vezes: os vértices que vinham dos vãos entre os dedos se espalham pela forma,
  // sem dobras nem pontos franzidos.
  const viz:number[][]=Array.from({length:n},()=>[]);
  for(let i=0;i<faces.length;i+=3)for(let k=0;k<3;k++){const a=faces[i+k],b=faces[i+(k+1)%3];viz[a].push(b);viz[b].push(a);}
  const projetar=()=>{const na:number[]=[];for(let j=0;j<n;j++){if(presos.has(j))continue;for(const f of formas)if(f(j)){na.push(j);break;}}return na;};
  const tmp=new Float32Array(n*3);
  for(let volta=0;volta<6;volta++){
    const na=projetar();
    for(let passo=0;passo<3;passo++){
      tmp.set(coords.subarray(0,n*3));
      for(const i of na){const v=viz[i];if(!v.length)continue;let sx=0,sy=0,sz=0;for(const j of v){sx+=tmp[3*j];sy+=tmp[3*j+1];sz+=tmp[3*j+2];}
        const m=1/v.length;coords[3*i]=.4*tmp[3*i]+.6*sx*m;coords[3*i+1]=.4*tmp[3*i+1]+.6*sy*m;coords[3*i+2]=.4*tmp[3*i+2]+.6*sz*m;}
    }
  }
  projetar();
  suavizarTecido(coords,faces,n,presos,2);
}

/**
 * Caimento do tecido. Uma roupa não entra nas reentrâncias do corpo:
 * - na frente do tronco, o pano desce reto a partir do peito (sem marcar barriga ou vão sob o busto);
 * - nas pernas, cada perna vira um tubo arredondado, mais largo quanto mais solta for a peça.
 */
function drapear(coords:Float32Array,refs:Float32Array,n:number,tronco:number,pernas:number){
  if(tronco>0){
    const colunas=new Map<number,number[]>();
    for(let j=0;j<n;j++){
      const x=refs[3*j],y=refs[3*j+1],z=refs[3*j+2];
      if(Math.abs(x)>.165||y<.93||y>1.4||z<.0)continue;
      const k=Math.round(x/.018);
      (colunas.get(k)??colunas.set(k,[]).get(k)!).push(j);
    }
    for(const lista of colunas.values()){
      lista.sort((a,b)=>coords[3*b+1]-coords[3*a+1]);
      let topoY=Infinity,topoZ=-Infinity;
      for(const j of lista){
        const y=coords[3*j+1],z=coords[3*j+2];
        const queda=Number.isFinite(topoY)?topoZ-.22*(topoY-y):-Infinity;
        if(z>=queda){topoY=y;topoZ=z;}
        else coords[3*j+2]=T.MathUtils.lerp(z,queda,tronco);
      }
    }
  }
  if(pernas>0){
    const faixas=new Map<number,{j:number[];cx:number;cz:number;r:number}>();
    for(let j=0;j<n;j++){
      const x=refs[3*j],y=refs[3*j+1];
      if(y>.95||Math.abs(x)>.2)continue;
      const k=(x<0?-1:1)*(1000+Math.round(coords[3*j+1]/.02));
      (faixas.get(k)??faixas.set(k,{j:[],cx:0,cz:0,r:0}).get(k)!).j.push(j);
    }
    for(const f of faixas.values()){
      for(const j of f.j){f.cx+=coords[3*j];f.cz+=coords[3*j+2];}
      f.cx/=f.j.length;f.cz/=f.j.length;
      for(const j of f.j)f.r=Math.max(f.r,Math.hypot(coords[3*j]-f.cx,coords[3*j+2]-f.cz));
    }
    // Raio e centro alisados ao longo da perna: sem gomos de joelho e panturrilha.
    const lisos=new Map<number,{cx:number;cz:number;r:number}>();
    for(const k of faixas.keys()){
      let cx=0,cz=0,r=0,c=0;
      for(let d=-2;d<=2;d++){const g=faixas.get(k+(k<0?-d:d));if(g){cx+=g.cx;cz+=g.cz;r+=g.r;c++;}}
      lisos.set(k,{cx:cx/c,cz:cz/c,r:r/c});
    }
    for(const [k,f] of faixas){
      const l=lisos.get(k)!;f.cx=l.cx;f.cz=l.cz;f.r=l.r;
      for(const j of f.j){
        // Sobe até a virilha e se desfaz no quadril, que continua justo.
        const peso=pernas*(1-suave(refs[3*j+1],.78,.93));
        const dx=coords[3*j]-f.cx,dz=coords[3*j+2]-f.cz,d=Math.hypot(dx,dz);
        if(d<1e-5||peso<=0)continue;
        const alvo=T.MathUtils.lerp(d,f.r,peso);
        coords[3*j]=f.cx+dx/d*alvo;coords[3*j+2]=f.cz+dz/d*alvo;
      }
    }
  }
}

/** Ferramentas de modelagem (Blender) desligam o caimento para partir da peça colada ao corpo. */
/** caimento: drapeado das peças procedurais; alisar: passes que tiram do pano simulado os relevos miúdos da pele; definicao: subdivide o tecido simulado (malha mais lisa); afinar: quanto o pano simulado chega mais perto da pele. */
export const AJUSTES_ROUPA={caimento:true,definicao:true,afinar:.0025,encolher:.35,volume:.55,alisar:8,caimentoSimulado:.5};

const corPadraoCalcado:Record<Calcado,string>={padrao:"#554439",botina:"#4b3d33",tenis:"#eee9da",social:"#261f21",casual:"#755741"};
type Pintura = (cor:T.Color,x:number,y:number,z:number,barra:boolean)=>number; // devolve a força da estampa (0..1)

/** Peça justa: a malha da pele recortada e afastada pela normal, depois alisada como tecido. */
function camada(corpo:T.Mesh,nome:"camisa"|"calca"|"sapato",corte:Corte,base:T.Color,pintar:Pintura,estampa:string,extras?:{gola?:number;botoes?:"botoes"|"polo"|"ziper";tecido?:string}){
  const g=corpo.geometry, p=g.getAttribute("position"), n=g.getAttribute("normal");
  const orig=(g.getAttribute("referenciaRoupa")?.array as Float32Array|undefined)??posOriginal();
  const idx=g.getIndex();
  if(!idx||p.count!==orig.length/3||!n)return null;
  // Peça com caimento simulado no Blender, quando existe; a procedural fica como reserva.
  // Peça de cima simulada só com braços abaixados: ao erguer os braços ela abre na axila, e a procedural não.
  const sim=nome==="sapato"||(nome==="camisa"&&corpo.userData.bracosLevantados)?undefined:roupaSimulada(corte.chave);
  let m:Molde=sim?{vinculos:[],faces:sim.faces,bordas:sim.bordas}:molde(corte,idx,orig);
  let quantidade=sim?sim.n:m.vinculos.length;
  let coords=new Float32Array(quantidade*3), cores=new Float32Array(quantidade*3), forca=new Float32Array(quantidade);
  let normais=new Float32Array(quantidade*3), refs=new Float32Array(quantidade*3);
  const normal=new T.Vector3(), cor=new T.Color();
  const presos=new Set<number>();
  if(sim){
    vestirRoupaSimulada(sim,p.array,n.array,idx.array,coords,normais,AJUSTES_ROUPA.afinar,AJUSTES_ROUPA.encolher);
    vestirRoupaSimulada(sim,orig,normaisCorpo(orig,idx.array),idx.array,refs,undefined,AJUSTES_ROUPA.afinar,AJUSTES_ROUPA.encolher);
    for(let j=0;j<quantidade;j++){
      const i=j*3, barra=sim.borda[j]===1;
      if(barra)presos.add(j);
      cor.copy(base);
      forca[j]=pintar(cor,refs[i],refs[i+1],refs[i+2],barra);
      cores.set([cor.r,cor.g,cor.b],i);
    }
  }
  // Quanto cada vértice da peça é manga (pelo esqueleto): ferramentas que moldam a peça separam manga de tronco.
  let bracoPeca=new Float32Array(quantidade), fontePeca=new Float32Array(quantidade*3);
  const pesosBraco=pesoBracoCorpoHumano();
  // Ossos de cada vértice do pano, herdados dos pontos da pele a que ele está preso: na animação a manga segue o braço
  // e a barra segue o quadril (não a mão que passa ao lado).
  const esq=esqueletoCorpoHumano(), NO=esq?.ossos.length??0;
  let densos=esq?new Float32Array(quantidade*NO):undefined;
  const somar=(j:number,v:number,f:number)=>{for(let k=0;k<4;k++){const w=esq!.pesos[4*v+k];if(w>0)densos![j*NO+esq!.indices[4*v+k]]+=w*f;}};
  if(densos){
    const F=idx.array;
    if(sim)for(let j=0;j<quantidade;j++){
      const s=sim.segunda.get(j), mi=s?sim.mistura[j]:0, t=sim.tri[j], u=sim.u[j], v=sim.v[j];
      somar(j,F[3*t],(1-u-v)*(1-mi));somar(j,F[3*t+1],u*(1-mi));somar(j,F[3*t+2],v*(1-mi));
      if(s&&mi>0){somar(j,F[3*s.tri],(1-s.u-s.v)*mi);somar(j,F[3*s.tri+1],s.u*mi);somar(j,F[3*s.tri+2],s.v*mi);}
    }
    else for(let j=0;j<quantidade;j++){const {a,b,t}=m.vinculos[j];somar(j,a,1-t);somar(j,b,t);}
    // Calça e sapato nunca vão com o braço: o peso que vier da mão encostada passa para a bacia.
    if(nome!=="camisa"){
      const braco=esq!.ossos.map(o=>/^(clavicle|shoulder|upperarm|lowerarm|wrist|finger)/.test(o)),raizB=esq!.ossos.indexOf("root");
      for(let j=0;j<quantidade;j++)for(let b=0;b<NO;b++)if(braco[b]&&densos[j*NO+b]>0){densos[j*NO+raizB]+=densos[j*NO+b];densos[j*NO+b]=0;}
    }
  }
  // Barras (punho, barra, gola) alisadas ao longo da volta: acabamento reto, sem a borda serrilhada da simulação.
  if(sim){
    const viz=new Map<number,number[]>();
    for(const [a,b] of m.bordas){(viz.get(a)??viz.set(a,[]).get(a)!).push(b);(viz.get(b)??viz.set(b,[]).get(b)!).push(a);}
    for(let passo=0;passo<4;passo++){
      const novo=new Map<number,[number,number,number]>();
      for(const [k,v] of viz){
        if(v.length!==2)continue;
        const [a,b]=v;
        novo.set(k,[0,1,2].map(c=>.5*coords[3*k+c]+.25*(coords[3*a+c]+coords[3*b+c])) as [number,number,number]);
      }
      for(const [k,q] of novo)coords.set(q,3*k);
    }
  }
  // Pano não marca relevo miúdo da pele (mamilo, costela): um alisamento que não encolhe a peça.
  // A frente desce reta do peito (o pano mais fino não entra sob o busto nem marca a barriga).
  if(sim&&nome==="camisa"&&AJUSTES_ROUPA.caimentoSimulado>0)drapear(coords,refs,quantidade,(corte.tronco??1)*AJUSTES_ROUPA.caimentoSimulado,0);
  if(sim)suavizarTecido(coords,m.faces,quantidade,presos,AJUSTES_ROUPA.alisar);
  // Onde a pele passaria por fora do pano (axila, cava, quadril), ele é empurrado para fora, a 3 mm dela.
  // A mão e o braço só empurram as mangas: encostados na calça, não deformam o pano dela.
  if(sim)afastarDaPele(coords,quantidade,p.array,n.array,.002,.025,Infinity,nome==="camisa"?undefined:pesoBracoCorpoHumano());
  let aoSim=sim?sim.ao.map(v=>.5+.5*v):undefined;
  // Mais definição: o pano simulado é subdividido (cada triângulo vira quatro), com as dobras mantidas e sem facetas.
  if(sim&&AJUSTES_ROUPA.definicao){
    const atributos:Record<string,AtributoTecido>={normais:{dados:normais,itens:3},refs:{dados:refs,itens:3},cores:{dados:cores,itens:3},forca:{dados:forca,itens:1},ao:{dados:aoSim!,itens:1}};
    if(densos)atributos.pesos={dados:densos,itens:NO};
    const d=subdividirTecido(coords,m.faces,atributos,m.bordas);
    quantidade=d.vertices;coords=d.pos;refs=d.atributos.refs;cores=d.atributos.cores;forca=d.atributos.forca;aoSim=d.atributos.ao;
    normais=d.atributos.normais;
    for(let j=0;j<quantidade;j++){const l=Math.hypot(normais[3*j],normais[3*j+1],normais[3*j+2])||1;normais[3*j]/=l;normais[3*j+1]/=l;normais[3*j+2]/=l;}
    if(densos)densos=d.atributos.pesos;
    m={vinculos:[],faces:d.faces,bordas:d.bordas};
    bracoPeca=new Float32Array(quantidade);fontePeca=new Float32Array(quantidade*3);
  }

  if(!sim)for(let j=0;j<quantidade;j++){const {a,b,t}=m.vinculos[j];bracoPeca[j]=pesosBraco?T.MathUtils.lerp(pesosBraco[a],pesosBraco[b],t):0;}
  if(!sim)for(let j=0;j<quantidade;j++){
    const {a,b,t,barra}=m.vinculos[j], i=j*3;
    const x=T.MathUtils.lerp(orig[3*a],orig[3*b],t), y=T.MathUtils.lerp(orig[3*a+1],orig[3*b+1],t), z=T.MathUtils.lerp(orig[3*a+2],orig[3*b+2],t);
    refs.set([x,y,z],i);
    normal.set(T.MathUtils.lerp(n.getX(a),n.getX(b),t),T.MathUtils.lerp(n.getY(a),n.getY(b),t),T.MathUtils.lerp(n.getZ(a),n.getZ(b),t)).normalize();
    normais.set([normal.x,normal.y,normal.z],i);
    let volume=corte.volume*(nome==="sapato"?1:AJUSTES_ROUPA.volume)+(barra?.002:0);
    if(nome==="sapato")volume+=.012*suave(z,.035,.14);
    const rx=T.MathUtils.lerp(p.getX(a),p.getX(b),t), ry=T.MathUtils.lerp(p.getY(a),p.getY(b),t), rz=T.MathUtils.lerp(p.getZ(a),p.getZ(b),t);
    fontePeca.set([rx,ry,rz],i);
    let py=ry+normal.y*volume;
    if(nome==="sapato"){
      // Uma sola comum evita projeções/dentes abaixo do plano dos pés.
      py=Math.max(-.009,py);
      if(z>.025)py=Math.max(py,ry+.014*suave(y,.008,.041)*suave(z,.025,.13));
    }
    coords.set([rx+normal.x*volume,py,rz+normal.z*volume],i);
    if(barra)presos.add(j);
    cor.copy(base);
    forca[j]=pintar(cor,x,y,z,barra);
    cores.set([cor.r,cor.g,cor.b],i);
  }
  if(!sim){
    if(AJUSTES_ROUPA.caimento)drapear(coords,refs,quantidade,corte.tronco??0,corte.pernas??0);
    suavizarTecido(coords,m.faces,quantidade,presos,corte.suavizar);
    if(nome==="sapato"){
      formaDeCalcado(coords,m.faces,quantidade,presos,p.array,orig);
      // Sola pela altura da forma pronta: a ponta dos dedos fica baixa no pé, mas é cabedal no sapato.
      for(let j=0;j<quantidade;j++){const i=3*j;cor.copy(base);forca[j]=pintar(cor,refs[i],coords[i+1]+.009,refs[i+2],m.vinculos[j].barra);cores.set([cor.r,cor.g,cor.b],i);}
    }
  }
  // Barras com espessura: a face interna continua a malha, nada de borda infinitamente fina.
  const extra:{j:number;dy:number;dn:number;escuro:number}[]=[];
  const interiores=new Map<number,number>();
  for(const borda of m.bordas)for(const k of borda)if(!interiores.has(k)){interiores.set(k,quantidade+extra.length);extra.push({j:k,dy:0,dn:sim?-.0022:-.0037,escuro:.64});}
  const facesExtras:number[]=[];
  for(const [a,b] of m.bordas)facesExtras.push(b,a,interiores.get(a)!,b,interiores.get(a)!,interiores.get(b)!);
  // Gola em pé (camisa, polo, jaqueta): uma faixa que sobe da borda do pescoço.
  if(extras?.gola){
    const topo=new Map<number,number>();
    for(const [a,b] of m.bordas){
      if(refs[3*a+1]<1.37||refs[3*b+1]<1.37)continue;
      for(const k of [a,b])if(!topo.has(k)){topo.set(k,quantidade+extra.length);extra.push({j:k,dy:extras.gola,dn:.006,escuro:.93});}
      facesExtras.push(a,b,topo.get(b)!,a,topo.get(b)!,topo.get(a)!);
    }
  }
  // A borda de cima da gola é alisada ao longo da volta do pescoço: nada de bico ou dente.
  if(extras?.gola){
    const viz=new Map<number,number[]>();
    for(const [a,b] of m.bordas){
      if(refs[3*a+1]<1.37||refs[3*b+1]<1.37)continue;
      (viz.get(a)??viz.set(a,[]).get(a)!).push(b);(viz.get(b)??viz.set(b,[]).get(b)!).push(a);
    }
    const alturas=new Map<number,number>();
    for(const k of viz.keys())alturas.set(k,coords[3*k+1]);
    for(let passo=0;passo<12;passo++){
      const novo=new Map<number,number>();
      for(const [k,v] of viz)novo.set(k,(alturas.get(k)!*2+v.reduce((s,j)=>s+alturas.get(j)!,0))/(2+v.length));
      for(const [k,y] of novo)alturas.set(k,y);
    }
    for(const e of extra)if(e.dy>0)e.dy+=alturas.get(e.j)!-coords[3*e.j+1];
  }
  const total=quantidade+extra.length;
  const todas=new Float32Array(total*3), todasCores=new Float32Array(total*3), todasForcas=new Float32Array(total);
  // Vincos e dobras do tecido pegam um pouco de sombra de contato.
  // Na peça simulada a sombra das dobras foi assada no Blender (raios de verdade); nas outras, estimada pela curvatura.
  const ao=aoSim??oclusaoCavidades(coords,m.faces,quantidade,nome==="sapato"?.25:.42,6);
  for(let j=0;j<quantidade;j++)for(let c=0;c<3;c++)cores[3*j+c]*=ao[j];
  todas.set(coords);todasCores.set(cores);todasForcas.set(forca);
  for(const [k,e] of extra.entries()){
    const i=(quantidade+k)*3, j=e.j*3;
    todas.set([coords[j]+normais[j]*e.dn,coords[j+1]+normais[j+1]*e.dn+e.dy,coords[j+2]+normais[j+2]*e.dn],i);
    if(nome==="sapato")todas[i+1]=Math.max(-.009,todas[i+1]);
    todasCores.set([cores[j]*e.escuro,cores[j+1]*e.escuro,cores[j+2]*e.escuro],i);
  }
  const resultado=new T.BufferGeometry();
  resultado.setAttribute("position",new T.BufferAttribute(todas,3));
  resultado.setAttribute("color",new T.BufferAttribute(todasCores,3));
  resultado.setAttribute("estampa",new T.BufferAttribute(todasForcas,1));
  resultado.setIndex([...m.faces,...facesExtras]);
  // Pele do pano para a animação: os 4 ossos mais fortes de cada vértice (as barras e a gola copiam o vértice de origem).
  if(densos){
    const indices=new Uint8Array(total*4), pesos=new Float32Array(total*4);
    for(let j=0;j<total;j++){
      const o=(j<quantidade?j:extra[j-quantidade].j)*NO, top:number[]=[];
      for(let b=0;b<NO;b++)if(densos[o+b]>0){top.push(b);top.sort((x,y)=>densos![o+y]-densos![o+x]);if(top.length>4)top.pop();}
      let soma=0;for(const b of top)soma+=densos[o+b];
      top.forEach((b,k)=>{indices[4*j+k]=b;pesos[4*j+k]=densos![o+b]/(soma||1);});
      if(!top.length)pesos[4*j]=1;
    }
    resultado.userData.pele={indices,pesos};
  }
  const origem=new Int32Array(total);for(let j=0;j<total;j++)origem[j]=j<quantidade?j:extra[j-quantidade].j;
  resultado.userData.origem=origem;
  // Casca externa (sem as faces internas da barra e sem a gola), para ferramentas que moldam a peça.
  resultado.userData.casca={vertices:quantidade,indices:m.faces.length,braco:bracoPeca,fonte:fontePeca};resultado.computeVertexNormals();resultado.computeBoundingSphere();
  const material=superficieEstudio(new T.MeshStandardMaterial({color:"#fff",vertexColors:true,roughness:nome==="sapato"?.64:.84,side:T.DoubleSide}),nome==="sapato"?"couro":"tecido",estampa,extras?.tecido);
  const mesh=new T.Mesh(resultado,material);mesh.name=nome;mesh.castShadow=true;mesh.receiveShadow=true;
  if(extras?.botoes)mesh.add(...fechamento(extras.botoes,todas,refs,normais,quantidade,base));
  return mesh;
}

/**
 * Onde a peça de fora passa por dentro da de baixo (barra da camisa sobre o cós), ela é empurrada para fora da outra,
 * a 3 mm do tecido. A barra e a gola vão junto com o vértice de que saem; botões e zíper acompanham o pano.
 */
export function sobreporCamada(dentro:T.Mesh,fora:T.Mesh,folga=.003,raio=.03){
  const gd=dentro.geometry, gf=fora.geometry, pd=gd.getAttribute("position"), pf=gf.getAttribute("position");
  if(!gd.getAttribute("normal"))gd.computeVertexNormals();
  const nd=gd.getAttribute("normal"), nCasca=gd.userData.casca?.vertices??pd.count;
  const origem=gf.userData.origem as Int32Array|undefined, nFora=gf.userData.casca?.vertices??pf.count;
  const C=raio, grade=new Map<number,number[]>();
  const chave=(x:number,y:number,z:number)=>((Math.floor(x/C)+512)*1024+(Math.floor(y/C)+512))*1024+(Math.floor(z/C)+512);
  for(let i=0;i<nCasca;i++){const k=chave(pd.getX(i),pd.getY(i),pd.getZ(i));(grade.get(k)??grade.set(k,[]).get(k)!).push(i);}
  const desloca=new Float32Array(nFora*3);let mexeu=false;
  for(let j=0;j<nFora;j++){
    const x=pf.getX(j), y=pf.getY(j), z=pf.getZ(j), cx=Math.floor(x/C), cy=Math.floor(y/C), cz=Math.floor(z/C);
    let melhor=Infinity, falta=0, ex=0, ey=0, ez=0;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
      const lista=grade.get(((cx+a+512)*1024+(cy+b+512))*1024+(cz+c+512));
      if(!lista)continue;
      for(const i of lista){
        const dx=x-pd.getX(i), dy=y-pd.getY(i), dz=z-pd.getZ(i), d2=dx*dx+dy*dy+dz*dz;
        if(d2>raio*raio||d2>=melhor)continue;
        melhor=d2;
        const d=dx*nd.getX(i)+dy*nd.getY(i)+dz*nd.getZ(i);
        falta=d<folga&&d>-raio*.6?folga-d:0;ex=nd.getX(i);ey=nd.getY(i);ez=nd.getZ(i);
      }
    }
    if(falta>0){desloca.set([ex*falta,ey*falta,ez*falta],3*j);mexeu=true;}
  }
  if(!mexeu)return;
  // Alisa o deslocamento entre vizinhos para a barra não ficar ondulada.
  const idx=gf.getIndex();
  if(idx)for(let passo=0;passo<3;passo++){
    const soma=new Float32Array(nFora*3), cont=new Float32Array(nFora);
    for(let t=0;t<idx.count;t+=3)for(let k=0;k<3;k++){
      const a=idx.getX(t+k), b=idx.getX(t+(k+1)%3);
      if(a>=nFora||b>=nFora)continue;
      for(let c=0;c<3;c++){soma[3*a+c]+=desloca[3*b+c];soma[3*b+c]+=desloca[3*a+c];}
      cont[a]++;cont[b]++;
    }
    for(let j=0;j<nFora;j++){
      if(!cont[j])continue;
      const mx=soma[3*j]/cont[j], my=soma[3*j+1]/cont[j], mz=soma[3*j+2]/cont[j];
      // Só espalha o empurrão para os vizinhos: quem precisava sair continua saindo o tanto que precisava.
      if(Math.hypot(mx,my,mz)>Math.hypot(desloca[3*j],desloca[3*j+1],desloca[3*j+2]))desloca.set([(desloca[3*j]+mx)/2,(desloca[3*j+1]+my)/2,(desloca[3*j+2]+mz)/2],3*j);
    }
  }
  for(let j=0;j<pf.count;j++){
    const o=origem?origem[j]:j<nFora?j:-1;
    if(o<0)continue;
    pf.setXYZ(j,pf.getX(j)+desloca[3*o],pf.getY(j)+desloca[3*o+1],pf.getZ(j)+desloca[3*o+2]);
  }
  pf.needsUpdate=true;gf.computeVertexNormals();gf.computeBoundingSphere();
  // Botões e zíper seguem o vértice do pano mais próximo.
  const perto=(x:number,y:number,z:number)=>{let m=Infinity,k=0;for(let j=0;j<nFora;j++){const d=(pf.getX(j)-x)**2+(pf.getY(j)-y)**2+(pf.getZ(j)-z)**2;if(d<m){m=d;k=j;}}return k;};
  for(const filho of fora.children){
    const mf=filho as T.Mesh;
    if(!mf.isMesh)continue;
    if(mf.position.lengthSq()>0){const k=perto(mf.position.x,mf.position.y,mf.position.z);mf.position.x+=desloca[3*k];mf.position.y+=desloca[3*k+1];mf.position.z+=desloca[3*k+2];continue;}
    const pt=mf.geometry.getAttribute("position");
    for(let i=0;i<pt.count;i++){const k=perto(pt.getX(i),pt.getY(i),pt.getZ(i));pt.setXYZ(i,pt.getX(i)+desloca[3*k],pt.getY(i)+desloca[3*k+1],pt.getZ(i)+desloca[3*k+2]);}
    pt.needsUpdate=true;mf.geometry.computeBoundingSphere();
  }
}

/** Botões, vista da polo ou zíper, presos aos vértices do tecido na frente do peito. */
function fechamento(tipo:"botoes"|"polo"|"ziper",coords:Float32Array,refs:Float32Array,normais:Float32Array,n:number,base:T.Color){
  const linha:Array<{j:number;y:number}>=[];
  // Linha do meio da frente: em cada faixa de 1,5 cm de altura, o ponto do tecido mais à frente.
  const faixas=new Map<number,{j:number;y:number;z:number}>();
  for(let j=0;j<n;j++){
    if(Math.abs(refs[3*j])>=.012||refs[3*j+2]<=.03)continue;
    const k=Math.round(refs[3*j+1]/.015), atual=faixas.get(k);
    if(!atual||coords[3*j+2]>atual.z)faixas.set(k,{j,y:refs[3*j+1],z:coords[3*j+2]});
  }
  for(const {j,y} of faixas.values())linha.push({j,y});
  linha.sort((a,b)=>b.y-a.y);
  if(!linha.length)return [];
  const objetos:T.Object3D[]=[];
  const topo=linha[0].y, fim=tipo==="polo"?topo-.11:linha[linha.length-1].y+.02;
  const perto=(y:number)=>linha.reduce((m,l)=>Math.abs(l.y-y)<Math.abs(m.y-y)?l:m,linha[0]);
  if(tipo==="ziper"){
    const pts=linha.filter(l=>l.y<=topo&&l.y>=fim).map(l=>new T.Vector3(coords[3*l.j]+normais[3*l.j]*.002,coords[3*l.j+1],coords[3*l.j+2]+normais[3*l.j+2]*.002));
    // O pano tem dobras; o zíper corre liso por cima delas.
    for(let passo=0;passo<3;passo++)for(let i=1;i+1<pts.length;i++)pts[i].lerpVectors(pts[i],pts[i-1].clone().add(pts[i+1]).multiplyScalar(.5),.6);
    if(pts.length>2){
      const tubo=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length*2,.0028,6,false),new T.MeshStandardMaterial({color:"#9aa1a6",metalness:.8,roughness:.35}));
      tubo.name="ziper";objetos.push(tubo);
    }
    return objetos;
  }
  const mat=new T.MeshStandardMaterial({color:base.clone().multiplyScalar(.55).lerp(new T.Color("#f1eee4"),.35),roughness:.4});
  const geo=new T.CylinderGeometry(.0045,.0045,.0022,12);geo.rotateX(Math.PI/2);
  const passo=tipo==="polo"?.04:.075;
  for(let y=topo-.035;y>=fim;y-=passo){
    const {j}=perto(y);
    const b=new T.Mesh(geo,mat);b.name="botão";
    b.position.set(coords[3*j]+normais[3*j]*.002,coords[3*j+1],coords[3*j+2]+normais[3*j+2]*.002);
    b.lookAt(b.position.clone().add(new T.Vector3(normais[3*j],normais[3*j+1],normais[3*j+2])));
    objetos.push(b);
  }
  return objetos;
}

/**
 * Saias e a parte de baixo dos vestidos não acompanham as pernas: são um cone de tecido
 * medido no corpo (cintura e quadril) que cai livre até a barra, com pregas suaves.
 */
function saiaSolta(corpo:T.Mesh,yBarraRef:number,yTopoRef:number,base:T.Color,estampa:string,pregas:number,folga=.012,tecido="tricoline"){
  const g=corpo.geometry, p=g.getAttribute("position");
  const orig=(g.getAttribute("referenciaRoupa")?.array as Float32Array|undefined)??posOriginal();
  if(p.count!==orig.length/3)return null;
  // Altura real de um y da referência: média dos vértices das pernas e do quadril naquela faixa.
  const alturaReal=(yr:number)=>{
    let s=0,c=0;
    for(let i=0;i<p.count;i++){
      const x=Math.abs(orig[3*i]),y=orig[3*i+1];
      if(x<.16&&Math.abs(y-yr)<.012){s+=p.getY(i);c++;}
    }
    return c?s/c:yr;
  };
  const yTopo=alturaReal(yTopoRef), yBarra=Math.max(.06,alturaReal(yBarraRef));
  const aneis=18, seg=72;
  // Perfil polar de cada anel: em cada direção, o ponto mais afastado do corpo naquela altura.
  // Uma elipse simples deixaria os cantos do quadril e das coxas furarem o tecido.
  let cz=0,cc=0;
  for(let i=0;i<p.count;i++)if(Math.abs(orig[3*i])<.165&&orig[3*i+1]<yTopoRef&&orig[3*i+1]>yBarraRef){cz+=p.getZ(i);cc++;}
  cz=cc?cz/cc:0;
  const perfis:Float32Array[]=[];
  for(let k=0;k<=aneis;k++){
    const y=T.MathUtils.lerp(yTopo,yBarra,k/aneis), r=new Float32Array(seg).fill(-1);
    for(let i=0;i<p.count;i++){
      // Só pernas e quadril: as mãos ficam de fora da medida.
      if(Math.abs(orig[3*i])>.165||orig[3*i+1]>yTopoRef+.03)continue;
      if(Math.abs(p.getY(i)-y)>.016)continue;
      const x=p.getX(i),z=p.getZ(i)-cz, ang=(Math.atan2(x,z)+Math.PI*2)%(Math.PI*2);
      const s0=Math.floor(ang/(Math.PI*2)*seg)%seg, d=Math.hypot(x,z);
      for(let o=-2;o<=2;o++){const q=(s0+o+seg)%seg;r[q]=Math.max(r[q],d*Math.cos(o*Math.PI*2/seg));}
    }
    const ant=perfis[k-1];
    if(r.every(v=>v<0)){if(!ant)return null;perfis.push(ant.slice());continue;}
    // Setores vazios (o vão entre as pernas) puxam dos vizinhos; depois o contorno é alisado.
    for(let volta=0;volta<seg&&r.some(v=>v<0);volta++)for(let q=0;q<seg;q++)if(r[q]<0){
      const e=r[(q+seg-1)%seg],d=r[(q+1)%seg];
      if(e>=0||d>=0)r[q]=Math.max(e,d);
    }
    for(let passo=0;passo<4;passo++){const c=r.slice();for(let q=0;q<seg;q++)r[q]=Math.max(c[q],(c[(q+seg-1)%seg]+c[q]*2+c[(q+1)%seg])/4);}
    // A saia nunca aperta para dentro depois do quadril: cai a partir da parte mais larga.
    if(ant)for(let q=0;q<seg;q++)r[q]=Math.max(r[q],ant[q]);
    perfis.push(r);
  }
  const pos:number[]=[],cores:number[]=[],forca:number[]=[],ix:number[]=[];
  const cor=new T.Color();
  for(const [lado,afasta] of [[1,0],[-1,-.004]] as const){
    const inicio=pos.length/3;
    for(let k=0;k<=aneis;k++){
      const y=T.MathUtils.lerp(yTopo,yBarra,k/aneis), t=k/aneis, r=perfis[k];
      // Justa no quadril, onde as mãos encostam; abre só da metade para baixo.
      const evase=folga+.055*Math.max(0,(t-.3)/.7)**1.4;
      for(let s=0;s<=seg;s++){
        const ang=s/seg*Math.PI*2;
        const prega=1+.035*t*Math.sin(ang*pregas+1.3)+.012*t*Math.sin(ang*pregas*2.3);
        const raio=(r[s%seg]+evase)*prega*(1+afasta);
        pos.push(Math.sin(ang)*raio,y,cz+Math.cos(ang)*raio);
        cor.copy(base).multiplyScalar((k===0?.8:1)*(lado<0?.62:.97+.04*Math.sin(ang*pregas+1.3)));
        cores.push(cor.r,cor.g,cor.b);forca.push(k===0?0:1);
      }
    }
    for(let k=0;k<aneis;k++)for(let s=0;s<seg;s++){
      const a=inicio+k*(seg+1)+s,b=a+seg+1;
      if(lado>0)ix.push(a,b,a+1,a+1,b,b+1);else ix.push(a,a+1,b,a+1,b+1,b);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(cores,3));
  geo.setAttribute("estampa",new T.Float32BufferAttribute(forca,1));
  geo.setIndex(ix);geo.computeVertexNormals();
  // Ossos da saia para as animações: o cós vai com a bacia e da altura das coxas para baixo ela acompanha as pernas,
  // misturando as duas pelo lado. Herdar da pele mais próxima rasgava o tecido entre as pernas e
  // puxava a saia junto com a mão.
  const esq=esqueletoCorpoHumano();
  if(esq){
    const n=pos.length/3,indices=new Uint8Array(n*4),pesos=new Float32Array(n*4);
    const raizB=esq.ossos.indexOf("root"),pe=esq.ossos.indexOf("upperleg01.L"),pd=esq.ossos.indexOf("upperleg01.R");
    const porLado=(aneis+1)*(seg+1);
    for(let j=0;j<n;j++){
      const k=Math.floor((j%porLado)/(seg+1)),t=k/aneis,f=Math.min(1,3*t**.7),lado=T.MathUtils.smoothstep(pos[3*j],-.07,.07);
      indices.set([raizB,pe,pd,0],4*j);pesos.set([1-f,f*lado,f*(1-lado),0],4*j);
    }
    geo.userData.pele={indices,pesos};
  }
  const mesh=new T.Mesh(geo,superficieEstudio(new T.MeshStandardMaterial({color:"#fff",vertexColors:true,roughness:.82,side:T.DoubleSide}),"tecido",estampa,tecido));
  mesh.name="calca";mesh.castShadow=true;mesh.receiveShadow=true;
  return mesh;
}

function adicionarRadio(corpo:T.Mesh,raiz:T.Group,vestido:boolean){
  const pos=corpo.geometry.getAttribute("position");
  const orig=(corpo.geometry.getAttribute("referenciaRoupa")?.array as Float32Array|undefined)??posOriginal();
  if(pos.count!==orig.length/3)return;
  let iMin=-1,dMin=Infinity;
  for(let i=0;i<pos.count;i++){
    const x=orig[i*3], y=orig[i*3+1], z=orig[i*3+2];
    const d=(x+.118)**2+(y-1.052)**2+(z-.074)**2;
    if(d<dMin){iMin=i;dMin=d;}
  }
  if(iMin<0)return;
  const radio=new T.Group();radio.name="radio";raiz.add(radio);
  const posicionar=()=>radio.position.set(pos.getX(iMin),pos.getY(iMin),pos.getZ(iMin)+(vestido?.033:.019));
  posicionar();
  const casco=new T.MeshStandardMaterial({color:"#252831",roughness:.66}), borracha=new T.MeshStandardMaterial({color:"#151717",roughness:.91});
  const luz=new T.MeshStandardMaterial({color:"#8da570",emissive:"#4b7537",emissiveIntensity:.25,roughness:.46});
  function parte(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){
    const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);radio.add(mesh);
  }
  parte(new RoundedBoxGeometry(.045,.074,.026,3,.005),casco,0,0,0);
  parte(new T.CylinderGeometry(.0025,.0029,.041,8),borracha,-.012,.054,0);
  parte(new RoundedBoxGeometry(.025,.013,.003,2,.001),luz,0,.018,.014);
  for(let i=0;i<3;i++)parte(new T.BoxGeometry(.026,.002,.002),borracha,0,-.008-.005*i,.014);
}

export function montarRoupasBaseAvatarBlender(corpo:T.Mesh,c:Partial<AvatarConfig>){
  const raiz=new T.Group();raiz.name="Vestuário";
  const estilo=c.estiloRoupa??"casual";
  const pecas=pecasAvatar(c), cima=pecas.cima;
  // O macacão é uma peça só: a parte de baixo dele sai como calça da mesma cor.
  const baixo=cima==="macacao"?"calca":pecas.baixo;
  const calcado=c.calcado==="padrao"?(estilo==="obra"?"botina":estilo==="esportivo"?"tenis":estilo==="social"?"social":"casual"):c.calcado;
  const corFuncao=c.funcao?FUNCOES[c.funcao].camisa:"#607685";
  // Sem peça escolhida, os estilos antigos de obra continuam com colete; com peça escolhida, só o que a pessoa marcar.
  const roupaObra=c.colete===true||(!c.pecaCima&&(estilo==="obra"||(estilo==="funcao"&&!!c.funcao&&["engenheiro","pedreiro","armador"].includes(c.funcao))));
  const colete=new T.Color("#cf752d"), refletivo=new T.Color("#e2d8ae"), faixa=new T.Color("#e6ebee");
  const tecido=(escolhido:string|undefined,peca:string)=>escolhido&&escolhido!=="padrao"?escolhido:TECIDO_DA_PECA[peca]??"malha";
  const tecidoBaixo=tecido(c.tecidoBaixo,cima==="macacao"?"macacao":baixo??"calca");
  if(baixo){
    const cor=new T.Color(c.corCalca&&c.corCalca!=="padrao"?CORES_CALCA[c.corCalca]:cima==="macacao"?CORTES_CIMA.macacao.cor:CORES_BAIXO[baixo]);
    if(baixo==="saia"||baixo==="saiaLonga"){
      // A blusa fica por dentro da saia: o cós passa por fora do tecido de cima.
      const folga=cima?CORTES_CIMA[cima].volume+.016:.012;
      const s=saiaSolta(corpo,baixo==="saia"?.52:.14,1.02,cor,c.estampaBaixo??"lisa",baixo==="saia"?9:13,folga,tecidoBaixo);
      if(s)raiz.add(s);
    }else{
      const k=CORTES_BAIXO[cima==="macacao"?"calca":baixo];
      const malha=camada(corpo,"calca",{chave:"baixo:"+baixo,volume:cima==="macacao"?.02:k.volume,suavizar:k.suavizar,regiao:regiaoBaixo(k.barra),pernas:k.solta},cor,
        (cor,x,y,_z,barra)=>{
          const ax=Math.abs(x);
          cor.multiplyScalar(barra?.8:.97+.035*Math.sin(y*83+ax*56));
          // Costura lateral e cós.
          if(baixo==="jeans"&&(Math.abs(ax-.135)<.004||y>1.02))cor.multiplyScalar(.82);
          return barra||y>1.02?0:1;
        },c.estampaBaixo??"lisa",{tecido:tecidoBaixo});
      if(malha)raiz.add(malha);
    }
  }
  if(cima){
    const k=CORTES_CIMA[cima];
    const cor=new T.Color(c.corRoupa&&c.corRoupa!=="funcao"?PALETA_ESTUDIO[c.corRoupa]:estilo==="funcao"||c.corRoupa==="funcao"?corFuncao:k.cor);
    const comColete=roupaObra&&!PECAS_INTEIRAS.includes(cima);
    const malha=camada(corpo,"camisa",{chave:"cima:"+cima,volume:k.volume,suavizar:k.suavizar,regiao:regiaoCima(k),tronco:cima==="regata"||cima==="vestido"||cima==="vestidoLongo"?.6:1},cor,
      (cor,x,y,z,barra)=>{
        const ax=Math.abs(x);
        cor.multiplyScalar(barra?.78:.96+.047*Math.sin(y*92+z*65+x*31));
        // Punhos e barra canelada de moletom e jaqueta.
        if(k.punho&&ax>.2&&y<k.manga+.03)cor.multiplyScalar(.88);
        if((cima==="moletom"||cima==="jaqueta")&&y<k.barra+.035&&ax<.17)cor.multiplyScalar(.86+.05*Math.sin(x*900));
        if(comColete&&ax>.036&&ax<.147&&y>1.037&&y<1.435){
          cor.lerp(colete,.80);
          if(Math.abs(ax-.094)<.010||Math.abs(y-1.111)<.012)cor.lerp(refletivo,.94);
          return 0;
        }
        if(k.vista&&ax<.008&&z>.025&&(k.vista!=="polo"||y>1.33)){cor.multiplyScalar(.84);return 0;}
        if(estilo==="esportivo"&&!c.pecaCima&&Math.abs(y-1.294-ax*.11)<.012&&ax>.05){cor.lerp(faixa,.75);return 0;}
        return barra?0:1;
      },c.estampa??"lisa",{gola:k.golaAlta,botoes:k.vista,tecido:tecido(c.tecidoCima,cima)});
    // A peça de cima cai por fora da calça: onde as duas se cruzam, o pano de cima passa por cima do cós.
    const calca=raiz.getObjectByName("calca") as T.Mesh|undefined;
    if(malha&&calca&&cima!=="macacao")sobreporCamada(calca,malha);
    if(malha)raiz.add(malha);
    if(cima==="vestido"||cima==="vestidoLongo"){
      const s=saiaSolta(corpo,cima==="vestido"?.5:.12,1.02,cor,c.estampa??"lisa",cima==="vestido"?10:14,.012,tecido(c.tecidoCima,cima));
      if(s)raiz.add(s);
    }
  }
  // Roupa íntima só onde nada cobre aquela parte (sob saia e vestido ela aparece por baixo do pano solto).
  const corIntima=new T.Color(CORES_INTIMA[c.corIntima??"branca"]);
  const descoberto=!baixo||baixo==="saia"||baixo==="saiaLonga";
  if(c.intimaBaixo&&descoberto){
    const tipo=c.intimaBaixo, cos=tipo==="boxer"?.975:tipo==="hotpants"?.955:tipo==="calcinha"?.948:.962;
    const malha=camada(corpo,"calca",{chave:"intima:"+tipo,volume:.0075,suavizar:3,regiao:regiaoIntimaBaixo(tipo)},corIntima,
      (cor,_x,y,_z,barra)=>{
        // Só escurece as bordas (cós e cava): a malha do corpo é larga demais para uma faixa de elástico reta.
        if(barra)cor.multiplyScalar(y>cos-.03?.74:.85);
        return 0;
      },"lisa",{tecido:"malha"});
    if(malha){malha.name="intimaBaixo";raiz.add(malha);}
  }
  if(c.intimaCima&&!cima){
    const top=c.intimaCima==="top";
    const malha=camada(corpo,"camisa",{chave:"intima:"+c.intimaCima,volume:top?.007:.0075,suavizar:3,
      regiao:top?regiaoCima({...CORTES_CIMA.regata,barra:1.19,gola:"redonda"}):regiaoSutia()},corIntima,
      (cor,x,_y,z,barra)=>{
        const ax=Math.abs(x);
        if(barra)cor.multiplyScalar(.82);                    // acabamento das bordas
        else if(!top&&z>.02&&ax<.012)cor.multiplyScalar(.88); // centro entre os bojos
        return 0;
      },"lisa",{tecido:"malha"});
    if(malha){malha.name="intimaCima";raiz.add(malha);}
  }
  if(calcado){
    const malha=camada(corpo,"sapato",{chave:"sapato:"+calcado,volume:.016,suavizar:3,regiao:regiaoSapato(calcado)},new T.Color(c.corCalcado&&c.corCalcado!=="padrao"?CORES_CALCADO[c.corCalcado]:corPadraoCalcado[calcado]),
      (cor,_x,y)=>{
        const escuro=new T.Color(calcado==="tenis"||calcado==="casual"?"#a09e93":"#212227");
        if(y<.027)cor.lerp(escuro,.94);else if(y<.036)cor.lerp(escuro,.59);
        // Sola lisa; o cabedal recebe cadarço, costura e recortes do tipo de calçado.
        return y<.034?0:1;
      },SAPATO_ESTUDIO[calcado]?.estampa??"lisa",{tecido:SAPATO_ESTUDIO[calcado]?.tecido});
    if(malha)raiz.add(malha);
  }
  if(c.acessorio==="radio")adicionarRadio(corpo,raiz,!!cima);
  const dispose=()=>{
    const materiais=new Set<T.Material>();
    raiz.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();for(const m of (Array.isArray(o.material)?o.material:[o.material]))materiais.add(m);}});
    for(const m of materiais)m.dispose();
  };
  return {raiz,dispose};
}
