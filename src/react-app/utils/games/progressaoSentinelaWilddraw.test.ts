import assert from "node:assert/strict";
import test from "node:test";
import {próximoNível} from "./limiar.ts";
import {layoutOrbitaDoJogadorWilddraw,posicaoOrbitaDoJogadorWilddraw} from "../../components/games/jogos/limiar/posicaoOrbitaWilddraw.ts";
test("XP moderno cresce estritamente até 200 níveis sem mexer a curva de replay legado",()=>{
 const nova=Array.from({length:201},(_,nível)=>próximoNível({nível},true));
 assert.equal(nova[0],4);assert.ok(nova.every((v,i)=>i===0||v>nova[i-1]));
 assert.ok(nova[10]>14);assert.ok(nova[30]>30);assert.equal(próximoNível({nível:30}),14);
});
test("Todas as luas vivas circulam a torre em ângulos uniformes, depois voltam ao dono no solo",()=>{
 const jogadores=[{id:0,hp:100,x:13,y:9,órbitas:["gelo","brasa"]},{id:1,hp:100,x:15,y:9,órbitas:["prisma"]},{id:2,hp:0,x:14,y:8,órbitas:["cura"]}];
 const d={x:14,y:9,integridade:2,sinalDano:1};
 const l=layoutOrbitaDoJogadorWilddraw(jogadores[0],jogadores,d);assert.equal(l.total,3);assert.equal(l.raio,2.72);
 const pontos=jogadores.slice(0,2).flatMap(j=>j.órbitas.map((_,i)=>posicaoOrbitaDoJogadorWilddraw(0,i,j,jogadores,d)));
 for(const p of pontos){assert.ok(Math.abs(Math.hypot(p.x-d.x,p.y-d.y)-2.72)<1e-8);assert.equal(p.z,.14);}
 for(let i=0;i<3;i++)assert.ok(Math.abs(Math.hypot(pontos[i].x-pontos[(i+1)%3].x,pontos[i].y-pontos[(i+1)%3].y)-2.72*Math.sqrt(3))<1e-7);
 d.integridade=0;for(const j of jogadores.slice(0,2)){const p=posicaoOrbitaDoJogadorWilddraw(2,0,j,jogadores,d);assert.ok(Math.abs(Math.hypot(p.x-j.x,p.y-j.y)-1.32)<1e-8);assert.equal(p.z,.14);}
});
