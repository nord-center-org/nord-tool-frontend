// Recebe SOMENTE o Play.js upstream já baixado localmente. Sem downloads no build.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const [origem, destino] = process.argv.slice(2);
if (!origem || !destino) throw new Error("Uso: node scripts/preparar-play-ps2.mjs UPSTREAM_JS DESTINO_JS");
const upstream = await readFile(origem, "utf8");
const original = createHash("sha256").update(upstream).digest("hex");
if (original !== "5599ff16ae5e3534f9b779736aedfa20661821d57be7f03e587e31ef8d090317") {
  throw new Error("O Play.js de origem não corresponde ao binário auditado.");
}

const inicio = upstream.indexOf("function craftInvokerFunction(");
const fimFuncao = upstream.indexOf("return createNamedFunction(humanName,invokerFn)}", inicio);
if (inicio < 0 || fimFuncao <= inicio) throw new Error("Não localizei o invocador Embind esperado.");

const adaptacao = `/* NordTool: invocador Embind estático; nenhuma execução dinâmica de JavaScript. */
function craftInvokerFunction(humanName,argTypes,classType,cppInvokerFunc,cppTargetFunc,isAsync){
  if(argTypes.length<2)throwBindingError("argTypes array size mismatch");
  if(isAsync)throwBindingError("Unexpected async binding in Play! snapshot");
  const method=argTypes[1]!==null&&classType!==null;
  const returns=argTypes[0].name!=="void";
  const dynamicDestructors=usesDestructorStack(argTypes);
  return createNamedFunction(humanName,function(...args){
    const destructors=dynamicDestructors?[]:null;
    const wire=[];
    const first=method?1:2;
    for(let i=first;i<argTypes.length;i++){
      wire.push(argTypes[i].toWireType(destructors,i===1?this:args[i-2]));
    }
    const result=cppInvokerFunc(cppTargetFunc,...wire);
    if(destructors)runDestructors(destructors);
    else for(let i=first;i<argTypes.length;i++){
      const cleanup=argTypes[i].destructorFunction;
      if(cleanup!==null)cleanup(wire[i-first]);
    }
    if(returns)return argTypes[0].fromWireType(result);
  });
}`;

await writeFile(destino, upstream.slice(0, inicio)+adaptacao+
  upstream.slice(fimFuncao+"return createNamedFunction(humanName,invokerFn)}".length));
