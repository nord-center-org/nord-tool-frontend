import test from "node:test";
import assert from "node:assert/strict";
import {pixelsClimaFight,deslocamentoFight,TAM_CLIMA_FIGHT,pixelsChaoFight,pixelsFachoFight,TAM_FACHO_FIGHT,pixelsSombraFight,TAM_SOMBRA_FIGHT} from "./luzFight.ts";
test("três arenas e três planos determinísticos, leves, silhuetas distintas e céu opaco",()=>{
 const hashes=new Set<string>();for(const a of ["vulcao","glaciar","industria"] as const)for(const l of [0,1,2] as const){const p=pixelsClimaFight(a,l);assert.equal(p.length,TAM_CLIMA_FIGHT[0]*TAM_CLIMA_FIGHT[1]*4);assert.deepEqual(p,pixelsClimaFight(a,l));const alfas=p.filter((_,i)=>i%4===3);assert.ok(l===0?alfas.every(x=>x===255):alfas.some(x=>x===0)&&alfas.some(x=>x===255));hashes.add(Buffer.from(p).toString("base64"));}assert.equal(hashes.size,9);
});
test("parallax apenas cosmético, finito, limitado e com profundidade diferente",()=>{assert.equal(deslocamentoFight([-1,1],1),-0);assert.equal(deslocamentoFight([Infinity,NaN],2),-0);assert.equal(deslocamentoFight([5],1),-.34);assert.equal(deslocamentoFight([5],2),-.69);assert.equal(deslocamentoFight([-1],2),.69);});
test("chão de suporte esmaece em todas as bordas e luz não mascara a pista",()=>{
 for(const a of ["vulcao","glaciar","industria"] as const){const [w,h]=TAM_CLIMA_FIGHT,p=pixelsChaoFight(a),f=pixelsFachoFight(a);assert.deepEqual(p,pixelsChaoFight(a));assert.equal(p[(Math.floor(h/2)*w+Math.floor(w/2))*4+3],255);for(const [x,y]of [[0,0],[w-1,0],[0,h-1],[w-1,h-1],[Math.floor(w/2),0],[Math.floor(w/2),h-1],[0,Math.floor(h/2)],[w-1,Math.floor(h/2)]])assert.equal(p[(y*w+x)*4+3],0);assert.equal(f.length,TAM_FACHO_FIGHT*TAM_FACHO_FIGHT*4);assert.ok(f.filter((_,i)=>i%4===3).every(x=>x<=62));assert.ok(f.some((x,i)=>i%4===3&&x>30));}
});

test("sombra de contato suave sem moldura opaca",()=>{const p=pixelsSombraFight(),n=TAM_SOMBRA_FIGHT;assert.equal(p.length,n*n*4);assert.equal(p[3],0);assert.equal(p[(Math.floor(n/2)*n)*4+3],0);assert.ok(p[(Math.floor(n/2)*n+Math.floor(n/2))*4+3]>150);});
