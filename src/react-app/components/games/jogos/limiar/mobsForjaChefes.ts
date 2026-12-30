import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {brasas,cobre,esmalte,ferro,flange,fuligem,lente,louca,placa,rebites,tubo} from "./mobsForjaFormas.ts";
export function sapo(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="forja:sapo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.59,-.15]),m=bancadaMob(c);m.ovo(esmalte,[0,.59,-.15],[.77,.55,.64]);const h=bancadaMob(junta(c,"cabeca",[0,.66,.46]));h.ovo(cobre,[0,.66,.46],[.63,.407,.46],-.12);h.ovo(fuligem,[0,.536,.810],[.44,.10,.113]);
 for(const s of [-1,1]){
   h.ovo(ferro,[s*.354,.91,.543],[.222,.224,.193]);lente(h,[s*.335,.95,.709],.130);
   const coxa=junta(c,"coxa:"+s,[s*.67,.46,-.21]),a=bancadaMob(coxa);a.ovo(ferro,[s*.67,.46,-.21],[.413,.421,.536],-.22);flange(a,[s*.97,.49,-.24],.246,.057,cobre,0,Math.PI/2);a.galho(cobre,[[s*.54,.739,-.45,.124],[s*.87,.676,-.26,.117],[s*1.06,.38,.035,.096]]);
   tubo(bancadaMob(junta(coxa,"pistao:"+s,[s*.884,.537,-.087])),[s*.884,.537,-.087],.067,.56,louca,.54,s*.64);
   const j=bancadaMob(junta(coxa,"joelho:"+s,[s*.66,.413,-.03]));j.galho(ferro,[[s*.66,.413,-.03,.182],[s*.97,.233,.192,.126],[s*.87,.095,.549,.081]]);
   const braco=junta(c,"braco:"+s,[s*.38,.574,.42]),b=bancadaMob(braco);b.galho(esmalte,[[s*.38,.574,.42,.133],[s*.51,.30,.84,.113],[s*.55,.096,.93,.077]]);
   const pe=bancadaMob(junta(braco,"pe:"+s,[s*.55,.096,.93]));pe.ovo(esmalte,[s*.55,.075,.965],[.13,.075,.143]);for(let j=0;j<3;j++)pe.ovo(cobre,[s*(.41+j*.103),.044,.99+j*.04],[.057,.045,.144]);
 }
 flange(m,[0,.70,-.68],.219,.055,ferro);rebites(m,[0,.70,-.72],.17,6);
}

export function hidra(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="forja:hidra:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.0,-.12]),m=bancadaMob(c);m.ovo(ferro,[0,1.00,-.12],[.72,.63,.69]);m.ovo(esmalte,[0,1.43,-.21],[.73,.43,.63]);
 for(let i=0;i<4;i++)flange(m,[0,.78+i*.212,-.14],.65+.07*Math.sin(i*.81),.049,i%2?ferro:cobre,Math.PI/2);
 flange(m,[0,1.143,.487],.374,.079,cobre);rebites(m,[0,1.143,.555],.348);m.ovo(fuligem,[0,1.139,.529],[.298,.30,.154]);m.ovo(brasas,[0,1.139,.627],[.198,.22,.065],0,true);
 for(const x of [-.14,0,.14])placa(m,[x,1.14,.683],[.041,.386,.060],ferro,0,x*.22);
 for(const s of [-1,1])for(const z of [-.51,.39]){
   const n=s+":"+z,perna=junta(c,"perna:"+n,[s*.57,.83,z]),a=bancadaMob(perna);a.galho(ferro,[[s*.57,.83,z,.209],[s*.85,.64,z-.10,.183]]);a.ovo(ferro,[s*.85,.64,z-.10],[.181,.181,.181]);
   const j=junta(perna,"joelho:"+n,[s*.85,.64,z-.10]),b=bancadaMob(j);b.galho(ferro,[[s*.85,.64,z-.10,.183],[s*1.07,.16,z+.16,.154]]);flange(b,[s*.88,.61,z+.045],.155,.045,cobre);
   placa(bancadaMob(junta(j,"pe:"+n,[s*1.07,.16,z+.16])),[s*1.06,.115,z+.19],[.41,.23,.48],esmalte,0,s*.04);
 }
 for(const i of [-1,0,1]){
   const x=.87*i,h=i===0?2.81:2.40,z=i===0?.51:.64;
   const pesc=junta(c,"pescoco:"+i,[i*.36,1.66,-.15]),p=bancadaMob(pesc);p.galho(cobre,[[i*.36,1.66,-.15,.192],[x*.77,h-.72,-.09,.172],[x,h-.33,.19,.143],[x,h,z,.126]],13);
   for(let j=0;j<5;j++){const t=j/4;flange(p,[i*(.37+.44*t),h-.79+.54*t,.013+.273*t],.142+.024*(1-t),.034,ferro,Math.PI/2-.38);}
   const cab=junta(pesc,"cabeca:"+i,[x,h,z]),a=bancadaMob(cab);a.ovo(esmalte,[x,h,z],[.216,.161,.271]);
   const mand=bancadaMob(junta(cab,"mandibula:"+i,[x,h-.108,z+.07]));placa(mand,[x,h-.108,z+.19],[.309,.081,.25],ferro,-.16);
   for(const s of [-1,1]){lente(a,[x+s*.117,h+.030,z+.202],.057,brasas);for(let j=0;j<3;j++)a.galho(louca,[[x+s*.105,h-.037,z+.16+j*.052,.031],[x+s*.105,h-.109,z+.185+j*.054,.009]],5);}
 }
}
