import test from "node:test";import assert from "node:assert/strict";
import {permitePausaGlobalWilddraw,entradaMenuWilddraw,pausaLocalSolicitadaWilddraw} from "./pausaWilddraw.ts";
import {criarLimiar,passoLimiar,aplicarCartaLimiar} from "../../../../utils/games/limiar.ts";
import {ENTRADA_VAZIA} from "../../../../utils/games/bombas.ts";
test("Wilddraw só pausa global no solo; outros jogos preservados e Start remoto não abre menu do host",()=>{assert.equal(permitePausaGlobalWilddraw(true,false),true);assert.equal(permitePausaGlobalWilddraw(true,true),false);assert.equal(permitePausaGlobalWilddraw(false,true),true);assert.equal(pausaLocalSolicitadaWilddraw([1],0),false);assert.equal(pausaLocalSolicitadaWilddraw([0,1],0),true);assert.equal(pausaLocalSolicitadaWilddraw([1],-1),false);});
test("menu pessoal neutraliza somente a vaga do anfitrião; motor de coop continua e aliado se movimenta",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:21,sementeCombate:21,fluxoV2:true,combateV3:true,bots:[null,null]});for(let i=0;i<180&&e.fase!=="batalha";i++){for(const j of e.jogadores)if(e.ofertas[j.id])aplicarCartaLimiar(e,j,e.ofertas[j.id].cartas[0]);passoLimiar(e,[ENTRADA_VAZIA,ENTRADA_VAZIA]);}
 const [a,b]=e.jogadores;assert.equal(e.fase,"batalha");const host={x:a.x,y:a.y},aliado={x:b.x,y:b.y},passo=e.passo;const original=[{...ENTRADA_VAZIA,eixoX:1},{...ENTRADA_VAZIA,eixoY:1}];const entradas=entradaMenuWilddraw(original,0,true);assert.deepEqual(entradas[0],ENTRADA_VAZIA);assert.equal(entradas[1],original[1]);assert.equal(original[0].eixoX,1);assert.equal(entradaMenuWilddraw(original,0,false),original);
 for(let i=0;i<20;i++)passoLimiar(e,entradas);assert.equal(e.passo,passo+20);assert.deepEqual({x:a.x,y:a.y},host);assert.notDeepEqual({x:b.x,y:b.y},aliado);
});
