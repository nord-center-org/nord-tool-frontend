export { type RotaArcoWilddraw, type ConsequenciaArcoWilddraw } from "./contratosConsequenciaArcoWilddraw.ts";
import { type RotaArcoWilddraw, type Alvo, type ConsequenciaArcoWilddraw } from "./contratosConsequenciaArcoWilddraw.ts";
import type {EstadoLimiar,Ponto} from "./tiposEstadoLimiarWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {pontoSeguroPerigosWilddraw} from "./perigosCapituloWilddraw.ts";
import {obstaculosDestrutiveisWilddraw} from "./destruicaoWilddraw.ts";



const dist=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
const hash=(s:number,n:number)=>{let h=(s^Math.imul(n+1,0x9e3779b9))>>>0;h=Math.imul(h^(h>>>16),0x85ebca6b);return (h^(h>>>13))>>>0;};
export const DADOS_ROTA_ARCO_WILDDRAW={
 investigar:{nome:"Rastro do eco",acao:"Siga e decifre os dois vestígios",feito:"Mensagem do eco decifrada",cor:"#aff2e9",raio:.82,meta:36,quantidade:2},
 selar:{nome:"Vigília da passagem",acao:"Proteja o posto até concluir a vigília",feito:"Vigília concluída",cor:"#ffc979",raio:1.55,meta:180,quantidade:1},
} as const;
/** Escolha determinística por capítulo; não gasta sorteio de combate nem desloca o terreno. */
export function prepararConsequenciaArcoWilddraw(e:EstadoLimiar,rota:RotaArcoWilddraw|"nenhum",concluida=false){
 if(!e.arcoNarrativoV1||e.arcoNarrativoFixadoV1||e.modo!=="expedicao"||e.tituloEvento||e.capituloReplay||!e.combateV3||e.fase!=="batalha"||(e.tempoCapitulo??0)!==0)return;
 e.arcoNarrativoFixadoV1=true;if(rota==="nenhum")return;
 const mapa=mapaDaPartidaWilddraw(e);if(!mapa)return;
 const p=DADOS_ROTA_ARCO_WILDDRAW[rota],obstaculos=obstaculosDestrutiveisWilddraw(e),fixos=[...(e.objetivoCapitulo?.alvos??[]).map(a=>({...a,r:a.raio})),...(e.objetosBiomaV1?.objetos??[]).map(a=>({...a,r:1.3})),...(e.segredoCapituloV1?[{...e.segredoCapituloV1,r:1.3}]:[]),...(e.acontecimentoV1?[{...e.acontecimentoV1,r:2.1}]:[])];
 const livres=mapa.pontos.filter(q=>mapa.anda(q.x,q.y,.55)&&dist(q,mapa.centro)>=3.5&&dist(q,mapa.centro)<=10&&e.jogadores.every(j=>dist(q,j)>=3.2)&&!obstaculos.some(o=>o.tipo==="pedra"&&dist(o,q)<o.r+.6)&&pontoSeguroPerigosWilddraw(e.perigosCapitulo,q)&&fixos.every(a=>dist(a,q)>=a.r+p.raio+.15));
 const alvos:Alvo[]=[];
 for(let i=0;i<p.quantidade;i++){
  const candidatos=livres.filter(q=>alvos.every(a=>dist(a,q)>=3.2));
  if(!candidatos.length)return;
  const q=candidatos[hash((e.sementeTerreno??0)^e.andar,i+(rota==="selar"?37:11))%candidatos.length];
  alvos.push({x:q.x,y:q.y,meta:p.meta,progresso:concluida?p.meta:0});
 }
 e.consequenciaArcoV1={capitulo:e.andar,rota,alvos,concluida};
}
/** Os vestígios são visitados na ordem; vigília exige presença humana e área sem inimigos. */
export function avancarConsequenciaArcoWilddraw(e:EstadoLimiar){
 const m=e.consequenciaArcoV1;if(!m||m.concluida||m.capitulo!==e.andar||e.fase!=="batalha"||Object.keys(e.ofertas).length)return;
 const alvo=m.alvos.find(a=>a.progresso<a.meta);if(!alvo)return;
 const p=DADOS_ROTA_ARCO_WILDDRAW[m.rota],j=e.jogadores.find(j=>!j.bot&&j.hp>0&&dist(j,alvo)<=p.raio&&(m.rota==="selar"||!j.estáAndando));
 const contestada=m.rota==="selar"&&e.monstros.some(a=>a.vida>0&&dist(a,alvo)<=p.raio);
 if(j&&!contestada)alvo.progresso=Math.min(alvo.meta,alvo.progresso+1);
 else if(m.rota==="investigar")alvo.progresso=0;
 if(m.alvos.every(a=>a.progresso===a.meta)){m.concluida=true;return j;}
}
export function resumoConsequenciaArcoWilddraw(m:ConsequenciaArcoWilddraw){
 const p=DADOS_ROTA_ARCO_WILDDRAW[m.rota],a=m.alvos.find(a=>a.progresso<a.meta),n=m.alvos.filter(a=>a.progresso===a.meta).length;
 return {...p,texto:m.concluida?p.feito:m.rota==="investigar"?p.nome+" "+n+"/2"+(a?.progresso?" · "+Math.floor(a.progresso/a.meta*100)+"%":""):p.nome+" "+Math.floor((a?.progresso??0)/60)+"/3s"};
}
export function validarConsequenciaArcoWilddraw(v:unknown,capitulo:number){
 if(v===undefined)return true;if(!v||typeof v!=="object")return false;
 const m=v as ConsequenciaArcoWilddraw;if(m.capitulo!==capitulo||(m.rota!=="selar"&&m.rota!=="investigar")||typeof m.concluida!=="boolean"||!Array.isArray(m.alvos))return false;
 const p=DADOS_ROTA_ARCO_WILDDRAW[m.rota];return m.alvos.length===p.quantidade&&m.alvos.every((a,i)=>a&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=0&&a.x<=28&&a.y>=0&&a.y<=18&&a.meta===p.meta&&Number.isInteger(a.progresso)&&a.progresso>=0&&a.progresso<=p.meta&&m.alvos.slice(0,i).every(b=>dist(a,b)>=3.2&&(a.progresso===0||b.progresso===b.meta)))&&m.concluida===m.alvos.every(a=>a.progresso===a.meta);
}
