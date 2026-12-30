import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import {PELES,CORES_CABELO,CORES_OLHOS,type AvatarConfig} from "../../../../utils/avatar.ts";
type P=[number,number,number];
type Anel=[number,number,number,number?];
type Tom="tecido"|"couro"|"pele"|"metal"|"madeira";
const B=["torso","cabeca","capa","bracoA","anteA","maoA","bracoB","anteB","maoB","coxaA","canelaA","peA","coxaB","canelaB","peB","arco","cordaA","cordaB"] as const;
type Osso=typeof B[number];
const TAU=Math.PI*2;
const c=(v:string)=>new T.Color(v);
const mistura=(a:string,b:string,t:number)=>"#"+c(a).lerp(c(b),t).getHexString();
/** Modelo de autoria própria: frente +X, altura +Z, escala de mundo (pés em 0).
 * Pintura manual procedural acompanha dobras e volumes; nenhuma imagem externa. */
function volume(a:readonly Anel[],n=24,ondulacao=0){
 const p:number[]=[],idx:number[]=[];
 for(let k=0;k<a.length;k++){const [z,rx,ry,cx=0]=a[k];for(let i=0;i<n;i++){const t=i/n*TAU,f=1+ondulacao*Math.cos(t*7+k*.55);p.push(cx+rx*Math.cos(t)*f,ry*Math.sin(t)*f,z);}}
 for(let k=0;k<a.length-1;k++)for(let i=0;i<n;i++){const u=k*n+i,v=k*n+(i+1)%n,w=u+n,q=v+n;idx.push(u,v,w,v,q,w);}
 for(const k of [0,a.length-1]){const [z,,,cx=0]=a[k],u=p.length/3;p.push(cx,0,z);for(let i=0;i<n;i++){const v=k*n+i,w=k*n+(i+1)%n;if(k)idx.push(u,v,w);else idx.push(u,w,v);}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function tubo(p:P[],r:number,n=16,lados=6){return new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v))),n,r,lados,false);}
function bola(p:P,s:P,n=16){const g=new T.SphereGeometry(1,n,Math.max(8,n/2));g.scale(...s);g.translate(...p);return g;}
function caixa(p:P,s:P,rot=0){const g=new T.BoxGeometry(...s);g.rotateY(rot);g.translate(...p);return g;}
export function capuzPintadoWilddraw(n=30,m=17){
 const p:number[]=[],idx:number[]=[],borda:P[]=[];
 for(let j=0;j<=m;j++){
  const v=j/m,phi=.05+2.53*v,abertura=.06+.88*Math.sin(Math.PI*v)**.60;
  for(let i=0;i<=n;i++){const t=abertura+(TAU-2*abertura)*i/n,r=Math.sin(phi),d=.004*Math.cos(t*8+v*3)*r;
   const x=(.137+d)*r*Math.cos(t)-.035-.090*(1-v)*(1-v),y=(.151+d)*r*Math.sin(t),z=.122+.177*Math.cos(phi)+.052*Math.pow(1-v,4)+.015*Math.max(0,-Math.cos(t))*r;p.push(x,y,z);
   if(i===0)borda.push([x,y,z]);
  }
 }
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;idx.push(a,d,b,b,d,e);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
 return {g,borda:[...borda,...borda.slice().reverse().map(([x,y,z]):P=>[x,-y,z])]};
}
export function capaPintadaWilddraw(n=24,m=20){
 const p:number[]=[],idx:number[]=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const v=j/m,u=i/n*2-1,larg=.185+v*.125,curva=Math.cos(u*Math.PI/2);
  const x=-.102-.20*v-.066*curva-.019*Math.cos(u*15+v*3)*Math.sin(v*Math.PI*.83);
  const y=u*larg+.045*v*v,z=.018-.65*v+.045*v*v*Math.sin(u*5+.6)+.049*v*v*Math.abs(u);
  p.push(x,y,z);
 }
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;idx.push(a,d,b,b,d,e);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
/** Acabamento autoral pintado do modelo original, compartilhado com o rig equipado. */
export function amostrarPinturaAvatarWilddraw(base:T.Color,tom:Tom,x:number,y:number,z:number,nx:number,ny:number,nz:number){
 const sombra=c(tom==="pele"?"#80513f":tom==="tecido"?"#25382c":"#33271f"),claro=c(tom==="metal"?"#f2d39a":tom==="tecido"?"#ced29a":tom==="pele"?"#f6d2a2":"#d4af77"),l=Math.max(-1,Math.min(1,nx*.65+nz*.55-ny*.23));
 const pincel=Math.sin(x*119+y*52+z*21)*Math.cos(z*71-y*31)*.058+Math.sin(y*41+z*19)*.034;
 const dobra=tom==="tecido"?.035*Math.sin(y*84+x*32+z*11):tom==="madeira"?.045*Math.sin(z*63+x*100):0;
 return base.clone().lerp(sombra,Math.max(0,-l)*.39).lerp(claro,Math.max(0,l)*.34+Math.max(0,pincel+dobra)).multiplyScalar(1+Math.min(0,pincel+dobra));
}
function pintar(g:T.BufferGeometry,base:string,tom:Tom){
 const pos=g.getAttribute("position"),n=g.getAttribute("normal"),cores:number[]=[],cor=c(base);
 for(let i=0;i<pos.count;i++){const q=amostrarPinturaAvatarWilddraw(cor,tom,pos.getX(i),pos.getY(i),pos.getZ(i),n.getX(i),n.getY(i),n.getZ(i));cores.push(q.r,q.g,q.b);}
 g.setAttribute("color",new T.Float32BufferAttribute(cores,3));
}
export type PoseAvatarPintado={tempo:number;andando:boolean;estalo:number;esquivando:boolean;caido:boolean};
export function criarAvatarPintadoWilddraw(config?:AvatarConfig,equipe="#83d6ad"){
 const pele=config?PELES[config.pele]: "#d2a47b",cabelo=config?CORES_CABELO[config.corCabelo]:"#493424",olho=config?CORES_OLHOS[config.corOlhos]:"#5a654d";
 const verde=mistura("#375c3c",equipe,.11),verdeClaro=mistura(verde,"#91ab69",.29),verdeEscuro="#243c2a",couro="#795137",couroEscuro="#403327",cueroClaro="#a47a4e",bronze="#bda169";
 const partes:T.BufferGeometry[]=[];
 function add(osso:Osso,geo:T.BufferGeometry,cor:string,tom:Tom="tecido"){
  if(!geo.getAttribute("normal"))geo.computeVertexNormals();pintar(geo,cor,tom);
  const g=geo.index?geo.toNonIndexed():geo;g.deleteAttribute("uv");const n=g.getAttribute("position").count,i=B.indexOf(osso);
  const indices=new Uint16Array(n*4),pesos=new Float32Array(n*4);for(let k=0;k<n;k++){indices[k*4]=i;pesos[k*4]=1;}
  g.setAttribute("skinIndex",new T.Uint16BufferAttribute(indices,4));g.setAttribute("skinWeight",new T.Float32BufferAttribute(pesos,4));partes.push(g);if(geo!==g)geo.dispose();
 }
 const saia=volume([[-.132,.170,.194],[-.120,.171,.196],[-.105,.167,.192],[-.065,.158,.183],[-.025,.136,.163]],32,.035);add("torso",saia,verde);add("torso",volume([[-.025,.112,.128],[.04,.116,.131],[.17,.126,.153],[.25,.119,.173],[.32,.083,.146],[.36,.068,.085]],32,.018),verde);
 add("torso",volume([[.035,.121,.140],[.075,.124,.145],[.175,.137,.169],[.25,.131,.189],[.269,.115,.178]],32,.009),couro,"couro");
 // Recortes curvados de couro, bainha, costura e cinturão.

 add("torso",volume([[.014,.125,.142],[.020,.130,.148],[.050,.130,.148],[.056,.125,.143]],32),couroEscuro,"couro");
 add("torso",caixa([.127,.006,.037],[.018,.064,.050]),bronze,"metal");
 add("torso",caixa([.139,.006,.037],[.010,.038,.028]),"#4a3729","couro");
 add("torso",tubo([[.092,-.14,.29],[.137,-.05,.20],[.147,.031,.15],[.135,.108,.063]],.016,16),couroEscuro,"couro");add("torso",bola([.135,-.102,.238],[.024,.027,.025],12),bronze,"metal");add("torso",tubo([[.151,-.115,.247],[.160,-.100,.236],[.150,-.087,.226]],.0035,8,6),verdeEscuro);
 for(const lado of [-1,1]){add("torso",bola([-.005,lado*.152,.285],[.105,.086,.053]),verdeEscuro);add("torso",tubo([[-.079,lado*.18,.28],[.01,lado*.218,.27],[.086,lado*.17,.255]],.007,12),verdeClaro);}
 add("torso",bola([.124,-.112,-.01],[.037,.045,.058]),couroEscuro,"couro");
 add("torso",bola([.147,-.112,.017],[.022,.046,.024]),cueroClaro,"couro");
 add("capa",capaPintadaWilddraw(),verde);

 // Quiver attached to torso; the cape lies behind it.
 add("torso",tubo([[-.115,.095,-.02],[-.18,.14,.42]],.047,12,12),couroEscuro,"couro");add("torso",bola([-.18,.14,.421],[.047,.047,.012],12),couroEscuro,"couro");
 add("torso",tubo([[-.19,.14,.39],[-.18,.14,.426]],.051,5,12),cueroClaro,"couro");
 for(let i=0;i<4;i++){const y=.105+i*.020;add("torso",tubo([[-.16,y,.31],[-.18,y,.53]],.007,5,5),"#ad895a","madeira");add("torso",bola([-.181,y,.51],[.007,.021,.045],8),"#ddd2a6");}
 // Face is an oval sculpted profile, not a geometric shell. Hood opens around the cheeks.
 const face=volume([[0,.034,.035,.033],[.018,.054,.047,.026],[.043,.074,.061,.015],[.062,.081,.069,.009],[.080,.085,.070,.006],[.095,.086,.071,.005],[.113,.087,.075,.002],[.132,.088,.074,-.002],[.15,.084,.072,-.006],[.181,.073,.065,-.009],[.207,.033,.034,-.012]],48);const fp=face.getAttribute("position");for(let i=0;i<fp.count;i++){const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i);if(x>.048)fp.setX(i,x+.025*Math.exp(-(y*y/.00015+(z-.102)**2/.00036)));}face.computeVertexNormals();add("cabeca",face,pele,"pele");

 add("cabeca",tubo([[.082,-.022,.060],[.089,0,.054],[.082,.022,.060]],.0028,10,6),mistura(pele,"#744738",.60),"pele");
 for(const lado of [-1,1]){add("cabeca",bola([.075,lado*.045,.131],[.006,.015,.008],12),"#ded5bb","pele");add("cabeca",bola([.081,lado*.043,.131],[.0045,.005,.0065],10),mistura(olho,"#292b23",.62),"pele");add("cabeca",tubo([[.078,lado*.025,.148],[.083,lado*.047,.153],[.065,lado*.063,.149]],.005,6),cabelo,"pele");}
 add("cabeca",volume([[.163,.078,.074,-.009],[.184,.078,.071,-.014],[.205,.060,.06,-.019],[.225,.015,.020,-.024]],27),cabelo,"pele");
 const h=capuzPintadoWilddraw();add("cabeca",h.g,verde);
 add("cabeca",tubo(h.borda,.006,40,5),verdeClaro);
 add("cabeca",volume([[-.05,.102,.115,-.025],[-.018,.121,.128,-.019],[.005,.118,.124,-.02],[.028,.105,.111,-.025]],30,.025),verdeEscuro);
 for(const suf of ["A","B"] as const){
  add(("braco"+suf) as Osso,volume([[-.08,.056,.055],[.1,.068,.065],[.35,.062,.060],[.7,.054,.052],[1.08,.053,.052]],24,.016),verde);
  add(("ante"+suf) as Osso,volume([[.035,.051,.050],[.17,.056,.053],[.48,.052,.047],[.82,.038,.037],[1.04,.032,.033]],24),couro,"couro");
  for(const k of [.17,.76])add(("ante"+suf) as Osso,volume([[k,.058-(k*.018),.054-(k*.016)],[k+.09,.057-(k*.018),.053-(k*.016)]],18),cueroClaro,"couro");
  add(("mao"+suf) as Osso,bola([0,0,0],[.058,.045,.042]),pele,"pele");
  add(("mao"+suf) as Osso,bola([.035,0,.015],[.028,.029,.027],10),pele,"pele");
  add(("coxa"+suf) as Osso,volume([[-.05,.074,.071],[.2,.073,.067],[.52,.059,.058],[.9,.052,.05],[1.07,.05,.048]],22,.015),"#514b36");
  add(("canela"+suf) as Osso,volume([[-.06,.05,.05],[.22,.068,.058],[.48,.062,.052],[.82,.044,.041],[1.02,.043,.041]],20),couroEscuro,"couro");
  add(("canela"+suf) as Osso,volume([[.16,.072,.062],[.29,.070,.060]],20),cueroClaro,"couro");
  add(("pe"+suf) as Osso,volume([[-.05,.080,.059,.033],[-.032,.098,.061,.041],[.003,.097,.058,.044],[.043,.077,.052,.024],[.073,.044,.044,-.01]],24),couroEscuro,"couro");
  add(("pe"+suf) as Osso,volume([[-.061,.090,.061,.036],[-.047,.100,.063,.041]],24),"#30251b","couro");
 }
 const curva:P[]=[[-.14,0,-.365],[-.07,0,-.30],[.008,0,-.15],[.028,0,0],[.008,0,.16],[-.065,0,.32],[-.14,0,.38]];
 add("arco",tubo(curva,.018,28,9),"#8f6337","madeira");add("arco",tubo(curva.map(([x,y,z]):P=>[x+.012,y,z]),.006,26,6),"#d2a573","madeira");
 add("arco",tubo([[.026,0,-.061],[.029,0,.062]],.024,8,10),couroEscuro,"couro");
 for(const z of [-.365,.38])add("arco",bola([-.14,0,z],[.019,.020,.023],10),bronze,"metal");
 for(const osso of ["cordaA","cordaB"] as const)add(osso,volume([[0,.004,.004],[1,.004,.004]],6),"#e1d2a7","madeira");
 const geom=mergeGeometries(partes,false);partes.forEach(g=>g.dispose());if(!geom)throw Error("Malha pintada incompatível.");
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.035,side:T.DoubleSide}),malha=new T.SkinnedMesh(geom,material),grupo=new T.Group(),ossos={} as Record<Osso,T.Bone>;
 for(const nome of B){const b=new T.Bone();b.name=nome;ossos[nome]=b;malha.add(b);}
 grupo.name="wilddraw-arqueiro-hand-painted";malha.name="malha-pintada-articulada";grupo.add(malha);grupo.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(B.map(x=>ossos[x]));malha.bind(skeleton);malha.frustumCulled=false;
 const eixo=new T.Vector3(0,0,1),v=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion();
 function along(k:Osso,a:P,b:P){const o=ossos[k];o.position.set(...a);v.set(...b).sub(o.position);const len=Math.max(.001,v.length());o.quaternion.copy(q.setFromUnitVectors(eixo,v.normalize()));o.scale.set(1,1,len);}
 let apoioCaido=0,eraCaido=false;
 function posar(p:PoseAvatarPintado){
  const f=p.andando&&!p.caido?Math.sin(p.tempo*11):0,passo=p.andando&&!p.caido?.11:0,bob=p.andando?Math.abs(f)*.027:Math.sin(p.tempo*3)*.008,baixo=p.esquivando?.11:0,z=bob-baixo;
  const impulso=T.MathUtils.clamp(p.estalo,0,1);ossos.torso.position.set(0,0,.49+z);ossos.torso.rotation.set(0,-.04*f,0);
  ossos.cabeca.position.set(.018,0,.865+z);ossos.cabeca.rotation.set(.015*f,-.025*impulso,0);ossos.cabeca.scale.set(.82,.82,.84);
  ossos.capa.position.set(-.012,0,.808+z);ossos.capa.rotation.set(.045*f,.035+(p.andando?.10+Math.abs(f)*.03:0),.04*f);
  const grip:P=[.41+.045*impulso,.075,.74+z],puxar:P=[.22-.055*impulso,-.122,.752+z];
  for(const [i,s] of (["A","B"] as const).entries()){
   const lado=i===0?1:-1,ombro:P=[.0,lado*.166,.765+z],mao=i===0?grip:puxar,elbow:P=[(ombro[0]+mao[0])*.50,lado*.25,.665+z];
   along(("braco"+s) as Osso,ombro,elbow);along(("ante"+s) as Osso,elbow,mao);ossos[("mao"+s) as Osso].position.set(...mao);
   const fase=f*lado,hip:P=[0,lado*.073,.455+z],ankle:P=[fase*passo,lado*.096,.065+Math.max(0,fase)*passo*.43],joelho:P=[ankle[0]*.48+.058+.04*baixo,lado*.102,.257+z*.45];
   along(("coxa"+s) as Osso,hip,joelho);along(("canela"+s) as Osso,joelho,ankle);const pe=ossos[("pe"+s) as Osso];pe.position.set(...ankle);pe.rotation.set(0,-fase*.28,0);
  }
  ossos.arco.position.set(...grip);along("cordaA",[grip[0]-.14,grip[1],grip[2]-.365],puxar);along("cordaB",[grip[0]-.14,grip[1],grip[2]+.38],puxar);
  malha.rotation.set(p.caido?Math.PI/2:0,p.esquivando?-.19:0,0);malha.position.set(0,0,0);grupo.updateMatrixWorld(true);skeleton.update();
  if(p.caido){if(!eraCaido){let min=Infinity;for(let i=0;i<geom.getAttribute("position").count;i+=2){malha.getVertexPosition(i,w);w.applyQuaternion(malha.quaternion);min=Math.min(min,w.z);}apoioCaido=-min+.01;}malha.position.z=apoioCaido;}
  eraCaido=p.caido;grupo.updateMatrixWorld(true);skeleton.update();
 }
 posar({tempo:0,andando:false,estalo:0,esquivando:false,caido:false});
 return {grupo,malha,ossos,posar,triangulos:geom.getAttribute("position").count/3,destruir(){grupo.removeFromParent();geom.dispose();material.dispose();skeleton.dispose();}};
}
