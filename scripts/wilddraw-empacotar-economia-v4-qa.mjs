import {rolldown} from "rolldown";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
const entrada=fileURLToPath(new URL("./wilddraw-campanha-economia-v4-qa-record.ts",import.meta.url));
const saida=process.argv[2];if(!saida)throw Error("Informe o caminho de saida do bundle QA V4.");
const b=await rolldown({input:entrada,platform:"node",external:["node:fs","node:assert/strict"]});
try{await b.write({file:resolve(saida),format:"cjs",minify:true});}finally{await b.close();}
