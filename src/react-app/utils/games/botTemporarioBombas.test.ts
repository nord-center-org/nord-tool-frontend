import test from "node:test";
import assert from "node:assert/strict";
import { novaPartida, passo, type Entrada } from "./bombas.ts";
import { botTemporarioDaVaga, mapaElenco } from "./presenca.ts";
import { aplicarBotTemporarioBombas } from "./botTemporarioBombas.ts";
const vazio:Entrada={direcao:null,a:false,b:false};
test("titular remoto ausente conserva identidade; novo ocupante não assume",()=>{
 const vagas=[{nome:"Host",bot:null},{nome:"Ana",bot:null,controle:1,idRemoto:55},{nome:"Beto",bot:null,controle:2,idRemoto:66},{nome:"Bot",bot:"medio" as const}];
 const elenco=mapaElenco(vagas),e=novaPartida({modo:"sobrevivencia",bioma:"fabrica",jogadores:vagas,semente:123});
 const original=e.jogadores[1]; original.fogo=4;original.moedas=7;
 const antes={...original};
 let conectados=new Map([[1,55],[2,66]]);
 const aplicar=(entrada= [vazio,vazio,vazio,vazio])=>aplicarBotTemporarioBombas(e.jogadores,vagas,entrada,i=>botTemporarioDaVaga(vagas[i],elenco,conectados));
 aplicar();assert.equal(original.bot,null);
 conectados=new Map([[1,999],[2,66]]);aplicar();
 assert.equal(e.jogadores[1],original);assert.deepEqual(original,{...antes,bot:"facil"});
 assert.equal(e.jogadores[0].bot,null);assert.equal(e.jogadores[2].bot,null);assert.equal(e.jogadores[3].bot,"medio");
 const tick=e.passo;for(let i=0;i<120;i++){aplicar();passo(e,[vazio,vazio,vazio,vazio]);}
 assert.ok(e.passo>tick);assert.equal(e.jogadores[1],original);assert.equal(original.nome,"Ana");assert.equal(original.bot,"facil");assert.ok(original.x!==antes.x||original.y!==antes.y||e.bombas.some(b=>b.dono===1)||!original.vivo,"bot precisa agir no motor, não apenas mudar o rótulo");
 conectados=new Map([[1,55],[2,66]]);const segurando={...vazio,a:true,b:true};aplicar([vazio,segurando,vazio,vazio]);
 assert.equal(original.bot,null);assert.equal(original.aAnterior,true);assert.equal(original.bAnterior,true);
 const quantidade=e.bombas.filter(b=>b.dono===1).length;passo(e,[vazio,segurando,vazio,vazio]);
 assert.equal(e.bombas.filter(b=>b.dono===1).length<=quantidade,true);
 conectados.delete(1);aplicar();assert.equal(original.bot,"facil");
 conectados.set(1,55);aplicar();assert.equal(original.bot,null);assert.equal(original.aAnterior,false);
});
test("presença desconhecida, reserva, bot original e controle local não assumem bot",()=>{
 const vagas=[{nome:"Local",bot:null},{nome:"Reserva",bot:null,controle:1,idRemoto:4,reserva:true},{nome:"Inválido",bot:null,controle:8,idRemoto:5},{nome:"Bot",bot:"medio" as const,controle:2,idRemoto:6}];
 // O quarto é bot original definido pelo motor, não pelo código de reconexão.
 const e=novaPartida({modo:"sobrevivencia",bioma:"fabrica",jogadores:vagas.map((v,i)=>({nome:v.nome,bot:i===3?"medio":null})),semente:45});
 aplicarBotTemporarioBombas(e.jogadores,vagas.map((v,i)=>({...v,bot:i===3?"medio":null})),[],()=>true);
 assert.deepEqual(e.jogadores.map(j=>j.bot),[null,null,null,"medio"]);
 assert.equal(botTemporarioDaVaga({controle:1,idRemoto:4},null,new Map()),false);
 assert.equal(botTemporarioDaVaga({controle:1,idRemoto:4},new Map([[1,8]]),new Map()),false);
});
