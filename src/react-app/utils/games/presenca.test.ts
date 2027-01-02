import test from "node:test";
import assert from "node:assert/strict";
import { pertenceAVaga,entradaDaIdentidade,mapaElenco,pacoteParaVaga } from "./presenca.ts";

test("ocupante novo não recebe mão, quadro ou controle do elenco anterior",()=>{
 const vaga={controle:1,idRemoto:7},elenco=mapaElenco([vaga]);
 assert.equal(pertenceAVaga(vaga,new Map([[1,7]])),true);
 assert.equal(pertenceAVaga(vaga,new Map([[1,8]])),false);
 assert.equal(pertenceAVaga(vaga,new Map()),false);
 assert.equal(entradaDaIdentidade(1,new Map([[1,8]]),elenco),false);
 assert.equal(entradaDaIdentidade(1,new Map([[1,7]]),elenco),true);
 assert.equal(entradaDaIdentidade(1,new Map(),elenco),false);
 assert.equal(entradaDaIdentidade(1,new Map([[1,8]]),null),true);
});
test("nova rodada pode admitir uma pessoa; reserva ativa permanece até mudança explícita",()=>{
 const anterior=mapaElenco([{controle:1,idRemoto:7}]),novo=mapaElenco([{controle:1,idRemoto:7},{controle:2,idRemoto:8}]),rede=new Map([[1,7],[2,8]]);
 assert.equal(entradaDaIdentidade(2,rede,anterior),false);
 assert.equal(entradaDaIdentidade(2,rede,novo),true);
 assert.equal(entradaDaIdentidade(1,new Map([[1,99]]),novo),false);
 assert.equal(entradaDaIdentidade(1,rede,new Map()),false);
});
test("reserva, espectador e identidade inválida ou ambígua ficam bloqueados",()=>{
 const mapa=mapaElenco([{controle:1,idRemoto:3},{controle:1,idRemoto:4},{controle:2,idRemoto:5},{controle:100,idRemoto:6},{controle:8,idRemoto:7},{controle:3,idRemoto:0},{controle:4,idRemoto:NaN},{controle:5,idRemoto:10},{controle:5},{controle:6,idRemoto:11},{controle:6,idRemoto:11}]);
 assert.deepEqual([...mapa],[[2,5]]);
 for(const vaga of [0,8,100,-1,NaN,1.5])assert.equal(entradaDaIdentidade(vaga,new Map([[vaga,7]]),null),false);
 assert.equal(pertenceAVaga({controle:1,idRemoto:0},new Map([[1,0]])),false);
});

test("envelope usa identidade original e rejeita origem diferente da autenticada",()=>{
 const v={controle:1,idRemoto:7},rede=new Map([[1,7]]),elenco=mapaElenco([v]);
 const d={k:"mao",cartas:[1,2,3]};
 assert.deepEqual(pacoteParaVaga(v,rede,d),{t:"para",vaga:1,destinoUsuario:7,d});
 assert.equal(pacoteParaVaga(v,new Map([[1,99]]),d),null);
 for(const origem of [8,"7",null,7.5])assert.equal(entradaDaIdentidade(1,rede,elenco,origem),false);
 assert.equal(entradaDaIdentidade(1,rede,elenco,7),true);
 assert.equal(entradaDaIdentidade(1,rede,elenco),true);
});
