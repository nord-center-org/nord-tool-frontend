import { test } from "node:test";
import assert from "node:assert/strict";

import { descreverInicio, lerItensInicio, programaDoComando, situacaoInicio } from "./inicializacaoWindows.ts";

test("lê só ids conhecidos e guarda quem pode mudar", () => {
  const v = lerItensInicio([
    { id: "run|OneDrive", nome: "OneDrive", origem: "sua conta", comando: "\"C:\\U\\OneDrive.exe\" /background", ligado: false, pode_mudar: true },
    { id: "maquina-run|Driver", nome: "Driver", comando: "C:\\D\\drv.exe", pode_mudar: true, admin: true }, { id: "maquina|Velho", nome: "Velho" },
    { id: "outro|X", nome: "X" }, { id: "run|a\\b", nome: "barra" }, { id: "run|Sem" },
  ]);
  assert.deepEqual(v.map(i => [i.id, i.ligado, i.podeMudar, i.admin]), [["run|OneDrive", false, true, false], ["maquina-run|Driver", true, true, true]]);
  assert.equal(lerItensInicio({}).length, 0);
});

test("acha o programa no comando e descreve os conhecidos", () => {
  assert.equal(programaDoComando("\"C:\\Program Files\\Chat\\chat.exe\" --min"), "chat.exe");
  assert.equal(programaDoComando("C:\\Windows\\system32\\SecurityHealthSystray.exe"), "SecurityHealthSystray.exe");
  assert.equal(programaDoComando("Notas.lnk"), "Notas.lnk");
  assert.equal(programaDoComando(""), "");
  const item = (nome: string, comando: string) => ({ id: "run|x", nome, origem: "", comando, ligado: true, podeMudar: true, admin: false, atrasoMin: 0 });
  assert.match(descreverInicio(item("OneDrive", "\"C:\\U\\OneDrive.exe\" /background")), /OneDrive/);
  assert.match(descreverInicio(item("Windows Security", "C:\\W\\SecurityHealthSystray.exe")), /melhor deixar ligado/);
  assert.match(descreverInicio(item("Coisa", "C:\\coisa.exe")), /abre sozinho/);
});

test("o atraso só vale de 1 a 30 minutos e aparece em palavras", () => {
  const [a, b, c] = lerItensInicio([
    { id: "run|A", nome: "A", ligado: false, pode_mudar: true, atraso_min: 5 },
    { id: "run|B", nome: "B", ligado: false, pode_mudar: true, atraso_min: 90 },
    { id: "run|C", nome: "C", ligado: true, pode_mudar: true },
  ]);
  assert.deepEqual([a.atrasoMin, b.atrasoMin, c.atrasoMin], [5, 0, 0]);
  assert.deepEqual([situacaoInicio(a), situacaoInicio(b), situacaoInicio(c)], ["Abre 5 min depois da entrada", "Desligado", "Abre na entrada"]);
});
