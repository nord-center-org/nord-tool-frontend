import type {Color,MeshStandardMaterial} from "three";
import type {EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";

export type MaterialKitWilddraw="linho"|"couro"|"la"|"canvas"|"sola"|"bronze";
/** Classificação por peça realmente equipada. Sem aplicação em pele, cabelo, roupa base ou loot raro. */
export function materialKitWilddraw(eq:EquipamentoVisualWilddraw|undefined,nome:string):MaterialKitWilddraw|undefined{
 if(!eq)return;
 if(eq.cabeca==="capuz-linho"&&nome==="capuz de linho")return "linho";
 if(eq.manto==="manto-viajante"&&nome==="capa de viagem")return "la";
 if(eq.manto==="manto-viajante"&&nome==="broche")return "bronze";
 if(eq.torso==="gibao-couro"&&["placa peitoral","costura peitoral"].includes(nome))return "couro";
 if(eq.torso==="gibao-couro"&&nome==="rebite")return "bronze";
 if(eq.maos==="luvas-costura"&&["braçadeira","correia de couro","luva esculpida","costura dos dedos"].includes(nome))return "couro";
 if(eq.pernas==="calcas-viagem"&&nome.startsWith("perna anatômica "))return "canvas";
 if(eq.pernas==="calcas-viagem"&&nome==="joelheira")return "couro";
 if(eq.pes==="botas-vereda"&&["bota","amarras da bota"].includes(nome))return "couro";
 if(eq.pes==="botas-vereda"&&nome==="sola")return "sola";
}
const onda=(n:number)=>.5+.5*Math.cos(n);
const fissura=(n:number)=>Math.pow(onda(n),5);
/** Pátina pintada em coordenadas de bind, com frequência e paleta específicas do material.
 * Nenhuma textura é recalculada por quadro e não há mudança de vértices, pesos ou UV.
 */
export function aplicarAcabamentoKitWilddraw(material:MaterialKitWilddraw|undefined,cor:Color,x:number,y:number,z:number):Color{
 if(!material)return cor;
 const base=cor.clone();let luz=1;
 switch(material){
  case "linho": {const trama=onda(y*89+z*13)*onda(z*97-y*11);luz=.89+.17*trama+.13*onda(y*17+z*21);base.r*=1.07;base.b*=.91;break;}
  case "couro": {const poros=onda(x*63+y*47+z*39)*onda(y*58-z*46);const marcas=fissura(x*11+y*25+z*35+1.7*Math.sin(z*17));luz=.79+.19*poros+.29*marcas;base.r*=1.09;base.g*=.95;break;}
  case "la": {const dobra=onda(y*31+z*2.8+.6*Math.sin(z*9));const fibras=onda(y*74+z*59)*onda(y*39-z*65);luz=.77+.30*dobra+.08*fibras;base.g*=1.08;base.b*=.83;break;}
  case "canvas": {const tecido=onda(x*75+y*57)*onda(z*68+y*24),dobra=onda(z*21+3*Math.sin(y*8));luz=.88+.14*tecido+.13*dobra;base.r*=1.04;base.g*=1.06;base.b*=.90;break;}
  case "sola": luz=.61+.19*onda(x*93+y*15)+.13*onda(z*49-y*63);base.r*=.94;base.g*=.88;base.b*=.80;break;
  case "bronze": luz=.83+.31*onda(x*65+y*53+z*21);base.r*=1.04;base.g*=.97;base.b*=.90;break;
 }
 return base.multiplyScalar(luz);
}
/** A microtextura permanece presa às coordenadas da peça em repouso durante a animação. */
export function codigoMaterialKitWilddraw(m:MaterialKitWilddraw|undefined):number{return m===undefined?0:({linho:1,couro:2,la:3,canvas:4,sola:5,bronze:6} as const)[m];}
export function instalarMicrotexturaKitWilddraw(material:MeshStandardMaterial):void{
 material.customProgramCacheKey=()=>"wilddraw-material-kit-v1";
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace("#include <common>",`#include <common>
  attribute float wdMaterial; attribute vec3 wdCoord; varying float vWdMaterial; varying vec3 vWdCoord;`)
   .replace("#include <begin_vertex>",`#include <begin_vertex>
   vWdMaterial=wdMaterial; vWdCoord=wdCoord;`);
  shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
   varying float vWdMaterial; varying vec3 vWdCoord;
   float wdWave(float t){return cos(t)*(1.-smoothstep(.9,2.8,fwidth(t)));}
   float wdMicro(vec3 p,float m){
     if(m<.5)return 0.;
     // Sem microtextura subpixel no combate distante (evita ruído e custo de ondas).
     if(length(fwidth(p))>.019)return 0.;
     if(m<1.5){float ur=wdWave(p.y*410.+p.z*35.),vr=wdWave(p.z*390.-p.y*32.);return .11*ur*vr+.06*(ur+vr);}
     if(m<2.5){float a=wdWave((p.x+p.y*.79)*210.+p.z*187.+1.7*sin(p.y*61.-p.z*40.)),b=wdWave(p.y*193.-p.z*149.+p.x*97.+1.3*sin(p.z*53.+p.x*44.));return .045*a+.11*a*b+.05*wdWave(p.z*81.+p.y*29.+sin(p.x*31.)*1.2);}
     if(m<3.5){float a=wdWave(p.y*350.+p.z*10.),b=wdWave(p.z*258.-p.x*49.);return .072*a+.055*b+.075*a*b;}
     if(m<4.5){float a=wdWave((p.x+p.y)*370.+p.z*13.),b=wdWave(p.z*305.+p.y*22.);return .07*(a+b)+.075*a*b;}
     if(m<5.5)return .095*wdWave(p.x*153.+p.y*67.)+.04*wdWave(p.z*110.-p.y*89.);
     return .035*wdWave(p.x*95.+p.y*86.+p.z*77.);
   }`)
   .replace("#include <color_fragment>",`#include <color_fragment>
   if(vWdMaterial>.5)diffuseColor.rgb*=1.+wdMicro(vWdCoord,vWdMaterial);`)
   .replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
   if(vWdMaterial>1.5&&vWdMaterial<2.5)roughnessFactor=.72;
   else if(vWdMaterial>.5&&vWdMaterial<5.5)roughnessFactor=.95;
   else if(vWdMaterial>5.5)roughnessFactor=.44;`)
   .replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
   if(vWdMaterial>5.5)metalnessFactor=.36;`);
 };
}