import assert from "node:assert/strict";
import { test } from "node:test";
import { criarLimiar, passoLimiar, quadroLimiar, expandirQuadroLimiar } from "./limiar.ts";
import { criarObjetivoCapituloWilddraw, atualizarObjetivoCapituloWilddraw, tipoObjetivoCapituloWilddraw, temaOndaCapituloWilddraw, sortearInimigoTemaCapituloWilddraw, resumoCapituloObjetivoWilddraw } from "./objetivoCapituloWilddraw.ts";
import { TICKS_CHEFE,TICKS_SUBCHEFE,TICKS_ONDA } from "./combateWilddraw.ts";
import { mapaDaPartidaWilddraw } from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import { BIOMAS_WILDDRAW } from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import { desserializar } from "./espelho.ts";
const V={direcao:null,a:false,b:false} as const;
const A={...V,a:true};
function partida(capitulo:number, opt=true){
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:271,sementeCombate:71,bots:[null],combateV3:true,fluxoV2:true,objetivosCapituloV1:opt?true:undefined,capituloInicial:capitulo,terrenoProcedural:true,campoNovo:true});
  passoLimiar(e,[A]);return e;
}

test("ciclo de campanha de quatro tipos, determinístico por capítulo/bioma e pontos alcançáveis",()=>{
 assert.deepEqual(Array.from({length:8},(_,i)=>tipoObjetivoCapituloWilddraw(i+1)),["sobrevivencia","resgate","defesa","exploracao","sobrevivencia","resgate","defesa","exploracao"]);
 for(const c of BIOMAS_WILDDRAW){
   const e=criarLimiar({modo:"expedicao",bioma:c.id,semente:23,sementeCombate:9,bots:[null],combateV3:true,fluxoV2:true,objetivosCapituloV1:true,capituloInicial:2,terrenoProcedural:true,campoNovo:true});
   const m=mapaDaPartidaWilddraw(e)!;
   const lugar={pontos:m.pontos,centro:m.centro,livre:(p:{x:number;y:number})=>m.anda(p.x,p.y,.5)};
   const o=criarObjetivoCapituloWilddraw(2,23,c.id,lugar);
   assert.equal(o.tipo,"resgate",c.id);
   assert.deepEqual(o,criarObjetivoCapituloWilddraw(2,23,c.id,lugar));
   assert.equal(e.objetivoCapitulo?.objeto,o.objeto);
   assert.ok(o.alvos.length>=2&&o.alvos.every(a=>m.anda(a.x,a.y,.5)),c.id);
 }
});

test("resgate real não progride longe/caído, exige permanência, mantém concluído",()=>{
 const e=partida(2),o=e.objetivoCapitulo!,j=e.jogadores[0],a=o.alvos[0];
 e.monstros=[];j.x=a.x;j.y=a.y;
 for(let i=0;i<45;i++)passoLimiar(e,[V]);
 assert.equal(a.progresso,45);
 j.x=a.x+2;j.y=a.y;
 passoLimiar(e,[V]);assert.equal(a.progresso,43);
 for(const alvo of o.alvos){j.x=alvo.x;j.y=alvo.y;for(let i=0;i<alvo.meta;i++)passoLimiar(e,[V]);}
 assert.ok(o.concluido);
 assert.match(resumoCapituloObjetivoWilddraw(o,200).contador,/Meta concluída/);
});

test("defesa contabiliza somente presença viva sem inimigos no círculo, permite retomar",()=>{
 const e=partida(3),o=e.objetivoCapitulo!,a=o.alvos[0];
 const j={x:a.x,y:a.y,hp:100};
 atualizarObjetivoCapituloWilddraw(o,1,[j],[{x:a.x,y:a.y,vida:10}]);assert.equal(a.progresso,0);
 atualizarObjetivoCapituloWilddraw(o,2,[{...j,hp:0}],[]);assert.equal(a.progresso,0);
 for(let i=0;i<a.meta;i++)atualizarObjetivoCapituloWilddraw(o,i,[j],[]);
 assert.ok(o.concluido);
});

test("exploração visita três lugares reais; não libera capítulo enquanto faltar meta mesmo se chefe vencido",()=>{
 const e=partida(4),o=e.objetivoCapitulo!,j=e.jogadores[0],a=o.alvos[0];
 const terreno=e.andarCenario,bioma=e.bioma,semente=e.sementeTerreno;
 e.chefeVencido=true;e.chefeInvocado=true;e.subchefeInvocado=true;e.tempoCapitulo=TICKS_CHEFE;e.monstros=[];
 passoLimiar(e,[V]);assert.equal(e.andar,4);assert.equal(o.concluido,false);
 for(let i=0;i<a.meta;i++){j.x=a.x;j.y=a.y;passoLimiar(e,[V]);}
 assert.equal(e.andar,4);assert.equal(e.andarCenario,terreno);assert.equal(e.bioma,bioma);assert.equal(e.sementeTerreno,semente);
 for(const b of o.alvos.slice(1))for(let i=0;i<b.meta;i++){j.x=b.x;j.y=b.y;passoLimiar(e,[V]);}
 assert.equal(e.andar,5);assert.equal(e.objetivoCapitulo?.tipo,"sobrevivencia");
});

test("chefes continuam nos 5/10 min e ondas não trocam campo; sobreviver exige ambos",()=>{
 const e=partida(1),o=e.objetivoCapitulo!,m=mapaDaPartidaWilddraw(e)!;
 e.tempoCapitulo = TICKS_ONDA - 1;passoLimiar(e,[V]);assert.equal(e.onda,2);assert.equal(m,mapaDaPartidaWilddraw(e));
 e.tempoCapitulo=TICKS_SUBCHEFE-1;passoLimiar(e,[V]);assert.ok(e.monstros.some(m=>m.classe==="subchefe"));assert.equal(e.subchefeInvocado,true);
 e.tempoCapitulo=TICKS_CHEFE-1;passoLimiar(e,[V]);assert.ok(e.monstros.some(m=>m.classe==="chefe"));assert.equal(o.concluido,true);assert.equal(e.andar,1);
 e.jogadores[0].hp=0;passoLimiar(e,[V]);assert.equal(e.fase,"fim");assert.equal(e.vitória,false);
});

test("tema da onda é determinístico, classes variadas e limites de boss intactos",()=>{
 const temas=Array.from({length:60},(_,i)=>temaOndaCapituloWilddraw(23,3,"geada",i+1));
 assert.equal(temas[0],"mista");assert.equal(temas[1],"mista");assert.equal(new Set(temas).size,4);
 for(const tema of temas){const x=sortearInimigoTemaCapituloWilddraw(6,()=>.1,tema);assert.ok(!["subchefe","chefe"].includes(x.classe));}
});

test("partida antiga e modos não campanha não são modificados; quadro de rede mantém meta e replay termina",()=>{
 const legado=partida(2,false);assert.equal(legado.objetivoCapitulo,undefined);
 const outro=criarLimiar({modo:"surto",bioma:"jardim",semente:1,bots:[null],combateV3:true,objetivosCapituloV1:true});assert.equal(outro.objetivoCapitulo,undefined);
 const e=partida(2);const espelho=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;
 assert.deepEqual(espelho.objetivoCapitulo,e.objetivoCapitulo);
 e.capituloReplay=true;e.chefeVencido=true;e.chefeInvocado=true;e.subchefeInvocado=true;e.monstros=[];e.tempoCapitulo=TICKS_CHEFE;e.objetivoCapitulo!.concluido=true;
 passoLimiar(e,[V]);assert.equal(e.fase,"fim");assert.equal(e.vitória,true);assert.equal(e.andar,2);
});
