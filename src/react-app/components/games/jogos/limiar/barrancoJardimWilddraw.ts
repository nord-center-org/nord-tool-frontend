import {incluirTexturaFamiliaWilddraw} from "./texturasFamiliasWilddraw.ts";
import * as T from "three";
import type { EstiloTalude } from "./tiposAcabamentoCampoWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw";
import { desgasteDeTrilhaJardim } from "./ornamentosJardimWilddraw.ts";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw.ts";

export const BASE_BARRANCO_JARDIM=-.94;
const rocha=new T.Color("#776a54"),camadas=["#8b8563","#9c896e","#867662","#665b4c","#554e43"].map(c=>new T.Color(c));
const co=new T.Color(),verde=new T.Color("#727e43"),escuro=new T.Color("#34372b");
const cotas=[0,.12,.32,.58,.81,1] as const;
const avanco=[0,.08,.25,.41,.57,.78] as const;
type P={x:number;y:number;s:number};
type Ponto={x:number;y:number;desgaste?:number};

export function limiteVisualJardim(campo:CampoPartidaWilddraw,x:number,y:number){
  // A borda jogável limita os controles, não corta a paisagem.
  // Só o próprio canal recorta a superfície visível.
  if(campo.aberto)return 1;
  const {banda,ponte}=campo.secao(x,y);
  return Math.max(Math.abs(banda)-campo.margem,1.90-ponte);
}
function sair(campo:CampoPartidaWilddraw,x:number,y:number){
  const dx=limiteVisualJardim(campo,x+.025,y)-limiteVisualJardim(campo,x-.025,y);
  const dy=limiteVisualJardim(campo,x,y+.025)-limiteVisualJardim(campo,x,y-.025);
  const d=Math.hypot(dx,dy)||1;
  return {x:-dx/d,y:-dy/d};
}
const dobra=(x:number,y:number)=>.84+.23*Math.sin(x*2.2+y*2.9)+.11*Math.cos(y*5.3-x*3.9);

// A fundação que posiciona pedras e raízes é a mesma superfície do talude.
export function baseSolidaJardim(campo:CampoPartidaWilddraw,x:number,y:number){
  const dist=limiteVisualJardim(campo,x,y);
  if(dist>=0)return campo.altura(x,y);
  const fator=dobra(x,y),praDentro=sair(campo,x,y);
  if(dist<-avanco[avanco.length-1]*fator)return BASE_BARRANCO_JARDIM;
  const bx=x-praDentro.x*(-dist),by=y-praDentro.y*(-dist),cima=campo.altura(bx,by);
  const s=-dist/fator;
  let camada=1;
  while(camada<avanco.length-1&&s>avanco[camada])camada++;
  const t=Math.min(1,(s-avanco[camada-1])/(avanco[camada]-avanco[camada-1]));
  const z=cotas[camada-1]+(cotas[camada]-cotas[camada-1])*t;
  return cima+(BASE_BARRANCO_JARDIM-cima)*z;
}
function dividir(a:P,b:P):P{
  const t=a.s/(a.s-b.s||1);
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,s:0};
}

export function construirSoloJardim(campo:CampoPartidaWilddraw,estilo?:EstiloTalude){
  const p:number[]=[],col:number[]=[],normais:number[]=[];
  const solo1=new T.Color(estilo?.solo[0]??"#556337"),solo2=new T.Color(estilo?.solo[1]??"#87924e"),folha=new T.Color(estilo?.solo[2]??"#9da460");
  const estratos=estilo?.estratos.map(c=>new T.Color(c))??camadas;
  const acabamentoBase=estilo?new T.Color(estilo.fundo):rocha, acabamentoBorda=estilo?folha:verde;
  const rochas: {x:number;y:number;base:number;peso:number;angulo:number}[]=[];
  function vert(x:number,y:number,h:number,tom:T.Color,nx:number,ny:number,nz:number){
    const mag=Math.hypot(nx,ny,nz)||1;
    p.push((x-X.x)/X.escala,h,(y-X.y)/X.escala);col.push(tom.r,tom.g,tom.b);
    normais.push(nx/mag,ny/mag,nz/mag);
  }
  const jardim=!estilo, calcario=new T.Color("#a29171"), sombraVerde=new T.Color("#4e613c");
  const neve=new T.Color("#e2edf0"),ardosia=new T.Color("#678093");
  const basalto=new T.Color("#322b36"),cinzaVioleta=new T.Color("#9c839d");
  const micelio=new T.Color("#ac7796"),sombraDeEsporos=new T.Color("#463652");
  const tinta=new T.Color("#554742"),folhagemViva=new T.Color("#64704a"),calcoDoAtrio=new T.Color("#a89266");
  const azinhavre=new T.Color("#627b62"),minerioCobre=new T.Color("#be7c55"),ferroVelho=new T.Color("#5e4034");
  const fuligem=new T.Color("#32282b"),dunaCinza=new T.Color("#b4a08c");
  const rumoCinza=campo.acaso(64511)*Math.PI;
  const mica=new T.Color("#b5d0eb"),obsidiana=new T.Color("#384e76");
  const giz=new T.Color("#efe1cd"),argila=new T.Color("#a48a88");
  const escoria=new T.Color("#544132"),pirita=new T.Color("#b79a62");
  const areiaSeca=new T.Color("#c6b797"),areiaMolhada=new T.Color("#746e50");
  const turfa=new T.Color("#38462a"),limo=new T.Color("#869054");
  const vTopo=(q:Ponto)=>{
    const fresco=Math.sin(q.x*.28+q.y*.63)*Math.cos(q.y*.39-q.x*.25);
    co.copy(solo1).lerp(solo2,.47+fresco*.30);
    if(jardim){
      const desgaste=q.desgaste??=desgasteDeTrilhaJardim(campo,q.x,q.y);
      const mosaico=.5+.27*Math.sin(q.x*1.85+q.y*.74)*Math.sin(q.y*1.16-q.x*.69)+.20*Math.sin(q.x*.62+Math.cos(q.y*.53));
      co.lerp(sombraVerde,.32*mosaico).lerp(calcario,desgaste*(.49+.16*mosaico));
    }
    if(estilo?.esporos){
      const mancha=.52+.25*Math.sin(q.x*.98+q.y*.76+Math.sin(q.y*.47)*1.3)+.23*Math.cos(q.y*.93-q.x*.69);
      const alastro=.5+.5*Math.sin(q.x*.41-q.y*.38);
      co.lerp(sombraDeEsporos,(1-mancha)*.54).lerp(micelio,Math.max(0,mancha-.32)*alastro*.60);
    }
    if(estilo?.biblioteca){
      const dobra=.5+.25*Math.sin(q.x*.87+q.y*.59)+.25*Math.cos(q.y*.82-q.x*.46);
      const trilha=campo.classe(q.x,q.y)==="trilha"||campo.classe(q.x,q.y)==="ponte";
      co.lerp(trilha?calcoDoAtrio:folhagemViva,dobra*(trilha?.51:.31)).lerp(tinta,(1-dobra)*.22);
    }
    if(estilo?.cobre){
      const rasgo=Math.sin(q.x*.95-q.y*.79+Math.sin(q.x*.53+q.y*.45)*.78);
      const azinh=(.5+.5*Math.cos(q.x*.86+q.y*.34+Math.sin(q.y*.52)));
      co.lerp(minerioCobre,.38*azinh).lerp(azinhavre,Math.pow(Math.max(0,rasgo),6)*azinh*.73);
      co.lerp(ferroVelho,.15*(1-azinh));
    }
    if(estilo?.cinza){
      const u=q.x*Math.cos(rumoCinza)+q.y*Math.sin(rumoCinza),v=q.y*Math.cos(rumoCinza)-q.x*Math.sin(rumoCinza);
      const onda=.53+.25*Math.sin(u*.88+Math.sin(v*.53)*.92)+.22*Math.cos(v*.29+u*.21);
      const queima=.5+.5*Math.cos(u*.23+v*.71+Math.sin(u*.79));
      co.lerp(fuligem,queima*.34).lerp(dunaCinza,onda*.48);
    }
    if(estilo?.vidro){
      const costura=Math.sin(q.x*.63-q.y*.84+Math.sin(q.y*.61)*.88);
      const placa=.5+.5*Math.cos(q.x*.88+q.y*.65);
      co.lerp(obsidiana,placa*.39).lerp(mica,Math.pow(Math.max(0,costura),4)*.40);
    }
    if(estilo?.sal){
      const f=.54+.23*Math.sin(q.x*.89+q.y*.55+Math.sin(q.y*.76)*1.53)+.23*Math.cos(q.x*.48-q.y*.87);
      co.lerp(argila,.30*f).lerp(giz,Math.max(0,f-.23)*.72);
    }
    if(estilo?.mina){
      const corte=.50+.26*Math.sin(q.x*.77+q.y*.28+Math.sin(q.y*.75)*1.71)+.24*Math.cos(q.x*.31-q.y*.95);
      const veio=Math.pow(Math.max(0,Math.sin(q.x*1.91+q.y*.94+Math.sin(q.y*.59)*2.27)),5);
      co.lerp(escoria,.45*corte).lerp(pirita,.24*veio*(1-corte*.7));
    }
    if(estilo?.costa){
      const margem=campo.aberto?3:Math.abs(campo.secao(q.x,q.y).banda)-campo.margem;
      const ondula=.50+.27*Math.sin(q.y*2.54+Math.cos(q.x*.75)*2.30)+.23*Math.cos(q.x*.36+q.y*1.14);
      co.lerp(areiaMolhada,.68*Math.max(0,1-margem*.64)).lerp(areiaSeca,ondula*.62*Math.min(1,.25+margem*.51));
    }
    if(estilo?.brejo){
      const molhado=.50+.24*Math.sin(q.y*.86+Math.cos(q.x*.93)*1.71)+.26*Math.cos(q.x*1.07+q.y*.33);
      const margem=campo.aberto?0:Math.max(0,1-(Math.abs(campo.secao(q.x,q.y).banda)-campo.margem)*.65);
      co.lerp(turfa,Math.min(.76,.32*molhado+.49*margem)).lerp(limo,.28*Math.max(0,molhado-margem*.63));
    }
    if(estilo?.eclipse){
      const veios=.52+.26*Math.sin(q.x*1.22+q.y*.47+Math.cos(q.y*.42)*1.75)+.22*Math.cos(q.x*.46-q.y*.89);
      const caminho=campo.classe(q.x,q.y)==="trilha";
      co.lerp(basalto,caminho?.29:.13).lerp(cinzaVioleta,Math.max(0,veios-.39)*(caminho?.36:.57));
    }
    if(estilo?.geada){
      const neveFina=.52+.24*Math.sin(q.y*1.66+Math.sin(q.x*.61)*1.8)+.24*Math.cos(q.x*1.13-q.y*.72);
      const trilha=campo.classe(q.x,q.y)==="trilha";
      co.lerp(ardosia,trilha?.36:.10).lerp(neve,Math.max(0,neveFina-.19)*(trilha?.31:1.05));
    }
    if(limiteVisualJardim(campo,q.x,q.y)<.21)co.lerp(folha,.28);
    const dx=campo.altura(q.x-.04,q.y)-campo.altura(q.x+.04,q.y);
    const dz=campo.altura(q.x,q.y-.04)-campo.altura(q.x,q.y+.04);
    vert(q.x,q.y,campo.altura(q.x,q.y),co,dx,.08/X.escala,dz);
  };
  const ponto=(x:number,y:number):P=>({x,y,s:limiteVisualJardim(campo,x,y)});
  function estrato(v:Ponto,lin:number){
    const dir=sair(campo,v.x,v.y),g=dobra(v.x,v.y);
    const q=avanco[lin]*g,h=campo.altura(v.x,v.y);
    const base=h+(BASE_BARRANCO_JARDIM-h)*cotas[lin];
    return {x:v.x+dir.x*q,y:v.y+dir.y*q,z:base,nx:dir.x,nz:dir.y};
  }
  function costurar(a:Ponto,b:Ponto){
    const dir=sair(campo,(a.x+b.x)/2,(a.y+b.y)/2);
    if((b.y-a.y)*dir.x-(b.x-a.x)*dir.y<0)[a,b]=[b,a];
    for(let j=0;j<cotas.length-1;j++){
      const u=estrato(a,j),v=estrato(b,j),w=estrato(b,j+1),n=estrato(a,j+1);
      const barulho=.79+.22*Math.sin((a.x+b.x)*2.9+(a.y+b.y)*1.6)+.09*Math.cos(a.y*12);
      co.copy(estratos[j]).lerp(acabamentoBase,.14).multiplyScalar(barulho);
      if(j===0)co.lerp(acabamentoBorda,.57);
      const ny=j===0?.84:j===1?.46:.30;
      vert(u.x,u.y,u.z,co,u.nx,ny,u.nz);vert(v.x,v.y,v.z,co,v.nx,ny,v.nz);
      co.lerp(escuro,j>2?.18:.07);vert(w.x,w.y,w.z,co,w.nx,ny,w.nz);
      vert(w.x,w.y,w.z,co,w.nx,ny,w.nz);vert(n.x,n.y,n.z,co,n.nx,ny,n.nz);
      co.multiplyScalar(1.08);vert(u.x,u.y,u.z,co,u.nx,ny,u.nz);
    }
    const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,indice=Math.floor(x*57)+Math.floor(y*117)*719;
    if(campo.acaso(indice+65007)<.078){
      const o=estrato({x,y},2);
      rochas.push({x:o.x,y:o.y,base:o.z-.15,peso:.25+campo.acaso(indice+83013)*.41,angulo:campo.acaso(indice+92159)*Math.PI});
    }
  }
  function recortar(tri:P[]){
    const dentro:P[]=[],cortes:P[]=[];
    for(let i=0;i<3;i++){
      const a=tri[i],b=tri[(i+1)%3];
      if(a.s>=0)dentro.push(a);
      if((a.s>=0)!==(b.s>=0)){const q=dividir(a,b);dentro.push(q);cortes.push(q);}
    }
    for(let i=1;i+1<dentro.length;i++){vTopo(dentro[0]);vTopo(dentro[i]);vTopo(dentro[i+1]);}
    if(cortes.length===2)costurar(cortes[0],cortes[1]);
  }
  // Recorte bilinear das bordas: evita o serrilhado de recortar o quadrado inteiro.
  const s=.325,nx=157,ny=152,amostra=Array.from({length:(nx+1)*(ny+1)},(_,i)=>
    ponto((i%(nx+1))*s-11.5,Math.floor(i/(nx+1))*s-16));
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
    const a=amostra[y*(nx+1)+x],b=amostra[y*(nx+1)+x+1],c=amostra[(y+1)*(nx+1)+x],d=amostra[(y+1)*(nx+1)+x+1];
    recortar([a,c,d]);recortar([a,d,b]);
  }
  const geometria=new T.BufferGeometry();
  geometria.setAttribute("position",new T.Float32BufferAttribute(p,3));geometria.setAttribute("color",new T.Float32BufferAttribute(col,3));
  geometria.setAttribute("normal",new T.Float32BufferAttribute(normais,3));
  return {geometria,rochas};
}

export function materialJardimTalhado(estilo?:EstiloTalude,bioma?:string,semente=0){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94});
  const grain=(estilo?.grao??1).toFixed(2);
  const wet=(estilo?.inundacao??1).toFixed(2);
  m.customProgramCacheKey=()=>"wilddraw-estratos-v3-"+grain+"-"+wet+"-"+Boolean(estilo)+"-"+Boolean(estilo?.sal)+"-"+Boolean(estilo?.vidro)+"-"+Boolean(estilo?.cinza)+"-"+Boolean(estilo?.cobre)+"-"+Boolean(estilo?.biblioteca)+"-"+Boolean(estilo?.esporos)+"-familia-"+Boolean(bioma);
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vCampoRocha;");
    s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvCampoRocha=position;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vCampoRocha;");
    s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec3 q=vCampoRocha;
      float grao=fract(sin(dot(floor(q*78.),vec3(12.9898,78.233,37.719)))*43758.5453123);
      float v0=sin(q.x*39.+sin(q.z*44.)*2.0)*sin(q.z*38.+sin(q.y*31.));
      float agregado=sin(q.x*9.2+q.z*12.1)*cos(q.z*9.7-q.y*9.);
      ${!estilo ? `vec2 m=floor(q.xz*84.);
      float manchas=fract(sin(dot(m,vec2(75.31,29.99)))*22422.36);
      float sombra=sin(q.x*57.+q.z*41.)*.5+.5;
      diffuseColor.rgb*=.93+manchas*.12+sombra*.026;` : ""}
      ${estilo?.sal ? `vec2 sal=q.xz*5.8+vec2(.17*sin(q.z*9.),.14*sin(q.x*8.));
      vec2 cela=floor(sal), fr=fract(sal);
      float d0=8.,d1=9.;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 viz=vec2(float(i),float(j)),dist=viz+vec2(.5)+.66*(fract(sin(vec2(dot(cela+viz,vec2(89.3,17.1)),dot(cela+viz,vec2(16.7,91.2))))*31263.43)-.5)-fr;
        float d=dot(dist,dist);
        d1=min(d1,max(d0,d));d0=min(d0,d);
      }
      float fissura=1.-smoothstep(.008,.067,d1-d0);
      vec2 deriv=vec2(length(dFdx(q)),length(dFdy(q)));
      float relevo=abs(normalize(cross(dFdx(q),dFdy(q))).y);
      float faixa=smoothstep(.05,.52,sin(q.x*2.1+q.z*2.3)*sin(q.z*1.5-q.x*.72));
      diffuseColor.rgb*=1.-.16*fissura*faixa*relevo*(1.-smoothstep(.04,.19,max(deriv.x,deriv.y)));
      ` : ""}
      ${estilo?.vidro ? `float volta=sin(q.x*2.7+q.z*1.9)*cos(q.x*.89-q.z*2.4);
      float falha=abs(sin(q.x*8.7-q.z*5.2+volta*3.1+sin(q.z*8.9)*.23));
      float faixa=sin(q.z*6.2+q.x*1.4+volta*.80)*sin(q.x*4.6-q.z*2.1);
      float linha=(1.-smoothstep(.015,.14,falha))*smoothstep(.13,.69,faixa);
      float topo=abs(normalize(cross(dFdx(q),dFdy(q))).y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.64,.78),linha*.23*topo);` : ""}
      ${estilo?.cinza ? `float curva=q.x*.72+q.z*.44+sin(q.x*2.4-q.z*3.2)*.37;
      float vento=sin(curva*27.0+sin(q.x*2.1+q.z*.96)*1.5);
      float dunas=smoothstep(-.19,.71,sin(q.z*1.6+q.x*.76)*cos(q.x*1.3-q.z*.43));
      float topoCinza=abs(normalize(cross(dFdx(q),dFdy(q))).y);
      diffuseColor.rgb*=1.+vento*.069*dunas*topoCinza;` : ""}
      ${estilo?.cobre ? `float veio=abs(sin(q.x*15.2-q.z*8.8+q.y*7.3+sin(q.x*6.7+q.z*8.5)*.56));
      float faixaC=smoothstep(.26,.71,sin(q.x*2.9-q.z*1.9)*sin(q.z*3.1+q.x*1.2));
      float detalhe=(1.-smoothstep(.022,.15,veio))*faixaC;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.31,.22),detalhe*.26);` : ""}
      ${estilo?.biblioteca ? `vec2 quad=q.xz*5.8;
      quad.x+=.5*mod(floor(quad.y),2.);
      vec2 g=floor(quad),f=fract(quad);
      float manchas=sin(q.x*2.9+q.z*1.7)*cos(q.z*3.2-q.x*1.9);
      float linhas=1.-smoothstep(.011,.046,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
      float sombra=fract(sin(dot(g,vec2(67.4,29.5)))*28717.2);
      float tampo=abs(normalize(cross(dFdx(q),dFdy(q))).y);
      diffuseColor.rgb*=1.+tampo*smoothstep(-.49,.49,manchas)*((sombra-.57)*.081-linhas*.108);` : ""}
      ${estilo?.esporos ? `vec2 fEsp=q.xz*5.61+vec2(.49*sin(q.z*5.3),.53*cos(q.x*4.7));
      float veEsp=abs(sin(fEsp.x+fEsp.y));
      float ramoEsp=abs(sin(fEsp.x*1.18-fEsp.y*1.93+sin(fEsp.x)*.41));
      float mascEsp=smoothstep(.16,.67,cos(q.x*2.6-q.z*2.4)*sin(q.z*3.6+q.x*2.7));
      float rede=max(1.-smoothstep(.022,.09,veEsp),.59*(1.-smoothstep(.019,.103,ramoEsp)));
      float tetoEsp=abs(normalize(cross(dFdx(q),dFdy(q))).y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.29,.43),rede*mascEsp*tetoEsp*.105);` : ""}
      diffuseColor.rgb*=.94+(grao-.4)*.108*${grain}+v0*.04*${grain}+agregado*.11*${wet};
    `);
    if(bioma)incluirTexturaFamiliaWilddraw(s,bioma,semente);
  };
  return m;
}
