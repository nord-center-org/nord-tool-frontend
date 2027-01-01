import test from "node:test";
import assert from "node:assert/strict";
import {criarChaveTorneio,registrarDueloTorneio} from "./chaveTorneio.ts";

const elenco=(n:number)=>Array.from({length:n},(_,i)=>({id:"p"+(i+1),nome:"Jogador "+(i+1)}));
test("chave automática para 2–8, com bye apenas quando necessário e campeão após N-1 duelos",()=>{
  for(let n=2;n<=8;n++){
    let c=criarChaveTorneio(elenco(n)),duelos=0;
    const primeira=c.rodadas[0];assert.equal(primeira.filter(d=>d.estado==="bye").length,2*primeira.length-n);
    while(!c.campeao){const p=c.rodadas.flat().find(d=>d.estado==="pronto");assert.ok(p&&p.a&&p.b);c=registrarDueloTorneio(c,p.id,p.a);duelos++;assert.ok(duelos<=7);}
    assert.equal(duelos,n-1);assert.equal(c.campeao,"p1");
  }
});
test("semente 1 não joga contra ausente; resultado desconhecido ou antes da rodada é recusado",()=>{
  let c=criarChaveTorneio(elenco(5));assert.equal(c.rodadas[0][0].vencedor,"p1");
  assert.equal(registrarDueloTorneio(c,"r3-1","p1"),c);
  assert.equal(registrarDueloTorneio(c,"r1-1","p1"),c);
  const pronto=c.rodadas[0].find(d=>d.estado==="pronto")!;
  assert.equal(registrarDueloTorneio(c,pronto.id,"estranho"),c);
  c=registrarDueloTorneio(c,pronto.id,pronto.b!);
  assert.equal(registrarDueloTorneio(c,pronto.id,pronto.b!),c);
  assert.equal(registrarDueloTorneio(c,pronto.id,pronto.a!),c);
});
test("participantes não podem duplicar identidade ou usar quantidade inválida",()=>{
  assert.throws(()=>criarChaveTorneio(elenco(1)));assert.throws(()=>criarChaveTorneio(elenco(9)));
  assert.throws(()=>criarChaveTorneio([{id:"p1",nome:"A"},{id:"p1",nome:"B"}]));
});

test("todas as alternativas de campeão em 2–8 preservam identidade e N-1 partidas",()=>{
  for(let n=2;n<=8;n++){
    let folhas=0;
    const campeoes=new Set<string>();
    function explorar(c:ReturnType<typeof criarChaveTorneio>,jogadas:number){
      if(c.campeao){assert.equal(jogadas,n-1);campeoes.add(c.campeao);folhas++;return;}
      const p=c.rodadas.flat().find(d=>d.estado==="pronto");
      assert.ok(p&&p.a&&p.b&&p.a!==p.b);
      assert.equal(c.rodadas.flat().filter(d=>d.estado==="concluido").length,jogadas);
      for(const v of [p.a,p.b]){
        const proxima=registrarDueloTorneio(c,p.id,v);
        assert.notEqual(proxima,c);
        assert.equal(c.resultados[p.id],undefined);
        assert.equal(registrarDueloTorneio(proxima,p.id,v),proxima);
        explorar(proxima,jogadas+1);
      }
    }
    explorar(criarChaveTorneio(elenco(n)),0);
    assert.equal(folhas,2**(n-1));assert.equal(campeoes.size,n);
  }
});
