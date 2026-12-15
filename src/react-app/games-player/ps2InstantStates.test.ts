import { strict as assert } from "node:assert";
import { test } from "node:test";
import { prepararEstadosPs2, suportaEstadosPs2 } from "./ps2InstantStates.ts";

function memoria(marcador: number) {
  const bytes = new Uint8Array(32);
  bytes.set([0x50, 0x4b, 3, 4]);
  bytes[24] = marcador;
  return bytes;
}

function vmFake() {
  let ram = 7, temp: Uint8Array | undefined, operacao: boolean | null = null, polls = 0, loadFalha = 0;
  const vm = {
    FS: {
      readFile: () => { if (!temp) throw Error("sem arquivo"); return temp.slice(); },
      writeFile: (_path: string, bytes: Uint8Array) => {temp=bytes.slice();},
      unlink: () => {temp=undefined;},
    },
    nordStartState: (salvar: boolean) => {operacao=salvar;polls=0;return true;},
    nordPollState: () => {
      if (operacao === null) return -1;
      if (polls++ === 0) return 0;
      if (operacao) temp=memoria(ram);
      else {
        ram=temp?.[24] ?? -3;
        if (loadFalha > 0) {ram=-2;loadFalha--;operacao=null;return -1;}
      }
      operacao=null;
      return 1;
    },
    nordResumeState: () => {},
    get ram() { return ram; },
    set ram(x: number) { ram=x; },
    falhaLoad(n: number) {loadFalha=n;},
  };
  return vm;
}
test("estados instantâneos: espera o worker, volta ao ponto anterior e limpa o temporário", async () => {
  const vm=vmFake();
  assert.equal(suportaEstadosPs2(vm),true);
  assert.equal(suportaEstadosPs2({FS:{}}),false);
  const adapter=prepararEstadosPs2(vm);
  const pendente=adapter.capturar();
  await assert.rejects(adapter.capturar(),/andamento/);
  const save=await pendente;
  vm.ram=94;
  await adapter.restaurar(save);
  assert.equal(vm.ram,7);
  assert.throws(()=>vm.FS.readFile(),/sem arquivo/);
});
test("corrompido não toca na VM; falha nativa tenta recolocar checkpoint efêmero", async () => {
  const vm=vmFake();
  const adapter=prepararEstadosPs2(vm);
  const save=await adapter.capturar();
  vm.ram=31;
  const ruim=save.arquivo.slice();ruim[24]=25;
  await assert.rejects(adapter.restaurar({...save,arquivo:ruim}),/corrompido/);
  assert.equal(vm.ram,31);
  vm.falhaLoad(1);
  await assert.rejects(adapter.restaurar(save),/recuperada/);
  assert.equal(vm.ram,31);
});
