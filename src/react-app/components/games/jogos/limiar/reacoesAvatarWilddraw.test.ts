import assert from "node:assert/strict";
import {test} from "node:test";
import {criarReacaoAvatarWilddraw,poseReacaoAvatarWilddraw,SEM_REACAO_AVATAR,formaReacaoMobWilddraw} from "./reacoesAvatarWilddraw.ts";
test("reação ao dano tem intensidade proporcional, compressão e recuperação temporária",()=>{
 const leve=poseReacaoAvatarWilddraw(.065,.25,-1,0),forte=poseReacaoAvatarWilddraw(.065,.8,-1,0);
 assert.ok(Math.abs(forte.pesoX)>Math.abs(leve.pesoX)*2);
 assert.ok(forte.altura<leve.altura);assert.ok(forte.inclinacaoFrente<0);
 const lado=poseReacaoAvatarWilddraw(.065,.8,0,1);assert.ok(lado.pesoY>0&&lado.inclinacaoLado<0);assert.ok(Math.abs(lado.pesoX)<.001);
 assert.deepEqual(poseReacaoAvatarWilddraw(.5,.8),SEM_REACAO_AVATAR);
});
test("sinais derivados de HP recebido disparam uma única reação sem afetar cura, HP ou colisão",()=>{
 const a=criarReacaoAvatarWilddraw();assert.deepEqual(a.atualizar({dt:0,hp:100,maxHp:100}),SEM_REACAO_AVATAR);
 assert.deepEqual(a.atualizar({dt:1/60,hp:90,maxHp:100}),SEM_REACAO_AVATAR);
 let r=a.atualizar({dt:.06,hp:90,maxHp:100});assert.ok(r.forca>0);
 for(let i=0;i<12;i++)r=a.atualizar({dt:1/30,hp:90,maxHp:100});assert.deepEqual(r,SEM_REACAO_AVATAR);
 assert.deepEqual(a.atualizar({dt:1/60,hp:96,maxHp:100}),SEM_REACAO_AVATAR);
 a.atualizar({dt:1/60,hp:70,maxHp:100});assert.ok(a.atualizar({dt:.06,hp:70,maxHp:100}).forca>.8);
 assert.deepEqual(a.atualizar({dt:1/60,hp:0,maxHp:100}),SEM_REACAO_AVATAR);
});


test("criaturas absorvem dano sem mudar a posicao; chefe tem peso maior e volta a silhueta original",()=>{
 const a=criarReacaoAvatarWilddraw();a.atualizar({dt:0,hp:100,maxHp:100});a.atualizar({dt:1/60,hp:75,maxHp:100});const f=a.atualizar({dt:.06,hp:75,maxHp:100}).forca;
 const comum=formaReacaoMobWilddraw(f,"simples"),chefe=formaReacaoMobWilddraw(f,"chefe"),leve=formaReacaoMobWilddraw(f*.35,"simples");
 assert.ok(comum.z<leve.z&&comum.z<chefe.z&&chefe.z<1);assert.ok(comum.x>chefe.x&&comum.x===comum.y);
 let r;for(let i=0;i<15;i++)r=a.atualizar({dt:1/30,hp:75,maxHp:100});assert.deepEqual(formaReacaoMobWilddraw(r!.forca,"simples"),{x:1,y:1,z:1});
 assert.deepEqual(formaReacaoMobWilddraw(NaN,"simples"),{x:1,y:1,z:1});
});
