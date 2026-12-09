import { test } from "node:test";
import { strict as assert } from "node:assert";

test("SNES: cada navegador usa uma chave aleatória e conserva a própria chave no reload", async () => {
  const anterior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const instalarStorage = (banco: Map<string, string>) => Object.defineProperty(globalThis, "localStorage", {
    configurable: true, value: {
      getItem: (chave: string) => banco.get(chave) ?? null,
      setItem: (chave: string, valor: string) => banco.set(chave, valor),
    },
  });
  async function abrir(contexto: string, banco: Map<string, string>) {
    instalarStorage(banco);
    const fonte = "./dispositivoSnes.ts?" + contexto;
    const { cabecalhoDispositivoSnes } = await import(fonte);
    return cabecalhoDispositivoSnes()["X-Nord-Snes-Device"] as string;
  }

  try {
    const pc = new Map<string, string>(), celular = new Map<string, string>();
    const a = await abrir("pc", pc), b = await abrir("celular", celular);
    assert.match(a, /^[0-9a-f]{32}$/);
    assert.match(b, /^[0-9a-f]{32}$/);
    assert.notEqual(a, b);
    assert.equal(await abrir("pc-reaberto", pc), a);
  } finally {
    if (anterior) Object.defineProperty(globalThis, "localStorage", anterior);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});
