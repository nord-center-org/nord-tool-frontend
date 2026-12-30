import * as T from "three";
import {TRANSFORMACAO_WILDDRAW,type MapaPartidaWilddraw} from "./mapaPartidaWilddraw.ts";
type Festival="junino"|"aboboras"|"lanternas";
type Marco={x:number;y:number;h:number;rot:number};
const cache=new WeakMap<MapaPartidaWilddraw,readonly Marco[]>();
/** Small, strictly grounded scenery at the outer border; never changes collisions or replay. */
export function marcosFestivalWilddraw(m:MapaPartidaWilddraw):readonly Marco[]{
 const salvo=cache.get(m);if(salvo)return salvo;
 const marcos:Marco[]=[];
 for(const [tx,ty] of [[1.1,3.7],[26.9,5.4],[3.2,1.1],[24.3,16.9],[1.1,14.4],[26.9,12.7]]){
  const candidatos=m.pontos.filter(p=>Math.min(p.x,28-p.x,p.y,18-p.y)<2.4&&Math.hypot(p.x-tx,p.y-ty)<3&&marcos.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>3)).sort((a,b)=>Math.hypot(a.x-tx,a.y-ty)-Math.hypot(b.x-tx,b.y-ty));
  for(const p of candidatos){const h=m.solo(p.x,p.y,.42);
   if(h===undefined||m.campo?.classe(p.x,p.y)!=="terra")continue;
   const amostras=Array.from({length:8},(_,i)=>m.solo(p.x+.30*Math.cos(i*Math.PI/4),p.y+.30*Math.sin(i*Math.PI/4)));
   if(amostras.some(v=>v===undefined||Math.abs(v-h)>.055))continue;
   marcos.push({...p,h,rot:((m.semente%97)+marcos.length*31)*.11});break;
  }
 }
 cache.set(m,marcos);return marcos;
}
function material(c:string,e?:string){return new T.MeshStandardMaterial({color:c,roughness:.76,...(e?{emissive:e,emissiveIntensity:.75}:{})});}
function malha(g:T.Group,geo:T.BufferGeometry,cor:string,x:number,y:number,z:number,e?:string){
 const o=new T.Mesh(geo,material(cor,e));o.position.set(x,y,z);g.add(o);return o;
}
function fogueira(g:T.Group){
 const base=malha(g,new T.CylinderGeometry(.22,.25,.065,12),"#645b4a",0,.022,0);
 base.rotation.y=.2;
 for(let i=0;i<8;i++){const a=i*Math.PI/4,o=malha(g,new T.DodecahedronGeometry(.055+(i%3)*.006,0),i%2?"#807768":"#6c7368",.17*Math.cos(a),.075,.17*Math.sin(a));o.rotation.set(a*.7,a,a*.4);}
 for(let i=0;i<5;i++){const o=malha(g,new T.CylinderGeometry(.03,.037,.25,8),"#473528",0,.09+i*.011,0);o.rotation.set(Math.PI/2,i*Math.PI/5,i*Math.PI/5);}
 const chama=new T.Group();chama.position.y=.13;g.add(chama);chama.userData.chama=true;
 for(let k=0;k<5;k++){const a=k*2.4,o=malha(chama,new T.SphereGeometry(.07,8,6),k%2?"#f5a13b":"#f9d566",.054*Math.cos(a),.06+k*.025,.054*Math.sin(a),k%2?"#d85816":"#ffa52b");o.scale.set(.65,1.45+k*.12,.65);o.rotation.z=.15*Math.cos(a);}
}
function abobora(g:T.Group){
 malha(g,new T.CylinderGeometry(.20,.23,.055,10),"#65516b",0,.021,0);
 const corpo=new T.Group();corpo.position.y=.16;g.add(corpo);
 for(let k=0;k<9;k++){const a=k*Math.PI*2/9,o=malha(corpo,new T.SphereGeometry(.11,10,7),k%2?"#ce6827":"#e68b32",.065*Math.cos(a),0,.065*Math.sin(a));o.scale.set(.8,1.12,.8);o.rotation.y=a;}
 malha(corpo,new T.CylinderGeometry(.018,.030,.07,7),"#677344",-.005,.134,0).rotation.z=.20;
 // Raised carved mask on the facing side, with recessed dark sockets.
 const face=new T.Group();face.position.set(0,.012,.148);corpo.add(face);
 for(const lado of [-1,1]){const olho=malha(face,new T.ConeGeometry(.032,.048,3),"#3c242d",lado*.057,.025,0);olho.rotation.z=Math.PI*.92;malha(face,new T.OctahedronGeometry(.012),"#ffd16f",lado*.057,.021,.023,"#dd7d22");}
 const boca=malha(face,new T.BoxGeometry(.092,.019,.017),"#4b282b",0,-.037,.008);boca.rotation.z=.05;
}
function lanterna(g:T.Group){
 malha(g,new T.CylinderGeometry(.18,.23,.085,6),"#8197a8",0,.028,0);
 malha(g,new T.CylinderGeometry(.06,.10,.23,8),"#566879",0,.15,0);
 const caixa=new T.Group();caixa.position.y=.31;g.add(caixa);
 malha(caixa,new T.CylinderGeometry(.13,.145,.035,6),"#516373",0,0,0);
 malha(caixa,new T.CylinderGeometry(.095,.13,.048,6),"#758c99",0,.215,0);
 malha(caixa,new T.ConeGeometry(.125,.085,6),"#6b8f9f",0,.278,0);
 const coroa=malha(caixa,new T.OctahedronGeometry(.044),"#ffe0a1",0,.346,0,"#e6b55e");coroa.scale.y=1.4;coroa.userData.luz=true;
 const janela=malha(caixa,new T.CylinderGeometry(.098,.098,.15,6),"#ffe0a1",0,.112,0,"#e6b55e");janela.userData.luz=true;
 for(let i=0;i<6;i++){const a=i*Math.PI/3,poste=malha(caixa,new T.CylinderGeometry(.012,.015,.205,6),"#4b6473",Math.cos(a)*.112,.11,Math.sin(a)*.112);poste.rotation.z=.035*Math.sin(a);}
 const luz=malha(caixa,new T.OctahedronGeometry(.087),"#ffe0a1",0,.108,0,"#e6b55e");luz.scale.y=1.25;luz.userData.luz=true;
}
export function montarFestivalWilddraw(m:MapaPartidaWilddraw,id:Festival){
 const raiz=new T.Group(),tr=TRANSFORMACAO_WILDDRAW;raiz.name="festival-"+id;
 for(const p of marcosFestivalWilddraw(m)){const g=new T.Group();g.position.set((p.x-tr.x)/tr.escala,p.h,(p.y-tr.y)/tr.escala);g.rotation.y=p.rot;g.scale.setScalar(.68+.10*(.5+.5*Math.sin(p.rot*2)));
  if(id==="junino")fogueira(g);else if(id==="aboboras")abobora(g);else lanterna(g);raiz.add(g);}
 return raiz;
}
export function animarFestivalWilddraw(g:T.Group,t:number,apagada:boolean){
 let i=0;for(const p of g.children){p.traverse(o=>{if(o.userData.chama)o.scale.y=.95+.15*Math.sin(t*7+i++);if(o.userData.luz&&o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial){o.material.color.set(apagada?"#344955":"#ffe0a1");o.material.emissiveIntensity=apagada?.03:1.15+.18*Math.sin(t*2+i++);}});}
}
export function pintarFestivalWilddraw2d(ctx:CanvasRenderingContext2D,m:MapaPartidaWilddraw,id:Festival,u:number,t:number,apagada:boolean){
 for(const p of marcosFestivalWilddraw(m)){
  ctx.save();ctx.translate(p.x*u,p.y*u);ctx.scale(u,u);ctx.lineWidth=.035;
  ctx.fillStyle="#211b1977";ctx.beginPath();ctx.ellipse(0,.04,.42,.20,0,0,Math.PI*2);ctx.fill();
  const oval=(x:number,y:number,rx:number,ry:number,c:string)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
  if(id==="junino"){
   for(let i=0;i<8;i++){const a=i*Math.PI/4;oval(.29*Math.cos(a),.13*Math.sin(a),.115,.07,i%2?"#827e70":"#635d52");}
   ctx.strokeStyle="#56382b";ctx.lineWidth=.10;ctx.beginPath();ctx.moveTo(-.20,-.045);ctx.lineTo(.20,.08);ctx.moveTo(.20,-.045);ctx.lineTo(-.20,.08);ctx.stroke();
   const k=.46+.035*Math.sin(t*8+p.rot);ctx.fillStyle="#e17924";ctx.beginPath();ctx.moveTo(-.15,0);ctx.bezierCurveTo(-.30,-.20,.07,-.27,-.03,-k);ctx.bezierCurveTo(.23,-.26,.24,-.09,.12,0);ctx.closePath();ctx.fill();oval(0,-.095,.09,.16,"#ffd47b");
  }else if(id==="aboboras"){
   oval(0,-.17,.31,.24,"#8c411d");for(let j=-2;j<=2;j++)oval(j*.073,-.17,.115,.218,j%2?"#ce722d":"#e49a45");
   ctx.strokeStyle="#617745";ctx.lineWidth=.08;ctx.beginPath();ctx.moveTo(0,-.37);ctx.lineTo(-.06,-.49);ctx.stroke();
   for(const q of [-1,1]){ctx.fillStyle="#502a26";ctx.beginPath();ctx.moveTo(q*.12-.05,-.24);ctx.lineTo(q*.12+.05,-.24);ctx.lineTo(q*.12,-.14);ctx.fill();}ctx.strokeStyle="#5c2b26";ctx.lineWidth=.05;ctx.beginPath();ctx.moveTo(-.11,-.09);ctx.lineTo(0,-.045);ctx.lineTo(.11,-.09);ctx.stroke();
  }else{
   oval(0,0,.24,.13,"#7292a3");ctx.fillStyle="#536c7b";ctx.fillRect(-.045,-.39,.09,.39);ctx.fillStyle="#668493";ctx.fillRect(-.18,-.64,.36,.05);ctx.fillRect(-.18,-.33,.36,.06);
   ctx.fillStyle=apagada?"#354c56":"#ffe0a1";ctx.fillRect(-.13,-.58,.26,.23);ctx.strokeStyle="#506b7a";ctx.lineWidth=.04;ctx.strokeRect(-.15,-.60,.30,.27);ctx.beginPath();ctx.moveTo(0,-.60);ctx.lineTo(0,-.33);ctx.stroke();ctx.fillStyle="#adcbd4";ctx.beginPath();ctx.moveTo(-.21,-.64);ctx.lineTo(0,-.79);ctx.lineTo(.21,-.64);ctx.fill();
  }ctx.restore();
 }
}
