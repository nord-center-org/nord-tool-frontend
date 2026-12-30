import {ALTURA_LIMIAR,LARGURA_LIMIAR,criarJogadorBaseLimiar,type EstadoLimiar,type JogadorLimiar,type Ponto} from "./limiar.ts";
import {obstaculosDestrutiveisWilddraw} from "./destruicaoWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";

export type MarcoEntradaWilddraw={andar:number;onda:number;passo:number};
export function marcoEntradaWilddraw(e:EstadoLimiar):MarcoEntradaWilddraw{
 return {andar:e.andar,onda:e.onda??e.andar,passo:e.passo};
}
/** Entrada tardia é exclusivamente cooperativa casual. A transição de ondas não é
 * por si só uma garantia: a posição de entrada é validada separadamente. */
export function janelaEntradaWilddraw(e:EstadoLimiar,marco:MarcoEntradaWilddraw):boolean{
 if(!e.combateV3||!e.fluxoV2||e.capituloReplay||e.sentinela||e.modo==="arena"||e.tituloEvento&&!e.cercoInfinito||e.fase==="fim"||e.jogadores.length>=8)return false;
 if(e.fase==="ofertas"&&!e.monstros.some(m=>m.vida>0)&&!e.pulsos.some(p=>p.inimigo))return true;
 if(e.fase!=="batalha"||e.monstros.some(m=>m.vida>0&&(m.classe==="chefe"||m.classe==="subchefe"||m.tipo==="colosso")))return false;
 return (marco.andar===e.andar&&marco.onda===(e.onda??e.andar))&&e.passo>=marco.passo&&e.passo-marco.passo<=75;
}
const dist=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
/** Não usa RNG do combate, não altera o terreno, os inimigos ou as ofertas.
 * Só ocupa um ponto realmente caminhável perto de um aliado vivo. */
export function prepararEntradaSeguraWilddraw(e:EstadoLimiar,marco:MarcoEntradaWilddraw):JogadorLimiar|null{
 if(!janelaEntradaWilddraw(e,marco))return null;
 const aliados=e.jogadores.filter(j=>j.hp>0&&!j.bot);
 if(!aliados.length)return null;
 const mapa=mapaDaPartidaWilddraw(e),id=e.jogadores.length,obstaculos=obstaculosDestrutiveisWilddraw(e);
 const pontos:Ponto[]=[];
 for(const a of aliados)for(const r of [1.25,1.8,2.4,3])for(let i=0;i<16;i++){
   const t=(i+id*3)*Math.PI/8;
   pontos.push({x:a.x+Math.cos(t)*r,y:a.y+Math.sin(t)*r});
 }
 const p=pontos.find(q=>q.x>=.6&&q.x<=LARGURA_LIMIAR-.6&&q.y>=.6&&q.y<=ALTURA_LIMIAR-.6
  &&(!mapa||mapa.anda(q.x,q.y,.42))
  &&e.jogadores.every(j=>dist(q,j)>1.0)
  &&e.barreiras.every(b=>dist(q,b)>b.r+.6)
  &&obstaculos.every(b=>dist(q,b)>b.r+.6)
  &&(e.perigosCapitulo??[]).every(b=>b.desarmado||dist(q,b)>b.raio+.65)
  &&e.monstros.every(m=>m.vida<=0||dist(q,m)>3.5)
  &&e.pulsos.every(p=>!p.inimigo||dist(q,p)>Math.max(2.5,p.r+1.1)));
 if(!p)return null;
 const j=criarJogadorBaseLimiar(id,null);
 Object.assign(j,p,{moedas:0,diamantes:0,invulnerável:e.passo+75});
 if(e.equilibrioLivreV1)j.equilibrioLivreV1=true;
 return j;
}
