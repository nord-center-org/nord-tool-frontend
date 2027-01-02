import { test } from "node:test";
import assert from "node:assert/strict";

import { descreverInicio, lerItensInicio, programaDoComando } from "./inicializacaoWindows.ts";

test("lê só ids conhecidos e guarda quem pode mudar", () => {
  const v = lerItensInicio([
    { id: "run|OneDrive", nome: "OneDrive", origem: "sua conta", comando: "\"C:\\U\\OneDrive.exe\" /background", ligado: false, pode_mudar: true },
    { id: "maquina|Driver", nome: "Driver", comando: "C:\\D\\drv.exe", pode_mudar: false },
    { id: "outro|X", nome: "X" }, { id: "run|a\\b", nome: "barra" }, { id: "run|Sem" },
  ]);
  assert.deepEqual(v.map(i => [i.id, i.ligado, i.podeMudar]), [["run|OneDrive", false, true], ["maquina|Driver", true, false]]);
  assert.equal(lerItensInicio({}).length, 0);
});

test("acha o programa no comando e descreve os conhecidos", () => {
  assert.equal(programaDoComando("\"C:\\Program Files\\Chat\\chat.exe\" --min"), "chat.exe");
  assert.equal(programaDoComando("C:\\Windows\\system32\\SecurityHealthSystray.exe"), "SecurityHealthSystray.exe");
  assert.equal(programaDoComando("Notas.lnk"), "Notas.lnk");
  assert.equal(programaDoComando(""), "");
  const item = (nome: string, comando: string) => ({ id: "run|x", nome, origem: "", comando, ligado: true, podeMudar: true });
  assert.match(descreverInicio(item("OneDrive", "\"C:\\U\\OneDrive.exe\" /background")), /OneDrive/);
  assert.match(descreverInicio(item("Windows Security", "C:\\W\\SecurityHealthSystray.exe")), /melhor deixar ligado/);
  assert.match(descreverInicio(item("Coisa", "C:\\coisa.exe")), /abre sozinho/);
});
