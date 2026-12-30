import * as T from "three";
import type {SlotEquipamento,EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";
import type {VisualAprimoramentoWilddraw,VisualAprimoramentosWilddraw,GemaIdWilddraw,EncantoIdWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import type {OssoLootBiomaWilddraw} from "./ornamentosLootBiomasWilddraw.ts";

type P=[number,number,number];
type Parte={nome:string;geometria:T.BufferGeometry;cor:string};
type Ornamento=Parte&{osso:OssoLootBiomaWilddraw};
type Peca={osso:OssoLootBiomaWilddraw;raio:number;centro:P;normal:P;dispersao:P;alongamento?:number};
const V=(p:P)=>new T.Vector3(...p);
const Y:P=[0,1,0],X:P=[1,0,0],Z:P=[0,0,1];
export const CORES_GEMAS_WILDDRAW:Readonly<Record<GemaIdWilddraw,readonly [string,string,string]>>={
 rubi:["#b72c43","#f79076","#641f38"],safira:["#3173bb","#b3dfef","#23416c"],esmeralda:["#317f55","#addeb0","#1b4f40"],ambar:["#c68732","#fed78c","#714824"],ametista:["#7655ac","#ddc4ef","#4c306f"],onix:["#343b48","#adb5c3","#20252d"],
};
export const CORES_ENCANTOS_WILDDRAW:Readonly<Record<EncantoIdWilddraw,string>>={predador:"#dc8761",bastiao:"#8ec8df",vitalidade:"#8fbd83",passo:"#d3b567"};
const encaixes:Partial<Record<SlotEquipamento,Peca[]>>={
 cabeca:[{osso:"cabeça",raio:.019,centro:[0,-.120,.285],normal:[0,-1,0],dispersao:[-.025,0,0]}],
 torso:[{osso:"torso",raio:.023,centro:[0,-.090,.385],normal:X,dispersao:[0,.052,0]}],
 maos:[{osso:"antebracoA",raio:.014,centro:[0,0,.60],normal:X,dispersao:[0,0,.15],alongamento:3.2},{osso:"antebracoB",raio:.014,centro:[0,0,.60],normal:X,dispersao:[0,0,.15],alongamento:3.2}],
 pernas:[{osso:"canelaA",raio:.014,centro:[0,0,.50],normal:X,dispersao:[0,0,.15],alongamento:3.2},{osso:"canelaB",raio:.014,centro:[0,0,.50],normal:X,dispersao:[0,0,.15],alongamento:3.2}],
 pes:[{osso:"peA",raio:.017,centro:[.075,0,0],normal:Z,dispersao:[-.034,0,0]},{osso:"peB",raio:.017,centro:[.075,0,0],normal:Z,dispersao:[-.034,0,0]}],
 manto:[{osso:"capa",raio:.022,centro:[0,0,-.205],normal:[-1,0,0],dispersao:[0,.052,0]}],
 amuleto:[{osso:"torso",raio:.0085,centro:[0,0,.565],normal:X,dispersao:[0,.010,0]}],
 anel1:[{osso:"maoA",raio:.0065,centro:[.024,0,.026],normal:Y,dispersao:[.007,0,0]}],
 anel2:[{osso:"maoB",raio:.0065,centro:[.024,0,.026],normal:[0,-1,0],dispersao:[.007,0,0]}],
};
/** Peças do acabamento: somente geometria, sem material emissivo, colisão ou alteração do rig.
 * Moldura, gravações e engastes são parte da própria peça, nunca uma aura solta. */
export function temAprimoramentoVisualWilddraw(v?:VisualAprimoramentoWilddraw){return !!v&&(v.nivel>0||!!v.encanto||v.gemas.length>0);}
function disco(r:number,esp:number,lados=12){return new T.CylinderGeometry(r*.9,r,esp,lados).rotateX(Math.PI/2);}
function ponto(g:T.BufferGeometry,x:number,y:number,z:number){g.translate(x,y,z);return g;}
function linha(a:P,b:P,r:number){
 const aa=V(a),bb=V(b),d=bb.clone().sub(aa),g=new T.CylinderGeometry(r,r,d.length(),4,1,true);
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...aa.add(bb).multiplyScalar(.5).toArray());return g;
}
const traços:Record<EncantoIdWilddraw,P[][]>={
 predador:[[[-.62,.12,0],[-.35,-.57,0],[0,.58,0],[.35,-.57,0],[.62,.12,0]]],
 bastiao:[[[-.65,.54,0],[.65,.54,0],[.58,-.20,0],[0,-.67,0],[-.58,-.20,0],[-.65,.54,0]],[[0,.32,0],[0,-.35,0]]],
 vitalidade:[[[0,-.64,0],[0,.63,0]],[[-.52,-.10,0],[0,.27,0],[.52,-.10,0]],[[-.44,.36,0],[0,.63,0],[.44,.36,0]]],
 passo:[[[-.63,-.42,0],[-.05,0,0],[-.63,.42,0]],[[.08,-.42,0],[.68,0,0],[.08,.42,0]]],
};
function gema(id:GemaIdWilddraw,r:number){
 switch(id){
  case "rubi":return new T.OctahedronGeometry(r).scale(1,.84,.62);
  case "safira":return new T.IcosahedronGeometry(r,0).scale(.86,1,.72);
  case "esmeralda":return new T.CylinderGeometry(r*.62,r,r*.72,6).rotateX(Math.PI/2).scale(.85,1,1);
  case "ambar":return new T.SphereGeometry(r,8,5).scale(.85,1.16,.63);
  case "ametista":return new T.CylinderGeometry(r*.31,r*.81,r*1.44,5).rotateX(Math.PI/2);
  case "onix":return new T.DodecahedronGeometry(r,0).scale(.91,.91,.67);
 }
}
export function adornosDeAprimoramentoWilddraw(v:VisualAprimoramentoWilddraw,raio:number,parte:"nivel"|"encanto"|"gema",indice=0):Parte[]{
 const a:Parte[]=[],add=(nome:string,geometria:T.BufferGeometry,cor:string)=>a.push({nome:"aprimoramento "+nome,geometria,cor}),r=raio;
 if(parte==="nivel"&&v.nivel>0){
  // Cada grau acrescenta um rebite em relevo; a quinta classe fecha o aro.
  add("base cinzelada +"+v.nivel,ponto(disco(r,.003*r/.02,8),0,0,.01*r),"#584c3e");
  add("aro martelado",ponto(new T.TorusGeometry(r*.82,r*.095,3,10),0,0,.13*r),v.nivel>=4?"#beaf79":"#928367");
  for(let i=0;i<v.nivel;i++){
   const ang=(i-(v.nivel-1)/2)*.58,y=Math.cos(ang)*r*.47,x=Math.sin(ang)*r*.63;
   add("rebite forjado "+(i+1),ponto(new T.OctahedronGeometry(r*.14).scale(.83,1.22,.64),x,y,.17*r),v.nivel>=4?"#f0d294":"#c8b28c");
  }
  if(v.nivel>=3){add("entalhe em V",linha([-.37*r,-.15*r,.20*r],[0,-.55*r,.20*r],r*.06),"#c5b795");add("entalhe em V",linha([0,-.55*r,.20*r],[.37*r,-.15*r,.20*r],r*.06),"#c5b795");}
  if(v.nivel===5)add("coração do mestre",ponto(new T.OctahedronGeometry(r*.17).scale(1,1,.5),0,-.10*r,.25*r),"#f4dfa9");
 }
 if(parte==="encanto"&&v.encanto){
  const e=v.encanto;
  add("selo "+e,ponto(disco(r,.16*r,8),0,0,.02*r),"#414246");
  for(const caminho of traços[e])for(let i=1;i<caminho.length;i++){
   const p=caminho[i-1],q=caminho[i];
   add("runa "+e,linha([p[0]*r,p[1]*r,.17*r],[q[0]*r,q[1]*r,.17*r],r*.09),CORES_ENCANTOS_WILDDRAW[e]);
  }
 }
 if(parte==="gema"&&v.gemas[indice]){
  const id=v.gemas[indice],cores=CORES_GEMAS_WILDDRAW[id];
  add("engaste "+id,ponto(disco(r,.21*r,8),0,0,.03*r),"#8f8269");
  add("assento "+id,ponto(new T.TorusGeometry(r*.72,r*.095,3,8),0,0,.17*r),"#cab184");
  const g=gema(id,r*.64);
  const pos=g.getAttribute("position"),coresV=new Float32Array(pos.count*3);
  // Facetas conservam a pedra e o brilho de corte sem emissividade.
  for(let i=0;i<pos.count;i++){const c=new T.Color(cores[0]).lerp(new T.Color(pos.getX(i)<0?cores[1]:cores[2]),.45*Math.abs(pos.getX(i))/r+.22*Math.max(0,pos.getZ(i))/r);coresV.set([c.r,c.g,c.b],i*3);}
  g.setAttribute("color",new T.BufferAttribute(coresV,3));
  add("gema "+id,ponto(g,0,0,.40*r),cores[0]);
  for(let i=0;i<4;i++){const ang=(i+.5)*Math.PI/2;add("garra "+id,linha([r*.75*Math.cos(ang),r*.75*Math.sin(ang),.09*r],[r*.48*Math.cos(ang),r*.48*Math.sin(ang),.49*r],r*.07),"#dbc299");}
 }
 return a;
}
export function ossosAprimoradosWilddraw(eq:EquipamentoVisualWilddraw|undefined,visual:VisualAprimoramentosWilddraw|undefined){
 const ossos=new Set<OssoLootBiomaWilddraw>();for(const [slot,a] of Object.entries(visual??{}) as [SlotEquipamento,VisualAprimoramentoWilddraw][]){if(!eq?.[slot]||!temAprimoramentoVisualWilddraw(a))continue;for(const p of encaixes[slot]??[])ossos.add(p.osso);}return ossos;
}
type Superficies=ReadonlyMap<OssoLootBiomaWilddraw,readonly T.BufferGeometry[]>;
/** A superfície real é amostrada em repouso antes da deformação de biotipo. Isso
 * encaixa os metais tanto no kit de couro quanto nas formas exclusivas de bioma.
 * Um raio sem contato não cria ornamento solto. */
export function contatoSuperficieEquipamentoWilddraw(geos:readonly T.BufferGeometry[],p:P,n:P){
 const normal=V(n).normalize(),ray=new T.Ray(V(p).addScaledVector(normal,2),normal.clone().negate());
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3(),melhor=new T.Vector3();let dist=Infinity;
 for(const g of geos){g.computeBoundingBox();if(!g.boundingBox||!ray.intersectsBox(g.boundingBox))continue;const pos=g.getAttribute("position"),idx=g.index;for(let i=0;i<(idx?.count??pos.count);i+=3){a.fromBufferAttribute(pos,idx?idx.getX(i):i);b.fromBufferAttribute(pos,idx?idx.getX(i+1):i+1);c.fromBufferAttribute(pos,idx?idx.getX(i+2):i+2);if(!ray.intersectTriangle(a,b,c,false,hit))continue;const d=hit.distanceToSquared(ray.origin);if(d<dist){dist=d;melhor.copy(hit);}}}
 return Number.isFinite(dist)?melhor:undefined;
}
export function ornamentosAprimoramentosWilddraw(eq:EquipamentoVisualWilddraw|undefined,visual:VisualAprimoramentosWilddraw|undefined,superficies:Superficies):Ornamento[]{
 const out:Ornamento[]=[];
 for(const [slot,v] of Object.entries(visual??{}) as [SlotEquipamento,VisualAprimoramentoWilddraw][]){
  if(!eq?.[slot]||!temAprimoramentoVisualWilddraw(v))continue;
  for(const [i,a] of (encaixes[slot]??[]).entries()){
   const geo=superficies.get(a.osso)??[],duplo=(encaixes[slot]?.length??0)>1;
   const partes:[("nivel"|"encanto"|"gema"),number,number][]=[];
   if(v.nivel)partes.push(["nivel",0,0]);
   if(v.encanto)partes.push(["encanto",0,-1]);
   for(let g=0;g<v.gemas.length;g++)if(!duplo||g%2===i)partes.push(["gema",g,1+Math.floor(g/(duplo?2:1))]);
   for(const [tipo,indice,delta] of partes){
    const p=V(a.centro).addScaledVector(V(a.dispersao),delta),hit=contatoSuperficieEquipamentoWilddraw(geo,p.toArray(),a.normal);
    if(!hit)continue;
    const q=new T.Quaternion().setFromUnitVectors(V(Z),V(a.normal));
    const r=a.raio*(tipo==="gema"?.74:tipo==="encanto"?.88:1);
    for(const z of adornosDeAprimoramentoWilddraw(v,r,tipo,indice)){z.geometria.applyQuaternion(q);if(a.alongamento)z.geometria.scale(1,1,a.alongamento);z.geometria.translate(...hit.toArray());out.push({...z,osso:a.osso});}
   }
  }
 }
 return out;
}
