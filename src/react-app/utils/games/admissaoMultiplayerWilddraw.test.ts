import assert from "node:assert/strict";
import {test} from "node:test";
import {admitirPendentesCoopWilddraw,atualizarAdmissaoCoopWilddraw,controleCoopWilddraw,criarAdmissaoCoopWilddraw,indiceRemotoWilddraw,validarListaRedeWilddraw,type LugarCoopWilddraw} from "./admissaoMultiplayerWilddraw.ts";
const sala="instancia_1_abc";
const a="ocupante_1_abc",b="ocupante_2_abc",c="ocupante_3_abc";
const v=(vaga:number,vinculo:string,conectado=true)=>({vaga,vinculo,conectado});
const l=(revisao:number,vagas:ReturnType<typeof v>[],retirados?:string[])=>({instancia:sala,revisao,vagas,retirados});
test("não autentica lista duplicada, instância incorreta ou revisão velha",()=>{
 const e=criarAdmissaoCoopWilddraw(sala,[{tipo:"local"}]);
 assert.equal(validarListaRedeWilddraw(l(1,[v(1,a),v(1,b)])),false);
 assert.equal(validarListaRedeWilddraw(l(1,[v(1,a),v(2,a)])),false);
 assert.equal(validarListaRedeWilddraw(l(1,[v(1,a)],[a])),false);
 assert.equal(atualizarAdmissaoCoopWilddraw(e,{...l(1,[v(1,a)]),instancia:"outro_quarto_123"}),e);
 const novo=atualizarAdmissaoCoopWilddraw(e,l(1,[v(1,a)]));assert.equal(atualizarAdmissaoCoopWilddraw(novo,l(0,[v(1,b)])),novo);
});
test("entrada só na fronteira segura e nunca por oferta/tick duplicado",()=>{
 const e=atualizarAdmissaoCoopWilddraw(criarAdmissaoCoopWilddraw(sala,[{tipo:"local"}]),l(1,[v(1,a)]));
 assert.equal(indiceRemotoWilddraw(e,1,a),undefined);
 assert.deepEqual(admitirPendentesCoopWilddraw(e,1,false).acoes,[]);
 const {estado,acoes}=admitirPendentesCoopWilddraw(e,1,true);assert.deepEqual(acoes,[{tipo:"admitir",indice:1,vaga:1,vinculo:a}]);
 assert.equal(indiceRemotoWilddraw(estado,1,a),1);assert.deepEqual(admitirPendentesCoopWilddraw(estado,1,true).acoes,[]);
});
test("desconexão ativa bot temporário e retorno resgata o mesmo índice sem reset",()=>{
 const inicio=criarAdmissaoCoopWilddraw(sala,[{tipo:"local"},{tipo:"remoto",...v(3,a)}]);
 const caiu=atualizarAdmissaoCoopWilddraw(inicio,l(2,[v(3,a,false)]));
 assert.equal(controleCoopWilddraw(caiu,1),"bot-temporario");assert.equal(indiceRemotoWilddraw(caiu,3,a),undefined);
 const voltou=atualizarAdmissaoCoopWilddraw(caiu,l(3,[v(3,a)]));
 assert.equal(controleCoopWilddraw(voltou,1),"humano");assert.equal(indiceRemotoWilddraw(voltou,3,a),1);
 assert.deepEqual(admitirPendentesCoopWilddraw(voltou,1,true).acoes,[]);
});
test("reuso de número de sala não herda personagem, exige retirada confirmada e corte",()=>{
 const inicio=criarAdmissaoCoopWilddraw(sala,[{tipo:"local"},{tipo:"remoto",...v(1,a)}]);
 const conflito=atualizarAdmissaoCoopWilddraw(inicio,l(4,[v(1,b)]));
 assert.equal(indiceRemotoWilddraw(conflito,1,b),undefined);
 const sem=admitirPendentesCoopWilddraw(conflito,2,true);assert.equal(sem.acoes.length,0);
 const retirado=atualizarAdmissaoCoopWilddraw(sem.estado,l(5,[v(1,b)],[a]));
 assert.equal(controleCoopWilddraw(retirado,1),"aguarda-retirada");
 assert.equal(admitirPendentesCoopWilddraw(retirado,3,false).acoes.length,0);
 const novo=admitirPendentesCoopWilddraw(retirado,3,true);
 assert.deepEqual(novo.acoes,[{tipo:"substituir",indice:1,vaga:1,vinculo:b,anterior:a}]);assert.equal(indiceRemotoWilddraw(novo.estado,1,a),undefined);assert.equal(indiceRemotoWilddraw(novo.estado,1,b),1);
});
test("limite oito preserva elenco local e reservas desconectadas, pendentes não ocupam vaga",()=>{
 const elenco:LugarCoopWilddraw[]=[{tipo:"local"},...Array.from({length:6},()=>({tipo:"bot" as const})),{tipo:"remoto",...v(3,a,false)}];
 const cheio=atualizarAdmissaoCoopWilddraw(criarAdmissaoCoopWilddraw(sala,elenco),l(1,[v(3,a,false),v(1,b),v(2,c)]));
 const novo=admitirPendentesCoopWilddraw(cheio,1,true);assert.equal(novo.estado.lugares.length,8);assert.deepEqual(novo.acoes,[]);
 assert.equal(novo.estado.pendentes.length,2);assert.equal(controleCoopWilddraw(novo.estado,7),"bot-temporario");
});
