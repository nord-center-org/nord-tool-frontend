import type {JogadorComEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {criarGravadorCampanhaEconomiaV3} from "./gravadorCampanhaEconomiaV3Wilddraw.ts";
import {cargaInicialEconomiaV2} from "./replayCampanhaEconomiaV2Wilddraw.ts";
import type {RegrasCampanhaEconomiaV3} from "./replayCampanhaEconomiaV3Wilddraw.ts";
import {codificarEstadoNativo} from "../../comum/estadoSlotNativo.ts";
const regras:RegrasCampanhaEconomiaV3={versao:"campanha-aprimorada-v3",idPartida:"1234567890abcdef1234567890ab0002",raiz:99,sementeCombate:102,bioma:"bosque-invertido",capitulo:2,repeticao:false,carga:{...Object.fromEntries(Object.entries(cargaInicialEconomiaV2()).map(([s,ficha])=>[s,{ficha,nivel:0,encanto:null,gemas:[]}])),arco:{ficha:"arco-raiz-antiga",nivel:5,encanto:null,gemas:[null,null]}},vagasLoot:473};
test("checkpoint V3 reproduz capítulo, carga, RNG e passos de novo aparelho sem snapshot",()=>{
 const a=criarGravadorCampanhaEconomiaV3(regras);
 for(let i=0;i<481;i++)a.passo({direcao:null,eixoX:.4,eixoY:.2,a:false,b:false},a.estado.ofertas[0]?.cartas[0]??null);
 const prefixo=a.checkpoint(),b=criarGravadorCampanhaEconomiaV3(regras,prefixo.quadros);
 assert.deepEqual(b.checkpoint(),prefixo);assert.equal(codificarEstadoNativo(a.estado),codificarEstadoNativo(b.estado));
 for(let i=0;i<120;i++){const entrada={direcao:null,eixoX:-.2,eixoY:.3,a:false,b:false};a.passo(entrada,a.estado.ofertas[0]?.cartas[0]??null);b.passo(entrada,b.estado.ofertas[0]?.cartas[0]??null);}
 assert.deepEqual(a.checkpoint(),b.checkpoint());assert.equal(codificarEstadoNativo(a.estado),codificarEstadoNativo(b.estado));
 assert.equal((b.estado.jogadores[0] as JogadorComEquipamentoWilddraw).equipamentoPermanenteV1?.aprimoramentos?.arco?.nivel,5);assert.equal(b.estado.andar,2);assert.equal(b.terminou(),false);
});
test("erro de ação torna prova inválida; não emite checkpoint adulterado",()=>{
 const a=criarGravadorCampanhaEconomiaV3(regras);
 assert.throws(()=>a.passo({direcao:null,a:false,b:false},"inexistente"));
 assert.throws(()=>a.checkpoint());
});
