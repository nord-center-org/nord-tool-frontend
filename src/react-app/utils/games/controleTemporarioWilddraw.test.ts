import test from "node:test";
import assert from "node:assert/strict";
import {EntradasRemotas,lerEntrada} from "./sala.ts";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar} from "./limiar.ts";
const V={direcao:null,a:false,b:false} as const;
const D={...V,desconectado:true} as const;
function partida(modo:"expedicao"|"arena"|"objetivos"|"surto"|"selo"="expedicao"){
 const e=criarLimiar({modo,bioma:"jardim",semente:173,sementeCombate:173,bots:[null,null],fluxoV2:true,combateV3:true,rotaObjetivosV2:modo==="objetivos"?true:undefined});
 for(const o of Object.values(e.ofertas))aplicarCartaLimiar(e,e.jogadores[o.id],o.cartas[0]);
 passoLimiar(e,[V,V]);return e;
}
test("sinal vem de desconexão real, limpa toque e volta com entrada neutra",()=>{
 const r=new EntradasRemotas();
 r.receber(2,{x:"direita",a:true,b:true,p:true});
 r.soltar(2);
 assert.deepEqual(r.ler(2),{x:null,a:false,b:false,p:false});
 assert.equal(r.vagaDesconectada(2),true);
 r.receber(2,{desconectado:false});
 assert.equal(r.vagaDesconectada(2),true);
 r.receber(2,{x:null,a:false,b:false,p:false,desconectado:true});
 assert.equal(r.vagaDesconectada(2),false);
 assert.equal("desconectado" in lerEntrada({desconectado:true}),false);
 assert.equal(r.vagaDesconectada(0),false);
});
test("piloto temporário conserva vaga humana e continua em campo, controle volta sem recriar",()=>{
 const e=partida(),j=e.jogadores[1],antes={x:j.x,y:j.y},nivel=j.nível;
 e.barreiras=[];e.monstros[0].x=j.x+6;e.monstros[0].y=j.y;
 passoLimiar(e,[V,D]);assert.equal(j.controleTemporarioV1,true);
 assert.equal(j.bot,null);assert.equal(j.nível,nivel);assert.equal(e.jogadores[1],j);assert.notDeepEqual({x:j.x,y:j.y},antes);
 const q=expandirQuadroLimiar(quadroLimiar(e,1));assert.equal(q?.jogadores[1].controleTemporarioV1,true);
 const x=j.x;passoLimiar(e,[V,{...V,direcao:"esquerda"}]);assert.equal(j.controleTemporarioV1,undefined);assert.ok(j.x<x);
 assert.equal(e.jogadores[1],j);assert.equal(j.bot,null);
});
test("arena não substitui jogador e não confunde inatividade",()=>{
 const e=partida("arena");passoLimiar(e,[V,D]);assert.equal(e.jogadores[1].controleTemporarioV1,undefined);
 const c=partida();passoLimiar(c,[V,V]);assert.equal(c.jogadores[1].controleTemporarioV1,undefined);
});

test("oferta de partida não trava a equipe durante a queda, guarda atributos e equipamento",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:173,sementeCombate:173,bots:[null,null],fluxoV2:true,combateV3:true});
 const j=e.jogadores[1],o=e.ofertas[1];assert.ok(o?.cartas.length);
 j.armaV1="besta";j.armaPrincipalV1="besta";j.hp=77;
 const hp=j.hp,arma=j.armaV1,cartas=j.cartas.length;
 passoLimiar(e,[V,D]);
 assert.equal(e.ofertas[1],undefined);assert.equal(j.cartas.length,cartas+1);
 assert.ok(o.cartas.includes(j.cartas.at(-1)!));
 assert.equal(j.bot,null);assert.equal(j.armaV1,arma);assert.equal(e.jogadores[1],j);
 assert.ok(j.hp>=hp);assert.equal(j.controleTemporarioV1,true);
 passoLimiar(e,[V,V]);assert.equal(j.controleTemporarioV1,undefined);
 assert.equal(j.armaPrincipalV1,"besta");assert.equal(j.bot,null);
});

test("outros modos cooperativos casuais e rota sem decisão automática de história",()=>{
 for(const modo of ["objetivos","surto","selo"] as const){
  const e=partida(modo);passoLimiar(e,[V,D]);assert.equal(e.jogadores[1].controleTemporarioV1,true,modo);
  assert.equal(e.jogadores[1].bot,null);
  assert.equal(expandirQuadroLimiar(quadroLimiar(e,1))?.jogadores[1].controleTemporarioV1,true);
 }
 const e=partida("objetivos");
 assert.ok(e.rotaObjetivos);
 e.fase="ofertas";e.rotaObjetivos.escolha={opcoes:["limpar","resistir"],indice:0,autor:0};
 passoLimiar(e,[D,V]);assert.equal(e.rotaObjetivos.escolha?.autor,1);
 passoLimiar(e,[D,D]);assert.ok(e.rotaObjetivos.escolha);assert.equal(e.fase,"ofertas");
});
