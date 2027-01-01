import test from "node:test";
import assert from "node:assert/strict";
import {pixelsHaloDefesa,pixelsSombraDefesa,pixelsNevoaDefesa,pulsoLuzDefesa,TAM_NEVOA_DEFESA,TAM_HALO_DEFESA,TAM_SOMBRA_DEFESA} from "./luzDefesa.ts";
test("climas têm cores e texturas próprias, borda difusa e núcleo legível",()=>{
 const fontes=(["campo","vulcao","gelo"] as const).map(m=>{const halo=pixelsHaloDefesa(m),nevoa=pixelsNevoaDefesa(m),[w,h]=TAM_NEVOA_DEFESA;assert.deepEqual(halo,pixelsHaloDefesa(m));assert.deepEqual(nevoa,pixelsNevoaDefesa(m));assert.equal(halo.length,TAM_HALO_DEFESA**2*4);assert.equal(nevoa.length,w*h*4);assert.equal(halo[3],0);assert.equal(nevoa[(Math.floor(h/2)*w+Math.floor(w/2))*4+3],0);assert.ok(nevoa.every((v,i)=>i%4!==3||v<=33));return halo.slice(0,3).join(",");});
 assert.equal(new Set(fontes).size,3);const s=pixelsSombraDefesa();assert.equal(s.length,TAM_SOMBRA_DEFESA**2*4);assert.equal(s[3],0);assert.ok(s[(24*48+24)*4+3]>160);
});
test("pulso é suave, determinístico e limitado no tempo",()=>{for(let i=0;i<900;i++){const a=pulsoLuzDefesa(i/60,3);assert.ok(a>=.904&&a<=1.096);assert.equal(a,pulsoLuzDefesa(i/60,3));if(i)assert.ok(Math.abs(a-pulsoLuzDefesa((i-1)/60,3))<.006);}});
