import assert from "node:assert/strict";
import test from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar} from "./limiar.ts";
const V={direcao:null,a:false,b:false} as const;
test("Aliado caído só reanima por presença contínua e perde progresso ao afastar",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:29,combateV3:true,fluxoV2:true,bots:[null,null]});
 for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}
 passoLimiar(e,[V,V]);const caido=e.jogadores[0],vivo=e.jogadores[1];caido.hp=0;caido.resgate=0;caido.x=12;caido.y=9;vivo.x=12.5;vivo.y=9;vivo.cdPulso=1e6;vivo.invulnerável=1e6;vivo.familiares=[];vivo.órbitas=[];e.barreiras=[];e.pulsos=[];
 for(const m of e.monstros){m.x=2;m.y=2;m.frio=1e6;m.proximo=1e6;}
 for(let i=0;i<60;i++)passoLimiar(e,[V,V]);assert.equal(caido.hp,0);assert.equal(caido.resgate,60);
 vivo.x=18;for(let i=0;i<10;i++)passoLimiar(e,[V,V]);assert.equal(caido.resgate,40);assert.equal(caido.hp,0);
 vivo.x=12.5;for(let i=0;i<69;i++)passoLimiar(e,[V,V]);assert.equal(caido.resgate,109);assert.equal(caido.hp,0);
 passoLimiar(e,[V,V]);assert.equal(caido.hp,Math.round(caido.teto*.36));assert.ok(caido.invulnerável>e.passo);
});
