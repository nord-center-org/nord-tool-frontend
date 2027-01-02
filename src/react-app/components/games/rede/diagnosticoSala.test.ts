import test from "node:test";
import assert from "node:assert/strict";
import { DiagnosticoSala, ecoLatenciaDoCelular, ehEcoLatencia } from "./diagnosticoSala.ts";

test("eco isolado do jogo é vinculado à vaga do canal e não pode ser repetido", () => {
  const d=new DiagnosticoSala(), envios:{vaga:number,seq:number}[]=[];
  const enviar=(vaga:number,m:{seq:number})=>envios.push({vaga,seq:m.seq});
  assert.equal(d.tick([0,1,2,8,2,NaN].map(vaga=>({vaga,idUsuario:100+vaga})),0,enviar).length,2);
  assert.equal(envios.length,2);
  const a=ecoLatenciaDoCelular({k:"latencia",seq:envios[0].seq})!;
  assert.equal(d.receber(2,a.d,10),null);
  assert.equal(d.receber(1,a.d,25),25);
  assert.equal(d.receber(1,a.d,26),null);
  assert.equal(ecoLatenciaDoCelular({k:"latencia",seq:"2"}),null);
  assert.equal(ehEcoLatencia({latEco:NaN}),true);
  assert.equal(ehEcoLatencia({x:"direita"}),false);
  assert.equal(d.receber(2,{latEco:envios[1].seq},180),180);
  assert.deepEqual(d.leituras(180).map(x=>[x.vaga,x.mediaMs]),[[1,25],[2,180]]);
});
test("envios limitados a uma sonda por segundo; perda e recuperação sem dados stale",()=>{
  const d=new DiagnosticoSala(),v=[{vaga:1,idUsuario:10}];let seq=0,n=0;
  const send=(_v:number,p:{seq:number})=>{n++;seq=p.seq;};
  d.tick(v,0,send);d.tick(v,100,send);assert.equal(n,1);
  assert.equal(d.leituras(2500)[0].estado,"sem-resposta");
  d.tick(v,2501,send);assert.equal(n,2);assert.equal(d.receber(1,{latEco:seq},2515),14);
  assert.equal(d.leituras(2516)[0].estado,"ok");
  d.atualizarVagas([]);assert.deepEqual(d.leituras(2517),[]);
  assert.equal(d.receber(1,{latEco:seq},2520),null);
});
test("reutilização de vaga por outra conta, identidades duplicadas e vagas inválidas não herdam RTT",()=>{
  const d=new DiagnosticoSala();let seq=0;
  d.tick([{vaga:1,idUsuario:1}],0,(_v,p)=>seq=p.seq);assert.equal(d.receber(1,{latEco:seq},100),100);
  d.tick([{vaga:1,idUsuario:1}],1000,(_v,p)=>seq=p.seq);const anterior=seq;
  d.atualizarVagas([{vaga:1,idUsuario:2}]);assert.deepEqual(d.leituras(1001),[]);
  assert.equal(d.receber(1,{latEco:anterior},1020),null);
  d.tick([{vaga:1,idUsuario:2}],2000,(_v,p)=>seq=p.seq);
  assert.equal(d.receber(1,{latEco:seq},2020),20);assert.equal(d.leituras(2021)[0].mediaMs,20);
  d.atualizarVagas([{vaga:1,idUsuario:2},{vaga:1,idUsuario:3},{vaga:8,idUsuario:4}]);
  assert.deepEqual(d.leituras(2022),[]);
});
