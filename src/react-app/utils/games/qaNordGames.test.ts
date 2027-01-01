import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { JOGAVEIS } from "./registroJogos.ts";
import { JOGOS } from "./catalogo.ts";
import { criarSlotNativo, codificarEstadoNativo } from "../../components/games/comum/estadoSlotNativo.ts";
import { novaPartida, passo, type Entrada } from "./bombas.ts";
import { novaPartidaHex, passoHex } from "./hexagonos.ts";
import { novaPartidaEncaixe, passoEncaixe } from "./encaixe.ts";
import { novaPartidaDuelo, passoDuelo } from "./duelo.ts";
import { novaPartidaCartas, passoCartas } from "./cartas.ts";
import { novaPartidaCaos, passoCaos } from "./caos.ts";
import { novaPartidaChefao, passoChefao } from "./chefao.ts";
import { novaPartidaCozinha, passoCozinha } from "./cozinha.ts";
import { novaPartidaMineracao, passoMineracao } from "./mineracao.ts";
import { novaPartidaPescaria, passoPescaria } from "./pescaria.ts";
import { novaPartidaDefesa, passoDefesa } from "./defesa.ts";
import { novaPartidaTorres, passoTorres } from "./torres.ts";
import { novaPartidaEspacial, passoEspacial } from "./espacial.ts";
import { novaPartidaCoroa, passoCoroa } from "./coroa.ts";
import { novaPartidaMasmorra, passoMasmorra } from "./masmorra.ts";
import { novaPartidaNaval, passoNaval } from "./naval.ts";
import { criarEstadoMicro, entradaMicro, passoMicro } from "./microCorrida.ts";

/** Every canonical ID has a dedicated executable regression in the same npm test gate.
 *  This is coverage/registration, not a claim that every criterion is physically verified. */
const suitesPorJogo: Record<string, string> = {
  limiar:"limiar", bombas:"bombas", hexagonos:"hexagonos", encaixe:"encaixe", duelo:"duelo", cartas:"cartas",
  caos:"caos", chefao:"chefao", ritmo:"ritmo", cozinha:"cozinha", fps:"fps", tanques:"tanques", kart:"kart",
  mineracao:"mineracao", pescaria:"pescaria", defesa:"defesa", torres:"torres", espacial:"espacial", coroa:"coroa",
  masmorra:"masmorra", horda:"horda", naval:"naval", truco:"truco", domino:"domino", batata:"batataQuente",
  arkanoid:"arkanoid", micro:"microCorrida", parkour:"parkour", futebol:"futebolArcade", fighter:"arenaFighter",
  run:"runGun", reliquia:"reliquia", tycoon:"tycoon",
};
const raiz=new URL("../../../../",import.meta.url);
const suite=readFileSync(new URL("scripts/testar-suite.txt",raiz),"utf8").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const caminhos=[...suite];
test("QA NordGames: os 33 IDs, inclusive ocultos, têm teste específico no gate npm test",()=>{
  const ids=Object.keys(JOGAVEIS).sort();
  assert.equal(ids.length,33);
  assert.deepEqual(Object.keys(suitesPorJogo).sort(),ids);
  assert.deepEqual(JOGOS.filter(j=>j.disponivel).map(j=>j.id).sort(),ids);
  for(const id of ids){const p=`src/react-app/utils/games/${suitesPorJogo[id]}.test.ts`;assert.ok(caminhos.includes(p),`${id}: ausente da suíte`);assert.ok(existsSync(new URL(p,raiz)),`${id}: arquivo ausente`);}
});
test("QA NordGames: manifesto sem duplicata ou entrada inexistente e regressões transversais cadastradas",()=>{
  assert.equal(new Set(caminhos).size,caminhos.length);
  for(const p of caminhos)assert.ok(existsSync(new URL(p,raiz)),`manifesto aponta para ${p}`);
  for(const nome of ["qaNordGames","invariantesJogos","nordInput","sala","espelho","slotsPartida","catalogo","registroJogos","liberacaoJogos"]){
    assert.ok(caminhos.includes(`src/react-app/utils/games/${nome}.test.ts`),nome);
  }
  assert.ok(caminhos.includes("src/react-app/components/games/comum/estadoSlotNativo.test.ts"));
  assert.ok(caminhos.includes("qa/games-emulacao/test-multitap-snes.mjs"));
});

test("QA NordGames: workflow de PR conserva lint, TypeScript/build, testes, segurança e a dependência do CD",()=>{
  const pipeline=readFileSync(new URL(".github/workflows/pipeline.yml",raiz),"utf8");
  const pacote=JSON.parse(readFileSync(new URL("package.json",raiz),"utf8")) as {scripts:Record<string,string>};
  assert.match(pipeline,/pull_request:[\s\S]*?branches:[\s\S]*?- develop/);
  const build=pipeline.split("\n  build:")[1]?.split("\n  segredos:")[0]??"";
  for(const comando of ["npm ci","npm run lint","npm run build","npm test"])assert.ok(build.includes("run: "+comando),comando);
  assert.doesNotMatch(build,/continue-on-error:\s*true/);
  assert.ok(pacote.scripts.build.includes("tsc -b"));
  assert.ok(pacote.scripts.test.includes("scripts/testar-suite.mjs"));
  assert.match(pipeline,/needs:\s*\[build, segredos, vulnerabilidades, imagem\]/);
  assert.match(pipeline,/cd:[\s\S]*?needs: alertas[\s\S]*?github.event_name != 'pull_request'/);
});

const jogadores=[{nome:"A",bot:null},{nome:"B",bot:null}];
const vagas=jogadores.map(()=>({bot:null}));
function entrada(t:number):Entrada[]{
  // Entrada de movimento determinística, sem acionar armas, sem áudio ou rede.
  const direcoes=["direita","baixo","esquerda","cima",null] as const;
  return vagas.map((_,i)=>({direcao:direcoes[(Math.floor(t/12)+i)%direcoes.length],a:false,b:false}));
}
type Passavel={passo:number};
function validar<T extends Passavel>(id:string,config:string[],criar:(seed:number)=>T,avancar:(estado:T,ins:Entrada[],t:number)=>T){
  test(`${id}: avanço real, slot grafo e continuidade determinística e checksum`,()=>{
    for(const seed of [7,93]){
      let direto=criar(seed),retomado=criar(seed);
      for(let i=0;i<50;i++){direto=avancar(direto,entrada(i),i);retomado=avancar(retomado,entrada(i),i);}
      assert.ok(direto.passo>0,`${id}: não avançou`);
      assert.equal(codificarEstadoNativo(retomado),codificarEstadoNativo(direto));
      const slot=criarSlotNativo(id,config,vagas,()=>({estado:retomado}),v=>{retomado=v.estado;});
      const salvo=JSON.parse(JSON.stringify(slot.salvar())) as {checksum:number};
      const ponto=direto.passo;
      retomado=criar(seed+1);
      assert.equal(slot.carregar(salvo),true);
      assert.equal(codificarEstadoNativo(retomado),codificarEstadoNativo(direto),`${id}: save alterado`);
      for(let i=50;i<100;i++){direto=avancar(direto,entrada(i),i);retomado=avancar(retomado,entrada(i),i);}
      assert.ok(direto.passo>ponto,`${id}: replay terminal não seria prova`);
      const a=codificarEstadoNativo(direto),b=codificarEstadoNativo(retomado);
      assert.equal(a,b,`${id}: divergência após retomar`);
      assert.ok(!a.includes('["n","NaN"]'),`${id}: NaN`);
      const antes=b;
      assert.equal(slot.carregar({...salvo,checksum:salvo.checksum^1}),false);
      assert.equal(codificarEstadoNativo(retomado),antes,`${id}: slot corrompido alterou estado`);
    }
  });
}
// O teste legado cobre seis passos puros. Estes adaptadores ampliam o replay grafo sem exigir pureza de motores mutáveis.
validar("bombas",["sobrevivencia","fabrica"],semente=>novaPartida({modo:"sobrevivencia",bioma:"fabrica",semente,jogadores}),(e,ins)=>passo(e,ins));
validar("hexagonos",["sumo"],semente=>novaPartidaHex({modo:"sumo",semente,jogadores}),(e,ins)=>passoHex(e,ins));
validar("encaixe",["versus"],semente=>novaPartidaEncaixe({modo:"versus",semente,jogadores}),(e,ins)=>passoEncaixe(e,ins));
validar("duelo",["duelo"],semente=>novaPartidaDuelo({modo:"duelo",semente,jogadores}),(e,ins)=>passoDuelo(e,ins));
validar("cartas",["classico"],semente=>novaPartidaCartas({modo:"classico",semente,jogadores}),(e,ins)=>{passoCartas(e,ins);return e;});
validar("caos",["corrida","centro"],semente=>novaPartidaCaos({modo:"corrida",cidade:"centro",semente,jogadores}),(e,ins)=>{passoCaos(e,ins);return e;});
validar("chefao",["coop","golem"],semente=>novaPartidaChefao({modo:"coop",chefe:"golem",semente,jogadores}),(e,ins)=>{passoChefao(e,ins);return e;});
validar("cozinha",["coop","bistro"],semente=>novaPartidaCozinha({modo:"coop",tema:"bistro",semente,jogadores}),(e,ins)=>{passoCozinha(e,ins);return e;});
validar("mineracao",["corrida"],semente=>novaPartidaMineracao({modo:"corrida",semente,jogadores}),(e,ins)=>{passoMineracao(e,ins);return e;});
validar("pescaria",["pescaria"],semente=>novaPartidaPescaria({modo:"pescaria",semente,jogadores}),(e,ins)=>{passoPescaria(e,ins);return e;});
validar("defesa",["cooperativo"],semente=>novaPartidaDefesa({modo:"cooperativo",semente,jogadores}),(e,ins)=>{passoDefesa(e,ins);return e;});
validar("torres",["batalha","campo"],semente=>novaPartidaTorres({modo:"batalha",paisagem:"campo",semente,jogadores}),(e,ins)=>{passoTorres(e,ins);return e;});
validar("espacial",["corrida","nebulosa"],semente=>novaPartidaEspacial({modo:"corrida",setor:"nebulosa",semente,jogadores}),(e,ins)=>{passoEspacial(e,ins);return e;});
validar("coroa",["coroa","castelo"],semente=>novaPartidaCoroa({modo:"coroa",arena:"castelo",semente,jogadores}),(e,ins)=>{passoCoroa(e,ins);return e;});
validar("masmorra",["fuga"],semente=>novaPartidaMasmorra({modo:"fuga",semente,jogadores}),(e,ins)=>{passoMasmorra(e,ins);return e;});
validar("naval",["classico"],semente=>novaPartidaNaval({modo:"classico",semente,jogadores}),(e,ins)=>{passoNaval(e,ins);return e;});
validar("micro",["voltas","oficina"],()=>criarEstadoMicro({jogadores:2,modo:"voltas",pista:"oficina"}),(e,_ins,t)=>passoMicro(e,[entradaMicro("esquerda",undefined,undefined,false),entradaMicro(t%2?"direita":null,undefined,undefined,false)]));
