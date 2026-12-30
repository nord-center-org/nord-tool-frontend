import assert from "node:assert/strict";
import { test } from "node:test";
import { criarLimiar, passoLimiar, quadroLimiar, expandirQuadroLimiar } from "./limiar.ts";
import { criarObjetivoCapituloWilddraw, atualizarObjetivoCapituloWilddraw, tipoObjetivoCapituloWilddraw, temaOndaCapituloWilddraw, sortearInimigoTemaCapituloWilddraw, resumoCapituloObjetivoWilddraw, PERFIS_OBJETIVO_BIOMA_WILDDRAW, tipoObjetivoBiomaWilddraw, validarObjetivoBiomaWilddraw } from "./objetivoCapituloWilddraw.ts";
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
 const tFim=TICKS_ONDA-1;e.tempoCapitulo=tFim;passoLimiar(e,[V]);assert.equal(e.onda,2);assert.equal(m,mapaDaPartidaWilddraw(e));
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


import {objetivoNarrativoWilddraw} from "../../components/games/jogos/limiar/narrativaWilddraw.ts";
import {rotaReinicioCapituloWilddraw} from "./reinicioCapituloWilddraw.ts";
test("20 formatos de bioma alternam os quatro tipos e mudam os parâmetros jogáveis, livro igual ao motor",()=>{
 const assinaturas=new Set<string>(),tiposCap2=new Set<string>();
 for(const b of BIOMAS_WILDDRAW){
  const perfil=PERFIS_OBJETIVO_BIOMA_WILDDRAW[b.id];assert.equal(new Set(perfil.ordem).size,4);assert.equal(tipoObjetivoBiomaWilddraw(1,b.id),"sobrevivencia");
  const tipos=new Set<string>();assinaturas.add(JSON.stringify([perfil.ordem,perfil.quantidade,perfil.tempo,perfil.raio,perfil.disposicao]));
  for(let cap=2;cap<=5;cap++){
   const e=criarLimiar({modo:"expedicao",bioma:b.id,semente:23,sementeCombate:9,bots:[null],combateV3:true,fluxoV2:true,objetivosCapituloV1:true,objetivosBiomaV1:true,capituloInicial:cap,terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true});
   const o=e.objetivoCapitulo!,mapa=mapaDaPartidaWilddraw(e)!;
   assert.equal(o.formatoBiomaV1,b.id);assert.equal(o.tipo,tipoObjetivoBiomaWilddraw(cap,b.id),b.id+":"+cap);tipos.add(o.tipo);if(cap===2)tiposCap2.add(o.tipo);
   assert.ok(validarObjetivoBiomaWilddraw(o,b.id,cap));assert.ok(o.alvos.every(a=>mapa.anda(a.x,a.y,.5)));
   const outro=criarLimiar({modo:"expedicao",bioma:b.id,semente:23,sementeCombate:91,bots:[null],combateV3:true,fluxoV2:true,objetivosCapituloV1:true,objetivosBiomaV1:true,capituloInicial:cap,terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true});
   assert.deepEqual(outro.objetivoCapitulo,o);
   const livro=objetivoNarrativoWilddraw({raiz:23,capitulo:cap,bioma:b.id,qualidadeCampoV2:true,objetivosBiomaV1:true});assert.equal(livro.tipo,o.tipo);assert.equal(livro.quantidade,o.alvos.length);assert.equal(livro.contador,resumoCapituloObjetivoWilddraw(o,0).contador);assert.equal(livro.formato,perfil.nome);
   const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)));assert.deepEqual(q?.objetivoCapitulo,o);
  }
  assert.equal(tipos.size,4);
 }
 assert.equal(assinaturas.size,20);assert.equal(tiposCap2.size,4);
});
test("dois postos de defesa reais, cada um exige tempo e não avança contestado",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"eclipse",semente:23,bots:[null],combateV3:true,objetivosCapituloV1:true,objetivosBiomaV1:true,capituloInicial:2,terrenoProcedural:true,campoNovo:true});
 const o=e.objetivoCapitulo!,a=o.alvos[0],b=o.alvos[1];assert.equal(o.tipo,"defesa");assert.equal(o.alvos.length,2);
 assert.match(resumoCapituloObjetivoWilddraw(o,0).contador,/0\/2/);
 const j={x:a.x,y:a.y,hp:100};atualizarObjetivoCapituloWilddraw(o,1,[j],[{x:a.x,y:a.y,vida:10}]);assert.equal(a.progresso,0);
 for(let k=0;k<a.meta;k++)atualizarObjetivoCapituloWilddraw(o,k,[j],[]);
 assert.equal(a.progresso,a.meta);assert.equal(b.progresso,0);assert.equal(o.concluido,false);assert.match(resumoCapituloObjetivoWilddraw(o,0).contador,/1\/2/);
 for(let k=0;k<b.meta;k++)atualizarObjetivoCapituloWilddraw(o,k,[{...j,x:b.x,y:b.y}],[]);assert.ok(o.concluido);
 const malo={...o,alvos:[{...a,meta:1},b]};assert.equal(validarObjetivoBiomaWilddraw(malo,e.bioma,e.andar),false);
});
test("formato novo por capítulo preserva tentativa antiga, avança só em campanha real, retry e replay",()=>{
 const legado=criarLimiar({modo:"expedicao",bioma:"jardim",semente:9,bots:[null],combateV3:true,fluxoV2:true,objetivosCapituloV1:true,objetivosBiomaAposAvancoV1:true,terrenoProcedural:true,campoNovo:true});
 assert.equal(legado.objetivoCapitulo?.formatoBiomaV1,undefined);
 passoLimiar(legado,[A]);legado.fase="batalha";legado.ofertas={};legado.chefeVencido=true;legado.chefeInvocado=true;legado.subchefeInvocado=true;legado.monstros=[];legado.tempoCapitulo=TICKS_CHEFE;passoLimiar(legado,[V]);
 assert.equal(legado.andar,2);assert.equal(legado.objetivosBiomaV1,true);assert.equal(legado.objetivoCapitulo?.formatoBiomaV1,legado.bioma);
 legado.fase="fim";assert.equal(rotaReinicioCapituloWilddraw(legado)?.objetivosBiomaV1,true);
 const replay=criarLimiar({modo:"expedicao",bioma:"geada",semente:9,bots:[null],combateV3:true,objetivosCapituloV1:true,objetivosBiomaV1:true,objetivosBiomaAposAvancoV1:true,capituloReplay:true,capituloInicial:3});
 assert.equal(replay.objetivosBiomaV1,true);assert.equal(replay.objetivosBiomaAposAvancoV1,undefined);
 const evento=criarLimiar({modo:"expedicao",bioma:"jardim",semente:9,bots:[null],combateV3:true,objetivosCapituloV1:true,objetivosBiomaV1:true,objetivosBiomaAposAvancoV1:true,evento:{id:"qa",nome:"QA"}});
 assert.equal(evento.objetivosBiomaV1,undefined);assert.equal(evento.objetivosBiomaAposAvancoV1,undefined);
 const invalido=desserializar(quadroLimiar(replay,0)) as typeof replay;invalido.objetivoCapitulo!.formatoBiomaV1="jardim";assert.equal(expandirQuadroLimiar(invalido),null);
});
