import assert from "node:assert/strict";
import {test} from "node:test";
import { chaveSomWilddraw,lerPreferenciasSomWilddraw,salvarPreferenciasSomWilddraw,normalizarPreferenciasSomWilddraw,volumeEfeitosWilddraw,volumeMusicaWilddraw,escalarVibracaoWilddraw,criarLimitadorSomWilddraw,SOM_WILDDRAW_PADRAO } from "./preferenciasSomWilddraw.ts";
const loja=()=>{const mapa=new Map<string,string>();return {mapa,getItem:(k:string)=>mapa.get(k)??null,setItem:(k:string,v:string)=>{mapa.set(k,v);}};};
test("áudio original tem volume inicial moderado, volumes independentes e mute explícito",()=>{
 const s=loja(),p=lerPreferenciasSomWilddraw(77,s);assert.deepEqual(p,SOM_WILDDRAW_PADRAO);assert.equal(volumeEfeitosWilddraw(p),.5);assert.equal(volumeMusicaWilddraw(p),.35);
 const novo=salvarPreferenciasSomWilddraw({efeitosAtivos:true,volumeEfeitos:35,volumeMusica:82,musicaAtiva:true},77,s);
 assert.equal(novo.musicaAtiva,true);assert.equal(novo.volumeMusica,82);assert.equal(volumeEfeitosWilddraw(novo),.35);assert.equal(volumeMusicaWilddraw(novo),.82);
 assert.deepEqual(lerPreferenciasSomWilddraw(77,s),novo);
});
test("preferência por conta ou dispositivo não altera outro jogo nem outra conta",()=>{
 const s=loja();s.setItem("nord:outro-jogo:audio","100");
 salvarPreferenciasSomWilddraw({efeitosAtivos:true,vibracao:30},42,s);
 assert.equal(lerPreferenciasSomWilddraw(42,s).vibracao,30);
 assert.equal(lerPreferenciasSomWilddraw(43,s).vibracao,100);
 assert.equal(lerPreferenciasSomWilddraw(undefined,s).efeitosAtivos,true);
 salvarPreferenciasSomWilddraw({efeitosAtivos:false,musicaAtiva:false},42,s);assert.equal(volumeEfeitosWilddraw(lerPreferenciasSomWilddraw(42,s)),0);assert.equal(volumeMusicaWilddraw(lerPreferenciasSomWilddraw(42,s)),0);
 assert.equal(s.getItem("nord:outro-jogo:audio"),"100");
 assert.equal(chaveSomWilddraw(-1),chaveSomWilddraw());assert.notEqual(chaveSomWilddraw(42),chaveSomWilddraw(43));
});
test("preferências malformadas, porcentagem fora do limite e storage indisponível são seguros",()=>{
 const p=normalizarPreferenciasSomWilddraw({efeitosAtivos:"true",volumeEfeitos:700,volumeMusica:-5,musicaAtiva:true,vibracao:Infinity});
 assert.deepEqual(p,{efeitosAtivos:false,volumeEfeitos:100,volumeMusica:0,musicaAtiva:true,vibracao:100});
 const s=loja();s.setItem(chaveSomWilddraw(9),"{erro");assert.equal(lerPreferenciasSomWilddraw(9,s).musicaAtiva,false);assert.equal(lerPreferenciasSomWilddraw(9,s).efeitosAtivos,false);
 const ruim={getItem:()=>{throw Error("bloqueado")},setItem:()=>{throw Error("bloqueado")}};
 assert.equal(lerPreferenciasSomWilddraw(9,ruim).musicaAtiva,false);assert.equal(lerPreferenciasSomWilddraw(9,ruim).efeitosAtivos,false);
 assert.equal(salvarPreferenciasSomWilddraw({vibracao:0},9,ruim).vibracao,0);
});
test("vibração zero desliga, escala duração dos pulsos sem alterar intervalos, limita entradas inválidas",()=>{
 assert.equal(escalarVibracaoWilddraw([60,40,120],0),null);
 assert.deepEqual(escalarVibracaoWilddraw([60,40,120],50),[30,40,60]);
 assert.equal(escalarVibracaoWilddraw(80,25),20);
 assert.equal(escalarVibracaoWilddraw(1000000,100),1000);
 assert.equal(escalarVibracaoWilddraw([0,10,NaN],100),null);
 assert.deepEqual(escalarVibracaoWilddraw([60,40,120],100),[60,40,120]);
});
test("cooldown por tipo bloqueia repetição e rajada global; comandos e vibração têm orçamento separado",()=>{
 const l=criarLimitadorSomWilddraw();
 assert.ok(l.permitir("arma",0));assert.equal(l.permitir("arma",10),false);assert.ok(l.permitir("impacto",20));
 assert.ok(l.permitir("abate",30));assert.ok(l.permitir("critico",40));assert.ok(l.permitir("habilidade",50));assert.ok(l.permitir("coleta",60));assert.ok(l.permitir("arma",110));
 assert.equal(l.permitir("impacto",180),false);
 assert.ok(l.permitir("alerta",180));assert.ok(l.permitir("menu",181));assert.equal(l.permitir("alerta",200),false);
 assert.ok(l.permitir("vibracao",200));assert.equal(l.permitir("vibracao",300),false);assert.ok(l.permitir("vibracao",400));assert.ok(l.permitir("vibracao",600));assert.equal(l.permitir("vibracao",800),false);
 assert.ok(l.permitir("arma",1001));l.limpar();assert.ok(l.permitir("arma",1001));
 assert.ok(l.permitir("arma",0));assert.equal(l.permitir("arma",NaN),false);
});
