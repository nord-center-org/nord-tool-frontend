import {test} from "node:test";
import assert from "node:assert/strict";
import {poseQuedaAvatarWilddraw,criarQuedaAvatarWilddraw,direcaoQuedaLocalWilddraw} from "./quedaAvatarWilddraw.ts";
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

import {criarDerrotaVisualWilddraw,lerDerrotaVisualWilddraw,motivoArmaDerrotaWilddraw,motivoGolpeDerrotaWilddraw,MOTIVOS_DERROTA_WILDDRAW} from "./derrotaVisualWilddraw.ts";
test("motivos confirmados variam o movimento e preservam repouso final",()=>{
 const poses=MOTIVOS_DERROTA_WILDDRAW.map(m=>poseQuedaAvatarWilddraw(.38,"equilibrado",1,1,m));
 assert.equal(new Set(poses.map(a=>a.rotY.toFixed(4))).size>=8,true);
 for(const m of MOTIVOS_DERROTA_WILDDRAW)assert.equal(poseQuedaAvatarWilddraw(2,"robusto",1,0,m).finalizada,true);
 assert.ok(poseQuedaAvatarWilddraw(.4,"equilibrado",1,0,"impacto").rotY>poseQuedaAvatarWilddraw(.4,"equilibrado",1,0,"gelo").rotY);
 assert.equal(motivoArmaDerrotaWilddraw("adaga"),"corte");assert.equal(motivoArmaDerrotaWilddraw("arco"),"perfuracao");
 assert.equal(motivoArmaDerrotaWilddraw("martelo-pesado",["brasa"]),"brasa");
 assert.equal(motivoGolpeDerrotaWilddraw({fisico:"perfuracao",elemento:"gelo"}),"gelo");
 assert.equal(motivoGolpeDerrotaWilddraw(undefined,true),"ambiente");
});
test("metadado de derrota limitado; causa retida ate reviver",()=>{
 assert.deepEqual(lerDerrotaVisualWilddraw({id:7,motivo:"gelo",dx:3,dy:4}),criarDerrotaVisualWilddraw(7,"gelo",3,4));
 for(const v of [{id:-1,motivo:"gelo",dx:1,dy:0},{id:2,motivo:"inventado",dx:1,dy:0},{id:2,motivo:"gelo",dx:Infinity,dy:0}])assert.equal(lerDerrotaVisualWilddraw(v),undefined);
 const ctl=criarQuedaAvatarWilddraw("equilibrado");
 ctl.atualizar({dt:.1,hp:0,dirX:1,dirY:0,motivo:"gelo"});
 const p=ctl.atualizar({dt:.1,hp:0,dirX:0,dirY:1,motivo:"impacto"})!;
 assert.deepEqual(p,poseQuedaAvatarWilddraw(.2,"equilibrado",1,0,"gelo"));
 ctl.atualizar({dt:.1,hp:100});
 assert.deepEqual(ctl.atualizar({dt:.1,hp:0,dirX:1,dirY:0,motivo:"impacto"}),poseQuedaAvatarWilddraw(.1,"equilibrado",1,0,"impacto"));
});

import {criarRegistroDerrotasWilddraw,poseDerrotaMobWilddraw} from "./derrotaVisualWilddraw.ts";
test("registro isolado por alvo, duplicatas, reanimacao, transicao, rewind e prazo",()=>{
 const r=criarRegistroDerrotasWilddraw(),e={bioma:"jardim",andar:1,passo:60,jogadores:[{id:0,hp:0}],monstros:[]};
 const evento=(tipo:string,id:number,motivo:"gelo"|"impacto"="gelo")=>({tipo,dono:tipo==="queda"?id:0,x:2,y:3,r:.5,derrotaVisual:criarDerrotaVisualWilddraw(id,motivo,1,0)});
 r.sincronizar(e,8);r.capturar(evento("abate",0),8);r.capturar(evento("queda",0,"impacto"),8);r.capturar(evento("abate",0,"impacto"),9);r.capturar(evento("nota",4),9);
 assert.equal(r.mobs.get(0)?.motivo,"gelo");assert.equal(r.jogadores.get(0)?.motivo,"impacto");assert.equal(r.mobs.get(0)?.t,8);assert.equal(r.mobs.size,1);
 r.sincronizar({...e,passo:65,jogadores:[{id:0,hp:20}]},9);assert.equal(r.jogadores.size,0);assert.equal(r.mobs.size,1);
 r.sincronizar({...e,passo:66},11);assert.equal(r.mobs.size,0);
 r.capturar(evento("abate",1),11);r.sincronizar({...e,passo:20},12);assert.equal(r.mobs.size,0);
 r.capturar(evento("abate",2),12);r.sincronizar({...e,bioma:"geada",passo:20},12);assert.equal(r.mobs.size,0);
 for(let i=0;i<100;i++)r.capturar(evento("abate",i),12);assert.equal(r.mobs.size,64);
});
test("queda de criatura preserva toda a sequencia original com ritmos e repousos distintos",()=>{
 const gelo=poseDerrotaMobWilddraw(.4,1,"gelo"),impacto=poseDerrotaMobWilddraw(.4,1,"impacto");
 assert.ok(gelo.fase<impacto.fase);assert.ok(gelo.compressao>impacto.compressao);
 for(const m of MOTIVOS_DERROTA_WILDDRAW){const q=poseDerrotaMobWilddraw(0,1,m);assert.equal(q.fase,0);const f=poseDerrotaMobWilddraw(3,1,m);assert.equal(f.fase,1);assert.equal(f.acabou,true);}
});

test("direcao letal permanece no mundo quando a mira anterior gira o avatar",()=>{
 for(const rot of [0,Math.PI/2,-Math.PI/2,Math.PI,.72]){const q=direcaoQuedaLocalWilddraw(.6,.8,rot);assert.ok(Math.abs(q.x*Math.cos(rot)-q.y*Math.sin(rot)-.6)<1e-9);assert.ok(Math.abs(q.x*Math.sin(rot)+q.y*Math.cos(rot)+.8)<1e-9);}
});
