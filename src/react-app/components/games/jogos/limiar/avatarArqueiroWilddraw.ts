import {amostrarPinturaAvatarWilddraw,capaPintadaWilddraw,capuzPintadoWilddraw} from "./avatarPintadoWilddraw.ts";
import {cosmeticoDoAvatarWilddraw} from "./cosmeticosVisuaisWilddraw.ts";
import {cosmeticoCristalinoValido,type CosmeticoCristalinoId} from "./catalogoCristalinoWilddraw.ts";
import {ossosCosmeticoCristalinoWilddraw,ornamentosCosmeticosCristalinosWilddraw,ornamentosJoiasCristalinasWilddraw} from "./ornamentosCristalinosWilddraw.ts";
import {ornamentosAprimoramentosWilddraw,ossosAprimoradosWilddraw} from "./ornamentosAprimoramentosWilddraw.ts";
import type {VisualAprimoramentosWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import {aplicarAcabamentoKitWilddraw,materialKitWilddraw,codigoMaterialKitWilddraw,instalarMicrotexturaKitWilddraw} from "./acabamentoKitWilddraw.ts";
import {ajustarMalhaLootBiomasWilddraw,colorirLootBiomasWilddraw,ornamentosLootBiomasWilddraw} from "./ornamentosLootBiomasWilddraw.ts";
import type {QuedaAvatarWilddraw} from "./quedaAvatarWilddraw.ts";
import type {ReacaoAvatarWilddraw} from "./reacoesAvatarWilddraw.ts";
import type {EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";
import {aprimoramentosDoAvatarWilddraw,normalizarAprimoramentosAvatarWilddraw,equipamentosDoAvatarWilddraw,equipamentoVisualTemWilddraw,normalizarEquipamentoVisualAvatarWilddraw} from "./equipamentoVisualAvatarWilddraw.ts";
import type {AmostraMovimentoAvatarWilddraw} from "./movimentoAvatarWilddraw.ts";
import {BIOTIPO_PADRAO_WILDDRAW,FORMAS_BIOTIPO_WILDDRAW,biotipoDeAvatarWilddraw,type BiotipoWilddraw} from "./perfilAvatarWilddraw.ts";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PELES, CORES_CABELO, CORES_OLHOS, BATONS, avatarPadrao, type AvatarConfig } from "../../../../utils/avatar.ts";

/**
 * Guardião de Wilddraw. Fonte procedural própria, sem fotos/texturas externas.
 * X = frente, Y = esquerda do modelo (oposto ao lado de tela), Z = altura.
 * O rig independente segue as âncoras do arco do motor sem duplicar arma/disparo.
 */
type P=[number,number,number];
type Anel={z:number;rx:number;ry:number;cx?:number;cy?:number};
const V=(p:P)=>new T.Vector3(...p);
const Z=new T.Vector3(0,0,1);
const TAU=Math.PI*2;
const BONE=["torso","cabeça","capa","bracoA","antebracoA","maoA","bracoB","antebracoB","maoB","coxaA","canelaA","peA","coxaB","canelaB","peB"] as const;
type Osso=typeof BONE[number];
type EstiloArqueiro={pele:string;cabelo:string;olhos:string;barba:string;tecido:string;tecidoClaro:string;tecidoEscuro:string;tracoFeminino:boolean};
const misturar=(a:string,b:string,t:number)=>"#"+new T.Color(a).lerp(new T.Color(b),t).getHexString();
export function estiloAvatarArqueiroWilddraw(config:AvatarConfig=avatarPadrao(1),corEquipe="#4e9c76"):EstiloArqueiro{
 const pele=PELES[config.pele]??PELES.p3,cabelo=CORES_CABELO[config.corCabelo]??CORES_CABELO.castanho;
 const tecido=misturar(corEquipe,"#536248",.67);
 return {pele,cabelo,olhos:CORES_OLHOS[config.corOlhos]??CORES_OLHOS.castanho,barba:cabelo,tecido,
  tecidoClaro:misturar(tecido,"#bca477",.30),tecidoEscuro:misturar(tecido,"#22352f",.38),tracoFeminino:config.tracos==="feminino"};
}

/** Interpolação dos perfis sem degraus entre clavícula, cintura e maxilar. */
function perfilSuave(aneis:Anel[],sub=2){
 const out:Anel[]=[];const lerp=(a:number,b:number,c:number,d:number,t:number)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let i=0;i<aneis.length-1;i++)for(let j=0;j<sub;j++){
  const a=aneis[Math.max(0,i-1)],b=aneis[i],c=aneis[i+1],d=aneis[Math.min(aneis.length-1,i+2)],t=j/sub;
  const n=(k:keyof Anel)=>lerp(a[k]??0,b[k]??0,c[k]??0,d[k]??0,t);
  out.push({z:T.MathUtils.lerp(b.z,c.z,t),rx:Math.max(.001,n("rx")),ry:Math.max(.001,n("ry")),cx:n("cx"),cy:n("cy")});
 }out.push(aneis[aneis.length-1]);return out;
}
const gauss=(v:number,m:number,s:number)=>Math.exp(-1*((v-m)/s)**2);
/** Escultura cartoon própria: cabeça redonda, queixo suave, olhos grandes e nariz
 * arredondado integram a mesma superfície. As opções do NordTool definem os traços. */
function perfilCartoon(config:AvatarConfig){
 const feminino=config.tracos==="feminino"?.94:1;
 return perfilSuave([{z:-.025,rx:.052,ry:.052,cx:.022},{z:.004,rx:.059,ry:.054,cx:.028},{z:.035,rx:.090,ry:.083*feminino,cx:.025},{z:.080,rx:.117,ry:.112*feminino,cx:.010},{z:.129,rx:.130,ry:.132},{z:.185,rx:.133,ry:.139},{z:.240,rx:.128,ry:.132},{z:.293,rx:.103,ry:.110},{z:.337,rx:.060,ry:.063},{z:.353,rx:.010,ry:.011}],3);
}
function relevoCartoon(a:Anel,theta:number){
 const f=Math.max(0,Math.cos(theta)),y=Math.sin(theta)*a.ry,z=a.z;
 const orbita=-.015*gauss(Math.abs(y),.061,.034)*gauss(z,.185,.030),malar=.012*gauss(Math.abs(y),.068,.039)*gauss(z,.124,.033);
 const nariz=gauss(y,0,.032)*(.010*gauss(z,.156,.043)+.018*gauss(z,.129,.024));
 const boca=.007*gauss(y,0,.043)*gauss(z,.080,.019);
 return f*f*(orbita+malar+nariz+boca);
}
function cabecaNordtool(config:AvatarConfig){return volume(perfilCartoon(config),36,relevoCartoon);}
function frenteCartoon(perfil:Anel[],y:number,z:number){
 let i=0;while(i<perfil.length-2&&perfil[i+1].z<z)i++;
 const lo=perfil[i],hi=perfil[i+1],u=T.MathUtils.clamp((z-lo.z)/Math.max(.00001,hi.z-lo.z),0,1);
 const a={z,rx:T.MathUtils.lerp(lo.rx,hi.rx,u),ry:T.MathUtils.lerp(lo.ry,hi.ry,u),cx:T.MathUtils.lerp(lo.cx??0,hi.cx??0,u)};
 const theta=Math.asin(T.MathUtils.clamp(y/a.ry,-.99,.99));
 return a.cx+Math.cos(theta)*a.rx+relevoCartoon(a,theta);
}
function sorrisoCartoon(perfil:Anel[]){
 const g=new T.BufferGeometry(),pos:number[]=[],idx:number[]=[],n=18;
 for(let i=0;i<=n;i++){const u=i/n*2-1,y=.036*u,z=.079+.009*u*u,w=.0028*Math.sqrt(Math.max(.05,1-u*u));for(const lado of [-1,1]){const q=z+lado*w;pos.push(frenteCartoon(perfil,y,q)+.0013,y,q);}}
 for(let i=0;i<n;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
 g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
/** Globo/córnea cartoon: lente sobre a superfície esculpida, íris/pupila integradas nas cores dos vértices. */
function olhoNordtool(lado:number,config:AvatarConfig){
 const perfil=perfilCartoon(config),formato=config.formatoOlhos,wx=formato==="grande"?1.08:formato==="pequeno"?.88:1,wy=formato==="semicerrado"?.63:formato==="redondo"?1.12:1;
 const cy=lado*.061,cz=.185,rx=.035*wx,ry=.026*wy;
 const g=new T.BufferGeometry(),pos:number[]=[],idx:number[]=[],n=24,h=8;
 for(let j=0;j<=h;j++)for(let k=0;k<=n;k++){const r=j/h,t=k/n*TAU,dy=Math.cos(t)*r*rx,dz=Math.sin(t)*r*ry*(.86+.14*Math.abs(Math.sin(t)));const y=cy+dy,z=cz+dz;pos.push(frenteCartoon(perfil,y,z)+.0024+.007*(1-r*r),y,z);}
 for(let i=0;i<h;i++)for(let k=0;k<n;k++){const a=i*(n+1)+k,b=a+1,c=a+n+1,d=c+1;idx.push(a,c,b,b,c,d);}
 g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return {g,cy,cz,perfil,rx,ry};
}
/** Superfície fechada, sem polos colapsados. Os anéis controlam anatomia e costuras. */
function volume(aneis:Anel[],n=12,relevo?:(a:Anel,theta:number)=>number){
 const pos:number[]=[],idx:number[]=[];
 for(const a of aneis)for(let i=0;i<n;i++){const theta=i*TAU/n;pos.push((a.cx??0)+Math.cos(theta)*a.rx+(relevo?.(a,theta)??0),(a.cy??0)+Math.sin(theta)*a.ry,a.z);}
 for(let k=0;k<aneis.length-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n,c=(k+1)*n+i,d=(k+1)*n+(i+1)%n;idx.push(a,b,c,b,d,c);}
 for(const extremidade of [0,aneis.length-1]){const a=aneis[extremidade],centro=pos.length/3;pos.push(a.cx??0,a.cy??0,a.z);
  for(let i=0;i<n;i++){const u=extremidade*n+i,v=extremidade*n+(i+1)%n;if(extremidade===0)idx.push(centro,v,u);else idx.push(centro,u,v);}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
/** Peitoral curvado acompanha a expansão do tórax e a cintura, sem placa plana solta. */
function peitoralEsculpido(){
 const perf=perfilSuave([{z:.263,rx:.139,ry:.027},{z:.279,rx:.143,ry:.122},{z:.35,rx:.151,ry:.143},{z:.44,rx:.156,ry:.149},{z:.507,rx:.143,ry:.126},{z:.542,rx:.129,ry:.068},{z:.551,rx:.123,ry:.025}],2);
 const pos:number[]=[],idx:number[]=[],n=12;
 for(const a of perf)for(let i=0;i<=n;i++){const u=2*i/n-1,y=u*a.ry;const x=a.rx-.035*u*u+.004*Math.cos(u*Math.PI*3)*gauss(a.z,.40,.12);pos.push(x,y,a.z);}
 for(let j=0;j<perf.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}

function elipse(p:P,s:P,segmentos=10,rot?:P){
 const g=new T.SphereGeometry(1,segmentos,Math.max(5,Math.floor(segmentos*.66)));g.scale(...s);if(rot){g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);}g.translate(...p);return g;
}
function haste(a:P,b:P,rA:number,rB=rA,n=7){
 const va=V(a),vb=V(b),delta=vb.clone().sub(va),d=delta.length();
 const g=new T.CylinderGeometry(rB,rA,Math.max(.0001,d),n,1);g.rotateX(Math.PI/2);
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Z,delta.normalize()));g.translate(...va.add(vb).multiplyScalar(.5).toArray());return g;
}
function aljavaMoldada(a:P,b:P){
 const v=V(a),d=V(b).sub(v),len=d.length();
 const g=volume(perfilSuave([{z:0,rx:.035,ry:.042},{z:.025,rx:.048,ry:.054},{z:len*.32,rx:.052,ry:.057},{z:len*.77,rx:.058,ry:.062},{z:len*.93,rx:.067,ry:.065},{z:len,rx:.064,ry:.062}],2),18,(a,t)=>.002*Math.cos(t*7+a.z*4));
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Z,d.normalize()));g.translate(v.x,v.y,v.z);return g;
}
function caixa(p:P,s:P,rot=0){const g=new T.BoxGeometry(...s);g.rotateZ(rot);g.translate(...p);return g;}
function capilar(config:AvatarConfig,forma:string){
 // O cabelo nasce no couro cabeludo, com linha frontal alta e nuca mais baixa.
 const pos:number[]=[],idx:number[]=[],n=32,h=12;
 for(let k=0;k<=h;k++)for(let i=0;i<n;i++){
  const a=i*TAU/n,c=Math.cos(a),frente=Math.max(0,c);
  const comprido=["longo","longoLiso","cachosLongos","chanel","trancas","dreads"].includes(forma);const fim=forma==="raspado"?1.43:1.92-.99*frente+.075*Math.sin(a*5+.7)*frente+.025*Math.cos(a*13)*(1-frente)+(comprido?(forma==="chanel"?.32:forma==="longoLiso"?.90:forma==="dreads"?.82:.66)*(1-frente):0)+(["franja","topete"].includes(forma)?.23*frente*(.5+.5*Math.cos(a*3)) :0);
  const phi=.06+(fim-.06)*k/h;
  const cacheado=["ondulado","cacheado","afro","cachosLongos"].includes(config.cabelo);const cordas=forma==="trancas"||forma==="dreads",fios=cordas?(forma==="trancas"?8:10):cacheado?11:17;const curto=forma==="curto";const ond=(cordas?.013:cacheado?.014:curto?.0065:forma==="longoLiso"?.0018:.0035)*Math.sin(a*fios+k*(cordas?.24:.57))*Math.sin(phi)+.002*Math.sin(a*23-k*.52);
  const extra=forma==="topete"?.041*frente*(1-k/h):forma==="moicano"?.048*(1-k/h)*(1-Math.abs(Math.sin(a))):forma==="afro"?.024:0;
  pos.push((.151+ond)*Math.cos(a)*Math.sin(phi)-.001,(.156+ond)*Math.sin(a)*Math.sin(phi),.187+(.184+extra)*Math.cos(phi));
 }
 for(let k=0;k<h;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n,c=(k+1)*n+i,d=(k+1)*n+(i+1)%n;idx.push(a,c,b,b,c,d);}
 const top=pos.length/3;pos.push(-.001,0,.376+(forma==="afro"?.024:forma==="moicano"?.015:0));for(let i=0;i<n;i++)idx.push(top,i,(i+1)%n);
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
/** Capuz de linho do kit inicial: volume dobrado envolvendo nuca/orelhas, rosto aberto. */
function capuzLinhoWilddraw(penumbra=false){
 const pos:number[]=[],idx:number[]=[],n=24,h=10;
 for(let k=0;k<=h;k++)for(let i=0;i<n;i++){
  const t=i/n*TAU,f=Math.max(0,Math.cos(t)),phi=.045+(2.34-1.37*f-.045)*k/h;
  const ond=.007*Math.cos(t*7+k*.38)*Math.sin(phi),estrela=penumbra?1+.045*Math.cos(t*3)*Math.sin(phi):1,x=(.165+ond)*Math.cos(t)*Math.sin(phi)*estrela-.006-(penumbra?.018*(1-k/h):0),y=(.170+ond)*Math.sin(t)*Math.sin(phi)*estrela,z=.183+(.201+.005*Math.sin(t*4)+(penumbra?.024*(1-k/h):0))*Math.cos(phi);
  pos.push(x,y,z);
 }
 for(let k=0;k<h;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n,c=(k+1)*n+i,d=(k+1)*n+(i+1)%n;idx.push(a,c,b,b,c,d);}
 const topo=pos.length/3;pos.push(penumbra?-.024:-.006,0,penumbra?.408:.384);for(let i=0;i<n;i++)idx.push(topo,i,(i+1)%n);
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function capa(drape:number,espinho=false){
 // Manto preso nos ombros: gola curva, pregas que nascem da nuca, barra arredondada.
 const pos:number[]=[],idx:number[]=[],w=17,h=15;
 for(let k=0;k<h;k++)for(let i=0;i<w;i++){
  const s=i/(w-1)*2-1,v=k/(h-1),larg=.156+.070*Math.sin(v*Math.PI*.67);
  const ond=(.004+.012*v)*Math.cos(s*13+v*.73)+(espinho?.009*Math.cos(s*24+v*11)*v:0);
  const x=-.121+.068*Math.abs(s)*(1-v)-.032*v-.032*v*v+ond+drape*s*.012*v;
  const y=s*larg*(1+.018*Math.sin(v*8+s*7));
  const z=-.017*Math.abs(s)-.46*v+.040*Math.abs(s)*v*v+.006*Math.sin(s*9)*v*v+(espinho?.027*Math.cos(s*15)*v**5:0);
  pos.push(x,y,z);
 }
 for(let k=0;k<h-1;k++)for(let i=0;i<w-1;i++){const a=k*w+i,b=a+1,c=a+w,d=c+1;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export type PoseArqueiroWilddraw={
 f:number;z:number;andando:boolean;correndo?:boolean;corridaCarregamento?:boolean;caido?:boolean;semArco?:boolean;armaMaos?:{direita:P;esquerda?:P};escala?:number;movimento?:AmostraMovimentoAvatarWilddraw;reacao?:ReacaoAvatarWilddraw;queda?:QuedaAvatarWilddraw;
 arco:{recuo:number;mao:number;nock:number;tensao:number;torso:number;preparo?:number;puxada?:number;soltura?:number;recuperacao?:number;impulso?:number};
};
export const POSE_ARQUEIRO_BASE_WILDDRAW:PoseArqueiroWilddraw={f:0,z:0,andando:false,arco:{recuo:0,mao:-.16,nock:1,tensao:0,torso:0}};
/** Cinemática visual de dois segmentos: ombro e punho ficam nas âncoras, o cotovelo
 * flexiona no plano anatômico sem deformar o comprimento do braço. */
function cotoveloNatural(ombro:P,mao:P,preferido:P,l1=.227,l2=.232):P{
 const a=V(ombro),b=V(mao),d=b.clone().sub(a),dist=Math.max(.001,d.length()),u=d.clone().divideScalar(dist);
 const raio=Math.min(dist,l1+l2-.0001),projecao=(l1*l1-l2*l2+raio*raio)/(2*raio),altura=Math.sqrt(Math.max(0,l1*l1-projecao*projecao));
 const lateral=V(preferido).sub(a);lateral.addScaledVector(u,-lateral.dot(u));if(lateral.lengthSq()<.00001)lateral.set(0,0,-1);
 const c=a.addScaledVector(u,Math.min(dist,projecao)).addScaledVector(lateral.normalize(),altura);return [c.x,c.y,c.z];
}
/** Todas as ancoragens do tronco seguem o mesmo pivô da inclinação; o arco permanece independente. */
function rotacaoTronco(p:PoseArqueiroWilddraw,biotipo:BiotipoWilddraw=BIOTIPO_PADRAO_WILDDRAW):T.Euler{
 const m=p.movimento,r=p.reacao,imp=p.arco.impulso??0,puxada=p.arco.puxada??0;return new T.Euler((m?.inclinacaoLado??0)+(r?.inclinacaoLado??0),FORMAS_BIOTIPO_WILDDRAW[biotipo].postura-.03*p.arco.tensao-.037*imp+.022*puxada+(m?.inclinacaoFrente??0)+(r?.inclinacaoFrente??0),-.035*p.arco.tensao-.050*puxada+.024*imp+(m?.torcao??0)+(r?.torcao??0));
}
function pontoTronco(p:PoseArqueiroWilddraw,local:P,biotipo:BiotipoWilddraw=BIOTIPO_PADRAO_WILDDRAW):P{
 const v=V(local).applyEuler(rotacaoTronco(p,biotipo));return [v.x+(p.movimento?.pesoX??0)+(p.reacao?.pesoX??0),v.y+(p.movimento?.pesoY??0)+(p.reacao?.pesoY??0),v.z+p.z+(p.reacao?.altura??0)];
}
/** Posições no modelo; as mãos coincidem com os pontos usados pelo arco atual. */
export function ancorasArqueiroWilddraw(p:PoseArqueiroWilddraw,biotipo:BiotipoWilddraw=BIOTIPO_PADRAO_WILDDRAW){
 const forma=FORMAS_BIOTIPO_WILDDRAW[biotipo];
 const {f,z,arco,movimento}=p,pegada=.46+arco.recuo;const pesoX=movimento?.pesoX??0,pesoY=movimento?.pesoY??0;
 const bracos=[
  {ombro:pontoTronco(p,[.026,.163*forma.ombros,.535+forma.ombroZ],biotipo),cotovelo:[.24,.16,.52+z] as P,mao:[pegada,.07,.58+z+arco.torso*.32] as P},
  {ombro:pontoTronco(p,[-.025,-.165*forma.ombros,.535+forma.ombroZ],biotipo),cotovelo:[.12,-.23,.54+z] as P,mao:[pegada+arco.mao,.07-.12*(1-arco.nock),.58+z+arco.recuo*.35] as P},
 ];
 bracos[0].cotovelo=cotoveloNatural(bracos[0].ombro,bracos[0].mao,[.23,.225*forma.ombros,.49+z],.227+forma.ombroZ*.22,.232+forma.ombroZ*.22);bracos[1].cotovelo=cotoveloNatural(bracos[1].ombro,bracos[1].mao,[-.07-.065*(arco.puxada??0),-.30*forma.ombros,.56+z+.018*(arco.puxada??0)],.228+forma.ombroZ*.22,.238+forma.ombroZ*.22);
 if(p.semArco&&!p.correndo)for(const [i,lado] of [-1,1].entries()){const o=bracos[i],passo=lado*(movimento?.f??f)*(movimento?.intensidade??0);const k=p.queda?.soltar??1;o.cotovelo=V(o.cotovelo).lerp(V([-.025+passo*.076+pesoX,-lado*.18+pesoY,.345+z]),k).toArray() as P;o.mao=V(o.mao).lerp(V([.012+passo*.10+pesoX,-lado*.16+pesoY,.155+z+Math.max(0,passo)*.025]),k).toArray() as P;}
 if(p.armaMaos&&!p.caido&&!p.correndo){
   bracos[1].mao=p.armaMaos.direita;bracos[1].cotovelo=cotoveloNatural(bracos[1].ombro,bracos[1].mao,[.12,-.29*forma.ombros,.39+z],.228+forma.ombroZ*.22,.238+forma.ombroZ*.22);
   if(p.armaMaos.esquerda){bracos[0].mao=p.armaMaos.esquerda;bracos[0].cotovelo=cotoveloNatural(bracos[0].ombro,bracos[0].mao,[.17,.27*forma.ombros,.42+z],.227+forma.ombroZ*.22,.232+forma.ombroZ*.22);}
 }
 if(p.correndo)for(const [i,lado] of [-1,1].entries()){const os=bracos[i],s=lado*(movimento?.f??f)*(movimento?.intensidade??1);os.cotovelo=[-.09+s*.19+pesoX,-lado*.18+pesoY,.36+z];os.mao=[.10+s*.20+pesoX,-lado*.155+pesoY,.39+z+Math.abs(s)*.14];} if(p.corridaCarregamento)for(const [i,lado] of [-1,1].entries()){const b=bracos[i],s=lado*f,o=V(b.ombro),superior=-.23+s*.55,flexao=1.22+.07*s;const u=new T.Vector3(Math.sin(superior),-lado*.20,-Math.cos(superior)).normalize(),v=new T.Vector3(Math.sin(superior+flexao),lado*.03,-Math.cos(superior+flexao)).normalize();const c=o.addScaledVector(u,.227+forma.ombroZ*.22);b.cotovelo=c.toArray() as P;b.mao=c.addScaledVector(v,.232+forma.ombroZ*.22).toArray() as P;}
 const pernas=[-1,1].map((lado,i)=>{
  const passada=lado*f,passo=movimento?.pes[i],elevacao=passo?.elevacao??Math.max(0,passada)*(p.correndo?.17:.10);
  const v=movimento?.intensidade??(p.andando?1:0),roll=passo?.rolagem??(-Math.max(0,passada)*(p.correndo?.50:.20)),escalaPe=forma.pe;
  // Compensa a rotação da sola pelo ponto de contato (calcanhar/ponta), não move o ator.
  const xApoio=(roll>=0?.166:-.078)*escalaPe;
  const peZ=passo?-.32+.074*Math.cos(roll)+xApoio*Math.sin(roll)+elevacao:-.246+elevacao;
  const quadril:P=pontoTronco(p,[0,-lado*.090*forma.quadris,.275+forma.quadrilZ],biotipo);
  const pe:P=[passo?passo.dx+lado*.058*(1-v):passada*(p.correndo?.24:.17)+(p.andando?0:lado*.058),-lado*.135+(passo?.dy??0),peZ];
  const tornozelo:P=[pe[0]-.025*Math.cos(roll)+.08*Math.sin(roll),pe[1],pe[2]+.025*Math.sin(roll)+.08*Math.cos(roll)];
  const joelho:P=passo?cotoveloNatural(quadril,tornozelo,[.24,pe[1],.035+z],.233+forma.quadrilZ*.50,.245+forma.quadrilZ*.50):[(quadril[0]+tornozelo[0])*.5+.035+elevacao*.35,(quadril[1]+tornozelo[1])*.5,(quadril[2]+tornozelo[2])*.5+.012];
  return {quadril,joelho,tornozelo,pe,passada,rolagem:roll,contato:passo?.contato??!p.andando};
 });
 return {bracos,pernas,pegada};
}
export function criarAvatarArqueiroWilddraw(config:AvatarConfig=avatarPadrao(1),corEquipe="#4e9c76",equipamentos?:EquipamentoVisualWilddraw,aprimoramentos?:VisualAprimoramentosWilddraw,cosmetico?:CosmeticoCristalinoId|null){
 const e=estiloAvatarArqueiroWilddraw(config,corEquipe),partes:T.BufferGeometry[]=[],nomePartes:Record<string,number>={};
 const eq=equipamentos===undefined?equipamentosDoAvatarWilddraw(config):normalizarEquipamentoVisualAvatarWilddraw(equipamentos);
 const up=aprimoramentos===undefined?aprimoramentosDoAvatarWilddraw(config,eq):normalizarAprimoramentosAvatarWilddraw(aprimoramentos,eq);
 const cos=cosmetico===undefined?cosmeticoDoAvatarWilddraw(config):cosmeticoCristalinoValido(cosmetico)?cosmetico:undefined;
 const ossosUp=ossosAprimoradosWilddraw(eq,up);for(const osso of ossosCosmeticoCristalinoWilddraw(cos))ossosUp.add(osso);
 const superficiesUp=new Map<Osso,T.BufferGeometry[]>();let capturarUp=ossosUp.size>0;
 const mostraArco=equipamentoVisualTemWilddraw(eq,"arco","arco-freixo"),comGibao=equipamentoVisualTemWilddraw(eq,"torso","gibao-couro"),comLuvas=equipamentoVisualTemWilddraw(eq,"maos","luvas-costura"),
 comCalcas=equipamentoVisualTemWilddraw(eq,"pernas","calcas-viagem"),comBotas=equipamentoVisualTemWilddraw(eq,"pes","botas-vereda"),comManto=equipamentoVisualTemWilddraw(eq,"manto","manto-viajante"),
 comCapuz=eq!==undefined&&equipamentoVisualTemWilddraw(eq,"cabeca","capuz-linho");
 const espinho=eq?.manto==="manto-espinheiro",geada=eq?.pes==="botas-estufa",cristal=eq?.maos==="luvas-cristal",eclipse=eq?.torso==="gibao-eclipse",penumbra=eq?.cabeca==="capuz-penumbra";
 const tecidoBase="#766a55",sapatoBase="#645b49";
 const ocultar=(nome:string)=>
  !mostraArco&&["aljava","guarnição inferior","boca da aljava","abertura da aljava","flechas na aljava","penas da aljava","bandoleira","linha da bandoleira"].includes(nome)||
  !comGibao&&["placa peitoral","costura peitoral","rebite"].includes(nome)||
  !comLuvas&&["braçadeira","correia de couro","placa protetora","costura dos dedos"].includes(nome)||
  !comCalcas&&["joelheira","placa da canela"].includes(nome)||
  !comBotas&&nome==="amarras da bota"||
  !comManto&&["capa de viagem","broche","pedra do broche"].includes(nome);
 const couro="#654831",couroClaro="#96704d",couroSombra="#46362c",aco="#a9a38c",bronze="#d2b176",linho="#d4c69c";
 const biotipo=biotipoDeAvatarWilddraw(config),formaBiotipo=FORMAS_BIOTIPO_WILDDRAW[biotipo];
 const repouso=ancorasArqueiroWilddraw(POSE_ARQUEIRO_BASE_WILDDRAW,biotipo),bindMatrices=new Map<Osso,T.Matrix4>();
 const matriz=(o:Osso,p:P,q=new T.Quaternion(),s=new T.Vector3(1,1,1))=>bindMatrices.set(o,new T.Matrix4().compose(V(p),q,s));
 const repousoEixo=(o:Osso,a:P,b:P)=>{const d=V(b).sub(V(a));matriz(o,a,new T.Quaternion().setFromUnitVectors(Z,d.clone().normalize()),new T.Vector3(1,1,d.length()));};
 matriz("torso",[0,0,0]);matriz("cabeça",pontoTronco(POSE_ARQUEIRO_BASE_WILDDRAW,[.025,0,.681+formaBiotipo.cabecaZ],biotipo));matriz("capa",pontoTronco(POSE_ARQUEIRO_BASE_WILDDRAW,[-.031*formaBiotipo.profundidade,0,.60+formaBiotipo.ombroZ],biotipo),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),.025));
 for(const [i,sufixo] of (["A","B"] as const).entries()){
  const br=repouso.bracos[i],per=repouso.pernas[i];
  repousoEixo(("braco"+sufixo) as Osso,br.ombro,br.cotovelo);repousoEixo(("antebraco"+sufixo) as Osso,br.cotovelo,br.mao);matriz(("mao"+sufixo) as Osso,br.mao);
  repousoEixo(("coxa"+sufixo) as Osso,per.quadril,per.joelho);repousoEixo(("canela"+sufixo) as Osso,per.joelho,per.tornozelo);matriz(("pe"+sufixo) as Osso,per.pe);
 }
 /** A anatomia cartoon do biotipo modifica medidas em regiões distintas e redistribui altura:
  * peito em V, cintura, abdômen, quadris e pernas, sem escalar o ator como um todo. */
 const morfarTronco=(g:T.BufferGeometry)=>{
  const pos=g.getAttribute("position");
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),f=formaBiotipo;
   const peito=gauss(z,.46,.13),cintura=gauss(z,.28,.082),quadril=gauss(z,.13,.105);
   const largura=f.largura*((1+(f.peito-1)*peito+(f.cintura-1)*cintura+(f.quadris-1)*quadril));
   const altura=z<.275?f.quadrilZ*T.MathUtils.clamp(z/.275,0,1):z<.535?T.MathUtils.lerp(f.quadrilZ,f.ombroZ,(z-.275)/.260):T.MathUtils.lerp(f.ombroZ,f.cabecaZ,T.MathUtils.clamp((z-.535)/.146,0,1));
   const frente=T.MathUtils.smoothstep(x,-.035,.13),ventre=f.abdomen*gauss(z,.325,.12)*frente;
   pos.setXYZ(i,x*f.profundidade+ventre,y*largura,z+altura);
  }
  pos.needsUpdate=true;g.computeVertexNormals();
 };
 const add=(osso:Osso,nome:string,g:T.BufferGeometry,cor:string,colorir?:(x:number,y:number,z:number)=>T.Color)=>{
  if(ocultar(nome)){g.dispose();return;}ajustarMalhaLootBiomasWilddraw(eq,nome,g);
  if(capturarUp&&ossosUp.has(osso)){let superficies=superficiesUp.get(osso);if(!superficies){superficies=[];superficiesUp.set(osso,superficies);}superficies.push(g.clone());}
  // As variações alteram volume de geometria e não escala do ator ou hitbox.
  if(osso==="torso")morfarTronco(g);else if(osso==="capa")g.scale(formaBiotipo.profundidade,formaBiotipo.largura,1+formaBiotipo.ombroZ*1.1);else if(osso.startsWith("braco"))g.scale(formaBiotipo.bracos,formaBiotipo.bracos,1);else if(osso.startsWith("antebraco"))g.scale(formaBiotipo.antebraco,formaBiotipo.antebraco,1);else if(osso.startsWith("coxa"))g.scale(formaBiotipo.coxa,formaBiotipo.coxa,1);else if(osso.startsWith("canela"))g.scale(formaBiotipo.pernas,formaBiotipo.pernas,1);else if(osso.startsWith("mao"))g.scale(formaBiotipo.mao,formaBiotipo.mao,formaBiotipo.mao);else if(osso.startsWith("pe"))g.scale(formaBiotipo.pe,formaBiotipo.pe,1);
  if(g.index){const original=g;g=g.toNonIndexed();original.dispose();}
  if(!g.getAttribute("normal"))g.computeVertexNormals();
  for(const a of Object.keys(g.attributes))if(a!=="position"&&a!=="normal")g.deleteAttribute(a);
  const count=g.getAttribute("position").count,cores=new Float32Array(count*3),indices=new Uint16Array(count*4),pesos=new Float32Array(count*4),c=new T.Color(cor),id=BONE.indexOf(osso);
  const acabamento=materialKitWilddraw(eq,nome),pos=g.getAttribute("position"),normal=g.getAttribute("normal");const tomPintado=nome==="rosto"?"pele":nome==="túnica principal"&&(!eq?.torso||eq.torso==="gibao-couro")||nome==="capa de viagem"&&(!eq?.manto||eq.manto==="manto-viajante")||nome==="capuz de linho"&&eq?.cabeca==="capuz-linho"?"tecido":nome==="placa peitoral"&&(!eq?.torso||eq.torso==="gibao-couro")?"couro":undefined;for(let i=0;i<count;i++){const xx=pos.getX(i),yy=pos.getY(i),zz=pos.getZ(i),tom=aplicarAcabamentoKitWilddraw(acabamento,colorirLootBiomasWilddraw(eq,nome,colorir?.(xx,yy,zz)??c,xx,yy,zz),xx,yy,zz);const pintado=tomPintado?amostrarPinturaAvatarWilddraw(tom,tomPintado,xx,yy,zz,normal.getX(i),normal.getY(i),normal.getZ(i)):tom;cores[i*3]=pintado.r;cores[i*3+1]=pintado.g;cores[i*3+2]=pintado.b;indices[i*4]=id;if(osso==="torso"&&nome==="túnica principal"&&pos.getZ(i)<.23){const lado=pos.getY(i)>=0?"coxaA":"coxaB",w=.58*(1-T.MathUtils.smoothstep(pos.getZ(i),.09,.235))*T.MathUtils.smoothstep(Math.abs(pos.getY(i)),.018,.15);indices[i*4+1]=BONE.indexOf(lado);pesos[i*4]=1-w;pesos[i*4+1]=w;}else if(osso==="cabeça"&&pos.getZ(i)<.035){const w=T.MathUtils.smoothstep(pos.getZ(i),-.025,.035);indices[i*4+1]=BONE.indexOf("torso");pesos[i*4]=w;pesos[i*4+1]=1-w;}else if(osso==="capa"){const w=T.MathUtils.smoothstep(-pos.getZ(i),.035,.18);indices[i*4+1]=BONE.indexOf("torso");pesos[i*4]=w;pesos[i*4+1]=1-w;}else pesos[i*4]=1;}const coords=new Float32Array(count*3);coords.set(pos.array);g.setAttribute("wdCoord",new T.BufferAttribute(coords,3));g.setAttribute("wdMaterial",new T.BufferAttribute(new Float32Array(count).fill(codigoMaterialKitWilddraw(acabamento)),1));g.applyMatrix4(bindMatrices.get(osso)!);
  g.setAttribute("color",new T.BufferAttribute(cores,3));g.setAttribute("skinIndex",new T.BufferAttribute(indices,4));g.setAttribute("skinWeight",new T.BufferAttribute(pesos,4));
  partes.push(g);nomePartes[nome]=(nomePartes[nome]??0)+count/3;
 };
 /** Pele/tecido contínuo entre juntas. Anéis na bind pose têm pesos graduais de dois ossos,
  * em vez de cilindros fechados e separados. A rotação de cotovelo/joelho não rasga a silhueta. */
 const membro=(nome:string,origem:P,junta:P,extremo:P,superior:Osso,inferior:Osso,radios:number[],cor1:string,cor2:string)=>{
  const p0=V(origem),p1=V(junta),p2=V(extremo),d0=p1.clone().sub(p0),d1=p2.clone().sub(p1),centros:T.Vector3[]=[];
  const pos:number[]=[],idx:number[]=[],cores:number[]=[],indices:number[]=[],pesos:number[]=[],n=14,m=17;
  const acabamento=materialKitWilddraw(eq,nome),trans=(x:number)=>T.MathUtils.smoothstep(x,.73,1.27),c1=new T.Color(cor1),c2=new T.Color(cor2);
  for(let k=0;k<=m;k++){const t=-.05+2.1*k/m,pre=p0.clone().addScaledVector(d0,t),posj=p1.clone().addScaledVector(d1,t-1);
   // A interpolação perto da junta preserva o eixo e arredonda a curva.
   centros.push(pre.lerp(posj,trans(t)));
  }
  for(let k=0;k<=m;k++){
   const t=-.05+2.1*k/m,c=centros[k],a=centros[Math.max(0,k-1)],b=centros[Math.min(m,k+1)],direcao=b.clone().sub(a).normalize(),q=new T.Quaternion().setFromUnitVectors(Z,direcao);
   const rIndex=T.MathUtils.clamp(t/2*(radios.length-1),0,radios.length-1),i0=Math.floor(rIndex),r=T.MathUtils.lerp(radios[i0],radios[Math.min(radios.length-1,i0+1)],rIndex-i0)*T.MathUtils.lerp(superior.startsWith("braco")?formaBiotipo.bracos:formaBiotipo.coxa,superior.startsWith("braco")?formaBiotipo.antebraco:formaBiotipo.pernas,T.MathUtils.smoothstep(t,.68,1.28));
   const w=trans(t),cor=c1.clone().lerp(c2,T.MathUtils.smoothstep(t,.88,.98));
   for(let i=0;i<n;i++){const a=i*TAU/n,v=new T.Vector3(r*Math.cos(a),r*.94*Math.sin(a),0).applyQuaternion(q).add(c);pos.push(v.x,v.y,v.z);const tom=aplicarAcabamentoKitWilddraw(acabamento,cor,v.x,v.y,v.z);cores.push(tom.r,tom.g,tom.b);indices.push(BONE.indexOf(superior),BONE.indexOf(inferior),0,0);pesos.push(1-w,w,0,0);}
  }
  for(let k=0;k<m;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n,c=(k+1)*n+i,d=(k+1)*n+(i+1)%n;idx.push(a,b,c,b,d,c);}
  const original=new T.BufferGeometry();original.setAttribute("position",new T.Float32BufferAttribute(pos,3));original.setAttribute("wdCoord",new T.Float32BufferAttribute(pos,3));original.setAttribute("wdMaterial",new T.Float32BufferAttribute(new Float32Array(pos.length/3).fill(codigoMaterialKitWilddraw(acabamento)),1));original.setAttribute("color",new T.Float32BufferAttribute(cores,3));original.setAttribute("skinIndex",new T.Uint16BufferAttribute(indices,4));original.setAttribute("skinWeight",new T.Float32BufferAttribute(pesos,4));original.setIndex(idx);original.computeVertexNormals();
  const g=original.toNonIndexed();original.dispose();partes.push(g);nomePartes[nome]=g.getAttribute("position").count/3;
 };
 const orb=(o:Osso,n:string,p:P,s:P,cor:string,segmentos=10,rot?:P)=>add(o,n,elipse(p,s,segmentos,rot),cor);
 const seg=(o:Osso,n:string,a:P,b:P,rA:number,cor:string,rB=rA,nSeg=7)=>add(o,n,haste(a,b,rA,rB,nSeg),cor);
 const bloco=(o:Osso,n:string,p:P,s:P,cor:string,rot=0)=>add(o,n,caixa(p,s,rot),cor);
 const cintura=e.tracoFeminino?.138:.151,ombro=e.tracoFeminino?.179:.195;
 // Túnica sobre calças de viagem: cintura talhada, tronco, dobras e gola.
 add("torso","túnica principal",volume(perfilSuave([{z:.095,rx:.152,ry:.198},{z:.123,rx:.157,ry:.201},{z:.19,rx:.142,ry:.184},{z:.21,rx:.122,ry:.162},{z:.29,rx:.108,ry:cintura},{z:.36,rx:.122,ry:cintura+.014},{z:.47,rx:.139,ry:ombro*.94},{z:.53,rx:.121,ry:ombro},{z:.60,rx:.088,ry:.123},{z:.625,rx:.058,ry:.085}],2),24,(a,t)=>.006*Math.sin(t*8+a.z*21)*Math.sin(a.z*9)),e.tecido);
 // Peitoral costurado em três painéis, com borda trabalhada e rebites legíveis.
 add("torso","placa peitoral",peitoralEsculpido(),eclipse?"#30323e":couroClaro);
 const borda:P[]=[[.145,-.114,.284],[.151,-.141,.36],[.154,-.139,.445],[.142,-.117,.505],[.135,-.062,.538],[.129,0,.552],[.135,.062,.538],[.142,.117,.505],[.154,.139,.445],[.151,.141,.36],[.145,.114,.284]];
 for(let i=0;i<borda.length-1;i++)seg("torso","costura peitoral",borda[i],borda[i+1],eclipse?.005:.0038,eclipse?"#9f99b6":bronze,.0038,6);
 if(eclipse){for(const lado of [-1,1]){const pts:P[]=[[.143,lado*.10,.486],[.168,lado*.055,.451],[.160,lado*.08,.389],[.156,lado*.038,.330]];for(let i=1;i<pts.length;i++)seg("torso","fio mineral eclipse",pts[i-1],pts[i],.0055,"#897da8",.005,5);}const medal=new T.CylinderGeometry(.034,.034,.012,12);medal.rotateZ(Math.PI/2);medal.translate(.171,0,.426);add("torso","medalhao eclipse",medal,"#b9a5de");orb("torso","nucleo eclipse",[.180,.005,.426],[.008,.019,.019],"#373042",7);}
 for(const lado of [-1,1])for(let i=0;i<3;i++)orb("torso","rebite",[.154,lado*(.105+i*.018),.325+i*.055],[.0065,.0075,.0075],bronze,6);
 add("torso","cinto",volume([{z:.238,rx:.124,ry:cintura+.011},{z:.245,rx:.133,ry:cintura+.015},{z:.28,rx:.131,ry:cintura+.013},{z:.287,rx:.123,ry:cintura+.008}],14),couroSombra);
 bloco("torso","fivela",[.142,0,.262],[.026,.084,.061],bronze);bloco("torso","miolo fivela",[.158,0,.262],[.016,.057,.038],couroSombra);
 seg("torso","agulha da fivela",[.17,-.025,.262],[.17,.026,.262],.006,aco);
 orb("torso","bolsa de moedas",[-.01,-.19,.224],[.069,.052,.069],couroClaro,10);
 bloco("torso","aba da bolsa",[-.004,-.223,.255],[.093,.040,.034],couroSombra,.12);
 seg("torso","bandoleira",[.143,-.13,.52],[.16,.06,.40],.016,couroSombra,.019);
 seg("torso","bandoleira",[.16,.06,.40],[.122,.145,.26],.018,couroSombra);
 seg("torso","linha da bandoleira",[.16,-.13,.52],[.177,.06,.40],.004,bronze);
 // Gola de tecido e broche; pescoço real continua até a mandíbula.
 add("torso","gola",volume([{z:.565,rx:.105,ry:.112},{z:.60,rx:.118,ry:.10},{z:.65,rx:.071,ry:.07}],14),e.tecidoEscuro);
 orb("torso","broche",[.112,-.086,.602],[.018,.035,.034],bronze,8);
 orb("torso","pedra do broche",[.133,-.086,.602],[.009,.019,.019],e.tecidoClaro,8);
 add("capa","capa de viagem",espinho||eq?.manto&&eq.manto!=="manto-viajante"?capa(.45,espinho):capaPintadaWilddraw(20,14).scale(.82,.92,.88),espinho?"#485038":e.tecidoEscuro,(_x,y,z)=>{const naBarra=T.MathUtils.smoothstep(-z,.443,.49),naLateral=T.MathUtils.smoothstep(Math.abs(y),.176,.211);return new T.Color(espinho?"#485038":e.tecidoEscuro).lerp(new T.Color(espinho?"#a19c64":e.tecidoClaro),Math.max(naBarra,naLateral)*.23+(espinho?.12*Math.cos(y*65+z*32)**2:0));});
 if(espinho)for(const lado of [-1,1])for(let i=0;i<5;i++){const v=.22+i*.165,y=lado*(.155+.070*Math.sin(v*Math.PI*.67)),z=-.46*v+.04*v*v;seg("capa","fibras espinheiro",[-.139,y,z],[-.157,y+lado*.028,z-.025],.011,"#80784b",.0015,5);}
 // Aljava física atrás do ombro, com boca e plumas diferenciadas, sem criar o arco.
 add("torso","aljava",aljavaMoldada([-.153,-.103,.27],[-.215,-.145,.69]),couro);
 seg("torso","guarnição inferior",[-.154,-.105,.28],[-.159,-.108,.298],.047,couroSombra,.05,14);
 seg("torso","boca da aljava",[-.21,-.143,.670],[-.218,-.147,.697],.072,couroClaro,.073,18);orb("torso","abertura da aljava",[-.219,-.147,.707],[.064,.061,.005],couroSombra,12);
 for(let i=0;i<4;i++){
  const a=i*2.4,x=-.217+Math.cos(a)*.029,y=-.145+Math.sin(a)*.030,z=.79+(i%3)*.034;
  seg("torso","flechas na aljava",[x+.025,y,.57],[x-.021,y,z],.008,linho);
  for(const lado of [-1,1])orb("torso","penas da aljava",[x-.018,y+lado*.013,z-.025],[.014,.013,.043],lado===1?e.tecidoClaro:linho,6,[0,.15,lado*.3]);
 }
 // Face proveniente da base NordTool, com pálpebras, nariz, lábios e orelhas topológicos.
 const peleSombra=misturar(e.pele,"#80513b",.22),curto=config.cabelo==="raspado"||comCapuz;
 const malhaFace=cabecaNordtool(config),perfil=perfilCartoon(config);
 for(const lado of [-1,1]){const pts:P[]=[];for(let i=0;i<=6;i++){const u=i/6,y=lado*(.031+.066*u),z=.228+.010*Math.sin(u*Math.PI)-.005*u;pts.push([frenteCartoon(perfil,y,z)+.0028,y,z]);}for(let i=1;i<pts.length;i++)seg("cabeça","sobrancelha real",pts[i-1],pts[i],config.sobrancelha==="grossa"?.004:.003,misturar(e.cabelo,e.pele,.16),.0022,6);}
 add("cabeça","rosto",malhaFace,e.pele,(x,y,z)=>{
  const frente=Math.max(0,x/Math.max(.001,Math.hypot(x,y))),malar=gauss(Math.abs(y),.078,.036)*gauss(z,.126,.043)*frente;
  const labi=gauss(z,.081,.014)*gauss(y,0,.036)*T.MathUtils.smoothstep(x,.108,.129);
  const bocaColor=config.batom!=="nenhum"&&BATONS[config.batom]?BATONS[config.batom]:misturar(e.pele,"#9f5951",.45);
  const tom=new T.Color(e.pele).lerp(new T.Color("#ac655a"),malar*.18).lerp(new T.Color(bocaColor),Math.min(1,labi*.89));
  const sobr=gauss(z,.228+.006*gauss(Math.abs(y),.060,.022),config.sobrancelha==="grossa"?.006:.0045)*gauss(Math.abs(y),.060,.028)*T.MathUtils.smoothstep(x,.085,.112);
  tom.lerp(new T.Color(e.cabelo),sobr*.88);
  if(config.barba!=="nenhuma"){const low=1-T.MathUtils.smoothstep(z,.035,.095),queixo=gauss(y,0,config.barba==="cavanhaque"?.020:.06),bigode=gauss(z,.100,.010)*gauss(Math.abs(y),.022,.025)*frente;
   let w=0;if(["cheia","rala","cavanhaque"].includes(config.barba))w=low*queixo*frente;if(["cheia","bigode","cavanhaque"].includes(config.barba))w=Math.max(w,bigode);if(["cheia","costeleta"].includes(config.barba))w=Math.max(w,gauss(Math.abs(y),.084,.020)*gauss(z,.111,.043));
   tom.lerp(new T.Color(e.barba),w*(config.barba==="rala"?.48:.90));
  }
  if(curto){const linha=.160+.117*frente+.003*Math.sin(y*40);const w=T.MathUtils.smoothstep(z,linha-.010,linha+.024),fios=.94+.06*Math.sin(Math.atan2(y,x)*23+z*75);tom.lerp(new T.Color(e.cabelo).multiplyScalar(fios),w*(config.cabelo==="raspado"?.59:.98));}
  return tom;
 });
 for(const lado of [-1,1]){
  const {g,cy,cz,rx,ry}=olhoNordtool(lado,config);
  add("cabeça","olho",g,"#ded8d0",(_x,y,z)=>{const r=Math.hypot((y-cy)/.0165,(z-cz)/.0165);const tom=new T.Color("#f8f5e8");if(r<1.07){tom.set(e.olhos).multiplyScalar(.87+.13*Math.sin(Math.atan2(z-cz,y-cy)*18)**2).lerp(new T.Color("#201a17"),T.MathUtils.smoothstep(r,.83,1.1));tom.lerp(new T.Color("#100e0e"),1-T.MathUtils.smoothstep(r,.45,.55));}const brilho=gauss(y,cy-.006,.0038)*gauss(z,cz+.007,.0036);return tom.lerp(new T.Color("#f4efe4"),.65*brilho);});
  const pálpebra:P[]=[];for(let i=0;i<=7;i++){const theta=i/7*Math.PI,y=cy+rx*Math.cos(theta),z=cz+ry*Math.sin(theta)*(.86+.14*Math.sin(theta));pálpebra.push([frenteCartoon(perfil,y,z)+.0027,y,z]);}for(let i=1;i<pálpebra.length;i++)seg("cabeça","contorno dos olhos",pálpebra[i-1],pálpebra[i],.0028,peleSombra,.0025,5);
  orb("cabeça","orelha cartoon",[-.038,lado*.130,.145],[.032,.026,.045],e.pele,12);orb("cabeça","dobra da orelha",[-.024,lado*.149,.145],[.019,.005,.026],misturar(e.pele,peleSombra,.47),10);
  if(config.detalhe==="sardas")for(let i=0;i<3;i++)orb("cabeça","sardas",[.102-i*.004,lado*(.038+i*.012),.104-i*.004],[.0015,.002,.0017],peleSombra,5);
  if(config.enfeite==="argola"||config.enfeite==="perola"||config.acessorio==="brinco")orb("cabeça","brinco",[-.027,lado*.151,.114],[.008,.004,.009],config.enfeite==="perola"?"#f6e8d6":bronze,8);
 }
 add("cabeça","sorriso",sorrisoCartoon(perfil),misturar(e.pele,"#77483e",.72));
 if(!comCapuz&&config.cabelo!=="careca"&&config.cabelo!=="raspado"){
  add("cabeça","cabelo moldado",capilar(config,config.cabelo),e.cabelo,(x,y,z)=>{const a=Math.atan2(y,x),fios=Math.cos(a*13+z*32)*.5+.5;return new T.Color(e.cabelo).lerp(new T.Color("#b39c7c"),fios*.082);});
  if(["rabo","coque","mariaChiquinha"].includes(config.cabelo)){
    for(const lado of config.cabelo==="mariaChiquinha"?[-1,1]:[0]){
      orb("cabeça","coleta",[-.128,lado*.09,.214],[.053,.047,.05],e.cabelo,8);
      if(config.cabelo!=="coque"){orb("cabeça","rabo de cabelo",[-.171,lado*.09,.116],[.043,.038,.126],e.cabelo,8,[0,.25,0]);orb("cabeça","laço",[-.15,lado*.09,.212],[.016,.048,.015],bronze,8);}
    }
  }
 }
 if(comCapuz)add("cabeça","capuz de linho",penumbra||eq?.cabeca!=="capuz-linho"?capuzLinhoWilddraw(penumbra):capuzPintadoWilddraw(26,15).g,penumbra?"#413b53":"#375c3c",(x,y,z)=>{const f=Math.max(0,x/Math.max(.001,Math.hypot(x,y))),borda=.183+.201*Math.cos(2.34-1.37*f);return new T.Color(penumbra?"#413b53":eq?.cabeca==="capuz-linho"?"#375c3c":"#9f9275").lerp(new T.Color(penumbra?"#8d7f9f":eq?.cabeca==="capuz-linho"?"#91ab69":"#d6c5a0"),.19*(1-T.MathUtils.smoothstep(z,.04,.18))+.08*Math.cos(y*43)**2).lerp(new T.Color(penumbra?"#b5a0cb":"#75634b"),gauss(z,borda,.009)*.72)});
 if(penumbra){const pts:P[]=[];for(let i=-7;i<=7;i++){const t=i*TAU/24,f=Math.max(0,Math.cos(t)),phi=2.34-1.37*f,ond=.007*Math.cos(t*7+3.8)*Math.sin(phi),estrela=1+.045*Math.cos(t*3)*Math.sin(phi);pts.push([(.165+ond)*Math.cos(t)*Math.sin(phi)*estrela-.006,(.170+ond)*Math.sin(t)*Math.sin(phi)*estrela,.183+(.201+.005*Math.sin(t*4))*Math.cos(phi)]);}for(let i=1;i<pts.length;i++)seg("cabeça","contorno penumbra",pts[i-1],pts[i],.0045,"#afa5c2",.0045,5);}
 // Braços com volume anatômico, ombreira escalonada e braceletes de couro.
 for(const lado of ["A","B"] as const){
  const superior=("braco"+lado) as Osso,antebraco=("antebraco"+lado) as Osso,mao=("mao"+lado) as Osso;
  const bi=lado==="A"?0:1,br=repouso.bracos[bi];membro("braço anatômico "+lado,br.ombro,br.cotovelo,br.mao,superior,antebraco,[.061,.072,.064,.050,.055,.043,.033],e.tecido,e.pele);
  add(antebraco,"braçadeira",volume(perfilSuave([{z:.28,rx:.059,ry:.056},{z:.35,rx:.061,ry:.058},{z:.65,rx:.053,ry:.051},{z:.89,rx:.046,ry:.043},{z:.98,rx:.042,ry:.040}],2),16),couro);
  for(const k of [.37,.87])add(antebraco,"correia de couro",volume([{z:k,rx:k<.5?.063:.049,ry:k<.5?.060:.046},{z:k+.035,rx:k<.5?.063:.049,ry:k<.5?.060:.046}],14),couroClaro);
  if(cristal){for(let k=0;k<3;k++){const g=new T.OctahedronGeometry(1);g.scale(.018,.036,.093);g.translate(.059,0,.43+k*.18);add(antebraco,"cristais da braçadeira",g,k===1?"#afcbdc":"#7397bb");}}else orb(antebraco,"placa protetora",[.043,0,.61],[.009,.031,.18],misturar(aco,couroClaro,.42),12);
  add(mao,comLuvas?"luva esculpida":"mão base",volume(perfilSuave([{z:-.043,rx:.030,ry:.031},{z:-.022,rx:.039,ry:.038},{z:.010,rx:.041,ry:.042,cx:.008},{z:.038,rx:.035,ry:.036,cx:.013},{z:.052,rx:.018,ry:.026,cx:.015}],2),18,(_a,t)=>.003*Math.cos(t*8)*Math.max(0,Math.cos(t))),comLuvas?(cristal?"#344b5a":couroSombra):e.pele);
  if(cristal){const g=new T.OctahedronGeometry(1);g.scale(.018,.033,.037);g.translate(.043,0,.008);add(mao,"cristal fosco da luva",g,"#a4c8db");}
  for(let i=0;i<4;i++)seg(mao,"costura dos dedos",[.035,.011*(i-1.5),-.005],[.032,.011*(i-1.5),.03],.0022,couroClaro,.0022,5);
  orb(mao,"polegar",[-.015,.028,.004],[.017,.013,.03],e.pele,8,[.5,.2,0]);
 }
 // Pernas segmentadas, joelhos, botas perfiladas, reforço na canela e sola.
 for(const lado of ["A","B"] as const){
  const coxa=("coxa"+lado) as Osso,canela=("canela"+lado) as Osso,pe=("pe"+lado) as Osso;
  const bi=lado==="A"?0:1,per=repouso.pernas[bi];membro("perna anatômica "+lado,per.quadril,per.joelho,per.tornozelo,coxa,canela,[.056,.066,.068,.058,.067,.052,.043],e.tecido,comCalcas?couroSombra:tecidoBase);
  orb(canela,"joelheira",[.040,0,.06],[.020,.057,.12],couroClaro,10);
  orb(canela,"placa da canela",[.059,0,.55],[.010,.030,.19],misturar(aco,couroClaro,.5),12);
  add(pe,comBotas?"bota":"calçado base",volume(perfilSuave([{z:-.062,rx:.112,ry:.068,cx:.040},{z:-.041,rx:.120,ry:.073,cx:.044},{z:.006,rx:.115,ry:.070,cx:.044},{z:.061,rx:.079,ry:.057,cx:.009},{z:.110,rx:.051,ry:.047,cx:-.02}],2),14),comBotas?(geada?"#354d5e":couroSombra):sapatoBase);
  add(pe,"sola",volume([{z:-.074,rx:.116,ry:.071,cx:.044},{z:-.055,rx:.122,ry:.075,cx:.044}],14),comBotas?(geada?"#7e939f":couroClaro):sapatoBase);
  if(geada){for(const lado of [-1,1])for(let i=0;i<4;i++)bloco(pe,"garradeiras da estufa",[.001+.047*i,lado*.065,-.052],[.033,.022,.025],"#b1c8d4",lado*.25);add(pe,"punho da estufa",volume([{z:.082,rx:.058,ry:.062,cx:-.021},{z:.105,rx:.059,ry:.060,cx:-.021},{z:.119,rx:.052,ry:.057,cx:-.021}],12),"#9eb1b9");}
  for(let i=0;i<3;i++)seg(pe,"amarras da bota",[.052+i*.018,-.036,.086-i*.011],[.052+i*.018,.036,.086-i*.011],.0035,couroClaro);
 }
 for(const p of ornamentosLootBiomasWilddraw(eq))add(p.osso,p.nome,p.geometria,p.cor);
 for(const p of ornamentosJoiasCristalinasWilddraw(eq))add(p.osso,p.nome,p.geometria,p.cor);
 capturarUp=false;
 for(const p of ornamentosAprimoramentosWilddraw(eq,up,superficiesUp))add(p.osso,p.nome,p.geometria,p.cor);
 for(const p of ornamentosCosmeticosCristalinosWilddraw(cos,eq,superficiesUp))add(p.osso,p.nome,p.geometria,p.cor);
 for(const geos of superficiesUp.values())for(const g of geos)g.dispose();
 const geometria=mergeGeometries(partes,false);
 for(const g of partes)g.dispose();
 if(!geometria)throw new Error("Geometria do arqueiro incompatível");
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.045,side:T.DoubleSide});if(geometria.getAttribute("wdMaterial").array.some(v=>v>0))instalarMicrotexturaKitWilddraw(material);else{geometria.deleteAttribute("wdMaterial");geometria.deleteAttribute("wdCoord");}
 const malha=new T.SkinnedMesh(geometria,material),grupo=new T.Group(),ossos={} as Record<Osso,T.Bone>;
 grupo.name="wilddraw-arqueiro-medieval";malha.name="wilddraw-malha-articulada";
 for(const nome of BONE){const b=new T.Bone();b.name=nome;bindMatrices.get(nome)!.decompose(b.position,b.quaternion,b.scale);ossos[nome]=b;malha.add(b);}
 grupo.add(malha);grupo.updateMatrixWorld(true);
 const esqueleto=new T.Skeleton(BONE.map(n=>ossos[n]));
 malha.bind(esqueleto);malha.frustumCulled=false;
 const va=new T.Vector3(),vb=new T.Vector3(),dir=new T.Vector3(),quat=new T.Quaternion();
 const along=(osso:Osso,a:P,b:P)=>{const x=ossos[osso];va.set(...a);vb.set(...b);dir.subVectors(vb,va);const len=dir.length();x.position.copy(va);x.quaternion.copy(quat.setFromUnitVectors(Z,dir.normalize()));x.scale.set(1,1,Math.max(.012,len));};
 let apoioQueda:number|undefined,apoioFinal=false;
 function posar(entrada:PoseArqueiroWilddraw){
  const q=entrada.queda;const p=q?{...entrada,z:-q.compressao,andando:false,correndo:false,semArco:true,movimento:undefined,reacao:undefined,arco:{...POSE_ARQUEIRO_BASE_WILDDRAW.arco}}:entrada;
  const a=ancorasArqueiroWilddraw(p,biotipo),z=p.z,escala=p.escala??1;
  grupo.scale.setScalar(escala);malha.rotation.set(q?.rotX??0,q?.rotY??(p.caido?Math.PI*.5:0),q?.rotZ??0);malha.position.set(0,0,!q&&p.caido?.20:0);if(q){const ang=Math.hypot(q.rotX,q.rotY);if(ang>.0001)malha.quaternion.setFromAxisAngle(va.set(q.rotX/ang,q.rotY/ang,0),ang).multiply(quat.setFromAxisAngle(Z,q.rotZ));}
  const m=p.movimento,r=p.reacao,px=(m?.pesoX??0)+(r?.pesoX??0),py=(m?.pesoY??0)+(r?.pesoY??0);ossos.torso.position.set(px,py,z+(r?.altura??0));ossos.torso.rotation.copy(rotacaoTronco(p,biotipo));ossos["cabeça"].position.set(...pontoTronco(p,[.025,0,.681+formaBiotipo.cabecaZ],biotipo));ossos["cabeça"].scale.set(1.045*formaBiotipo.cabeca,1.04*formaBiotipo.cabeca,1.005*formaBiotipo.cabeca);ossos["cabeça"].rotation.set(((m?.inclinacaoLado??0)+(r?.inclinacaoLado??0))*.72,-.055*p.arco.tensao-.021*(p.arco.impulso??0)+((m?.inclinacaoFrente??0)+(r?.inclinacaoFrente??0))*.68,((m?.torcao??0)+(r?.torcao??0))*.60);
  ossos.capa.position.set(...pontoTronco(p,[-.031*formaBiotipo.profundidade,0,.60+formaBiotipo.ombroZ],biotipo));ossos.capa.rotation.set(m?m.capaLado:(p.andando?p.f*.065:0),m?.capaFrente??(p.andando?.045+Math.abs(p.f)*.048:.025),m?m.torcao*.4:(p.andando?p.f*.028:0));
  for(const [i,sufixo] of (["A","B"] as const).entries()){
    const b=a.bracos[i],l=a.pernas[i];
    along(("braco"+sufixo) as Osso,b.ombro,b.cotovelo);along(("antebraco"+sufixo) as Osso,b.cotovelo,b.mao);
    const punho=ossos[("mao"+sufixo) as Osso];punho.position.set(...b.mao);if(p.corridaCarregamento){dir.subVectors(va.set(...b.mao),vb.set(...b.cotovelo));punho.quaternion.copy(quat.setFromUnitVectors(Z,dir.normalize()));}else punho.rotation.set(0,0,0);
    along(("coxa"+sufixo) as Osso,l.quadril,l.joelho);along(("canela"+sufixo) as Osso,l.joelho,l.tornozelo);
    const pe=ossos[("pe"+sufixo) as Osso];pe.position.set(...l.pe);pe.rotation.set(0,l.rolagem,p.andando?0:(i===0?-.08:.10));
  }
  grupo.updateMatrixWorld(true);esqueleto.update();
  if(q){
   // Amostra fixa da superfície deformada, só durante a queda; o corpo repousa no plano local -0.32.
   if(!q.finalizada||!apoioFinal||apoioQueda===undefined){let minZ=Infinity;for(let i=0;i<geometria.getAttribute("position").count;i+=(q.finalizada?1:3)){malha.getVertexPosition(i,va);va.applyQuaternion(malha.quaternion);minZ=Math.min(minZ,va.z);}apoioQueda=-.32-minZ+.012;apoioFinal=q.finalizada;}
   malha.position.z=apoioQueda;grupo.updateMatrixWorld(true);esqueleto.update();
  }else {apoioQueda=undefined;apoioFinal=false;}
 }
 posar(POSE_ARQUEIRO_BASE_WILDDRAW);
 const estatisticas={triangulos:geometria.getAttribute("position").count/3,vertices:geometria.getAttribute("position").count,ossos:BONE.length,chamadas:1,partes:nomePartes};
 return {grupo,malha,ossos,estilo:e,biotipo,equipamentos:eq,aprimoramentos:up,cosmetico:cos,mostraArco,estatisticas,posar,destruir(){grupo.removeFromParent();geometria.dispose();material.dispose();esqueleto.dispose();}};
}
