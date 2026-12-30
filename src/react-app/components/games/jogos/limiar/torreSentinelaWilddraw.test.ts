import {estilosTorreSentinelaWilddraw} from "./estilosTorreSentinelaWilddraw.ts";
import {trajetoSentinelaWilddraw,amostraTrajetoSentinelaWilddraw,cacheTrajetosSentinelaWilddraw} from "./trajetoSentinelaWilddraw.ts";
import assert from "node:assert/strict";
import {test} from "node:test";
import * as T from "three";
import {TORRE_SENTINELA,criarTorreSentinelaWilddraw,elevacaoSentinelaWilddraw,alturaDisparoSentinelaWilddraw,raioDeckSentinelaWilddraw,fundacaoTorreSentinelaWilddraw,fracaoTorreVisualWilddraw,criarRuinaSentinelaWilddraw} from "./torreSentinelaWilddraw.ts";
test("deck contínuo cobre os oito jogadores e deixa espaço para o arco",()=>{
 const tower=criarTorreSentinelaWilddraw("#abd8ae"),box=new T.Box3().setFromObject(tower);
 assert.equal(tower.name,"torre-sentinela-medieval");
 assert.ok(TORRE_SENTINELA.raioDeck*2.2>1.1+.6);assert.ok(TORRE_SENTINELA.raioCorpo*2.2<=.70,"corpo não invade raio de defesa");
 assert.ok(box.min.y<=0&&box.max.y>=TORRE_SENTINELA.deck+.2-0.02);
 assert.ok(box.max.x>=1.02&&box.min.x<=-1.02);
 assert.ok(tower.children.length<70,"geometria repetida instanciada, draw calls limitadas");
 assert.equal(tower.children.filter(c=>c instanceof T.InstancedMesh).length,3);
 const deck=tower.children.filter(c=>c instanceof T.Mesh&&c.geometry instanceof T.CylinderGeometry).find(c=>Math.abs(c.position.y+.04-TORRE_SENTINELA.deck)<1e-6);
 assert.ok(deck,"deck real, sem buracos");assert.ok(raioDeckSentinelaWilddraw(1)*2.2<raioDeckSentinelaWilddraw(8)*2.2);const solo=new T.Box3().setFromObject(criarTorreSentinelaWilddraw("#abd8ae",1));assert.ok(solo.max.x<box.max.x&&solo.max.y===box.max.y);
});
test("disparo parte da altura do deck e desce suavemente, nunca abaixo do alvo",()=>{
 assert.equal(alturaDisparoSentinelaWilddraw(0),elevacaoSentinelaWilddraw());
 assert.equal(alturaDisparoSentinelaWilddraw(2.2),elevacaoSentinelaWilddraw());let ant=Infinity;for(let d=0;d<=5;d+=.05){const z=alturaDisparoSentinelaWilddraw(d);assert.ok(z>=0&&z<=ant);ant=z;}
 assert.equal(alturaDisparoSentinelaWilddraw(5),0);
 assert.ok(elevacaoSentinelaWilddraw()-alturaDisparoSentinelaWilddraw(.01)<.01);
});

test("vinte biomas com materiais exclusivos e motivos presos; fundação abaixo do terreno",()=>{
 assert.equal(estilosTorreSentinelaWilddraw.length,20);
 assert.equal(new Set(estilosTorreSentinelaWilddraw.map(e=>e.nome)).size,20);
 assert.equal(new Set(estilosTorreSentinelaWilddraw.map(e=>e.familia)).size,10);
 const dep=fundacaoTorreSentinelaWilddraw(.4,[.3,.05,.21]);assert.ok(dep>=.4-.05+.10);
 for(const id of ["jardim","geada","cratera-rubra"] as const){
   const torre=criarTorreSentinelaWilddraw("#bbccdd",1,id,dep),box=new T.Box3().setFromObject(torre);
   assert.ok(box.min.y<=-dep+1e-6);
   assert.equal(torre.userData.bioma,id);
   assert.ok(torre.getObjectByName("fundacao-apoiada"));
 }
});
test("flecha mantém inclinação constante, parte do deck no alvo alinhado e ricochete não salta",()=>{
 const p={id:1,x:0,y:0,sx:0,sy:0,vx:1,vy:0,dono:0},centro={x:0,y:0},solo=()=>0,mobs=[{x:5,y:.1,vida:10},{x:1,y:3,vida:10}];
 const t=trajetoSentinelaWilddraw(p,centro,[centro],mobs,solo,2.525);
 assert.equal(t.dist,5);assert.equal(amostraTrajetoSentinelaWilddraw(t,0,0).z,2.525);
 const a=amostraTrajetoSentinelaWilddraw(t,1,0),b=amostraTrajetoSentinelaWilddraw(t,2,0),c=amostraTrajetoSentinelaWilddraw(t,3,0);
 assert.ok(Math.abs((a.z-b.z)-(b.z-c.z))<1e-10);assert.equal(a.pitch,b.pitch);assert.equal(amostraTrajetoSentinelaWilddraw(t,5,0).z,0);
 const cache=cacheTrajetosSentinelaWilddraw();cache.amostrar(1,p,centro,[centro],mobs,solo,2.525);
 const desvio=cache.amostrar(1,{...p,x:2,y:0,vx:0,vy:1},centro,[centro],mobs,solo,2.525);
 assert.ok(Math.abs(desvio.z0-b.z)<1e-10);
 const remoto=trajetoSentinelaWilddraw({...p,x:15,y:9,dono:-1},{x:14,y:9},[{x:14,y:9}],[{x:19,y:9,vida:10}],solo,2.525);
 assert.equal(remoto.x,14);assert.equal(remoto.y,9);
});
test("colapso visual preserva a fundação com ruína baixa e queda de 33 ticks",()=>{
 assert.equal(fracaoTorreVisualWilddraw({integridade:10,sinalDano:0},999),1);
 const queda={integridade:0,sinalDano:100};assert.equal(fracaoTorreVisualWilddraw(queda,100),1);
 assert.ok(fracaoTorreVisualWilddraw(queda,115)<1&&fracaoTorreVisualWilddraw(queda,115)>0);
 assert.equal(fracaoTorreVisualWilddraw(queda,133),0);assert.equal(fracaoTorreVisualWilddraw(queda,400),0);
 const ruina=criarRuinaSentinelaWilddraw("cratera-rubra",.3),box=new T.Box3().setFromObject(ruina);
 assert.ok(box.min.y<=-.299&&box.max.y<.35);
});
