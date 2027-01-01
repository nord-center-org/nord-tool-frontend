import * as T from "three";
import { criarParticulasNordRender } from "../../render/vfx/particulasNordRender.ts";
import { fontesEffekseerNord, carregarEffekseerNord } from "../../render/vfx/effekseerRecursosNord";
import type { NivelQualidade as NivelRender } from "../../render/qualidadeNordRender.ts";
import { type NivelQualidade } from "../../../../utils/games/mundo/particulas.ts";
import type { Carro } from "../../../../utils/games/caos.ts";
import { CAOS_VFX, traseiraCaos, PortaoTickCaos } from "./efeitosCaosRegras.ts";

const NIVEIS:Record<NivelRender,NivelQualidade>={baixa:0,media:1,alta:2,ultra:3};
/** Visual somente: cota de marcas, efeitos cortados antes da geometria de jogo. */
export function criarEfeitosCaos(renderer:T.WebGLRenderer,cena:T.Scene){
  const particulas=criarParticulasNordRender(renderer,cena,fontesEffekseerNord,carregarEffekseerNord,0,417,undefined,{nativo:false,opacidadeMax:.55});
  const geo=new T.PlaneGeometry(.16,.48),mat=new T.MeshBasicMaterial({color:"#14171c",transparent:true,opacity:.37,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const marcas=new T.InstancedMesh(geo,mat,256);marcas.name="CaosMarcasPneus";marcas.instanceMatrix.setUsage(T.DynamicDrawUsage);marcas.count=0;marcas.frustumCulled=false;cena.add(marcas);
  const o=new T.Object3D(),portao=new PortaoTickCaos();let indice=0,nivel:NivelRender="baixa",morto=false;
  function perfil(n:NivelRender){
    if(morto||nivel===n)return;nivel=n;
    // A composição pós-processada não preserva a profundidade no framebuffer final.
    // Apenas o perfil direto médio usa o Effekseer nativo; nos demais, Points na cena.
    particulas.definirNativo(n==="media");particulas.mudarNivel(NIVEIS[n]);
    if(n==="media")void particulas.preparar(NIVEIS[n]);
  }
  function marcasDrift(c:Carro){
    for(const lado of [-.67,.67]){
      const p=traseiraCaos(c,.76,lado);o.position.set(...p);o.rotation.set(-Math.PI/2,0,-c.ang+Math.PI/2,"YXZ");o.updateMatrix();
      marcas.setMatrixAt(indice,o.matrix);indice=(indice+1)%256;marcas.count=Math.min(256,marcas.count+1);
    }
    marcas.instanceMatrix.needsUpdate=true;
  }
  function tick(passo:number,carros:readonly Carro[]){
    if(morto)return;
    const emitir=portao.avancar(passo,nivel==="baixa"?12:8);if(!emitir)return;
    // Apenas ticks reais/recebidos, sem emissões por quadro parado ou pausa.
    for(const c of carros){
      if(c.fora||!c.derrapando||Math.abs(c.vel)<.12)continue;
      if(emitir.marca)marcasDrift(c);
      if(emitir.poeira){
        const p=traseiraCaos(c,.94);p[1]=.12;particulas.disparar("poeira",p,CAOS_VFX.poeira,false);
      }
    }
  }
  const limpar=()=>{if(morto)return;particulas.limpar();marcas.count=0;indice=0;portao.limpar();};
  return{perfil,tick,limpar,impacto(x:number,z:number){particulas.disparar("faisca",[x,.27,z],CAOS_VFX.impacto);},
    destruido(x:number,z:number){particulas.disparar("explosao",[x,.28,z],CAOS_VFX.explosao);},
    nitro(c:Carro){const p=traseiraCaos(c);p[1]=.28;particulas.disparar("faisca",p,{...CAOS_VFX.nitro,direcao:[-Math.cos(c.ang),.12,-Math.sin(c.ang)]},false);},
    passo(dt:number){particulas.passo(dt);},desenhar(camera:T.Camera){particulas.desenhar(camera);},
    get diagnostico(){return{nativas:particulas.ativos,fallback:particulas.particulasFallback,marcas:marcas.count,estado:particulas.estado};},
    destruir(){if(morto)return;limpar();morto=true;particulas.destruir();marcas.removeFromParent();marcas.dispose();geo.dispose();mat.dispose();}
  };
}
