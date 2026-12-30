import * as T from "three";
import type {EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {PERFIS_ACONTECIMENTO_WILDDRAW,RAIO_ACONTECIMENTO_WILDDRAW,type AcontecimentoWilddraw} from "../../../../utils/games/acontecimentoWilddraw.ts";
import {TRANSFORMACAO_WILDDRAW as tr,type MapaPartidaWilddraw} from "./mapaPartidaWilddraw";
export function montarAcontecimentoBiomaWilddraw(e:EstadoLimiar,m:MapaPartidaWilddraw){
 const g=new T.Group(),a=e.acontecimentoV1,p=PERFIS_ACONTECIMENTO_WILDDRAW[e.bioma];g.name="acontecimento-rare";if(!a||!p)return g;
 const y=m.solo(a.x,a.y);if(y===undefined)return g;g.position.set((a.x-tr.x)/tr.escala,y,(a.y-tr.y)/tr.escala);
 const madeira=new T.MeshStandardMaterial({color:p.material,roughness:.83,emissive:p.material,emissiveIntensity:.08,flatShading:true});
 const sombra=new T.MeshStandardMaterial({color:new T.Color(p.material).multiplyScalar(.46),roughness:.9});
 const pano=new T.MeshStandardMaterial({color:p.cor,roughness:.86,side:T.DoubleSide,emissive:p.cor,emissiveIntensity:.12});
 const luz=new T.MeshStandardMaterial({color:p.cor,emissive:p.cor,emissiveIntensity:.76,roughness:.48});
 function mesh(geo:T.BufferGeometry,mat:T.Material,x=0,y=0,z=0){const q=new T.Mesh(geo,mat);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;g.add(q);return q;}
 const rai=RAIO_ACONTECIMENTO_WILDDRAW/tr.escala,altura=(x:number,z:number)=>(m.solo(a.x+x*tr.escala,a.y+z*tr.escala)??y)-y;
 const aro=new T.Group();g.add(aro);
 for(let i=0;i<20;i++){const t=i*Math.PI/10,x=Math.cos(t)*rai,z=Math.sin(t)*rai;const q=new T.Mesh(new T.BoxGeometry(.13,.024,.035),luz);q.position.set(x,altura(x,z)+.025,z);q.rotation.y=-t+Math.PI/2;aro.add(q);}
 const movel:T.Object3D[]=[];
 if(a.tipo==="fenomeno"){mesh(new T.CylinderGeometry(.19,.25,.07,8),sombra,0,.04);mesh(new T.OctahedronGeometry(.13),luz,0,.19).scale.y=1.6;
  for(let i=0;i<11;i++){const t=i*2.39996,r=.32+(i%4)*.16;const q=mesh(new T.OctahedronGeometry(.035+(i%3)*.008),luz,Math.cos(t)*r,.12,Math.sin(t)*r);q.userData={ang:t,r};movel.push(q);}
 }else if(a.tipo==="cacada"){
  mesh(new T.CylinderGeometry(.17,.22,.06,8),sombra,0,.035);mesh(new T.CylinderGeometry(.027,.035,.68,7),madeira,0,.37);const placa=mesh(new T.BoxGeometry(.34,.22,.055),madeira,0,.56,.03);placa.rotation.z=.08;
  mesh(new T.OctahedronGeometry(.084),luz,0,.56,.073).scale.z=.26;for(const x of [-.13,.13])mesh(new T.BoxGeometry(.025,.19,.025),sombra,x,.56,.065);
  const bandeira=mesh(new T.PlaneGeometry(.29,.21,5,2),pano,.17,.72,.025);movel.push(bandeira);
 }else{
  // Viajante e pequeno posto desmontável: chão, toldo, sacolas e silhueta reconhecível.
  mesh(new T.BoxGeometry(.54,.15,.34),madeira,0,.115,-.09);for(const x of [-.23,.23])mesh(new T.CylinderGeometry(.10,.10,.055,14),sombra,x,.07,.12).rotation.x=Math.PI/2;
  for(const x of [-.25,.25])for(const z of [-.22,.08])mesh(new T.CylinderGeometry(.023,.028,.49,6),madeira,x,.32,z);
  const roof=mesh(new T.BoxGeometry(.61,.042,.43),pano,0,.575,-.07);roof.rotation.x=.10;
  for(let i=0;i<5;i++){const q=mesh(new T.BoxGeometry(.058,.10,.025),i%2===0?pano:madeira,-.24+i*.12,.536,.158);q.rotation.z=.06*Math.sin(i);}
  for(const x of [-.15,.10])mesh(new T.SphereGeometry(.085,9,7),madeira,x,.24,-.05).scale.set(.9,.74,1.1);
  const pele=new T.MeshStandardMaterial({color:"#c79765",roughness:.8}),roupa=new T.MeshStandardMaterial({color:p.material,roughness:.86});
  for(const x of [-.045,.045])mesh(new T.CapsuleGeometry(.028,.10,3,6),sombra,x,.10,.26);
  mesh(new T.CapsuleGeometry(.09,.14,4,9),roupa,0,.25,.26);mesh(new T.SphereGeometry(.085,12,8),pele,0,.425,.26);mesh(new T.CylinderGeometry(.11,.13,.035,12),madeira,0,.49,.26);mesh(new T.ConeGeometry(.084,.12,8),pano,0,.55,.26);
  for(const x of [-.105,.105])mesh(new T.CapsuleGeometry(.026,.12,3,6),roupa,x,.26,.26).rotation.z=x<0?-.24:.24;
  const lamparina=mesh(new T.OctahedronGeometry(.050),luz,.24,.35,.13);movel.push(lamparina);
 }
 g.userData={aro,movel,luz,pano};return g;
}
export function animarAcontecimentoBiomaWilddraw(g:T.Group,a:AcontecimentoWilddraw,t:number){
 const {aro,movel,luz,pano}=g.userData as {aro:T.Group;movel:T.Object3D[];luz:T.MeshStandardMaterial;pano:T.MeshStandardMaterial};if(!aro)return;
 g.visible=a.fase==="oferta"||a.fase==="ativo";if(!g.visible)return;
 aro.visible=true;luz.emissiveIntensity=a.fase==="ativo"?.86+.18*Math.sin(t*7):.36+.12*Math.sin(t*3);pano.emissiveIntensity=a.fase==="ativo"?.18:.07;
 for(let i=0;i<movel.length;i++){const q=movel[i];if(a.tipo==="fenomeno"){const {ang,r}=q.userData as {ang:number;r:number};const ang2=ang+t*.35*(a.fase==="ativo"?1.8:1);q.position.set(Math.cos(ang2)*r,.12+(a.fase==="ativo"?.18:.06)*(1+Math.sin(t*3+i)),Math.sin(ang2)*r);q.rotation.y=t+i;}else if(a.tipo==="cacada")q.rotation.y=.2*Math.sin(t*3);else q.rotation.y=t*.55;}
}
