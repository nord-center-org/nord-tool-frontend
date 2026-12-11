import { test } from "node:test";
import assert from "node:assert/strict";
import { baixarCopiaGaleria, copiarGaleriaNoAndroid, ponteGaleria } from "./exportarGaleria.ts";

function preparar(falha: "parte" | "fim" | null = null) {
  const partes: Uint8Array[] = [];
  let cancelou = 0;
  let tentativas = 0;
  const orig = new Uint8Array(768 * 1024 + 17);
  for (let i = 0; i < orig.length; i++) orig[i] = i % 251;
  const blob = new Blob([orig], { type: "video/webm" });
  const ponte = {
    iniciarCopiaGaleria(nome: string, tipo: string, total: number) {
      assert.equal(nome, "ensaio.webm");
      assert.equal(tipo, "video/webm");
      assert.equal(total, orig.length);
      return "teste";
    },
    gravarParteGaleria(id: string, b64: string) {
      assert.equal(id, "teste");
      const bytes = Buffer.from(b64, "base64");
      assert.ok(bytes.length <= 256 * 1024 && bytes.length > 0);
      partes.push(bytes);
      return falha !== "parte" || partes.length !== 2;
    },
    concluirCopiaGaleria() { tentativas++; return falha !== "fim"; },
    cancelarCopiaGaleria() { cancelou++; },
  };
  return { orig, partes, blob, ponte, cancelou: () => cancelou, concluiu: () => tentativas };
}

test("envia trechos limitados da gravação existente e só confirma após resposta final", async () => {
  const { orig, partes, blob, ponte, cancelou, concluiu } = preparar();
  const progresso: number[] = [];
  assert.equal(ponteGaleria({ NordAndroid: ponte }), ponte);
  assert.equal(await copiarGaleriaNoAndroid(blob, "ensaio.webm", blob.type, ponte, n => progresso.push(n)), "salva");
  assert.deepEqual(new Uint8Array(Buffer.concat(partes)), orig);
  assert.equal(progresso.at(-1), blob.size);
  assert.equal(partes.length, 4);
  assert.equal(concluiu(), 1);
  assert.equal(cancelou(), 0);
});

for (const falha of ["parte", "fim"] as const) {
  test(`falha em ${falha} cancela só a cópia, e o blob permite nova tentativa`, async () => {
    const { blob, orig, ponte, cancelou } = preparar(falha);
    await assert.rejects(copiarGaleriaNoAndroid(blob, "ensaio.webm", blob.type, ponte, () => {}));
    assert.equal(cancelou(), 1);
    assert.deepEqual(new Uint8Array(await blob.arrayBuffer()), orig);
  });
}

test("APK 14 recebe em pedaços, sem afirmar sucesso do Download em segundo plano", async () => {
  let recebido = "";
  const nomes: string[] = [];
  const ponte = {
    inicioArquivo: (nome: string) => { nomes.push(nome); return "14"; },
    parteArquivo: (_id: string, conteudo: string) => { recebido += atob(conteudo); return true; },
    fimArquivo: () => {},
    cancelarArquivo: () => assert.fail("não deveria cancelar"),
  };
  assert.equal(ponteGaleria({ NordAndroid: ponte }), ponte);
  assert.equal(await copiarGaleriaNoAndroid(new Blob(["original"]), "x.webm", "video/webm", ponte, () => {}), "enviada");
  assert.equal(recebido, "original");
  assert.equal(await copiarGaleriaNoAndroid(new Blob(["original"]), "x.webm", "video/webm", ponte, () => {}), "enviada");
  assert.ok(nomes.every(nome => /^x-copia-[a-f0-9]{16}\.webm$/.test(nome)));
  assert.notEqual(nomes[0], nomes[1]);
  assert.equal(ponteGaleria({ NordAndroid: { inicioArquivo: () => "incompleta" } }), null);
});

test("uma ponte parcial não oculta os métodos válidos do APK anterior", async () => {
  let gravou = false;
  const ponte = {
    iniciarCopiaGaleria: "not-a-function",
    inicioArquivo: () => "legado",
    parteArquivo: () => { gravou = true; return true; },
    fimArquivo: () => {},
    cancelarArquivo: () => {},
  };
  const detectada = ponteGaleria({ NordAndroid: ponte });
  assert.ok(detectada);
  assert.equal(await copiarGaleriaNoAndroid(new Blob(["vídeo"]), "ensaio.webm", "video/webm", detectada, () => {}), "enviada");
  assert.ok(gravou);
});

test("só solicita o download de um APK antigo se a interceptação blob estiver instalada", async (t) => {
  const blob = new Blob(["vídeo"], { type: "video/webm" });
  const anterior = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", { value: { userAgent: "NordToolAndroid/7.0" }, configurable: true });
  t.after(() => { if (anterior) Object.defineProperty(globalThis, "navigator", anterior); else Reflect.deleteProperty(globalThis, "navigator"); });
  const callbacks: (() => void)[] = [];
  let clicou = 0;
  let removeu = 0;
  const janela = { __nordAndroid: false, setTimeout: (f: () => void) => callbacks.push(f) };
  const link = { href: "", download: "", rel: "", click: () => clicou++, remove: () => removeu++ };
  t.mock.method(URL, "createObjectURL", (recebido: Blob) => { assert.equal(recebido, blob); return "blob:teste"; });
  const revogar = t.mock.method(URL, "revokeObjectURL", () => {});
  Object.defineProperty(globalThis, "window", { value: janela, configurable: true });
  Object.defineProperty(globalThis, "document", { value: { createElement: () => link, body: { appendChild: () => {} } }, configurable: true });
  t.after(() => { Reflect.deleteProperty(globalThis, "window"); Reflect.deleteProperty(globalThis, "document"); });
  await assert.rejects(baixarCopiaGaleria(blob, "ensaio.webm", blob.type, () => {}), /Não desinstale/);
  assert.equal(clicou, 0);
  janela.__nordAndroid = true;
  assert.equal(await baixarCopiaGaleria(blob, "ensaio.webm", blob.type, () => {}), "enviada");
  assert.equal(link.download, "ensaio.webm");
  assert.equal(clicou, 1);
  assert.equal(removeu, 0);
  assert.equal(revogar.mock.calls.length, 0);
  callbacks.forEach(f => f());
  assert.equal(removeu, 1);
  assert.equal(revogar.mock.calls.length, 1);
});

test("um blob vazio não abre uma cópia no Android", async () => {
  const { ponte } = preparar();
  await assert.rejects(copiarGaleriaNoAndroid(new Blob([]), "ensaio.webm", "video/webm", ponte, () => {}), /vazio/);
});

test("Android antigo sem permissão não começa a copiar; é seguro tentar após permitir", async () => {
  const { blob, orig, ponte, partes, cancelou } = preparar();
  const semPermissao = { ...ponte, iniciarCopiaGaleria: () => "PERMISSAO_ARMAZENAMENTO" };
  await assert.rejects(
    copiarGaleriaNoAndroid(blob, "ensaio.webm", blob.type, semPermissao, () => assert.fail("não há cópia em andamento")),
    /Permita o acesso ao armazenamento/,
  );
  assert.equal(partes.length, 0);
  assert.equal(cancelou(), 0);
  assert.equal(await copiarGaleriaNoAndroid(blob, "ensaio.webm", blob.type, ponte, () => {}), "salva");
  assert.deepEqual(new Uint8Array(Buffer.concat(partes)), orig);
});
