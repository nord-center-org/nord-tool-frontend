import {ornamentosFichasEventoWilddraw} from "./ornamentosFichasEventoWilddraw.ts";
import * as T from "three";
import {cosmeticoConquistaWilddraw,type CosmeticoCristalinoId} from "./catalogoCristalinoWilddraw.ts";
import type {EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";
import type {OssoLootBiomaWilddraw} from "./ornamentosLootBiomasWilddraw.ts";
import {contatoSuperficieEquipamentoWilddraw} from "./ornamentosAprimoramentosWilddraw.ts";
type P=[number,number,number];
type Parte={osso:OssoLootBiomaWilddraw;nome:string;geometria:T.BufferGeometry;cor:string};
type Superficies=ReadonlyMap<OssoLootBiomaWilddraw,readonly T.BufferGeometry[]>;
const V=(p:P)=>new T.Vector3(...p);
const TAU=Math.PI*2;
function tubo(pts:P[],r:number,n=12,radial=5){return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)),n,r,radial,false);}
function esfera(p:P,s:P,n=10){const g=new T.SphereGeometry(1,n,Math.max(5,Math.floor(n*.6)));g.scale(...s);g.translate(...p);return g;}
function aro(p:P,r:number,e:number,n=20){const g=new T.TorusGeometry(r,e,5,n);g.rotateY(Math.PI/2);g.translate(...p);return g;}
export function ossosCosmeticoCristalinoWilddraw(id?:CosmeticoCristalinoId):OssoLootBiomaWilddraw[]{
 if(id==="cosmetico-manto-aurora")return ["capa","torso"];
 if(id==="cosmetico-aureola-lunar")return ["cabeça"];
 if(id==="cosmetico-selo-festival"||id==="cosmetico-insignia-mensal"||id==="cosmetico-lacre-sazonal"||cosmeticoConquistaWilddraw(id))return ["torso"];
 return [];
}
/** Véus de cetim iridescente, costura dourada e ondas de cor. Os pontos de apoio
 * são colhidos da capa equipada; sem manto, a decoração nasce de fechos próprios. */
function aurora(eq:EquipamentoVisualWilddraw|undefined,superficies:Superficies,out:Parte[]){
 const add=(osso:OssoLootBiomaWilddraw,nome:string,g:T.BufferGeometry,cor:string)=>out.push({osso,nome:"cosmético aurora "+nome,geometria:g,cor});
 for(const lado of [-1,1]){
  const ps:P[]=[],base=superficies.get("capa")??[];
  for(let i=0;i<=14;i++){
   const f=i/14,y=lado*(.083+.059*f+.022*Math.sin(f*Math.PI*1.5)),z=-.022-.397*f;
   const hit=contatoSuperficieEquipamentoWilddraw(base,[0,y,z],[-1,0,0]);
   ps.push([hit?hit.x-.006:-.127-.027*f-.019*Math.sin(f*Math.PI),y,z]);
  }
  const pos:number[]=[],idx:number[]=[];
  // Fita larga e assimétrica, três faixas tecidas de diferentes pigmentos.
  for(let faixa=0;faixa<3;faixa++){
   pos.length=0;idx.length=0;
   for(let i=0;i<ps.length;i++){
    const f=i/(ps.length-1),p=ps[i],w=(.008+.035*Math.sin(Math.PI*f)**.74)*(.88+.12*Math.sin(f*11));
    for(let k=0;k<3;k++){
     const s=((faixa+k/2)/3*2-1),y=p[1]+s*w,z=p[2]+.005*Math.sin(f*8+s*2);
     // A forma real sustenta o véu; seu relevo é de milímetros, não uma segunda capa.
     const hit=contatoSuperficieEquipamentoWilddraw(base,[0,y,z],[-1,0,0]);
     pos.push(hit?hit.x-.007-.004*Math.sin(Math.PI*k/2):p[0]-.004*Math.sin(Math.PI*k/2),y,z);
    }
   }
   for(let i=0;i<ps.length-1;i++)for(let k=0;k<2;k++){const a=i*3+k,b=a+1,c=a+3,d=c+1;idx.push(a,b,c,b,d,c);}
   const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
   add("capa","cetim faixa "+faixa,g,["#699ac5","#80c4ad","#9c86c4"][faixa]);
  }
  add("capa","fio de borda",tubo(ps.map(([x,y,z])=>[x-.004,y+lado*.004,z] as P),.0035,16,5),"#dfcba0");
  for(let i=2;i<=11;i+=3){const [x,y,z]=ps[i];const g=new T.OctahedronGeometry(.009);g.scale(.38,.85,1.45);g.translate(x-.009,y,z);add("capa","estrela bordada",g,"#cddcce");}
  // Fecho sobre o ombro une o tecido à anatomia, também sem equipamento de manto.
  const y=lado*.10,z=.523,hit=contatoSuperficieEquipamentoWilddraw(superficies.get("torso")??[],[0,y,z],[-1,0,0]);
  const x=hit?.x??-.105;add("torso","fecho de ombro",esfera([x-.004,y,z],[.009,.024,.021],10),"#b8a77f");
 }
 if(!eq?.manto){ // Curta gola de tecido une os dois véus na parte superior das costas.
  add("torso","gola de cetim",tubo([[-.128,-.105,.525],[-.119,-.06,.564],[-.094,0,.582],[-.119,.06,.564],[-.128,.105,.525]],.012,16,5),"#7e99a8");
 }
}
/** Diadema de prata cinzelada e três crescentes em relevo. O fio acompanha a testa
 * ou o tecido da peça de cabeça actual; não fica flutuando nem tapa os olhos. */
function diadema(superficies:Superficies,out:Parte[]){
 const geos=superficies.get("cabeça")??[];
 const add=(nome:string,g:T.BufferGeometry,cor:string)=>out.push({osso:"cabeça",nome:"cosmético lunar "+nome,geometria:g,cor});
 function contato(y:number,z:number){return contatoSuperficieEquipamentoWilddraw(geos,[0,y,z],[1,0,0]);}
 const pts:P[]=[];
 for(let i=0;i<=14;i++){const y=-.135+.27*i/14,z=.279+.055*Math.cos(y/.135*Math.PI/2),q=contato(y,z);if(q)pts.push([q.x+.004,y,z]);}
 if(pts.length>3)add("fio cinzelado",tubo(pts,.0045,18,6),"#adbdc8");
 for(const [y,z,raio,lado] of [[0,.320,.031,1],[-.081,.301,.017,-1],[.081,.301,.017,1]] as const){
  const q=contato(y,z);if(!q)continue;
  const sh=new T.Shape();
  sh.moveTo(.010*raio/.031,raio);sh.bezierCurveTo(-raio*.86,raio*.91,-raio*1.05,-raio*.46,-raio*.14,-raio*.95);
  sh.bezierCurveTo(raio*.49,-raio*1.01,raio*.76,-raio*.55,raio*.73,-raio*.37);
  sh.bezierCurveTo(-raio*.18,-raio*.62,-raio*.47,raio*.31,.010*raio/.031,raio);
  const g=new T.ExtrudeGeometry(sh,{depth:.005,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.0015,bevelThickness:.0015,curveSegments:8});
  g.scale(lado,1,1);g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0)));g.translate(q.x+.003,y,z);
  add("crescente esculpido",g,lado===-1?"#9dadbc":"#d1dbe0");
  const gem=new T.OctahedronGeometry(raio*.24);gem.scale(.6,1,1.25);gem.translate(q.x+.009,y+lado*raio*.28,z+raio*.06);add("pedra de luar",gem,"#adc9e2");
 }
}
/** Selo comemorativo preso no lado oposto ao broche do manto. A estrutura do
 * portal é uma moldura recortada com travessas de bronze e prisma central. */
function selo(superficies:Superficies,out:Parte[]){
 const hit=contatoSuperficieEquipamentoWilddraw(superficies.get("torso")??[],[0,.107,.531],[1,0,0]);if(!hit)return;
 const C:P=[hit.x+.004,.107,.531],r=.040;
 const add=(nome:string,g:T.BufferGeometry,cor:string)=>out.push({osso:"torso",nome:"cosmético selo "+nome,geometria:g,cor});
 const sh=new T.Shape();
 for(let i=0;i<16;i++){const a=i/16*TAU,rr=r*(i%2? .79:1),x=rr*Math.cos(a),y=rr*Math.sin(a);if(i===0)sh.moveTo(x,y);else sh.lineTo(x,y);}sh.closePath();
 const placa=new T.ExtrudeGeometry(sh,{depth:.008,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:1,curveSegments:6});
 placa.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0)));placa.translate(...C);add("embasamento festivo",placa,"#7e715a");
 add("moldura do portal",aro([C[0]+.012,C[1],C[2]],.028,.0045,20),"#c5a975");
 add("círculo esmaltado",aro([C[0]+.014,C[1],C[2]],.019,.0032,16),"#779ca1");
 for(const [i,a] of [0,Math.PI/2,Math.PI,Math.PI*1.5].entries()){
  const y=C[1]+Math.cos(a)*.032,z=C[2]+Math.sin(a)*.032;
  const g=new T.OctahedronGeometry(.008).scale(.61,1.05,1.05).translate(C[0]+.016,y,z);
  add("estrela de reino "+i,g,["#b6d4cb","#dcc4a2","#a4b8e0","#c6add4"][i]);
 }
 const gem=new T.OctahedronGeometry(.016).scale(.67,1.0,1.37);gem.translate(C[0]+.022,C[1],C[2]);add("prisma central",gem,"#c4dbe0");
 for(const lado of [-1,1]){const pts:P[]=[[C[0]+.021,C[1]+lado*.012,C[2]-.012],[C[0]+.024,C[1]+lado*.009,C[2]],[C[0]+.021,C[1]+lado*.012,C[2]+.012]];add("garras de bronze",tubo(pts,.0028,6,4),"#e0c795");}
}
/** Broches de conquista apoiados na malha real; sem alterar atributos ou colisao. */
function conquista(id:CosmeticoCristalinoId,superficies:Superficies,out:Parte[]){
 const hit=contatoSuperficieEquipamentoWilddraw(superficies.get("torso")??[],[0,.105,.531],[1,0,0]);if(!hit)return;
 const c:P=[hit.x+.006,.105,.531];
 const add=(nome:string,g:T.BufferGeometry,cor:string)=>out.push({osso:"torso",nome:"conquista "+nome,geometria:g,cor});
 const guard=id==="cosmetico-brasao-guardiao",arsenal=id==="cosmetico-broche-arsenal";
 const sh=new T.Shape(),n=guard?16:4;
 for(let i=0;i<n;i++){const a=i/n*TAU,r=guard?(i%2?.024:.043):.037,y=r*Math.cos(a),z=r*Math.sin(a);if(i===0)sh.moveTo(y,z);else sh.lineTo(y,z);}sh.closePath();
 const g=new T.ExtrudeGeometry(sh,{depth:.007,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:1,curveSegments:4});g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0)));g.translate(...c);add("base",g,guard?"#d3ad59":arsenal?"#324e68":"#a87849");
 if(arsenal){for(const lado of [-1,1]){const cy=c[1],cz=c[2];add("lâmina cruzada",tubo([[c[0]+.011,cy-lado*.023,cz-.024],[c[0]+.017,cy,cz],[c[0]+.011,cy+lado*.025,cz+.025]],.005,8,4),"#cfdde3");add("guarda",esfera([c[0]+.016,cy-lado*.015,cz-.016],[.005,.009,.005]),"#bda15e");}}
 else{add("moldura",aro([c[0]+.011,c[1],c[2]],.020,.003,16),guard?"#f1d594":"#d3a56b");const gem=new T.OctahedronGeometry(.017).scale(.55,1,1.1).translate(c[0]+.016,c[1],c[2]);add("gema",gem,guard?"#79bd99":"#eea949");}
}
export function ornamentosCosmeticosCristalinosWilddraw(id:CosmeticoCristalinoId|undefined,eq:EquipamentoVisualWilddraw|undefined,superficies:Superficies):Parte[]{
 const out:Parte[]=[];
 if(id&&cosmeticoConquistaWilddraw(id))conquista(id,superficies,out);
 if(id==="cosmetico-manto-aurora")aurora(eq,superficies,out);
 if(id==="cosmetico-aureola-lunar")diadema(superficies,out);
 if(id==="cosmetico-selo-festival")selo(superficies,out);
 if(id==="cosmetico-insignia-mensal"||id==="cosmetico-lacre-sazonal")out.push(...ornamentosFichasEventoWilddraw(id,superficies.get("torso")??[]));
 return out;
}
/** As duas joias raras usam os ossos equipáveis já existentes. */
export function ornamentosJoiasCristalinasWilddraw(eq?:EquipamentoVisualWilddraw):Parte[]{
 const out:Parte[]=[];
 if(eq?.amuleto==="amuleto-orvalho-cristalino"){
  const add=(nome:string,g:T.BufferGeometry,cor:string)=>out.push({osso:"torso",nome:"orvalho cristalino "+nome,geometria:g,cor});
  add("cordão de prata",tubo([[-.075,0,.630],[-.046,-.077,.625],[.063,-.089,.609],[.118,-.047,.593],[.152,0,.594],[.118,.047,.593],[.063,.089,.609],[-.046,.077,.625],[-.075,0,.630]],.0045,26,5),"#8f9ba7");
  const c:P=[.158,0,.565];add("argola de suspensão",aro([.157,0,.598],.009,.003,12),"#c2ccd1");
  // A gota mineral tem talhe em várias seções octogonais; não é um pingente plano.
  const pos:number[]=[],idx:number[]=[],rings=[[-.032,.003,.003],[-.022,.023,.010],[.001,.024,.013],[.019,.014,.008],[.031,.003,.003]];
  for(const [z,ry,rx] of rings)for(let j=0;j<8;j++){const a=j/8*TAU;pos.push(c[0]+rx*Math.cos(a),ry*Math.sin(a),c[2]+z);}
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<8;j++){const a=i*8+j,b=i*8+(j+1)%8,d=b+8,e=a+8;idx.push(a,b,e,b,d,e);}
  const gem=new T.BufferGeometry();gem.setAttribute("position",new T.Float32BufferAttribute(pos,3));gem.setIndex(idx);gem.computeVertexNormals();add("gota facetada",gem,"#94c8d6");
  const pts:P[]=[];for(let i=0;i<=22;i++){const a=i/22*TAU,z=c[2]+.035*Math.cos(a),larg=.028*(1-.25*Math.cos(a));pts.push([.154,larg*Math.sin(a),z]);}
  add("moldura gota de prata",tubo(pts,.0036,24,5),"#c9d6db");
  for(const l of [-1,1])add("garra fina de prata",tubo([[.154,l*.023,.554],[.174,l*.018,.558],[.176,l*.012,.566]],.0027,7,5),"#e0e3d7");
  add("reflexo lapidado",esfera([.171,-.010,.566],[.0018,.007,.011],6),"#e5f5eb");
 }
 for(const [slot,osso] of [["anel1","maoA"],["anel2","maoB"]] as const){
  if(eq?.[slot]!=="anel-estrela-cinzenta")continue;
  const add=(nome:string,g:T.BufferGeometry,cor:string)=>{if(osso==="maoB"){g.scale(1,-1,1);g.computeVertexNormals();}out.push({osso,nome:"estrela cinzenta "+nome,geometria:g,cor});};
  const r=.019;
  for(const z of [.022,.029]){const g=new T.TorusGeometry(r,.0032,5,18).translate(.020,.030,z);add("aro de prata escura",g,z<.025?"#777c83":"#a8aeb5");}
  const assento=new T.SphereGeometry(1,8,6).scale(.017,.006,.017).translate(.024,.050,.026);add("assento cinzelado",assento,"#555762");
  function estrela(rad:number,prof:number){
   const sh=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,rr=rad*(i%2?.48:1),x=rr*Math.cos(a),y=rr*Math.sin(a);if(i===0)sh.moveTo(x,y);else sh.lineTo(x,y);}sh.closePath();
   const g=new T.ExtrudeGeometry(sh,{depth:prof,bevelEnabled:true,bevelThickness:.0008,bevelSize:.0008,bevelSegments:1,curveSegments:2});g.rotateX(-Math.PI/2);g.translate(.024,.054,.026);return g;
  }
  add("estrela de prata",estrela(.017,.003),"#b1b4bd");add("estrela de ônix",estrela(.0125,.007),"#44434d");
  const gem=new T.OctahedronGeometry(.005).scale(.85,.6,.85).translate(.024,.063,.026);add("faceta luminosa",gem,"#aab3c1");
  for(const l of [-1,1]){const a:P=[.024+l*.015,.052,.026],b:P=[.024+l*.012,.060,.026];add("garras do engaste",tubo([a,b,[.024+l*.009,.061,.026]],.0023,5,4),"#c2c4c5");}
 }
 return out;
}
