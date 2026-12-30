import * as T from "three";
import type { SubBiomaVisualWilddraw } from "./subBiomasVisuaisWilddraw";

export const pedrasJ=["#afa288","#968c71","#7c8064","#726950"];
export const pedrasG=["#b5cbd4","#8faebd","#708d9f","#d8e4e3"];
export type Partes = {solidas:T.BufferGeometry[]; luz:T.BufferGeometry[]};
export const folhaJ=["#647845","#84934e","#405e47"];
export const folhaG=["#a0b8b0","#78a6a1","#d6e1df"];
export const pendao=new T.Color("#ffd8ab");
export function lote(partes:Partes,geo:T.BufferGeometry,x:number,y:number,z:number,cor:string,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,luz=false){
  const g=geo.index?geo.toNonIndexed():geo;
  if(g!==geo)geo.dispose();
  g.deleteAttribute("uv");g.deleteAttribute("uv1");
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz)));
  const c=new T.Color(cor),cores=new Float32Array(g.getAttribute("position").count*3);
  for(let i=0;i<cores.length;i+=3){cores[i]=c.r;cores[i+1]=c.g;cores[i+2]=c.b;}
  g.setAttribute("color",new T.BufferAttribute(cores,3));
  (luz?partes.luz:partes.solidas).push(g);
}
export const esfera=()=>new T.IcosahedronGeometry(1,1);
export const cil=(topo=.5,base=.5,n=12)=>new T.CylinderGeometry(topo,base,1,n);
export function pedra(p:Partes,x:number,y:number,z:number,w:number,h:number,d:number,cor:string,giro=0){
  // Arestas recortadas, sem tijolos cúbicos de aresta perfeita.
  const s=new T.Shape();
  s.moveTo(-.39,-.48);s.lineTo(.36,-.49);s.lineTo(.48,-.31);s.lineTo(.46,.37);s.lineTo(.28,.48);s.lineTo(-.42,.45);s.lineTo(-.49,.28);s.lineTo(-.47,-.30);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:.81,bevelEnabled:true,bevelThickness:.095,bevelSize:.035,bevelSegments:1,steps:1});
  g.translate(0,0,-.405);g.rotateX(-Math.PI/2);
  lote(p,g,x,y,z,cor,w,h,d,0,giro,0);
}
export function haste(p:Partes,a:T.Vector3,b:T.Vector3,raio:number,cor:string,topo=.34){
  const meio=a.clone().lerp(b,.5),v=b.clone().sub(a),rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),e=new T.Euler().setFromQuaternion(rot);
  lote(p,cil(topo,.5,8),meio.x,meio.y,meio.z,cor,raio,v.length(),raio,e.x,e.y,e.z);
}
export function roseta(p:Partes,x:number,y:number,z:number,r:number,herbal:boolean,seed:number,geada:boolean){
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
export function cristal(p:Partes,x:number,y:number,z:number,r:number,h:number,giro:number,c:string){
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
export const pedraV=["#647e9a","#9db3c7","#445268","#c1d9dc"];
const pedraD=["#8a7770","#aa9582","#585050","#c3a88b"];
export const pedraCu=["#658c83","#ba8d68","#49665f","#bfa68e"];
const pedraL=["#8b7d61","#bda579","#5a6952","#8b6756"];
const pedraSp=["#94849b","#d8a3af","#6d5967","#b5a0cd"];
const pedraBo=["#829e83","#5d8175","#4e6157","#b0bd88"];
const pedraT=["#526a8e","#8c9cb4","#394b67","#b1c2d2"];
export const pedraR=["#bea59c","#d3b4a4","#71918e","#ddc8bd"];
const pedraEs=["#96869e","#bda9b3","#665a74","#c9b182"];
const pedraPo=["#839779","#c9ba86","#547967","#e4c99a"];
export const pedraO=["#b5a896","#887b72","#665950","#dcc7ae"];
export const pedraCr=["#4e4146","#88615a","#2f2b35","#b5785d"];
export const paletasNovas:Partial<Record<SubBiomaVisualWilddraw["familia"],string[]>>={eclipse:pedraE,"brejo-sinos":pedraB,"costa-afundada":pedraC,"mina-ambar":pedraM,"desfiladeiro-sal":pedraS,"forja-submersa":pedraF,"picos-vidro":pedraV,"deserto-cinza":pedraD,"falesias-cobre":pedraCu,"biblioteca-viva":pedraL,"campo-esporos":pedraSp,"bosque-invertido":pedraBo,"bastilha-trovao":pedraT,"recife-madreperola":pedraR,"salao-espelhos":pedraEs,"pomar-celeste":pedraPo,"vale-ossadas":pedraO,"cratera-rubra":pedraCr};
export function tor(p:Partes,x:number,y:number,z:number,r:number,t:number,c:string,rx=0,ry=0,rz=0,luz=false){
  lote(p,new T.TorusGeometry(r,t,8,28),x,y,z,c,1,1,1,rx,ry,rz,luz);
}
export function arcoPedra(p:Partes,x:number,z:number,w:number,altura:number,cor:string[],incl=0){
  for(const l of [-1,1]){
    for(let i=0;i<3;i++)pedra(p,x+l*w,.11+i*altura/4,z,.18,.22,.24,cor[i%cor.length],incl+l*.05);
    pedra(p,x+l*w,.64*altura,z,.26,.10,.22,cor[1]);
  }
  for(let i=0;i<9;i++){
    const t=i*Math.PI/8;
    pedra(p,x+Math.cos(t)*w,.62*altura+Math.sin(t)*altura*.44,z,.19,.15,.22,cor[i%cor.length],-t);
  }
}
export function sinoDetalhado(p:Partes,x:number,y:number,z:number,r:number,c:string){
  lote(p,new T.LatheGeometry([new T.Vector2(.04,0),new T.Vector2(.18,.01),new T.Vector2(.19,.05),new T.Vector2(.13,.10),new T.Vector2(.112,.25),new T.Vector2(.06,.3),new T.Vector2(.04,.32)],20),x,y,z,c,r,r,r);
  tor(p,x,y+r*.04,z,r*.18,r*.018,"#6f8264",Math.PI/2);tor(p,x,y+r*.12,z,r*.132,r*.014,"#c6b27d",Math.PI/2);
  lote(p,esfera(),x,y-.018,z,"#bd9565",r*.04,r*.06,r*.04);
}
export function junco(p:Partes,x:number,z:number,seed:number,c="#4d6e46"){
  for(let i=0;i<5;i++){
    const t=seed+i*2.4,h=.20+.045*(i%3),bx=x+Math.cos(t)*.07,bz=z+Math.sin(t)*.07;
    const f=new T.Vector3(bx+Math.cos(t)*.075,h,bz+Math.sin(t)*.075);
    haste(p,new T.Vector3(bx,.03,bz),f,.021,c,.19);
    if(i%2===0)lote(p,esfera(),f.x,f.y,f.z,"#916c4a",.035,.069,.035);
    else lote(p,esfera(),f.x,f.y-.025,f.z,"#889252",.066,.018,.038,0,t,.42);
  }
}
export function tabua(p:Partes,x:number,y:number,z:number,w:number,d:number,c:string,rx=0,ry=0,rz=0){
  lote(p,new T.BoxGeometry(1,1,1),x,y,z,c,w,.055,d,rx,ry,rz);
  for(const a of [-1,1])lote(p,esfera(),x+a*w*.38,y+.031,z,"#544e47",.016,.008,.016);
}
export function plataformaFerro(p:Partes,x:number,y:number,z:number,w:number,d:number,cor:string){
  for(let i=0;i<5;i++)tabua(p,x+(i-2)*w/5,y,z,w/5*.92,d,i%2?cor:"#64746b");
}
export function rebites(p:Partes,x:number,y:number,z:number,r:number,cor:string){
  for(let i=0;i<8;i++){const t=i*Math.PI/4;lote(p,esfera(),x+Math.cos(t)*r,y+Math.sin(t)*r,z,cor,.027,.027,.018);}
}
export function engrenagem(p:Partes,x:number,y:number,z:number,r:number,cor:string,rot=0){
  tor(p,x,y,z,r,r*.11,cor,0,0,rot);
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6+rot;pedra(p,x+Math.cos(t)*r,y+Math.sin(t)*r,z,.10,.082,.08,cor,t);
    if(i%3===0)haste(p,new T.Vector3(x,y,z),new T.Vector3(x+Math.cos(t)*r,y+Math.sin(t)*r,z),.042,cor);
  }
  lote(p,esfera(),x,y,z,cor,r*.24,r*.24,.05);
}
export function lasca(p:Partes,x:number,y:number,z:number,w:number,h:number,cor:string,rot=0){
  const s=new T.Shape();
  s.moveTo(-.26,0);s.lineTo(-.50,.22);s.lineTo(-.29,.74);s.lineTo(.16,1);s.lineTo(.45,.68);s.lineTo(.32,.15);s.closePath();
  const geo=new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:true,bevelSegments:1,bevelSize:.025,bevelThickness:.025,steps:1});
  lote(p,geo,x,y,z,cor,w,h,w,0,rot,.12*Math.sin(rot));
  haste(p,new T.Vector3(x,y+.16*h,z+.15*w),new T.Vector3(x+.12*w,y+.68*h,z+.15*w),.012,"#d8f6f4");
}
export function livroModelo(p:Partes,x:number,y:number,z:number,w:number,h:number,d:number,cor:string,giro=0){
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
export function raizCurva(p:Partes,pontos:T.Vector3[],r:number,cor:string){
  const curve=new T.CatmullRomCurve3(pontos);
  lote(p,new T.TubeGeometry(curve,12,r,7,false),0,0,0,cor);
}
export function cogumelo(p:Partes,x:number,y:number,z:number,r:number,h:number,cor:string,miolo:string,seed:number){
  const t=new T.Vector3(x+Math.cos(seed)*r*.16,y+h,z+Math.sin(seed)*r*.16);
  haste(p,new T.Vector3(x,y,z),t,r*.23,miolo,.48);
  // Cap made from a curved profile with scalloped rim and radial gills.
  const perfil=[new T.Vector2(0,.48),new T.Vector2(.28,.43),new T.Vector2(.69,.25),new T.Vector2(.94,.04),new T.Vector2(.97,-.05),new T.Vector2(.76,-.11),new T.Vector2(.35,-.09),new T.Vector2(0,-.06)];
  lote(p,new T.LatheGeometry(perfil,20),t.x,t.y,t.z,cor,r,r,r,0,seed,.13*Math.sin(seed));
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7+seed;haste(p,new T.Vector3(t.x,t.y-r*.09,t.z),new T.Vector3(t.x+Math.cos(a)*r*.80,t.y-r*.071,t.z+Math.sin(a)*r*.80),r*.024,miolo);}
  for(let i=0;i<5;i++){const a=i*2.399+seed,d=r*(.22+i%3*.18);lote(p,esfera(),t.x+Math.cos(a)*d,t.y+r*(.42-d/r*.37),t.z+Math.sin(a)*d,miolo,r*.072,r*.032,r*.069);}
}
export function folhaCurva(p:Partes,x:number,y:number,z:number,r:number,ang:number,cor:string){
  const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(.38,.14,.50,.73);s.quadraticCurveTo(.09,.57,0,0);s.quadraticCurveTo(-.09,.57,-.50,.73);s.quadraticCurveTo(-.38,.14,0,0);
  const g=new T.ExtrudeGeometry(s,{depth:.022,steps:1,bevelEnabled:false});g.rotateX(-Math.PI*.25);
  lote(p,g,x,y,z,cor,r,r,r,0,ang,0);
}
export function gorgonia(p:Partes,x:number,y:number,z:number,r:number,cor:string,seed:number){
  const pts=(i:number)=>new T.Vector3(x+Math.sin(i*.46)*r*.7,y+r*(.3+i*.14),z+Math.cos(i*.63+seed)*r*.16);
  raizCurva(p,[new T.Vector3(x,y,z),pts(2),pts(4),pts(5)],r*.078,cor);
  for(let i=0;i<6;i++){
    const pos=pts(i),t=i%2?1:-1,end=new T.Vector3(pos.x+t*r*(.32+i*.05),pos.y+r*.21,pos.z+r*.1*Math.sin(i+seed));
    raizCurva(p,[pos,new T.Vector3(pos.x+t*r*.24,pos.y+r*.04,pos.z),end],r*.045,cor);
    for(let j=0;j<3;j++)lote(p,new T.IcosahedronGeometry(1,0),end.x+t*j*r*.03,end.y+j*r*.05,end.z,cor,r*.042,r*.045,r*.042);
  }
}
export function conchaLeque(p:Partes,x:number,y:number,z:number,w:number,h:number,cor:string,ang=0){
  const s=new T.Shape();s.moveTo(0,0);
  for(let i=0;i<=14;i++){const t=.23+i*(Math.PI-.46)/14;const r=1+(i%2===0?.046:-.035);s.lineTo(Math.cos(t)*.5*r,Math.sin(t)*r);}
  s.closePath(); const geo=new T.ExtrudeGeometry(s,{depth:.085,bevelEnabled:true,bevelSize:.025,bevelThickness:.035,bevelSegments:2,steps:1});
  lote(p,geo,x,y,z,cor,w,h,w,0,ang,0);
  for(let i=0;i<9;i++){const t=.35+i*(Math.PI-.70)/8;const dx=Math.cos(t)*w*.45,dz=.10*w;haste(p,new T.Vector3(x,y,z+dz),new T.Vector3(x+dx*Math.cos(ang),y+Math.sin(t)*h*.88,z+dz-dx*Math.sin(ang)),.018,"#e0c8c4");}
}
export function espelhoOval(p:Partes,x:number,y:number,z:number,r:number,cor:string,ry=0){
  lote(p,new T.TorusGeometry(r,.032,9,36),x,y,z,cor,1,1.27,1,0,ry,0);
  lote(p,esfera(),x,y,z,"#abb9c7",r*.91,r*1.16,.038,0,ry,0);
  haste(p,new T.Vector3(x-r*.31,y-r*.27,z+.041),new T.Vector3(x+r*.26,y+r*.65,z+.041),.017,"#e3dedb");
  for(let i=0;i<8;i++){const t=i*Math.PI/4,dx=Math.cos(t)*r;pedra(p,x+dx*Math.cos(ry),y+Math.sin(t)*r*1.27,z-dx*Math.sin(ry),.066,.05,.07,cor,ry);}
}
export function florCeleste(p:Partes,x:number,y:number,z:number,r:number,seed:number){
  for(let i=0;i<5;i++){
    const t=i*Math.PI*2/5+seed,d=r*.58;
    lote(p,esfera(),x+Math.cos(t)*d,y+.02,z+Math.sin(t)*d,i%2?"#e3bbcd":"#ffe1b7",r*.48,r*.12,r*.40,0,t,.15);
  }
  lote(p,esfera(),x,y+.04,z,"#e8be73",r*.24,r*.18,r*.24);
}
export function ramoPomar(p:Partes,pontos:T.Vector3[],r:number,seed:number){
  raizCurva(p,pontos,r,"#6c7653");
  const t=pontos[pontos.length-1];
  for(let i=0;i<4;i++){
    const a=i*2.399+seed,f=new T.Vector3(t.x+Math.cos(a)*.13,t.y+i*.041,t.z+Math.sin(a)*.13);
    lote(p,esfera(),f.x,f.y,f.z,i%2?"#8da16e":"#698960",.16,.09,.13,0,a,.2);
    florCeleste(p,f.x,f.y+.085,f.z,.075,a);
    if(i%2===0)lote(p,esfera(),f.x,f.y-.08,f.z,"#deb27c",.052,.063,.05);
  }
}
export function ossoLongo(p:Partes,a:T.Vector3,b:T.Vector3,r:number,cor="#d7c1a2"){
  haste(p,a,b,r,cor,.48);
  const v=b.clone().sub(a).normalize(),cross=new T.Vector3(0,1,0).cross(v);
  if(cross.length()<.05)cross.set(1,0,0);
  cross.normalize().multiplyScalar(r*.26);
  for(const q of [a,b])for(const l of [-1,1]){const t=q.clone().addScaledVector(cross,l);lote(p,esfera(),t.x,t.y,t.z,cor,r*.62,r*.55,r*.56);}
}
export function vertebra(p:Partes,x:number,y:number,z:number,r:number,giro:number,cor:string){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=giro;g.updateMatrix();
  const tmp:Partes={solidas:[],luz:[]};
  tor(tmp,0,0,0,r*.60,r*.35,cor,Math.PI/2);
  for(const l of [-1,1])ossoLongo(tmp,new T.Vector3(l*r*.36,0,0),new T.Vector3(l*r*1.06,0,0),r*.24,cor);
  ossoLongo(tmp,new T.Vector3(0,0,r*.36),new T.Vector3(0,0,r*.93),r*.25,cor);
  tmp.solidas.forEach(v=>{v.applyMatrix4(g.matrix);p.solidas.push(v);});
}
export function fissuraBrasa(p:Partes,x:number,y:number,z:number,angulo:number,r:number){
  const d=[new T.Vector3(x,y,z),new T.Vector3(x+Math.cos(angulo)*r*.35,y+.004,z+Math.sin(angulo)*r*.35),new T.Vector3(x+Math.cos(angulo+.23)*r,y+.007,z+Math.sin(angulo+.23)*r)];
  for(let i=0;i<d.length-1;i++)haste(p,d[i],d[i+1],.022,"#e67d42",.4);
  for(let i=0;i<2;i++){const q=d[i+1];lote(p,new T.OctahedronGeometry(.037),q.x,q.y+.025,q.z,"#e8a15a",.8,.6,.8,0,angulo,0,true);}
}
