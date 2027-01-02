import type {InstancedMesh,InstancedBufferAttribute} from "three";
/** Só transfere as instâncias ativas; o count=0 já impede o draw anterior. */
export function sincronizarLoteWilddraw(o:InstancedMesh){if(o.count===0)return;const atualizar=(a:InstancedBufferAttribute)=>{a.clearUpdateRanges();a.addUpdateRange(0,o.count*a.itemSize);a.needsUpdate=true;};atualizar(o.instanceMatrix);if(o.instanceColor)atualizar(o.instanceColor);}
