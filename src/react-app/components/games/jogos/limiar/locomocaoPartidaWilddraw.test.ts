import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLocomocaoPartidaWilddraw} from "./locomocaoPartidaWilddraw.ts";
import {pintarEtiquetaPartidaWilddraw} from "./etiquetaPartidaWilddraw.ts";
test("locomoção por deslocamento real independe de sinal ausente do espelho, mantém fase entre pacotes e desacelera",()=>{
 const c=criarLocomocaoPartidaWilddraw();let v;const elevacoes:number[]=[];
 for(let t=0;t<120;t++){v=c.atualizar({dt:1/60,passo:Math.floor(t/4)*4,ator:{x:Math.floor(t/4)*.356,y:4},miraX:1,miraY:0,correndo:false});elevacoes.push(v.pes[0].elevacao);}
 assert.ok(v!.intensidade>.95);assert.ok(Math.max(...elevacoes)>.07);assert.ok(elevacoes.filter(e=>e===0).length>20);
 for(let t=0;t<120;t++)v=c.atualizar({dt:1/60,passo:120+t,ator:{x:29*.356,y:4},miraX:1,miraY:0,correndo:false});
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
test("passada acompanha velocidade real do analogico e do terreno entre pacotes",()=>{
 const sim=(vel:number,pacote:number)=>{const c=criarLocomocaoPartidaWilddraw();let v;let max=0;for(let t=0;t<180;t++){const passo=Math.floor(t/pacote)*pacote;v=c.atualizar({dt:1/60,passo,ator:{x:2+passo*vel,y:4},miraX:1,miraY:0,correndo:false});if(t>90)max=Math.max(max,...v.pes.map(p=>p.elevacao));}return {v:v!,max};};
 const lento=sim(.089*.35,4),normal=sim(.089,4),lentoLocal=sim(.089*.35,1);
 assert.ok(lento.v.intensidade>.33&&lento.v.intensidade<.37);
 assert.ok(normal.v.intensidade>.97);assert.ok(lento.max<normal.max*.5);
 assert.ok(Math.abs(lento.v.intensidade-lentoLocal.v.intensidade)<.01);
});
test("a mudanca de velocidade recebe peso gradual e bloqueio volta a apoiar os pes",()=>{
 const c=criarLocomocaoPartidaWilddraw(),q={dt:1/60,miraX:1,miraY:0,correndo:false};let x=2,v;
 for(let t=0;t<90;t++){x+=.089;v=c.atualizar({...q,passo:t,ator:{x,y:4}});}
 const antes=v!;x+=.02;const virada=c.atualizar({...q,passo:90,ator:{x,y:4}});assert.ok(virada.intensidade<antes.intensidade&&virada.intensidade>.8);
 for(let t=91;t<220;t++)v=c.atualizar({...q,passo:t,ator:{x,y:4,estáAndando:true}});
 assert.equal(v!.intensidade,0);assert.ok(v!.pes.every(p=>p.contato&&p.elevacao===0));
});