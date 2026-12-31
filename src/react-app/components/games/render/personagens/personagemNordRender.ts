import * as T from "three";
import { queda, type Marcha } from "../../../../utils/games/mundo/animacao.ts";
import { CONFIG_BASE_AVATAR, type ConfigBaseAvatar } from "../../../avatar/configBaseAvatar.ts";
import { escalaMarchaNord, fasePersonagemNord, poseGolpeNord,poseMarchaNord,type PernaNord } from "./posePersonagemNord.ts";
export type EstadoPersonagem="parado"|Marcha|"atacar"|"morrer";
/** Mesmo rig humano original do NordTool, carregado sob demanda; nao leva save ou modelo parcial do Wilddraw. */
export async function criarPersonagemNord(config:ConfigBaseAvatar={...CONFIG_BASE_AVATAR,aparencia:{pecaCima:"mangaLonga",pecaBaixo:"calca",corCalca:"marrom",calcado:"botina",corCalcado:"marrom",tecidoCima:"linho",tecidoBaixo:"sarja",objeto:"livro"}}){
 const [{carregarCorpoHumano,montarBaseAvatarBlender},{esqueletoCorpoHumano},{ligarAnimacaoAvatar}]=await Promise.all([import("../../../avatar/baseAvatarBlender.ts"),import("../../../avatar/corpoHumano.ts"),import("../../../avatar/animacaoAvatar.ts")]);await carregarCorpoHumano();
 const modelo=montarBaseAvatarBlender(config,false,true),visual=modelo.raiz,raiz=new T.Group(),corpo=visual.children[0] as T.Mesh,juntas=corpo.geometry.userData.esqueleto as Float32Array|undefined,esq=esqueletoCorpoHumano();if(!juntas||!esq){modelo.dispose();throw Error("Rig base indisponivel");}
 const p=(nome:string)=>{const i=esq.ossos.indexOf(nome);if(i<0)throw Error(`Osso ausente: ${nome}`);return {x:juntas[i*3+2],y:juntas[i*3+1]};};
 const pernas=["L","R"].map(l=>({quadril:p("upperleg01."+l),joelho:p("lowerleg01."+l),tornozelo:p("foot."+l)})) as [PernaNord,PernaNord];
 const ligado=ligarAnimacaoAvatar(visual,true);if(!ligado){modelo.dispose();throw Error("Rig sem pele");}const rig:NonNullable<typeof ligado>=ligado;raiz.add(visual);let fase=0,morto=false;const caixa=new T.Box3(),parcial=new T.Box3(),inversa=new T.Matrix4(),relativa=new T.Matrix4();
 function atualizar(estado:EstadoPersonagem,t:number,distancia=0){if(morto)return;visual.rotation.x=0;visual.position.y=0;
   if(estado==="andar"||estado==="correr"){fase=fasePersonagemNord(estado,fase,distancia,escalaMarchaNord(estado,pernas));rig.aplicarPose(poseMarchaNord(estado,fase,pernas));}
   else if(estado==="atacar")rig.aplicarPose(poseGolpeNord(t));else if(estado==="morrer"){const q=queda(Number.isFinite(t)?Math.max(0,t):0);rig.aplicarPose({ossos:{"upperarm01.L":[.15,0,.25],"upperarm01.R":[.15,0,-.25],"lowerarm01.L":[-.25,0,0],"lowerarm01.R":[-.25,0,0]}});visual.rotation.x=-T.MathUtils.degToRad(q.angulo);raiz.updateWorldMatrix(true,true);inversa.copy(raiz.matrixWorld).invert();caixa.makeEmpty();visual.traverse(o=>{if(!(o instanceof T.Mesh))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingBox)return;relativa.multiplyMatrices(inversa,o.matrixWorld);caixa.union(parcial.copy(g.boundingBox).applyMatrix4(relativa));});visual.position.y=(caixa.isEmpty()?0:Math.max(0,-caixa.min.y))+q.altura;}else rig.repousar();raiz.updateMatrixWorld(true);
 }
 return {raiz,atualizar,get fase(){return fase;},pernas,destruir(){if(morto)return;morto=true;raiz.removeFromParent();visual.removeFromParent();rig.dispose();modelo.dispose();}};
}