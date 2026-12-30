import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
import {aroCobre,cobre,corda,ferro,osso,placaCobre,verde} from "./mobsCobreFormas.ts";
import {pelagem} from "./mobsCobreCabra.ts";

function manto(m:BancadaMob,capuz=false){
 const g=new T.BufferGeometry(),pos:number[]=[],cores:number[]=[],ix:number[]=[];
 const n=22,k=19;
 const verdeFundo=new T.Color("#364f48"),verdeMeio=new T.Color("#729289"),linho=new T.Color("#a28e70");
 for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
   const t=i/n,u=j/k,a=(u-.50)*(capuz?3.93:5.48);
   const véu=.025*Math.sin(a*7+t*2)+.018*Math.sin(a*11-t*3.2);
   let x,y,z;
   if(capuz){
     const raio=.038+.252*Math.sin(Math.PI*t*.55);
     x=-.026+Math.sin(a)*raio;
     y=2.026-.446*t+.051*Math.cos(a)*t;
     z=-.073-Math.cos(a)*(raio*.86)+.170*t;
   }else{
     const raio=.264+.257*t+.049*Math.sin(Math.PI*t);
     x=-.07+Math.sin(a)*(raio+véu);
     y=1.52-1.139*t+t*t*.108*Math.sin(a*3.0)+.040*Math.cos(a);
     z=.024+(-Math.cos(a)*(raio*.59+véu))-.190*t*t;
   }
   pos.push(x,y,z);
   const borda=Math.min(u,1-u);
   const cor=verdeFundo.clone().lerp(verdeMeio,T.MathUtils.clamp(.34+.21*Math.cos(a*8+t*5)+.17*Math.sin(t*44+u*68),0,1));
   if(borda<.061||t>.955)cor.lerp(linho,.63+Math.sin(i*4+j*3.14)*.18);
   if(t>.895&&!(t>.955))cor.lerp(linho,.26*Math.max(0,Math.sin(a*30)));
   cores.push(cor.r,cor.g,cor.b);
   if(i&&j){
     if(!capuz&&i>20&&((j===4&&i===22)||(j===13&&i>21)))continue;
     const o=i*(k+1)+j,z=o-k-1;ix.push(z-1,z,o,z-1,o,o-1);
   }
 }
 g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(cores,3));
 g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#fff6e8").name=capuz?"cobre:pastora:capuz":"cobre:pastora:manto";
}
export function pastora(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cobre:pastora:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const corpo=junta(g,"corpo",[0,.815,0]),m=bancadaMob(corpo);
 pelagem(m,[[-.051,.790,-.026,.188,.166],[-.041,1.036,-.032,.224,.207],[-.051,1.233,.007,.276,.224],[-.047,1.497,.025,.201,.177]],"#675349","#8d715c",18);
 manto(m);
 const x=-.042,head=bancadaMob(junta(corpo,"cabeca",[x,1.466,.085]));
 pelagem(head,[[x,1.466,.085,.098,.100],[x,1.557,.112,.127,.127],[x-.014,1.708,.112,.162,.149],[x,1.817,.077,.145,.134],[x+.011,1.848,.053,.082,.091]],"#8d6754","#b08d76",18);
 manto(head,true);
 head.galho("#83614d",[[x,1.731,.225,.045],[x-.011,1.676,.267,.046],[x+.005,1.637,.293,.034]],8);
 head.galho("#65493e",[[x-.045,1.595,.235,.014],[x,1.586,.253,.013],[x+.043,1.591,.237,.010]],6);
 for(const s of [-1,1]){
   for(let j=0;j<5;j++){
     const a=s*(.052+j*.020);
     head.galho(j%2?"#aaa08c":"#d0bc9b",[[x+a,1.843-j*.011,.151+j*.010,.021],[x+s*.132,1.787-j*.023,.181,.015],[x+s*.143,1.692-j*.009,.141,.004]],5);
   }
   head.ovo("#51433e",[x+s*.072,1.707,.236],[.037,.025,.022]);
   head.ovo("#a9af82",[x+s*.073,1.708,.253],[.019,.014,.010]);head.ovo("#252a25",[x+s*.079,1.709,.260],[.009,.010,.006]);
   head.galho("#c8ba9d",[[x+s*.045,1.742,.249,.018],[x+s*.081,1.746,.243,.017],[x+s*.111,1.737,.225,.010]],6);
   head.galho("#ac8970",[[x+s*.032,1.609,.230,.012],[x+s*.078,1.633,.199,.009],[x+s*.101,1.660,.197,.004]],6);
   const z=s*.148;
   const coxa=junta(corpo,"coxa:"+s,[s*.11,.815,z]),joelho=junta(coxa,"joelho:"+s,[s*.189,.52,z-.072]),pe=bancadaMob(junta(joelho,"pe:"+s,[s*.261,.216,z+.018]));
   pelagem(bancadaMob(coxa),[[s*.11,.815,z,.112,.119],[s*.189,.52,z-.072,.098,.079]],"#59524a","#8f775f",13);
   pelagem(bancadaMob(joelho),[[s*.189,.52,z-.072,.098,.079],[s*.261,.216,z+.018,.073,.067]],"#59524a","#8f775f",13);
   const sapato=pe.malha(new RoundedBoxGeometry(.20,.179,.36,2,.041),ferro,[s*.259,.087,z+.113]);
   sapato.rotation.y=s*.25;
   pe.galho(corda,[[s*.171,.165,z+.077,.017],[s*.248,.157,z+.158,.019],[s*.342,.137,z+.149,.012]],6);
 }
 const brD=junta(corpo,"braco:1",[.131,1.418,.037]),brE=junta(corpo,"braco:-1",[-.263,1.397,.034]),md=bancadaMob(brD),me=bancadaMob(brE);
 pelagem(md,[[.131,1.418,.037,.115,.122],[.341,1.179,.108,.105,.092],[.447,1.280,.310,.087,.089],[.493,1.243,.425,.055,.059]],"#475f54","#889273",15);
 pelagem(me,[[-.263,1.397,.034,.104,.116],[-.385,1.072,.048,.087,.091],[-.377,.915,.284,.068,.066]],"#557063","#899b86",14);
 md.ovo("#97765f",[.492,1.217,.422],[.061,.068,.048]);me.ovo("#a27e65",[-.361,.892,.299],[.060,.082,.049]);
 const cx=.500,cz=.425,staff=junta(brD,"cajado",[cx,1.24,cz]),ms=bancadaMob(staff);
 ms.galho("#604b39",[[cx,.013,cz,.038],[cx-.024,.60,cz-.025,.044],[cx,1.24,cz,.047],[cx+.126,1.87,cz+.031,.044],[cx+.08,2.085,cz+.012,.017]],9);
 ms.galho(cobre,[[.301,1.889,.445,.028],[.577,1.988,.444,.039],[.851,1.873,.430,.028]],8);
 for(let j=0;j<3;j++){
   const x=.364+j*.219,y=1.626-j*.092,p=.435+j*.018;
   aroCobre(ms,[x,1.891+Math.sin(j*Math.PI/2)*.074,p],.038,.010,cobre);
   const peso=bancadaMob(junta(staff,"prumo:"+j,[x,1.891+Math.sin(j*Math.PI/2)*.074,p]));
   peso.galho(corda,[[x,1.891+Math.sin(j*Math.PI/2)*.074,p,.010],[x+.024,y,p+.044,.008]],5);
   placaCobre(peso,[x+.024,y-.071,p+.044],[.070,.161,.064],j*.14,.095-j*.11,5);
   aroCobre(peso,[x+.023,y-.018,p+.043],.059,.012,ferro,Math.PI/2);
 }
 m.galho("#7d543e",[[-.272,1.135,.154,.034],[.013,1.143,.253,.035],[.206,1.126,.164,.030]],7);
 aroCobre(m,[-.023,1.146,.268],.057,.016,cobre);
 for(const x of [-.156,.133])placaCobre(m,[x,1.021,.208],[.049,.114,.056],.23,.14,5);
 m.galho(osso,[[-.205,1.393,.158,.021],[-.08,1.366,.226,.023],[.076,1.403,.157,.021]],6);
 placaCobre(m,[-.081,1.335,.247],[.054,.109,.029],-.12,-.17,5);
 m.ovo(verde,[-.079,1.352,.280],[.022,.025,.011],0,true).name="cobre:pastora:amuleto";
}
