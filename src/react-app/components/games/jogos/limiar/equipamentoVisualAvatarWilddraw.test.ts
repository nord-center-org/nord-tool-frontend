import assert from "node:assert/strict";
import {test} from "node:test";
import {avatarPadrao} from "../../../../utils/avatar.ts";
import {aparenciaEquipamentosWilddraw,inventarioInicialWilddraw} from "./dadosInventarioWilddraw.ts";
import {avatarComEquipamentosWilddraw,chaveEquipamentoVisualWilddraw,equipamentoVisualTemWilddraw,equipamentosDoAvatarWilddraw,normalizarEquipamentoVisualAvatarWilddraw} from "./equipamentoVisualAvatarWilddraw.ts";
test("slots visuais aceitam apenas ficha real no encaixe correto; vazio não vira legado",()=>{
 const kit=aparenciaEquipamentosWilddraw(inventarioInicialWilddraw());
 assert.equal(Object.keys(kit).length,7);assert.deepEqual(normalizarEquipamentoVisualAvatarWilddraw(kit),kit);
 assert.deepEqual(normalizarEquipamentoVisualAvatarWilddraw({arco:"arco-freixo",cabeca:"gibao-couro",torso:"inventado",anel1:"arco-freixo"}),{arco:"arco-freixo"});
 assert.equal(normalizarEquipamentoVisualAvatarWilddraw(undefined),undefined);
 assert.equal(equipamentoVisualTemWilddraw(undefined,"arco"),true);
 assert.equal(equipamentoVisualTemWilddraw({},"arco"),false);
 assert.equal(chaveEquipamentoVisualWilddraw({torso:"gibao-couro",arco:"arco-freixo"}),chaveEquipamentoVisualWilddraw({arco:"arco-freixo",torso:"gibao-couro"}));
 assert.notEqual(chaveEquipamentoVisualWilddraw({}),chaveEquipamentoVisualWilddraw(undefined));
 const base=avatarPadrao(3),a=avatarComEquipamentosWilddraw(base,kit);
 assert.equal(a.pele,base.pele);assert.deepEqual(equipamentosDoAvatarWilddraw(a),kit);
});
