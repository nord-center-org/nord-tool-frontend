import test from "node:test";
import assert from "node:assert/strict";
import {criarGravadorCampanhaEconomiaWilddraw,estendePrefixoCampanhaEconomiaWilddraw,ticksPrefixoCampanhaEconomiaWilddraw} from "./gravadorCampanhaEconomiaWilddraw.ts";
import type {RegrasCampanhaEconomiaWilddraw,QuadroCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw.ts";
import {codificarEstadoNativo} from "../../comum/estadoSlotNativo.ts";
const regras:RegrasCampanhaEconomiaWilddraw={versao:"campanha-inicial-v1",idPartida:"1234567890abcdef1234567890abcdef",raiz:99,sementeCombate:102,bioma:"jardim",capitulo:1};
const mover={direcao:null,eixoX:.431,eixoY:-.21,a:false,b:false};
test("checkpoint retorna ao estado exato do motor via replay e continua RLE sem confiar em snapshot",()=>{
 const a=criarGravadorCampanhaEconomiaWilddraw(regras);a.passo(mover,a.estado.ofertas[0].cartas[0]);
 for(let i=0;i<480;i++)a.passo(mover,a.estado.ofertas[0]?.cartas[0]??null);
 const p=a.checkpoint(),b=criarGravadorCampanhaEconomiaWilddraw(regras,p.quadros);
 assert.equal(codificarEstadoNativo(b.estado),codificarEstadoNativo(a.estado));
 for(let i=0;i<360;i++){a.passo(mover,a.estado.ofertas[0]?.cartas[0]??null);b.passo(mover,b.estado.ofertas[0]?.cartas[0]??null);}
 assert.equal(codificarEstadoNativo(a.estado),codificarEstadoNativo(b.estado));assert.deepEqual(a.checkpoint(),b.checkpoint());
 assert.ok(estendePrefixoCampanhaEconomiaWilddraw(p.quadros,b.checkpoint().quadros));assert.equal(ticksPrefixoCampanhaEconomiaWilddraw(b.checkpoint().quadros),841);
});
test("prefixo não pode reescrever ações e erro de ação não gera prova",()=>{
 const p:QuadroCampanhaEconomiaWilddraw[]=[[10,0,0,0,null,false]],q:QuadroCampanhaEconomiaWilddraw[]=[[15,0,0,0,null,false],[1,1,0,0,null,false]];
 assert.ok(estendePrefixoCampanhaEconomiaWilddraw(p,q));
 assert.ok(!estendePrefixoCampanhaEconomiaWilddraw(q,p));
 assert.ok(!estendePrefixoCampanhaEconomiaWilddraw(p,[[10,1,0,0,null,false]]));
 const a=criarGravadorCampanhaEconomiaWilddraw(regras);assert.throws(()=>a.passo(mover,"carta-falsa"));assert.throws(()=>a.checkpoint());
 assert.equal(ticksPrefixoCampanhaEconomiaWilddraw([[2,0,0,0,"carta",false]]),undefined);
});
