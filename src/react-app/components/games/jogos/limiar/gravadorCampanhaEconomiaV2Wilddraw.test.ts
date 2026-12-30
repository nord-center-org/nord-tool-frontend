import test from "node:test";
import assert from "node:assert/strict";
import {criarGravadorCampanhaEconomiaV2} from "./gravadorCampanhaEconomiaV2Wilddraw.ts";
import {cargaInicialEconomiaV2,type RegrasCampanhaEconomiaV2} from "./replayCampanhaEconomiaV2Wilddraw.ts";
import {codificarEstadoNativo} from "../../comum/estadoSlotNativo.ts";
const regras:RegrasCampanhaEconomiaV2={versao:"campanha-loot-v2",idPartida:"1234567890abcdef1234567890ab0002",raiz:99,sementeCombate:102,bioma:"bosque-invertido",capitulo:2,repeticao:false,carga:{...cargaInicialEconomiaV2(),arco:"arco-raiz-antiga"},vagasLoot:473};
test("checkpoint V2 reproduz capítulo, carga, RNG e passos de novo aparelho sem snapshot",()=>{
 const a=criarGravadorCampanhaEconomiaV2(regras);
 for(let i=0;i<481;i++)a.passo({direcao:null,eixoX:.4,eixoY:.2,a:false,b:false},a.estado.ofertas[0]?.cartas[0]??null);
 const prefixo=a.checkpoint(),b=criarGravadorCampanhaEconomiaV2(regras,prefixo.quadros);
 assert.deepEqual(b.checkpoint(),prefixo);assert.equal(codificarEstadoNativo(a.estado),codificarEstadoNativo(b.estado));
 for(let i=0;i<120;i++){const entrada={direcao:null,eixoX:-.2,eixoY:.3,a:false,b:false};a.passo(entrada,a.estado.ofertas[0]?.cartas[0]??null);b.passo(entrada,b.estado.ofertas[0]?.cartas[0]??null);}
 assert.deepEqual(a.checkpoint(),b.checkpoint());assert.equal(codificarEstadoNativo(a.estado),codificarEstadoNativo(b.estado));
 assert.equal(b.estado.andar,2);assert.equal(b.terminou(),false);
});
test("erro de ação torna prova inválida; não emite checkpoint adulterado",()=>{
 const a=criarGravadorCampanhaEconomiaV2(regras);
 assert.throws(()=>a.passo({direcao:null,a:false,b:false},"inexistente"));
 assert.throws(()=>a.checkpoint());
});
