import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {anel,basalto,bloco,brasa,carvao,fiada,fita,linho,poeira,telha} from "./mobsCinzaMateriais.ts";
export function incensario(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="cinza:incensario:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.845,.08]),m=bancadaMob(c);m.ovo(telha,[0,.876,.045],[.46,.36,.43]);m.ovo(carvao,[0,1.125,.045],[.359,.09,.338]);anel(m,[0,1.13,.045],.396,.048,basalto,Math.PI/2);m.ovo(brasa,[0,1.128,.045],[.281,.078,.265],0,true);
 for(let i=0;i<3;i++){const a=i*2*Math.PI/3+.3,x=.37*Math.cos(a),z=.04+.37*Math.sin(a);m.galho(basalto,[[x,.979,z,.058],[x*1.39,1.36,z*1.26,.044],[x*.72,1.733,z*.63,.038],[0,1.845,.08,.036]]);for(let j=0;j<3;j++)anel(bancadaMob(junta(c,"argola:"+i+":"+j,[x*(.76+j*.06),.763+j*.109,z])),[x*(.76+j*.06),.763+j*.109,z],.047,.019,linho,.40,i);}
 for(let j=0;j<6;j++)m.rocha(carvao,[.24*Math.cos(j*1.7),1.175,.24*Math.sin(j*1.7)],[.066,.08,.076],j);
 m.ovo(basalto,[0,1.875,.08],[.12,.118,.105]);anel(m,[0,1.980,.108],.092,.027,linho);
}

export function guarda(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="cinza:guarda:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.162,.017]),m=bancadaMob(c);m.ovo(basalto,[0,1.162,.017],[.369,.468,.28]);const h=bancadaMob(junta(c,"cabeca",[0,1.49,.064]));h.ovo(carvao,[0,1.682,.064],[.225,.268,.231]);bloco(h,[0,1.64,.262],[.367,.131,.078],telha,-.09);
 for(const s of [-1,1]){h.olho(s*.077,1.656,.302,.036,brasa);const perna=junta(c,"coxa:"+s,[s*.222,1.045,-.051]);bancadaMob(perna).galho(basalto,[[s*.222,1.045,-.051,.153],[s*.297,.55,s*.12,.113]]);const j=junta(perna,"joelho:"+s,[s*.297,.55,s*.12]);bancadaMob(j).galho(basalto,[[s*.297,.55,s*.12,.113],[s*.315,.159,s*.17,.108]]);bloco(bancadaMob(junta(j,"pe:"+s,[s*.315,.159,s*.17])),[s*.315,.103,s*.17+.116],[.243,.203,.382],carvao);
   fita(bancadaMob(junta(c,"manto:"+s,[s*.269,1.462,-.10])),s<0?telha:linho,[s*.269,1.462,-.10],[s*.538,1.14,-.24],[s*.492,.611,-.334],.143,s+2);}
 const br=junta(c,"braco:1",[.29,1.45,.01]);bancadaMob(br).galho(carvao,[[.29,1.45,.01,.118],[.53,1.111,.138,.104]]);const cot=junta(br,"cotovelo:1",[.53,1.111,.138]);bancadaMob(cot).galho(carvao,[[.53,1.111,.138,.104],[.54,.801,.235,.078]]);const punho=bancadaMob(junta(cot,"punho:1",[.54,.801,.235]));punho.ovo(basalto,[.54,.801,.235],[.10,.10,.10]);punho.galho(linho,[[.57,1.616,.24,.043],[.57,.819,.256,.048],[.58,.104,.262,.018]],7);punho.rocha(basalto,[.573,1.755,.252],[.103,.164,.092],.53);
 const es=junta(c,"braco:-1",[-.29,1.45,.01]);bancadaMob(es).galho(carvao,[[-.29,1.45,.01,.12],[-.46,1.16,.17,.105]]);const ce=junta(es,"cotovelo:-1",[-.46,1.16,.17]);bancadaMob(ce).galho(carvao,[[-.46,1.16,.17,.105],[-.41,1.01,.34,.09]]);
 const x=-.41,y=1.01,z=.44,esc=bancadaMob(junta(ce,"escudo",[x,y,z]));bloco(esc,[x,y-.015,z],[.55,.66,.137],carvao);for(let i=0;i<9;i++){const a=i*Math.PI/8;bloco(esc,[x+.302*Math.cos(a),y+.114+.292*Math.sin(a),z+.035],[.163,.145,.191],poeira,a-Math.PI/2);}for(const s of [-1,1])for(let i=0;i<3;i++)bloco(esc,[x+s*.29,.68+i*.15,z+.026],[.155,.142,.180],i%2?poeira:basalto);
}

export function mariposa(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="cinza:mariposa:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.957,.053]),m=bancadaMob(c);m.ovo(carvao,[0,.957,.053],[.159,.363,.176]);m.ovo(telha,[0,1.238,.134],[.17,.144,.171]);
 for(const s of [-1,1]){m.olho(s*.071,1.25,.270,.043,"#f2c0dd");bancadaMob(junta(c,"antena:"+s,[s*.057,1.322,.17])).galho(linho,[[s*.057,1.322,.17,.024],[s*.235,1.522,.211,.022],[s*.312,1.58,.220,.010]]);
   const a=bancadaMob(junta(c,"asa:"+s,[s*.115,1.17,.042]));fita(a,linho,[s*.115,1.17,.042],[s*.68,1.60,-.083],[s*1.10,1.39,-.27],.31,s+2);a.ovo(carvao,[s*.673,1.33,-.026],[.132,.128,.028]);a.ovo(brasa,[s*.673,1.33,.003],[.074,.068,.019],0,true);
   fita(bancadaMob(junta(c,"asaBaixa:"+s,[s*.13,.995,.052])),telha,[s*.13,.995,.052],[s*.69,.90,-.11],[s*.87,.499,-.27],.235,s+2);
 }
}

export function moinho(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="cinza:moinho:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.13,-.104]),m=bancadaMob(c);m.ovo(basalto,[0,1.13,-.104],[.61,.683,.591]);fiada(m,1.09,.56,-.09,11,poeira);fiada(m,.925,.57,-.09,11,basalto,.50);fiada(m,1.26,.59,-.09,11,poeira,.50);
 const y=1.54,z=.510;m.ovo(carvao,[0,y,z],[.265,.269,.131]);anel(m,[0,y,z+.100],.186,.064,telha);m.ovo(brasa,[0,y,z+.131],[.088,.077,.034],0,true);
 const rotor=junta(c,"rotor",[0,y,z]);
 for(let i=0;i<4;i++){const a=(i+.53)*Math.PI/2,co=Math.cos(a),s=Math.sin(a),x0=co*.218,y0=y+s*.218,x1=co*.971,y1=y+s*.971;const b=bancadaMob(rotor);b.galho(basalto,[[x0,y0,z,.083],[x1,y1,z-.055,.040]],7);fita(b,i%2?telha:linho,[x0,y0,z+.021],[(x0+x1)*.52-s*.22,(y0+y1)*.5+co*.25,z+.066],[x1-s*.10,y1+co*.174,z+.03],.131,i).name="cinza:moinho:vela:"+i;}
 for(const s of [-1,1])for(const pz of [-.44,.23]){const n=s+":"+pz,perna=junta(c,"perna:"+n,[s*.413,.89,pz]);bancadaMob(perna).galho(carvao,[[s*.413,.89,pz,.168],[s*.681,.713,pz-.111,.115]]);const j=junta(perna,"joelho:"+n,[s*.681,.713,pz-.111]);bancadaMob(j).galho(carvao,[[s*.681,.713,pz-.111,.115],[s*.79,.286,pz+.081,.099],[s*.90,.084,pz+.311,.051]]);bancadaMob(junta(j,"pe:"+n,[s*.90,.084,pz+.311])).rocha(basalto,[s*.881,.105,pz+.289],[.182,.114,.239],s*.19);}
}

export function torre(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="cinza:torre:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.183,-.211]),m=bancadaMob(c);m.ovo(carvao,[0,1.183,-.211],[.795,.858,.689]);
 for(let i=0;i<9;i++){const y=.80+i*.16,r=.662-(i*.016);for(let j=0;j<12;j++){const a=(j+i%2*.5)*Math.PI/6;if(Math.cos(a)>.65&&i<5)continue;if(i>6&&((j+i)%5===2||j===8))continue;bloco(m,[r*Math.sin(a),y,-.09+r*Math.cos(a)],[r*.523,.160,r*.24],j%4?basalto:telha,.07*Math.cos(i+j),a);}}
 const arco=junta(c,"arco",[0,1.166,.546]),a=bancadaMob(arco);for(let i=0;i<9;i++){const a0=i*Math.PI/8;bloco(a,[.61*Math.cos(a0),1.166+.54*Math.sin(a0),.546],[.213,.222,.239],poeira,a0-Math.PI/2);}
 for(const s of [-1,1]){
   const bat=bancadaMob(junta(c,"batente:"+s,[s*.604,.739,.535]));for(let i=0;i<3;i++)bloco(bat,[s*.604,.739+i*.174,.535],[.206,.177,.237],i%2?poeira:telha);
   m.olho(s*.24,1.755,.528,.068,brasa);for(let j=0;j<3;j++)a.galho(linho,[[s*(.105+j*.135),1.493-j*.040,.621,.071],[s*(.094+j*.131),1.267-j*.020,.658,.017]],6);
   for(const z of [-.43,.31]){const n=s+":"+z,perna=junta(c,"braco:"+n,[s*.58,1.048,z]);bancadaMob(perna).galho(carvao,[[s*.58,1.048,z,.220],[s*.942,.722,z-.056,.264]]);const j=junta(perna,"cotovelo:"+n,[s*.942,.722,z-.056]);bancadaMob(j).galho(carvao,[[s*.942,.722,z-.056,.264],[s*1.125,.348,z+.165,.195],[s*1.195,.153,z+.316,.140]]);const pe=bancadaMob(junta(j,"mao:"+n,[s*1.195,.153,z+.316]));pe.rocha(basalto,[s*1.193,.155,z+.319],[.264,.174,.342],s*.31);for(let i=0;i<3;i++)pe.rocha(poeira,[s*(1.0+i*.144),.083,z+.533-i*.024],[.089,.097,.169],i*.28);}
 }
 const boca=bancadaMob(junta(c,"brasa",[0,1.158,.456]));boca.ovo(brasa,[0,1.158,.456],[.268,.285,.056],0,true);
 fita(bancadaMob(junta(c,"bandeira",[.018,2.159,-.117])),telha,[.018,2.159,-.117],[-.281,2.038,.46],[-.443,1.789,.705],.117,3);
}
