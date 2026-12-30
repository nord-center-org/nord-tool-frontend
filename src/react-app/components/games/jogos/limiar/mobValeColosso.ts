import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";

export function colossoDoLeitoAntigo(g:T.Group){const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="vale:colosso:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(g,"corpo",[0,1.45,0]),m=bancadaMob(c),h=artic(c,"cabeca",[.017,1.66,.90]),hm=bancadaMob(h),trunk=artic(h,"tromba",[.018,1.445,1.463]),tm=bancadaMob(trunk);
  const osso="#c7ad8a", poro="#a38974", areia="#d1b798", pedra="#8f6d59", veio="#79524d", escuro="#45333d", luz="#e29f6f";
  type V=[number,number,number];
  m.rocha(veio,[0,1.653,-.15],[.306,.329,.91],.14);
  m.galho(poro,[[0,1.211,.89,.100],[.025,1.117,.518,.092],[-.017,1.186,.073,.077],[-.071,1.249,-.441,.067]],10);
  m.galho(poro,[[.045,1.744,1.02,.215],[.003,1.985,.498,.201],[-.064,2.118,-.113,.157],[-.117,2.015,-.712,.127],[-.059,1.729,-1.093,.100]],12);
  for(let i=0;i<8;i++){
    const t=i/7, z=.77-t*1.59,y=1.982+.173*Math.sin(Math.PI*t);
    m.rocha(i%2?poro:osso,[-.103*Math.sin(t*Math.PI),y,z],[.187-.038*t,.134,.128],.11*i);
    m.galho(i%2?poro:areia,[[.012,y-.034,z,.058],[-.053,y+.17,z-.079,.048],[-.087,y+.253-.077*t,z-.162,.024]],7);
  }
  m.rocha(pedra,[.032,1.45,-.91],[.619,.465,.405],.25);
  bancadaMob(artic(c,"cauda",[0,1.638,-1.120])).galho(poro,[[0,1.638,-1.120,.103],[-.106,1.376,-1.243,.078],[-.225,1.166,-1.342,.056],[-.376,1.043,-1.402,.036]],8);
  hm.rocha(osso,[.017,1.665,.944],[.517,.516,.462],.32);
  hm.rocha(areia,[.049,1.731,1.241],[.44,.396,.414],-.24);
  hm.ovo(poro,[.041,1.449,1.384],[.289,.248,.255],-.32);
  hm.ovo(escuro,[.050,1.554,1.572],[.147,.120,.078],-.20);
  tm.galho(poro,[[.018,1.445,1.463,.123],[.051,1.182,1.591,.113],[.089,.912,1.647,.093],[.237,.735,1.677,.070],[.376,.721,1.732,.041]],11);
  for(let j=0;j<4;j++){
    const y=1.415-j*.114,x=.017+.025*j,z=1.58+j*.028;
    tm.galho(areia,[[x-.107,y-.035,z-.055,.022],[x-.030,y,z+.015,.035],[x+.086,y-.027,z-.021,.021]],7);
  }
  const bloco=new T.IcosahedronGeometry(1,1);
  for(const s of [-1,1]){
    const pp=(x:number,y:number,z:number):V=>[s*x,y,z];
    for(let k=0;k<6;k++){
      const u=k/5,z=.620-u*1.274,w=.551+.144*Math.sin(Math.PI*u),y=1.964+.089*Math.sin(u*2.1);
      const rm=bancadaMob(artic(c,"costela:"+s+":"+k,pp(.12,y,z)));rm.galho(k%2?osso:areia,[[...pp(.12,y,z),.075],[...pp(w*.73,y-.105,z+.03),.073],[...pp(w,y-.411,z+.152),.068],[...pp(w*.86,y-.657,z+.244),.053],[...pp(w*.24,y-.753,z+.246),.040]],11);
      rm.galho(veio,[[...pp(w*.67,y-.111,z+.051),.018],[...pp(w*.96,y-.304,z+.139),.022],[...pp(w*.97,y-.463,z+.212),.015]],6);
    }
    const f=artic(c,"coxa:"+s+":0",pp(.437,1.461,.467)),fm=bancadaMob(f);fm.rocha(osso,pp(.546,1.52,.501),[.245,.337,.227],s*.31);
    const fk=pp(.554,.994,.416);fm.galho(poro,[[...pp(.437,1.461,.467),.165],[...fk,.147]],12);const fl=bancadaMob(artic(f,"canela:"+s+":0",fk));fl.ovo(poro,fk,[.148,.150,.148]);fl.galho(poro,[[...fk,.147],[...pp(.583,.531,.535),.109],[...pp(.631,.129,.611),.106]],12);
    const r=artic(c,"coxa:"+s+":1",pp(.479,1.309,-.929)),rm=bancadaMob(r),rk=pp(.612,.876,-.758);rm.galho(poro,[[...pp(.479,1.309,-.929),.189],[...rk,.149]],12);const rl=bancadaMob(artic(r,"canela:"+s+":1",rk));rl.ovo(poro,rk,[.15,.15,.15]);rl.galho(poro,[[...rk,.149],[...pp(.636,.44,-.896),.116],[...pp(.663,.13,-.791),.105]],12);
    for(const [x,z] of [[.631,.613],[.661,-.793]]){
      const foot=z>0?fl:rl;foot.ovo(pedra,[s*x,.104,z+.076],[.167,.104,.190]);
      for(let j=-1;j<=1;j++)foot.ovo(areia,[s*x+j*.103,.058,z+.206],[.047,.058,.073]);
    }
    const olhoX=.043+s*.278;
    hm.ovo(escuro,[olhoX,1.746,1.502],[.114,.128,.061],-.12);
    hm.ovo(luz,[olhoX+s*.015,1.733,1.550],[.050,.055,.023],0,true).name="vale:colosso:olho:"+s;
    hm.galho(poro,[[.040+s*.148,1.791,1.536,.057],[.042+s*.237,1.868,1.497,.058],[.042+s*.342,1.87,1.397,.066],[.04+s*.426,1.736,1.347,.037]],10);
    hm.malha(bloco,s===1?pedra:poro,[.049+s*.341,1.829,1.188]).scale.set(.144,.231,.16);
    hm.galho(areia,[[...pp(.253,1.426,1.397),.115],[...pp(.372,1.237,1.586),.096],[...pp(.540,1.168,1.776),.086],[...pp(.690,1.193,1.958),.058],[...pp(.797,1.337,2.059),.036],[...pp(.815,1.509,2.004),.011]],13);
    hm.galho(poro,[[...pp(.262,1.385,1.478),.084],[...pp(.329,1.320,1.539),.077],[...pp(.363,1.246,1.576),.061]],10);
  }
  hm.galho(veio,[[.146,2.127,1.178,.016],[.065,2.051,1.349,.021],[.119,1.959,1.438,.017],[.077,1.891,1.545,.012]],7);
}
