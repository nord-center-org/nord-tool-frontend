import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {brasas,cobre,esmalte,ferro,flange,fuligem,lente,louca,placa,rebites,tubo} from "./mobsForjaFormas.ts";
export function baiacu(g:Group){
 const c=new Group();c.name="forja:baiacu:corpo";c.position.y=.91;g.add(c);
 const junta=(n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="forja:baiacu:"+n;j.position.set(p[0],p[1]-.91,p[2]);q.position.set(-p[0],-p[1],-p[2]);j.add(q);c.add(j);return bancadaMob(q);};
 const m=junta("casco",[0,.91,0]);
 m.ovo(esmalte,[0,.91,0],[.48,.442,.52]);m.ovo("#8cb0a0",[0,.77,.13],[.405,.27,.38]);
 for(let i=0;i<5;i++)flange(junta("anel:"+i,[0,.91,-.37+i*.178]),[0,.91,-.37+i*.178],.33+.115*Math.sin(i*Math.PI/4),.028,i%2?ferro:cobre,0,.08*i);
 for(const s of [-1,1]){lente(m,[s*.172,.984,.449],.088);junta("nadadeira:"+s,[s*.38,.87,-.06]).folha(cobre,[s*.38,.87,-.06],[s*.61,.98,-.20],[s*.70,.76,-.37],.108,esmalte);}
 junta("cauda",[0,.87,-.44]).folha(esmalte,[0,.87,-.44],[0,1.07,-.70],[0,.79,-.87],.155,cobre);
 flange(m,[0,.800,.499],.10,.038,ferro);m.ovo(fuligem,[0,.800,.494],[.065,.065,.023]);rebites(m,[0,.91,.408],.325,7);
}

export function lapa(g:Group){
 const c=new Group();c.name="forja:lapa:corpo";c.position.y=.15;g.add(c);
 const junta=(n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="forja:lapa:"+n;j.position.set(p[0],p[1]-.15,p[2]);q.position.set(-p[0],-p[1],-p[2]);j.add(q);c.add(j);return bancadaMob(q);};
 const pe=junta("pe",[0,.144,.09]);pe.ovo(fuligem,[0,.144,.09],[.49,.144,.65]);pe.ovo("#6d877e",[0,.219,.35],[.44,.185,.43]);
 const m=junta("casca",[0,.36,-.12]);m.ovo(esmalte,[0,.40,-.09],[.49,.29,.53]);flange(m,[0,.36,-.12],.477,.050,cobre,Math.PI/2);tubo(m,[0,.687,-.12],.113,.183,ferro);
 const disco=junta("registro",[0,.779,-.12]);flange(disco,[0,.779,-.12],.26,.048,cobre,Math.PI/2);
 for(let i=0;i<5;i++){const a=i*2*Math.PI/5;disco.galho(ferro,[[0,.777,-.12,.033],[.246*Math.cos(a),.776,-.12+.246*Math.sin(a),.029]],5);}
 const olhos=junta("olhos",[0,.277,.654]);for(const x of [-.27,-.09,.09,.27])lente(olhos,[x,.277,.654-.45*x*x],.052);
}

export function enguia(g:Group){
 const c=new Group();c.name="forja:enguia:corpo";g.add(c);const m=bancadaMob(c);
 const junta=(n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="forja:enguia:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);c.add(j);return bancadaMob(q);};
 const caminho=[] as [number,number,number,number][];
 for(let i=0;i<15;i++){const t=i/14;caminho.push([.74*Math.sin(t*5.2),.63+.52*t,-1.08+2.05*t,.053+.128*t]);}
 m.galho(esmalte,caminho,10).name="forja:enguia:pele";
 for(let i=1;i<13;i++){const [x,y,z,r]=caminho[i],b=junta("isolador:"+i,[x,y,z]);b.ovo(louca,[x,y+r*.77,z],[r*.40,r*.49,r*.33]);b.folha(cobre,[x,y+r*.7,z],[x+.048,y+r+.152,z-.05],[x+.071,y+r+.18,z-.15],.067,ferro);}
 const [x,y,z]=caminho[14],h=junta("cabeca",[x,y,z]);h.ovo("#7aa69e",[x,y,z],[.194,.149,.23]);for(const s of [-1,1])lente(h,[x+s*.116,y+.043,z+.163],.055,brasas);
 junta("cauda",[0,.63,-1.03]).folha(esmalte,[0,.63,-1.03],[0,.76,-1.25],[.10,.64,-1.46],.101,cobre);
}

export function mergulhador(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="forja:mergulhador:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.04,0]),m=bancadaMob(c);
 m.ovo(ferro,[0,1.18,.00],[.45,.50,.34]);const h=bancadaMob(junta(c,"capacete",[0,1.44,.094]));h.ovo(esmalte,[0,1.70,.12],[.318,.331,.299]);lente(h,[0,1.75,.376],.188);rebites(h,[0,1.75,.410],.206);flange(m,[0,1.44,.094],.308,.043,cobre,Math.PI/2);
 for(const s of [-1,1]){
   tubo(m,[s*.27,1.24,-.30],.148,.69,ferro);m.galho(cobre,[[s*.28,1.49,-.31,.064],[s*.44,1.56,-.11,.055],[s*.32,1.66,.171,.043]]);
   const braco=junta(c,"braco:"+s,[s*.43,1.37,0]),br=bancadaMob(braco);br.ovo(esmalte,[s*.42,1.34,.02],[.19,.224,.23]);br.galho(ferro,[[s*.43,1.37,0,.137],[s*.55,1.09,.075,.119]]);
   const cot=bancadaMob(junta(braco,"cotovelo:"+s,[s*.55,1.09,.075]));cot.ovo(ferro,[s*.55,1.09,.075],[.123,.126,.124]);cot.galho(ferro,[[s*.55,1.09,.075,.119],[s*.60,.82,.23,.108]]);flange(cot,[s*.58,.916,.18],.135,.030,cobre,Math.PI/2);
   const perna=junta(c,"coxa:"+s,[s*.23,.94,-.02]),p=bancadaMob(perna);p.galho(esmalte,[[s*.23,.94,-.02,.182],[s*.28,.49,s*.05,.154]]);
   const canela=junta(perna,"joelho:"+s,[s*.28,.49,s*.05]),j=bancadaMob(canela);j.ovo(esmalte,[s*.28,.49,s*.05],[.158,.162,.162]);j.galho(esmalte,[[s*.28,.49,s*.05,.154],[s*.32,.16,s*.09,.148]]);
   placa(bancadaMob(junta(canela,"pe:"+s,[s*.32,.16,s*.09])),[s*.32,.108,s*.09+.12],[.34,.216,.48],ferro,0,s*.04);
 }
 flange(m,[0,1.12,.302],.185,.034,cobre);rebites(m,[0,1.12,.326],.164,5);
}

export function pelicano(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="forja:pelicano:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.91,-.21]),m=bancadaMob(c);m.ovo("#557972",[0,.91,-.21],[.435,.381,.57]);
 const pesc=junta(c,"pescoco",[0,1.03,.03]),p=bancadaMob(pesc);p.galho(esmalte,[[0,1.03,.03,.201],[0,1.33,.19,.163],[0,1.68,.26,.127],[0,1.83,.45,.126]]);
 const cab=junta(pesc,"cabeca",[0,1.83,.45]),h=bancadaMob(cab);h.ovo(louca,[0,1.84,.45],[.186,.160,.196]);h.galho(ferro,[[0,1.84,.55,.116],[0,1.71,.82,.105],[0,1.50,1.29,.033]],9);
 const fole=bancadaMob(junta(cab,"fole",[0,1.45,.80]));fole.ovo(cobre,[0,1.45,.80],[.215,.234,.412],-.45);
 for(let i=0;i<6;i++)flange(fole,[0,1.44+i*.021,.52+i*.096],.133+.08*Math.sin(i*Math.PI/6),.023,i%2?ferro:esmalte,-.10);
 for(const s of [-1,1]){
   lente(h,[s*.107,1.86,.59],.057);
   const perna=junta(c,"coxa:"+s,[s*.22,.77,-.18]);bancadaMob(perna).galho(ferro,[[s*.22,.77,-.18,.096],[s*.25,.49,s*.16,.051]]);
   const joelho=junta(perna,"joelho:"+s,[s*.25,.49,s*.16]);bancadaMob(joelho).galho(ferro,[[s*.25,.49,s*.16,.058],[s*.29,.11,s*.19,.05]]);
   bancadaMob(junta(joelho,"pe:"+s,[s*.29,.103,s*.19])).folha(esmalte,[s*.29,.103,s*.19],[s*.29,.047,s*.19+.21],[s*.31,.024,s*.19+.35],.143,cobre);
   const asa=bancadaMob(junta(c,"asa:"+s,[s*.29,1.10,.03]));for(let j=0;j<6;j++)asa.folha(j%2?ferro:esmalte,[s*.29,1.10,.03-j*.082],[s*.49,.99,-.21-j*.044],[s*(.59-j*.03),.81,-.69-j*.042],.113,cobre);
 }
}

export function jacare(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="forja:jacare:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.38,-.17]),m=bancadaMob(c);m.ovo(esmalte,[0,.38,-.17],[.54,.354,.74]);
 const cab=junta(c,"cabeca",[0,.367,.32]),h=bancadaMob(cab);h.ovo(ferro,[0,.407,.70],[.39,.183,.526]);
 const mand=bancadaMob(junta(cab,"mandibula",[0,.32,.34]));mand.ovo(ferro,[0,.269,.72],[.36,.092,.48]);
 bancadaMob(junta(c,"cauda",[0,.37,-.58])).galho(esmalte,[[0,.37,-.58,.314],[-.11,.26,-.98,.229],[-.44,.17,-1.41,.137],[-.79,.12,-1.73,.023]],10);
 for(let i=0;i<6;i++){const w=.42-i*.039,z=.48-i*.225,p=bancadaMob(junta(c,"comporta:"+i,[0,.68-i*.039,z-.082]));placa(p,[0,.68-i*.039,z],[w*2,.107,.18],i%2?cobre:ferro,-.17);tubo(p,[0,.741-i*.039,z-.082],.046,w*1.85,esmalte,0,Math.PI/2);}
 for(const s of [-1,1]){
   lente(h,[s*.25,.537,.738],.067);
   for(let i=0;i<6;i++){const x=s*(.27-i*.022),z=.72+i*.074;h.galho(louca,[[x,.357,z,.037],[x,.251,z+.02,.008]],6);mand.galho(louca,[[x*.9,.267,z+.038,.031],[x*.9,.345,z+.056,.008]],6);}
   for(const z of [-.50,.35]){const n=s+":"+z,perna=junta(c,"perna:"+n,[s*.37,.36,z]);bancadaMob(perna).galho(ferro,[[s*.37,.36,z,.137],[s*.60,.234,z-.09,.107]]);const joelho=junta(perna,"joelho:"+n,[s*.60,.234,z-.09]);bancadaMob(joelho).galho(ferro,[[s*.60,.234,z-.09,.107],[s*.72,.094,z+.146,.066]]);bancadaMob(junta(joelho,"pe:"+n,[s*.71,.094,z+.146])).ovo(esmalte,[s*.71,.074,z+.20],[.133,.074,.205]);}
 }
}
