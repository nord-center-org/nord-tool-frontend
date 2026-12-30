import {test} from "node:test";
import assert from "node:assert/strict";
import {validarOfertaComercioWilddraw,validarCotacaoComercioWilddraw,validarReciboComercioWilddraw,criarTransporteComercioWilddraw,type OfertaComercioWilddraw,type ReciboComercioWilddraw,type CotacaoComercioWilddraw} from "./wilddrawComercioOficialTransporte.ts";
import {criarFilaComercioWilddraw,pedidoComercioValido,type PedidoComercioPendente} from "./wilddrawComercioOficialFila.ts";
const ofertaId="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",op="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",data="2026-12-31T15:00:00Z";
const oferta:OfertaComercioWilddraw={id:ofertaId,item:null,ficha:"arco-freixo",modalidade:"MERCADO",preco:50,desejada:null,estado:"ABERTA",expiraEm:data,minha:false,taxaVendedor:2,taxaComprador:0};
const cot:CotacaoComercioWilddraw={revisaoCarteira:4,moedas:200,liberada:true,itens:[],minhas:[],mercado:[oferta]};
const recibo:ReciboComercioWilddraw={oferta:ofertaId,operacao:op,papel:"COMPRADOR",itemEntregue:null,fichaEntregue:null,itemRecebido:"troca:"+ofertaId+":a",fichaRecebida:"arco-freixo",preco:50,taxa:0,revisaoCarteira:5,moedas:150,ocorreuEm:data,idempotente:false};
const resposta=(v:unknown,status=200)=>new Response(JSON.stringify({nrStatus:status,body:v}),{status});
test("contratos rejeitam vazamento de identidade, oferta privada no mercado e recibo inconsistente",()=>{
 assert.deepEqual(validarCotacaoComercioWilddraw(cot),cot);
 assert.deepEqual(validarReciboComercioWilddraw(recibo),recibo);
 for(const x of [{...oferta,item:"compra:"+op},{...oferta,vendedor:7},{...oferta,taxaComprador:1},{...oferta,preco:0}])assert.throws(()=>validarOfertaComercioWilddraw(x));
 assert.throws(()=>validarCotacaoComercioWilddraw({...cot,mercado:[{...oferta,modalidade:"DIRETO"}]}));
 for(const x of [{...recibo,itemRecebido:"troca:"+ofertaId+":b"},{...recibo,operacao:null},{...recibo,taxa:1},{...recibo,fichaRecebida:null}])assert.throws(()=>validarReciboComercioWilddraw(x));
});
function repo(){let p:PedidoComercioPendente|null=null;return{ler:async(c:number)=>p?.conta===c?p:null,reservar:async(v:PedidoComercioPendente)=>{if(p)return false;p=structuredClone(v);return true;},limpar:async(c:number,id:string)=>{if(p?.conta!==c||p.idOperacao!==id)return false;p=null;return true;}};}
test("compra confirmada no servidor e resposta perdida retoma mesmo UUID e nao debita de novo",async()=>{
 const store=repo();let chamadas=0,debito=0;
 const api=criarTransporteComercioWilddraw({base:"http://localhost/api",conta:8,credencial:()=>({conta:8,token:"qa"}),fetcher:async(url,req)=>{
  assert.equal(url,"http://localhost/api/games/wilddraw-comercio/ofertas/"+ofertaId+"/aceitar");
  assert.deepEqual(JSON.parse(String(req?.body)),{idOperacao:op,revisaoBase:4,itemPermuta:null});
  if(++chamadas===1){debito+=50;throw Error("resposta perdida");}return resposta({...recibo,idempotente:true});
 }});
 const a=criarFilaComercioWilddraw({conta:8,repo:store,api,sessaoAtiva:()=>true,novoId:()=>op});
 assert.equal((await a.aceitar(cot,oferta,null)).situacao,"pendente");assert.ok(pedidoComercioValido(await a.ler(),8));
 const b=criarFilaComercioWilddraw({conta:8,repo:store,api,sessaoAtiva:()=>true});
 assert.equal((await b.retomar()).situacao,"recibo");assert.equal(await b.ler(),null);assert.equal(debito,50);assert.equal(chamadas,2);
});
test("recibo adulterado e troca de sessao nao descartam intencao; rejeicao definitiva encerra",async()=>{
 const store=repo();let conta=8,modo=0;
 const api=criarTransporteComercioWilddraw({base:"http://localhost",conta:8,credencial:()=>({conta,token:"qa"}),fetcher:async()=>{if(modo===0)return resposta({...recibo,moedas:151});if(modo===1){conta=9;return resposta(recibo);}return resposta({},409);}});
 const a=criarFilaComercioWilddraw({conta:8,repo:store,api,sessaoAtiva:()=>conta===8,novoId:()=>op});
 assert.equal((await a.aceitar(cot,oferta,null)).situacao,"pendente");modo=1;assert.equal((await a.retomar()).situacao,"sessao");assert.ok(await a.ler());modo=2;conta=8;assert.equal((await a.retomar()).situacao,"rejeitado");assert.equal(await a.ler(),null);
});
