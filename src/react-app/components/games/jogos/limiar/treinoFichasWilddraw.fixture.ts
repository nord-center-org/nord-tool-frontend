import {criarLimiar,passoLimiar,aplicarCartaLimiar,LARGURA_LIMIAR,ALTURA_LIMIAR,type EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {gerarPedidoTreinoEventoWilddraw} from "./eventosWilddraw.ts";
import {mapaDaPartidaWilddraw} from "./mapaPartidaWilddraw.ts";
import {configurarTreinoFichasWilddraw} from "./treinoFichasMotorWilddraw.ts";
const d=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
export function iniciarFixtureTreinoFicha(edicao:string,agora:Date,partida:string,clock=()=>agora){
 const p=gerarPedidoTreinoEventoWilddraw(edicao,agora);if(!p?.bioma||p.evento?.semente===undefined)throw Error("edição");
 const e=criarLimiar({modo:p.modo,bioma:p.bioma,semente:p.evento.semente,sementeCombate:p.evento.semente,evento:p.evento,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true});
 if(!configurarTreinoFichasWilddraw(e,p.evento,{conta:1,partida,local:0,previa:false,ranqueado:false,privada:false},clock))throw Error("sessão");
 return e;
}

export function simularTreino(e:EstadoLimiar, max=18000){
 let dx=0,dy=0;
 for(let n=0;n<max&&e.fase!=="fim";n++){
  const j=e.jogadores[0],o=e.ofertas[0];
  if(o){const prioridade=["regente","constelacao","espectro","orbconst","faroleiro","peteco","trindade","quartzo","brasa","gelo","raio","veneno","retorno","rocha","bigorna","colado","frente","reflete","purga","pulso","orvalho","fonte","recipiente","refúgio","sangue"];const carta=e.modo==="surto"?(o.cartas.find(c=>/cura|vida|escudo|nutre|vigor/.test(c))??o.cartas[0]):prioridade.find(c=>o.cartas.includes(c))??o.cartas[0];aplicarCartaLimiar(e,j,carta);passoLimiar(e,[{direcao:null,a:false,b:false}]);continue;}
  if(n%6===0){
   const mapa=mapaDaPartidaWilddraw(e),inimigos=e.monstros.filter(m=>m.vida>0),perto=inimigos.reduce<undefined|typeof inimigos[number]>((m,k)=>!m||d(k,j)<d(m,j)?k:m,undefined);
   const cura=j.hp<j.teto*.82?e.itens.filter(i=>i.tipo==="coração"&&d(i,j)<8).sort((a,b)=>d(a,j)-d(b,j))[0]:undefined;
   const risco=perto?d(perto,j):99;
   let melhor=-Infinity;dx=dy=0;if(e.modo==="selo"&&!cura&&risco>2.8&&risco<8){passoLimiar(e,[{direcao:null,a:false,b:false,eixoX:0,eixoY:0}]);continue;}
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8,c=Math.cos(a),s=Math.sin(a),p={x:j.x+c*.9,y:j.y+s*.9},q={x:j.x+c*.45,y:j.y+s*.45};
    if(p.x<.36||p.y<.36||p.x>LARGURA_LIMIAR-.36||p.y>ALTURA_LIMIAR-.36||mapa&&(!mapa.anda(p.x,p.y,.26)||!mapa.anda(q.x,q.y,.26)))continue;
    const distancia=Math.min(7,...inimigos.map(m=>d(m,p))),margem=Math.min(2,p.x,p.y,LARGURA_LIMIAR-p.x,ALTURA_LIMIAR-p.y);
    const score=(risco<3.5?distancia*2.2:0)+(cura&&risco>1.6?-d(cura,p)*1.3:perto&&risco>5?-d(perto,p):distancia*.1)+margem*.15;
    if(score>melhor){melhor=score;dx=c;dy=s;}
   }
  }
  passoLimiar(e,[{direcao:null,a:false,b:false,eixoX:dx,eixoY:dy}]);
 }
 return e;
}
