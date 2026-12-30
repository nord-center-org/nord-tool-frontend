import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {anel,basalto,brasa,carvao,fita,linho,poeira,telha} from "./mobsCinzaMateriais.ts";
export function raposa(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="cinza:raposa:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.44,-.21]),m=bancadaMob(c);m.ovo(poeira,[0,.44,-.21],[.28,.291,.60]);const cab=junta(c,"cabeca",[0,.64,.30]),h=bancadaMob(cab);h.ovo(telha,[0,.64,.43],[.212,.226,.28],-.20);h.ovo(linho,[0,.559,.626],[.151,.096,.198],.20);h.ovo(carvao,[0,.573,.779],[.040,.043,.041]);
 bancadaMob(junta(c,"cauda",[0,.48,-.67])).galho(poeira,[[0,.48,-.67,.217],[.18,.43,-.95,.207],[.35,.29,-1.16,.152],[.61,.27,-1.17,.033]],12);
 for(const s of [-1,1]){const o=bancadaMob(junta(cab,"orelha:"+s,[s*.11,.759,.406]));o.folha(poeira,[s*.11,.759,.406],[s*.30,1.025,.35],[s*.32,1.12,.186],.111,telha);o.folha(telha,[s*.12,.797,.438],[s*.28,.990,.392],[s*.29,1.052,.243],.073,basalto);h.olho(s*.122,.685,.651,.04,"#ebc19a");
   for(const z of [-.56,.239]){const n=s+":"+z,perna=junta(c,"coxa:"+n,[s*.157,.45,z]);bancadaMob(perna).galho(telha,[[s*.157,.45,z,.081],[s*.251,.228,z-.031,.056]],7);const j=junta(perna,"joelho:"+n,[s*.251,.228,z-.031]);bancadaMob(j).galho(telha,[[s*.251,.228,z-.031,.056],[s*.237,.072,z+.125,.040]],7);bancadaMob(junta(j,"pe:"+n,[s*.237,.072,z+.125])).ovo(carvao,[s*.237,.049,z+.160],[.069,.053,.121]);}
 }
}

export function lagarto(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="cinza:lagarto:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.219,-.136]),m=bancadaMob(c);m.ovo(carvao,[0,.219,-.136],[.348,.198,.51]);const h=bancadaMob(junta(c,"cabeca",[0,.255,.25]));h.ovo(basalto,[0,.255,.39],[.245,.174,.33]);
 m.galho(carvao,[[0,.199,-.53,.166],[.20,.16,-.86,.127],[.487,.11,-.99,.082],[.64,.08,-.86,.019]],8).name="cinza:lagarto:cauda";
 for(let i=0;i<7;i++){const z=.272-i*.133,x=.077*Math.sin(i*1.1),a=bancadaMob(junta(c,"fenda:"+i,[x,.373-i*.012,z]));a.rocha(basalto,[x,.373-i*.012,z],[.13,.089,.13],i*.7);a.galho(brasa,[[x-.094,.397-i*.012,z+.039,.009],[x,.411-i*.012,z-.05,.015],[x+.11,.384-i*.011,z+.029,.008]],6,true);}
 for(const s of [-1,1]){h.olho(s*.142,.31,.581,.055,brasa);for(const z of [-.37,.21]){const n=s+":"+z,b=junta(c,"perna:"+n,[s*.252,.229,z]);bancadaMob(b).galho(basalto,[[s*.252,.229,z,.087],[s*.413,.142,z-.113,.066]],6);const j=junta(b,"joelho:"+n,[s*.413,.142,z-.113]);bancadaMob(j).galho(basalto,[[s*.413,.142,z-.113,.066],[s*.491,.049,z+.098,.041]],6);const pe=bancadaMob(junta(j,"pe:"+n,[s*.491,.049,z+.098]));for(const j of [-1,0,1])pe.galho(poeira,[[s*.496,.049,z+.095,.032],[s*.519+j*.043,.024,z+.201,.011]],5);}}
}

export function pipa(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="cinza:pipa:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.16,.041]),m=bancadaMob(c);m.ovo(carvao,[0,1.16,.041],[.202,.244,.196]);m.ovo(linho,[0,1.182,.204],[.127,.153,.061]);
 for(const s of [-1,1]){m.olho(s*.048,1.203,.263,.028,brasa);const asa=bancadaMob(junta(c,"asa:"+s,[s*.111,1.275,-.017]));asa.galho(basalto,[[s*.111,1.275,-.017,.049],[s*.49,1.53,-.17,.048],[s*.736,1.399,-.43,.021]],6);fita(asa,linho,[s*.1,1.376,-.09],[s*.59,1.58,-.18],[s*.83,1.097,-.46],.17,s+2).name="cinza:pipa:pano:"+s;
   for(let j=0;j<3;j++){const a:[number,number,number]=[s*(.09+j*.08),1.201-j*.07,.021];fita(bancadaMob(junta(c,"rabo:"+s+":"+j,a)),j%2?linho:telha,a,[s*(.38+j*.091),.95,-.25],[s*(.45+j*.12),.535+j*.075,-.62],.054,j).name="cinza:pipa:fita:"+s+":"+j;}
 }
}

export function javali(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="cinza:javali:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.684,-.249]),m=bancadaMob(c);m.ovo(carvao,[0,.684,-.249],[.468,.46,.72]);const cab=junta(c,"cabeca",[0,.661,.25]),h=bancadaMob(cab);h.ovo(basalto,[0,.661,.377],[.366,.359,.414]);h.ovo(poeira,[0,.50,.719],[.280,.151,.24],.12);
 for(let j=0;j<11;j++){const z=.285-j*.107,x=.044*Math.sin(j*3.1);bancadaMob(junta(c,"cerda:"+j,[x,1.00-j*.014,z])).galho(basalto,[[x,1.00-j*.014,z,.088],[x+.047,1.18-j*.009,z-.064,.061],[x+.021,1.237-j*.012,z-.112,.017]],5);}
 for(const s of [-1,1]){bancadaMob(junta(cab,"orelha:"+s,[s*.226,.833,.459])).folha(basalto,[s*.226,.833,.459],[s*.413,1.00,.434],[s*.489,.967,.30],.092,carvao);h.olho(s*.195,.73,.632,.054,"#ffba83");h.ovo(carvao,[s*.092,.51,.896],[.048,.040,.032]);h.galho(linho,[[s*.195,.473,.642,.082],[s*.297,.548,.767,.060],[s*.349,.765,.829,.013]],8);
   for(const z of [-.63,.206]){const n=s+":"+z,perna=junta(c,"coxa:"+n,[s*.245,.59,z]);bancadaMob(perna).galho(basalto,[[s*.245,.59,z,.139],[s*.279,.29,z-.059,.079]]);const j=junta(perna,"joelho:"+n,[s*.279,.29,z-.059]);bancadaMob(j).galho(basalto,[[s*.279,.29,z-.059,.081],[s*.287,.118,z+.059,.066]]);bancadaMob(junta(j,"pe:"+n,[s*.287,.118,z+.059])).ovo(carvao,[s*.291,.077,z+.089],[.108,.077,.147]);}}
}

export function dromedario(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="cinza:dromedario:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.009,-.230]),m=bancadaMob(c);m.ovo(telha,[0,1.009,-.230],[.446,.38,.70]);m.ovo(poeira,[0,1.31,-.25],[.378,.45,.464],-.17);const pes=junta(c,"pescoco",[0,1.01,.29]);bancadaMob(pes).galho(poeira,[[0,1.01,.29,.208],[0,1.27,.568,.171],[0,1.59,.71,.129],[0,1.78,.89,.145]]);const cab=junta(pes,"cabeca",[0,1.78,.89]),h=bancadaMob(cab);h.ovo(linho,[0,1.777,.964],[.202,.164,.25]);
 for(let j=0;j<6;j++){const z=.10-j*.147;m.rocha(basalto,[.116*Math.sin(j*2.8),1.594+Math.sin(j*.62)*.116,z],[.26,.195,.193],j*.36);}
 for(const s of [-1,1]){h.olho(s*.111,1.816,1.111,.047);bancadaMob(junta(cab,"orelha:"+s,[s*.112,1.892,.875])).galho(basalto,[[s*.112,1.892,.875,.049],[s*.239,2.057,.801,.028],[s*.284,2.112,.72,.012]],7);
   for(const z of [-.587,.271]){const n=s+":"+z,coxa=junta(c,"coxa:"+n,[s*.188,1.035,z]);bancadaMob(coxa).galho(telha,[[s*.188,1.035,z,.126],[s*.272,.618,z-.118,.082]]);const j=junta(coxa,"joelho:"+n,[s*.272,.618,z-.118]);bancadaMob(j).galho(telha,[[s*.272,.618,z-.118,.082],[s*.283,.361,z+.033,.057],[s*.276,.105,z+.027,.046]],8);bancadaMob(junta(j,"pe:"+n,[s*.276,.105,z+.027])).ovo(basalto,[s*.276,.075,z+.067],[.098,.075,.139]);}
   fita(bancadaMob(junta(c,"manta:"+s,[s*.23,1.442,.23])),linho,[s*.23,1.442,.23],[s*.495,1.19,-.17],[s*.48,.798,-.341],.174,s+2);
 }
}

export function verme(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="cinza:verme:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,0,0]),m=bancadaMob(c);m.galho(carvao,[[.57,.16,-1.112,.17],[.18,.24,-.662,.25],[-.25,.37,-.249,.344],[-.14,.70,.13,.348],[0,1.08,.567,.289]],13).name="cinza:verme:pele";
 for(let i=0;i<8;i++){const t=i/7,z=-1.04+t*1.52,x=.47-.64*Math.sin(t*2.48),y=.236+.82*t*t,p:[number,number,number]=[x,y,z];anel(bancadaMob(junta(c,"anel:"+i,p)),p,.184+.158*Math.sin(t*2.13),.059,i%2?telha:basalto,-.25-t*.28,.31*Math.cos(t*2));}
 const cab=junta(c,"cabeca",[0,1.101,.547]),h=bancadaMob(cab);h.ovo(basalto,[0,1.101,.547],[.378,.333,.335],-.41);h.ovo(carvao,[0,1.207,.773],[.284,.228,.111],-.40);
 for(let i=0;i<10;i++){const a=i*Math.PI/5,x=.269*Math.cos(a),y=1.206+.210*Math.sin(a);bancadaMob(junta(cab,"dente:"+i,[x,y,.807])).galho(linho,[[x,y,.807,.043],[x*.78,1.20+(y-1.20)*.81,.875,.013]],6);}
 h.ovo(brasa,[0,1.181,.864],[.086,.064,.017],0,true);
}
