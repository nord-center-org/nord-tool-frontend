import test from "node:test";
import assert from "node:assert/strict";
import {pixelsClimaFight,deslocamentoFight,TAM_CLIMA_FIGHT} from "./luzFight.ts";
test("três arenas e três planos determinísticos, leves, silhuetas distintas e céu opaco",()=>{
 const hashes=new Set<string>();for(const a of ["vulcao","glaciar","industria"] as const)for(const l of [0,1,2] as const){const p=pixelsClimaFight(a,l);assert.equal(p.length,TAM_CLIMA_FIGHT[0]*TAM_CLIMA_FIGHT[1]*4);assert.deepEqual(p,pixelsClimaFight(a,l));const alfas=p.filter((_,i)=>i%4===3);assert.ok(l===0?alfas.every(x=>x===255):alfas.some(x=>x===0)&&alfas.some(x=>x===255));hashes.add(Buffer.from(p).toString("base64"));}assert.equal(hashes.size,9);
});
test("parallax apenas cosmético, finito, limitado e com profundidade diferente",()=>{assert.equal(deslocamentoFight([-1,1],1),-0);assert.equal(deslocamentoFight([Infinity,NaN],2),-0);assert.equal(deslocamentoFight([5],1),-.34);assert.equal(deslocamentoFight([5],2),-.69);assert.equal(deslocamentoFight([-1],2),.69);});
