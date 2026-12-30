import { type BiomaLimiar, type EstadoLimiar } from "@/react-app/utils/games/limiar";
import { type AvatarConfig } from "../../../../utils/avatar";
import { type ImpactoFlechaWilddraw } from "../../../../utils/games/impactoFlechaWilddraw.ts";
import { type ArmaFantasiaWilddraw } from "./catalogoArmasFantasiaWilddraw";
import { type FamiliarIdWilddraw } from "./catalogoFamiliaresPermanentesWilddraw";
import { type RegistroDerrotasWilddraw } from "./derrotaVisualWilddraw.ts";
import { type DestaqueAtivoWilddraw } from "./destaquesVfxWilddraw";
import { type NivelDesempenhoWilddraw } from "./desempenhoWilddraw";
import {criarRecursosCenaLimiarWilddraw} from './recursosCenaLimiarWilddraw';
import {prepararQuadroCenaLimiarWilddraw} from './prepararQuadroCenaLimiarWilddraw';
import {renderizarQuadroCenaLimiarWilddraw} from './renderizarQuadroCenaLimiarWilddraw';
export {PALETA_LIMIAR} from './paletaLimiarWilddraw';
export function criarCenaLimiar(palco:HTMLElement, hud:HTMLCanvasElement, bioma:BiomaLimiar, cores:readonly string[], atualizarArte?:()=>void, zoomPrevia=1, avatares?:readonly AvatarConfig[], fitMapa=false){const recursosCena=criarRecursosCenaLimiarWilddraw(palco, hud, bioma, cores, atualizarArte, zoomPrevia, avatares, fitMapa);if(!recursosCena)return null;return {
get mobsVisiveis(){return recursosCena.mobsVisiveis;},
ajustarPrevia(zoom:number,x:number,y:number){if(recursosCena.zoomPrevia>1){
      recursosCena.zoomEnsaio=Math.max(1.4,Math.min(3,zoom));recursosCena.deslocamentoEnsaio={x,y};
      recursosCena.mobCamada.reiniciarPrevia();recursosCena.animacaoCombate.limpar();recursosCena.movimentos.clear();recursosCena.reacoes.clear();recursosCena.quedas.clear();recursosCena.tempoMovimento=undefined;recursosCena.presentes.clear();recursosCena.eliminados.clear();recursosCena.esconder();
    }},
desenhar(e:EstadoLimiar, t:number, w:number, h:number, dpr:number, fx:readonly {impactoFlechaV1?:ImpactoFlechaWilddraw;golpeArma?:ArmaFantasiaWilddraw;danoContatoArma?:number;x:number;y:number;r:number;c:string;t:number;visual?:number;deX?:number;deY?:number;orbitaVisual?:number;laminaVisual?:number;laminaCores?:string[];criticoVisual?:boolean;impactoCritico?:number;efeitoVisual?:number;origemLamina?:{x:number;y:number};alvosLamina?:{x:number;y:number}[];familiar?:{tipo:number;origem:{x:number;y:number;z:number}};familiarPermanente?:FamiliarIdWilddraw}[], proprio=0, alfa=1, remota=false, derrotas?:RegistroDerrotasWilddraw, destaques:readonly DestaqueAtivoWilddraw[]=[], nivelMinimoFeedback=0, nivelDesempenho?:NivelDesempenhoWilddraw){const quadro=prepararQuadroCenaLimiarWilddraw(recursosCena,e, t, w, h, dpr, fx, proprio, alfa, remota, derrotas, destaques, nivelMinimoFeedback, nivelDesempenho);return quadro===false?false:renderizarQuadroCenaLimiarWilddraw(recursosCena,quadro);},
pontoJogador(x:number,y:number,z:number,w:number,h:number){
      recursosCena.proj.set(x,-y,z+recursosCena.elevar(x,y)+recursosCena.elevarTorre(x,y)).project(recursosCena.cam);
      return {x:(recursosCena.proj.x*.5+.5)*w,y:(.5-recursosCena.proj.y*.5)*h};
    },
ponto(x:number,y:number,z:number,w:number,h:number){
      recursosCena.proj.set(x,-y,z+recursosCena.elevar(x,y)).project(recursosCena.cam);
      return {x:(recursosCena.proj.x*.5+.5)*w,y:(.5-recursosCena.proj.y*.5)*h};
    },
esconder:recursosCena.esconder,
destruir(){if(recursosCena.morto)return;recursosCena.morto=true;recursosCena.vfxFlecha.destruir();recursosCena.filaVfxFlecha.limpar();recursosCena.filaVfxMeteoro.limpar();recursosCena.mobCamada.destruir();for(const {arco} of recursosCena.arcosPorJogador.values())arco.destruir();recursosCena.arcosPorJogador.clear();for(const {modelo} of recursosCena.armasPorJogador.values())modelo.destruir();recursosCena.armasPorJogador.clear();for(const a of recursosCena.arqueiros.values())a.destruir();recursosCena.arqueiros.clear();for(const {modelo} of recursosCena.permanentes.values())modelo.destruir();recursosCena.permanentes.clear();recursosCena.tela.removeEventListener("webglcontextlost",recursosCena.perdeu);recursosCena.tela.removeEventListener("webglcontextrestored",recursosCena.voltou);recursosCena.lotes.forEach(o=>o.dispose());recursosCena.geometrias.forEach(g=>g.dispose());recursosCena.materiais.forEach(m=>m.dispose());if(recursosCena.terrenoMontado)recursosCena.liberar(recursosCena.terrenoMontado);recursosCena.limparMapasJardim();recursosCena.fontes.forEach(({fonte})=>recursosCena.liberar(fonte));recursosCena.gl.dispose();recursosCena.gl.forceContextLoss();recursosCena.tela.remove();}
};}
