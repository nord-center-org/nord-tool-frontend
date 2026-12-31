import test from "node:test";
import assert from "node:assert/strict";
import {criarTransporteEconomiaV2Wilddraw,validarTicketEconomiaV2Wilddraw,regrasDoTicketEconomiaV2Wilddraw,validarPerfilEconomiaV2Wilddraw,validarLiquidacaoEconomiaV2Wilddraw,validarLiquidacaoNormalizadaV2Wilddraw} from "./wilddrawEconomiaV2Transporte.ts";
import {cargaInicialEconomiaV2} from "../components/games/jogos/limiar/replayCampanhaEconomiaV2Wilddraw.ts";
import {encerramentoRemotoValidoWilddraw,registroProvaEconomiaValido,type RegistroProvaEconomiaWilddraw} from "./wilddrawEconomiaFila.ts";
import {EQUIPAMENTOS_INICIAIS} from "../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
const id="12345678-90ab-cdef-1234-567890ab0002",v={idLease:"00000000-0000-4000-8000-000000000001",epoch:1};
const op="00000000-0000-4000-8000-000000000002";
const ticket={idPartida:id,versao:"campanha-loot-v2",raiz:99,sementeCombate:102,estado:"ABERTA",epoch:1,capitulo:1,bioma:"jardim",repeticao:false,carga:cargaInicialEconomiaV2(),vagasLoot:473};
const loot={id:"loot:1234567890abcdef1234567890ab0002:0:1:3289",ficha:"arco-raiz-antiga",capitulo:1,evento:3289,bioma:"jardim",fonte:"chefe"};
const recibo={partida:id,revisaoRecibo:1,revisaoCarteira:1,moedas:1572,diamantes:9,xpJornada:6,capituloLiberado:2,idempotente:false,resultado:{ticks:36648,moedas:1552,diamantes:9,abates:287,capituloConcluido:true,loot:[loot],conclusao:{capitulo:1,bioma:"jardim",passo:36646,tempo:36646,xp:6,moedas:20,idItem:"recompensa:capitulo:1",ficha:"amuleto-travessia"}}};
const itens=EQUIPAMENTOS_INICIAIS.map(f=>({id:"inicio:"+f.id,ficha:f.id,origem:"INICIO",local:"BOLSA"}));
const perfil={iniciada:true,raiz:99,capituloLiberado:2,xpJornada:6,revisaoCarteira:1,moedas:1572,diamantes:9,capitulos:[{numero:1,bioma:"jardim",concluido:true},{numero:2,bioma:"bosque-invertido",concluido:false}],itens:[...itens,{id:loot.id,ficha:loot.ficha,origem:"LOOT",local:"BOLSA"}],equipados:Object.fromEntries(EQUIPAMENTOS_INICIAIS.map(f=>[f.tipo,"inicio:"+f.id]))};
test("valida ticket, recibo e perfil oficiais sem inventar crédito ou equipamento",()=>{
 const t=validarTicketEconomiaV2Wilddraw(ticket)!;assert.ok(t);assert.equal(regrasDoTicketEconomiaV2Wilddraw(t).idPartida,"1234567890abcdef1234567890ab0002");
 assert.equal(validarTicketEconomiaV2Wilddraw({...ticket,carga:{arco:"gibao-couro"}}),undefined);
 assert.equal(validarTicketEconomiaV2Wilddraw({...ticket,moedas:100}),undefined);
 const l=validarLiquidacaoEconomiaV2Wilddraw(recibo,id)!;assert.equal(l.recibo.moedas,1572);assert.equal(l.progressaoV2.resultado.loot[0].origem.fonte,"chefe");
 assert.equal(validarLiquidacaoEconomiaV2Wilddraw({...recibo,resultado:{...recibo.resultado,loot:[{...loot,ficha:"manto-espinheiro"}]}},id),undefined);
 assert.equal(validarLiquidacaoEconomiaV2Wilddraw({...recibo,resultado:{...recibo.resultado,conclusao:{...recibo.resultado.conclusao,xp:999}}},id),undefined);
 assert.ok(validarPerfilEconomiaV2Wilddraw(perfil));
 assert.equal(validarPerfilEconomiaV2Wilddraw({...perfil,capitulos:[perfil.capitulos[0],{numero:2,bioma:"jardim",concluido:false}]}),undefined);
 assert.equal(validarPerfilEconomiaV2Wilddraw({...perfil,equipados:{...perfil.equipados,armaReserva:perfil.equipados.arco}}),undefined);
 assert.equal(validarPerfilEconomiaV2Wilddraw({...perfil,itens:[...perfil.itens,perfil.itens[0]]}),undefined);
});
test("transporte envia somente capítulo, lease, entradas e ids de equipamento aceitos",async()=>{
 const chamadas:{url:string;metodo:string;body:unknown}[]=[];
 const fetcher:typeof fetch=async(u,init)=>{
  const url=String(u),metodo=init?.method??"GET",body=init?.body?JSON.parse(String(init.body)):null;chamadas.push({url,metodo,body});
  const result=url.endsWith("/perfil")?perfil:url.endsWith("/liquidar")?recibo:url.endsWith("/equipamentos")?ticket.carga:ticket;
  return new Response(JSON.stringify({nrStatus:200,body:result}),{status:200});
 };
 const api=criarTransporteEconomiaV2Wilddraw({base:"http://localhost/api/v1/nord-tool",conta:7,credencial:()=>({conta:7,token:"sintetico"}),fetcher});
 assert.equal((await api.perfil()).moedas,1572);assert.equal((await api.emitir(op,v,1)).capitulo,1);
 assert.deepEqual(chamadas[1].body,{idOperacao:op,idLease:v.idLease,epoch:1,capitulo:1});
 assert.equal((await api.liquidar(id,v,[[1,0,0,0,null,false]])).recibo.moedas,1572);assert.deepEqual(chamadas[2].body,{...v,quadros:[[1,0,0,0,null,false]]});
 await api.equipar("arco","inicio:arco-freixo");assert.deepEqual(chamadas[3].body,{slot:"arco",item:"inicio:arco-freixo"});
 assert.ok(chamadas.every(c=>c.url.includes("/games/wilddraw-progressao/")));
 assert.throws(()=>api.transferir(id,v,false as true));assert.throws(()=>api.emitir(op,v,0));
});
test("API ausente não vira carteira vazia, resposta após troca de conta é descartada",async()=>{
 const absent=criarTransporteEconomiaV2Wilddraw({base:"/api",conta:7,credencial:()=>({conta:7,token:"qa"}),fetcher:async()=>new Response("",{status:404})});
 await assert.rejects(absent.perfil(),e=>e instanceof Error&&"motivo" in e&&e.motivo==="indisponivel");
 let conta=7;
 const api=criarTransporteEconomiaV2Wilddraw({base:"/api",conta:7,credencial:()=>({conta,token:"qa"}),fetcher:async()=>{conta=8;return new Response(JSON.stringify({nrStatus:200,body:perfil}),{status:200});}});
 await assert.rejects(api.perfil(),e=>e instanceof Error&&"motivo" in e&&e.motivo==="sessao");
});

test("recibo normalizado no IDB exige capítulo, bioma, loot, identidade e recompensa da prova V2",()=>{
 const t=validarTicketEconomiaV2Wilddraw(ticket)!,l=validarLiquidacaoEconomiaV2Wilddraw(recibo,id)!;
 assert.ok(validarLiquidacaoNormalizadaV2Wilddraw(l,t,36648));
 assert.equal(validarLiquidacaoNormalizadaV2Wilddraw(l,{...t,capitulo:2},36648),false);
 assert.equal(validarLiquidacaoNormalizadaV2Wilddraw(l,{...t,bioma:"geada"},36648),false);
 assert.equal(validarLiquidacaoNormalizadaV2Wilddraw(l,{...t,repeticao:true},36648),false);
 assert.equal(validarLiquidacaoNormalizadaV2Wilddraw(l,{...t,vagasLoot:0},36648),false);
 const adulterado=structuredClone(l);adulterado.progressaoV2.resultado.loot[0].origem.partida="outra";
 assert.equal(validarLiquidacaoNormalizadaV2Wilddraw(adulterado,t,36648),false);
 assert.equal(validarLiquidacaoNormalizadaV2Wilddraw({...l,recibo:{...l.recibo,moedas:99999}},t,36648),false);
});

test("consulta por UUID da operação é leitura privada, nula se ausente e cercada pela conta",async()=>{
 let conta=7,body:unknown=ticket;const chamadas:string[]=[];
 const api=criarTransporteEconomiaV2Wilddraw({base:"/api",conta:7,credencial:()=>({conta,token:"sintetico"}),fetcher:async(u,init)=>{
  chamadas.push(String(u));assert.equal(init?.method,"GET");assert.equal(init?.body,undefined);assert.equal(init?.cache,"no-store");
  return new Response(JSON.stringify({nrStatus:200,body}),{status:200});
 }});
 assert.equal((await api.operacao(op))?.idPartida,id);
 assert.equal(chamadas[0],"/api/games/wilddraw-progressao/operacoes/"+op);
 body=null;assert.equal(await api.operacao(op),null);
 body={...ticket,moedas:100};await assert.rejects(api.operacao(op));
 assert.throws(()=>api.operacao("../perfil"));conta=8;await assert.rejects(api.operacao(op));assert.equal(chamadas.length,3);
});
test("arquivo de encerramento V2 separa recibo oficial de prova local, rejeita outra identidade",()=>{
 const t=validarTicketEconomiaV2Wilddraw(ticket)!;const l=validarLiquidacaoEconomiaV2Wilddraw(recibo,id)!;
 const r:RegistroProvaEconomiaWilddraw={v:1,conta:7,seq:3,idOperacao:op,vinculo:v,ticket:t,capituloSolicitado:1,prefixo:{ticks:10,terminou:false,quadros:[[10,0,0,0,null,false]]},liquidacao:null};
 const encerrada={ticket:{...t,estado:"LIQUIDADA",epoch:2},recibo:l};
 assert.ok(encerramentoRemotoValidoWilddraw(encerrada,r));assert.ok(registroProvaEconomiaValido({...r,arquivada:encerrada},7));
 assert.equal(encerramentoRemotoValidoWilddraw({...encerrada,recibo:null},r),false);
 assert.equal(encerramentoRemotoValidoWilddraw({...encerrada,ticket:{...encerrada.ticket,sementeCombate:98}},r),false);
 assert.equal(encerramentoRemotoValidoWilddraw({...encerrada,ticket:{...encerrada.ticket,idPartida:op}},r),false);
 assert.equal(encerramentoRemotoValidoWilddraw({...encerrada,ticket:{...encerrada.ticket,estado:"ABERTA"}},r),false);
 assert.equal(encerramentoRemotoValidoWilddraw({...encerrada,recibo:{...l,recibo:{...l.recibo,moedas:9999}}},r),false);
 assert.equal(registroProvaEconomiaValido({...r,arquivada:encerrada},8),false);
});

test("perfil aceita apenas compra base oficial; recibo antigo continua legivel apos gastar saldo",()=>{
 const compra={id:"compra:"+op,ficha:"arco-freixo",origem:"COMPRA",local:"BOLSA"};
 assert.ok(validarPerfilEconomiaV2Wilddraw({...perfil,itens:[...perfil.itens,compra],equipados:{...perfil.equipados,arco:compra.id}}));
 assert.equal(validarPerfilEconomiaV2Wilddraw({...perfil,itens:[...perfil.itens,{...compra,ficha:"arco-raiz-antiga"}]}),undefined);
 assert.equal(validarPerfilEconomiaV2Wilddraw({...perfil,itens:[...perfil.itens,{...compra,id:"compra:falso"}]}),undefined);
 assert.equal(validarPerfilEconomiaV2Wilddraw({...perfil,itens:[...perfil.itens,{...compra,local:"PENDENTE"}]}),undefined);
 const gasto={...recibo,idempotente:true,revisaoCarteira:3,moedas:5,diamantes:0};const l=validarLiquidacaoEconomiaV2Wilddraw(gasto,id)!;assert.equal(l.recibo.moedas,1572);assert.equal(l.carteira.moedas,5);assert.ok(validarLiquidacaoNormalizadaV2Wilddraw(l,validarTicketEconomiaV2Wilddraw(ticket)!,36648));
 assert.equal(validarLiquidacaoEconomiaV2Wilddraw({...gasto,revisaoCarteira:1},id),undefined);assert.equal(validarLiquidacaoEconomiaV2Wilddraw({...gasto,idempotente:false},id),undefined);
});
test("perfil aceita apenas forja oficial de arco de freixo, nunca outros itens ou destino pendente",()=>{
 const item={id:"forja:12345678-1234-1234-1234-123456789abc",ficha:"arco-freixo",origem:"FORJA",local:"BOLSA"};
 assert.ok(validarPerfilEconomiaV2Wilddraw({...perfil,itens:[...perfil.itens,item],equipados:{...perfil.equipados,arco:item.id}}));
 for(const falso of [{...item,id:"forja:x"},{...item,ficha:"arco-raiz-antiga"},{...item,local:"PENDENTE"},{...item,id:"compra:12345678-1234-1234-1234-123456789abc"}])
  assert.equal(validarPerfilEconomiaV2Wilddraw({...perfil,itens:[...perfil.itens,falso]}),undefined);
});
test("perfil oficial aceita elite comprada de mercador regional sem autorizar ficha exclusiva de chefe",()=>{
 const item={id:"compra:12345678-1234-1234-1234-123456789abc",ficha:"manto-espinheiro",origem:"COMPRA",local:"BOLSA"};
 assert.ok(validarPerfilEconomiaV2Wilddraw({...perfil,itens:[...perfil.itens,item]}));
 assert.equal(validarPerfilEconomiaV2Wilddraw({...perfil,itens:[...perfil.itens,{...item,ficha:"arco-raiz-antiga"}]}),undefined);
});
