import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { abrirControleBluetooth, situacaoControleBluetooth } from "./controleBluetooth.ts";

test("situação do controle Bluetooth: app novo, app antigo e navegador", () => {
  assert.equal(situacaoControleBluetooth({ NordAndroid: { abrirControleBluetooth() {} } }), "app");
  assert.equal(situacaoControleBluetooth({ NordAndroid: {}, navigator: { userAgent: "Mozilla NordToolAndroid/15.0" } }), "atualizar");
  assert.equal(situacaoControleBluetooth({ navigator: { userAgent: "Mozilla Chrome" } }), "fora");
  assert.equal(situacaoControleBluetooth(undefined), "fora");
});

test("abrir o controle chama a ponte só quando ela existe", () => {
  let chamou = 0;
  assert.equal(abrirControleBluetooth({ NordAndroid: { abrirControleBluetooth: () => { chamou++; } } }), true);
  assert.equal(chamou, 1);
  assert.equal(abrirControleBluetooth({ NordAndroid: {} }), false);
  assert.equal(abrirControleBluetooth(undefined), false);
});

test("o app declara a tela do controle e as permissões do Bluetooth", () => {
  const raiz = new URL("../../../", import.meta.url);
  const manifesto = readFileSync(new URL("android/app/src/main/AndroidManifest.xml", raiz), "utf8");
  assert.match(manifesto, /android:name="\.controle\.GamepadActivity"/);
  assert.match(manifesto, /android\.permission\.BLUETOOTH_CONNECT/);
  assert.match(manifesto, /android\.permission\.BLUETOOTH_ADVERTISE/);
  const ponte = readFileSync(new URL("android/app/src/main/java/br/com/nordtool/app/MainActivity.java", raiz), "utf8");
  assert.match(ponte, /public void abrirControleBluetooth\(\)/);
});
