import { test } from "node:test";
import assert from "node:assert/strict";
import { janelasCaos, LUZ_CAOS, criarJanelasCaos, criarIluminacaoRuas } from "./luzCaos.ts";
import { novaPartidaCaos } from "../../../../utils/games/caos.ts";

test("janelas da cidade são determinísticas, ficam nas fachadas e não consomem sorteio", () => {
  for (const cidade of ["centro", "porto", "noite"] as const) {
    const e = novaPartidaCaos({ modo: "corrida", cidade, semente: 93, jogadores: [{ bot: null }] });
    const outra = novaPartidaCaos({ modo: "corrida", cidade, semente: 93, jogadores: [{ bot: null }] });
    const j = janelasCaos(e.predios, cidade);
    assert.deepEqual(j, janelasCaos(outra.predios, cidade));
    assert.ok(j.length > 100 && j.length < 6000);
    for (const w of j) assert.ok(e.predios.some(p => w.y > 0 && w.y + w.altura / 2 < p.altura &&
      ((w.x >= p.x0 && w.x <= p.x1 && (Math.abs(w.z - p.z0) < .02 || Math.abs(w.z - p.z1) < .02)) ||
       (w.z >= p.z0 && w.z <= p.z1 && (Math.abs(w.x - p.x0) < .02 || Math.abs(w.x - p.x1) < .02)))));
    assert.equal(e.sorteio(), outra.sorteio());
    const instancia = criarJanelasCaos(e.predios, cidade);
    assert.equal(instancia.malha.count, j.length);
    let liberou = false;
    instancia.malha.addEventListener("dispose", () => { liberou = true; });
    instancia.destruir();
    assert.ok(liberou);
  }
});

test("presets variam luz e clima sem mexer na grade", () => {
  assert.equal(LUZ_CAOS.centro.molhado, false);
  assert.equal(LUZ_CAOS.porto.molhado, true);
  assert.equal(LUZ_CAOS.noite.molhado, true);
  assert.notEqual(LUZ_CAOS.noite.ceu, LUZ_CAOS.centro.ceu);
  const rua = criarIluminacaoRuas("centro");
  assert.equal(rua.grupo.children.length, 3);
  rua.destruir();
  assert.equal(rua.grupo.children.length, 0);
});


test("fachadas baixas não recebem janela acima do teto; três climas liberam decoração instanciada",()=>{
  const pequena={x0:0,x1:1,z0:0,z1:1,altura:2.5};
  assert.deepEqual(janelasCaos([pequena],"noite"),[]);
  for(const cidade of ["centro","porto","noite"] as const){
    const rua=criarIluminacaoRuas(cidade);
    assert.equal(rua.grupo.children.length,3); // sem Canvas no teste Node: postes, lâmpadas e faixas
    rua.definirBrilho(false);rua.destruir();assert.equal(rua.grupo.children.length,0);
  }
});

test("molduras chanfradas têm vidro menor e ambos os buffers são descartados", () => {
  const e=novaPartidaCaos({modo:"corrida",cidade:"noite",semente:93,jogadores:[{bot:null}]});
  const j=criarJanelasCaos(e.predios,"noite",true);
  assert.ok(j.moldura);assert.equal(j.moldura.count,j.malha.count);
  let descartou=0;j.moldura.addEventListener("dispose",()=>descartou++);j.malha.addEventListener("dispose",()=>descartou++);
  j.destruir();assert.equal(descartou,2);
});
