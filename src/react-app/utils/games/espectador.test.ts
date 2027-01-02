import test from "node:test";import assert from "node:assert/strict";
import {destinosEspectadores,pacoteEspectador,permiteEspelhoEspectador,promocaoValida,vagaEspectadora} from "./espectador.ts";
test("destinos espectadores aceitam apenas vagas 8–19, sem duplicatas ou identidade privada",()=>{
 const v=(vaga:number,ordem=1,conexao=1)=>({vaga,ordem,conexao,idUsuario:123});
 assert.deepEqual(destinosEspectadores([v(1),v(8),v(8,2),v(9),v(19),v(20),v(12,-1),v(13,1,0)]),[{vaga:9,ordem:1,conexao:1},{vaga:19,ordem:1,conexao:1}]);
 assert.deepEqual(destinosEspectadores(null),[]);
 for(const n of [0,7,20,NaN,9.5,"8"])assert.equal(vagaEspectadora(n),false);
});
test("somente pilotos públicos e promoção explícita pelo servidor para vaga de jogador",()=>{
 for(const j of ["bombas","kart"])assert.equal(permiteEspelhoEspectador(j),true);
 for(const j of ["limiar","cartas","domino","naval","truco","__proto__","sn-123","fps"])assert.equal(permiteEspelhoEspectador(j),false);
 assert.equal(promocaoValida({t:"vaga",vaga:7,espectador:false}),true);
 for(const v of [0,8,-1,1.5,"1"])assert.equal(promocaoValida({t:"vaga",vaga:v,espectador:false}),false);
 assert.equal(promocaoValida({t:"entrada",vaga:1,espectador:false}),false);
 assert.equal(promocaoValida({t:"vaga",vaga:1,espectador:true}),false);
});

test("envelope público vincula o espectador à conexão sem ID de usuário",()=>{
 const d={k:"quadro",n:1};assert.deepEqual(pacoteEspectador({vaga:8,ordem:4,conexao:2},d),{t:"para",vaga:8,destinoOrdem:4,destinoConexao:2,d});
});
