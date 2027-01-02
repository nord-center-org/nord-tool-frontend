import {test} from "node:test";
import assert from "node:assert/strict";
import {poseQuedaAvatarWilddraw,criarQuedaAvatarWilddraw} from "./quedaAvatarWilddraw.ts";
test("queda cede os joelhos e se acomoda, direção real e biotipo alteram o movimento",()=>{
 const a=poseQuedaAvatarWilddraw(.18,"robusto",1,0),b=poseQuedaAvatarWilddraw(.18,"compacto",1,0);
 assert.ok(b.compressao>a.compressao);
 assert.ok(poseQuedaAvatarWilddraw(.6,"equilibrado",1,0).rotY>0);
 assert.ok(poseQuedaAvatarWilddraw(.6,"equilibrado",-1,0).rotY<0);
 assert.ok(poseQuedaAvatarWilddraw(.6,"equilibrado",0,1).rotX<0);
 assert.equal(poseQuedaAvatarWilddraw(2).finalizada,true);
});
test("derrota persiste sem reiniciar, revive reseta e direção é fixada no instante confirmado",()=>{
 const a=criarQuedaAvatarWilddraw("esguio");
 assert.equal(a.atualizar({dt:.1,hp:100}),undefined);
 const i=a.atualizar({dt:.04,hp:0,dirX:0,dirY:1})!;
 const j=a.atualizar({dt:.1,hp:0,dirX:1,dirY:0})!;
 assert.ok(j.idade>i.idade&&j.rotX<0&&j.rotY===0);
 for(let n=0;n<30;n++)a.atualizar({dt:.1,hp:0});
 assert.equal(a.atualizar({dt:.1,hp:0})!.finalizada,true);
 assert.equal(a.atualizar({dt:.1,hp:20}),undefined);
 assert.ok(a.atualizar({dt:.1,hp:0,dirX:1,dirY:0})!.idade<.2);
});
