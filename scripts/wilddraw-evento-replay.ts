import { readFileSync } from "node:fs";
import { verificarReplayEvento } from "../src/react-app/components/games/jogos/limiar/replayEventoWilddraw";

try {
  const input=JSON.parse(readFileSync(0,"utf8"));
  process.stdout.write(JSON.stringify(verificarReplayEvento(input,input.quadros)));
} catch {
  process.exitCode=2;
}
