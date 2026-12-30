import test from "node:test";
import assert from "node:assert/strict";
import {aceitarContratoWilddraw,atualizarDiarioMissoesWilddraw,colecaoDiarioWilddraw,evidenciaMissaoWilddraw,lerDiarioMissoesWilddraw,nomeTituloWilddraw,periodoMissaoWilddraw,selecionarTituloWilddraw,TITULOS_WILDDRAW,oferecerMissaoWilddraw} from "./missoesWilddraw.ts";
import {criarRegistradorDescobertasWilddraw,chaveDescobertaWilddraw} from "./descobertasWilddraw.ts";
import {criarLimiar,aplicarCartaLimiar,passoLimiar} from "../../../../utils/games/limiar.ts";
import {FICHAS_BESTIARIO,BIOMAS_BESTIARIO} from "./catalogosBestiario.ts";
import {CARTAS_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {salvarCapituloWilddraw,inicioCampanhaWilddraw} from "./campanhaWilddraw.ts";
import {lerDiarioWilddraw,salvarDiarioWilddraw,revelarPistaWilddraw} from "./narrativaWilddraw.ts";
const d=new Date("2026-12-23T18:00:00Z"),id=176;
function loja(){const dados=new Map<string,string>();let writes=0;return {dados,getItem:(k:string)=>dados.get(k)??null,setItem(k:string,v:string){dados.set(k,v);writes++;},get length(){return dados.size;},key(i:number){return Array.from(dados.keys())[i]??null;},writes:()=>writes};}
test("Fronteiras Brasília: dia à meia-noite, semana segunda-feira; sem depender do fuso do dispositivo",()=>{
 assert.equal(periodoMissaoWilddraw("diaria",new Date("2026-12-21T02:59:59Z")),"2026-12-20");
 assert.equal(periodoMissaoWilddraw("diaria",new Date("2026-12-21T03:00:00Z")),"2026-12-21");
 assert.equal(periodoMissaoWilddraw("semanal",new Date("2026-12-21T02:59:59Z")),"2026-12-14");
 assert.equal(periodoMissaoWilddraw("semanal",new Date("2026-12-21T03:00:00Z")),"2026-12-21");
});
test("Fonte real do motor: preview/bot ignorados, poder selecionado e criatura visível entram no diário",()=>{
 const s=loja(),e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null,"medio"],semente:88,fluxoV2:true,combateV3:true});const c=e.ofertas[0].cartas[0];aplicarCartaLimiar(e,e.jogadores[0],c);passoLimiar(e,[{direcao:null,a:false,b:false},{direcao:null,a:false,b:false}]);e.fase="batalha";
 const r=criarRegistradorDescobertasWilddraw(id,s);r.observar(e,0,new Set(e.monstros.map(m=>m.id)),false);
 assert.deepEqual(evidenciaMissaoWilddraw(id,s),{biomas:0,mobs:0,poderes:0,capitulos:0});
 r.observar(e,1,new Set(e.monstros.map(m=>m.id)),true);assert.equal(evidenciaMissaoWilddraw(id,s).mobs,0);
 r.observar(e,0,new Set([e.monstros[0].id]),true);assert.deepEqual(evidenciaMissaoWilddraw(id,s),{biomas:1,mobs:1,poderes:1,capitulos:0});
 r.observar(e,0,new Set([e.monstros[0].id]),true);assert.equal(evidenciaMissaoWilddraw(id,s).mobs,1);
});
test("Contrato opt-in usa baseline, congela identidade, só dá título persistido uma vez; saldo não muda",()=>{
 const s=loja();s.setItem("nord:wilddraw:saldo:v1:"+id,JSON.stringify({moedas:23,diamantes:7}));
 const cheio={biomas:20,mobs:220,poderes:100,capitulos:0};assert.equal(oferecerMissaoWilddraw("diaria",cheio,d).fonte,"capitulos");
 // Toda a coleção já registrada deixa somente capítulos viáveis.
 for(const b of BIOMAS_BESTIARIO){s.setItem(chaveDescobertaWilddraw(id,"biomas",b.id),"1");for(const f of FICHAS_BESTIARIO[b.id])s.setItem(chaveDescobertaWilddraw(id,"mobs",b.id+":"+f.id),"1");}
 for(const c of CARTAS_LIMIAR)s.setItem(chaveDescobertaWilddraw(id,"poderes",c.id),"1");
 salvarCapituloWilddraw(s,String(id),{raiz:99,capitulo:5,bioma:"jardim"});
 // A rotação nova inclui atividades reais; escolha um período em que ambos os pedidos sejam de capítulos.
 const dia=Array.from({length:180},(_,i)=>new Date(d.getTime()+i*86400000)).find(data=>lerDiarioMissoesWilddraw(id,data,s).contratos.every(c=>c.missao.fonte==="capitulos"))!;
 assert.ok(dia);
 let antes=atualizarDiarioMissoesWilddraw(id,dia,s);assert.equal(antes.evidencia.capitulos,4);assert.equal(antes.contratos[0].contrato,null);assert.equal(antes.titulos.includes("contrato-diario"),false);
 assert.ok(aceitarContratoWilddraw(id,"diaria",dia,s));assert.ok(aceitarContratoWilddraw(id,"semanal",dia,s));assert.ok(aceitarContratoWilddraw(id,"diaria",dia,s));
 antes=atualizarDiarioMissoesWilddraw(id,dia,s);assert.equal(antes.contratos[0].contrato?.base,4);assert.equal(antes.contratos[0].contrato?.progresso,0);
 salvarCapituloWilddraw(s,String(id),{raiz:99,capitulo:6,bioma:"geada"});
 const feito=atualizarDiarioMissoesWilddraw(id,dia,s);assert.equal(feito.contratos[0].contrato?.concluido,true);assert.equal(feito.contratos[1].contrato?.progresso,1);assert.ok(feito.titulos.includes("contrato-diario"));
 const escritas=s.writes();atualizarDiarioMissoesWilddraw(id,dia,s);assert.equal(s.writes(),escritas);
 assert.deepEqual(colecaoDiarioWilddraw(id,s).saldo,{moedas:23,diamantes:7});assert.equal(selecionarTituloWilddraw(id,"contrato-diario",s),true);assert.equal(nomeTituloWilddraw(id,s),"Mão do Santuário");assert.equal(nomeTituloWilddraw(id+1,s),undefined);
});
test("Família de 11 criaturas exige todas e pista verificada pelo livro; nenhuma recompensa antes",()=>{
 const s=loja();const fs=FICHAS_BESTIARIO.jardim;
 for(const f of fs.slice(0,-1))s.setItem(chaveDescobertaWilddraw(id,"mobs","jardim:"+f.id),"1");
 assert.equal(atualizarDiarioMissoesWilddraw(id,d,s).titulos.includes("familia-jardim"),false);
 assert.equal(selecionarTituloWilddraw(id,"familia-jardim",s),false);
 s.setItem(chaveDescobertaWilddraw(id,"mobs","jardim:"+fs.at(-1)!.id),"1");
 assert.ok(atualizarDiarioMissoesWilddraw(id,d,s).titulos.includes("familia-jardim"));
 assert.ok(selecionarTituloWilddraw(id,"familia-jardim",s));assert.ok(nomeTituloWilddraw(id,s)?.includes("Jardim das Ruínas"));
 salvarCapituloWilddraw(s,String(id),{raiz:99,capitulo:3,bioma:"jardim"});
 let diario=lerDiarioWilddraw(s,id,99);for(const n of [1,2,3])diario=revelarPistaWilddraw(diario,n);salvarDiarioWilddraw(s,id,99,diario);
 assert.deepEqual(colecaoDiarioWilddraw(id,s).pistas,[1,2,3]);assert.ok(atualizarDiarioMissoesWilddraw(id,d,s).titulos.includes("leitor-runas"));
 assert.equal(TITULOS_WILDDRAW.filter(t=>t.familia).length,20);
});
test("Virada de período sem multa, sem completar retroativo; visitante e armazenamento falho não ganham títulos",()=>{
 const s=loja();salvarCapituloWilddraw(s,String(id),inicioCampanhaWilddraw(99));aceitarContratoWilddraw(id,"diaria",d,s);
 const antigo=lerDiarioMissoesWilddraw(id,d,s).contratos[0];assert.ok(antigo.contrato);
 const futuro=new Date("2026-12-25T18:00:00Z");salvarCapituloWilddraw(s,String(id),{raiz:99,capitulo:2,bioma:"geada"});
 const novo=atualizarDiarioMissoesWilddraw(id,futuro,s);assert.equal(novo.contratos[0].contrato,null);assert.equal(novo.titulos.includes("contrato-diario"),false);
 assert.equal(lerDiarioMissoesWilddraw(id,d,s).contratos[0].contrato?.progresso,0);
 assert.equal(aceitarContratoWilddraw(undefined,"diaria",d,s),false);assert.deepEqual(atualizarDiarioMissoesWilddraw(undefined,d,s).titulos,[]);
 const falho={getItem:s.getItem,setItem(){throw Error("quota")}};assert.equal(aceitarContratoWilddraw(id,"diaria",futuro,falho),false);
 assert.equal(selecionarTituloWilddraw(id,"inventado",s),false);
});


import {configurarRecorrentesWilddraw,registrarPartidaRecorrentesWilddraw,lerLedgerRecorrentesWilddraw,chaveRecorrentesWilddraw} from "./recompensasRecorrentesWilddraw.ts";
import {SENTINELA_WILDDRAW} from "./eventosWilddraw.ts";
import {simularTreino} from "./treinoFichasWilddraw.fixture.ts";
import {criarRegistradorSegredosWilddraw} from "./registroSegredosWilddraw.ts";
import {garantirSegredoCapituloWilddraw} from "../../../../utils/games/segredoCapituloWilddraw.ts";
import {garantirObjetosWilddraw} from "../../../../utils/games/objetosBiomaWilddraw.ts";
import {consultarForjaRegionalWilddraw,executarForjaRegionalWilddraw} from "./forjaRegionalWilddraw.ts";
import {materialDoBiomaWilddraw,RECEITAS_FORJA_REGIONAIS_WILDDRAW} from "./catalogoForjaRegionalWilddraw.ts";
import {type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {MUNDOS_NARRATIVOS_WILDDRAW} from "./narrativaWilddraw.ts";
const op=(n:number)=>n.toString(16).padStart(32,"0");
const lock:LockEconomiaWilddraw=async(_nome,fn)=>fn();
function contaAliado(s:ReturnType<typeof loja>){
 salvarCapituloWilddraw(s,String(id),{raiz:99,capitulo:2,bioma:"jardim"});
 s.setItem(chaveDescobertaWilddraw(id,"biomas","jardim"),"1");
 for(const mob of FICHAS_BESTIARIO.jardim.slice(0,3))s.setItem(chaveDescobertaWilddraw(id,"mobs","jardim:"+mob.id),"1");
 s.setItem("nord:wilddraw:saldo:v1:"+id,JSON.stringify({moedas:1000,diamantes:0}));
}
function dataDaFonte(s:ReturnType<typeof loja>,fonte:string,f:"diaria"|"semanal"="diaria"){
 const data=Array.from({length:180},(_,i)=>new Date(d.getTime()+i*86400000)).find(data=>lerDiarioMissoesWilddraw(id,data,s).contratos.find(c=>c.missao.frequencia===f)?.missao.fonte===fonte);
 assert.ok(data,fonte);return data;
}
test("rotatividade real diária e semanal contém caça, exploração e forja com NPC, arco e região; não muda após aceitar",()=>{
 const s=loja();contaAliado(s);for(const f of ["diaria","semanal"] as const)for(const fonte of ["abates","segredos","forja"]){
  const dia=dataDaFonte(s,fonte,f),m=lerDiarioMissoesWilddraw(id,dia,s).contratos.find(c=>c.missao.frequencia===f)!.missao;
  assert.equal(m.npc,MUNDOS_NARRATIVOS_WILDDRAW.jardim.aliado);assert.ok(m.historia&&m.regiao);assert.equal(m.emissor?.bioma,"jardim");
 }
 const dia=dataDaFonte(s,"abates");aceitarContratoWilddraw(id,"diaria",dia,s);const antes=lerDiarioMissoesWilddraw(id,dia,s).contratos[0];
 salvarCapituloWilddraw(s,String(id),{raiz:99,capitulo:3,bioma:"geada"});assert.deepEqual(lerDiarioMissoesWilddraw(id,dia,s).contratos[0],antes);
});
test("caça usa marcos de combate reais depois da aceitação, duplicatas não contam e período isola",async()=>{
 const s=loja();contaAliado(s);const dia=dataDaFonte(s,"abates");
 const partida=async(seed:number,quando:Date)=>{const e=criarLimiar({modo:"surto",bioma:"jardim",semente:seed,sementeCombate:seed,evento:SENTINELA_WILDDRAW,bots:[null],fluxoV2:true,combateV3:true,sentinelaDefesaV1:true,terrenoProcedural:true,campoNovo:true});e.idPartidaSaldo=op(seed);
 assert.ok(configurarRecorrentesWilddraw(e,{conta:id,local:0,previa:false,ranqueado:false,privada:false,evento:true,sentinela:true},()=>quando));simularTreino(e,10000);assert.equal(await registrarPartidaRecorrentesWilddraw(id,e,{storage:s,lock}),"recebida");return e;};
 const antes=await partida(101,dia);assert.ok(antes.jogadores[0].abates>=8);assert.ok(aceitarContratoWilddraw(id,"diaria",dia,s));assert.equal(atualizarDiarioMissoesWilddraw(id,dia,s).contratos[0].contrato?.progresso,0);
 const outro=await partida(102,new Date(dia.getTime()-86400000));assert.ok(outro.jogadores[0].abates>0);assert.equal(atualizarDiarioMissoesWilddraw(id,dia,s).contratos[0].contrato?.progresso,0);
 const e=await partida(103,dia);assert.ok(e.jogadores[0].abates>=8);assert.equal(await registrarPartidaRecorrentesWilddraw(id,e,{storage:s,lock}),"recebida");assert.equal(lerLedgerRecorrentesWilddraw(id,s)?.registros.length,3);
 const feito=atualizarDiarioMissoesWilddraw(id,dia,s);assert.ok(feito.contratos[0].contrato?.concluido);assert.equal(feito.contratos[0].contrato?.progresso,8);
 assert.equal(lerDiarioMissoesWilddraw(id+1,dia,s).contratos[0].contrato,null);assert.equal(lerDiarioMissoesWilddraw(id,new Date(dia.getTime()+86400000),s).contratos[0].contrato,null);
 s.setItem(chaveRecorrentesWilddraw(id),"corrompido");assert.ok(atualizarDiarioMissoesWilddraw(id,dia,s).contratos[0].contrato?.concluido);
});
test("exploração exige abertura física, leitura do livro e prévia não contam",()=>{
 const s=loja();contaAliado(s);const dia=dataDaFonte(s,"segredos");assert.ok(aceitarContratoWilddraw(id,"diaria",dia,s));
 salvarDiarioWilddraw(s,id,99,revelarPistaWilddraw(lerDiarioWilddraw(s,id,99),2));assert.equal(atualizarDiarioMissoesWilddraw(id,dia,s).contratos[0].contrato?.progresso,0);
 let e;for(let seed=1;seed<100;seed++){const t=criarLimiar({modo:"expedicao",bioma:"jardim",semente:seed,sementeCombate:seed,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true,objetivosCapituloV1:true,perigosCapituloV1:true});garantirObjetosWilddraw(t);garantirSegredoCapituloWilddraw(t);if(t.segredoCapituloV1?.tipo==="bau"){e=t;break;}}assert.ok(e);
 const V={direcao:null,a:false,b:false} as const,j=e.jogadores[0];for(let i=0;i<100&&e.fase!=="batalha";i++){const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[V]);}
 const alvo=e.segredoCapituloV1!,reg=criarRegistradorSegredosWilddraw(id,s);j.x=alvo.x;j.y=alvo.y;e.monstros=[];for(let n=0;n<59;n++)passoLimiar(e,[V]);assert.equal(reg.observar(e,0,true),false);passoLimiar(e,[V]);assert.ok(alvo.aberto);assert.equal(reg.observar(e,0,false),false);assert.ok(reg.observar(e,0,true));assert.ok(reg.observar(e,0,true));
 assert.ok(atualizarDiarioMissoesWilddraw(id,dia,s).contratos[0].contrato?.concluido);
});
test("forja: só recibo validado de fabricação; comprar material e repetir recibo não conta",async()=>{
 const s=loja();contaAliado(s);const dia=dataDaFonte(s,"forja");assert.ok(aceitarContratoWilddraw(id,"diaria",dia,s));const receita=RECEITAS_FORJA_REGIONAIS_WILDDRAW.find(r=>r.bioma==="jardim")!,amb={storage:s,lock,agora:dia};let n=300;
 for(const [material,q] of Object.entries(receita.materiais))for(let i=0;i<q;i++){
  const c=consultarForjaRegionalWilddraw(id,s,dia),r=c.recursos.find(r=>r.material===material)!;
  const res=await executarForjaRegionalWilddraw(id,{operacaoId:op(n++),tipo:"comprar-material",material:r.material,cotacao:r.cotacao},amb);assert.ok(res.ok,JSON.stringify(res));
 }
 assert.equal(atualizarDiarioMissoesWilddraw(id,dia,s).contratos[0].contrato?.progresso,0);
 const p={operacaoId:op(n++),tipo:"fabricar" as const,receitaId:receita.id};assert.ok((await executarForjaRegionalWilddraw(id,p,amb)).ok);assert.ok((await executarForjaRegionalWilddraw(id,p,amb)).ok);
 const feito=atualizarDiarioMissoesWilddraw(id,dia,s).contratos[0].contrato;assert.ok(feito?.concluido);assert.equal(feito.progresso,1);
 assert.ok(materialDoBiomaWilddraw("jardim"));
});
