import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

// Lotes evitam tanto o limite do cmd.exe quanto o de CreateProcess no Windows.
// Cada arquivo continua isolado no processo de teste do Node, todos os lotes
// são executados e qualquer falha mantém o código de saída não-zero.
const casos = readFileSync(new URL("./testar-suite.txt", import.meta.url), "utf8").split(/\r?\n/).map(p => p.trim()).filter(Boolean);
if (!casos.length) throw new Error("Nenhum teste cadastrado.");
const args = ["--test", ...process.argv.slice(2)];
const lotes = [];
let lote = [], tamanho = 0;
for (const caso of casos) {
  if (lote.length && tamanho + caso.length + 3 > 14000) {
    lotes.push(lote);
    lote = [];
    tamanho = 0;
  }
  lote.push(caso);
  tamanho += caso.length + 3;
}
if (lote.length) lotes.push(lote);
let falhou = false;
for (const [i, arquivos] of lotes.entries()) {
  console.log(`Lote ${i + 1}/${lotes.length}: ${arquivos.length} arquivos`);
  const resultado = spawnSync(process.execPath, [...args, ...arquivos], { stdio: "inherit" });
  if (resultado.error) throw resultado.error;
  if (resultado.status !== 0) falhou = true;
}
process.exitCode = falhou ? 1 : 0;
