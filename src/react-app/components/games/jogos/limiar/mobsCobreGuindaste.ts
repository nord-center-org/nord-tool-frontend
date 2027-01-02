import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
import {aroCobre,cobre,corda,ferro,osso,pedra,placaCobre,verde,type P} from "./mobsCobreFormas.ts";

function barro(m:BancadaMob,p:P,[w,h,d]:P,i:number){
 const g=new T.IcosahedronGeometry(1,2),a=g.getAttribute("position"),cores:number[]=[];
 const cor=new T.Color("#5b534f"),veio=new T.Color("#8e7760"),azinhavre=new T.Color("#4d7667");
 for(let j=0;j<a.count;j++){
   const x=a.getX(j),y=a.getY(j),z=a.getZ(j),ruido=.07*Math.cos(11*y+13*x-12*z+i)+.06*Math.sin(22*x-y*9+z*8);
   a.setXYZ(j,x*w*(1+ruido),y*h*(1+ruido),z*d*(1+ruido));
   const n=cor.clone().lerp(veio,.33+.20*Math.cos(y*23+x*3+z*8)+.14*Math.sin(z*11+x*17));
   n.lerp(azinhavre,Math.max(0,z+.081)*.36);
   cores.push(n.r,n.g,n.b);
 }
 g.setAttribute("color",new T.Float32BufferAttribute(cores,3));g.computeVertexNormals();
 m.malha(g,"#fdf0dc",p).rotation.y=.34*i;
}
function ligacao(m:BancadaMob,a:P,b:P,w:number,d:number,cor:string){
 const x=new T.Vector3(...a),y=new T.Vector3(...b),e=y.clone().sub(x),p=x.clone().lerp(y,.5);
 const o=m.malha(new RoundedBoxGeometry(w,e.length(),d,2,.019),cor,p.toArray());
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),e.normalize());
 return o;
}
function poste(m:BancadaMob,a:P,b:P,w:number){
 ligacao(m,a,b,w,w*.89,"#694b3c");
 for(let j=0;j<3;j++){
   const dx=(j-1)*w*.23,p=[a[0]+dx,a[1],a[2]+w*.46] as P,q=[b[0]+dx*.89,b[1],b[2]+w*.44] as P;
   m.galho(j%2?"#a07d56":"#493933",[[...p,.005],[...new T.Vector3(...p).lerp(new T.Vector3(...q),.46).toArray(),.007],[...q,.004]],5);
 }
}
export function guindaste(g:T.Group){
 const junta=(pai:T.Group,n:string,p:P)=>{const j=new T.Group(),q=new T.Group();j.name="cobre:guindaste:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.746,-.214]),m=bancadaMob(c),torre=junta(c,"torre",[0,1.074,-.407]),mt=bancadaMob(torre),rolo=bancadaMob(junta(torre,"rolo",[0,1.09,-.407]));
 barro(m,[0,.746,-.214],[.585,.333,.757],0);
 barro(m,[0,.688,.347],[.395,.266,.459],2);
 ligacao(m,[0,.998,-.764],[0,1.021,.365],.441,.112,"#655344");
 for(let j=0;j<4;j++)placaCobre(m,[0,.967-j*.012,.146-j*.259],[.47-j*.019,.146,.196],-.26,j*.06,6);
 for(const s of [-1,1]){
   for(let j=0;j<3;j++){
     const z=.40-j*.434,x=.741+j*.141,altura=1.062-j*.133;
     const p:P=[s*.368,.799,z],q:P=[s*x,altura,z-.211],r:P=[s*(x+.225),.481+j*.033,z-.149],t:P=[s*(x+.354),.096,z+.179];
     const a=junta(c,"anca:"+s+":"+j,p),b=junta(a,"joelho:"+s+":"+j,q),e=junta(b,"tornozelo:"+s+":"+j,r),ma=bancadaMob(a),mb=bancadaMob(b),me=bancadaMob(e);
     ma.galho(ferro,[[...p,.141],[...q,.112]],9);mb.galho(ferro,[[...q,.112],[...r,.094]],9);me.galho(ferro,[[...r,.094],[...t,.066]],9);
     ligacao(ma,p,q,.171,.142,verde);
     barro(mb,q,[.149,.137,.151],s+j);
     placaCobre(mb,[q[0]+s*.033,q[1]+.046,q[2]+.031],[.106,.150,.144],.18,s*.42,6);
     ligacao(mb,[q[0]+s*.051,q[1]-.071,q[2]+.070],[r[0]+s*.027,r[1]+.083,r[2]+.072],.086,.069,cobre);
     ligacao(me,[r[0],r[1]-.056,r[2]],[t[0],t[1]+.041,t[2]],.115,.097,pedra);
     barro(me,[t[0]+s*.028,.096,t[2]+.03],[.146,.107,.166],j);
     for(const a of [-1,1])me.galho(osso,[[t[0]+a*.039,.114,t[2]+.071,.036],[t[0]+a*.079,.051,t[2]+.162,.028],[t[0]+a*.062,.019,t[2]+.220,.009]],6);
   }
   for(let j=0;j<3;j++){
     const x=s*(.059+j*.080),y=.764-j*.05,z=.700-j*.036;
     m.ovo("#293b37",[x,y,z],[.047,.045,.032]);m.ovo("#c9b679",[x,y,z+.023],[.033,.030,.019],0,true);
   }
   m.galho(ferro,[[s*.175,.617,.683,.081],[s*.257,.534,.767,.068],[s*.171,.464,.875,.025]],7);
   poste(mt,[s*.201,.969,-.517],[s*.141,1.986,.274],.112);
   poste(mt,[s*.241,1.015,.143],[s*.141,1.986,.274],.078);
   aroCobre(rolo,[s*.236,1.088,-.408],.205,.035,ferro,0,Math.PI/2);
   aroCobre(mt,[s*.156,1.986,.274],.090,.023,cobre,0,Math.PI/2);
 }
 for(let j=0;j<5;j++)aroCobre(rolo,[(j-2)*.095,1.090,-.407],.182,.022,corda,0,Math.PI/2);
 poste(mt,[0,1.802,.143],[0,1.996,.743],.138);
 ligacao(mt,[-.175,1.929,.496],[.175,1.929,.496],.098,.126,ferro);
 mt.galho(corda,[[0,1.226,-.496,.022],[0,1.488,-.268,.020],[0,2.053,.315,.020],[0,2.024,.696,.021]],7);
 const cabo=mt.malha(new T.CylinderGeometry(.018,.018,1,8),corda,[0,1.714,.700]);cabo.name="cobre:guindaste:cabo";cabo.scale.y=.62;
 const hook=bancadaMob(junta(torre,"gancho",[0,1.408,.703]));
 aroCobre(hook,[0,1.389,.704],.050,.017,ferro);
 hook.galho(ferro,[[0,1.366,.705,.047],[0,1.186,.718,.046],[.078,1.168,.734,.044],[.151,1.230,.746,.038],[.143,1.335,.740,.011]],9);
}
