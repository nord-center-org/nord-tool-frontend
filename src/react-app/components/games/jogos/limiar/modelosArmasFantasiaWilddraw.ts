import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import type {ModeloArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
import {ANCORAS_ARMAS_WILDDRAW,type PoseArmaFantasiaWilddraw} from "./poseArmasFantasiaWilddraw.ts";
type P=[number,number,number];
const V=(p:P)=>new T.Vector3(...p);
type Mat="madeira"|"couro"|"metal"|"claro"|"gema"|"luz"|"sombra";
type Paleta=Record<Mat,string>;
const PALETAS:Record<ModeloArmaFantasiaWilddraw,Paleta>={
 besta:{madeira:"#72583b",couro:"#3e342b",metal:"#b9ab70",claro:"#d4c78d",gema:"#8ed7a0",luz:"#e3fcca",sombra:"#3b4735"},
 cajado:{madeira:"#665940",couro:"#463755",metal:"#b5a17c",claro:"#e8d6a5",gema:"#9d8dde",luz:"#d8ceff",sombra:"#46365f"},
 "espada-curta":{madeira:"#654739",couro:"#493c34",metal:"#71969a",claro:"#dce8d4",gema:"#9fd2b5",luz:"#fff0c4",sombra:"#406e69"}
};
function tubo(pts:P[],r:number,n=22,radial=8){return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)),n,r,radial,false);}
function elipsoide(p:P,s:P,n=12){const g=new T.SphereGeometry(1,n,Math.ceil(n*.67));g.scale(...s);g.translate(...p);return g;}
function anel(p:P,r:number,t:number,rotX=0,rotY=0){const g=new T.TorusGeometry(r,t,8,18);g.rotateX(rotX);g.rotateY(rotY);g.translate(...p);return g;}
function haste(a:P,b:P,r1:number,r2=r1,n=8){const A=V(a),B=V(b),d=B.clone().sub(A);const g=new T.CylinderGeometry(r2,r1,d.length(),n,1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));g.translate(...A.lerp(B,.5).toArray());return g;}
/** Perfil de anéis ao longo de Z: superfícies orgânicas com seção elíptica e linha central variável. */
function volume(aneis:readonly [number,number,number,number,number][],n=12){
 const p:number[]=[],ind:number[]=[];for(const [z,rx,ry,x,y] of aneis)for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push(x+rx*Math.cos(a),y+ry*Math.sin(a),z);}
 for(let k=0;k<aneis.length-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n,c=a+n,d=b+n;ind.push(a,b,c,b,d,c);}
 for(const k of [0,aneis.length-1]){const [z,,,x,y]=aneis[k],polo=p.length/3;p.push(x,y,z);for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;ind.push(...(k?[polo,a,b]:[polo,b,a]));}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(ind);g.computeVertexNormals();return g;
}
function cristal(p:P,s:P,n=0){const g=new T.IcosahedronGeometry(1,n);g.scale(...s);g.translate(...p);return g;}
function folha(p:P,s:P,rot:number){const g=volume([[-1,.012,.006,0,0],[-.5,.38,.12,0,0],[.05,.48,.19,0,0],[.64,.22,.11,.12,0],[1,.004,.004,.2,0]],10);g.scale(...s);g.rotateY(rot);g.translate(...p);return g;}
/** Malha laminada com crista central e bordas muito mais finas que o centro. */
function lamina(){
 const aneis=[[.105,.032,.012],[.151,.046,.016],[.225,.059,.017],[.325,.050,.015],[.398,.033,.013],[.465,.003,.002]] as const;
 const p:number[]=[],idx:number[]=[];
 for(const [z,w,d] of aneis)p.push(0,-w,z,-d,0,z,0,w,z,d,0,z);
 for(let k=0;k<aneis.length-1;k++)for(let i=0;i<4;i++){const a=k*4+i,b=k*4+(i+1)%4,c=a+4,d=b+4;idx.push(a,b,c,b,d,c);}
 idx.push(0,2,1,0,3,2);const k=(aneis.length-1)*4;idx.push(k,k+1,k+2,k,k+2,k+3);
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function criarModeloArmaFantasiaWilddraw(tipo:ModeloArmaFantasiaWilddraw){
 const paleta=PALETAS[tipo],grupos=new Map<Mat,T.BufferGeometry[]>(),partes:Record<string,number>={};
 function add(n:string,m:Mat,g:T.BufferGeometry){if(g.index){const original=g;g=g.toNonIndexed();original.dispose();}for(const k of Object.keys(g.attributes))if(k!=="position"&&k!=="normal")g.deleteAttribute(k);if(!g.getAttribute("normal"))g.computeVertexNormals();const a=grupos.get(m)??[];a.push(g);grupos.set(m,a);partes[n]=(partes[n]??0)+g.getAttribute("position").count/3;}
 const orb=(n:string,m:Mat,p:P,s:P,k=12)=>add(n,m,elipsoide(p,s,k));
 const seg=(n:string,m:Mat,a:P,b:P,r:number,r2=r,k=8)=>add(n,m,haste(a,b,r,r2,k));
 if(tipo==="besta"){
  // Artefato do bosque: carcaça de madeira esculpida com nervuras de folhas, gema lunar e cordão luminoso.
  const corpo=volume([[-.29,.026,.031,0,-.014],[-.23,.061,.047,0,-.009],[-.10,.042,.043,0,0],[.04,.036,.031,0,.004],[.23,.042,.035,0,0],[.34,.019,.024,0,.013]],16);corpo.rotateY(Math.PI/2);add("corpo moldado","madeira",corpo);
  const g=volume([[-.064,.028,.025,0,0],[-.04,.036,.031,0,0],[.045,.033,.028,0,0],[.068,.024,.022,0,0]],12);add("empunhadura","couro",g);
  for(let i=0;i<4;i++)add("trama de couro","metal",anel([0,0,-.045+i*.028],.033,.0035));
  for(const lado of [-1,1]){
   const pts:P[]=[[.245,0,.014],[.258,lado*.13,.025],[.214,lado*.245,.04],[.125,lado*.325,.056],[.142,lado*.365,.065]];
   add("arcos do broto","madeira",tubo(pts,.025,30,9));add("friso das curvas","metal",tubo(pts.map(([x,y,z])=>[x,y,z+.024] as P),.006,26,6));
   const folhaG=folha([.221,lado*.205,.055],[.075,.051,.07],lado*.8);add("folha lunar","gema",folhaG);
   const ponta=folha([.142,lado*.36,.065],[.024,.025,.035],-lado*.8);add("ponta folhada","claro",ponta);
   seg("cordão lunar","luz",[.142,lado*.365,.065],[-.069,0,.065],.006,.006,6);
   for(let i=0;i<2;i++)add("rebite artesanal","metal",cristal([.10+i*.10,lado*.041,.018],[.011,.006,.011]));
  }
  add("alojamento da gema","metal",anel([.235,0,.054],.036,.008));add("gema lunar","gema",cristal([.235,0,.068],[.029,.028,.038],1));
  add("chapa de marfim","claro",volume([[-.016,.048,.007,0,0],[.016,.047,.008,0,0]],12).rotateY(Math.PI/2).translate(-.23,0,.025));
  seg("canal de luz","luz",[-.08,0,.046],[.36,0,.046],.007,.007,7);
  add("ponteira do broto","metal",anel([.339,0,.008],.023,.008,0,Math.PI/2));
 }else if(tipo==="cajado"){
  // Madeira em duas espirais fundidas ao corpo; coroa aberta prende o cristal por três pétalas.
  add("haste esculpida","madeira",volume([[-.52,.026,.023,-.018,0],[-.43,.037,.033,-.01,.01],[-.25,.028,.025,.008,0],[0,.035,.031,0,0],[.18,.030,.025,.012,-.006],[.36,.041,.034,.022,0],[.43,.037,.034,0,0]],16));
  for(const lado of [-1,1]){const pts:P[]=[];for(let i=0;i<=22;i++){const z=-.43+.86*i/22,a=lado*Math.PI/2+z*8;pts.push([Math.cos(a)*.034,Math.sin(a)*.034,z]);}add("veios espirais","metal",tubo(pts,.008,34,6));}
  add("empunhadura","couro",volume([[-.245,.036,.036,0,0],[-.20,.045,.040,0,0],[.035,.043,.040,0,0],[.075,.034,.032,0,0]],14));
  for(let i=0;i<8;i++)add("faixas da empunhadura","claro",anel([0,0,-.212+i*.034],.043,.0035));
  add("soquete da aurora","metal",volume([[.375,.036,.033,0,0],[.414,.051,.044,0,0],[.465,.054,.049,0,0],[.49,.025,.025,0,0]],14));
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3,pt=(r:number,z:number):P=>[r*Math.cos(a),r*Math.sin(a),z];add("pétalas de aurora","metal",tubo([pt(.027,.437),pt(.098,.492),pt(.102,.59),pt(.05,.665)],.018,26,8));orb("folhas incrustadas","claro",pt(.078,.49),[.032,.032,.057],9);}
  add("coração prismático","gema",cristal([0,0,.57],[.072,.072,.105],1));add("face da aurora","luz",cristal([0,0,.601],[.041,.041,.074]));
  add("aro suspenso","metal",anel([0,0,.56],.117,.006,Math.PI/2));add("aro suspenso","metal",anel([0,0,.56],.117,.006,0,Math.PI/2));
  orb("talão enraizado","metal",[-.018,0,-.49],[.035,.033,.058],10);
  add("gema inferior","gema",cristal([-.02,0,-.548],[.024,.024,.026]));
 }else{
  // Espada curta de fantasia: lâmina foliada, sulco luminoso, guarda curva e couro trançado.
  add("lâmina foliada","metal",lamina());
  for(const lado of [-1,1]){
   add("linha de corte","claro",tubo([[0,lado*.032,.105],[0,lado*.046,.151],[0,lado*.059,.225],[0,lado*.050,.325],[0,lado*.033,.398],[0,lado*.003,.465]],.0038,26,6));
   add("sulco mineral","sombra",tubo([[lado*.014,0,.145],[lado*.019,0,.22],[lado*.016,0,.31],[lado*.011,0,.37]],.003,20,6));
   for(const sinal of [-1,1]){const pts:P[]=[[lado*.0145,sinal*.002,.187],[lado*.013,sinal*.011,.205],[lado*.010,sinal*.026,.231],[lado*.009,sinal*.028,.251]];add("entalhe foliar da lâmina","luz",tubo(pts,.0018,12,5));const pts2:P[]=[[lado*.015,sinal*.002,.263],[lado*.011,sinal*.011,.279],[lado*.009,sinal*.022,.302],[lado*.007,sinal*.023,.318]];add("entalhe foliar da lâmina","luz",tubo(pts2,.0016,12,5));}
   add("guarda curva","madeira",tubo([[0,0,.105],[0,lado*.065,.101],[0,lado*.102,.125],[0,lado*.143,.157]],.019,24,8));
   add("guarda folhada","metal",folha([0,lado*.098,.135],[.029,.039,.052],lado*.7));add("ponteira da guarda","claro",folha([0,lado*.143,.157],[.026,.026,.024],lado*.7));
  }
  add("colar da lâmina","metal",volume([[.076,.028,.030,0,0],[.094,.055,.052,0,0],[.113,.040,.043,0,0]],12));
  add("empunhadura","couro",volume([[-.09,.024,.026,0,0],[-.068,.031,.032,0,0],[.068,.032,.032,0,0],[.081,.023,.025,0,0]],14));
  for(let i=0;i<6;i++)add("espiral da empunhadura","madeira",anel([0,0,-.071+i*.026],.031,.003));
  add("pomo de bronze","metal",volume([[-.15,.014,.015,0,0],[-.137,.042,.040,0,0],[-.105,.045,.040,0,0],[-.083,.026,.027,0,0]],12));
  add("gema do pomo","gema",cristal([0,0,-.148],[.028,.028,.03],1));
  add("medalhão de guarda","gema",cristal([.036,0,.105],[.022,.025,.029],1));
 }
 const grupo=new T.Group(),animacao=new T.Group();grupo.add(animacao);let triangulos=0;const materiais:T.MeshStandardMaterial[]=[];
 for(const [m,geos] of grupos){const g=mergeGeometries(geos,false);for(const a of geos)a.dispose();if(!g)throw new Error("Geometria inválida: "+tipo);triangulos+=g.getAttribute("position").count/3;const cor=paleta[m],xyz=g.getAttribute("position"),rgb=new Float32Array(xyz.count*3),base=new T.Color(cor),tom=new T.Color(),escuro=new T.Color(m==="madeira"?"#31291e":m==="couro"?"#241d1a":"#52615b"),claro=new T.Color(m==="madeira"?"#d2b782":m==="couro"?"#a38160":"#e6e0bf");for(let i=0;i<xyz.count;i++){const x=xyz.getX(i),y=xyz.getY(i),z=xyz.getZ(i),veio=.5+.5*Math.sin(57*(tipo==="besta"?z:x)+18*y+3*Math.sin(15*(tipo==="besta"?x:z))),fino=.5+.5*Math.sin(x*123+y*37+z*95);tom.copy(base);if(m==="madeira")tom.lerp(escuro,Math.pow(veio,5)*.30).lerp(claro,.12*fino);else if(m==="couro")tom.lerp(escuro,.18*veio).lerp(claro,.08*fino);else if(m==="metal"||m==="claro")tom.lerp(escuro,.09*veio).lerp(claro,.08*fino);rgb[i*3]=tom.r;rgb[i*3+1]=tom.g;rgb[i*3+2]=tom.b;}g.setAttribute("color",new T.BufferAttribute(rgb,3));const material=new T.MeshStandardMaterial({vertexColors:true,color:"#ffffff",roughness:m==="gema"?.32:m==="metal"?.48:.84,metalness:m==="metal"?.36:m==="claro"?.18:0,emissive:m==="luz"?cor:"#000000",emissiveIntensity:m==="luz"?.52:0});materiais.push(material);animacao.add(new T.Mesh(g,material));}
 return {grupo,animacao,ancoras:ANCORAS_ARMAS_WILDDRAW[tipo],estatisticas:{triangulos,chamadas:materiais.length,partes},posar(pose:PoseArmaFantasiaWilddraw){animacao.position.set(...pose.posicao);animacao.rotation.set(...pose.rotacao);grupo.updateMatrixWorld(true);},ancorasPosadas(){const a=ANCORAS_ARMAS_WILDDRAW[tipo];grupo.updateMatrixWorld(true);return {pegada:animacao.localToWorld(V(a.pegada)),apoio:a.apoio?animacao.localToWorld(V(a.apoio)):undefined,emissao:animacao.localToWorld(V(a.emissao))};},destruir(){grupo.removeFromParent();animacao.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});for(const m of materiais)m.dispose();}};
}
