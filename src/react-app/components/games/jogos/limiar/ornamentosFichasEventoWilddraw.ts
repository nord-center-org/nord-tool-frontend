import * as T from "three";
import {contatoSuperficieEquipamentoWilddraw} from "./ornamentosAprimoramentosWilddraw.ts";
import type {OssoLootBiomaWilddraw} from "./ornamentosLootBiomasWilddraw.ts";
type P=[number,number,number];
type Parte={osso:OssoLootBiomaWilddraw;nome:string;geometria:T.BufferGeometry;cor:string};
const V=(p:P)=>new T.Vector3(...p);
function tubo(p:P[],r:number,n=12,radial=5){return new T.TubeGeometry(new T.CatmullRomCurve3(p.map(V)),n,r,radial,false);}
function painel(sh:T.Shape,p:P,prof:number){const g=new T.ExtrudeGeometry(sh,{depth:prof,bevelEnabled:true,bevelThickness:.0018,bevelSize:.0017,bevelSegments:1,curveSegments:5});g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0)));g.translate(...p);return g;}
function estrela(rad:number){const sh=new T.Shape();for(let i=0;i<16;i++){const a=i/16*Math.PI*2+Math.PI/2,r=rad*(i%2?.55:1);if(i===0)sh.moveTo(r*Math.cos(a),r*Math.sin(a));else sh.lineTo(r*Math.cos(a),r*Math.sin(a));}sh.closePath();return sh;}
/** Dois prêmios físicos meramente cosméticos; presos à superfície do traje real,
 * independentes dos slots de equipamento e sem aura, partículas ou emissividade. */
export function ornamentosFichasEventoWilddraw(id:string|undefined,geos:readonly T.BufferGeometry[]):Parte[]{
 const out:Parte[]=[];
 const add=(nome:string,g:T.BufferGeometry,cor:string)=>out.push({osso:"torso",nome:"cosmético "+nome,geometria:g,cor});
 if(id==="cosmetico-insignia-mensal"){
  const p=contatoSuperficieEquipamentoWilddraw(geos,[0,.089,.493],[1,0,0]);if(!p)return out;
  const c:P=[p.x+.004,p.y,p.z];
  // Dois pequenos pedaços de fita tecido suspendem a estrela de prata.
  for(const l of [-1,1]){
   const coords=[[l*.008,.020],[l*.022,.052],[l*.035,.046],[l*.020,.010]];
   const pts=coords.map(([y,z])=>{const q=contatoSuperficieEquipamentoWilddraw(geos,[0,c[1]+y,c[2]+z],[1,0,0]);return q?[q.x+.004,q.y,q.z] as P:undefined;});
   if(pts.every((p):p is P=>!!p)){
    const geom=new T.BufferGeometry();geom.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));geom.setIndex([0,1,2,0,2,3]);geom.computeVertexNormals();add("vigília fita azul",geom,"#536e90");
    add("vigília costura",tubo([pts[0],pts[1]],.0024,5,4),"#b4c9d3");
   }
  }
  add("vigília estrela de prata",painel(estrela(.038),c,.007),"#aebbc3");
  const disco=new T.CylinderGeometry(.022,.024,.006,12).rotateZ(Math.PI/2).translate(c[0]+.011,c[1],c[2]);add("vigília centro esmaltado",disco,"#4d6b8d");
  add("vigília estrela de safira",painel(estrela(.018),[c[0]+.015,c[1],c[2]],.003),"#b9dfe9");
  const ref=new T.OctahedronGeometry(.007).scale(.5,1,1).translate(c[0]+.020,c[1],c[2]);add("vigília reflexo azul",ref,"#d6e9e6");
  for(const l of [-1,1]){const g=new T.SphereGeometry(.0038,7,5).translate(c[0]+.010,c[1]+l*.026,c[2]);add("vigília rebite",g,"#d5dace");}
 }else if(id==="cosmetico-lacre-sazonal"){
  const b=contatoSuperficieEquipamentoWilddraw(geos,[0,.106,.263],[1,0,0]);if(!b)return out;
  const y=b.y,z=b.z-.058;
  // O lacre repousa sobre a faixa do cinto, sem tapar a fivela ou a bolsa.
  const p=contatoSuperficieEquipamentoWilddraw(geos,[0,y,z],[1,0,0]),x=Math.max(b.x,p?.x??b.x)+.015;
  const argola=new T.TorusGeometry(.011,.0032,5,14).rotateY(Math.PI/2).translate(b.x+.004,y,b.z);add("festival argola do cinto",argola,"#cda971");
  add("festival cordão",tubo([[b.x+.008,y,b.z-.006],[x,y-.006,z+.045],[x,y,z+.036]],.0045,8,5),"#a46049");
  const tampo=new T.CylinderGeometry(.013,.024,.012,6).translate(x,y,z+.034);add("festival tampa",tampo,"#ba9559");
  const base=new T.CylinderGeometry(.025,.019,.010,6).translate(x,y,z-.028);add("festival base da lanterna",base,"#b69a66");
  const vidro=new T.OctahedronGeometry(.026).scale(.65,.70,1.18).translate(x,y,z+.005);add("festival prisma de âmbar",vidro,"#dfac67");
  for(let k=0;k<6;k++){const a=k/6*2*Math.PI,r=.020;
   add("festival travessa",tubo([[x+r*Math.cos(a),y+r*Math.sin(a),z+.030],[x+r*1.12*Math.cos(a),y+r*1.12*Math.sin(a),z-.027]],.0032,4,4),k%2?"#dbc080":"#9f7c46");
  }
  const borda=new T.TorusGeometry(.023,.0028,5,14).translate(x,y,z+.026);add("festival filete esmaltado",borda,"#a95f4b");
  const lacre=new T.Shape();lacre.moveTo(-.013,.017);lacre.lineTo(.013,.017);lacre.lineTo(.012,-.020);lacre.lineTo(0,-.011);lacre.lineTo(-.012,-.020);lacre.closePath();
  add("festival fita de lacre",painel(lacre,[x+.010,y,z-.042],.0025),"#ae674c");
 }
 return out;
}
