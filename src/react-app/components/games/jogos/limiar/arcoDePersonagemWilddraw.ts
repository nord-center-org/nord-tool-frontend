import type {VisualAprimoramentoWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import * as T from "three";
import {criarArcoEsculpidoWilddraw} from "./arcoEsculpidoWilddraw.ts";
/** Arco renderizado no mesmo espaço local do avatar: posição, giro, escala e elevação
 * são herdados da entidade visual, inclusive torres e Colibri. Nenhuma física nova. */
export function criarArcoDePersonagemWilddraw(id?:string,up?:VisualAprimoramentoWilddraw){
 const modelo=criarArcoEsculpidoWilddraw(id,up),grupo=new T.Group();grupo.add(modelo.grupo);
 const geometria=new T.CylinderGeometry(1,1,1,7),corda=new T.MeshStandardMaterial({color:modelo.cores.corda,roughness:.75}),haste=new T.MeshStandardMaterial({color:"#d6b57a",roughness:.78});
 const segmentos=[new T.Mesh(geometria,corda),new T.Mesh(geometria,corda),new T.Mesh(geometria,haste)];
 grupo.add(...segmentos);const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),eixo=new T.Vector3(0,1,0);
 function ligar(m:T.Mesh,ax:number,ay:number,az:number,bx:number,by:number,bz:number,r:number){
  a.set(ax,ay,az);b.set(bx,by,bz);d.subVectors(b,a);const len=d.length();
  m.visible=len>1e-5;if(!m.visible)return;m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(eixo,d.multiplyScalar(1/len));m.scale.set(r,len,r);
 }
 function atualizar(e:{pegada:number;altura:number;tensao:number;corda:number;nock:number;visivel?:boolean}){
  grupo.visible=e.visivel!==false;if(!grupo.visible)return;
  const {pegada,altura,tensao}=e,lateral=.07,centro=pegada-.05-e.corda;modelo.atualizar({pegada,altura,tensao,lateral});
  for(let i=0;i<2;i++){const p=modelo.ponta(i===0?-1:1);ligar(segmentos[i],pegada+p.x,lateral+p.y,altura+p.z,centro,lateral,altura,.0065);}
  segmentos[2].visible=e.nock>.3;if(segmentos[2].visible)ligar(segmentos[2],centro,lateral,altura,pegada+.24,lateral,altura,.009*e.nock);
 }
 let destruido=false;
 return {grupo,modelo,segmentos,atualizar,triangulos:modelo.triangulos+3*(geometria.index?.count??0)/3,chamadas:modelo.grupo.children.length+3,destruir(){if(destruido)return;destruido=true;grupo.removeFromParent();modelo.destruir();geometria.dispose();corda.dispose();haste.dispose();}};
}
