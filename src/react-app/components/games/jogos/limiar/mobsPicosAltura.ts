import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {ardosia,borda,bruma,drusa,escuro,lilas,painel,prisma,rocha} from "./mobsPicosVidro.ts";
export function aranha(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="picos:aranha:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.70,-.23]),m=bancadaMob(c);m.ovo(rocha,[0,.70,-.23],[.435,.335,.56]);const h=bancadaMob(junta(c,"cabeca",[0,.695,.335]));h.ovo(escuro,[0,.695,.335],[.291,.242,.268]);
 for(const s of [-1,1]){for(let j=0;j<3;j++){const z=.39-j*.32,x=.70+j*.10,n=s+":"+j,k:[number,number,number]=[s*x,.91-j*.10,z+.234-j*.16];const perna=junta(c,"perna:"+n,[s*.27,.74,z]);bancadaMob(perna).galho(escuro,[[s*.27,.74,z,.106],[...k,.098]],8);const joelho=junta(perna,"joelho:"+n,k),a=bancadaMob(joelho);prisma(a,k,[.122,.225,.088],.34,s*.49,j*.44);a.galho(escuro,[[...k,.098],[s*(x+.25),.51-j*.067,z+.21,.056],[s*(x+.37),.031,z+.45-j*.209,.019]],8);}for(let i=0;i<3;i++)h.olho(s*(.042+i*.069),.744-i*.026,.559-i*.018,.038-i*.003,"#e6b8ec");}
 drusa(m,[.09,1.026,-.19],1.25);
}

export function espelhos(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="picos:espelhos:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.13,.032]),m=bancadaMob(c);m.rocha(escuro,[0,1.13,.032],[.364,.423,.313],.27);m.gema("#b9defb",[0,1.16,.346],[.149,.170,.073]).name="picos:espelhos:nucleo";
 for(let i=0;i<3;i++){const a=2*Math.PI*i/3+.40,x=.62*Math.cos(a),y=1.22+.61*Math.sin(a),braco=junta(c,"braco:"+i,[x*.44,1.16+(y-1.16)*.40,-.064]),b=bancadaMob(braco);b.galho(bruma,[[x*.44,1.16+(y-1.16)*.40,-.064,.048],[x*.85,1.16+(y-1.16)*.81,.053,.038],[x,y,.166,.024]]);prisma(b,[x*.77,1.15+(y-1.15)*.77,-.010],[.082,.325,.096],.3,a-.5,i*.27);
   const p=bancadaMob(junta(braco,"painel:"+i,[x,y,.194]));painel(p,[x,y,.194],.264,.565,-.21*Math.sin(a),a-Math.PI/2);p.ovo(rocha,[x,y,.243],[.096,.084,.071]);p.gema("#a9c9f6",[x,y,.296],[.053,.061,.024]);}
}

export function grifo(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="picos:grifo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.83,-.22]),m=bancadaMob(c);m.ovo(ardosia,[0,.83,-.22],[.455,.392,.68]);bancadaMob(junta(c,"cauda",[0,.77,-.67])).galho(escuro,[[0,.77,-.67,.143],[.20,.67,-1.01,.122],[.51,.51,-1.26,.051],[.72,.58,-1.28,.018]]);
 const pes=junta(c,"pescoco",[0,.97,.23]);bancadaMob(pes).galho(ardosia,[[0,.97,.23,.262],[0,1.32,.367,.242],[0,1.55,.492,.187]]);const h=bancadaMob(junta(pes,"cabeca",[0,1.55,.492]));h.ovo(rocha,[0,1.57,.493],[.249,.241,.298]);h.galho(borda,[[0,1.561,.671,.094],[0,1.497,.827,.073],[0,1.382,.86,.014]],7);drusa(h,[0,1.76,.47],.8);
 for(const s of [-1,1]){
   h.olho(s*.143,1.607,.688,.058,"#ffdc97");const asa=junta(c,"asa:"+s,[s*.24,1.20,-.20]),a=bancadaMob(asa);a.galho(rocha,[[s*.24,1.20,-.20,.12],[s*.51,1.49,-.20,.12],[s*.87,1.13,-.20,.07]],8);
   for(let i=0;i<7;i++){const x=.24+i*.105,y=1.20+Math.sin(i*.57)*.30;bancadaMob(junta(asa,"pena:"+s+":"+i,[s*x,y,-.20])).folha(i%2?bruma:rocha,[s*x,y,-.20],[s*(x+.23),y+.21,-.34],[s*(x+.43),y-.08,-.77-i*.063],.141,borda);}
   for(const z of [-.54,.248]){const n=s+":"+z,perna=junta(c,"perna:"+n,[s*.247,.731,z]);bancadaMob(perna).galho(escuro,[[s*.247,.731,z,.159],[s*.338,.44,z-.105,.116]]);const j=junta(perna,"joelho:"+n,[s*.338,.44,z-.105]);bancadaMob(j).galho(escuro,[[s*.338,.44,z-.105,.116],[s*.351,.115,z+.086,.076]]);const pe=bancadaMob(junta(j,"pe:"+n,[s*.351,.115,z+.086]));pe.ovo(escuro,[s*.351,.095,z+.11],[.146,.096,.135]);for(let i=0;i<3;i++)pe.ovo(rocha,[s*(.263+i*.079),.076,z+.20],[.052,.076,.16]);}
 }
}

export function costureira(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="picos:costureira:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.14,.008]),m=bancadaMob(c);m.ovo(escuro,[0,1.14,.008],[.278,.463,.251]);m.ovo(ardosia,[0,1.50,.138],[.208,.227,.195]);
 for(const s of [-1,1]){m.olho(s*.074,1.537,.312,.044,"#d8b9ff");
   for(let i=0;i<5;i++){const x=s*(.40+i*.14),y=1.47+i*.084,b=bancadaMob(junta(c,"fita:"+s+":"+i,[s*.166,1.34-i*.089,.065]));b.folha(i%2?lilas:bruma,[s*.166,1.34-i*.089,.065],[x,y-.17,-.29],[x+s*.21,y,-.48-i*.045],.052,borda);prisma(b,[x+s*.21,y,-.48-i*.045],[.058,.19,.053],-.37,s*.40,i*.2).name="picos:costureira:cristal:"+s+":"+i;}
   bancadaMob(junta(c,"manga:"+s,[s*.111,1.00,.051])).folha(ardosia,[s*.111,1.00,.051],[s*.49,.805,-.11],[s*.59,.509,-.37],.119,lilas);
 }
 prisma(m,[0,.820,.13],[.114,.55,.095],.42,.021);
}
