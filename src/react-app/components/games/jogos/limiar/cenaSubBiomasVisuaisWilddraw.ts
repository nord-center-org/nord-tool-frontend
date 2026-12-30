import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw";
import type { SubBiomaVisualWilddraw, LocalSubBiomaWilddraw } from "./subBiomasVisuaisWilddraw";
import { baseSolidaJardim } from "./barrancoJardimWilddraw";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";

const pedrasJ=["#afa288","#968c71","#7c8064","#726950"];
const pedrasG=["#b5cbd4","#8faebd","#708d9f","#d8e4e3"];
type Partes = {solidas:T.BufferGeometry[]; luz:T.BufferGeometry[]};
const folhaJ=["#647845","#84934e","#405e47"];
const folhaG=["#a0b8b0","#78a6a1","#d6e1df"];
const pendao=new T.Color("#ffd8ab");
function lote(partes:Partes,geo:T.BufferGeometry,x:number,y:number,z:number,cor:string,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,luz=false){
  const g=geo.index?geo.toNonIndexed():geo;
  if(g!==geo)geo.dispose();
  g.deleteAttribute("uv");g.deleteAttribute("uv1");
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz)));
  const c=new T.Color(cor),cores=new Float32Array(g.getAttribute("position").count*3);
  for(let i=0;i<cores.length;i+=3){cores[i]=c.r;cores[i+1]=c.g;cores[i+2]=c.b;}
  g.setAttribute("color",new T.BufferAttribute(cores,3));
  (luz?partes.luz:partes.solidas).push(g);
}
const esfera=()=>new T.IcosahedronGeometry(1,1);
const cil=(topo=.5,base=.5,n=12)=>new T.CylinderGeometry(topo,base,1,n);
function pedra(p:Partes,x:number,y:number,z:number,w:number,h:number,d:number,cor:string,giro=0){
  // Arestas recortadas, sem tijolos cúbicos de aresta perfeita.
  const s=new T.Shape();
  s.moveTo(-.39,-.48);s.lineTo(.36,-.49);s.lineTo(.48,-.31);s.lineTo(.46,.37);s.lineTo(.28,.48);s.lineTo(-.42,.45);s.lineTo(-.49,.28);s.lineTo(-.47,-.30);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:.81,bevelEnabled:true,bevelThickness:.095,bevelSize:.035,bevelSegments:1,steps:1});
  g.translate(0,0,-.405);g.rotateX(-Math.PI/2);
  lote(p,g,x,y,z,cor,w,h,d,0,giro,0);
}
function haste(p:Partes,a:T.Vector3,b:T.Vector3,raio:number,cor:string,topo=.34){
  const meio=a.clone().lerp(b,.5),v=b.clone().sub(a),rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),e=new T.Euler().setFromQuaternion(rot);
  lote(p,cil(topo,.5,8),meio.x,meio.y,meio.z,cor,raio,v.length(),raio,e.x,e.y,e.z);
}
function roseta(p:Partes,x:number,y:number,z:number,r:number,herbal:boolean,seed:number,geada:boolean){
  const folhas=geada?folhaG:folhaJ;
  const miolo=geada?"#bdebf5":"#f4c176";
  for(let i=0;i<5+(seed%3);i++){
    const a=i*2.399+seed*.17,dx=Math.cos(a)*r*.63,dz=Math.sin(a)*r*.63;
    const fim=new T.Vector3(x+dx,y+r*(.8+i%3*.23),z+dz);
    haste(p,new T.Vector3(x,y,z),fim,r*.105,folhas[i%3]);
    lote(p,esfera(),fim.x,fim.y,fim.z,folhas[(i+1)%3],r*.46,r*.19,r*.30,0,-a,.24*Math.cos(a));
    if(herbal||i%3===0)lote(p,esfera(),fim.x,fim.y+r*.105,fim.z,miolo,r*.095,r*.08,r*.095,0,0,0,geada);
  }
}
function cristal(p:Partes,x:number,y:number,z:number,r:number,h:number,giro:number,c:string){
  const g=new T.CylinderGeometry(r*.64,r*.82,h*.75,6,1);
  lote(p,g,x,y+h*.375,z,c,1,1,1,0,giro,.08*Math.sin(giro));
  lote(p,new T.ConeGeometry(r*.64,h*.28,6),x,y+h*.88,z,"#cbebee",1,1,1,0,giro,.08*Math.sin(giro));
  if(h>.48)lote(p,esfera(),x+r*.26,y+h*.29,z-r*.43,"#dffbfe",.035,h*.21,.025,0,giro,0,true);
}
const pedraE=["#666079","#8e829c","#49405c","#b6a1bf"];
const pedraB=["#77765b","#91846d","#5b6748","#ad9771"];
const pedraC=["#969482","#608e8b","#66796d","#cab899"];
const pedraM=["#876a4e","#b39868","#62482e","#c98640"];
const pedraS=["#d0b9a6","#b1a396","#8b777d","#ebdecc"];
const pedraF=["#647874","#7d9288","#475e61","#af8257"];
const pedraV=["#647e9a","#9db3c7","#445268","#c1d9dc"];
const pedraD=["#8a7770","#aa9582","#585050","#c3a88b"];
const pedraCu=["#658c83","#ba8d68","#49665f","#bfa68e"];
const pedraL=["#8b7d61","#bda579","#5a6952","#8b6756"];
const pedraSp=["#94849b","#d8a3af","#6d5967","#b5a0cd"];
const pedraBo=["#829e83","#5d8175","#4e6157","#b0bd88"];
const pedraT=["#526a8e","#8c9cb4","#394b67","#b1c2d2"];
const pedraR=["#bea59c","#d3b4a4","#71918e","#ddc8bd"];
const pedraEs=["#96869e","#bda9b3","#665a74","#c9b182"];
const pedraPo=["#839779","#c9ba86","#547967","#e4c99a"];
const pedraO=["#b5a896","#887b72","#665950","#dcc7ae"];
const pedraCr=["#4e4146","#88615a","#2f2b35","#b5785d"];
const paletasNovas:Partial<Record<SubBiomaVisualWilddraw["familia"],string[]>>={eclipse:pedraE,"brejo-sinos":pedraB,"costa-afundada":pedraC,"mina-ambar":pedraM,"desfiladeiro-sal":pedraS,"forja-submersa":pedraF,"picos-vidro":pedraV,"deserto-cinza":pedraD,"falesias-cobre":pedraCu,"biblioteca-viva":pedraL,"campo-esporos":pedraSp,"bosque-invertido":pedraBo,"bastilha-trovao":pedraT,"recife-madreperola":pedraR,"salao-espelhos":pedraEs,"pomar-celeste":pedraPo,"vale-ossadas":pedraO,"cratera-rubra":pedraCr};
function tor(p:Partes,x:number,y:number,z:number,r:number,t:number,c:string,rx=0,ry=0,rz=0,luz=false){
  lote(p,new T.TorusGeometry(r,t,8,28),x,y,z,c,1,1,1,rx,ry,rz,luz);
}
function arcoPedra(p:Partes,x:number,z:number,w:number,altura:number,cor:string[],incl=0){
  for(const l of [-1,1]){
    for(let i=0;i<3;i++)pedra(p,x+l*w,.11+i*altura/4,z,.18,.22,.24,cor[i%cor.length],incl+l*.05);
    pedra(p,x+l*w,.64*altura,z,.26,.10,.22,cor[1]);
  }
  for(let i=0;i<9;i++){
    const t=i*Math.PI/8;
    pedra(p,x+Math.cos(t)*w,.62*altura+Math.sin(t)*altura*.44,z,.19,.15,.22,cor[i%cor.length],-t);
  }
}
function sinoDetalhado(p:Partes,x:number,y:number,z:number,r:number,c:string){
  lote(p,new T.LatheGeometry([new T.Vector2(.04,0),new T.Vector2(.18,.01),new T.Vector2(.19,.05),new T.Vector2(.13,.10),new T.Vector2(.112,.25),new T.Vector2(.06,.3),new T.Vector2(.04,.32)],20),x,y,z,c,r,r,r);
  tor(p,x,y+r*.04,z,r*.18,r*.018,"#6f8264",Math.PI/2);tor(p,x,y+r*.12,z,r*.132,r*.014,"#c6b27d",Math.PI/2);
  lote(p,esfera(),x,y-.018,z,"#bd9565",r*.04,r*.06,r*.04);
}
function junco(p:Partes,x:number,z:number,seed:number,c="#4d6e46"){
  for(let i=0;i<5;i++){
    const t=seed+i*2.4,h=.20+.045*(i%3),bx=x+Math.cos(t)*.07,bz=z+Math.sin(t)*.07;
    const f=new T.Vector3(bx+Math.cos(t)*.075,h,bz+Math.sin(t)*.075);
    haste(p,new T.Vector3(bx,.03,bz),f,.021,c,.19);
    if(i%2===0)lote(p,esfera(),f.x,f.y,f.z,"#916c4a",.035,.069,.035);
    else lote(p,esfera(),f.x,f.y-.025,f.z,"#889252",.066,.018,.038,0,t,.42);
  }
}
function tabua(p:Partes,x:number,y:number,z:number,w:number,d:number,c:string,rx=0,ry=0,rz=0){
  lote(p,new T.BoxGeometry(1,1,1),x,y,z,c,w,.055,d,rx,ry,rz);
  for(const a of [-1,1])lote(p,esfera(),x+a*w*.38,y+.031,z,"#544e47",.016,.008,.016);
}
function plataformaFerro(p:Partes,x:number,y:number,z:number,w:number,d:number,cor:string){
  for(let i=0;i<5;i++)tabua(p,x+(i-2)*w/5,y,z,w/5*.92,d,i%2?cor:"#64746b");
}
function rebites(p:Partes,x:number,y:number,z:number,r:number,cor:string){
  for(let i=0;i<8;i++){const t=i*Math.PI/4;lote(p,esfera(),x+Math.cos(t)*r,y+Math.sin(t)*r,z,cor,.027,.027,.018);}
}
function engrenagem(p:Partes,x:number,y:number,z:number,r:number,cor:string,rot=0){
  tor(p,x,y,z,r,r*.11,cor,0,0,rot);
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6+rot;pedra(p,x+Math.cos(t)*r,y+Math.sin(t)*r,z,.10,.082,.08,cor,t);
    if(i%3===0)haste(p,new T.Vector3(x,y,z),new T.Vector3(x+Math.cos(t)*r,y+Math.sin(t)*r,z),.042,cor);
  }
  lote(p,esfera(),x,y,z,cor,r*.24,r*.24,.05);
}
function lasca(p:Partes,x:number,y:number,z:number,w:number,h:number,cor:string,rot=0){
  const s=new T.Shape();
  s.moveTo(-.26,0);s.lineTo(-.50,.22);s.lineTo(-.29,.74);s.lineTo(.16,1);s.lineTo(.45,.68);s.lineTo(.32,.15);s.closePath();
  const geo=new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:true,bevelSegments:1,bevelSize:.025,bevelThickness:.025,steps:1});
  lote(p,geo,x,y,z,cor,w,h,w,0,rot,.12*Math.sin(rot));
  haste(p,new T.Vector3(x,y+.16*h,z+.15*w),new T.Vector3(x+.12*w,y+.68*h,z+.15*w),.012,"#d8f6f4");
}
function livroModelo(p:Partes,x:number,y:number,z:number,w:number,h:number,d:number,cor:string,giro=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=giro;g.updateMatrix();
  const tmp:Partes={solidas:[],luz:[]};
  pedra(tmp,0,0,0,w*.83,h*.90,d,"#e0c7a2");
  pedra(tmp,-w*.46,0,0,w*.11,h*1.06,d*1.08,cor);
  pedra(tmp,w*.46,0,0,w*.11,h*1.06,d*1.08,cor);
  lote(tmp,new T.BoxGeometry(w,h*1.08,d*.12),0,0,d*.48,cor);
  for(const l of [-1,1])lote(tmp,new T.BoxGeometry(w*.92,h*.035,d*.018),0,l*h*.32,d*.55,"#c9a265");
  for(let i=0;i<3;i++)lote(tmp,new T.BoxGeometry(w*.8,h*.009,d*.023),0,-h*.23+i*h*.18,-d*.52,"#b69671");
  tmp.solidas.forEach(v=>{v.applyMatrix4(g.matrix);p.solidas.push(v);});
}
function raizCurva(p:Partes,pontos:T.Vector3[],r:number,cor:string){
  const curve=new T.CatmullRomCurve3(pontos);
  lote(p,new T.TubeGeometry(curve,12,r,7,false),0,0,0,cor);
}
function cogumelo(p:Partes,x:number,y:number,z:number,r:number,h:number,cor:string,miolo:string,seed:number){
  const t=new T.Vector3(x+Math.cos(seed)*r*.16,y+h,z+Math.sin(seed)*r*.16);
  haste(p,new T.Vector3(x,y,z),t,r*.23,miolo,.48);
  // Cap made from a curved profile with scalloped rim and radial gills.
  const perfil=[new T.Vector2(0,.48),new T.Vector2(.28,.43),new T.Vector2(.69,.25),new T.Vector2(.94,.04),new T.Vector2(.97,-.05),new T.Vector2(.76,-.11),new T.Vector2(.35,-.09),new T.Vector2(0,-.06)];
  lote(p,new T.LatheGeometry(perfil,20),t.x,t.y,t.z,cor,r,r,r,0,seed,.13*Math.sin(seed));
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7+seed;haste(p,new T.Vector3(t.x,t.y-r*.09,t.z),new T.Vector3(t.x+Math.cos(a)*r*.80,t.y-r*.071,t.z+Math.sin(a)*r*.80),r*.024,miolo);}
  for(let i=0;i<5;i++){const a=i*2.399+seed,d=r*(.22+i%3*.18);lote(p,esfera(),t.x+Math.cos(a)*d,t.y+r*(.42-d/r*.37),t.z+Math.sin(a)*d,miolo,r*.072,r*.032,r*.069);}
}
function folhaCurva(p:Partes,x:number,y:number,z:number,r:number,ang:number,cor:string){
  const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(.38,.14,.50,.73);s.quadraticCurveTo(.09,.57,0,0);s.quadraticCurveTo(-.09,.57,-.50,.73);s.quadraticCurveTo(-.38,.14,0,0);
  const g=new T.ExtrudeGeometry(s,{depth:.022,steps:1,bevelEnabled:false});g.rotateX(-Math.PI*.25);
  lote(p,g,x,y,z,cor,r,r,r,0,ang,0);
}
function gorgonia(p:Partes,x:number,y:number,z:number,r:number,cor:string,seed:number){
  const pts=(i:number)=>new T.Vector3(x+Math.sin(i*.46)*r*.7,y+r*(.3+i*.14),z+Math.cos(i*.63+seed)*r*.16);
  raizCurva(p,[new T.Vector3(x,y,z),pts(2),pts(4),pts(5)],r*.078,cor);
  for(let i=0;i<6;i++){
    const pos=pts(i),t=i%2?1:-1,end=new T.Vector3(pos.x+t*r*(.32+i*.05),pos.y+r*.21,pos.z+r*.1*Math.sin(i+seed));
    raizCurva(p,[pos,new T.Vector3(pos.x+t*r*.24,pos.y+r*.04,pos.z),end],r*.045,cor);
    for(let j=0;j<3;j++)lote(p,new T.IcosahedronGeometry(1,0),end.x+t*j*r*.03,end.y+j*r*.05,end.z,cor,r*.042,r*.045,r*.042);
  }
}
function conchaLeque(p:Partes,x:number,y:number,z:number,w:number,h:number,cor:string,ang=0){
  const s=new T.Shape();s.moveTo(0,0);
  for(let i=0;i<=14;i++){const t=.23+i*(Math.PI-.46)/14;const r=1+(i%2===0?.046:-.035);s.lineTo(Math.cos(t)*.5*r,Math.sin(t)*r);}
  s.closePath(); const geo=new T.ExtrudeGeometry(s,{depth:.085,bevelEnabled:true,bevelSize:.025,bevelThickness:.035,bevelSegments:2,steps:1});
  lote(p,geo,x,y,z,cor,w,h,w,0,ang,0);
  for(let i=0;i<9;i++){const t=.35+i*(Math.PI-.70)/8;const dx=Math.cos(t)*w*.45,dz=.10*w;haste(p,new T.Vector3(x,y,z+dz),new T.Vector3(x+dx*Math.cos(ang),y+Math.sin(t)*h*.88,z+dz-dx*Math.sin(ang)),.018,"#e0c8c4");}
}
function espelhoOval(p:Partes,x:number,y:number,z:number,r:number,cor:string,ry=0){
  lote(p,new T.TorusGeometry(r,.032,9,36),x,y,z,cor,1,1.27,1,0,ry,0);
  lote(p,esfera(),x,y,z,"#abb9c7",r*.91,r*1.16,.038,0,ry,0);
  haste(p,new T.Vector3(x-r*.31,y-r*.27,z+.041),new T.Vector3(x+r*.26,y+r*.65,z+.041),.017,"#e3dedb");
  for(let i=0;i<8;i++){const t=i*Math.PI/4,dx=Math.cos(t)*r;pedra(p,x+dx*Math.cos(ry),y+Math.sin(t)*r*1.27,z-dx*Math.sin(ry),.066,.05,.07,cor,ry);}
}
function florCeleste(p:Partes,x:number,y:number,z:number,r:number,seed:number){
  for(let i=0;i<5;i++){
    const t=i*Math.PI*2/5+seed,d=r*.58;
    lote(p,esfera(),x+Math.cos(t)*d,y+.02,z+Math.sin(t)*d,i%2?"#e3bbcd":"#ffe1b7",r*.48,r*.12,r*.40,0,t,.15);
  }
  lote(p,esfera(),x,y+.04,z,"#e8be73",r*.24,r*.18,r*.24);
}
function ramoPomar(p:Partes,pontos:T.Vector3[],r:number,seed:number){
  raizCurva(p,pontos,r,"#6c7653");
  const t=pontos[pontos.length-1];
  for(let i=0;i<4;i++){
    const a=i*2.399+seed,f=new T.Vector3(t.x+Math.cos(a)*.13,t.y+i*.041,t.z+Math.sin(a)*.13);
    lote(p,esfera(),f.x,f.y,f.z,i%2?"#8da16e":"#698960",.16,.09,.13,0,a,.2);
    florCeleste(p,f.x,f.y+.085,f.z,.075,a);
    if(i%2===0)lote(p,esfera(),f.x,f.y-.08,f.z,"#deb27c",.052,.063,.05);
  }
}
function ossoLongo(p:Partes,a:T.Vector3,b:T.Vector3,r:number,cor="#d7c1a2"){
  haste(p,a,b,r,cor,.48);
  const v=b.clone().sub(a).normalize(),cross=new T.Vector3(0,1,0).cross(v);
  if(cross.length()<.05)cross.set(1,0,0);
  cross.normalize().multiplyScalar(r*.26);
  for(const q of [a,b])for(const l of [-1,1]){const t=q.clone().addScaledVector(cross,l);lote(p,esfera(),t.x,t.y,t.z,cor,r*.62,r*.55,r*.56);}
}
function vertebra(p:Partes,x:number,y:number,z:number,r:number,giro:number,cor:string){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=giro;g.updateMatrix();
  const tmp:Partes={solidas:[],luz:[]};
  tor(tmp,0,0,0,r*.60,r*.35,cor,Math.PI/2);
  for(const l of [-1,1])ossoLongo(tmp,new T.Vector3(l*r*.36,0,0),new T.Vector3(l*r*1.06,0,0),r*.24,cor);
  ossoLongo(tmp,new T.Vector3(0,0,r*.36),new T.Vector3(0,0,r*.93),r*.25,cor);
  tmp.solidas.forEach(v=>{v.applyMatrix4(g.matrix);p.solidas.push(v);});
}
function fissuraBrasa(p:Partes,x:number,y:number,z:number,angulo:number,r:number){
  const d=[new T.Vector3(x,y,z),new T.Vector3(x+Math.cos(angulo)*r*.35,y+.004,z+Math.sin(angulo)*r*.35),new T.Vector3(x+Math.cos(angulo+.23)*r,y+.007,z+Math.sin(angulo+.23)*r)];
  for(let i=0;i<d.length-1;i++)haste(p,d[i],d[i+1],.022,"#e67d42",.4);
  for(let i=0;i<2;i++){const q=d[i+1];lote(p,new T.OctahedronGeometry(.037),q.x,q.y+.025,q.z,"#e8a15a",.8,.6,.8,0,angulo,0,true);}
}
function motivoFinal(p:Partes,s:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  const pal=paletasNovas[s.familia]!,modo=s.motivo,pomar=s.familia==="pomar-celeste",ossos=s.familia==="vale-ossadas",metal=pomar?"#ba9b63":ossos?"#9a8a75":"#b47d53",madeira=pomar?"#6c7956":ossos?"#74665b":"#584845";
  const rnd=(n:number)=>a(n+(loc.secundario?102420:102320));
  for(let i=0;i<10;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.23+rnd(i)*.25),.04,Math.sin(t)*(.15+rnd(i+19)*.22),.20+rnd(i+29)*.16,.09,.21,pal[i%4],t);}
  if(modo==="espargidor-celeste"){
    // Tiered garden irrigation basin with curved bronze spouts and flowering trellises.
    for(let i=0;i<3;i++)pedra(p,0,.09+i*.10,0,.42-i*.06,.12,.37-i*.05,pal[i]);
    lote(p,new T.LatheGeometry([new T.Vector2(.12,0),new T.Vector2(.24,.045),new T.Vector2(.33,.14),new T.Vector2(.36,.19),new T.Vector2(.34,.23),new T.Vector2(.11,.23)],24),0,.38,0,pal[3]);
    tor(p,0,.61,0,.34,.028,metal,Math.PI/2);
    lote(p,cil(.28,.28,20),0,.59,0,"#7cb4b0",1,.035,1,0,0,0,true);
    for(const l of [-1,1]){
      ramoPomar(p,[new T.Vector3(l*.42,.04,-.19),new T.Vector3(l*.36,.36,-.19),new T.Vector3(l*.20,.71,-.18)],.063,l+4);
      raizCurva(p,[new T.Vector3(l*.20,.72,-.18),new T.Vector3(l*.12,.68,-.06),new T.Vector3(l*.10,.55,.01)],.024,metal);
      lote(p,esfera(),l*.10,.57,.02,"#a4d4cb",.027,.048,.027,0,0,0,true);
    }
    for(let i=0;i<5;i++){const t=i*2.399;florCeleste(p,.44*Math.cos(t),.065,.30*Math.sin(t),.09,t);}
  }else if(modo==="prensa-do-pomar"){
    // Orchard apple press with barrel hoops, lever and collection tray.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.39,.03,-.19),new T.Vector3(l*.39,.88,-.19),.13,madeira);
      haste(p,new T.Vector3(l*.39,.03,.23),new T.Vector3(l*.39,.84,-.19),.074,madeira);
    }
    haste(p,new T.Vector3(-.45,.84,-.19),new T.Vector3(.45,.84,-.19),.16,madeira);
    lote(p,new T.CylinderGeometry(.28,.26,.47,12,1,true),0,.40,.02,"#987451");
    for(let i=0;i<12;i++){const t=i*Math.PI/6;tabua(p,Math.cos(t)*.26,.42,Math.sin(t)*.26+.02,.11,.46,i%2?"#a78455":"#896a46",Math.PI/2,t);}
    for(const y of [.25,.55])tor(p,0,y,.02,.28,.024,metal,Math.PI/2);
    for(let i=0;i<6;i++){const t=i*2.399;lote(p,esfera(),Math.cos(t)*.20,.61,.02+Math.sin(t)*.19,i%2?"#d1ac64":"#b47856",.064,.064,.064);}
    haste(p,new T.Vector3(0,.86,-.19),new T.Vector3(0,.61,.02),.08,metal);
    haste(p,new T.Vector3(-.36,.89,-.19),new T.Vector3(.34,.89,-.19),.072,madeira);
    tor(p,0,.11,.35,.16,.033,pal[0],Math.PI/2);
    lote(p,cil(.14,.14,12),0,.10,.35,"#ceac69",1,.025,1);
    for(const l of [-1,1])florCeleste(p,l*.46,.07,.30,.08,l);
  }else if(modo==="campanario-das-flores"){
    // A flowering bell lattice, rounded branches wind naturally from solid roots.
    for(const l of [-1,1]){
      ramoPomar(p,[new T.Vector3(l*.45,.04,.05),new T.Vector3(l*.33,.43,-.16),new T.Vector3(l*.18,.83,-.15),new T.Vector3(0,1.04,-.12)],.081,l+8);
    }
    tor(p,0,1.03,-.12,.063,.022,metal);
    sinoDetalhado(p,0,.62,-.12,1.1,"#c6ab72");
    for(let i=0;i<6;i++){const t=i*2.399;florCeleste(p,.44*Math.cos(t),.064,.32*Math.sin(t),.10,t);}
  }else if(modo==="pomar-das-ossadas"){
    // Living orchard entwines the rib of an ancient guardian; no enemy representation, only fossil.
    for(const l of [-1,1]){
      raizCurva(p,[new T.Vector3(l*.42,.035,.08),new T.Vector3(l*.37,.40,-.08),new T.Vector3(l*.20,.81,-.16),new T.Vector3(0,.95,-.16)],.095,pedraO[3]);
      ramoPomar(p,[new T.Vector3(l*.39,.035,.18),new T.Vector3(l*.23,.38,.14),new T.Vector3(l*.30,.66,-.10),new T.Vector3(l*.14,.90,-.14)],.061,l+4);
      for(let i=0;i<3;i++)florCeleste(p,l*.40,.055,.16+i*.075,.085,i+l);
    }
    lote(p,esfera(),0,.24,.22,"#e3b581",.12,.12,.11);
  }else if(modo==="torre-de-vertebras"){
    // Fossil cairn, each vertebra with actual apertures and lateral processes.
    for(let i=0;i<6;i++)vertebra(p,0,.10+i*.15,0,.27-i*.022,i*.29,pal[i%4]);
    for(const l of [-1,1])ossoLongo(p,new T.Vector3(l*.39,.045,-.13),new T.Vector3(l*.24,.28,.10),.074,pal[3]);
    tor(p,0,.96,0,.11,.018,metal,Math.PI/2);
  }else if(modo==="costela-do-colosso"){
    // Three sweeping ribs of enormous fossil animal protruding from soil, not a structure pasted above it.
    for(let i=0;i<3;i++){
      const z=-.25+i*.24,r=.17+i*.015;
      for(const l of [-1,1]){
        raizCurva(p,[new T.Vector3(l*.44,.035,z),new T.Vector3(l*.40,.35,z+.02),new T.Vector3(l*.24,.68+i*.08,z+.01),new T.Vector3(l*.06,.85+i*.08,z)],r*.44,pal[3-i%2]);
      }
      vertebra(p,0,.85+i*.08,z,.10,i*.22,pal[3]);
    }
    for(let i=0;i<4;i++){const t=i*2.39;ossoLongo(p,new T.Vector3(Math.cos(t)*.32,.04,Math.sin(t)*.20),new T.Vector3(Math.cos(t)*.49,.06,Math.sin(t)*.31),.052,pal[0]);}
  }else if(modo==="altar-das-escapulas"){
    // Broad scapula relief with skull eye sockets and fossil teeth resting on worn reading stones.
    for(let i=0;i<3;i++)pedra(p,0,.10+i*.09,0,.65-i*.08,.10,.46-i*.06,pal[i]);
    for(const l of [-1,1]){
      const sh=new T.Shape();sh.moveTo(-.05,0);sh.lineTo(-.18,.28);sh.quadraticCurveTo(-.30,.61,0,.75);sh.quadraticCurveTo(.30,.61,.18,.28);sh.closePath();
      lote(p,new T.ExtrudeGeometry(sh,{depth:.12,steps:1,bevelEnabled:true,bevelSegments:1,bevelThickness:.035,bevelSize:.025}),l*.25,.24,-.14,pal[3],.88,.91,.9,0,l*.22,l*.25);
    }
    lote(p,esfera(),0,.51,.02,pal[3],.16,.17,.12);
    for(const l of [-1,1])lote(p,esfera(),l*.071,.53,.116,pal[2],.048,.056,.018);
    for(let i=0;i<4;i++)lote(p,new T.ConeGeometry(.026,.11,6),-.08+i*.052,.39,.095,pal[3],1,1,1,0,0,Math.PI);
    for(const l of [-1,1])ossoLongo(p,new T.Vector3(l*.44,.04,.22),new T.Vector3(l*.30,.06,.33),.056,pal[0]);
  }else if(modo==="ossario-rubro"){
    // Charred fossil vertebrae around a mineral ember, visible cracks and obsidian root.
    for(let i=0;i<4;i++)vertebra(p,0,.10+i*.17,0,.23-i*.018,i*.37,i%2?pedraO[0]:pedraCr[2]);
    lote(p,new T.OctahedronGeometry(.16),0,.83,0,"#e9a054",.8,1.15,.8,0,rnd(8),0,true);
    for(const l of [-1,1]){
      lasca(p,l*.34,.035,-.08,.16,.52,pedraCr[2],l*.35);
      ossoLongo(p,new T.Vector3(l*.47,.04,.23),new T.Vector3(l*.34,.15,.02),.065,pedraO[3]);
      fissuraBrasa(p,l*.25,.061,.22,l*.6,.28);
    }
  }else if(modo==="braseiro-da-cratera"){
    // Wide blackstone cauldron with solid molten embers, copper edges and a rooted tripod.
    for(let i=0;i<3;i++){const t=i*2*Math.PI/3;haste(p,new T.Vector3(Math.cos(t)*.42,.035,Math.sin(t)*.33),new T.Vector3(Math.cos(t)*.21,.54,Math.sin(t)*.18),.14,pal[2]);}
    lote(p,new T.LatheGeometry([new T.Vector2(.10,0),new T.Vector2(.21,.03),new T.Vector2(.31,.18),new T.Vector2(.35,.24),new T.Vector2(.34,.30)],24),0,.42,0,pal[2]);
    tor(p,0,.72,0,.34,.045,metal,Math.PI/2);
    lote(p,cil(.29,.29,20),0,.68,0,"#e89144",1,.025,1,0,0,0,true);
    for(let i=0;i<5;i++){const t=i*2.399;lote(p,new T.OctahedronGeometry(.09),Math.cos(t)*.18,.75,Math.sin(t)*.18,"#edaf62",.72,1.1,.72,0,t,0,true);}
    for(let i=0;i<4;i++)fissuraBrasa(p,0,.055,0,i*Math.PI/2,.48);
  }else if(modo==="olho-da-fumarola"){
    // Asymmetric vent ring of cracked basalt, sulfur needle clusters and hot central throat.
    for(let i=0;i<8;i++){const t=i*Math.PI/4,r=.24+rnd(i)*.12;lasca(p,Math.cos(t)*r,.04,Math.sin(t)*r,.25,.31+rnd(i+4)*.42,pal[i%4],t);}
    tor(p,0,.23,0,.24,.038,"#c48453",Math.PI/2);
    lote(p,cil(.19,.19,18),0,.21,0,"#df6e3b",1,.035,1,0,0,0,true);
    for(let i=0;i<4;i++){const t=i*2.399;cristal(p,Math.cos(t)*.44,.035,Math.sin(t)*.32,.068,.17+rnd(i)*.27,t,"#dca34e");}
    for(let i=0;i<5;i++){const t=i*1.26;fissuraBrasa(p,.2*Math.cos(t),.058,.17*Math.sin(t),t,.26);}
  }else{
    // Volcanic basalt portal cut from upright obsidian facets with ember seams.
    for(const l of [-1,1]){
      lasca(p,l*.39,.04,-.12,.30,.96, pal[2],l*.15);
      lasca(p,l*.46,.035,.12,.19,.57,pal[0],l*.35);
      cristal(p,l*.46,.035,.24,.074,.39+rnd(l+4)*.14,l,"#d49349");
    }
    for(let i=0;i<7;i++){const t=i*Math.PI/6;pedra(p,Math.cos(t)*.35,.75+Math.sin(t)*.25,-.12,.22,.15,.20,pal[i%4],t);}
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.33,.20,-.018),new T.Vector3(l*.30,.51,-.018),.024,"#ed9250",.4);
      haste(p,new T.Vector3(l*.30,.51,-.018),new T.Vector3(l*.40,.72,-.018),.022,"#d97b44",.4);
      fissuraBrasa(p,l*.18,.06,.16,l*.9,.31);
    }
  }
}
function motivoTormentaRecifeEspelho(p:Partes,s:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  const pal=paletasNovas[s.familia]!,modo=s.motivo,trovao=s.familia==="bastilha-trovao",recife=s.familia==="recife-madreperola",metal=trovao?"#9f9eab":recife?"#bba192":"#bda16b",madeira=trovao?"#53657a":recife?"#769b90":"#705765";
  const rnd=(n:number)=>a(n+(loc.secundario?101420:101320));
  for(let i=0;i<9;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.22+rnd(i)*.25),.04,Math.sin(t)*(.17+rnd(i+14)*.22),.20+rnd(i+27)*.16,.085,.21,pal[i%4],t);}
  if(modo==="catavento-da-tormenta"){
    // Three-blade wind vane with iron cage, tiered basalt base and white storm-blue insulators.
    for(let i=0;i<4;i++)pedra(p,0,.10+i*.135,0,.48-i*.055,.14,.43-i*.057,pal[i],i*.17);
    haste(p,new T.Vector3(0,.63,0),new T.Vector3(0,1.12,0),.09,metal);
    for(let i=0;i<3;i++){
      const t=i*Math.PI*2/3+.2,sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.32,.025);sh.quadraticCurveTo(.43,.16,.30,.27);sh.lineTo(.13,.16);sh.closePath();
      lote(p,new T.ExtrudeGeometry(sh,{depth:.045,steps:1,bevelEnabled:false}),0,1.00,.045,"#7f91a7",1,1,1,0,.1,t);
    }
    tor(p,0,1.00,.07,.10,.024,metal);lote(p,esfera(),0,1.00,.084,"#d0dfed",.06,.06,.04);
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.39,.035,.20),new T.Vector3(l*.26,.46,.04),.074,madeira);
      for(let i=0;i<3;i++)tor(p,l*(.39-i*.042),.10+i*.10,.18-i*.045,.061,.016,pal[3],Math.PI/2);
    }
  }else if(modo==="pluviometro-da-muralha"){
    // Tapered rain collector on a braced iron stand; clear water window and calibrated markings.
    for(const l of [-1,1])for(const z of [-.23,.23])haste(p,new T.Vector3(l*.35,.035,z),new T.Vector3(l*.24,.82,z*.6),.091,madeira);
    lote(p,new T.LatheGeometry([new T.Vector2(.11,0),new T.Vector2(.18,0),new T.Vector2(.20,.29),new T.Vector2(.18,.45),new T.Vector2(.30,.61),new T.Vector2(.32,.67)],24),0,.30,0,pal[1]);
    tor(p,0,.97,0,.318,.028,metal,Math.PI/2);
    lote(p,cil(.27,.27,20),0,.935,0,"#9db7d3",1,.03,1,0,0,0,true);
    for(let i=0;i<6;i++)lote(p,new T.BoxGeometry(.058,.014,.018),.125,.43+i*.065,.178,"#d0dae9");
    for(const l of [-1,1])haste(p,new T.Vector3(l*.35,.035,.23),new T.Vector3(-l*.24,.74,.13),.038,metal);
  }else if(modo==="arco-dos-raios"){
    // Upright fortress arch supporting insulated coils and forked lightning rod.
    arcoPedra(p,0,-.14,.36,.95,pal);
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.27,.26,.10),new T.Vector3(l*.27,.84,.10),.082,metal);
      for(let i=0;i<5;i++)tor(p,l*.27,.35+i*.095,.1,.088,.024,pal[3],Math.PI/2);
      haste(p,new T.Vector3(l*.27,.83,.10),new T.Vector3(l*.11,1.05,.10),.052,metal);
    }
    lote(p,esfera(),0,1.05,.10,"#d5e6fb",.10,.10,.10,0,0,0,true);
    for(const l of [-1,1])lote(p,new T.OctahedronGeometry(.092),l*.47,.15,.26,pal[3],.6,1,.6,0,l,0);
  }else if(modo==="farol-da-tormenta"){
    // Storm beacon anchored in calcified coral, borrowing reef motifs without replacing the fortress.
    for(let i=0;i<5;i++)for(let j=0;j<6;j++){const t=j*Math.PI/3;pedra(p,Math.cos(t)*(.26-i*.019),.09+i*.14,Math.sin(t)*(.23-i*.016),.21,.15,.19,pal[(i+j)%4],t);}
    tor(p,0,.81,0,.21,.038,metal,Math.PI/2);
    for(let i=0;i<5;i++){const t=i*2*Math.PI/5;haste(p,new T.Vector3(Math.cos(t)*.16,.81,Math.sin(t)*.16),new T.Vector3(Math.cos(t)*.13,1.12,Math.sin(t)*.13),.044,metal);}
    lote(p,esfera(),0,.97,0,"#a2d6e4",.12,.17,.12,0,0,0,true);
    lote(p,new T.ConeGeometry(.22,.18,8),0,1.18,0,"#68828e");
    for(const l of [-1,1])gorgonia(p,l*.45,.035,.12,.27,pedraR[l<0?1:3],3+l);
  }else if(modo==="oraculo-de-nacar"){
    // Shell oracle with a nacre scallop fan, supported pearl and branched coral framing it.
    conchaLeque(p,0,.11,-.12,.97,.78,pal[3],.1);
    conchaLeque(p,0,.10,.05,.61,.35,"#d3b1b6",Math.PI);
    for(let i=0;i<4;i++){const t=i*Math.PI/2;pedra(p,Math.cos(t)*.23,.12,Math.sin(t)*.19,.24,.12,.20,pal[i],t);}
    lote(p,esfera(),0,.35,.07,"#f0d9cd",.15,.15,.13,0,0,0,true);
    for(const l of [-1,1])gorgonia(p,l*.45,.035,.16,.27,l<0?"#c68b92":"#dcaba7",l+5);
  }else if(modo==="arco-das-gorgonias"){
    // Natural coral arch with pale perforations, layered branches and shell bases.
    for(const l of [-1,1]){
      raizCurva(p,[new T.Vector3(l*.44,.04,-.04),new T.Vector3(l*.40,.35,-.07),new T.Vector3(l*.26,.67,-.10),new T.Vector3(0,.88,-.10)],.12,pal[l<0?0:3]);
      for(let i=0;i<3;i++){const y=.18+i*.21;gorgonia(p,l*(.41-i*.08),y,-.04,.18,pal[(i+1)%4],i+l);}
      conchaLeque(p,l*.40,.05,.24,.20,.22,pal[3],l*.28);
    }
    for(let i=0;i<5;i++){const t=i*.6;lote(p,esfera(),Math.cos(t)*.25,.62+Math.sin(t)*.2,.04,"#e7c7bd",.04,.05,.03);}
  }else if(modo==="anfora-da-mare"){
    // Perforated amphora in coral bed, neck decorated with waves and small attached molluscs.
    lote(p,new T.LatheGeometry([new T.Vector2(.12,0),new T.Vector2(.22,.035),new T.Vector2(.31,.20),new T.Vector2(.28,.44),new T.Vector2(.17,.58),new T.Vector2(.12,.70),new T.Vector2(.19,.77)],24),0,.08,0,pal[3]);
    tor(p,0,.87,0,.19,.027,pal[1],Math.PI/2);tor(p,0,.25,0,.28,.016,"#9e8798",Math.PI/2);tor(p,0,.53,0,.265,.018,"#83a1a3",Math.PI/2);
    for(const l of [-1,1])tor(p,l*.25,.59,0,.15,.034,pal[0]);
    for(let i=0;i<8;i++){const t=i*Math.PI/4;lote(p,esfera(),Math.cos(t)*.28,.40,Math.sin(t)*.28,"#c69ca7",.04,.04,.035);}
    for(const l of [-1,1]){gorgonia(p,l*.44,.035,.17,.30,pal[1],l+4);conchaLeque(p,l*.37,.05,-.17,.20,.23,pal[3],l);}
  }else if(modo==="espelho-de-nacar"){
    // Baroque nacre mirror encrusted by scallops and coral, combines sea and gallery.
    espelhoOval(p,0,.66,-.08,.28,"#cfb59c",.12);
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.35,.035,.02),new T.Vector3(l*.25,.55,-.08),.10,pedraR[2]);
      conchaLeque(p,l*.34,.34,-.04,.32,.27,pedraR[3],l*.2);
      gorgonia(p,l*.43,.035,.22,.28,pedraR[1],l+4);
    }
    conchaLeque(p,0,.95,-.08,.24,.22,pedraR[0]);
    lote(p,esfera(),0,.19,.15,"#ecd6cf",.095,.095,.09,0,0,0,true);
  }else if(modo==="biombo-dos-azougues"){
    // Three articulated gilded panels, each with separate inner silvered field.
    for(const i of [-1,0,1]){
      const x=i*.32,z=Math.abs(i)*.10,rot=i*.37,h=.89-Math.abs(i)*.12;
      for(const l of [-1,1])haste(p,new T.Vector3(x+l*.14,.05,z),new T.Vector3(x+l*.14,h,z),.052,metal);
      lote(p,new T.BoxGeometry(.29,h-.12,.065),x,h*.5,z,madeira,1,1,1,0,rot);
      espelhoOval(p,x,h*.52,z+.055,.11,metal,rot);
      lote(p,new T.BoxGeometry(.30,.075,.09),x,.09,z,metal,1,1,1,0,rot);
      tor(p,x,h-.04,z+.05,.064,.018,metal,0,rot);
    }
  }else if(modo==="lustre-dos-prismas"){
    // A mobile chandelier hangs from a solid carved support, not from thin air.
    for(const l of [-1,1])raizCurva(p,[new T.Vector3(l*.44,.03,-.20),new T.Vector3(l*.35,.55,-.2),new T.Vector3(l*.21,.98,-.2),new T.Vector3(0,1.16,-.20)],.085,madeira);
    haste(p,new T.Vector3(0,1.16,-.20),new T.Vector3(0,.67,-.05),.032,metal);
    tor(p,0,.65,-.05,.28,.026,metal,Math.PI/2);
    for(let i=0;i<6;i++){const t=i*Math.PI/3,x=Math.cos(t)*.28,z=-.05+Math.sin(t)*.28;haste(p,new T.Vector3(0,.78,-.05),new T.Vector3(x,.65,z),.028,metal);haste(p,new T.Vector3(x,.65,z),new T.Vector3(x,.42,z),.018,metal);lote(p,new T.OctahedronGeometry(.075),x,.38,z,"#c2ccd8",.62,1.3,.62,0,t,0,true);}
    lote(p,new T.OctahedronGeometry(.12),0,.51,-.05,"#e4d9e9",.7,1.3,.7,0,.4,0,true);
  }else{
    // Dressing-table with carved legs, oval mirror, little stage bottles and red upholstered seat.
    for(const x of [-.35,.35])for(const z of [-.23,.22])haste(p,new T.Vector3(x,.035,z),new T.Vector3(x*.85,.48,z),.104,madeira,.35);
    pedra(p,0,.48,0,.84,.14,.51,pal[2]);
    pedra(p,0,.56,0,.89,.072,.54,metal);
    espelhoOval(p,0,.88,-.16,.25,metal);
    for(const l of [-1,1]){haste(p,new T.Vector3(l*.28,.48,-.19),new T.Vector3(l*.22,.89,-.19),.062,madeira);lote(p,new T.LatheGeometry([new T.Vector2(.045,0),new T.Vector2(.075,.05),new T.Vector2(.045,.12),new T.Vector2(.02,.18)],12),l*.31,.60,.1,l<0?"#9e83ad":"#b6bfc4");}
    for(const l of [-1,1])haste(p,new T.Vector3(l*.14,.035,.38),new T.Vector3(l*.13,.22,.38),.07,madeira);
    lote(p,esfera(),0,.24,.38,"#a26375",.22,.082,.16);
  }
}
function motivoVivo(p:Partes,s:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  const pal=paletasNovas[s.familia]!,modo=s.motivo,bib=s.familia==="biblioteca-viva",sp=s.familia==="campo-esporos",madeira=bib?"#614936":sp?"#856578":"#51634b",metal=bib?"#bc9761":sp?"#a37b87":"#8f9971";
  const rnd=(n:number)=>a(n+(loc.secundario?100420:100320));
  for(let i=0;i<10;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.22+rnd(i)*.25),.04,Math.sin(t)*(.17+rnd(i+18)*.22),.20+rnd(i+32)*.13,.085,.19,pal[i%4],t);}
  if(modo==="mesa-cartografa"){
    // Inclined map table, vellum rolled edges, compass and codex stack.
    for(const x of [-.37,.37])for(const z of [-.22,.22])haste(p,new T.Vector3(x,.035,z),new T.Vector3(x*.9,.48,z*.9),.12,madeira);
    pedra(p,0,.51,0,.94,.14,.57,pal[2],0);
    lote(p,new T.BoxGeometry(.81,.017,.47),0,.593,0,"#d8c091");
    for(const l of [-1,1])haste(p,new T.Vector3(-.37,.63,l*.23),new T.Vector3(.37,.63,l*.23),.062,"#af905e");
    tor(p,-.16,.62,.02,.08,.012,"#9a734a",Math.PI/2);
    for(let i=0;i<4;i++)haste(p,new T.Vector3(-.04+i*.055,.618,-.12),new T.Vector3(.28-i*.02,.618,-.055+i*.065),.014,"#806d5e");
    livroModelo(p,.41,.17,-.24,.17,.27,.22,pal[1],.5);livroModelo(p,.46,.17,.0,.13,.26,.20,"#855356",.3);
    for(let i=0;i<4;i++)roseta(p,-.44+i*.08,.035,.27,.09,false,i,false);
  }else if(modo==="portal-dos-livros"){
    // Book-spine portal, masonry silhouette interrupted by asymmetric folios.
    for(const l of [-1,1])for(let i=0;i<4;i++)livroModelo(p,l*(.40-i*.022),.12+i*.17,-.1,.29,.18,.31,[pal[0],"#6d7054","#80514f","#a17f59"][i%4],l*.1);
    for(let i=0;i<7;i++){const t=i*Math.PI/6;livroModelo(p,Math.cos(t)*.31,.73+Math.sin(t)*.26,-.1,.22,.14,.30,pal[i%4],t*.12);}
    tor(p,0,.83,.075,.11,.026,metal);
    for(const l of [-1,1])raizCurva(p,[new T.Vector3(l*.50,.045,.14),new T.Vector3(l*.35,.28,.10),new T.Vector3(l*.46,.49,.04),new T.Vector3(l*.30,.76,.01)],.042,"#75855a");
    for(let i=0;i<3;i++)roseta(p,(i-1)*.33,.045,.32,.11,false,i,false);
  }else if(modo==="prensa-das-folhas"){
    // Hand screw press with open folio, elegant carved roots wrapping timber uprights.
    for(const l of [-1,1]){haste(p,new T.Vector3(l*.39,.04,-.16),new T.Vector3(l*.39,.97,-.16),.16,madeira,.49);raizCurva(p,[new T.Vector3(l*.43,.05,.16),new T.Vector3(l*.31,.30,.09),new T.Vector3(l*.45,.62,-.02),new T.Vector3(l*.34,.89,-.12)],.055,"#799157");}
    pedra(p,0,.92,-.16,.98,.15,.29,pal[3]);
    haste(p,new T.Vector3(0,.93,-.16),new T.Vector3(0,.42,-.16),.095,metal);
    for(let i=0;i<5;i++)tor(p,0,.49+i*.073,-.16,.09,.021,metal,Math.PI/2);
    haste(p,new T.Vector3(-.27,1.06,-.16),new T.Vector3(.27,1.06,-.16),.075,madeira);
    pedra(p,0,.45,-.12,.51,.095,.47,pal[2]);pedra(p,0,.18,-.04,.92,.14,.52,pal[0]);
    lote(p,new T.BoxGeometry(.62,.07,.42),0,.28,.02,"#e1c69a",1,1,1,0,0,.04);
    haste(p,new T.Vector3(0,.33,-.17),new T.Vector3(0,.33,.20),.022,"#92704d");
    for(let i=0;i<5;i++)haste(p,new T.Vector3(-.26,.33,-.13+i*.067),new T.Vector3(-.05,.33,-.11+i*.067),.017,"#a08463");
  }else if(modo==="livro-micelial"){
    // Open giant codex with living pink-purple mushrooms emerging from its spine.
    lote(p,new T.BoxGeometry(.85,.14,.54),0,.20,0,"#65544d");
    lote(p,new T.BoxGeometry(.43,.085,.49),-.20,.29,0,"#d5b79a",1,1,1,0,0,-.18);
    lote(p,new T.BoxGeometry(.43,.085,.49),.20,.29,0,"#e1c8a3",1,1,1,0,0,.18);
    for(let i=0;i<5;i++)for(const l of [-1,1])haste(p,new T.Vector3(l*.07,.35,-.20+i*.085),new T.Vector3(l*.33,.38,-.18+i*.085),.013,"#97816b");
    for(let i=0;i<4;i++)cogumelo(p,(i-1.5)*.14,.32,-.12+i%2*.14,.15+rnd(i)*.09,.24+rnd(i+3)*.24,i%2?"#ae78ab":"#8c6b9d","#e0b8ca",i*2.39);
    for(let i=0;i<3;i++)cogumelo(p,-.4+i*.37,.035,.32,.12,.15+rnd(i)*.13,"#aa8aad","#e9c6d0",i);
  }else if(modo==="fonte-de-lamelas"){
    // Cascading giant caps of different radii and stalks growing from a natural root bed.
    const pos=[[-.33,-.16,.28,.49],[.04,-.16,.37,.85],[.35,.18,.25,.37],[.03,.31,.17,.22]];
    for(let i=0;i<pos.length;i++){const [x,z,r,h]=pos[i];cogumelo(p,x,.03,z,r,h+rnd(i)*.1,i%2?"#ba80a5":"#886ca8","#e8bfd0",i*1.8);}
    for(let i=0;i<4;i++){const t=i*2.4;raizCurva(p,[new T.Vector3(0,.05,0),new T.Vector3(Math.cos(t)*.22,.09,Math.sin(t)*.16),new T.Vector3(Math.cos(t)*.44,.035,Math.sin(t)*.32)],.025,"#e0b2c6");}
  }else if(modo==="leque-micelial"){
    // A shell of fan mushrooms layered on a stump with carved ribbed surfaces.
    raizCurva(p,[new T.Vector3(0,.04,0),new T.Vector3(-.1,.37,-.1),new T.Vector3(.08,.75,-.1)],.15,madeira);
    for(let i=0;i<7;i++){
      const x=Math.sin(i*2.4)*.25,y=.20+i*.095,z=.03+Math.cos(i*2.4)*.15,r=.18+rnd(i)*.11;
      const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(-.55,.25,-.48,.64);s.quadraticCurveTo(0,.86,.48,.64);s.quadraticCurveTo(.55,.25,0,0);
      const g=new T.ExtrudeGeometry(s,{depth:.10,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:1,steps:1});g.rotateX(-Math.PI/2.5);
      lote(p,g,x,y,z,i%2?"#cf93af":"#926c9a",r*2,r*2,r,0,i*.9,0);
      for(let j=0;j<5;j++){const t=(j-2)*.35+i*.9;haste(p,new T.Vector3(x,y+.035,z),new T.Vector3(x+Math.sin(t)*r*.68,y+.055,z+Math.cos(t)*r*.68),.018,"#edb9c7");}
    }
    for(const l of [-1,1])cogumelo(p,l*.44,.03,.20,.14,.21,"#a98ac8","#eabacb",l);
  }else if(modo==="lampiao-de-esporos"){
    // A hanging translucent-looking spore capsule supported by rooted tendrils.
    for(const l of [-1,1])raizCurva(p,[new T.Vector3(l*.44,.035,.14),new T.Vector3(l*.40,.46,0),new T.Vector3(l*.22,.84,-.06),new T.Vector3(0,1.05,-.04)],.10,madeira);
    lote(p,esfera(),0,.68,-.04,"#9986aa",.22,.27,.22);
    for(let i=0;i<8;i++){const t=i*Math.PI/4;raizCurva(p,[new T.Vector3(0,.43,-.04),new T.Vector3(Math.cos(t)*.22,.68,-.04+Math.sin(t)*.22),new T.Vector3(0,.96,-.04)],.022,"#d4bad3");}
    for(let i=0;i<4;i++){const t=i*2.399;lote(p,esfera(),Math.cos(t)*.153,.63+i%2*.11,-.04+Math.sin(t)*.17,"#efc4e4",.035,.035,.035,0,0,0,true);}
    for(let i=0;i<4;i++){const t=i*1.57;cogumelo(p,.47*Math.cos(t),.035,.31*Math.sin(t),.12,.17+rnd(i)*.12,"#a17ca7","#e3c2d8",i);}
  }else if(modo==="arcada-das-raizes"){
    // Interlaced roots support an inverted canopy; grounded roots at both ends.
    for(const l of [-1,1]){
      raizCurva(p,[new T.Vector3(l*.45,.03,.16),new T.Vector3(l*.41,.35,-.06),new T.Vector3(l*.31,.69,-.14),new T.Vector3(0,.96,-.08)],.15,madeira);
      for(let i=0;i<3;i++)raizCurva(p,[new T.Vector3(l*.44,.06,.13),new T.Vector3(l*.35,.12,i*.13-.2),new T.Vector3(l*.51,.035,i*.14-.16)],.05,pal[2]);
    }
    for(let i=0;i<6;i++){const t=i*2.399,x=Math.cos(t)*.28,z=-.08+Math.sin(t)*.21;
      lote(p,esfera(),x,.92+rnd(i)*.10,z,pal[i%2],.23,.13,.19);
      folhaCurva(p,x,.86,z,.30,t,pal[(i+1)%4]);
    }
    for(let i=0;i<4;i++){const t=i*Math.PI/2;raizCurva(p,[new T.Vector3(Math.cos(t)*.19,.85,-.08+Math.sin(t)*.18),new T.Vector3(Math.cos(t)*.24,.66,-.08+Math.sin(t)*.20),new T.Vector3(Math.cos(t)*.17,.52,-.08+Math.sin(t)*.19)],.027,"#9ca879");}
  }else if(modo==="ninho-do-pendulo"){
    // The nest is securely suspended from a curved living branch, with curled wicker ribs.
    raizCurva(p,[new T.Vector3(-.43,.035,.0),new T.Vector3(-.34,.55,-.13),new T.Vector3(-.12,1.02,-.13),new T.Vector3(.34,1.01,-.06)],.13,madeira);
    raizCurva(p,[new T.Vector3(.34,1.01,-.06),new T.Vector3(.29,.87,-.06),new T.Vector3(.22,.74,0)],.035,metal);
    const nx=.22,ny=.53,nz=0;
    lote(p,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.22,0),new T.Vector2(.28,.10),new T.Vector2(.29,.24),new T.Vector2(.20,.30)],18),nx,ny-.14,nz,"#798564");
    for(let i=0;i<8;i++){const t=i*Math.PI/4;raizCurva(p,[new T.Vector3(nx,ny-.14,nz),new T.Vector3(nx+.28*Math.cos(t),ny,nz+.28*Math.sin(t)),new T.Vector3(nx+.21*Math.cos(t),ny+.17,nz+.21*Math.sin(t))],.024,metal);}
    for(let i=0;i<3;i++){const t=i*2.4;lote(p,esfera(),nx+Math.cos(t)*.10,ny+.09,nz+Math.sin(t)*.10,"#a4c6a4",.06,.08,.06);}
    for(let i=0;i<4;i++)folhaCurva(p,-.28,.73+i*.08,-.13,.28,i*2.4,pal[i%4]);
  }else if(modo==="bosque-micelial"){
    // Inverted fungal canopy rooted in braided vine columns. Distinct from either parent's standard flora.
    for(const l of [-1,1])raizCurva(p,[new T.Vector3(l*.44,.035,.13),new T.Vector3(l*.32,.38,-.11),new T.Vector3(l*.15,.71,-.07),new T.Vector3(0,.91,-.07)],.11,madeira);
    const cap=new T.LatheGeometry([new T.Vector2(0,-.21),new T.Vector2(.24,-.16),new T.Vector2(.39,-.02),new T.Vector2(.45,.10),new T.Vector2(.40,.16),new T.Vector2(.16,.18),new T.Vector2(0,.18)],24);
    lote(p,cap,0,.79,-.07,"#b090bc",1,1,1);
    for(let i=0;i<7;i++){const t=i*Math.PI*2/7;raizCurva(p,[new T.Vector3(Math.cos(t)*.35,.82,-.07+Math.sin(t)*.35),new T.Vector3(Math.cos(t)*.32,.61,-.07+Math.sin(t)*.32),new T.Vector3(Math.cos(t)*.21,.45,-.07+Math.sin(t)*.21)],.025,"#d5bacb");lote(p,esfera(),Math.cos(t)*.21,.43,-.07+Math.sin(t)*.21,"#e9bdc9",.035,.048,.035,0,0,0,true);}
    for(let i=0;i<4;i++){const t=i*Math.PI/2;cogumelo(p,.45*Math.cos(t),.03,.30*Math.sin(t),.16,.18,"#b594bc","#d3bacf",t);}
  }else{
    // An upside-down crown that is visually attached to upright roots; no floating island.
    raizCurva(p,[new T.Vector3(-.39,.035,-.19),new T.Vector3(-.28,.40,-.13),new T.Vector3(-.12,.82,-.06),new T.Vector3(.12,1.09,-.13)],.14,madeira);
    raizCurva(p,[new T.Vector3(.33,.035,.19),new T.Vector3(.27,.42,.09),new T.Vector3(.15,.68,-.04)],.11,madeira);
    raizCurva(p,[new T.Vector3(.12,1.09,-.13),new T.Vector3(.17,.71,-.08),new T.Vector3(.13,.38,0)],.13,pal[2]);
    for(let i=0;i<7;i++){const t=i*2.399,x=.13+Math.cos(t)*.19,z=Math.sin(t)*.19,y=.48+rnd(i)*.09;
      haste(p,new T.Vector3(.13,.55,0),new T.Vector3(x,y,z),.065,madeira);lote(p,esfera(),x,y,z,pal[i%4],.19,.13,.18);
      folhaCurva(p,x,y,z,.23,t,pal[(i+1)%4]);
    }
    for(let i=0;i<5;i++){const t=i*2.4;raizCurva(p,[new T.Vector3(.12,1.09,-.13),new T.Vector3(.12+Math.cos(t)*.20,1.14,-.13+Math.sin(t)*.20),new T.Vector3(.12+Math.cos(t)*.35,1.02,-.13+Math.sin(t)*.30)],.03,pal[2]);}
  }
}
function motivoPicosCinzaCobre(p:Partes,s:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  const pal=paletasNovas[s.familia]!,modo=s.motivo,vidro=s.familia==="picos-vidro",cinza=s.familia==="deserto-cinza",metal=vidro?"#ac9f8d":cinza?"#9f7e59":"#bb8159",madeira=cinza?"#695141":"#53695f";
  const rnd=(n:number)=>a(n+(loc.secundario?99220:99120));
  for(let i=0;i<9;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.23+rnd(i)*.25),.043,Math.sin(t)*(.16+rnd(i+13)*.23),.18+rnd(i+18)*.16,.09,.21,pal[i%4],t);}
  if(modo==="prisma-rachado"){
    // Irregular split crystal with a glass vein, five smaller polished shards.
    lasca(p,-.19,.045,-.10,.39,1.04,pal[1],.18);
    lasca(p,.19,.045,-.10,.37,.87,"#8ac8d8",-.31);
    for(let i=0;i<5;i++){const t=i*2.399;lasca(p,Math.cos(t)*.48,.035,Math.sin(t)*.32,.13+rnd(i)*.12,.24+rnd(40+i)*.38,i%2?pal[0]:"#a0d9dc",t);}
    for(let i=0;i<3;i++){const t=i*.23;haste(p,new T.Vector3(-.09+t,.11,.07),new T.Vector3(-.03+t,.35,.07),.016,"#c0e9e8");}
  }else if(modo==="observatorio-do-reflexo"){
    for(let i=0;i<4;i++)pedra(p,0,.10+i*.13,0,.45-i*.055,.14,.43-i*.055,pal[i%4],i*.16);
    const cx=0,cy=.85,cz=.02;
    tor(p,cx,cy,cz,.31,.032,metal,.16,.24);
    tor(p,cx,cy,cz,.25,.025,pal[0],.16,.24);
    lote(p,esfera(),cx,cy,cz,"#7eb7ca",.23,.23,.09,.16,.24,0);
    for(let i=0;i<6;i++){const t=i*Math.PI/3;haste(p,new T.Vector3(Math.cos(t)*.19,cy+Math.sin(t)*.19,cz+.07),new T.Vector3(Math.cos(t)*.26,cy+Math.sin(t)*.26,cz+.04),.024,"#d9eff0");}
    for(const l of [-1,1])lasca(p,l*.43,.035,.22,.12,.35+rnd(l+9)*.22,pal[l<0?1:3],l);
  }else if(modo==="vidraria-dos-espigoes"){
    // Fanned windbreak panels fixed to an angular scaffold, varying translucent-look facets.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.40,.04,-.26),new T.Vector3(l*.40,.77,-.26),.085,pal[2]);
      haste(p,new T.Vector3(l*.40,.04,.20),new T.Vector3(l*.40,.77,-.26),.07,pal[2]);
    }
    for(let i=0;i<5;i++){
      const x=(i-2)*.16,h=.56+rnd(i+12)*.35;
      lasca(p,x,.09,-.22,.20,h,i%2?pal[1]:"#81aabf",i*.18);
      haste(p,new T.Vector3(x,.07,.19),new T.Vector3(x,h*.8,-.22),.039,metal);
    }
    for(let i=0;i<3;i++)lasca(p,(i-1)*.25,.04,.33,.11,.24+rnd(i)*.17,pal[3],i*.6);
  }else if(modo==="prisma-de-cobre"){
    // Mineral prism held in a copper sextant with oxidised supports and a reflective core.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.43,.04,-.23),new T.Vector3(l*.28,.67,0),.12,pedraCu[2]);
      haste(p,new T.Vector3(l*.43,.04,.25),new T.Vector3(l*.28,.67,0),.10,metal);
    }
    tor(p,0,.67,0,.31,.045,"#b58a60",0,.2);
    tor(p,0,.67,0,.25,.027,"#77a398",.2,.9);
    lasca(p,0,.32,-.02,.28,.71,"#91d1cf",.5);
    for(let i=0;i<8;i++){const t=i*Math.PI/4;lote(p,esfera(),Math.cos(t)*.31,.67+Math.sin(t)*.31,.04,"#e3c299",.025,.025,.025);}
    lasca(p,-.45,.03,.16,.14,.38,pedraV[1],.4);lasca(p,.43,.03,.19,.13,.29,pedraV[3],-.6);
  }else if(modo==="moinho-das-cinzas"){
    // Small weather-worn windmill ruin with torn sail panels and open gaps.
    for(let i=0;i<6;i++)for(let j=0;j<7;j++){const t=j*Math.PI*2/7;pedra(p,Math.cos(t)*(.25-i*.013),.10+i*.13,Math.sin(t)*(.22-i*.01),.18,.14,.17,pal[(i+j)%4],t);}
    lote(p,new T.ConeGeometry(.23,.27,8),0,.97,0,"#665449");
    const cy=.80,cz=.29;
    for(let i=0;i<4;i++){
      const t=i*Math.PI/2+.38+rnd(12)*.15,dx=Math.cos(t),dy=Math.sin(t);
      haste(p,new T.Vector3(0,cy,cz),new T.Vector3(.54*dx,cy+.54*dy,cz),.07,madeira);
      const sh=new T.Shape();sh.moveTo(.10,0);sh.lineTo(.52,0);sh.lineTo(.50,.13);sh.lineTo(.34,.10);sh.lineTo(.21,.18);sh.lineTo(.13,.12);sh.closePath();
      if(i!==2)lote(p,new T.ShapeGeometry(sh),0,cy,cz+.012,"#b7a085",1,1,1,0,0,t);
    }
    lote(p,esfera(),0,cy,cz+.03,metal,.078,.078,.055);
  }else if(modo==="cisterna-da-duna"){
    // Part-buried dry well and stepped entrance, worn worn sand-stone relief.
    for(let i=0;i<11;i++){const t=i*Math.PI*2/11;pedra(p,Math.cos(t)*.31,.18,Math.sin(t)*.25,.21,.30,.18,pal[i%4],t);}
    lote(p,cil(.5,.5,18),0,.065,0,pal[2],.48,.04,.40);
    arcoPedra(p,0,-.24,.35,.77,pal,.08);
    for(let i=0;i<4;i++)pedra(p,0,.052+i*.025,.42-i*.065,.39,.08,.16,pal[i],0);
    for(const l of [-1,1]){tor(p,l*.41,.05,.11,.08,.022,metal,Math.PI/2);pedra(p,l*.49,.07,.31,.20,.12,.25,pal[0],l);}
  }else if(modo==="incensario-esquecido"){
    // Three-legged carved censer, copper chain and dark ash in its perforated bowl.
    for(let i=0;i<3;i++){
      const t=i*Math.PI*2/3,x=Math.cos(t)*.39,z=Math.sin(t)*.28;
      haste(p,new T.Vector3(x,.04,z),new T.Vector3(Math.cos(t)*.19,.63,Math.sin(t)*.15),.14,metal);
    }
    lote(p,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.13,0),new T.Vector2(.27,.14),new T.Vector2(.29,.25),new T.Vector2(.24,.29),new T.Vector2(.11,.44),new T.Vector2(.07,.46)],24),0,.27,0,pal[2]);
    tor(p,0,.57,0,.26,.036,metal,Math.PI/2);
    for(let i=0;i<7;i++){const t=i*2*Math.PI/7;const x=Math.cos(t)*.24,z=Math.sin(t)*.24;lote(p,esfera(),x,.52,z,"#dcad74",.027,.052,.027,0,t,0,true);}
    for(let i=0;i<3;i++){const t=i*2.399;haste(p,new T.Vector3(Math.cos(t)*.12,.70,Math.sin(t)*.12),new T.Vector3(0,1.03,0),.025,metal);}
    tor(p,0,1.05,0,.055,.016,metal);
  }else if(modo==="fornalha-de-cinzas"){
    // Broken charcoal furnace with a glowing vertical slit and curling vent, shared forja motif.
    for(const sign of [-1,1])for(let i=0;i<5;i++){pedra(p,sign*.32,.10+i*.14,-.05,.28,.16,.44,pal[i%4],sign*.1);}
    for(let i=0;i<9;i++){const t=i*Math.PI/8;pedra(p,Math.cos(t)*.35,.74+Math.sin(t)*.23,-.05,.19,.17,.40,pal[i%4],t);}
    lote(p,new T.BoxGeometry(.45,.26,.22),0,.19,.12,"#b9713c");
    lote(p,new T.BoxGeometry(.25,.045,.23),0,.31,.13,"#f3b061",1,1,1,0,0,0,true);
    for(let i=0;i<4;i++)pedra(p,(i-1.5)*.10,.34,.14,.10,.09,.16,"#6a5345",i*.3);
    lote(p,new T.CylinderGeometry(.14,.17,.36,10,1,true),0,1.02,-.05,"#6f7770");
    tor(p,0,1.20,-.05,.15,.027,metal,Math.PI/2);
  }else if(modo==="torre-do-guincho"){
    // Cable headframe with vertical ladder and copper cog, silhouette distinct from cliff galleries.
    for(const l of [-1,1])for(const z of [-.23,.23]){
      haste(p,new T.Vector3(l*.39,.05,z),new T.Vector3(l*.27,1.12,z*.7),.10,pal[2],.5);
      haste(p,new T.Vector3(l*.39,.05,z),new T.Vector3(l*.30,.71,-z*.7),.05,pal[0],.5);
    }
    for(const i of [0,1,2]){const y=.36+i*.35;for(const z of [-.23,.23])haste(p,new T.Vector3(-.36,y,z),new T.Vector3(.36,y,z),.08,metal);}
    engrenagem(p,0,1.05,.20,.20,metal,.35);
    haste(p,new T.Vector3(.19,1.04,.21),new T.Vector3(.19,.35,.21),.022,"#b5b29b");
    lote(p,new T.BoxGeometry(.24,.30,.25),.19,.18,.21,pal[2]);
    for(let i=0;i<5;i++)haste(p,new T.Vector3(-.43,.12+i*.16,.19),new T.Vector3(-.24,.12+i*.16,.19),.042,metal);
  }else if(modo==="ponte-das-roldanas"){
    // A short suspended platform with two large pulleys, trussed deck and hanging cables.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.45,.04,-.29),new T.Vector3(l*.40,.86,-.29),.14,pal[2]);
      haste(p,new T.Vector3(l*.45,.04,.28),new T.Vector3(l*.40,.86,-.29),.09,pal[2]);
      engrenagem(p,l*.40,.80,-.23,.13,metal,l*.4);
      haste(p,new T.Vector3(l*.40,.68,-.22),new T.Vector3(l*.34,.29,.22),.028,"#c8b298");
      haste(p,new T.Vector3(l*.40,.68,-.22),new T.Vector3(l*.34,.29,-.22),.028,"#c8b298");
    }
    for(let i=0;i<8;i++)tabua(p,(i-3.5)*.10,.28,0,.093,.48,i%2?metal:madeira);
    haste(p,new T.Vector3(-.45,.92,-.29),new T.Vector3(.45,.92,-.29),.09,metal);
    for(const z of [-.25,.25])haste(p,new T.Vector3(-.41,.24,z),new T.Vector3(.41,.24,z),.07,pal[2]);
  }else{
    // Terraced mine opening with copper seams in carved shale and a cage lantern.
    for(const l of [-1,1])for(let i=0;i<4;i++){
      pedra(p,l*(.43-i*.027),.12+i*.14,-.07,.34-i*.03,.17,.43,pal[i%4],l*.13);
      pedra(p,l*(.43-i*.027),.17+i*.14,.15,.22-i*.02,.05,.05,metal,l*.1);
    }
    for(let i=0;i<7;i++){const t=i*Math.PI/6;pedra(p,Math.cos(t)*.31,.64+Math.sin(t)*.25,-.07,.23,.16,.43,pal[i%4],t);}
    lote(p,new T.BoxGeometry(.35,.39,.03),0,.30,-.31,"#324b44");
    for(let i=0;i<4;i++)tabua(p,(i-1.5)*.15,.055,.24,.13,.42,madeira);
    for(const l of [-1,1]){haste(p,new T.Vector3(l*.20,.05,.43),new T.Vector3(l*.20,.05,-.3),.042,metal);}
    tor(p,0,.63,.19,.07,.016,metal);
    lote(p,cil(.09,.09,8),0,.51,.19,"#f3c68e",1,.14,1,0,0,0,true);
  }
}
function motivoMineral(p:Partes,s:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  const pal=paletasNovas[s.familia]!,modo=s.motivo,m=s.familia==="mina-ambar",sal=s.familia==="desfiladeiro-sal",metal=m?"#a88045":sal?"#97958a":"#bd8052",madeira=m?"#785237":"#5c625c";
  const rnd=(n:number)=>a(n+(loc.secundario?98420:98320));
  for(let i=0;i<10;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.23+rnd(i)*.25),.045,Math.sin(t)*(.16+rnd(i+12)*.23),.18+rnd(i+24)*.16,.09,.21,pal[i%4],t);}
  if(modo==="carro-do-prospector"){
    // Narrow mine tracks, sleepers, worn ore hopper and a cluster of glowing amber.
    for(let i=0;i<7;i++)tabua(p,0,.07,(i-3)*.11,.89,.075,"#72523b");
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.29,.11,-.43),new T.Vector3(l*.29,.11,.43),.052,"#8a8f84");
      for(const z of [-.19,.19]){
        lote(p,cil(.5,.5,14),l*.28,.20,z,"#5b5349",.23,.10,.23,0,0,Math.PI/2);
        lote(p,cil(.5,.5,14),l*.34,.20,z,metal,.10,.039,.10,0,0,Math.PI/2);
      }
    }
    pedra(p,0,.32,0,.64,.11,.48,pal[2]);
    for(const l of [-1,1]){
      lote(p,new T.BoxGeometry(.09,.26,.55),l*.29,.45,0,"#996b41",1,1,1,0,0,-l*.26);
      lote(p,new T.BoxGeometry(.64,.10,.075),0,.56,l*.265,metal);
      lote(p,new T.BoxGeometry(.64,.25,.06),0,.45,l*.24,"#785d45",1,1,1,l*.19);
      for(let i=0;i<4;i++)lote(p,esfera(),l*.32,.52,(i-1.5)*.13,metal,.027,.027,.027);
    }
    for(let i=0;i<7;i++){const t=i*2.399;cristal(p,Math.cos(t)*.18,.44,Math.sin(t)*.16,.07,.12+rnd(i+4)*.19,t,"#e7a64c");}
    for(let i=0;i<3;i++)cristal(p,-.46+i*.095,.04,.28,.052,.23+rnd(i+6)*.1,i,"#d8a64e");
  }else if(modo==="extrator-de-resina"){
    // A vessel on a timber trestle: copper spout, deep amber resin and glass flask.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.35,.03,-.24),new T.Vector3(l*.26,.69,-.14),.14,madeira);
      haste(p,new T.Vector3(l*.35,.03,.20),new T.Vector3(l*.26,.69,-.14),.11,madeira);
    }
    haste(p,new T.Vector3(-.34,.69,-.14),new T.Vector3(.34,.69,-.14),.14,madeira);
    lote(p,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.22,0),new T.Vector2(.29,.17),new T.Vector2(.25,.38),new T.Vector2(.18,.46),new T.Vector2(.11,.52)],20),0,.29,-.13,"#b17b45");
    for(let i=0;i<3;i++)tor(p,0,.37+i*.15,-.13,.23+i%2*.035,.023,"#e2ae65",Math.PI/2);
    haste(p,new T.Vector3(0,.49,.09),new T.Vector3(0,.48,.34),.12,metal);
    haste(p,new T.Vector3(0,.48,.34),new T.Vector3(0,.26,.34),.097,metal);
    tor(p,0,.18,.34,.15,.028,pal[2],Math.PI/2);
    lote(p,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.11,0),new T.Vector2(.13,.07),new T.Vector2(.07,.16),new T.Vector2(.04,.18)],16),0,.04,.34,"#d2a345");
    lote(p,esfera(),0,.32,.34,"#ffc561",.034,.06,.034,0,0,0,true);
  }else if(modo==="grua-dos-estratos"){
    // Hand-cranked timber headframe. Triangular silhouette, pulley, hanging crystal basket.
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.43,.045,-.28),new T.Vector3(l*.31,.91,-.23),.14,madeira);
      haste(p,new T.Vector3(l*.40,.045,.24),new T.Vector3(l*.31,.91,-.23),.14,madeira);
    }
    haste(p,new T.Vector3(-.38,.91,-.23),new T.Vector3(.38,.91,-.23),.15,madeira);
    haste(p,new T.Vector3(0,.91,-.23),new T.Vector3(0,1.12,.26),.13,madeira);
    tor(p,0,1.05,.24,.12,.035,metal,0,Math.PI/2);
    haste(p,new T.Vector3(0,.98,.24),new T.Vector3(0,.49,.24),.023,"#a48d64");
    lote(p,new T.CylinderGeometry(.18,.13,.24,10,1,true),0,.36,.24,"#9c7554");
    for(let i=0;i<8;i++){const t=i*Math.PI/4;haste(p,new T.Vector3(Math.cos(t)*.13,.225,.24+Math.sin(t)*.13),new T.Vector3(Math.cos(t)*.18,.48,.24+Math.sin(t)*.18),.035,metal);}
    for(let i=0;i<4;i++)cristal(p,(i-1.5)*.07,.26,.23,.035,.13+rnd(i)*.15,i,"#e6a157");
    tor(p,-.37,.53,-.14,.12,.025,metal,0,Math.PI/2);
  }else if(modo==="ponte-de-sal"){
    // Natural eroded arc of layered halite; lower stone gives a distinct terrain silhouette.
    for(const l of [-1,1]){
      for(let i=0;i<4;i++)pedra(p,l*(.46-i*.019),.11+i*.14,-.03,.35-i*.033,.16,.35,pal[i%4],l*.12*i);
      for(let i=0;i<4;i++){const t=i*2.39;cristal(p,l*.44+Math.cos(t)*.12,.05,Math.sin(t)*.21,.065,.14+rnd(i+4)*.24,t,"#e6d9d8");}
    }
    for(let i=0;i<9;i++){const t=i*Math.PI/8;pedra(p,Math.cos(t)*.39,.56+Math.sin(t)*.39,-.03,.23,.18,.37-i%2*.04,pal[i%4],t);}
    for(let i=0;i<6;i++)pedra(p,(i-2.5)*.15,.083,.32,.15,.07,.20,pal[3],rnd(i)*.35);
  }else if(modo==="termometro-das-dunas"){
    // Old salt survey instrument: tall ivory obelisk, copper dial and weathered fan.
    for(let i=0;i<3;i++)pedra(p,0,.07+i*.11,0,.31-i*.04,.12,.29-i*.04,pal[i]);
    lote(p,new T.CylinderGeometry(.11,.21,.67,5),0,.65,0,pal[3],1,1,1,0,.22);
    lote(p,new T.ConeGeometry(.125,.18,5),0,1.06,0,pal[0]);
    tor(p,0,.66,.16,.135,.027,metal,0,0,0);
    lote(p,new T.CircleGeometry(.11,24),0,.66,.17,"#596b78");
    for(let i=0;i<8;i++){const t=i*Math.PI/4;lote(p,esfera(),Math.sin(t)*.10,.66+Math.cos(t)*.10,.185,pal[3],.013,.013,.015);}
    haste(p,new T.Vector3(0,.66,.19),new T.Vector3(.082,.715,.19),.024,"#f0c982");
    for(const l of [-1,1]){haste(p,new T.Vector3(l*.36,.04,.20),new T.Vector3(l*.36,.44,.20),.034,metal);lote(p,esfera(),l*.36,.44,.20,pal[0],.07,.04,.07);}
  }else if(modo==="mina-de-sal-ambar"){
    // Amber vein enclosed in a split ring of salt rock. One exposed vein, irregular cracks and a mine lantern.
    for(const l of [-1,1]){
      for(let i=0;i<4;i++){const x=l*(.34+i*.025),z=(i-1.5)*.12;
        pedra(p,x,.08+i*.08,z,.34,.17+i*.07,.24,pal[i%4],l*.3);
        cristal(p,x*.75,.08+i*.10,z,.086,.31+rnd(i+4)*.22,i,"#e5cfc3");
      }
    }
    for(let i=0;i<5;i++){const t=i*2.399;cristal(p,.15*Math.cos(t),.08,.14*Math.sin(t),.095,.44+rnd(i)*.24,t,"#de983a");}
    haste(p,new T.Vector3(-.33,.045,.27),new T.Vector3(-.33,.45,.27),.052,metal);
    lote(p,new T.CylinderGeometry(.064,.075,.11,8),-.33,.41,.27,"#ffc57c",1,1,1,0,0,0,true);
    lote(p,new T.ConeGeometry(.095,.09,8),-.33,.51,.27,metal);
  }else if(modo==="coroa-salina"){
    // Tilting crown of halite needles surrounding a trapped amber core, no square pedestal.
    const n=7;
    for(let i=0;i<n;i++){const t=i*2*Math.PI/n,r=.34+rnd(i)*.09,h=.35+rnd(i+20)*.45;
      const geo=new T.CylinderGeometry(.067,.14,h*.72,5),x=Math.cos(t)*r,z=Math.sin(t)*r;
      lote(p,geo,x,.06+h*.35,z,pal[i%4],1,1,1,.19*Math.sin(t),t,-.19*Math.cos(t));
      lote(p,new T.ConeGeometry(.067,h*.35,5),x+Math.cos(t)*h*.11,.06+h*.84,z+Math.sin(t)*h*.11,pal[3],1,1,1,.19*Math.sin(t),t,-.19*Math.cos(t));
    }
    {for(let i=0;i<4;i++){const t=i*2.4;pedra(p,Math.cos(t)*.13,.07,Math.sin(t)*.12,.16,.13,.15,pal[3],t);}}
  }else if(modo==="valvula-do-abismo"){
    plataformaFerro(p,0,.11,0,1.12,.71,pal[2]);
    // Massive pipe curves around the wheel, riveted elbow and gauge.
    for(const l of [-1,1])lote(p,cil(.16,.19,12),l*.32,.33,-.13,pal[2],1,.38,1);
    lote(p,new T.TorusGeometry(.32,.105,10,28,Math.PI),0,.45,-.13,pal[1]);
    tor(p,0,.58,.08,.26,.033,metal);
    for(let i=0;i<6;i++){const t=i*Math.PI/3;haste(p,new T.Vector3(0,.58,.08),new T.Vector3(Math.cos(t)*.23,.58+Math.sin(t)*.23,.08),.032,metal);}
    lote(p,esfera(),0,.58,.09,"#cbc5a2",.072,.072,.04);
    for(const l of [-1,1])tor(p,l*.32,.41,-.13,.17,.025,metal,Math.PI/2);
    lote(p,new T.CylinderGeometry(.09,.09,.04,16),.38,.80,-.13,pal[0],1,1,1,Math.PI/2);
    tor(p,.38,.80,-.10,.09,.015,metal);
  }else if(modo==="prensa-de-cobre"){
    plataformaFerro(p,0,.13,0,1.06,.70,pal[2]);
    for(const l of [-1,1]){
      lote(p,cil(.10,.13,8),l*.37,.56,-.10,pal[2],1,1,1);
      tor(p,l*.37,.49,-.10,.13,.023,metal,Math.PI/2);
      lote(p,new T.BoxGeometry(.24,.13,.28),l*.37,1.02,-.10,metal);
    }
    lote(p,new T.BoxGeometry(.98,.19,.34),0,1.02,-.10,pal[2]);
    lote(p,cil(.18,.18,14),0,.84,-.10,metal,1,.24,1);
    lote(p,cil(.10,.10,10),0,.65,-.10,pal[1],1,.26,1);
    lote(p,new T.BoxGeometry(.51,.14,.43),0,.46,-.10,metal);
    pedra(p,0,.26,-.10,.53,.14,.41,"#886746");
    for(let i=0;i<4;i++)lote(p,esfera(),(i-1.5)*.15,.27,.16,"#bde6d3",.023,.023,.018,0,0,0,true);
    rebites(p,0,1.02,.09,.082,metal);
  }else if(modo==="fundicao-de-ambar"){
    // Crucible of liquid amber between copper branching conduits, with exposed mineral stockpile.
    plataformaFerro(p,0,.11,0,1.08,.70,pal[2]);
    lote(p,new T.LatheGeometry([new T.Vector2(.14,0),new T.Vector2(.29,0),new T.Vector2(.36,.16),new T.Vector2(.32,.29),new T.Vector2(.30,.32)],22),0,.16,0,"#8d785b");
    tor(p,0,.49,0,.32,.052,metal,Math.PI/2);
    lote(p,new T.CylinderGeometry(.29,.29,.04,24),0,.457,0,"#e99240",1,1,1,0,0,0,true);
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.39,.12,-.20),new T.Vector3(l*.39,.92,-.20),.15,pal[1]);
      lote(p,new T.TorusGeometry(.16,.06,9,18,Math.PI),l*.23,.92,-.20,metal);
      haste(p,new T.Vector3(l*.07,.92,-.20),new T.Vector3(l*.07,.61,-.20),.085,metal);
      tor(p,l*.39,.68,-.20,.09,.018,metal,Math.PI/2);
      cristal(p,l*.43,.12,.25,.083,.31+rnd(l+6)*.18,l,"#e3a452");
    }
    for(let i=0;i<4;i++)lote(p,esfera(),-.11+i*.075,.49,.09,"#ffc373",.041,.018,.036,0,0,0,true);
  }else{
    // Chimney with three branch stacks and visible glowing vents.
    plataformaFerro(p,0,.11,0,1.08,.68,pal[2]);
    lote(p,new T.LatheGeometry([new T.Vector2(.14,0),new T.Vector2(.29,0),new T.Vector2(.33,.15),new T.Vector2(.29,.36),new T.Vector2(.18,.45)],20),0,.14,0,pal[2]);
    tor(p,0,.33,0,.31,.028,metal,Math.PI/2);
    tor(p,0,.48,0,.24,.025,metal,Math.PI/2);
    for(let i=0;i<3;i++){
      const t=i*2.399,x=Math.cos(t)*.25,z=Math.sin(t)*.18,h=.42+i*.17;
      lote(p,new T.CylinderGeometry(.09,.12,h,10,1,true),x,.52+h*.5,z,pal[1]);
      tor(p,x,.52+h,z,.096,.023,metal,Math.PI/2);
      lote(p,cil(.07,.07,10),x,.50+h,z,"#a6c9be",1,.025,1,0,0,0,true);
      for(let j=0;j<2;j++)tor(p,x,.55+h*(j+.3)/3,z,.108,.014,metal,Math.PI/2);
    }
    tor(p,0,.32,.31,.14,.028,metal);
    lote(p,new T.CircleGeometry(.111,20),0,.32,.329,"#d9a163",1,1,1,0,0,0,true);
    rebites(p,0,.32,.36,.17,metal);
    {for(let i=0;i<3;i++)tor(p,-.45,.16+i*.095,.15,.10,.018,"#688c88",0,Math.PI/2);}
  }
}
function motivoNovo(p:Partes,sub:SubBiomaVisualWilddraw,loc:LocalSubBiomaWilddraw,a:(i:number)=>number){
  if(sub.familia==="pomar-celeste"||sub.familia==="vale-ossadas"||sub.familia==="cratera-rubra"){motivoFinal(p,sub,loc,a);return;}
  if(sub.familia==="bastilha-trovao"||sub.familia==="recife-madreperola"||sub.familia==="salao-espelhos"){motivoTormentaRecifeEspelho(p,sub,loc,a);return;}
  if(sub.familia==="biblioteca-viva"||sub.familia==="campo-esporos"||sub.familia==="bosque-invertido"){motivoVivo(p,sub,loc,a);return;}
  if(sub.familia==="picos-vidro"||sub.familia==="deserto-cinza"||sub.familia==="falesias-cobre"){motivoPicosCinzaCobre(p,sub,loc,a);return;}
  if(sub.familia==="mina-ambar"||sub.familia==="desfiladeiro-sal"||sub.familia==="forja-submersa"){motivoMineral(p,sub,loc,a);return;}
  const modo=sub.motivo,e=sub.familia==="eclipse",c=sub.familia==="costa-afundada",pal=paletasNovas[sub.familia]!;
  const madeira=c?"#715441":"#664b39",metal=e?"#a28d83":"#93855d",luz=e?"#c5a4ee":c?"#a4e2d8":"#d9d28c";
  const rnd=(n:number)=>a(n+(loc.secundario?97200:97100));
  // Regular low masonry foundation blended into the terrain: no elevated display podium.
  for(let i=0;i<9;i++){const t=i*2.399;pedra(p,Math.cos(t)*(.22+rnd(i)*.25),.04,Math.sin(t)*(.17+rnd(i+12)*.22),.23+rnd(i+23)*.16,.09,.16+rnd(i+41)*.08,pal[i%4],t);}
  if(modo==="astrolabio-de-basaltos"){
    for(let i=0;i<4;i++)pedra(p,0,.115+i*.12,0,.46-i*.05,.13,.4-i*.05,pal[i],i*.24);
    tor(p,0,.78,0,.33,.038,pal[1]);tor(p,0,.78,0,.24,.031,metal,.38,.78);tor(p,0,.78,0,.29,.024,"#9b7bc5",.48,-.6);
    lote(p,esfera(),0,.78,0,"#4a365f",.19,.19,.19);
    for(let i=0;i<12;i++){const t=i*Math.PI/6;lote(p,new T.OctahedronGeometry(.04),Math.cos(t)*.34,.78+Math.sin(t)*.34,.015,luz,1,1,.65,0,0,t,true);}
    for(const l of [-1,1])cristal(p,l*.44,.035,.24,.07,.31+rnd(l+7)*.17,l,"#a887c6");
  }else if(modo==="portal-das-luas"){
    arcoPedra(p,0,-.09,.37,.95,pal);
    const altura=.71;
    tor(p,0,altura,-.09,.22,.025,metal,0,.2);
    lote(p,esfera(),0,altura,-.09,"#584269",.1,.12,.06);
    for(let i=0;i<6;i++){const t=i*2.399;lote(p,new T.OctahedronGeometry(.044),Math.cos(t)*.22,altura+Math.sin(t)*.22,-.06,luz,1,1,1,0,t,0,true);}
    for(const l of [-1,1]){pedra(p,l*.28,.064,.27,.37,.12,.44,pal[2],l*.2);tor(p,l*.28,.13,.27,.076,.014,luz,Math.PI/2,0,0,true);}
  }else if(modo==="altar-da-penumbra"){
    for(let i=0;i<3;i++)pedra(p,0,.12+i*.12,0,.73-i*.15,.13,.51-i*.08,pal[i]);
    lote(p,new T.CylinderGeometry(.255,.255,.045,24),0,.39,0,pal[2],1,1,1,Math.PI*.12);
    tor(p,0,.421,0,.22,.026,luz,Math.PI/2,0,0,true);
    for(const l of [-1,1]){
      const x=l*.43;
      lote(p,new T.CylinderGeometry(.08,.14,.57,6),x,.33,-.16,pal[2],1,1,1,0,rnd(l+9),l*.15);
      lote(p,new T.OctahedronGeometry(.12),x,.66,-.16,luz,.6,1,.6,0,0,l*.15,true);
      for(let i=0;i<3;i++)tor(p,x,.16+i*.11,-.16,.10,.01,metal,Math.PI/2);
    }
    for(let i=0;i<4;i++){const t=rnd(i+61)*Math.PI*2;roseta(p,.46*Math.cos(t),.035,.35*Math.sin(t),.10,false,i,true);}
  }else if(modo==="sino-entre-raizes"||modo==="sino-do-eclipse"){
    const h=.88,wood=modo==="sino-do-eclipse"?"#534961":madeira;
    for(const l of [-1,1]){
      const x=l*.37;
      const no=new T.Vector3(l*.32,h,-.07);
      haste(p,new T.Vector3(x,.035,-.16),no,.19,wood,.37);
      for(let i=0;i<3;i++){const t=i*2.4+l;haste(p,new T.Vector3(x,.16,-.16),new T.Vector3(x*.78+Math.cos(t)*.20,.018,-.16+Math.sin(t)*.21),.08,wood,.08);}
    }
    haste(p,new T.Vector3(-.37,h,-.07),new T.Vector3(.37,h,-.07),.14,wood);
    sinoDetalhado(p,0,.43,-.07,1.09,metal);
    tor(p,0,.79,-.07,.06,.019,metal);
    for(let i=0;i<5;i++){const t=i*2.39;junco(p,Math.cos(t)*.45,Math.sin(t)*.30,t);}
    if(modo==="sino-do-eclipse"){tor(p,0,.44,-.065,.29,.014,luz,0,0,0,true);for(const l of [-1,1])cristal(p,l*.46,.08,.20,.065,.24,l,"#a78bc0");}
  }else if(modo==="palafita-dos-juncos"){
    for(const x of [-.37,.37])for(const z of [-.28,.28])haste(p,new T.Vector3(x,.025,z),new T.Vector3(x,.43,z),.115,madeira,.43);
    for(let i=0;i<8;i++)tabua(p,(i-3.5)*.10,.44,0,.091,.64,i%2?"#9b7b52":"#7c5e43");
    for(let i=0;i<5;i++)tabua(p,-.43+i*.12,.34-i*.069,.36+i*.044,.12,.15,madeira,0,0,-.26);
    for(const l of [-1,1]){
      haste(p,new T.Vector3(l*.34,.46,-.28),new T.Vector3(l*.34,.79,-.28),.063,madeira);
      haste(p,new T.Vector3(l*.34,.79,-.28),new T.Vector3(0,1.02,-.28),.052,madeira);
    }
    for(let i=0;i<8;i++)tabua(p,-.25+i*.072,.86+Math.sin(i/7*Math.PI)*.12,-.15,.10,.45,i%2?"#706644":"#867653",0,0,(i-3.5)*-.12);
    for(const l of [-1,1])junco(p,l*.48,.23,3+l);
  }else if(modo==="farol-do-pantano"){
    const y=.94;
    for(const l of [-1,1])haste(p,new T.Vector3(l*.34,.03,.18),new T.Vector3(0,y,0),.16,madeira,.16);
    haste(p,new T.Vector3(0,.05,-.31),new T.Vector3(0,y,0),.16,madeira);
    tor(p,0,.62,0,.20,.026,metal,Math.PI/2);
    lote(p,new T.CylinderGeometry(.16,.13,.21,8),0,.83,0,"#d6d481",1,1,1,0,0,0,true);
    tor(p,0,.75,0,.19,.03,metal,Math.PI/2);
    lote(p,new T.ConeGeometry(.22,.19,7),0,1.02,0,"#67795b");
    for(let i=0;i<5;i++){const t=i*2.39;junco(p,Math.cos(t)*.45,Math.sin(t)*.30,t);}
  }else if(modo==="farol-dos-naufragos"){
    for(let i=0;i<6;i++){
      const r=.29-i*.02;for(let j=0;j<7;j++){const t=j*Math.PI*2/7;pedra(p,Math.cos(t)*r*.76,.12+i*.139,Math.sin(t)*r*.76,.20,.15,.18,pal[(i+j)%4],t);}
    }
    tor(p,0,.91,0,.23,.029,"#806e52",Math.PI/2);
    for(let i=0;i<5;i++){const t=i*2*Math.PI/5;haste(p,new T.Vector3(Math.cos(t)*.17,.91,Math.sin(t)*.17),new T.Vector3(Math.cos(t)*.17,1.17,Math.sin(t)*.17),.045,metal);}
    lote(p,new T.CylinderGeometry(.14,.14,.24,10),0,1.04,0,luz,1,1,1,0,0,0,true);
    lote(p,new T.ConeGeometry(.25,.23,9),0,1.29,0,"#587d77");
    for(const l of [-1,1]){tor(p,l*.43,.075,.18,.09,.026,"#8e7951",Math.PI/2);junco(p,l*.42,-.19,l+2,"#5d877d");}
  }else if(modo==="marinha-dos-sinos"){
    // Swamp bell suspended in the snapped ribs of a beached ship, not a generic recolour.
    for(const l of [-1,1]){
      const x=l*.41;
      for(let i=0;i<3;i++){
        const z=(i-1)*.18;
        haste(p,new T.Vector3(l*.17,.035,z),new T.Vector3(x,.30+i*.13,z),.14,madeira,.28);
        tabua(p,l*.30,.12+i*.07,z,.23,.16,i%2?"#a28b63":"#755b43",0,0,-l*.44);
      }
      haste(p,new T.Vector3(x,.03,-.21),new T.Vector3(l*.31,1.02,-.21),.13,madeira,.34);
      junco(p,l*.48,.20,l+5,"#597e63");
      tor(p,l*.38,.14,.26,.07,.02,"#997a54",Math.PI/2);
    }
    haste(p,new T.Vector3(-.33,1.02,-.21),new T.Vector3(.33,1.02,-.21),.13,madeira);
    sinoDetalhado(p,0,.56,-.18,1.25,"#b8a062");
    tor(p,0,.97,-.18,.061,.015,"#846e5f");
    for(let i=0;i<5;i++)tabua(p,(i-2)*.13,.10,.12,.12,.49,i%2?"#9a8660":"#766751");
    lote(p,esfera(),.36,.18,.15,"#d6c89c",.13,.13,.13);
  }else if(modo==="proa-esquecida"){
    // Hull cross-section with curved ribs, contrasting planks and broken keel.
    for(let i=0;i<5;i++){
      const z=-.31+i*.135,w=.38-i*.035;
      for(const l of [-1,1]){
        haste(p,new T.Vector3(l*.14,.04,z),new T.Vector3(l*w,.36+i*.07,z),.11,madeira,.36);
        for(let j=0;j<3;j++)tabua(p,l*(w-.07+j*.025),.17+j*.10+i*.065,z,.12,.16,j%2?"#977b53":"#74533b",0,0,-l*.38);
      }
      tabua(p,0,.086,z,2*w-.11,.12,"#b08b60");
    }
    haste(p,new T.Vector3(0,.10,.37),new T.Vector3(0,.76,.33),.145,madeira,.36);
    {
      haste(p,new T.Vector3(0,.23,-.16),new T.Vector3(0,1.06,-.17),.10,madeira,.35);
      const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.36,-.11);sh.lineTo(.26,-.48);sh.lineTo(.07,-.39);sh.lineTo(.00,-.48);sh.closePath();
      lote(p,new T.ShapeGeometry(sh),.025,1.02,-.16,"#d7c6a2",1,1,1,0,.48);
      haste(p,new T.Vector3(-.27,.98,-.17),new T.Vector3(.38,.98,-.17),.055,madeira);
    }
  }else{
    // Scallop-shell fan carved into a low tide stone altar.
    pedra(p,0,.10,0,.66,.12,.53,pal[2]);
    for(let i=0;i<7;i++){const t=(i-3)*.20;const o=new T.Vector3(Math.sin(t)*.45,.29+Math.cos(t)*.47,-.03);haste(p,new T.Vector3(0,.19,-.03),o,.20,pal[i%4],.4);}
    tor(p,0,.49,.11,.18,.018,metal);
    lote(p,esfera(),0,.50,.12,"#f5d5b5",.10,.10,.10,0,0,0,true);
    for(const l of [-1,1]){cristal(p,l*.44,.035,.20,.075,.25+rnd(4+l)*.21,l,"#80b7b2");junco(p,l*.47,-.16,5+l,"#6a9b84");}
  }
}
function montarMotivo(p:Partes,sub:SubBiomaVisualWilddraw,local:LocalSubBiomaWilddraw,a:(i:number)=>number){
  if(paletasNovas[sub.familia]){motivoNovo(p,sub,local,a);return;}
  const gelado=sub.familia==="geada"||sub.hibrido,pal=gelado?pedrasG:pedrasJ,verde=gelado?folhaG:folhaJ;
  const madeira=gelado?"#647e88":"#70513b",metal=gelado?"#809596":"#9e845c";
  const modo=sub.motivo,sec=local.secundario;
  const chanc=(n:number)=>a(n+(sec?96700:96100));
  const base=.12;
  // Plinto orgânico em duas camadas. A fundação acompanha a cota mais alta, e os pés
  // visuais alcançam a cota mais baixa calculada pelo chamador.
  lote(p,cil(.47,.53,12),0,.065,0,pal[2],1.32,.15,1.02,0,.18);
  for(let i=0;i<11;i++){const ang=i*Math.PI*2/11;pedra(p,Math.cos(ang)*.52,.12,Math.sin(ang)*.39,.21,.10,.21,pal[i%4],ang);}
  function pilar(x:number,z:number,h:number){pedra(p,x,.185,z,.22,.10,.24,pal[0]);
    for(let i=0;i<Math.ceil(h/.16);i++)pedra(p,x,.24+i*.153,z,.16,.16,.17,pal[(i+1)%4],chanc(i)*.09);
    pedra(p,x,.25+Math.ceil(h/.16)*.153,z,.26,.11,.25,pal[0]);}
  if(modo==="fonte-das-heras"||modo==="jardim-de-geada"){
    // Círculo de cisterna, borda recortada e água no fundo; a hera circunda sem repetir.
    for(let i=0;i<13;i++){const t=i*Math.PI*2/13;pedra(p,Math.cos(t)*.34,.29,Math.sin(t)*.32,.22,.27,.17,pal[i%4],-t);}
    lote(p,cil(.5,.5,24),0,.31,0,gelado?"#89bdcd":"#356f68",.59,.045,.56,0,0,0,gelado);
    lote(p,new T.TorusGeometry(.24,.045,8,26),0,.34,0,pal[0],1,1,1,Math.PI/2);
    if(sub.hibrido){
      for(let i=0;i<4;i++){const t=i*1.57;cristal(p,Math.cos(t)*.37,.22,Math.sin(t)*.34,.07,.32+chanc(i)*.26,t,"#8bd1d9");}
      for(let i=0;i<3;i++)roseta(p,-.43+i*.36,.12,.42,.16,true,i,true);
    }else{
      pilar(-.42,-.18,.62);pilar(.42,-.18,.62);
      haste(p,new T.Vector3(-.49,.92,-.18),new T.Vector3(.49,.92,-.18),.12,madeira);
      lote(p,new T.TorusGeometry(.18,.025,8,24),0,.72,-.15,metal,1,1,1,0,0,0);
      for(let i=0;i<7;i++){const t=i*.86;roseta(p,Math.cos(t)*.45,.18,Math.sin(t)*.37,.13,i%2===0,i,false);}
    }
  }else if(modo==="pomar-dos-selos"){
    // Altar de baixo relevo entre duas macieiras/pereiras de copa esculpida.
    pedra(p,0,.19,0,.47,.10,.43,pal[0]);pedra(p,0,.27,0,.31,.15,.29,pal[2]);pedra(p,0,.42,0,.39,.10,.34,pal[0]);
    lote(p,new T.TorusGeometry(.105,.019,6,15),0,.48,.0,metal,1,1,1,Math.PI/2);
    for(const [i,s] of [-1,1].entries()){
      const x=s*.42,z=-.11+chanc(i+2)*.22,h=.61+chanc(i+6)*.27;
      haste(p,new T.Vector3(x,.13,z),new T.Vector3(x+s*.04,h,z),.13,madeira,.34);
      for(let j=0;j<4;j++){const ang=j*2.399+i;
        const end=new T.Vector3(x+Math.cos(ang)*.17,h+.12+j*.02,z+Math.sin(ang)*.15);
        haste(p,new T.Vector3(x,h-.15,z),end,.068,madeira);lote(p,esfera(),end.x,end.y,end.z,verde[j%3],.235,.19,.22);
        lote(p,esfera(),end.x+.065,end.y-.09,end.z+.14,j%2?"#e1b16b":"#bd7852",.041,.047,.04);
      }
    }
  }else if(modo==="oratorio-das-frondas"){
    // Arco gótico de fiadas curvadas: pequeno vaso suspenso e frondas laterais.
    pilar(-.36,-.12,.44);pilar(.36,-.12,.44);
    for(let i=0;i<=10;i++){const t=i*Math.PI/10;pedra(p,Math.cos(t)*.36,.77+Math.sin(t)*.37,-.12,.17,.135,.20,pal[i%4],-t);}
    lote(p,new T.TorusGeometry(.15,.019,8,24),0,.73,-.1,metal);
    lote(p,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.085,0),new T.Vector2(.11,.055),new T.Vector2(.062,.145),new T.Vector2(.07,.16)],16),0,.54,-.1,metal);
    for(let i=0;i<5;i++){const x=(i-2)*.19;roseta(p,x,.17,.34,.16,i%2===0,i,false);}
  }else if(modo==="estufa-de-orvalho"){
    // Estufa circular em ferro patinado; cobertura em pétalas de gelo sem transparência problemática.
    const colunas=6;
    for(let i=0;i<colunas;i++){const ang=i*2*Math.PI/colunas,x=.39*Math.cos(ang),z=.32*Math.sin(ang);
      haste(p,new T.Vector3(x,.14,z),new T.Vector3(x,.73,z),.065,madeira);
      haste(p,new T.Vector3(x,.73,z),new T.Vector3(0,1.02,0),.05,metal);
      if(i%2===0){lote(p,esfera(),x,.59,z,"#b7dbe3",.09,.10,.09,0,0,0,true);}
    }
    lote(p,new T.TorusGeometry(.37,.024,7,24),0,.73,0,metal,1,1,.84,Math.PI/2);
    lote(p,new T.ConeGeometry(.37,.29,6,1,true),0,.87,0,"#86adbf",1,1,.82,0,.2,0);
    for(let i=0;i<5;i++){const t=i*2.399;roseta(p,Math.cos(t)*.23,.18,Math.sin(t)*.20,.16,true,i,true);}
  }else if(modo==="agulhas-de-cristal"){
    // A escarpa é um bosque mineral com cristais em alturas, facetas e grupos distintos.
    for(let i=0;i<6;i++){const t=i*2.399,dist=i===0?0:.23+chanc(i+4)*.12;
      cristal(p,Math.cos(t)*dist,.16,Math.sin(t)*dist,.09+chanc(i+10)*.07,(i===0?1.02:.37+chanc(i)*.52)*(sec?.8:1),t,"#8ac4cd");}
    for(let i=0;i<5;i++){const t=i*1.26;roseta(p,Math.cos(t)*.45,.13,Math.sin(t)*.34,.13,false,i,true);}
  }else{
    // Mirante glaciar: torre baixa de pedras, esfera leitosa calibrada num anel de latão frio.
    for(let i=0;i<4;i++){pedra(p,0,.23+i*.155,0,.46-i*.055,.16,.43-i*.053,pal[i%4],i*.125);}
    lote(p,cil(.5,.43,10),0,.78,0,metal,.38,.10,.38);
    lote(p,new T.TorusGeometry(.24,.027,8,30),0,1.07,0,metal,1,1,1,0,.4);
    lote(p,esfera(),0,1.07,0,"#bdebf2",.145,.145,.145,0,0,0,true);
    for(const s of [-1,1])cristal(p,s*.39,.14,.17,.08,.35+chanc(s+4)*.21,s,"#9ed3df");
  }
  // Vegetação baixa própria do sub-bioma, muda por semente; reposicionada se a margem for estreita.
  for(let i=0;i<3;i++){const t=chanc(70+i)*Math.PI*2;roseta(p,.52*Math.cos(t),base,.38*Math.sin(t),.10+chanc(77+i)*.10,false,i+Math.floor(chanc(85+i)*17),gelado);}
}
export function montarSubBiomaVisualWilddraw(campo:CampoPartidaWilddraw,sub:SubBiomaVisualWilddraw){
  const grupo=new T.Group();grupo.name="sub-bioma-visual-"+sub.motivo;grupo.userData={...sub};
  for(const loc of sub.locais){
    const grupoLocal=new T.Group(),partes:Partes={solidas:[],luz:[]};
    const cotas=[-loc.rx,0,loc.rx].flatMap(dx=>[-loc.ry,0,loc.ry].map(dy=>baseSolidaJardim(campo,loc.x+dx,loc.y+dy)));
    const baixo=Math.min(...cotas),alto=Math.max(...cotas);
    // Base apoiada em todos os pontos de amostragem e acompanha o desnível real;
    // não colocamos nenhum objeto em cima da área de jogo.
    grupoLocal.position.set((loc.x-X.x)/X.escala,alto+.015,(loc.y-X.y)/X.escala);
    grupoLocal.rotation.y=loc.giro;grupoLocal.scale.set(loc.escala,loc.escala,loc.escala*.67);
    const pal=paletasNovas[sub.familia]??(sub.familia==="geada"||sub.hibrido?pedrasG:pedrasJ);
    const z=(alto-baixo+.05)/loc.escala;
    if(paletasNovas[sub.familia]){
      for(let i=0;i<7;i++){const t=i*2.39;pedra(partes,Math.cos(t)*.28,-z*.5,Math.sin(t)*.21,.30,z+.11,.31,pal[i%4],t);}
    }else lote(partes,cil(.49,.54,12),0,-z*.5,0,pal[2],1.3,z+.09,1.03,0,.18);
    montarMotivo(partes,sub,loc,campo.acaso);
    for(const [geos,luz] of [[partes.solidas,false],[partes.luz,true]] as const){
      if(!geos.length)continue;
      const geo=mergeGeometries(geos);geos.forEach(g=>g.dispose());if(!geo)continue;
      const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:luz?.44:.78,metalness:luz?.05:.08,emissive:luz?pendao:"#000000",emissiveIntensity:luz?.19:0,side:T.DoubleSide});
      const m=new T.Mesh(geo,mat);m.name=luz?"reflexos-sub-bioma":"estrutura-sub-bioma";grupoLocal.add(m);
    }
    grupo.add(grupoLocal);
  }
  return grupo;
}
