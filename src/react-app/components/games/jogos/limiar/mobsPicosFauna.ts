import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {ardosia,borda,bruma,drusa,escuro,lilas,prisma,rocha} from "./mobsPicosVidro.ts";
export function pica(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="picos:pica:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.60,-.17]),m=bancadaMob(c);m.ovo(ardosia,[0,.60,-.17],[.235,.369,.285],-.36);m.ovo(borda,[0,.77,.246],[.149,.192,.108]);
 const h=bancadaMob(junta(c,"cabeca",[0,.82,.13]));h.ovo(escuro,[0,.93,.137],[.195,.199,.197]);h.galho(bruma,[[0,.925,.288,.087],[0,.913,.481,.066],[0,.872,.689,.012]],7);
 for(const s of [-1,1]){
   h.olho(s*.094,.975,.276,.042,"#eae1ad");
   const perna=junta(c,"perna:"+s,[s*.104,.393,-.08]);bancadaMob(perna).galho(escuro,[[s*.104,.393,-.08,.051],[s*.166,.165,.14,.037]]);
   const joelho=junta(perna,"joelho:"+s,[s*.166,.165,.14]);bancadaMob(joelho).galho(escuro,[[s*.166,.165,.14,.04],[s*.164,.049,.229,.023]]);
   const pe=bancadaMob(junta(joelho,"pe:"+s,[s*.164,.049,.229]));for(const j of [-1,0,1])pe.galho(rocha,[[s*.16,.052,.215,.034],[s*.16+j*.084,.021,.344,.010]],6);
   const asa=bancadaMob(junta(c,"asa:"+s,[s*.177,.725,.049]));for(let i=0;i<5;i++)asa.folha(i%2?bruma:ardosia,[s*.177,.725,.049-i*.055],[s*.303,.598,-.241],[s*(.247-i*.011),.279-i*.028,-.507-i*.033],.088,escuro);
 }
 prisma(bancadaMob(junta(c,"cauda",[0,.47,-.31])),[0,.378,-.434],[.126,.53,.069],.65,.052);
}

export function pula(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="picos:pula:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.53,-.08]),m=bancadaMob(c);m.ovo(lilas,[0,.53,-.08],[.353,.192,.57],-.28);const h=junta(c,"cabeca",[0,.604,.385]),b=bancadaMob(h);b.ovo(ardosia,[0,.604,.385],[.233,.164,.243]);
 for(const s of [-1,1]){
   b.olho(s*.145,.662,.542,.052,"#ecc8ea");
   const coxa=junta(c,"coxa:"+s,[s*.23,.51,-.23]),a=bancadaMob(coxa);a.galho(escuro,[[s*.23,.51,-.23,.109],[s*.60,.59,-.44,.095]]);
   const j=junta(coxa,"joelho:"+s,[s*.60,.59,-.44]);bancadaMob(j).galho(escuro,[[s*.60,.59,-.44,.095],[s*.42,.154,-.62,.067]]);bancadaMob(junta(j,"pe:"+s,[s*.42,.154,-.62])).galho(escuro,[[s*.42,.154,-.62,.067],[s*.57,.026,-.34,.022]],8);
   bancadaMob(junta(c,"braco:"+s,[s*.20,.55,.12])).galho(bruma,[[s*.20,.55,.12,.065],[s*.344,.34,.30,.045],[s*.393,.033,.38,.019]],6);
   bancadaMob(junta(h,"antena:"+s,[s*.113,.688,.489])).galho(ardosia,[[s*.113,.688,.489,.024],[s*.30,.846,.653,.014],[s*.46,.895,.778,.005]],5);
   prisma(bancadaMob(junta(c,"placa:"+s,[s*.19,.595,-.21])),[s*.19,.595,-.21],[.15,.46,.092],1.05,s*.34,.12*s);
 }
}

export function peixe(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="picos:peixe:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.98,.19]),m=bancadaMob(c);m.ovo(ardosia,[0,.98,.19],[.255,.346,.57],-.05);m.ovo(bruma,[0,.98,.49],[.239,.239,.278]);
 const cauda=junta(c,"cauda",[0,.94,-.24]);bancadaMob(cauda).galho(escuro,[[0,.94,-.24,.172],[.053,.925,-.54,.127],[.115,.971,-.74,.063]],10);
 for(const s of [-1,1]){
   m.olho(s*.157,1.026,.632,.071,"#b5f2ef");
   bancadaMob(junta(c,"nadadeira:"+s,[s*.172,.95,.16])).folha(lilas,[s*.172,.95,.16],[s*.56,.89,-.09],[s*.54,.73,-.43],.145,escuro);
   bancadaMob(junta(cauda,"bifurcacao:"+s,[.115,.971,-.74])).folha(bruma,[.115,.971,-.74],[.154,1+s*.271,-.97],[.198,1+s*.395,-1.19],.141,borda);
 }
 prisma(bancadaMob(junta(c,"dorso",[0,1.27,.062])),[0,1.27,.062],[.063,.43,.158],-.41,.12,.43);
}

export function ibex(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="picos:ibex:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.84,-.18]),m=bancadaMob(c);m.ovo(ardosia,[0,.84,-.18],[.37,.46,.70]);const pesc=junta(c,"pescoco",[0,.92,.25]);bancadaMob(pesc).galho(escuro,[[0,.92,.25,.27],[0,1.16,.48,.23],[0,1.37,.59,.184]]);
 const cab=junta(pesc,"cabeca",[0,1.37,.59]),h=bancadaMob(cab);h.ovo(rocha,[0,1.34,.669],[.213,.244,.29],.29);
 for(const s of [-1,1]){
   const caminho=[] as [number,number,number,number][];for(let i=0;i<11;i++){const t=i/10,a=5.3*t+.47;caminho.push([s*(.12+t*.26),1.48+.28*Math.sin(a)+t*.46,.61+.30*Math.cos(a)-t*.68,.112*(1-t)+.010]);}
   h.galho(escuro,caminho,8);for(let j=1;j<8;j+=2){const [x,y,z,r]=caminho[j];prisma(h,[x,y,z],[r*.93,.126,r*.94],.23*j,s*.22,j*.17);}
   h.olho(s*.127,1.402,.859,.052,"#ffdcc0");bancadaMob(junta(cab,"orelha:"+s,[s*.14,1.36,.61])).folha(ardosia,[s*.14,1.36,.61],[s*.38,1.33,.63],[s*.39,1.29,.51],.083,escuro);
   for(const z of [-.62,.18]){const n=s+":"+z,perna=junta(c,"coxa:"+n,[s*.208,.78,z]);bancadaMob(perna).galho(ardosia,[[s*.208,.78,z,.113],[s*.302,.43,z-.063,.089]]);const j=junta(perna,"joelho:"+n,[s*.302,.43,z-.063]);bancadaMob(j).galho(ardosia,[[s*.302,.43,z-.063,.089],[s*.266,.121,z+.064,.056]]);bancadaMob(junta(j,"casco:"+n,[s*.266,.121,z+.064])).ovo(escuro,[s*.266,.073,z+.11],[.091,.073,.151]);}
 }
 drusa(m,[0,1.19,-.42],.90);
}

export function tatuPrisma(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="picos:tatu:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.377,-.11]),m=bancadaMob(c);m.ovo(escuro,[0,.377,-.11],[.456,.367,.69]);const h=bancadaMob(junta(c,"cabeca",[0,.329,.49]));h.ovo(ardosia,[0,.329,.49],[.273,.232,.421]);
 for(let i=0;i<6;i++)for(let j=-2;j<=2;j++){const a=j*.41,x=Math.sin(a)*(.476-i*.025),p:[number,number,number]=[x,.359+Math.cos(a)*(.371-i*.020),.37-i*.21];prisma(bancadaMob(junta(c,"placa:"+i+":"+j,p)),p,[.108,.239,.081],1.19,-a,i*.27,6);}
 for(const s of [-1,1]){
   h.olho(s*.154,.344,.776,.043,"#ebcbdb");
   for(const z of [-.44,.28]){const n=s+":"+z,perna=junta(c,"perna:"+n,[s*.33,.35,z]);bancadaMob(perna).galho(ardosia,[[s*.33,.35,z,.104],[s*.53,.18,z-.09,.085]]);const j=junta(perna,"joelho:"+n,[s*.53,.18,z-.09]);bancadaMob(j).galho(ardosia,[[s*.53,.18,z-.09,.085],[s*.57,.07,z+.11,.053]]);bancadaMob(junta(j,"pe:"+n,[s*.57,.07,z+.11])).ovo(rocha,[s*.57,.063,z+.166],[.101,.063,.169]);}
 }
 bancadaMob(junta(c,"cauda",[0,.315,-.63])).galho(ardosia,[[0,.315,-.63,.146],[.13,.184,-.96,.108],[.39,.075,-1.27,.022]]);
}
