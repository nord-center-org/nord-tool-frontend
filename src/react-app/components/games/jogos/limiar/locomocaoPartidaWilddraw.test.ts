import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLocomocaoPartidaWilddraw} from "./locomocaoPartidaWilddraw.ts";
import {pintarEtiquetaPartidaWilddraw} from "./etiquetaPartidaWilddraw.ts";
test("locomoção por deslocamento real independe de sinal ausente do espelho, mantém fase entre pacotes e desacelera",()=>{
 const c=criarLocomocaoPartidaWilddraw();let v;const elevacoes:number[]=[];
 for(let t=0;t<120;t++){v=c.atualizar({dt:1/60,passo:Math.floor(t/4)*4,ator:{x:Math.floor(t/4)*.18,y:4},miraX:1,miraY:0,correndo:false});elevacoes.push(v.pes[0].elevacao);}
 assert.ok(v!.intensidade>.95);assert.ok(Math.max(...elevacoes)>.07);assert.ok(elevacoes.filter(e=>e===0).length>20);
 for(let t=0;t<120;t++)v=c.atualizar({dt:1/60,passo:120+t,ator:{x:29*.18,y:4},miraX:1,miraY:0,correndo:false});
 assert.ok(v!.intensidade<.002);assert.ok(v!.pes.every(p=>p.elevacao<.001));
});
test("teleporte, rewind e torre fixa não induzem caminhada",()=>{
 const c=criarLocomocaoPartidaWilddraw(),q={dt:1/60,passo:60,miraX:1,miraY:0,correndo:false};
 c.atualizar({...q,ator:{x:4,y:4}});
 assert.equal(c.atualizar({...q,passo:61,ator:{x:12,y:8}}).intensidade,0);
 assert.equal(c.atualizar({...q,passo:0,ator:{x:4,y:4}}).intensidade,0);
 assert.equal(c.atualizar({...q,passo:1,ator:{x:4.1,y:4,estáAndando:true},fixo:true}).intensidade,0);
});
test("etiqueta integral em pixels compactos, transparente da escala de mundo",()=>{
 const nome="Nicolas Gustavo da Silva";let fonte="",chamada:unknown[]=[];
 const ctx={save(){},restore(){},set font(v:string){fonte=v;},get font(){return fonte;},measureText(n:string){return {width:n.length*Number(/([\d.]+)px/.exec(fonte)![1])*.55};},beginPath(){},roundRect(){},fill(){},fillText(...a:unknown[]){chamada=a;}} as unknown as CanvasRenderingContext2D;
 pintarEtiquetaPartidaWilddraw(ctx,nome,10,90,390,844);assert.equal(chamada[0],nome);assert.ok(Number(chamada[3])<=166);assert.ok(Number(chamada[1])>10);assert.match(fonte,/600 (8|9|10|11)(\.\d+)?px/);
 pintarEtiquetaPartidaWilddraw(ctx,nome,200,90,1280,720);assert.equal(chamada[0],nome);assert.ok(Number(chamada[3])<=166);assert.match(fonte,/600 (8|9|10|11|12)(\.\d+)?px/);
});