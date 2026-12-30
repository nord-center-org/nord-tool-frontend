import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";

export function golemDaCaixaToracica(g:T.Group){const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="vale:golem:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(g,"corpo",[0,.83,0]),m=bancadaMob(c),h=artic(c,"cabeca",[.06,1.49,.08]),hm=bancadaMob(h);
  const estrutura="#70574d", areia="#a58367", osso="#d2b998", fosco="#ad8e72", cinza="#56424a";
  const p:(x:number,y:number,z:number)=>[number,number,number]=(x,y,z)=>[x,y,z];
  m.rocha(estrutura,[.028,.748,-.055],[.30,.231,.188],.08);
  m.galho(estrutura,[[.012,.727,-.105,.124],[.001,.968,-.143,.132],[.009,1.265,-.173,.155],[.038,1.538,-.118,.138],[.077,1.747,-.048,.128]],12);
  for(let j=0;j<7;j++){
    const y=.857+.117*j, z=-.242+.016*j;
    m.rocha(j%2?areia:fosco,[0,y,z],[.156,.059,.124],.05*j);
  }
  for(const s of [-1,1]){
    const x=s*(s===1?.336:.278);
    const l=artic(c,"coxa:"+s,[s*.125,.778,-.067]),lm=bancadaMob(l);lm.galho(estrutura,[[s*.125,.778,-.067,.133],[x,.55,.073,.113]],11);const lm2=bancadaMob(artic(l,"canela:"+s,[x,.55,.073]));lm2.galho(estrutura,[[x,.55,.073,.113],[x+s*.007,.30,-.029,.084],[x+s*.039,.122,.013,.085]],11);
    lm2.rocha(fosco,[x,.364,.078],[.119,.138,.12],.25*s);
    lm2.ovo(estrutura,[x+s*.041,.094,.106],[.132,.094,.211],s*.11);
    for(let i=0;i<3;i++)lm2.ovo(osso,[x+s*.04+(i-1)*.077,.047,.255],[.047,.047,.067]);
    for(let i=0;i<5;i++){
      const u=i/4, y=.94+i*.124, w=.337+u*.15,z=.031+.057*u;
      bancadaMob(artic(c,"costela:"+s+":"+i,[s*.055,y+.014,-.159])).galho(i%2?fosco:osso,[[s*.055,y+.014,-.159,.047],[s*w*.70,y+.036,-.089,.048],[s*w,y-.020,z,.043],[s*w*.80,y-.096,z+.167,.041],[s*.078,y-.073,z+.208,.032]],10);
    }
    const y=s===1?1.462:1.535, e=s===1?.903:.854, frente=s===1?.25:.007;
    const arm=artic(c,"braco:"+s,[s*.421,y,-.04]),am=bancadaMob(arm);am.rocha(areia,[s*.474,y,-.012],[.234,.223,.236],s*.20);
    const k:[number,number,number]=[s*.673,y-.227,frente*.4];am.galho(estrutura,[[s*.421,y,-.04,.147],[...k,.114]],12);const fm=bancadaMob(artic(arm,"antebraco:"+s,k));fm.ovo(estrutura,k,[.114,.115,.114]);fm.galho(estrutura,[[...k,.114],[e*s,y-.51,frente,.093],[e*s+s*.037,y-.698,frente+.099,.092]],12);
    fm.rocha(fosco,[e*s+s*.021,y-.570,frente+.043],[.135,.181,.155],-s*.21);
    fm.ovo(estrutura,[e*s+s*.019,y-.755,frente+.111],[.113,.18,.111],.21);
    for(let i=-1;i<=1;i++) {
      fm.galho(osso,[[e*s+(i*.069),y-.771,frente+.169,.044],[e*s+(i*.081),y-.913,frente+.201,.034],[e*s+(i*.082),y-.951,frente+.255,.025]],8);
    }
    am.galho(osso,[[s*.207,1.532,.044,.037],[s*.393,y+.12,.216,.056],[s*.569,y+.08,.179,.059],[s*.654,y+.003,.084,.043]],9);
  }
  m.galho(fosco,[[.014,.871,.237,.073],[.012,1.093,.283,.062],[.021,1.273,.312,.056],[.035,1.446,.257,.07]],10);
  hm.rocha(estrutura,[.060,1.650,.138],[.201,.215,.161],-.18);
  hm.rocha(osso,[.058,1.687,.218],[.164,.156,.122],.10);
  hm.ovo(cinza,[.058,1.671,.317],[.125,.085,.037],-.12);
  hm.gema("#dc986e",[.053,1.677,.351],[.061,.042,.024]).name="vale:golem:olho";
  for(const s of [-1,1]){
    hm.galho(fosco,[[...p(.048+s*.143,1.63,.296),.032],[...p(.042+s*.097,1.562,.344),.029],[...p(.041+s*.042,1.541,.343),.020]],8);
  }
  const bruto=new T.IcosahedronGeometry(1,0);
  for(let j=0;j<5;j++){
    const b=m.malha(bruto,j%2?areia:fosco,[-.408+.072*j,1.678+.039*Math.sin(j),-.087-.026*j]);b.scale.set(.078,.06,.079);
  }
}
