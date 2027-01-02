import test from 'node:test';import assert from 'node:assert/strict';import {contratoCompativel,contratoConfere,mesmaIdentidadeSala} from './contratoSala.ts';
const n={versao:1,protocolo:'nativo',autoridade:'anfitriao',vagas:8,espectadores:12},s={versao:1,protocolo:'snes',autoridade:'servidor-entradas',vagas:5,espectadores:12};
test('legado continua aceito; contrato de cada familia aceita apenas sua autoridade e vagas',()=>{assert.equal(contratoCompativel(undefined,'bombas'),true);assert.equal(contratoCompativel(n,'bombas'),true);assert.equal(contratoCompativel(s,'sn-teste'),true);assert.equal(contratoCompativel(s,'kart'),false);assert.equal(contratoCompativel(n,'sn-teste'),false);});
test('contrato explicito invalido nunca vira legado',()=>{for(const ruim of [[],true,{}, {...n,versao:2},{...n,vagas:999},{...n,autoridade:'servidor'},{...n,espectadores:13}])assert.equal(contratoCompativel(ruim,'cartas'),false);assert.equal(contratoConfere(n,undefined,'cartas'),false);assert.equal(contratoConfere(undefined,n,'cartas'),true);assert.equal(contratoConfere(n,n,'cartas'),true);});


test("null explícito não é ausência de contrato e identidade deve coincidir na reconexão",()=>{
 assert.equal(contratoCompativel(null,"bombas"),false);assert.equal(contratoConfere(undefined,null,"bombas"),false);assert.equal(contratoCompativel(undefined,""),false);
 const ingresso={codigo:"ABCD",jogo:"bombas",vaga:1};
 assert.equal(mesmaIdentidadeSala(ingresso,{...ingresso}),true);
 for(const alterado of [{codigo:"XY2Z"},{jogo:"kart"},{vaga:2},{vaga:"1"},{vaga:undefined}])assert.equal(mesmaIdentidadeSala(ingresso,{...ingresso,...alterado}),false);
});
