import * as T from "three";
import type { IdMobJardim } from "./bestiarioJardim.ts";
import { besouro,broto,cao,javali,mariposa } from "./mobsJardimAnimais.ts";
import { cantor,golem,guarda,mandragora } from "./mobsJardimGuardioes.ts";
import { cervo,mantis } from "./mobsJardimChefes.ts";


export function montarMobJardim(id:IdMobJardim){
  const g=new T.Group();g.name=id;
  if(id==="broto")broto(g);
  else if(id==="besouro")besouro(g);
  else if(id==="cao")cao(g);
  else if(id==="golem")golem(g);
  else if(id==="javali")javali(g);
  else if(id==="mandragora")mandragora(g);
  else if(id==="mariposa")mariposa(g);
  else if(id==="guarda")guarda(g);
  else if(id==="cantor")cantor(g);
  else if(id==="mantis")mantis(g);
  else cervo(g);
  return g;
}
export function descartarModelo(obj:T.Object3D){
  const geometrias=new Set<T.BufferGeometry>(),materiais=new Set<T.Material>();
  obj.traverse(o=>{
    if(!(o instanceof T.Mesh))return;
    if(o instanceof T.SkinnedMesh)o.skeleton.dispose();
    geometrias.add(o.geometry);
    for(const m of Array.isArray(o.material)?o.material:[o.material])materiais.add(m);
  });
  geometrias.forEach(g=>g.dispose());materiais.forEach(m=>m.dispose());
}
