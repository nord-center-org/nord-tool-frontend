import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,escolherRotaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {objetivoLimiar,resumoObjetivoLimiar,TEMPO_OBJETIVO_LIMIAR} from "./objetivosLimiar.ts";
import {criarRotaObjetivosWilddraw,prepararProximaRotaObjetivosWilddraw,confirmarRotaObjetivosWilddraw,criarSegredoRotaWilddraw,revelarSegredoRotaWilddraw,segredoPublicoRotaWilddraw} from "./rotaObjetivosWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
import {desserializar} from "./espelho.ts";
const V={direcao:null,a:false,b:false} as const;
function jogo(seed=71,flag=true,n=1){
 const e=criarLimiar({modo:"objetivos",bioma:"jardim",semente:seed,sementeCombate:99,bots:Array.from({length:n},()=>null),fluxoV2:true,combateV3:true,rotaObjetivosV2:flag?true:undefined,terrenoProcedural:true,campoNovo:true});
 abrir(e);return e;
}
function abrir(e:EstadoLimiar){for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}passoLimiar(e,e.jogadores.map(()=>V));}
function cumprir(e:EstadoLimiar){const tipo=objetivoLimiar(e.andar,e.rotaObjetivos?.atual).id;
 e.jogadores.forEach(j=>{j.invulnerável=1e6;j.cdPulso=1e6;});
 if(tipo==="ecos")e.favor=2+e.jogadores.length*2;
 else if(tipo==="resistir")e.relógio=1;
 else e.monstros=[];
 e.ofertas={};passoLimiar(e,e.jogadores.map(()=>V));
}
test("ordem varia com seed, escolha determina ramo, nenhuma missão repete e guardião é final",()=>{
 const tipos=new Set<string>();
 for(let raiz=1;raiz<=32;raiz++){const a=criarRotaObjetivosWilddraw(raiz);tipos.add(a.atual);assert.deepEqual(a,criarRotaObjetivosWilddraw(raiz));}
 assert.equal(tipos.size,3);
 const a=criarRotaObjetivosWilddraw(17),b=criarRotaObjetivosWilddraw(17);
 assert.equal(prepararProximaRotaObjetivosWilddraw(a,17,0),"escolha");
 assert.equal(prepararProximaRotaObjetivosWilddraw(b,17,0),"escolha");
 assert.equal(confirmarRotaObjetivosWilddraw(a,a.escolha!.opcoes[0],1),false);
 assert.ok(confirmarRotaObjetivosWilddraw(a,a.escolha!.opcoes[0],0));assert.ok(confirmarRotaObjetivosWilddraw(b,b.escolha!.opcoes[1],0));assert.notEqual(a.atual,b.atual);
 for(const r of [a,b]){assert.equal(prepararProximaRotaObjetivosWilddraw(r,17,0),"avancar");assert.equal(prepararProximaRotaObjetivosWilddraw(r,17,0),"avancar");assert.equal(r.atual,"guardiao");assert.equal(new Set(r.usados).size,4);assert.equal(prepararProximaRotaObjetivosWilddraw(r,17,0),"fim");}
});
test("partida real espera escolha sem timer, autor certo decide A/B ou toque e mapas variam em cada etapa",()=>{
 const e=jogo(),m1=mapaDaPartidaWilddraw(e),r=e.rotaObjetivos!,primeira=r.atual;
 assert.equal(e.relógio,primeira==="resistir"?TEMPO_OBJETIVO_LIMIAR:0);
 cumprir(e);assert.ok(r.escolha);assert.equal(e.andar,1);assert.equal(e.fase,"ofertas");
 const p=e.passo,stage=e.stageTimer;
 for(let i=0;i<1200;i++)passoLimiar(e,[V]);
 assert.equal(e.passo,p);assert.equal(e.stageTimer,stage);assert.equal(mapaDaPartidaWilddraw(e),m1);assert.equal(e.andar,1);
 const destino=r.escolha!.opcoes[1];
 assert.equal(escolherRotaLimiar(e,destino,1),false);passoLimiar(e,[{...V,b:true}]);assert.equal(r.escolha!.indice,1);
 passoLimiar(e,[V]);passoLimiar(e,[{...V,a:true}]);
 assert.equal(e.andar,2);assert.equal(r.atual,destino);assert.equal(r.escolha,undefined);assert.ok(e.ofertas[0]);assert.notEqual(mapaDaPartidaWilddraw(e),m1);assert.notEqual(e.bioma,"jardim");abrir(e);
 const mapa2=mapaDaPartidaWilddraw(e),bioma2=e.bioma;cumprir(e);assert.equal(e.andar,3);assert.notEqual(mapaDaPartidaWilddraw(e),mapa2);assert.notEqual(e.bioma,bioma2);abrir(e);
 const mapa3=mapaDaPartidaWilddraw(e);cumprir(e);assert.equal(e.andar,4);assert.equal(r.atual,"guardiao");assert.notEqual(mapaDaPartidaWilddraw(e),mapa3);abrir(e);assert.ok(e.monstros.some(m=>m.classe==="chefe"));
 const chefe=e.monstros.find(m=>m.classe==="chefe")!;e.monstros=[chefe];passoLimiar(e,[V]);assert.equal(e.fase,"batalha");cumprir(e);assert.equal(e.fase,"fim");assert.equal(e.vitória,true);
});
test("segredo opcional de quatro tipos premia somente quem cumpre, uma vez; bot não recebe",()=>{
 const pontos=Array.from({length:9},(_,i)=>({x:10+i,y:12}));const base=[{x:1,y:1,id:0,hp:100,bot:null,abates:0,moedas:0},{x:1,y:1,id:1,hp:100,bot:null,abates:0,moedas:0},{x:1,y:1,id:2,hp:100,bot:"normal",abates:0,moedas:0}];
 const vistos=new Set<string>();
 for(let s=1;s<=60;s++){
   const seg=criarSegredoRotaWilddraw(s,1,"jardim",base,pontos,()=>true);
   if(vistos.has(seg.tipo))continue;vistos.add(seg.tipo);assert.equal(seg.revelado,false);assert.equal(segredoPublicoRotaWilddraw(seg),undefined);
   const j={...base[0]};const bot={...base[2]};const outro={...base[1]};
   if(seg.tipo==="caçada"){j.abates=3;bot.abates=10;}
   if(seg.tipo==="coleta"){j.moedas=6;bot.moedas=99;}
   if(seg.tipo==="incursao"){Object.assign(j,seg.ponto);Object.assign(bot,seg.ponto);}
   const fim=seg.tipo==="impecavel";
   const ganhou=revelarSegredoRotaWilddraw(seg,[j,outro,bot],fim,true);
   assert.deepEqual(ganhou,fim?[0,1]:[0]);assert.deepEqual(revelarSegredoRotaWilddraw(seg,[j,outro,bot],true,true),[]);
   const esp=segredoPublicoRotaWilddraw(seg)!;assert.deepEqual(esp.bases,[]);assert.equal(esp.ponto,undefined);assert.ok(esp.revelado);
 }
 assert.equal(vistos.size,4);
});
test("segredo real pelo jogador em mapa caminhável, prêmio individual e sem vazamento no quadro remoto",()=>{
 let e=jogo(1,true,2);for(let i=2;e.segredoRota?.tipo!=="incursao"&&i<80;i++)e=jogo(i,true,2);
 const seg=e.segredoRota!;assert.equal(seg.tipo,"incursao");const p=seg.ponto!;
 assert.ok(mapaDaPartidaWilddraw(e)?.anda(p.x,p.y,.35));assert.equal(expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!.segredoRota,undefined);
 const a=e.jogadores[0],b=e.jogadores[1],antesA=a.moedas,antesB=b.moedas;a.x=p.x;a.y=p.y;a.invulnerável=1e6;a.cdPulso=1e6;
 passoLimiar(e,[V,V]);assert.ok(seg.revelado);assert.equal(a.moedas,(antesA??0)+seg.premio);assert.equal(b.moedas,antesB);
 assert.equal(e.rotaObjetivos!.segredos,1);const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,1)))!;
 assert.ok(q.segredoRota?.revelado);assert.equal(q.segredoRota?.ponto,undefined);assert.deepEqual(q.segredoRota?.bases,[]);
 passoLimiar(e,[V,V]);assert.equal(a.moedas,(antesA??0)+seg.premio);assert.equal(e.rotaObjetivos!.segredos,1);
});
test("save e espelho preservam escolha de rota; partidas legadas/rankeadas e campanha não recebem flag",()=>{
 const e=jogo();cumprir(e);const r=e.rotaObjetivos!;assert.ok(r.escolha);
 const salvo=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;assert.deepEqual(salvo.rotaObjetivos,r);
 const esp=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.deepEqual(esp.rotaObjetivos,r);
 assert.ok(escolherRotaLimiar(salvo,r.escolha!.opcoes[0],0));assert.equal(salvo.andar,2);
 const legado=jogo(71,false);assert.equal(legado.rotaObjetivos,undefined);assert.equal(resumoObjetivoLimiar(legado).id,"ecos");
 const campanha=criarLimiar({modo:"expedicao",bioma:"jardim",semente:8,bots:[null],combateV3:true,rotaObjetivosV2:true});assert.equal(campanha.rotaObjetivos,undefined);
 const ranqueado=criarLimiar({modo:"objetivos",bioma:"jardim",semente:8,bots:[null],rotaObjetivosV2:true});assert.equal(ranqueado.rotaObjetivos,undefined);
});
