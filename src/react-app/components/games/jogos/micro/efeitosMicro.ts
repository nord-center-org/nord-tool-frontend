import * as T from "three";
import { criarParticulasNordRender } from "../../render/vfx/particulasNordRender.ts";
import { fontesEffekseerNord, carregarEffekseerNord } from "../../render/vfx/effekseerRecursosNord";
import type { NivelQualidade } from "../../render/qualidadeNordRender.ts";
import { MICRO_MEIA_PISTA, alturaVisualMicro, desvioPistaMicro, type PistaMicro } from "../../../../utils/games/microCorrida.ts";
import { MICRO_VFX, traseiraMicro, type EventoEfeitoMicro } from "./efeitosMicroRegras.ts";
const NIVEIS={baixa:0,media:1,alta:2,ultra:3} as const;
/** Efeitos originais em escala unitária; nenhum resultado do visual volta ao motor de jogo. */
export function criarEfeitosMicro(renderer:T.WebGLRenderer,cena:T.Scene,pista:PistaMicro){
 const particulas=criarParticulasNordRender(renderer,cena,fontesEffekseerNord,carregarEffekseerNord,0,317,undefined,{nativo:false,opacidadeMax:.55,escalaNativa:.025});
 const geo=new T.PlaneGeometry(.0042,.015),mat=new T.MeshBasicMaterial({color:"#111822",transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide});
 const marcas=new T.InstancedMesh(geo,mat,192);marcas.name="MicroMarcasPneus";marcas.instanceMatrix.setUsage(T.DynamicDrawUsage);marcas.count=0;marcas.frustumCulled=false;cena.add(marcas);
 const caminho=new T.Vector3(),lateral=new T.Vector3(),normal=new T.Vector3(),matriz=new T.Matrix4();let indice=0,morto=false,nivel:NivelQualidade="baixa";
 const altura=(x:number,z:number)=>Math.abs(desvioPistaMicro(pista,x+.5,z+.5))<=MICRO_MEIA_PISTA+.003?alturaVisualMicro(pista,Math.atan2(z,x)):0;
 function perfil(n:NivelQualidade){if(morto||nivel===n)return;nivel=n;particulas.definirNativo(n==="media");particulas.mudarNivel(NIVEIS[n]);if(n==="media")void particulas.preparar(NIVEIS[n]);}
 function marca(x:number,z:number,ang:number){
  const dx=Math.cos(ang),dz=Math.sin(ang),sx=-dz,sz=dx;
  for(const a of [-.0075,.0075])for(const b of [-.0021,.0021]){
   if(Math.abs(desvioPistaMicro(pista,x+.5+a*dx+b*sx,z+.5+a*dz+b*sz))>MICRO_MEIA_PISTA-.002)return;
  }
  const e=.004;
  caminho.set(dx,(altura(x+e*dx,z+e*dz)-altura(x-e*dx,z-e*dz))/(2*e),dz).normalize();
  lateral.set(sx,(altura(x+e*sx,z+e*sz)-altura(x-e*sx,z-e*sz))/(2*e),sz).normalize();
  normal.crossVectors(lateral,caminho).normalize();lateral.crossVectors(caminho,normal).normalize();
  matriz.makeBasis(lateral,caminho,normal).setPosition(x,altura(x,z)+.0048,z);
  marcas.setMatrixAt(indice,matriz);indice=(indice+1)%192;marcas.count=Math.min(192,marcas.count+1);marcas.instanceMatrix.needsUpdate=true;
 }
 function emitir(eventos:readonly EventoEfeitoMicro[]){
  if(morto)return;
  for(const {tipo,carro:c} of eventos){
   const x=c.x-.5,z=c.y-.5,h=altura(x,z);
   if(tipo==="impacto")particulas.disparar("faisca",[x,h+.013,z],MICRO_VFX.impacto);
   if(tipo==="turbo"){const [tx,tz]=traseiraMicro(c,.030);particulas.disparar("faisca",[tx,altura(tx,tz)+.008,tz],{...MICRO_VFX.turbo,direcao:[-Math.cos(c.angulo),.08,-Math.sin(c.angulo)]},false);}
   if(tipo==="poeira"){const [tx,tz]=traseiraMicro(c,.028);particulas.disparar("poeira",[tx,altura(tx,tz)+.005,tz],MICRO_VFX.poeira,false);}
   if(tipo==="drift"){
    for(const l of [-.014,.014]){const [tx,tz]=traseiraMicro(c,.018,l);marca(tx,tz,c.angulo);}
    if(nivel!=="baixa"){const [tx,tz]=traseiraMicro(c,.028);particulas.disparar("poeira",[tx,altura(tx,tz)+.005,tz],{...MICRO_VFX.poeira,cor:[.48,.52,.58]},false);}
   }
  }
 }
 const limpar=()=>{if(morto)return;particulas.limpar();marcas.count=0;indice=0;};
 return {perfil,emitir,limpar,passo(dt:number){particulas.passo(dt);},desenhar(camera:T.Camera){return particulas.desenhar(camera);},get diagnostico(){return {nativas:particulas.ativos,fallback:particulas.particulasFallback,marcas:marcas.count,estado:particulas.estado};},destruir(){if(morto)return;limpar();morto=true;particulas.destruir();marcas.removeFromParent();marcas.dispose();geo.dispose();mat.dispose();}};
}
