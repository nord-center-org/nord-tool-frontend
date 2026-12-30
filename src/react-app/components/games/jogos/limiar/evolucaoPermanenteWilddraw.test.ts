import {test} from "node:test";
import assert from "node:assert/strict";
import {salvarCapituloWilddraw,inicioCampanhaWilddraw} from "./campanhaWilddraw.ts";
import {adquirirEvolucaoWilddraw,lerEvolucaoWilddraw,bonusEvolucaoCampanhaWilddraw,NOS_EVOLUCAO_WILDDRAW} from "./evolucaoPermanenteWilddraw.ts";
function fixture(){
  const mapa=new Map<string,string>(),s={getItem:(k:string)=>mapa.get(k)??null,setItem:(k:string,v:string)=>{mapa.set(k,v);}};
  const avancar=(conta:number,capitulo:number)=>salvarCapituloWilddraw(s,String(conta),{...inicioCampanhaWilddraw(conta),capitulo});
  return {s,mapa,avancar};
}
test("Pontos vêm somente de capítulos salvos, com limite; conta separada e replay não concede pontos",()=>{
  const {s,avancar}=fixture();assert.equal(lerEvolucaoWilddraw(1,s).pontos,0);
  avancar(1,1);assert.equal(lerEvolucaoWilddraw(1,s).pontos,0);avancar(1,4);
  assert.equal(lerEvolucaoWilddraw(1,s).pontos,3);avancar(1,4);avancar(1,2);assert.equal(lerEvolucaoWilddraw(1,s).pontos,3);
  assert.equal(lerEvolucaoWilddraw(2,s).pontos,0);avancar(1,100);assert.equal(lerEvolucaoWilddraw(1,s).pontos,24);
});
test("Grau alvo idempotente, caminhos híbridos, pré-requisito II e limite III",()=>{
  const {s,avancar}=fixture();avancar(1,10);
  assert.equal(adquirirEvolucaoWilddraw(1,"olho",1,s),"bloqueado");
  assert.equal(adquirirEvolucaoWilddraw(1,"corda",2,s),"bloqueado");
  assert.equal(adquirirEvolucaoWilddraw(1,"corda",1,s),"adquirido");assert.equal(adquirirEvolucaoWilddraw(1,"corda",1,s),"ja-adquirido");
  assert.equal(adquirirEvolucaoWilddraw(1,"corda",2,s),"adquirido");
  assert.equal(adquirirEvolucaoWilddraw(1,"olho",1,s),"adquirido");assert.equal(adquirirEvolucaoWilddraw(1,"vigor",1,s),"adquirido");
  assert.equal(adquirirEvolucaoWilddraw(1,"corda",3,s),"adquirido");assert.equal(adquirirEvolucaoWilddraw(1,"corda",4,s),"bloqueado");
  const e=lerEvolucaoWilddraw(1,s);assert.equal(e.restantes,4);assert.ok(Math.abs(e.bonus.arma-.036)<1e-9);assert.equal(e.bonus.vida,3);assert.equal(e.bonus.critico,.008);
  assert.deepEqual(lerEvolucaoWilddraw(2,s).investimentos,[]);
});
test("Não consegue gastar sem capítulos ou acima do orçamento e nenhum saldo é modificado",()=>{
  const {s,avancar,mapa}=fixture();avancar(1,2);mapa.set("saldo-preservado","100");
  assert.equal(adquirirEvolucaoWilddraw(1,"elo",1,s),"adquirido");
  assert.equal(adquirirEvolucaoWilddraw(1,"vigor",1,s),"bloqueado");
  assert.equal(mapa.get("saldo-preservado"),"100");assert.equal(lerEvolucaoWilddraw(1,s).bonus.familiar,.025);
});
test("Dados corrompidos e falha armazenamento não concedem graus fantasmas",()=>{
  const {s,mapa,avancar}=fixture();avancar(1,3);
  const k="nord:wilddraw:evolucao:v1:1";
  mapa.set(k,JSON.stringify({v:1,raiz:1,investimentos:[{id:"olho",grau:3},{id:"corda",grau:1},{id:"corda",grau:1},{id:"vigor",grau:2},{id:"corda",grau:2},{id:"vigor",grau:1}]}));
  assert.equal(lerEvolucaoWilddraw(1,s).investimentos.length,2);assert.equal(lerEvolucaoWilddraw(1,s).graus.vigor,undefined);
  const quebrado={...s,setItem:()=>{throw new Error("quota");}};avancar(1,5);
  assert.equal(adquirirEvolucaoWilddraw(1,"elo",1,quebrado),"falha");
  mapa.set(k,JSON.stringify({v:1,raiz:999,investimentos:[{id:"corda",grau:1}]}));assert.equal(lerEvolucaoWilddraw(1,s).investimentos.length,0);
});
test("Bônus somente campanha V3 não ranqueada e catálogo possui todos os atributos clássicos e secundários",()=>{
  const {s,avancar}=fixture();avancar(1,2);adquirirEvolucaoWilddraw(1,"corda",1,s);
  const c={modo:"expedicao",combateV3:true,evento:false,ranqueado:false};
  assert.equal(bonusEvolucaoCampanhaWilddraw(1,c,s)?.arma,.012);
  for(const variante of [{ranqueado:true},{evento:true},{combateV3:false},{modo:"cerco"}])assert.equal(bonusEvolucaoCampanhaWilddraw(1,{...c,...variante},s),undefined);
  assert.equal(new Set(NOS_EVOLUCAO_WILDDRAW.map(n=>n.atributo)).size,8);
});
