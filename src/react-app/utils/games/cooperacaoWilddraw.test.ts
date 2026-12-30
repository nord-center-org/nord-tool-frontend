import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {aplicarSnapshotEquipamentoWilddraw,snapshotDaAparenciaWilddraw} from "../../components/games/jogos/limiar/atributosPermanentesWilddraw.ts";
import {desserializar} from "./espelho.ts";
const V={direcao:null,a:false,b:false} as const;
const contexto={modo:"expedicao",ranqueado:false,evento:false,combateV3:true};
function partida(n=3,amuleto?:string){
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:71,sementeCombate:7,bots:Array.from({length:n},()=>null),fluxoV2:true,combateV3:true,especialEquipamentoV1:true,elementosCombateV1:true});
 for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)assert.ok(aplicarCartaLimiar(e,j,o.cartas[0]));}passoLimiar(e,e.jogadores.map(()=>V));
 const a=e.jogadores[0];for(const j of e.jogadores){j.x=a.x+j.id*.25;j.y=a.y;j.a={};j.cartas=[];j.cdPulso=1e6;j.invulnerável=1e6;j.familiares=[];j.órbitas=[];j.infusões=[];j.aumentos=[];j.escudo=0;j.hp=j.teto;}
 if(amuleto)assert.ok(aplicarSnapshotEquipamentoWilddraw(a,snapshotDaAparenciaWilddraw(0,{amuleto},contexto),contexto));
 e.barreiras=[];e.pulsos=[];const m=e.monstros[0];m.x=a.x+.8;m.y=a.y;m.vida=m.max=1e5;m.proximo=1e6;m.frio=0;m.marca=0;m.últimoFrio=-999;m.dot={x:0,y:0};e.monstros=[m];return e;
}
function tick(e:EstadoLimiar,especial?:number){passoLimiar(e,e.jogadores.map(()=>V),especial);}
test("gota de cura e égide apoiam um aliado ferido mais vulnerável, sem classe e sem multiplicar pelo grupo",()=>{
 const e=partida(8),[a,b,c]=e.jogadores;b.hp=b.teto*.6;c.hp=c.teto*.3;const antes=c.hp;assert.ok(aplicarCartaLimiar(e,a,"orvalho"));assert.ok(c.hp>antes&&c.hp-antes<=c.teto*.12+.001);assert.equal(b.hp,b.teto*.6);assert.ok(e.eventos.some(x=>x.texto==="Cura aliada"&&x.dono===c.id));
 assert.ok(aplicarCartaLimiar(e,a,"umbral"));assert.equal(a.escudo,1);assert.equal(b.escudo,1);assert.equal(c.escudo,0);assert.ok(e.eventos.some(x=>x.texto==="Guarda aliada"&&x.dono===b.id));assert.equal(expandirQuadroLimiar(desserializar(quadroLimiar(e,b.id)))?.jogadores[b.id].escudo,1);
});
test("Brotar e Vigília podem ajudar mesmo quando o portador está saudável; recarga e alcance obrigatórios",()=>{
 const e=partida(2,"forjado-jardim"),[a,b]=e.jogadores;a.hp=a.teto;b.hp=b.teto/2;const hp=b.hp;tick(e,0);assert.ok(b.hp>hp);assert.ok(a.especialRecargaV1!>e.passo);const depois=b.hp;tick(e,0);assert.equal(b.hp,depois);
 const f=partida(2,"forjado-eclipse"),[c,d]=f.jogadores;c.escudo=1;tick(f,0);assert.equal(d.escudo,1);assert.ok(c.especialRecargaV1!>f.passo);
 const g=partida(2,"forjado-jardim"),[x,y]=g.jogadores;x.hp=x.teto;y.hp=y.teto/2;y.x=x.x+8;tick(g,0);assert.equal(y.hp,y.teto/2);assert.equal(x.especialRecargaV1,undefined);
});
test("arena, evento e aliado caído não recebem apoio; solo mantém efeito próprio",()=>{
 for(const m of ["arena","evento","morto"]){const e=partida(2),[a,b]=e.jogadores;b.hp=m==="morto"?0:b.teto/2;if(m==="arena")e.modo="arena";if(m==="evento")e.tituloEvento="Evento oficial";const hp=b.hp;aplicarCartaLimiar(e,a,"orvalho");aplicarCartaLimiar(e,a,"umbral");assert.equal(b.hp,hp);assert.equal(b.escudo,0);}
 const s=partida(1),a=s.jogadores[0];a.hp=a.teto/2;aplicarCartaLimiar(s,a,"orvalho");assert.ok(a.hp>a.teto/2);assert.ok(!s.eventos.some(x=>x.texto==="Cura aliada"));
});
test("dois jogadores com elementos complementares criam reação térmica real no mesmo monstro",()=>{
 const e=partida(2),m=e.monstros[0];function hit(dono:number,el:"brasa"|"gelo"){e.pulsos=[{id:100,x:m.x-.05,y:m.y,sx:m.x-.05,sy:m.y,vx:.05,vy:0,dono,dano:100,t:20,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[el],r:.35}];tick(e);}
 hit(0,"brasa");assert.ok(m.memoriaElementoV1);hit(1,"gelo");assert.ok(e.eventos.some(x=>x.texto==="Reação térmica"&&x.dono===1));assert.ok(m.proximaReacaoV1!>e.passo);
});
