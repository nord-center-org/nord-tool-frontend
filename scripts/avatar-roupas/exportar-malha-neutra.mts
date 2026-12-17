// Exporta o corpo neutro (todas as medidas no meio, braços abaixados) e as peças procedurais atuais como OBJ, para moldar no Blender.
import * as T from "three";
import { writeFileSync, mkdirSync } from "node:fs";
import { carregarCorpoHumano, montarBaseAvatarBlender } from "../../src/react-app/components/avatar/baseAvatarBlender.ts";
import { CONFIG_BASE_AVATAR } from "../../src/react-app/components/avatar/configBaseAvatar.ts";
import { AJUSTES_ROUPA } from "../../src/react-app/components/avatar/roupasBaseAvatarBlender.ts";
AJUSTES_ROUPA.caimento=false;
import { AJUSTES_ROUPA_SIMULADA } from "../../src/react-app/components/avatar/roupasSimuladas.ts";
AJUSTES_ROUPA_SIMULADA.ativo=false;
await carregarCorpoHumano();
const [,,pasta,genero="50"]=process.argv;
mkdirSync(pasta,{recursive:true});
const obj=(g:T.BufferGeometry,nome:string)=>{
  const p=g.getAttribute("position"),L:string[]=[];
  const casca=g.userData.casca as {vertices:number;indices:number;braco?:Float32Array;fonte?:Float32Array}|undefined;
  const nv=casca?.vertices??p.count, ni=casca?.indices??g.index!.count;
  for(let i=0;i<nv;i++)L.push(`v ${p.getX(i).toFixed(5)} ${(-p.getZ(i)).toFixed(5)} ${p.getY(i).toFixed(5)}`);
  const ix=g.index!;for(let i=0;i<ni;i+=3)L.push(`f ${ix.getX(i)+1} ${ix.getX(i+1)+1} ${ix.getX(i+2)+1}`);
  writeFileSync(`${pasta}/${nome}.obj`,L.join("\n")+"\n");
  // Ponto da pele de onde cada vértice saiu (corpo neutro, eixos do three): o Blender carrega junto até depois do pano cair.
  if(casca?.fonte)writeFileSync(`${pasta}/${nome}.fonte.txt`,Array.from({length:nv},(_,i)=>`${casca.fonte![3*i].toFixed(5)} ${casca.fonte![3*i+1].toFixed(5)} ${casca.fonte![3*i+2].toFixed(5)}`).join("\n")+"\n");
  if(casca?.braco)writeFileSync(`${pasta}/${nome}.braco.txt`,Array.from(casca.braco.slice(0,nv),(x:number)=>x.toFixed(3)).join("\n")+"\n");
};
for(const [cima,baixo] of [["camiseta","jeans"],["camisaSocial","calca"],["jaqueta","bermuda"],["moletom","short"],["polo","legging"],["mangaLonga","calca"],["regata","jeans"]]){
  const cfg={...CONFIG_BASE_AVATAR,medidas:{genero:Number(genero),peso:50,musculatura:50,alturaCorpo:50,proporcoes:50,busto:50},
    aparencia:{...CONFIG_BASE_AVATAR.aparencia,pecaCima:cima,pecaBaixo:baixo,calcado:"tenis"}} as any;
  const m=montarBaseAvatarBlender(cfg,false);
  m.raiz.traverse(o=>{
    if(!(o instanceof T.Mesh))return;
    if(o.geometry.getAttribute("position").count===13380)obj(o.geometry,"corpo");
    if(o.name==="camisa")obj(o.geometry,cima);
    if(o.name==="calca")obj(o.geometry,baixo);
    if(o.name==="sapato")obj(o.geometry,"tenis");
  });
  m.dispose();
}
console.log("ok");
