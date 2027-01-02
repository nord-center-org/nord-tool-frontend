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
 let antes=atualizarDiarioMissoesWilddraw(id,d,s);assert.equal(antes.evidencia.capitulos,4);assert.equal(antes.contratos[0].contrato,null);assert.equal(antes.titulos.includes("contrato-diario"),false);
 assert.ok(aceitarContratoWilddraw(id,"diaria",d,s));assert.ok(aceitarContratoWilddraw(id,"semanal",d,s));assert.ok(aceitarContratoWilddraw(id,"diaria",d,s));
 antes=atualizarDiarioMissoesWilddraw(id,d,s);assert.equal(antes.contratos[0].contrato?.base,4);assert.equal(antes.contratos[0].contrato?.progresso,0);
 salvarCapituloWilddraw(s,String(id),{raiz:99,capitulo:6,bioma:"geada"});
 const feito=atualizarDiarioMissoesWilddraw(id,d,s);assert.equal(feito.contratos[0].contrato?.concluido,true);assert.equal(feito.contratos[1].contrato?.progresso,1);assert.ok(feito.titulos.includes("contrato-diario"));
 const escritas=s.writes();atualizarDiarioMissoesWilddraw(id,d,s);assert.equal(s.writes(),escritas);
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
