import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,expandirQuadroLimiar,quadroLimiar,type BiomaLimiar,type EstadoLimiar} from "./limiar.ts";
import {planejarEmboscadaWilddraw,AVISO_EMBOSCADA_TICKS} from "./emboscadaWilddraw.ts";
import {temaOndaCapituloWilddraw} from "./objetivoCapituloWilddraw.ts";
import {TICKS_ONDA,TICKS_CHEFE,TICKS_SUBCHEFE} from "./combateWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {BIOMAS_WILDDRAW} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import {abrirCampanhaWilddraw,versaoOndasCapituloWilddraw,salvarCapituloWilddraw} from "../../components/games/jogos/limiar/campanhaWilddraw.ts";
import {rotaReinicioCapituloWilddraw} from "./reinicioCapituloWilddraw.ts";
import {desserializar} from "./espelho.ts";
const V={direcao:null,a:false,b:false} as const;
const dist=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
function partida(bioma:BiomaLimiar,ativa=true,n=1,evento=false){
 let seed=1;while(temaOndaCapituloWilddraw(seed,2,bioma,3)!=="emboscada")seed++;
 const e=criarLimiar({modo:"expedicao",bioma,semente:seed,sementeCombate:41,bots:Array.from({length:n},()=>null),combateV3:true,fluxoV2:true,objetivosCapituloV1:true,objetivosBiomaV1:true,ondasTaticasV1:ativa?true:undefined,capituloInicial:2,terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true,perigosCapituloV1:true,...(evento?{evento:{id:"oficial",nome:"Oficial"}}:{})});
 for(const j of e.jogadores)if(e.ofertas[j.id])aplicarCartaLimiar(e,j,e.ofertas[j.id].cartas[0]);
 for(let i=0;i<100&&e.fase!=="batalha";i++)passoLimiar(e,e.jogadores.map(()=>V));
 assert.equal(e.fase,"batalha");
 e.monstros=[];const intervalo=Math.max(300,Math.floor((750-3*32)*.85));
 e.tempoCapitulo=Math.ceil(2*TICKS_ONDA/intervalo)*intervalo-1;
 return e;
}
function passo(e:EstadoLimiar,n=1){for(let i=0;i<n;i++)passoLimiar(e,e.jogadores.map(()=>V));}
test("os vinte biomas geram avisos reais em dois flancos e entradas caminháveis, sem mudar mapa",()=>{
 for(const b of BIOMAS_WILDDRAW){
  const e=partida(b.id),mapa=mapaDaPartidaWilddraw(e)!;passo(e);const a=e.emboscadaV1;assert.ok(a,b.id);assert.equal(e.monstros.length,0);assert.equal(a.chega-a.inicio,AVISO_EMBOSCADA_TICKS);
  assert.ok(a.pontos.every(p=>mapa.anda(p.x,p.y,.55)&&dist(e.jogadores[0],p)>=3.6),b.id);
  const [p,q]=a.pontos,j=e.jogadores[0];assert.ok(((p.x-j.x)*(q.x-j.x)+(p.y-j.y)*(q.y-j.y))/(dist(p,j)*dist(q,j))<=-.49,b.id);
  passo(e,AVISO_EMBOSCADA_TICKS-1);assert.equal(e.monstros.length,0,b.id);passo(e);assert.equal(e.emboscadaV1,undefined);assert.equal(e.monstros.length,4,b.id);
  assert.ok(a.pontos.every(p=>e.monstros.some(m=>dist(p,m)<.23)),b.id);assert.equal(mapaDaPartidaWilddraw(e),mapa);assert.equal(e.ultimaEmboscadaV1,3);assert.ok(j.hp>0);
 }
});
test("grupo, ponto ocupado, morte e ausência de par não materializam perto dos jogadores",()=>{
 const e=partida("jardim",true,2);passo(e);const a=e.emboscadaV1!;assert.ok(a);assert.ok(a.pontos.every(p=>e.jogadores.every(j=>dist(p,j)>=3.6)));
 e.jogadores[0].x=a.pontos[0].x;e.jogadores[0].y=a.pontos[0].y;passo(e,AVISO_EMBOSCADA_TICKS);assert.equal(e.emboscadaV1,undefined);assert.equal(e.monstros.length,0);
 const pontos=[{x:2,y:2},{x:3,y:2},{x:4,y:2}],j=[{x:14,y:8}];assert.equal(planejarEmboscadaWilddraw(3,7200,1,pontos,j,()=>true),undefined);
});
test("espelho preserva aviso, rejeita coordenadas falsas e relógio inválido; legado imediato, eventos isolados",()=>{
 const e=partida("geada");passo(e);const a=e.emboscadaV1!,q=desserializar(quadroLimiar(e,0)) as EstadoLimiar;assert.deepEqual(expandirQuadroLimiar(q)?.emboscadaV1,a);
 assert.equal(expandirQuadroLimiar({...q,emboscadaV1:{...a,chega:a.chega+1}}),null);
 assert.equal(expandirQuadroLimiar({...q,emboscadaV1:{...a,pontos:[a.pontos[0],a.pontos[0]]}}),null);
 assert.equal(expandirQuadroLimiar({...q,ondasTaticasV1:undefined}),null);
 const l=partida("geada",false);passo(l);assert.equal(l.emboscadaV1,undefined);assert.equal(l.monstros.length,4);
 const ev=partida("geada",true,1,true);passo(ev);assert.equal(ev.ondasTaticasV1,undefined);assert.equal(ev.emboscadaV1,undefined);
});
test("guardiões no relógio original e sem aviso pendente após chefe",()=>{
 const e=partida("eclipse");passo(e);assert.ok(e.emboscadaV1);
 e.tempoCapitulo=TICKS_SUBCHEFE-1;passo(e);assert.equal(e.subchefeInvocado,true);assert.ok(e.monstros.some(m=>m.classe==="subchefe"));
 e.tempoCapitulo=TICKS_CHEFE-1;passo(e);assert.equal(e.chefeInvocado,true);assert.ok(e.monstros.some(m=>m.classe==="chefe"));assert.equal(e.emboscadaV1,undefined);
});
test("histórico preserva versão original e só próximo capítulo recebe a regra",()=>{
 const dados=new Map<string,string>(),storage={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>{dados.set(k,v);}};
 const nova=abrirCampanhaWilddraw(storage,"nova",()=>19);assert.equal(nova.ondasTaticasV1,true);assert.equal(versaoOndasCapituloWilddraw(storage,"nova",19,1,"jardim"),true);
 salvarCapituloWilddraw(storage,"antiga",{raiz:20,capitulo:1,bioma:"jardim"});
 salvarCapituloWilddraw(storage,"antiga",{raiz:20,capitulo:2,bioma:"geada",ondasTaticasV1:true});
 assert.equal(versaoOndasCapituloWilddraw(storage,"antiga",20,1,"jardim"),undefined);
 assert.equal(versaoOndasCapituloWilddraw(storage,"antiga",20,2,"geada"),true);
 assert.equal(versaoOndasCapituloWilddraw(storage,"antiga",20,2,"jardim"),undefined);
 const e=partida("jardim");e.fase="fim";assert.equal(rotaReinicioCapituloWilddraw(e)?.ondasTaticasV1,true);
});
