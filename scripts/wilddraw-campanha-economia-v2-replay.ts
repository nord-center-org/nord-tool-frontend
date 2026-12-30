import {readFileSync} from "node:fs";
import {verificarReplayCampanhaEconomiaV2} from "../src/react-app/components/games/jogos/limiar/replayCampanhaEconomiaV2Wilddraw.ts";

// O processo Node só recebe regras congeladas internamente a partir de ticket persistido.
try{
 const raw=readFileSync(0,"utf8");if(Buffer.byteLength(raw,"utf8")>1_000_000)throw Error("limite");
 const input=JSON.parse(raw);if(!input||typeof input!=="object"||Array.isArray(input)||Object.keys(input).length!==2||!Object.hasOwn(input,"regras")||!Object.hasOwn(input,"quadros"))throw Error("formato");
 const r=verificarReplayCampanhaEconomiaV2(input.regras,input.quadros);
 if(!r.terminou)throw Error("prefixo nao liquidavel");
 process.stdout.write(JSON.stringify(r));
}catch{process.exitCode=2;}
