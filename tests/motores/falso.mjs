// Motor falso para os testes do contrato (SPEC-40 E011). O modo vem na entrada da tarefa.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";

const enviar = e => process.stdout.write(JSON.stringify(e) + "\n");
const linhas = createInterface({ input: process.stdin });
let cancelado = false;
let ignorar = false;

linhas.on("line", async linha => {
  const msg = JSON.parse(linha);
  if (msg.tipo === "cancelar") {
    cancelado = true;
    if (!ignorar) { enviar({ tipo: "erro", codigo: "CANCELADO", mensagem: "cancelado" }); process.exit(1); }
    return;
  }
  const { modo } = msg.entrada;
  writeFileSync(join(process.env.NORDTOOL_TEMP, "rascunho.txt"), "x");
  if (process.argv.at(-2) !== "--nordtool-contrato" || process.argv.at(-1) !== "1") { enviar({ tipo: "erro", codigo: "ENTRADA_INVALIDA", mensagem: "sem contrato" }); process.exit(2); }
  if (modo === "ok") {
    for (const p of [0, 50, 100]) enviar({ tipo: "progresso", porcentagem: p });
    enviar({ tipo: "resultado", saida: { dobro: msg.entrada.valor * 2, pasta: process.cwd() === process.env.NORDTOOL_TEMP } });
    process.exit(0);
  }
  if (modo === "erro") { enviar({ tipo: "erro", codigo: "ENTRADA_INVALIDA", mensagem: "valor faltando" }); process.exit(1); }
  if (modo === "lixo") { process.stdout.write("isto não é json\n"); setTimeout(() => process.exit(0), 2000); return; }
  if (modo === "volta") { enviar({ tipo: "progresso", porcentagem: 60 }); enviar({ tipo: "progresso", porcentagem: 10 }); setTimeout(() => process.exit(0), 2000); return; }
  if (modo === "mudo") process.exit(0);
  if (modo === "cai") process.exit(3);
  if (modo === "lento" || modo === "teimoso") {
    ignorar = modo === "teimoso";
    enviar({ tipo: "progresso", porcentagem: 1 });
    const espera = setInterval(() => { if (cancelado && !ignorar) clearInterval(espera); }, 50);
  }
});
