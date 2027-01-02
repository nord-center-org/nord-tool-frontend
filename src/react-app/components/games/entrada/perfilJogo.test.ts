import test from "node:test";
import assert from "node:assert/strict";
import { assinarPerfilJogo, chaveMedidas, lerMedidas, lerPerfilJogo, mudarPerfilJogo, validarMedidas } from "./perfilJogo.ts";

const mem = new Map<string, string>();
const g = globalThis as { localStorage?: unknown };
g.localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); } };
test("medidas inválidas são corrigidas e legado sem titular só pertence ao anônimo", () => {
  mem.set("@NordGames:arena:volume", "35"); mem.set("@NordGames:arena:mudo", "true"); mem.set("@NordGames:arena:tamanho", "85");
  assert.deepEqual(lerMedidas(null), { volume: 35, mudo: true, escala: 85 });
  assert.deepEqual(lerMedidas(500), { volume: 100, mudo: false, escala: 100 });
  assert.deepEqual(validarMedidas({ volume: Infinity, mudo: "true", escala: 12 }), { volume: 100, mudo: false, escala: 100 });
});
test("contas isoladas, master/mix/paleta persistem sem copiar ou sobrescrever outro perfil", () => {
  mudarPerfilJogo(501, { medidas: { volume: 45, mudo: true, escala: 65 }, preferencias: { textoGrande: true, daltonismo: "deuteranopia", menosFlash: true }, volumes: { musica: .2, efeitos: .55 } });
  mudarPerfilJogo(502, { medidas: { volume: 90 }, preferencias: { vibracao: false }, volumes: { interface: .8 } });
  assert.deepEqual(lerPerfilJogo(501).medidas, { volume:45, mudo:true, escala:65 });
  assert.equal(lerPerfilJogo(501).preferencias.daltonismo, "deuteranopia");
  assert.deepEqual(lerPerfilJogo(501).volumes, { musica:.2, efeitos:.55, interface:1 });
  assert.deepEqual(lerPerfilJogo(502).medidas, { volume:90, mudo:false, escala:100 });
  assert.equal(lerPerfilJogo(502).preferencias.textoGrande,false);
  assert.equal(lerPerfilJogo(502).preferencias.vibracao,false);
  assert.deepEqual(lerPerfilJogo(502).volumes, { musica:1, efeitos:1, interface:.8 });
  assert.deepEqual(JSON.parse(mem.get(chaveMedidas(501))!), { volume:45,mudo:true,escala:65 });
  assert.equal(JSON.parse(mem.get("nordgames:preferencias:501")!).textoGrande,true);
  assert.equal(JSON.parse(mem.get("nordgames:volumes:501")!).musica,.2);
  assert.equal(mem.get("@NordGames:arena:volume"),"35","não grava legado global");
});
test("snapshots estáveis entre alterações e notificações somente à conta certa", () => {
  const anterior = lerPerfilJogo(503);
  assert.equal(lerPerfilJogo(503), anterior);
  let a=0, b=0; const sa=assinarPerfilJogo(503,()=>a++), sb=assinarPerfilJogo(504,()=>b++);
  mudarPerfilJogo(503,{medidas:{volume:60}});
  assert.equal(a,1); assert.equal(b,0); assert.notEqual(lerPerfilJogo(503),anterior);
  assert.equal(lerPerfilJogo(503).volumes,anterior.volumes);
  sa(); sb(); mudarPerfilJogo(503,{medidas:{volume:70}}); assert.equal(a,1);
});
test("sem armazenamento, perfil por conta vale nesta sessão sem vazar", () => {
  const antes = g.localStorage;
  g.localStorage = { getItem: () => {throw Error("blocked");}, setItem: () => {throw Error("blocked");} };
  try {
    mudarPerfilJogo(505,{medidas:{mudo:true},preferencias:{menosMovimento:true},volumes:{efeitos:.3}});
    assert.equal(lerPerfilJogo(505).medidas.mudo,true);
    assert.equal(lerPerfilJogo(505).preferencias.menosMovimento,true);
    assert.equal(lerPerfilJogo(505).volumes.efeitos,.3);
    assert.equal(lerPerfilJogo(506).medidas.mudo,false);
    assert.equal(lerPerfilJogo(506).volumes.efeitos,1);
  } finally { g.localStorage=antes; }
});
