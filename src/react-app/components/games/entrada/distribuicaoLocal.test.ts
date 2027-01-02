import test from "node:test";
import assert from "node:assert/strict";
import { HubDispositivos } from "./hubDispositivos.ts";
import { DistribuidorLocal,indiceVinculado,combinarEntradaP1 } from "./distribuicaoLocal.ts";
const pad=(index:number,id="id"+index)=>({index,id,connected:true});
test("1, 2, 4, 8 controles escalonam automaticamente e respeitam capacidade/remote",()=>{
 const h=new HubDispositivos(),d=new DistribuidorLocal();
 for(const n of [1,2,4,8]){h.atualizar(Array.from({length:n},(_,i)=>pad(i)));const x=d.distribuir(h.conectados(),0);
 assert.equal(x.principal?.index,0);assert.equal(x.adicionais.length,n-1);assert.equal(new Set([x.principal?.token,...x.adicionais.map(p=>p.token)]).size,n);}
 assert.equal(d.distribuir(h.conectados(),0,true,3).adicionais.length,4);
 assert.equal(d.distribuir(h.conectados(),0,false,2).adicionais.length,6);
});
test("um controle e teclado/toque compartilham uma vaga, preferência manual é por token",()=>{
 const h=new HubDispositivos(),d=new DistribuidorLocal();assert.equal(d.distribuir([],null).adicionais.length,0);
 h.atualizar([pad(0),pad(1)]);let x=d.distribuir(h.conectados(),0);
 d.excluir(x.adicionais[0].token,true);assert.equal(d.distribuir(h.conectados(),0).adicionais.length,0);
 h.atualizar([pad(0)]);h.atualizar([pad(0),pad(4,"id1")]);assert.equal(d.distribuir(h.conectados(),0).adicionais.length,0);
 d.excluir(h.tokenDoIndice(4)!,false);x=d.distribuir(h.conectados(),0);assert.equal(x.adicionais[0].index,4);
});
test("mesmo modelo em conexão inicial não exige escolha; reconexão ambígua não troca vaga",()=>{
 const h=new HubDispositivos(),d=new DistribuidorLocal();h.atualizar([pad(0,"igual"),pad(1,"igual")]);
 const x=d.distribuir(h.conectados(),0),a=x.principal!.token,b=x.adicionais[0].token;
 h.atualizar([]);h.atualizar([pad(0,"igual"),pad(1,"igual")]);const y=d.distribuir(h.conectados(),0);
 assert.equal(y.principal,null);assert.equal(y.adicionais.length,0);assert.equal(y.pendentes.length,2);
 assert.equal(indiceVinculado(a,0,h),null);assert.equal(indiceVinculado(b,1,h),null);
 assert.equal(h.reivindicar(a,y.pendentes[1].token),true);
 assert.equal(h.reivindicar(b,y.pendentes[0].token),true);
 assert.equal(indiceVinculado(a,0,h),1);assert.equal(indiceVinculado(b,1,h),0);
 assert.equal(h.reivindicar(a,b),false);
});
test("desconexão única mantém identidade mesmo mudando o índice",()=>{
 const h=new HubDispositivos(),d=new DistribuidorLocal();h.atualizar([pad(0),pad(1)]);
 const x=d.distribuir(h.conectados(),0),a=x.principal!.token,b=x.adicionais[0].token;
 h.atualizar([pad(1)]);h.atualizar([pad(1),pad(4,"id0")]);
 const y=d.distribuir(h.conectados(),1);assert.equal(y.principal?.token,a);assert.equal(y.principal?.index,4);assert.equal(y.adicionais[0].token,b);
 assert.equal(indiceVinculado(a,0,h),4);
});

test("escolher P1, agrupar dois controles e liberar o outro sem duplicar vagas",()=>{
 const h=new HubDispositivos(),d=new DistribuidorLocal();
 h.atualizar([pad(0),pad(1),pad(2),pad(3)]);
 const ps=h.conectados(),[a,b,c,e]=ps.map(p=>p.token);
 assert.equal(d.distribuir(ps,0).principal?.token,a);
 assert.equal(d.configurarP1("controle",b,null,ps),true);
 let x=d.distribuir(ps,0);assert.equal(x.principal?.token,b);assert.deepEqual(x.adicionais.map(p=>p.token),[a,c,e]);
 assert.equal(d.configurarP1("compartilhado",b,c,ps),true);
 x=d.distribuir(ps,0);assert.equal(x.principal?.token,b);assert.equal(x.compartilhado?.token,c);assert.deepEqual(x.adicionais.map(p=>p.token),[a,e]);
 assert.equal(d.configurarP1("compartilhado",b,b,ps),false);
 assert.equal(d.configurarP1("controle","desconhecido",null,ps),false);
 h.atualizar([pad(0),pad(2),pad(3)]);x=d.distribuir(h.conectados(),0);assert.equal(x.principal,null);assert.equal(x.compartilhado?.token,c);
 h.atualizar([pad(0),pad(2),pad(3),pad(5,"id1")]);x=d.distribuir(h.conectados(),0);assert.equal(x.principal?.index,5);assert.equal(x.principal?.token,b);
 assert.equal(d.configurarP1("teclado",null,null,h.conectados()),true);
 x=d.distribuir(h.conectados(),0);assert.equal(x.principal,null);assert.equal(x.compartilhado,null);assert.equal(x.adicionais.length,4);
 assert.equal(d.configurarP1("automatico",null,null,h.conectados()),true);assert.equal(d.distribuir(h.conectados(),0).principal?.token,a);
});

test("comandos compartilhados mantêm as ações sem somar direções conflitantes",()=>{
 const neutro={direcao:null as string|null,eixoX:0,eixoY:0,a:false,b:false,pausa:false};
 const esquerda={...neutro,direcao:"esquerda",eixoX:-1,a:true};
 const direita={...neutro,direcao:"direita",eixoX:1,b:true,pausa:true};
 assert.deepEqual(combinarEntradaP1(esquerda,direita),{...esquerda,b:true,pausa:true});
 assert.deepEqual(combinarEntradaP1(neutro,direita),direita);
});
