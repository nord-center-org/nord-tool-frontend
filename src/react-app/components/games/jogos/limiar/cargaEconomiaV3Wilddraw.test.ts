import test from "node:test";
import assert from "node:assert/strict";
import {validarCargaOficialV3Wilddraw,snapshotCargaOficialV3Wilddraw} from "./cargaEconomiaV3Wilddraw.ts";
import {snapshotDaAparenciaWilddraw} from "./atributosPermanentesWilddraw.ts";
const base={arco:{ficha:"arco-freixo",nivel:0,encanto:null,gemas:[]},torso:{ficha:"gibao-couro",nivel:0,encanto:null,gemas:[]}};
const contexto={modo:"expedicao",ranqueado:false,evento:false,combateV3:true,defesaTipadaV1:true,equilibrioLivreV1:true};
test("carga V3 nivel zero preserva snapshot V2 e calcula reforco/encanto/gema pela ficha",()=>{
 assert.deepEqual(snapshotCargaOficialV3Wilddraw(base),snapshotDaAparenciaWilddraw(0,{arco:"arco-freixo",torso:"gibao-couro"},contexto));
 const v={...base,arco:{ficha:"arco-freixo",nivel:2,encanto:"predador",gemas:["rubi"]}};
 const s=snapshotCargaOficialV3Wilddraw(v)!;assert.equal(s.bonus.arma,.09);assert.equal(s.bonus.critico,.01);assert.equal(s.aprimoramentos?.arco?.nivel,2);assert.equal(s.aprimoramentos?.arco?.gemas[0],"rubi");
});
test("carga V3 nao aceita bonus declarado, nivel, encaixe ou encanto adulterados",()=>{
 for(const patch of [{nivel:6},{nivel:1,gemas:["rubi"]},{nivel:2,gemas:["invalida"]},{encanto:"bastiao"},{nivel:0,encanto:"predador"},{ficha:"manto-viajante"},{dano:999}]){
  assert.equal(validarCargaOficialV3Wilddraw({...base,arco:{...base.arco,...patch}}),undefined);
 }
 assert.equal(validarCargaOficialV3Wilddraw({torso:base.torso}),undefined);
 assert.equal(validarCargaOficialV3Wilddraw({...base,slotFake:base.arco}),undefined);
});
test("carga V3 reserva usa seus atributos e forja regional entra no slot correto",()=>{
 const s=snapshotCargaOficialV3Wilddraw({...base,armaReserva:{ficha:"arco-freixo",nivel:5,encanto:null,gemas:[null]},amuleto:{ficha:"forjado-jardim",nivel:0,encanto:null,gemas:[]}})!;
 assert.equal(s.bonus.arma,.04);assert.equal(s.bonusReserva?.arma,.09);assert.equal(s.bonus.vida,15);
});
