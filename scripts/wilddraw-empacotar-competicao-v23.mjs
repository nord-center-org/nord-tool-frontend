import {rolldown} from "rolldown";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
const entrada=fileURLToPath(new URL("./wilddraw-competicao-v23-replay.ts",import.meta.url));
const saida=process.argv[2];if(!saida)throw Error("Informe o caminho de saida do bundle competitivo V2.3.");
const b=await rolldown({input:entrada,platform:"node",external:["node:fs"]});
try{await b.write({file:resolve(saida),format:"cjs",minify:true});}finally{await b.close();}
