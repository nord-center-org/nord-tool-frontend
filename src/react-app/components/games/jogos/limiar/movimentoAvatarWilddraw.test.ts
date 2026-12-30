import assert from "node:assert/strict";
import {test} from "node:test";
import {amostrarMovimentoWilddraw,criarMovimentoAvatarWilddraw,passoPeWilddraw} from "./movimentoAvatarWilddraw.ts";
test("apoio de calcanhar a ponta, balanço com altura, sem saltos nas bordas do ciclo",()=>{
 for(const corrida of [0,1]){
  const apoio=corrida?.54:.63;
  const ini=passoPeWilddraw(0,1,corrida),meio=passoPeWilddraw(apoio*.45,1,corrida),fim=passoPeWilddraw(apoio-.000001,1,corrida),balanco=passoPeWilddraw(apoio+.000001,1,corrida);
  assert.ok(ini.contato&&ini.rolagem<0);assert.ok(meio.contato&&Math.abs(meio.rolagem)<.001);assert.ok(fim.rolagem>.2&&!balanco.contato);
  assert.ok(Math.abs(fim.dx-balanco.dx)<.001);assert.ok(Math.abs(fim.rolagem-balanco.rolagem)<.001);
  assert.ok(passoPeWilddraw((1+apoio)/2,1,corrida).elevacao>.07);
  const fecha=passoPeWilddraw(.999999,1,corrida);
  assert.ok(Math.abs(fecha.dx-ini.dx)<.001);assert.ok(Math.abs(fecha.rolagem-ini.rolagem)<.001);
 }
});
test("transições independentes de FPS a 30/60/120 Hz; acelera, para e antecipação sem salto",()=>{
 const sim=(hz:number)=>{const c=criarMovimentoAvatarWilddraw();let v;
  for(let i=0;i<hz*2;i++)v=c.atualizar({dt:1/hz,andando:true,correndo:true,movX:1,miraX:1});return v!;};
 const a=sim(30),b=sim(60),c=sim(120);assert.ok(Math.abs(a.intensidade-c.intensidade)<.001);assert.ok(Math.abs(a.fase-c.fase)<.022);assert.ok(Math.abs(b.altura-c.altura)<.006);
 const ctrl=criarMovimentoAvatarWilddraw(),primeiro=ctrl.atualizar({dt:1/60,andando:true,correndo:true});
 assert.ok(primeiro.intensidade>0&&primeiro.intensidade<.25);
 let v=primeiro;for(let i=0;i<90;i++)v=ctrl.atualizar({dt:1/60,andando:true,correndo:true});
 const direita=ctrl.atualizar({dt:1/60,andando:true,correndo:true,movX:0,movY:1,miraX:1,miraY:0});assert.ok(direita.intensidade>.9);assert.ok(Math.abs(direita.torcao)<.16);
 const parando=ctrl.atualizar({dt:1/60,andando:false});assert.ok(parando.intensidade>0&&parando.intensidade<v.intensidade);
 for(let i=0;i<180;i++)v=ctrl.atualizar({dt:1/60,andando:false});
 assert.equal(v.intensidade,0);assert.ok(v.pes.every(p=>p.contato&&p.elevacao===0));assert.ok(Math.abs(v.inclinacaoFrente)<.002);
});
test("pausa e valores inválidos são estáveis, direção de strafe não altera pose de combate",()=>{
 const c=criarMovimentoAvatarWilddraw();let a=c.atualizar({dt:0,andando:false,movX:NaN});assert.equal(a.intensidade,0);
 a=c.atualizar({dt:1/60,andando:true,movX:0,movY:1,miraX:1,miraY:0});
 assert.deepEqual(c.atualizar({dt:0,andando:true,movX:0,movY:1,miraX:1,miraY:0}),a);
 const p=amostrarMovimentoWilddraw(.2,1,0,0,1);assert.ok(p.pes.every(v=>Math.abs(v.dx)<1e-9));assert.ok(Math.abs(p.pes[0].dy-p.pes[1].dy)>.02);
});

test("magnitude continua reduz passada e preserva fase ao acelerar, sem alterar a corrida do visor",()=>{
 const c=criarMovimentoAvatarWilddraw();let v;for(let i=0;i<140;i++)v=c.atualizar({dt:1/60,andando:true,magnitude:.3});
 assert.ok(v!.intensidade>.29&&v!.intensidade<.31);const antes=v!;const acel=c.atualizar({dt:1/60,andando:true,magnitude:1});
 assert.ok(acel.intensidade>.3&&acel.intensidade<.4);assert.ok((acel.fase-antes.fase+1)%1<.02);
 const defaultAntigo=criarMovimentoAvatarWilddraw(),explicito=criarMovimentoAvatarWilddraw();for(let i=0;i<120;i++)assert.deepEqual(defaultAntigo.atualizar({dt:1/60,andando:true,correndo:true}),explicito.atualizar({dt:1/60,andando:true,correndo:true,magnitude:1}));
});