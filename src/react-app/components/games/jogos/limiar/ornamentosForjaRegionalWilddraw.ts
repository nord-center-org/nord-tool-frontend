import * as T from "three";
import type {EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";
import type {OssoLootBiomaWilddraw} from "./ornamentosLootBiomasWilddraw.ts";
type P=[number,number,number];
type Parte={osso:OssoLootBiomaWilddraw;nome:string;geometria:T.BufferGeometry;cor:string};
type Adicionar=(nome:string,g:T.BufferGeometry,cor:string)=>void;
const TAU=Math.PI*2,V=(p:P)=>new T.Vector3(...p);
function tubo(pts:P[],r:number,n=8,radial=5){return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)),n,r,radial,false);}
function esfera(p:P,s:P,n=10){const g=new T.SphereGeometry(1,n,6);g.scale(...s);g.translate(...p);return g;}
function torusX(p:P,r:number,esp:number,n=18){const g=new T.TorusGeometry(r,esp,5,n);g.rotateY(Math.PI/2);g.translate(...p);return g;}
/** Amuleto repousa sobre a gola, longe da bandoleira e das bordas do rosto. */
const C:P=[.158,0,.565];
function cordao(add:Adicionar,cor:string){
 add("cordão de viagem",tubo([[-.075,0,.630],[-.046,-.078,.626],[.068,-.087,.608],[.114,-.049,.590],[.151,0,.588],[.114,.049,.590],[.068,.087,.608],[-.046,.078,.626],[-.075,0,.630]],.0038,24,5),cor);
 add("argola de suspensão",torusX([C[0],0,C[2]+.026],.009,.0028,10),"#ac966d");
}
function jardim(add:Adicionar){
 cordao(add,"#74664a");
 add("aro batido do raminho",torusX(C,.028,.005,22),"#b39462");
 for(const lado of [-1,1]){
  const pts:P[]=[];for(let i=0;i<=8;i++){const t=i/8,a=t*TAU;pts.push([C[0]+.004+.004*Math.sin(a*2+lado),lado*.022*Math.sin(a),C[2]+.022*Math.cos(a)]);}
  add("fibra de raiz entrelaçada",tubo(pts,.0039,12,5),lado===1?"#826a46":"#5a6741");
  const g=esfera([C[0]+.008,lado*.012,C[2]-.002],[.006,.010,.015],8);add("folha de raiz",g,"#a8ac6e");
 }
 add("nó central",esfera([C[0]+.012,0,C[2]-.004],[.006,.007,.007],8),"#c1aa72");
}
const R:P=[.024,.049,.026];
function bandaAnel(add:Adicionar,cor:string,esp=.0035){
 const g=new T.TorusGeometry(.018,esp,6,18);g.translate(.020,.030,.026);add("aro de dedo",g,cor);
}
function geada(add:Adicionar){
 bandaAnel(add,"#a5b8c7");
 add("engaste de metal fosco",esfera([R[0],R[1],R[2]],[.010,.006,.010],8),"#8d9caa");
 const g=new T.OctahedronGeometry(1);g.scale(.010,.009,.012);g.translate(R[0],R[1]+.007,R[2]);add("vidro azul facetado",g,"#a6dbea");
 for(const v of [-1,1])add("garra de metal",tubo([[R[0]+v*.010,.047,R[2]],[R[0]+v*.007,.060,R[2]],[R[0]+v*.004,.061,R[2]+.006]],.0022,4,4),"#d0dce3");
}
function eclipse(add:Adicionar){
 cordao(add,"#47404f");add("disco de basalto",esfera(C,[.009,.032,.030],16),"#474552");
 const pts:P[]=[];for(let i=0;i<=14;i++){const a=-1.4+i*4.6/14;pts.push([C[0]+.010,.019*Math.cos(a),C[2]+.021*Math.sin(a)]);}add("lua de umbra",tubo(pts,.0042,13,5),"#c5b5d8");
 for(const a of [-.8,.8])add("gravação de estrela",esfera([C[0]+.009,.012*Math.cos(a),C[2]+.011*Math.sin(a)],[.0025,.003,.003],6),"#d8c4e0");
}
function brejo(add:Adicionar){
 bandaAnel(add,"#81674b",.0045);add("base de couro",esfera([R[0],R[1],R[2]],[.014,.006,.011],8),"#564638");
 const g=new T.CylinderGeometry(.007,.012,.014,9);g.rotateX(Math.PI/2);g.translate(R[0],R[1]+.008,R[2]+.001);add("campânula de bronze",g,"#b19760");
 add("badalo miniatura",esfera([R[0],R[1]+.016,R[2]-.008],[.004,.005,.006],8),"#e1bf7c");
 add("borda patinada",tubo([[R[0]-.010,R[1]+.011,R[2]-.007],[R[0],R[1]+.015,R[2]-.009],[R[0]+.010,R[1]+.011,R[2]-.007]],.0023,5,4),"#668b77");
}
function costa(add:Adicionar){
 cordao(add,"#b7a27b");const g=new T.BoxGeometry(.014,.044,.048);g.rotateX(.15);g.translate(...C);add("fragmento de casco",g,"#786447");
 for(let i=-2;i<=2;i++)add("veio de madeira",tubo([[.166,i*.008,.544],[.169,i*.008+.004,.566],[.165,i*.008-.002,.587]],.0026,5,4),i%2?"#bca477":"#564c3b");
 const pts:P[]=[];for(let i=0;i<=12;i++){const a=i*TAU/12;pts.push([.171,.017*Math.cos(a),.565+.020*Math.sin(a)]);}add("corda em nó náutico",tubo(pts,.003,10,4),"#c4b18d");
 add("prego naval",esfera([.170,0,.552],[.004,.006,.005],8),"#759b91");
}
function ambar(add:Adicionar){
 bandaAnel(add,"#a77a47",.004);add("base bronze da resina",esfera(R,[.014,.006,.012],8),"#725437");
 add("resina fossilizada",esfera([R[0],R[1]+.010,R[2]],[.013,.011,.012],10),"#c89049");
 add("inclusão da resina",tubo([[R[0]-.007,R[1]+.020,R[2]+.004],[R[0],R[1]+.022,R[2]],[R[0]+.006,R[1]+.020,R[2]-.004]],.0018,4,4),"#846041");
}
function sal(add:Adicionar){
 cordao(add,"#b3a08a");const g=new T.DodecahedronGeometry(1);g.scale(.013,.023,.028);g.translate(...C);add("cristal de crosta",g,"#e5d5c2");
 for(const lado of [-1,1]){add("trama de ferro",tubo([[.149,0,.590],[.163,lado*.025,.575],[.176,lado*.018,.548],[.160,0,.536]],.0033,7,5),"#776d69");add("ponte da trama",tubo([[.171,lado*.021,.568],[.177,0,.559],[.171,lado*.021,.550]],.0025,5,4),"#99887e");}
}
function forja(add:Adicionar){
 bandaAnel(add,"#8a7860",.0045);
 const g=new T.BoxGeometry(.023,.012,.022);g.translate(R[0],R[1]+.007,R[2]);add("fole de cobre",g,"#b07b53");
 for(let i=-2;i<=2;i++){const z=R[2]+i*.004;add("dobra sanfonada",tubo([[R[0]-.011,R[1]+.012,z],[R[0],R[1]+.017,z],[R[0]+.011,R[1]+.012,z]],.0026,4,4),i%2?"#8ba18a":"#d0a06e");}
 add("tubo de pressão",tubo([[R[0],R[1]+.012,R[2]+.010],[R[0],R[1]+.021,R[2]+.017]],.004,3,5),"#8da99a");
}
function picos(add:Adicionar){
 cordao(add,"#657891");const g=new T.CylinderGeometry(.014,.020,.045,3);g.rotateZ(.18);g.translate(...C);add("prisma lapidado",g,"#9ac9e4");
 for(let i=0;i<3;i++){const a=i*TAU/3;add("haste da gaiola prismática",tubo([[C[0],0,.591],[C[0]+.024*Math.cos(a),.024*Math.sin(a),.577],[C[0]+.024*Math.cos(a),.024*Math.sin(a),.550],[C[0],0,.539]],.0030,7,4),"#899eac");}
 add("fecho da gaiola",torusX([.163,0,.586],.010,.002,10),"#b6cad6");
}
function cinza(add:Adicionar){
 bandaAnel(add,"#b0a89e",.0047);
 const g=new T.BoxGeometry(.027,.009,.019);g.translate(R[0],R[1]+.004,R[2]);add("tecido endurecido",g,"#82756c");
 for(let i=-2;i<=2;i++){const x=R[0]+i*.005;add("trama de cinza",tubo([[x-.002,R[1]+.009,R[2]-.010],[x,R[1]+.012,R[2]],[x+.002,R[1]+.009,R[2]+.010]],.0023,4,4),i%2?"#b0a194":"#615b57");}
 add("ponto de brasa fria",esfera([R[0],R[1]+.012,R[2]],[.005,.004,.005],8),"#b99880");
}
function cobre(add:Adicionar){
 cordao(add,"#687a6e");const g=new T.CylinderGeometry(.030,.030,.010,8);g.rotateZ(Math.PI/2);g.translate(...C);add("placa de cobre patinado",g,"#8e8d72");
 add("moldura martelada",torusX([.166,0,.565],.026,.003,18),"#b69466");
 add("gancho esculpido",tubo([[.173,0,.588],[.173,0,.573],[.173,.012,.558],[.173,.009,.548],[.173,-.007,.548],[.173,-.010,.561],[.173,-.005,.565]],.0043,10,5),"#d4aa75");
 add("olhal de guincho",torusX([.174,0,.588],.005,.002,8),"#d7b785");
}
function biblioteca(add:Adicionar){
 bandaAnel(add,"#9b865f",.004);
 const g=new T.CylinderGeometry(.013,.014,.009,12);g.rotateX(Math.PI/2);g.translate(R[0],R[1]+.006,R[2]);add("lacre em cera",g,"#ad5346");
 for(const lado of [-1,1])add("tira de metal do lacre",tubo([[R[0]+lado*.012,R[1]-.001,R[2]-.008],[R[0]+lado*.014,R[1]+.011,R[2]],[R[0]+lado*.012,R[1]-.001,R[2]+.008]],.0027,5,4),"#c8ac79");
 add("sinal entalhado do arquivo",tubo([[R[0]-.006,R[1]+.012,R[2]-.005],[R[0],R[1]+.013,R[2]+.006],[R[0]+.006,R[1]+.012,R[2]-.005]],.002,4,4),"#e0a781");
}
function esporos(add:Adicionar){
 cordao(add,"#967e91");add("núcleo de micélio",esfera(C,[.011,.025,.025],13),"#5c486b");
 for(let i=0;i<6;i++){const a=i*TAU/6;add("fibra de micélio",tubo([[.171,0,.565],[.175,.014*Math.cos(a+.3),.565+.014*Math.sin(a+.3)],[.168,.024*Math.cos(a),.565+.024*Math.sin(a)]],.0036,6,4),i%2?"#d5abc7":"#bb83b0");}
 add("copa de verniz",esfera([.177,0,.565],[.005,.008,.008],8),"#e2bfd4");
}
function bosque(add:Adicionar){
 for(const lado of [-1,1]){const pts:P[]=[];for(let i=0;i<=25;i++){const a=i*TAU/25,r=.018+.002*Math.sin(a*5+lado);pts.push([.020+r*Math.cos(a),.030+r*Math.sin(a),.026+lado*.003*Math.sin(a*5)]);}add("trança de cipó",tubo(pts,.0032,22,4),lado===1?"#92aa79":"#526a49");}
 add("nó do pendão",esfera([R[0],R[1]+.004,R[2]],[.012,.007,.009],8),"#7b7851");
 add("rebite simples",esfera([R[0],R[1]+.012,R[2]],[.005,.004,.005],8),"#c7ac78");
}
function trovao(add:Adicionar){
 cordao(add,"#75848f");
 const g=new T.BoxGeometry(.014,.029,.056);g.rotateX(-.10);g.translate(...C);add("haste de para-raios",g,"#576d83");
 const pts:P[]=[[.169,-.007,.588],[.174,.007,.571],[.175,-.006,.570],[.174,.009,.546]];
 add("marca de relâmpago",tubo(pts,.0043,7,4),"#d7c99a");
 for(const z of [.544,.584])add("rebite de ferro",esfera([.168,0,z],[.004,.006,.004],8),"#b0c1cc");
}
function recife(add:Adicionar){
 bandaAnel(add,"#b27955",.004);
 add("berço de cobre",esfera([R[0],R[1]+.002,R[2]],[.015,.006,.013],10),"#a47b62");
 add("nácar oval",esfera([R[0],R[1]+.010,R[2]],[.013,.008,.015],12),"#e3d5cc");
 for(let i=-1;i<=1;i++)add("nervura do nácar",tubo([[R[0]+i*.005,R[1]+.013,R[2]-.012],[R[0]+i*.008,R[1]+.019,R[2]],[R[0]+i*.005,R[1]+.013,R[2]+.012]],.0016,5,4),i%2?"#a9c5c2":"#f0e2d5");
}
function espelhos(add:Adicionar){
 cordao(add,"#9b8fa1");
 const g=new T.OctahedronGeometry(1);g.scale(.011,.025,.030);g.translate(...C);add("fragmento prateado",g,"#c3c7d7");
 add("moldura do losango",tubo([[.165,0,.595],[.165,.025,.565],[.165,0,.535],[.165,-.025,.565],[.165,0,.595]],.0036,9,4),"#b6a57d");
 add("reflexo lapidado",tubo([[.171,-.011,.568],[.173,.002,.582],[.168,.011,.574]],.0021,4,4),"#ece6f2");
}
function pomar(add:Adicionar){
 bandaAnel(add,"#967751",.0047);
 add("medalhão de lenho",esfera([R[0],R[1]+.006,R[2]],[.014,.007,.014],12),"#bda16e");
 for(let i=0;i<5;i++){const a=i*TAU/5;add("pétala da florada",esfera([R[0]+.008*Math.cos(a),R[1]+.013,R[2]+.008*Math.sin(a)],[.004,.0024,.004],7),i%2?"#e5c5ad":"#9eac71");}
 add("miolo da gravura",esfera([R[0],R[1]+.014,R[2]],[.0035,.0025,.0035],7),"#dfc77f");
}
function vale(add:Adicionar){
 cordao(add,"#8d7960");const g=new T.CylinderGeometry(.014,.010,.040,6);g.scale(.57,1,1);g.rotateX(Math.PI/2);g.translate(...C);add("osso mineral lapidado",g,"#d6c3a1");
 for(const z of [.545,.585]){add("nó de osso",esfera([.160,0,z],[.011,.017,.009],8),"#ddc9a7");const h=new T.TorusGeometry(.013,.003,5,12);h.scale(.65,1,1);h.translate(.158,0,z);add("anel de ferro do estrato",h,"#82776c");}
 add("linha de estrato",tubo([[.169,-.008,.551],[.171,.003,.566],[.170,-.004,.581]],.0022,5,4),"#9c866f");
}
function cratera(add:Adicionar){
 bandaAnel(add,"#5c4847",.0045);
 const g=new T.DodecahedronGeometry(1);g.scale(.014,.009,.013);g.translate(R[0],R[1]+.009,R[2]);add("cerâmica vulcânica",g,"#3c3035");
 add("veio vermelho",tubo([[R[0]-.011,R[1]+.013,R[2]+.006],[R[0]-.002,R[1]+.018,R[2]+.003],[R[0]+.003,R[1]+.015,R[2]-.004],[R[0]+.011,R[1]+.013,R[2]-.007]],.0027,6,4),"#e17c48");
 for(const lado of [-1,1])add("garra de escória",esfera([R[0]+lado*.013,R[1]+.007,R[2]],[.004,.005,.007],7),"#9a6954");
}
/** As fichas visuais são exclusivamente opt-in; não alteram atributos nem a posse. */
const amuletos:Record<string,(add:Adicionar)=>void>={"forjado-vale-ossadas":vale,"forjado-salao-espelhos":espelhos,"forjado-bastilha-trovao":trovao,"forjado-campo-esporos":esporos,"forjado-falesias-cobre":cobre,"forjado-picos-vidro":picos,"forjado-desfiladeiro-sal":sal,"forjado-costa-afundada":costa,"forjado-eclipse":eclipse,"forjado-jardim":jardim};
const aneis:Record<string,(add:Adicionar)=>void>={"forjado-cratera-rubra":cratera,"forjado-pomar-celeste":pomar,"forjado-recife-madreperola":recife,"forjado-bosque-invertido":bosque,"forjado-biblioteca-viva":biblioteca,"forjado-deserto-cinza":cinza,"forjado-forja-submersa":forja,"forjado-mina-ambar":ambar,"forjado-brejo-sinos":brejo,"forjado-geada":geada};
export function ornamentosForjaRegionalWilddraw(eq?:EquipamentoVisualWilddraw):Parte[]{
 const out:Parte[]=[],fabricar=(osso:OssoLootBiomaWilddraw,f:((a:Adicionar)=>void)|undefined)=>f?.((nome,geometria,cor)=>{if(osso==="maoB"){geometria.scale(1,-1,1);geometria.computeVertexNormals();}out.push({osso,nome,geometria,cor});});
 if(eq?.amuleto)fabricar("torso",amuletos[eq.amuleto]);
 if(eq?.anel1)fabricar("maoA",aneis[eq.anel1]);
 if(eq?.anel2)fabricar("maoB",aneis[eq.anel2]);
 return out;
}
