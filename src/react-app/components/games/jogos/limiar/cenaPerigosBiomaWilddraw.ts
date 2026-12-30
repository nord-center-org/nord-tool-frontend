import * as T from "three";
import type {EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {fasePerigoWilddraw,perfilPerigoVisualWilddraw,type PerigoCapituloWilddraw} from "../../../../utils/games/perigosCapituloWilddraw.ts";
import {TRANSFORMACAO_WILDDRAW as tr,type MapaPartidaWilddraw} from "./mapaPartidaWilddraw";

function ancorar(g:T.Group,mapa:MapaPartidaWilddraw,x:number,y:number){const solo=mapa.solo(x,y);if(solo===undefined)return false;g.position.set((x-tr.x)/tr.escala,solo,(y-tr.y)/tr.escala);return true;}
function mat(c:string,brilho=0,metal=.05){return new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:brilho,roughness:.74,metalness:metal,flatShading:true});}
function mesh(g:T.Group,geo:T.BufferGeometry,material:T.Material,x=0,y=0,z=0){const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function perigo(p:PerigoCapituloWilddraw,mapa:MapaPartidaWilddraw){
 const v=perfilPerigoVisualWilddraw(mapa.bioma),g=new T.Group(),base=mat(v.material,.1,p.tipo==="mecanismo"?.4:.05),escura=mat(v.sombra),brilho=mat(v.luz,.45);
 g.name="perigo-"+p.id;const movel:T.Object3D[]=[],r=p.raio/tr.escala,solo=mapa.solo(p.x,p.y)??0;const altura=(x:number,z:number)=>(mapa.solo(p.x+x*tr.escala,p.y+z*tr.escala)??solo)-solo;
 // A base acompanha o campo. Cada dente nasce do seu próprio furo; as peças móveis nunca flutuam.
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9+(p.id*.5),rr=r*(i===8?.25:.67),x=Math.cos(a)*rr,z=Math.sin(a)*rr;const q=new T.Group();q.position.set(x,altura(x,z),z);g.add(q);mesh(q,new T.CylinderGeometry(.078,.094,.033,7),escura,0,.012);
   const anim=new T.Group();q.add(anim);movel.push(anim);
   if(p.tipo==="espinhos"){const d=mesh(anim,new T.ConeGeometry(.050,.28+(i%3)*.065,5),base,0,.16);d.rotation.x=.10*Math.sin(a);d.rotation.z=.12*Math.cos(a);mesh(anim,new T.ConeGeometry(.032,.11,5),brilho,0,.29+(i%3)*.035);}
   else if(p.tipo==="gelo"){const c=mesh(anim,new T.OctahedronGeometry(.091),brilho,0,.18);c.scale.set(.62,2.05,.8);mesh(anim,new T.OctahedronGeometry(.047),base,.06,.11,-.02).scale.y=1.55;}
   else if(p.tipo==="brasas"){const d=mesh(anim,new T.ConeGeometry(.065,.34,6),brilho,0,.17);d.rotation.z=.16*Math.sin(a);mesh(anim,new T.ConeGeometry(.043,.26,5),base,.04,.13,.025);}
   else{const e=mesh(anim,new T.BoxGeometry(.11,.22,.11),base,0,.12);e.rotation.y=a;mesh(anim,new T.OctahedronGeometry(.074),brilho,0,.25);}
 }
 // O aro segmentado distingue perigo de uma recompensa, e a alavanca é acessível fora da zona.
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const m=mesh(g,new T.BoxGeometry(.13,.025,.045),base,Math.cos(a)*r*.93,.023+altura(Math.cos(a)*r*.93,Math.sin(a)*r*.93),Math.sin(a)*r*.93);m.rotation.y=-a+Math.PI/2;}
 const placa=new T.Group();placa.name="controle-"+p.id;const b=mat(v.material,.12),c=mat("#bbf5db",.35),d=mat(v.sombra);
 mesh(placa,new T.CylinderGeometry(.13,.17,.06,8),d,0,.03);mesh(placa,new T.CylinderGeometry(.095,.12,.19,6),b,0,.13);mesh(placa,new T.BoxGeometry(.19,.045,.13),b,0,.245);
 const alavanca=new T.Group();alavanca.position.set(0,.263,0);placa.add(alavanca);mesh(alavanca,new T.CylinderGeometry(.021,.024,.19,8),b,0,.095);mesh(alavanca,new T.SphereGeometry(.045,9,6),c,0,.19);
 g.userData={movel,brilho,base};placa.userData={alavanca,c};return {g,placa};
}
export function montarPerigosBiomaWilddraw(e:EstadoLimiar,mapa:MapaPartidaWilddraw){
 const g=new T.Group();g.name="perigos-fisicos-wilddraw";
 for(const p of e.perigosCapitulo??[]){const {g:zona,placa}=perigo(p,mapa);if(ancorar(zona,mapa,p.x,p.y))g.add(zona);if(ancorar(placa,mapa,p.controle.x,p.controle.y))g.add(placa);}
 return g;
}
export function animarPerigosBiomaWilddraw(g:T.Group,e:EstadoLimiar,t:number){for(const p of e.perigosCapitulo??[]){const zona=g.getObjectByName("perigo-"+p.id),controle=g.getObjectByName("controle-"+p.id),f=fasePerigoWilddraw(p,e.tempoCapitulo??0);if(zona){const {movel,brilho,base}=zona.userData as {movel:T.Object3D[];brilho:T.MeshStandardMaterial;base:T.MeshStandardMaterial};for(let i=0;i<movel.length;i++){const m=movel[i];const a=f.fase==="ativo"?Math.min(1,.18+f.progresso*16)*Math.min(1,.15+(1-f.progresso)*16):f.fase==="aviso"?.12+.12*f.progresso:0;m.scale.y=Math.max(.025,a);m.visible=f.fase!=="desarmado";if(p.tipo==="brasas")m.scale.y*=.78+.22*Math.sin(t*16+i*2);}brilho.emissiveIntensity=f.fase==="ativo"?.8+.2*Math.sin(t*10):f.fase==="aviso"?.4:.06;base.emissiveIntensity=f.fase==="desarmado"?0:.12;}if(controle){const {alavanca,c}=controle.userData as {alavanca:T.Group;c:T.MeshStandardMaterial};alavanca.rotation.z=p.desarmado?-.88:.38-p.desarme/84*1.26;c.emissiveIntensity=p.desarmado?.02:.32+.15*Math.sin(t*3);}}}
