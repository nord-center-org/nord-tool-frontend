import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {ardosia,borda,drusa,escuro,lilas,prisma,rocha} from "./mobsPicosVidro.ts";
export function ponte(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="picos:ponte:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,0,0]),m=bancadaMob(c);m.galho(escuro,[[-1.186,.88,.02,.244],[-.855,1.31,-.019,.228],[-.36,1.52,-.076,.235],[.28,1.47,-.04,.225],[.77,1.18,.056,.224],[1.14,.78,.11,.227]],11).name="picos:ponte:arco";
 for(const s of [-1,1]){
   const lado=junta(c,"lado:"+s,[s*.87,.935,.034]),a=bancadaMob(lado);a.rocha(rocha,[s*.87,.935,.034],[.499,.491,.546],s*.27);
   for(let j=0;j<4;j++)prisma(a,[s*(.47+.193*j),1.48-.067*j,-.14+j*.055],[.146,.64-.08*j,.132],.41,s*(.51+j*.14),j*.35);
   for(const z of [-.33,.329]){const n=s+":"+z,perna=junta(lado,"perna:"+n,[s*.86,.81,z]);bancadaMob(perna).galho(ardosia,[[s*.86,.81,z,.17],[s*(1.19+.07*z),.54,z-.10,.155]]);const j=junta(perna,"joelho:"+n,[s*(1.19+.07*z),.54,z-.10]);bancadaMob(j).galho(ardosia,[[s*(1.19+.07*z),.54,z-.10,.155],[s*(1.26+.18*z),.123,z+.15,.091]],9);bancadaMob(junta(j,"pe:"+n,[s*(1.26+.18*z),.123,z+.15])).rocha(escuro,[s*(1.28+.18*z),.112,z+.21],[.19,.117,.243],s*z);}
   drusa(a,[s*.874,1.20,.43],1.27);a.olho(s*.967,.967,.534,.098,"#bef5f1");
 }
 for(let j=0;j<4;j++){const p:[number,number,number]=[(j-1.5)*.145,1.34+.09*Math.cos(j),.19];bancadaMob(junta(c,"gema:"+j,p)).gema(lilas,p,[.047,.074,.031]);}
}

export function senhor(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="picos:senhor:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.82,-.16]),m=bancadaMob(c);m.ovo(escuro,[0,.82,-.16],[.706,.626,.945]);const cauda=junta(c,"cauda",[0,.77,-.66]),ca=bancadaMob(cauda);ca.galho(ardosia,[[0,.77,-.66,.417],[.17,.54,-1.05,.357],[.542,.35,-1.51,.215],[.89,.30,-1.78,.114],[1.18,.47,-1.91,.038]],13);drusa(ca,[.57,.49,-1.48],.91);
 const pesc=junta(c,"pescoco",[0,.97,.31]);bancadaMob(pesc).galho(rocha,[[0,.97,.31,.48],[0,1.36,.47,.396],[0,1.72,.588,.355],[0,1.86,.825,.28]],13);const cab=junta(pesc,"cabeca",[0,1.78,.89]),h=bancadaMob(cab);h.ovo(escuro,[0,1.78,.89],[.421,.29,.426]);const mand=bancadaMob(junta(cab,"mandibula",[0,1.625,.89]));mand.ovo(ardosia,[0,1.625,1.103],[.367,.159,.295]);
 for(const s of [-1,1]){
   h.olho(s*.234,1.841,1.185,.076,"#e7dbfe");prisma(h,[s*.29,2.015,.682],[.141,.521,.128],-.72,-s*.44,s*.25);for(let j=0;j<4;j++)h.galho(borda,[[s*(.24-j*.034),1.674,1.114+j*.056,.036],[s*(.24-j*.034),1.572,1.136+j*.056,.008]],6);
   for(const z of [-.62,.335]){const n=s+":"+z,perna=junta(c,"perna:"+n,[s*.37,.91,z]);bancadaMob(perna).galho(ardosia,[[s*.37,.91,z,.216],[s*.686,.61,z-.021,.196]]);const j=junta(perna,"joelho:"+n,[s*.686,.61,z-.021]);bancadaMob(j).galho(ardosia,[[s*.686,.61,z-.021,.196],[s*.803,.229,z+.235,.13]],9);const pe=bancadaMob(junta(j,"pe:"+n,[s*.803,.229,z+.235]));pe.rocha(escuro,[s*.807,.149,z+.285],[.213,.159,.290],s*.11);for(let i=0;i<3;i++)prisma(pe,[s*(.651+i*.13),.084,z+.52-i*.057],[.049,.175,.048],1.01,0,i*.33);}
   for(let j=0;j<5;j++){const p:[number,number,number]=[s*(.28+j*.025),1.36-j*.087,.43-j*.328];prisma(bancadaMob(junta(c,"lateral:"+s+":"+j,p)),p,[.113,.46+j*.068,.123],-.27,-s*.51,j*.353);}drusa(m,[s*.509,.951,.376],1.43);
 }
 for(let j=0;j<7;j++){const z=.37-j*.257,y=1.66-j*.074,p:[number,number,number]=[0,y,z];prisma(bancadaMob(junta(c,"espigao:"+j,p)),p,[.20-j*.014,.72-j*.040,.183-j*.013],-.22-j*.052,.053*Math.sin(j),j*.234);}
}
