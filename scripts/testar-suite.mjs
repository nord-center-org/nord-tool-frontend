import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

// Evita o limite de 8191 caracteres do cmd.exe que o npm usa no Windows.
const casos = readFileSync(new URL("./testar-suite.txt", import.meta.url), "utf8").split(/\r?\n/).map(p => p.trim()).filter(Boolean);
if (!casos.length) throw new Error("Nenhum teste cadastrado.");
const resultado = spawnSync(process.execPath, ["--test", ...process.argv.slice(2), ...casos], { stdio: "inherit" });
if (resultado.error) throw resultado.error;
process.exitCode = resultado.status ?? 1;
