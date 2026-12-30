import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {anelSal,camada,cinza,crista,rosa,sal,seda,sombra} from "./mobsSalFormas.ts";
function junta(pai:Group,n:string,p:[number,number,number]){const j=new Group(),c=new Group();j.name="sal:"+n;j.position.set(...p);c.position.copy(j.position).negate();j.add(c);pai.add(j);return c;}
export function quebrador(g:Group){
 const corpo=junta(g,"quebrador:corpo",[0,1.04,0]),m=bancadaMob(corpo);
 camada(m,[0,1.04,0],[.52,.96,.44],-.16,.59);
 const cab=bancadaMob(junta(corpo,"quebrador:cabeca",[0,1.43,.12]));
 camada(cab,[0,1.62,.12],[.282,.45,.30],.19,.31,5);cab.ovo(sombra,[0,1.61,.367],[.241,.109,.035]);
 for(const s of [-1,1]){
   cab.olho(s*.099,1.61,.399,.041,"#ffa385");
   const braco=junta(corpo,"quebrador:braco:"+s,[s*.38,1.40,.04]),b=bancadaMob(braco);
   b.galho(sombra,[[s*.38,1.40,.04,.18],[s*.70,.93,.074,.18]]);
   crista(b,[s*.48,1.31,.23],1.19);
   const ante=bancadaMob(junta(braco,"quebrador:ante:"+s,[s*.70,.93,.074]));
   ante.galho(sombra,[[s*.70,.95,.074,.18],[s*.77,.48,.23,.14]]);
   camada(ante,[s*.72,.73,.20],[.30,.80,.33],-s*.15,.44,7);camada(ante,[s*.79,.166,.31],[.307,.31,.331],s*.13,s*.23,5);
   const perna=bancadaMob(junta(corpo,"quebrador:perna:"+s,[s*.25,.76,-.07]));
   perna.galho(cinza,[[s*.25,.76,-.07,.16],[s*.29,.38,-.17,.127],[s*.34,.12,-.02,.105]]);perna.ovo(sombra,[s*.33,.115,.02],[.132,.115,.217]);
 }
}
export function trombeta(g:Group){
 const corpo=junta(g,"trombeta:corpo",[0,.433,-.35]),m=bancadaMob(corpo);
 m.ovo(sombra,[0,.433,-.35],[.54,.42,.65]);
 const funil=junta(corpo,"trombeta:funil",[0,.53,-.65]),f=bancadaMob(funil),caminho=[] as [number,number,number,number][];
 for(let i=0;i<12;i++){const t=i/11,a=t*Math.PI*2.40;caminho.push([Math.sin(a)*(.22+.15*t),.53+.71*t+Math.cos(a)*.16,-.65+t*1.35,.109+.19*t**3]);}
 f.galho(rosa,caminho,14);
 for(let j=0;j<5;j++){const r=.224+j*.045;anelSal(f,[.344,1.29,.59+j*.075],r,.044-j*.003,j%2?cinza:sal,-.10);}
 f.ovo(sombra,[.344,1.29,.88],[.370,.365,.091],-.10);
 for(const s of [-1,1]){
   for(const [i,z] of [-.66,-.03].entries()){
     bancadaMob(junta(corpo,"trombeta:pata:"+s+":"+i,[s*.34,.50,z])).galho(cinza,[[s*.34,.50,z,.137],[s*.59,.27,z-.12,.109],[s*.71,.05,z+.14,.036]]);
   }
   m.olho(s*.155,.551,.192,.063,"#fcaf89");crista(m,[s*.33,.74,-.43],1.05);
 }
 const poeira=new Group();poeira.name="sal:trombeta:poeira";poeira.position.set(.344,1.29,.97);poeira.visible=false;funil.add(poeira);
 const q=bancadaMob(poeira);for(let i=0;i<12;i++){const a=i*2.4;q.rocha(i%2?sal:rosa,[Math.cos(a)*.18,Math.sin(a)*.18,i*.025],[.035,.028,.046],i);}
}
export function abutre(g:Group){
 const corpo=junta(g,"abutre:corpo",[0,1.19,-.17]),m=bancadaMob(corpo);
 m.ovo(cinza,[0,1.19,-.17],[.31,.41,.45],-.28);
 const cab=bancadaMob(junta(corpo,"abutre:cabeca",[0,1.27,.14]));
 cab.galho(rosa,[[0,1.27,.14,.123],[0,1.45,.30,.091],[0,1.53,.44,.083]]);
 cab.ovo("#b79088",[0,1.56,.45],[.161,.159,.199]);cab.galho(sombra,[[0,1.54,.58,.097],[0,1.49,.76,.072],[0,1.36,.82,.02]]);
 for(const s of [-1,1]){
   cab.olho(s*.107,1.59,.559,.036,"#edc292");
   const asa=junta(corpo,"abutre:asa:"+s,[s*.19,1.34,-.10]),a=bancadaMob(asa);
   a.galho(cinza,[[s*.19,1.34,-.10,.131],[s*.65,1.61,-.20,.124],[s*1.15,1.49,-.43,.065],[s*1.61,1.72,-.65,.017]]);
   for(let i=0;i<9;i++){const x=.28+i*.141,y=1.43+.14*Math.sin(i*.61),p=bancadaMob(junta(asa,"abutre:pena:"+s+":"+i,[s*x,y,-.09-i*.048]));
     p.folha(i%2?sal:seda,[s*x,y,-.09-i*.048],[s*(x+.21),y-.06,-.49-i*.048],[s*(x+.34),y-.31+i*.019,-.98-i*.031],.123,cinza);
   }
   const pata=bancadaMob(junta(corpo,"abutre:pata:"+s,[s*.13,1.0,.01]));
   pata.galho(sombra,[[s*.13,1.0,.01,.055],[s*.22,.72,.10,.037],[s*.24,.54,.20,.026]]);
   for(let j=0;j<3;j++)pata.galho(cinza,[[s*.23,.55,.17,.040],[s*(.17+j*.069),.48,.29,.018],[s*(.17+j*.074),.50,.37,.008]],5);
 }
}
export function tecela(g:Group){
 const corpo=junta(g,"tecela:corpo",[0,1.21,.048]),m=bancadaMob(corpo);
 m.ovo(rosa,[0,1.21,.048],[.30,.54,.214],-.22);m.ovo(seda,[0,1.67,.15],[.224,.243,.205]);
 for(const s of [-1,1]){
   m.olho(s*.084,1.650,.335,.038,"#d0e2df");
   const asa=junta(corpo,"tecela:asa:"+s,[s*.21,1.43,.02]),a=bancadaMob(asa);
   a.galho(cinza,[[s*.21,1.43,.02,.071],[s*.61,1.58,.11,.056],[s*1.11,1.46,.035,.029],[s*1.27,1.35,-.18,.016]],7);
   for(let i=0;i<6;i++){
     const x=.29+i*.169,y=1.46+.12*Math.sin(i*.54),z=.12-i*.049;
     bancadaMob(junta(asa,"tecela:veu:"+s+":"+i,[s*x,y,z])).folha(i%2?sal:seda,[s*x,y,z],[s*(x+.15),1.11,-.20],[s*(x-.26),.46+i*.053,-.52-i*.02],.165,rosa);
   }
 }
 crista(m,[0,1.88,.03],.92);
}
