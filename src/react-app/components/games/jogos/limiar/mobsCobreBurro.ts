import {Group,CatmullRomCurve3, TubeGeometry, Vector3} from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
import {aroCobre,cobre,corda,ferro,pele,placaCobre,verde,viga,type P} from "./mobsCobreFormas.ts";
import {pelagem} from "./mobsCobreCabra.ts";

function trama(m:BancadaMob,s:number){
 const c:[number,number,number]=[s*.51,.80,-.121],gx=.236,gz=.279,altura=.346;
 const base=(a:number,k:number,t:number)=>{
   const o=a+t*.05,radio=.81+.19*t,ond=k*.009*Math.cos(o*12+t*14);
   return [c[0]+Math.cos(o)*(gx+ond)*radio,c[1]-altura*.51+t*altura,c[2]+Math.sin(o)*(gz+ond)*radio] as P;
 };
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6,p=base(a,1,0),q=base(a,-1,.5),r=base(a,1,1);
   m.galho(i%3?"#775c43":"#a88661",[[...p,.016],[...q,.017],[...r,.019]],5);
 }
 for(let j=0;j<6;j++){
   const t=j/5,curva=[] as [number,number,number,number][];
   for(let i=0;i<13;i++){const p=base(i*Math.PI*2/13,j%2?1:-1,t);curva.push([...p,j===5?.026:.016]);}
   const cesto=new CatmullRomCurve3(curva.map(([x,y,z])=>new Vector3(x,y,z)),true);
   m.malha(new TubeGeometry(cesto,26,j===5?.026:.016,5,true),j%3?"#907157":corda);
 }
 m.ovo(pele,[c[0],c[1]-.035,c[2]],[gx*.81,altura*.42,gz*.91]);
 for(let j=0;j<6;j++){
   const a=j*2.4;
   placaCobre(m,[c[0]+Math.cos(a)*.121,c[1]+.134+.051*(j%3),c[2]+Math.sin(a)*.180],[.088,.141+.055*(j%2),.098],Math.sin(a)*.51,Math.cos(a)*.34,5);
 }
 m.galho(corda,[[s*.374,.884,-.30,.022],[s*.417,1.064,-.206,.022],[s*.418,1.11,-.035,.022],[s*.371,.928,.137,.018]],6);
}
export function burro(g:Group){
 const junta=(pai:Group,n:string,p:P)=>{const j=new Group(),q=new Group();j.name="cobre:burro:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.843,.043]),m=bancadaMob(c);pelagem(m,[[0,.872,-.737,.029,.035],[0,.871,-.566,.224,.215],[0,.867,-.327,.339,.354],[0,.843,.043,.36,.332],[0,.873,.297,.254,.231],[0,.891,.419,.068,.061]],"#524a45","#88796b",24);
 const pesc=junta(c,"pescoco",[0,.865,.246]),p=bancadaMob(pesc);pelagem(p,[[0,.865,.246,.208,.185],[0,1.087,.382,.191,.177],[0,1.244,.540,.126,.147],[0,1.390,.644,.097,.123]],"#564d47","#968474",20);
 const cab=junta(pesc,"cabeca",[0,1.390,.644]),h=bancadaMob(cab);pelagem(h,[[0,1.451,.567,.087,.118],[0,1.392,.677,.138,.153],[0,1.264,.838,.133,.128],[0,1.167,.972,.141,.136],[0,1.146,1.048,.103,.113]],"#645449","#a7907a",20);h.ovo("#c2ad99",[0,1.150,.974],[.158,.106,.146],.54);h.galho("#423a34",[[0,1.079,1.062,.010],[0,1.108,1.088,.008],[0,1.125,1.080,.006]],5);
 for(let i=0;i<9;i++){const t=i/8,y=1.451-t*.470,z=.596-t*.443;p.folha(i%3?"#423832":"#695044",[0,y,z],[.012,y+.084,z-.004],[-.011,y+.055,z-.102],.043,pele);}
 const ta=bancadaMob(junta(c,"cauda",[0,.904,-.646]));pelagem(ta,[[0,.904,-.646,.055,.053],[-.027,.766,-.767,.048,.052],[-.144,.553,-.832,.030,.035],[-.189,.409,-.827,.015,.016]],"#4a3b34","#776151",13);for(let j=0;j<7;j++){const x=-.141-j*.013;ta.galho("#43362f",[[x,.526,-.837,.015],[x-.023,.449,-.831,.012],[x-.047,.377-(j%2)*.029,-.821,.003]],5);}
 for(const s of [-1,1]){const o=bancadaMob(junta(cab,"orelha:"+s,[s*.089,1.480,.646]));o.folha("#897865",[s*.089,1.480,.646],[s*.163,1.716,.548],[s*.267,1.905,.421],.093,pele);o.folha("#775950",[s*.11,1.517,.652],[s*.181,1.721,.561],[s*.246,1.851,.501],.058,"#98715f");h.ovo("#3c322d",[s*.117,1.340,.742],[.045,.047,.046]);h.ovo("#8b6d57",[s*.147,1.338,.764],[.024,.026,.027]);h.ovo("#221e1c",[s*.155,1.338,.782],[.014,.019,.009]);h.ovo("#41382f",[s*.074,1.153,1.071],[.029,.020,.014]);
   for(const z of [-.520+s*.039,.273+s*.058]){const tras=z<0,x=s*(tras?.218:.244),n=s+":"+(tras?"t":"f"),coxa=junta(c,"coxa:"+n,[s*.069,.882,z]),pivot:P=[x,.490,z+(tras?.098:-.062)];pelagem(bancadaMob(coxa),[[s*.069,.882,z,.080,.095],[s*.178,.723,z,.134,.119],[...pivot,.075,.080]],"#66564c","#a18a74",14);const j=junta(coxa,"joelho:"+n,pivot);pelagem(bancadaMob(j),[[pivot[0],pivot[1]+.025,pivot[2],.077,.082],[...pivot,.075,.080],[x+s*.024,.296,z-.040,.046,.056],[x+s*.029,.109,z+.033,.049,.056]],"#66564c","#a18a74",14);pelagem(bancadaMob(junta(j,"casco:"+n,[x+s*.028,.120,z+.031])),[[x+s*.028,.120,z+.031,.055,.057],[x+s*.035,.069,z+.062,.091,.084],[x+s*.035,.021,z+.102,.086,.086]],"#423a34","#69645a",12);}
   trama(bancadaMob(junta(c,"cesto:"+s,[s*.418,1.11,-.035])),s);h.galho("#5b4638",[[s*.104,1.190,.985,.019],[s*.157,1.224,.828,.024],[s*.175,1.393,.679,.020],[s*.122,1.484,.561,.018]],6);m.galho(corda,[[s*.121,1.16,1.001,.016],[s*.206,1.106,.788,.019],[s*.277,1.164,.434,.017],[s*.294,1.092,.091,.017],[s*.379,.982,.101,.014]],6).name="cobre:burro:redea:"+s;aroCobre(h,[s*.173,1.230,.851],.040,.011,cobre,0,Math.PI/2);h.ovo(verde,[s*.154,1.18,.912],[.030,.030,.035]);
 }
 m.folha("#67706a",[-.275,1.002,-.352],[0,1.235,-.271],[.291,1.025,-.289],.221,corda);viga(m,[0,1.169,-.146],[.187,.141,.191],pele,-.10);const r=bancadaMob(junta(c,"roldana",[0,1.256,-.122]));aroCobre(r,[0,1.256,-.122],.114,.026,ferro);aroCobre(r,[0,1.258,-.101],.060,.019,cobre);
}
