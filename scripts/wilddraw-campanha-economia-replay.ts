import {readFileSync} from "node:fs";
import {verificarReplayCampanhaEconomiaWilddraw} from "../src/react-app/components/games/jogos/limiar/replayCampanhaEconomiaWilddraw.ts";

// CLI interno. As regras vêm do ticket persistido no servidor, não do corpo HTTP do jogador.
try{
 const raw=readFileSync(0,"utf8");if(Buffer.byteLength(raw,"utf8")>1_000_000)throw Error("limite");
 const input=JSON.parse(raw);if(!input||typeof input!=="object"||Array.isArray(input)||Object.keys(input).length!==2||!Object.hasOwn(input,"regras")||!Object.hasOwn(input,"quadros"))throw Error("formato");
 const r=verificarReplayCampanhaEconomiaWilddraw(input.regras,input.quadros);
 if(!r.terminou)throw Error("prefixo nao liquidavel");
 process.stdout.write(JSON.stringify(r));
}catch{process.exitCode=2;}
