import * as T from "three";
import {ornamentosForjaRegionalWilddraw} from "./ornamentosForjaRegionalWilddraw.ts";
import type {EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";
import { type P, type OssoLootBiomaWilddraw, type Ornamento, V, tubo, fita, pontoCapa, pontoCapuzMarinho, penaSal, pontoCapuzSal, segmentoCoroaSal, pontoMantoGrifo, laminaAsaGrifo, pontoCapuzEspigao, espigaoElmo, placaCinza, aduelaCinza, fundoPortaoCinza, paginaSerpe, copaFungica, folhaBosque, valvaRecife, placaFossilCapa, formaMantoFenix, plumaFenix, placaLastro, escudoMineral, aroPressao, cupulaFornalha, TAU } from "./malhasLootBiomasWilddraw.ts";
export { ajustarMalhaLootBiomasWilddraw, colorirLootBiomasWilddraw, type OssoLootBiomaWilddraw } from "./malhasLootBiomasWilddraw.ts";

export function ornamentosLootBiomasWilddraw(eq?:EquipamentoVisualWilddraw):Ornamento[]{
 const out:Ornamento[]=[];const add=(osso:OssoLootBiomaWilddraw,nome:string,geometria:T.BufferGeometry,cor:string)=>out.push({osso,nome,geometria,cor});
 if(eq?.manto==="manto-barqueiro"){
  // Tramas estreitas surgem no ombro e terminam em fibras desfiadas. Nenhuma peça flutua.
  for(const lado of [-1,1])for(let j=0;j<4;j++){
   const pts:P[]=[];const s=lado*(.42+j*.155);for(let i=0;i<=8;i++){const v=.07+.89*i/8;pts.push(pontoCapa(s+.024*Math.sin(v*8+j*2),v));}
   add("capa","trama de junco",fita(pts,.007),j%2?"#6f7e52":"#929969");
  }
  for(const v of [.30,.48,.67]){const pts:P[]=[];for(let i=0;i<=12;i++){const s=-.87+1.74*i/12;pts.push(pontoCapa(s,v+.016*Math.cos(s*11)));}add("capa","trama transversal de junco",fita(pts,.005,true),"#687650");}
  for(let i=0;i<13;i++){
   const s=-.91+1.82*i/12,p=pontoCapa(s,.965),len=.022+(i%4)*.011,pts:P[]=[p,[p[0]-.006,p[1]+.006*Math.sin(i),p[2]-len*.5],[p[0]-.002,p[1]+.011*Math.sin(i),p[2]-len]];
   add("capa","franja de junco",tubo(pts,.0045,4,4),i%3?"#89905e":"#b3ae80");
  }
  // Broche oval com dois nós cruzados em cobre envelhecido.
  add("torso","nó de corda do barqueiro",tubo([[.137,-.109,.60],[.153,-.084,.628],[.145,-.067,.603],[.152,-.091,.577],[.138,-.109,.60]],.0056,10,5),"#b29a68");
 }
 if(eq?.torso==="gibao-lastro"){
  for(const [z,w] of [[.35,.116],[.423,.129],[.496,.102]])add("torso","placa naval recurvada",placaLastro(z,w,.075),"#8f946b");
  for(const lado of [-1,1])for(let i=0;i<3;i++){const z=.343+i*.069,y=lado*(.073+i*.010);add("torso","rebite oxidado",tubo([[.147,y,z-.009],[.159,y,z],[.147,y,z+.009]],.005,3,4),"#648d82");}
  add("torso","haste do brasão de lastro",tubo([[.182,0,.477],[.185,0,.414],[.178,0,.357]],.006,6,5),"#d1bb80");
  add("torso","flancos do brasão de lastro",tubo([[.177,-.042,.385],[.183,-.032,.356],[.183,0,.35],[.183,.032,.356],[.177,.042,.385]],.006,10,5),"#d1bb80");
  const pts:P[]=[];for(let i=0;i<=12;i++){const a=i*TAU/12;pts.push([.181,.014*Math.cos(a),.486+.014*Math.sin(a)]);}add("torso","argola do brasão naval",tubo(pts,.0045,10,4),"#c6b17e");
 }
 if(eq?.cabeca==="capuz-naufragio"){
  const borda:P[]=[];for(let i=-8;i<=8;i++){const p=pontoCapuzMarinho(i*TAU/24,10);borda.push(p);}add("cabeça","cordão naval do capuz",tubo(borda,.006,18,5),"#b5a17b");
  for(const lado of [-1,1]){const pts:P[]=[];for(let i=2;i<=9;i++){const p=pontoCapuzMarinho(lado*2.25,i);p[0]-=.003;pts.push(p);}add("cabeça","costura de vela",tubo(pts,.0036,8,4),"#c8c0a3");}
  const p=pontoCapuzMarinho(-1.42,10);add("cabeça","nó naval",tubo([p,[p[0]+.006,p[1]-.010,p[2]-.018],[p[0]-.006,p[1]-.018,p[2]-.005],p,[p[0]+.003,p[1]-.006,p[2]-.034]],.005,8,4),"#bca97d");
 }
 if(eq?.maos==="luvas-escoria")for(const lado of ["A","B"] as const){
  for(const [i,z] of [.41,.60,.79].entries()){
   add(lado==="A"?"antebracoA":"antebracoB","escama de escória",escudoMineral(.050,0,z,.081,.22,.022),i%2?"#856952":"#9e8058");
   add(lado==="A"?"antebracoA":"antebracoB","nervura de chitin",tubo([[.065,0,z-.062],[.073,0,z],[.065,0,z+.065]],.0035,4,4),"#ddad60");
  }
  for(const y of [-.021,.021])add(lado==="A"?"maoA":"maoB","escama de falange",escudoMineral(.039,y,.008,.038,.074,.013),"#b28b55");
 }
 if(eq?.torso==="gibao-resina"){
  add("torso","âmbar de incrustação",escudoMineral(.160,0,.427,.147,.19,.030),"#bd8440");
  add("torso","fóssil no âmbar",tubo([[.184,0,.361],[.191,0,.426],[.182,0,.493]],.008,7,5),"#795034");
  for(const lado of [-1,1])for(const z of [.389,.421,.453]){
   add("torso","filamento fóssil",tubo([[.187,0,z],[.185,lado*.024,z+.010],[.174,lado*.048,z+.025]],.004,5,4),"#7c5337");
  }
 }
 if(eq?.manto==="manto-penas-gesso"){
  const tintas=["#b8a193","#dbcab5","#c6b4a2","#e7d9c6"];
  for(let fila=0;fila<3;fila++)for(let i=0;i<9;i++){
   const s=-.88+i*.22+(fila%2?.04:0),v=.04+fila*.27,l=.30+.035*Math.abs(s);
   add("capa","pena de gesso",penaSal(s,v,l,.115),tintas[(i+fila)%tintas.length]);
  }
 }
 if(eq?.cabeca==="capuz-fendas"){
  const banda:P[]=[];for(let i=-16;i<=16;i++){const t=i*Math.PI/16,p=pontoCapuzSal(t,8.0);p[0]+=.007*Math.cos(t);p[1]+=.007*Math.sin(t);p[2]+=.004;banda.push(p);}
  add("cabeça","diadema de argila",tubo(banda,.008,27,5),"#a98d7d");
  for(let i=-4;i<=4;i++){const t=i*.32;add("cabeça","escarpa lavrada",segmentoCoroaSal(t,.145,.83+(.4-.08*Math.abs(i))),i%2?"#d8c5b3":"#eaddc9");}
  for(const lado of [-1,1]){const p=pontoCapuzSal(lado*.82,7.9),q=pontoCapuzSal(lado*.87,6.2),r=pontoCapuzSal(lado*.93,6.0);for(const v of [p,q,r]){v[0]+=.009;v[2]+=.008;}add("cabeça","fenda de argila",tubo([p,q,r],.003,6,4),"#8b736f");}
 }
 if(eq?.pes==="botas-pressao")for(const osso of ["peA","peB"] as const){
  add(osso,"anel de vedação inferior",aroPressao(.012,.112,.072,.043,.005),"#8d6e53");
  add(osso,"anel de vedação superior",aroPressao(.062,.078,.058,.010,.006),"#b19368");
  for(const lado of [-1,1]){
   add(osso,"êmbolo de amortecimento",tubo([[.026,lado*.061,.021],[-.005,lado*.063,.047],[-.021,lado*.050,.087]],.010,5,5),"#7a9b8b");
   add(osso,"câmara de amortecimento",tubo([[.026,lado*.066,.021],[.008,lado*.066,.037]],.015,3,5),"#a58462");
  }
 }
 if(eq?.torso==="gibao-tres-fornalhas"){
  add("torso","coração de fornalha",cupulaFornalha(),"#dcad71");
  const flange:P[]=[];for(let i=0;i<=16;i++){const a=i*TAU/16;flange.push([.169,.060*Math.cos(a),.420+.069*Math.sin(a)]);}
  add("torso","flange de caldeira",tubo(flange,.007,12,4),"#537e73");
  for(const [i,y] of [-.072,0,.072].entries()){
   const pts:P[]=[[.171,y*.40,.47],[.183,y*.85,.50],[.165,y,.522],[.155,y*.93,.541]];
   add("torso","conduto de caldeira",tubo(pts,.013,7,5),i===1?"#bd8455":"#9e7458");
   add("torso","gaxeta de caldeira",tubo([[.155,y*.93,.538],[.153,y*.92,.548]],.017,2,5),"#5d8a79");
  }
  for(const lado of [-1,1]){
   add("torso","ranhura de ventilação",tubo([[.171,lado*.083,.360],[.169,lado*.105,.375],[.162,lado*.112,.390]],.004,4,4),"#455650");
   add("torso","ranhura de ventilação",tubo([[.171,lado*.081,.397],[.166,lado*.105,.411],[.159,lado*.111,.427]],.004,4,4),"#455650");
  }
 }
 if(eq?.manto==="manto-grifo-espigao"){
  const tons=["#789bb9","#9cbfd7","#a9d2df","#57769a"];
  for(const lado of [-1,1])for(let fila=0;fila<2;fila++)for(let i=0;i<5;i++){
   const s=lado*(.09+i*.175),v=.04+fila*.37+.022*i,l=.43+.020*i-(fila?.02:0);
   add("capa","lâmina prismática do grifo",laminaAsaGrifo(s,v,l,.135),tons[(i+fila)%tons.length]);
  }
  for(const lado of [-1,1]){
   const pts:P[]=[];for(let i=0;i<=9;i++){const v=.05+.88*i/9,p=pontoMantoGrifo(lado*(.04+.86*v),v);p[0]-=.011;pts.push(p);}
   add("capa","filete mineral da asa",tubo(pts,.0038,10,4),"#c6e6ed");
  }
 }
 if(eq?.cabeca==="elmo-cordilheira"){
  // Base do elmo acompanha a nuca; espigões centrais sobem para trás, os laterais são menores.
  const base:P[]=[];for(let i=0;i<=12;i++){const t=1.57+i*Math.PI/12,p=pontoCapuzEspigao(t,7.6);p[0]+=.006*Math.cos(t);p[1]+=.006*Math.sin(t);base.push(p);}
  add("cabeça","aro de obsidiana azul",tubo(base,.007,14,5),"#5e7e99");
  for(let i=0;i<5;i++){
   const p=pontoCapuzEspigao(Math.PI,1.8+i*.91);p[0]-=.002;
   add("cabeça","espigão da cordilheira",espigaoElmo(p,[-.37-i*.09,0,.86-i*.065],.017+.003*Math.sin(i),.083+.024*Math.sin(i*.72),i*.23),i%2?"#92b4db":"#b4dbe7");
  }
  // Orla lateral e dois cristais inclinados, legíveis de frente sem cruzar a linha dos olhos.
  for(const lado of [-1,1]){
   const borda:P[]=[];for(let j=0;j<=7;j++){const t=lado*(.88+j*.17),p=pontoCapuzEspigao(t,7.1);p[1]+=lado*.003;p[2]+=.003;borda.push(p);}
   add("cabeça","orla óptica lateral",tubo(borda,.0048,8,4),"#90bdce");
   for(let j=0;j<2;j++){const t=lado*(1.25+j*.24),p=pontoCapuzEspigao(t,5.6-j*.60);add("cabeça","cristal da orla",espigaoElmo(p,[-.42,lado*.31,.72],.014,.046+j*.016,lado*.18+j*.26),j?"#b5dce7":"#809dc2");}
  }
  for(const lado of [-1,1])for(let j=0;j<3;j++){
   const t=Math.PI+lado*(.47+j*.17),p=pontoCapuzEspigao(t,4.1+j*.85);
   add("cabeça","cristal de têmpora posterior",espigaoElmo(p,[-.52,lado*.24,.64],.015,.038+j*.007,lado*.4+j*.23),j%2?"#8299cb":"#7da6c7");
  }
 }
 if(eq?.maos==="braceadeiras-torre-caida")for(const osso of ["antebracoA","antebracoB"] as const){
  const cinzas=["#b5a48c","#91816e","#a99a86"];
  // A janela-escudo foi reduzida a braçadeira alongada e presa ao antebraço; sem colisão com corda ou mão.
  add(osso,"janela basáltica da guarda",fundoPortaoCinza(.047,0,.61,.036,.130,.19,.012),"#55504b");
  for(let i=0;i<7;i++)add(osso,"aduela da janela",aduelaCinza(.065,0,.61,i,7,.024,.104,.013,.010),cinzas[i%3]);
  for(const lado of [-1,1])for(let i=0;i<3;i++){
   const zz=.43+i*.062,y=lado*.030;
   add(osso,"pilastra de arenito",placaCinza(.064,[[y-.007,zz],[y+.007,zz],[y+.008,zz+.055],[y-.007,zz+.055]],.009),cinzas[(i+1)%3]);
  }
  add(osso,"soleira corrida",placaCinza(.063,[[-.041,.419],[.041,.419],[.038,.446],[-.038,.446]],.010),"#bbaa93");
  add(osso,"travessa da janela",tubo([[.052,-.024,.523],[.066,0,.523],[.052,.024,.523]],.005,4,4),"#9c8d77");
  // A alvenaria também abraça os flancos do punho, que aparecem no ataque e na caminhada.
  for(const lado of [-1,1])for(let i=0;i<3;i++){
   const z=.48+i*.117,r=.061-i*.006,g=placaCinza(r,[[-.023,z-.036],[.021,z-.036],[.020,z+.041],[-.021,z+.041]],.009);
   g.rotateZ(lado*Math.PI/2);
   add(osso,"placa lateral da guarda",g,cinzas[(i+2)%3]);
  }

 }
 if(eq?.torso==="gibao-portao-faminto"){
  add("torso","alcova de basalto",fundoPortaoCinza(.172,0,.414,.096,.089,.077,.017),"#363b39");
  const tintas=["#a79475","#c2ad8c","#8e7a63","#b5a183"];
  for(let i=0;i<9;i++)add("torso","aduela do portão",aduelaCinza(.187,0,.414,i,9,.075,.061,.026,.015),tintas[i%4]);
  for(const lado of [-1,1])for(let i=0;i<2;i++){
    const z=.334+i*.040,y=lado*.087;
    add("torso","pilar do portão",placaCinza(.185,[[y-.015,z],[y+.015,z],[y+.014,z+.035],[y-.014,z+.035]],.016),tintas[1+i]);
  }
  // Sete dentes são talhes de pedra, não objetos soltos: convergem da arquivolta em direção à abertura.
  for(let i=-3;i<=3;i++){
    const y=i*.019,alto=.414+.058*Math.sqrt(1-(y/.075)**2),baixo=alto-(.035+.017*(1-Math.abs(i)/3));
    add("torso","dente de arenito",placaCinza(.197,[[y-.008,alto+.006],[y+.008,alto+.006],[y+.005,baixo+.014],[y,baixo],[y-.006,baixo+.017]],.012),i%2?"#d5c5a6":"#bda98c");
  }
  add("torso","grade inferior do portão",tubo([[.174,-.075,.349],[.19,-.040,.36],[.194,0,.35],[.19,.040,.36],[.174,.075,.349]],.006,10,5),"#ac9578");
 }
 if(eq?.manto==="manto-condor-cobre"){
  for(const lado of [-1,1])for(let i=0;i<7;i++){
   const s=lado*(.12+i*.12),v=.27-.014*i,pts:P[]=[];
   for(let k=0;k<7;k++){const t=k/6,c=s+lado*.045*t,p=pontoCapa(c,v+(.60+.016*i)*t);p[0]-=.009;pts.push(p);}
   add("capa","pena de cobre escurecido",fita(pts,.013+.002*i),i%2?"#8d654f":"#b18a66");
   add("capa","raque de cobre",tubo(pts.map(p=>[p[0]-.004,p[1],p[2]]),.0026,6,4),"#587268");
  }
  for(let i=0;i<13;i++){
   const s=-.94+1.88*i/12,p=pontoCapa(s,.08),q=pontoCapa(s,.18);p[0]-=.007;q[0]-=.012;
   add("capa","colar de lã do condor",tubo([p,[p[0]-.011,(p[1]+q[1])/2,(p[2]+q[2])/2],q],.0105,4,4),i%2?"#cabfa6":"#b2a68d");
  }
 }
 if(eq?.torso==="gibao-cabine-tita"){
  add("torso","cabina funda",placaCinza(.171,[[-.084,.354],[.084,.354],[.090,.489],[.058,.516],[-.058,.516],[-.090,.489]],.017),"#354440");
  add("torso","armação da cabine",tubo([[.184,-.080,.355],[.191,-.086,.487],[.191,-.058,.511],[.191,.058,.511],[.191,.086,.487],[.184,.080,.355],[.184,-.080,.355]],.009,14,5),"#b49574");
  for(let i=-2;i<=2;i++){const y=i*.028;add("torso","barra da gaiola",tubo([[.184,y,.36],[.198,y,.427],[.190,y,.50]],.006,6,5),"#c7a176");}
  for(const z of [.388,.466])add("torso","travessa da gaiola",tubo([[.186,-.08,z],[.204,0,z],[.186,.08,z]],.006,8,4),"#7c9c87");
  for(const lado of [-1,1]){
   const y=lado*.097;
   add("torso","guia de contrapeso",tubo([[.148,y,.346],[.151,y,.531],[.101,y,.572],[-.093,y,.571],[-.116,y,.473]],.006,10,4),"#97795f");
   const g=placaCinza(.113,[[y-.027,.415],[y+.027,.415],[y+.023,.524],[y-.023,.524]],.016);g.rotateZ(Math.PI);add("torso","contrapeso do titã",g,"#8d7663");
   add("torso","cabo do contrapeso",tubo([[-.113,-y,.527],[-.124,-y,.558],[-.101,-y,.573]],.005,5,4),"#b5aa91");
  }
 }
 if(eq?.cabeca==="capuz-indice-selado"){
  // Rolos de pergaminho na têmpora, nunca na linha dos olhos.
  for(const lado of [-1,1]){
   const borda:P[]=[];for(let j=0;j<=11;j++){const t=lado*(.82+j*.155),p=pontoCapuzSal(t,8.1);p[0]+=.006*Math.cos(t);p[1]+=.006*Math.sin(t);borda.push(p);}
   add("cabeça","borda de pergaminho",tubo(borda,.007,11,5),"#cdbb91");
   for(let linha=0;linha<4;linha++)for(let j=0;j<4;j++){
    const k=4.55+linha*.69,t=lado*(1.32+j*.23),p=pontoCapuzSal(t,k),q=pontoCapuzSal(t+lado*.082,k);
    for(const v of [p,q]){v[0]+=.004*Math.cos(t);v[1]+=.004*Math.sin(t);}
    add("cabeça","escrita tátil em relevo",tubo([p,q],.0028,2,4),linha%2?"#a99c72":"#d5c495");
   }
   const p=pontoCapuzSal(lado*1.64,7.4),g=new T.SphereGeometry(.013,10,6);g.scale(.65,1.0,1.0);g.translate(p[0],p[1]+lado*.004,p[2]);add("cabeça","lacre de cera",g,"#984c40");
  }
 }
 if(eq?.torso==="gibao-paginas-serpe"){
  for(let i=0;i<18;i++){const t=i*TAU/18;add("torso","página dobrada da serpe",paginaSerpe(t),i%3===0?"#bca474":i%3===1?"#e4cf9c":"#d2bf8f");}
  for(let i=0;i<18;i++){const t=i*TAU/18,pts:P[]=[];for(let k=0;k<=4;k++){const v=k/4,r=.077+.094*v;pts.push([r*Math.cos(t)+.003*Math.cos(t),r*1.16*Math.sin(t)+.003*Math.sin(t),.632-.075*v+.040*Math.sin(v*Math.PI)+.012*Math.sin(v*Math.PI)]);}add("torso","vinco encadernado",tubo(pts,.0025,5,4),"#958063");}
  add("torso","lombada curva",placaCinza(.170,[[-.085,.335],[.085,.335],[.101,.382],[.086,.464],[.047,.477],[-.047,.477],[-.086,.464],[-.101,.382]],.013),"#83694e");
  for(let i=0;i<4;i++){const z=.355+i*.035;add("torso","filete da lombada",tubo([[.166,-.08,z],[.191,-.045,z+.009],[.198,0,z-.003],[.191,.045,z+.009],[.166,.08,z]],.006,10,4),i%2?"#cab789":"#aa9272");}
  const pts:P[]=[];for(let i=0;i<=18;i++){const t=i*TAU/18,r=.020+.006*Math.sin(t*3);pts.push([.200,r*Math.cos(t),.418+r*Math.sin(t)]);}add("torso","selo do arquivo",tubo(pts,.0035,15,4),"#934c40");
 }
 if(eq?.maos==="luvas-teia-micelio")for(const osso of ["antebracoA","antebracoB"] as const){
  add(osso,"carapaça da viúva",escudoMineral(.049,0,.61,.091,.33,.023),"#674b72");
  for(const lado of [-1,1])for(let i=0;i<4;i++){
   const t=i/3,z=.46+t*.295;add(osso,"raio de micélio",tubo([[.071,0,.61],[.074,lado*.022,(z+.61)/2],[.052,lado*.042,z]],.0032,5,4),"#e0bbd0");
  }
  for(const [i,w] of [.014,.027,.039].entries()){const pts:P[]=[];for(let j=0;j<=12;j++){const a=j*TAU/12;pts.push([.076-w*.52,w*Math.cos(a),.61+(w/.039)*.12*Math.sin(a)]);}add(osso,"rede concêntrica",tubo(pts,.0028,10,4),i%2?"#c894be":"#e2c2cf");}
  for(const lado of [-1,1])for(let i=0;i<3;i++){const g=escudoMineral(.054,0,.49+.11*i,.046,.10,.008);g.rotateZ(lado*Math.PI/2);add(osso,"placa lateral de micélio",g,i%2?"#836184":"#574362");}
 }
 if(eq?.cabeca==="coroa-catedral-fungica"){
  // A copa principal sela o capuz; as seis copas secundárias enraízam-se na sua superfície.
  add("cabeça","chapéu da colônia",copaFungica(-.017,0,.292,.196,.185,.104,.9),"#9a657f");
  for(let i=0;i<24;i++){const a=i*TAU/24;add("cabeça","lamela da catedral",tubo([[-.017+.088*Math.cos(a),.082*Math.sin(a),.302],[-.017+.150*Math.cos(a),.144*Math.sin(a),.286],[-.017+.189*Math.cos(a),.178*Math.sin(a),.296]],.0038,4,4),"#e0bdd1");}
  for(let i=0;i<6;i++){const a=1.02+i*4.25/5,r=.083+(i%2)*.02,x=-.017+r*Math.cos(a),y=r*Math.sin(a),z=.386+.009*(i%2);
   add("cabeça","pé de copa",tubo([[x,y,z-.031],[x-.006,y,z+.032]],.011,3,5),"#bc9dae");
   add("cabeça","copa satélite",copaFungica(x-.006,y,z+.032,.052+.005*(i%2),.045,.036,a),i%2?"#b983a4":"#cf9ab9");
  }
 }
 if(eq?.pes==="botas-garca-galho")for(const osso of ["peA","peB"] as const){
  for(const lado of [-1,1])for(let i=0;i<3;i++){
   const x=.115-i*.044,z=.002+i*.019,a:P=[x-.009,lado*.052,z+.028],b:P=[x+.037,lado*.067,z-.008];
   add(osso,"pena de folha da garça",folhaBosque(a,b,.025,[.25,lado*.92,.25]),i%2?"#8ea77a":"#58795c");
   add(osso,"nervura da garça",tubo([a,[(a[0]+b[0])/2,lado*.069,(a[2]+b[2])/2+.005],b],.003,4,4),"#b2bd8a");
  }
  for(let i=-1;i<=1;i++){const y=i*.023;add(osso,"talão de galho",tubo([[.083,y,.026],[.135,y,.010],[.163,y*1.22,-.027]],.008,5,5),"#796b48");}
  add(osso,"amarração lenhosa",aroPressao(.058,.08,.062,.012,.006),"#95865a");
 }
 if(eq?.manto==="manto-raizes-suspensas"){
  // Raízes ramificadas nascem de ombreiras, desdobram-se em toda a capa contínua.
  for(const lado of [-1,1])for(let i=0;i<4;i++){
   const s=lado*(.10+i*.22),pts:P[]=[];for(let k=0;k<=9;k++){const v=.025+.91*k/9,p=pontoCapa(s+.065*Math.sin(v*7+i),v);p[0]-=.011;pts.push(p);}
   add("capa","raiz suspensa da anciã",tubo(pts,.0085-i*.001,10,5),i%2?"#897253":"#6e6148");
   for(let k=0;k<3;k++){const v=.16+k*.25+.063*Math.sin(i*2.7+k),a=pontoCapa(s+.065*Math.sin(v*7+i),v),b=pontoCapa(s+lado*(.06+.09*Math.sin(i+k*2.1))+.049*Math.sin(v*8+i),v+.13+.045*Math.cos(i+k));a[0]-=.015;b[0]-=.012;
    add("capa","folha pendente enraizada",folhaBosque(a,b,.017+.009*(.5+.5*Math.sin(i*3+k)),[-1,0,0]),(k+i)%2?"#a2b689":"#71936c");
   }
  }
  for(const lado of [-1,1]){const pts:P[]=[];for(let i=0;i<=9;i++){const p=pontoCapa(lado*i*.105,.055+.012*Math.sin(i));p[0]-=.012;pts.push(p);}add("capa","travessa de casca viva",tubo(pts,.016,10,5),"#9c8960");}
 }
 if(eq?.pernas==="perneiras-pantera-chuva")for(const osso of ["canelaA","canelaB"] as const){
  add(osso,"joelheira da pantera",escudoMineral(.049,0,.09,.095,.21,.020),"#51627a");
  for(let i=0;i<3;i++){
   const z=.32+i*.18,larg=.041-i*.004;
   add(osso,"placa de chuva chanfrada",placaCinza(.069,[[-larg,z-.068],[0,z-.085],[larg,z-.068],[larg*.83,z+.068],[0,z+.09],[-larg*.83,z+.068]],.014),i%2?"#586e88":"#35495f");
   for(const lado of [-1,1])add(osso,"calha de chuva",tubo([[.065,lado*larg,z+.036],[.079,lado*.018,z],[.077,0,z-.045]],.0038,4,4),"#91a9bb");
  }
  for(const lado of [-1,1]){
   const g=placaCinza(.064,[[-.025,.32],[.025,.32],[.021,.75],[-.021,.75]],.010);g.rotateZ(lado*Math.PI/2);add(osso,"calha lateral da pantera",g,"#354a61"); for(let i=0;i<3;i++){const z=.39+i*.13,r=tubo([[.067,-.020,z+.024],[.077,0,z-.010],[.067,.020,z+.024]],.0035,5,4);r.rotateZ(lado*Math.PI/2);add(osso,"vinco lateral da chuva",r,"#7791a8");}
  }
 }
 if(eq?.cabeca==="diadema-regente-raios"){
  const aros:P[]=[];for(let i=0;i<=24;i++){const t=i*TAU/24;aros.push([-.006+.119*Math.cos(t),.125*Math.sin(t),.325]);}add("cabeça","cinturão da bastilha",tubo(aros,.012,20,5),"#647588");
  for(let i=0;i<10;i++){const t=i*TAU/10,g=placaCinza(.123,[[-.026,.311],[.026,.311],[.024,.365],[-.024,.365]],.018);g.rotateZ(t);g.translate(-.006,0,0);add("cabeça","ameia da coroa",g,i%2?"#8799af":"#a2b0bf");}
  for(let i=0;i<3;i++){const t=(i+.5)*TAU/3,pts:P[]=[];for(let k=0;k<=5;k++){const v=k/5,r=.122-.096*v;pts.push([-.006+r*Math.cos(t),r*Math.sin(t),.343+.089*v+.013*Math.sin(v*Math.PI)]);}add("cabeça","braço do para-raios",tubo(pts,.0085,8,5),"#b8a277");}
  const g=new T.OctahedronGeometry(1);g.scale(.029,.029,.040);g.translate(-.006,0,.434);add("cabeça","cristal preso nos três braços",g,"#aacfe7");
 }
 if(eq?.maos==="luvas-corcel-mares")for(const osso of ["antebracoA","antebracoB"] as const){
  for(let i=0;i<4;i++){const z=.42+i*.095;add(osso,"costela de nácar",escudoMineral(.050,0,z,.083-i*.006,.11,.021),i%2?"#cfbdbe":"#91b4b4");}
  for(const lado of [-1,1]){
   const g=placaCinza(.055,[[-.025,.42],[.025,.42],[.022,.82],[-.022,.82]],.010);g.rotateZ(lado*Math.PI/2);add(osso,"faixa de nácar",g,"#91b7bc");
   const pts:P[]=[];for(let i=0;i<=25;i++){const t=i/25,a=t*TAU*1.5,r=.032*(1-.79*t);pts.push([.069,r*Math.cos(a),.625+r*2.7*Math.sin(a)]);}const h=tubo(pts,.0048,18,4);h.rotateZ(lado*Math.PI/2);add(osso,"espiral do corcel",h,"#e3c8c4");
  }
 }
 if(eq?.torso==="couraca-perola-matriarca"){
  add("torso","valva nacarada",valvaRecife(),"#d5c2be");
  for(let i=0;i<11;i++){const t=-1.15+i*.23,pts:P[]=[];for(let k=0;k<=7;k++){const v=k/7,r=.018+v*.133*(.9+.1*Math.cos(t*14));pts.push([.181+.026*Math.sin(v*Math.PI)+.009*v*Math.cos(t*14),r*Math.sin(t),.337+(r*1.12+.017)*Math.cos(t)]);}add("torso","nervura da valva",tubo(pts,.0045,8,4),i%2?"#f0dbd0":"#94babc");}
  const g=new T.SphereGeometry(.032,14,10);g.scale(.77,1,1);g.translate(.201,0,.419);add("torso","pérola central engastada",g,"#f5e2d1");
  for(const lado of [-1,1]){
   add("torso","coral de engaste",tubo([[.167,lado*.063,.354],[.184,lado*.049,.393],[.206,lado*.028,.416]],.008,7,5),"#c58788");
   for(let j=0;j<3;j++){const z=.365+j*.028,y=lado*(.055-j*.010);add("torso","ramo de coral",tubo([[.180,y,z],[.187,y+lado*.020,z+.016],[.178,y+lado*.027,z+.024]],.0046,5,4),"#d39f9b");}
  }
 }
 if(eq?.cabeca==="capuz-cisne-camarote"){
  for(const lado of [-1,1]){
   for(let i=0;i<5;i++){const t=lado*(1.28+i*.30),pts:P[]=[],idx:number[]=[];for(let k=0;k<=6;k++){const v=k/6,tt=t+lado*.25*v,w=.13*Math.sin(v*Math.PI)**.7;for(const u of [-1,0,1]){const a=tt+u*w,p=pontoCapuzSal(a,6.7-3.8*v),r=.008+(u===0?.009:0)*Math.sin(v*Math.PI);p[0]+=r*Math.cos(a);p[1]+=r*Math.sin(a);pts.push(p);}}for(let k=0;k<6;k++)for(let j=0;j<2;j++){const a=k*3+j,b=a+1,c=a+3,d=b+3;idx.push(a,b,c,b,d,c);}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(idx);g.computeVertexNormals();add("cabeça","pluma de prata do cisne",g,i%2?"#b7b7c8":"#d9d5da");}
   const pts:P[]=[];for(let k=0;k<=10;k++){const t=lado*(.08+k*.184),p=pontoCapuzSal(t,6.7);p[0]+=.008*Math.cos(t);p[1]+=.008*Math.sin(t);pts.push(p);}add("cabeça","filete do camarote",tubo(pts,.0048,12,4),"#c9ad79");
  }
  for(let i=-2;i<=2;i++){const t=i*.29,p=pontoCapuzSal(t,6.8),g=new T.OctahedronGeometry(1);g.scale(.009,.009,.014);g.translate(p[0]+.007*Math.cos(t),p[1]+.007*Math.sin(t),p[2]+.006);add("cabeça","joia de azougue",g,i%2?"#a7bed0":"#c2a7d6");}
 }
 if(eq?.torso==="gibao-triptico-dourado"){
  // Cada painel tem moldura própria, juntas reais e reflexo facetado fixo (sem câmera adicional).
  for(const [i,y] of [-.067,0,.067].entries()){
   const x=i===1?.184:.164,w=i===1?.039:.028,z=i===1?.425:.415,h=i===1?.091:.074;
   const perfil:[number,number][]=[[y-w,z-h],[y+w,z-h],[y+w,z+h*.48],[y+w*.46,z+h],[y-w*.46,z+h],[y-w,z+h*.48]];
   add("torso","painel de azougue",placaCinza(x,perfil,.013),i===1?"#aba9be":"#817b9a");
   add("torso","moldura de trumeau",tubo([...perfil.map(([yy,zz])=>[x+.011,yy,zz] as P),[x+.011,perfil[0][0],perfil[0][1]]],.006,13,5),"#c5a66a");
   for(const lado of [-1,1])add("torso","entalhe dourado",tubo([[x+.015,y+lado*w*.65,z-h*.80],[x+.020,y+lado*w*.92,z-h*.47],[x+.014,y+lado*w*.63,z-h*.33]],.0037,5,4),"#f0d7a0");
  }
  add("torso","medalhão máscara de baile",escudoMineral(.205,0,.426,.047,.06,.016),"#e0ca99");
  for(const lado of [-1,1])add("torso","fenda da máscara",tubo([[.222,lado*.006,.438],[.220,lado*.015,.435],[.213,lado*.021,.441]],.0035,4,4),"#52465f");
  add("torso","coroa da máscara",tubo([[.211,-.019,.456],[.218,-.012,.472],[.224,0,.458],[.218,.012,.472],[.211,.019,.456]],.004,8,4),"#e4c98b");
 }
 if(eq?.pernas==="perneiras-aqueduto")for(const osso of ["canelaA","canelaB"] as const){
  for(let i=0;i<3;i++){
   const z=.29+i*.20,r=.043-i*.004;
   add(osso,"pedra do aqueduto",placaCinza(.062,[[-r,z-.08],[r,z-.08],[r,z+.063],[0,z+.083],[-r,z+.063]],.015),i%2?"#a8af88":"#c2c5a0");
   for(let k=0;k<5;k++)add(osso,"aduela de água",aduelaCinza(.077,0,z,k,5,r*.56,.042,.010,.008),i%2?"#77916f":"#899976");
   add(osso,"canal esverdeado",tubo([[.079,0,z-.061],[.083,0,z],[.080,0,z+.036]],.0055,4,4),"#8cc4b8");
  }
  for(const lado of [-1,1]){const g=placaCinza(.058,[[-.023,.28],[.023,.28],[.021,.80],[-.021,.80]],.013);g.rotateZ(lado*Math.PI/2);add(osso,"parede lateral de pedra",g,"#879c73");for(let i=0;i<4;i++){const z=.32+i*.125,h=tubo([[.070,-.019,z],[.073,0,z+.014],[.070,.019,z]],.003,4,4);h.rotateZ(lado*Math.PI/2);add(osso,"junta da alvenaria",h,"#d0d4ad");}}
 }
 if(eq?.cabeca==="coroa-galhada-cascata"){
  for(const lado of [-1,1]){
   const p=pontoCapuzSal(lado*1.45,5.3),a:P=[p[0]-.005,p[1]+lado*.006,p[2]],b:P=[-.041,lado*.155,.347],c:P=[-.060,lado*.178,.392],d:P=[-.092,lado*.196,.432];
   add("cabeça","galhada viva principal",tubo([a,b,c,d],.012,10,6),"#a99d60");
   const galhos:P[][]=[[b,[-.012,lado*.187,.377],[.011,lado*.205,.400]],[c,[-.032,lado*.207,.407],[-.014,lado*.211,.427]],[c,[-.085,lado*.158,.423],[-.112,lado*.149,.440]]];
   for(const [i,pts] of galhos.entries()){add("cabeça","ramo da galhada",tubo(pts,.0075-i*.001,6,5),"#a69e69");
    const f=pts[2],q:P=[f[0]-.028,f[1]+lado*.014,f[2]+.018];add("cabeça","broto da galhada",folhaBosque(f,q,.010,[-.3,lado*.25,.8]),"#9bb97a");}
   add("cabeça","veio de cascata",tubo([[d[0]+.007,d[1],d[2]-.007],[c[0]+.008,c[1],c[2]],[b[0]+.009,b[1],b[2]],[a[0]+.006,a[1],a[2]]],.0038,10,4),"#a9ddd1");
  }
  const g=new T.OctahedronGeometry(1);g.scale(.021,.022,.027);g.translate(.132,0,.324);add("cabeça","gema verde da cascata",g,"#b4d592");
  const pts:P[]=[];for(let i=-8;i<=8;i++){const t=i*.13,p=pontoCapuzSal(t,6.3);p[0]+=.006*Math.cos(t);p[1]+=.006*Math.sin(t);pts.push(p);}add("cabeça","anel de ramos do cervo",tubo(pts,.005,12,4),"#c4b385");
 }
 if(eq?.manto==="manto-dorso-estrato"){
  for(let i=0;i<5;i++){
   const v=.12+i*.175;add("capa","placa vertebral fossilizada",placaFossilCapa(0,v,.25,.116),i%2?"#c2ad89":"#ded1ac");
   for(const lado of [-1,1]){const s=lado*(.39+.09*Math.sin(i));add("capa","placa lateral de estrato",placaFossilCapa(s,v+.04,.20,.105),i%3?"#bba68b":"#a38d77");
    const pts:P[]=[];for(let k=0;k<=5;k++){const a=s+.19*(k/5*2-1),p=pontoCapa(a,v+.044+.028*Math.sin(k));p[0]-=.023;pts.push(p);}add("capa","veio de osso",tubo(pts,.003,5,4),"#8c7966");}
  }
 }
 if(eq?.cabeca==="elmo-colosso-antigo"){
  // Osso cobre a testa e nuca sem fechar a região dos olhos.
  for(let i=-3;i<=3;i++){const t=i*.38;add("cabeça","escama do crânio",segmentoCoroaSal(t,.18,.90+(.30-.08*Math.abs(i))),i%2?"#c3b28d":"#dccca6");}
  for(const lado of [-1,1]){
   const p=pontoCapuzSal(lado*1.28,8.8);
   // Presa sólida com base grossa na têmpora, afilada e voltada para fora.
   const a:P=[p[0],p[1]+lado*.004,p[2]],b:P=[.084,lado*.174,.14],c:P=[.105,lado*.191,.086],d:P=[.157,lado*.193,.120],e:P=[.172,lado*.169,.179];
   const eixo=new T.CatmullRomCurve3([a,b,c,d,e].map(V)),g=new T.TubeGeometry(eixo,12,.016,6,false),pos=g.getAttribute("position");
   for(let k=0;k<=12;k++){const t=k/12,centro=eixo.getPointAt(t),r=1-.91*t**1.3;for(let j=0;j<=6;j++){const i=k*7+j;pos.setXYZ(i,centro.x+(pos.getX(i)-centro.x)*r,centro.y+(pos.getY(i)-centro.y)*r,centro.z+(pos.getZ(i)-centro.z)*r);}}g.computeVertexNormals();add("cabeça","presa arqueada do colosso",g,"#dbcaa5");
   for(let j=0;j<3;j++){const t=lado*(1.48+j*.29),pts:P[]=[];for(let k=0;k<=5;k++){const v=k/5,p=pontoCapuzSal(t+lado*.05*v,5.1+v*2.6);p[0]+=.006*Math.cos(t);p[1]+=.006*Math.sin(t);pts.push(p);}add("cabeça","sutura fossilizada",tubo(pts,.0039,5,4),"#8f7962");}
  }
 }
 if(eq?.manto==="manto-fenix-basalto"){
  for(const lado of [-1,1])for(let fila=0;fila<2;fila++)for(let i=0;i<5;i++){
   const s=lado*(.09+i*.17),v=.06+fila*.38+.014*i,l=.43+.018*i,w=.13;
   add("capa","pluma de basalto",plumaFenix(s,v,l,w,false),i%2?"#4a383a":"#372f34");
   add("capa","ponta de brasa",plumaFenix(s,v,l,w,true),(i+fila)%3===0?"#ef9a52":(i+fila)%3===1?"#c6663e":"#b64b38");
  }
  for(const lado of [-1,1]){const pts:P[]=[];for(let i=0;i<=8;i++){const v=.06+.88*i/8,p=formaMantoFenix(pontoCapa(lado*(.045+.12*Math.sin(i*1.6)+.62*v),v));p[0]-=.020;pts.push(p);}add("capa","veio ígneo da fênix",tubo(pts,.0035,14,4),"#d17b4a");}
 }
 if(eq?.torso==="couraca-anciao-cratera"){
  // Placas irregulares com bordas chanfradas ao redor de uma cavidade central.
  add("torso","câmara de magma",escudoMineral(.169,0,.418,.102,.114,.015),"#ab5137");
  const centro=new T.SphereGeometry(.028,12,8);centro.scale(.55,1.12,1);centro.translate(.196,0,.42);add("torso","poço de brasa",centro,"#e78a41");
  const tons=["#5e4749","#44363d","#76615f","#51393c"];
  for(let i=0;i<9;i++){
   const t=i*TAU/9,A=t-.29,B=t+.29,inner=.043+(i%2)*.004,outer=.083+.012*Math.sin(i*2.7);
   const pt=(a:number,r:number):[number,number]=>[r*Math.cos(a)*1.15,.418+r*Math.sin(a)];
   add("torso","borda de basalto da caldeira",placaCinza(.186,[pt(A,inner),pt(A,outer),pt(t,outer+.012),pt(B,outer),pt(B,inner)],.019),tons[i%4]);
   const y0=inner*.94*Math.cos(t),z0=.418+inner*.94*Math.sin(t),ym=.067*Math.cos(t+.12),zm=.418+.067*Math.sin(t+.12),y1=outer*Math.cos(t),z1=.418+outer*Math.sin(t);
   add("torso","fissura da caldeira",tubo([[.197,y0,z0],[.202,ym,zm],[.194,y1,z1]],.0038,5,4),i%2?"#e29659":"#d6673e");
  }
  for(const lado of [-1,1]){add("torso","fissura lateral antiga",tubo([[.167,lado*.081,.366],[.173,lado*.096,.393],[.166,lado*.081,.421],[.171,lado*.110,.457],[.164,lado*.087,.486]],.0043,8,4),"#d97b46");}
 }
 out.push(...ornamentosForjaRegionalWilddraw(eq));
 return out;
}
