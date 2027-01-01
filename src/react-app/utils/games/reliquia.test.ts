import test from "node:test";import assert from "node:assert/strict";import{criarReliquia,passoReliquia}from"./reliquia.ts";test("Copa termina ao conquistar três relíquias",()=>{let e=criarReliquia(2,"copa",4);e.jogadores[0].artefatos=2;e.jogadores[0].x=e.reliquia;e=passoReliquia(e,[{x:0,ataque:false,esquiva:false,artefato:false},{} as never]);assert.equal(e.jogadores[0].artefatos,3);assert.equal(e.terminou,true)});test("ataque reduz resistência de oponente próximo",()=>{let e=criarReliquia(2,"versus",1);e.jogadores[1].x=e.jogadores[0].x+.02;e=passoReliquia(e,[{x:0,ataque:true,esquiva:false,artefato:false}]);assert.equal(e.jogadores[1].hp,88)});
test("duelo-relâmpago transfere o artefato apostado ao vencedor",()=>{let e=criarReliquia(2,"versus",5);e.jogadores[0].x=.8;e.jogadores[1].x=.2;e.jogadores[0].artefatos=1;e.jogadores[1].artefatos=1;e.duelo=1;e.desafiantes=[0,1];e.aposta=1;e.desafio="corrida";e=passoReliquia(e,[]);assert.equal(e.jogadores[0].artefatos,2);assert.equal(e.jogadores[1].artefatos,0);assert.equal(e.desafiantes,null)});


test("dois artefatos podem ser equipados e a habilidade usa o slot escolhido",()=>{let e=criarReliquia(2,"versus",8);e.jogadores[0].x=.2;e.jogadores[1].x=.24;e.jogadores[0].equipamentos=["Esfera Elemental","Botas de Levitação"];e.jogadores[0].energia=25;e.reliquia=.9;e=passoReliquia(e,[{x:1,ataque:false,esquiva:false,artefato:true,slot:1}]);assert.equal(e.jogadores[1].hp,80);assert.ok(e.jogadores[0].x>.207)});
test("campanha cooperativa vence após três chefes e reanima aliados",()=>{let e=criarReliquia(2,"coop",3);e.passo=7;e.jogadores.forEach(p=>p.x=.5);e.bossHp=1;e=passoReliquia(e,[{x:0,ataque:true,esquiva:false,artefato:false},{x:0,ataque:false,esquiva:false,artefato:false}]);assert.equal(e.chefao,2);e.passo=7;e.bossHp=1;e=passoReliquia(e,[{x:0,ataque:true,esquiva:false,artefato:false},{} as never]);assert.equal(e.chefao,3);e.passo=7;e.bossHp=1;e=passoReliquia(e,[{x:0,ataque:true,esquiva:false,artefato:false},{} as never]);assert.equal(e.terminou,true);assert.equal(e.coopVenceu,true)});
test("campanha cooperativa devolve o jogador após queda",()=>{let e=criarReliquia(2,"coop",3);e.jogadores[0].hp=1;e.jogadores[0].x=.2;e.jogadores[1].x=.2;e=passoReliquia(e,[{x:0,ataque:false,esquiva:false,artefato:false},{x:0,ataque:true,esquiva:false,artefato:false}]);assert.equal(e.jogadores[0].vivo,false);for(let i=0;i<120;i++)e=passoReliquia(e,[]);assert.equal(e.jogadores[0].vivo,true);assert.equal(e.jogadores[0].hp,65)});

import { vidaReliquia, posicaoInicialReliquia } from "./reliquia.ts";
import { layoutReliquia, avisoReliquia } from "./layoutReliquia.ts";
test("1 a 8 vagas começam distintas e dentro da arena, sem alterar a base de 1 a 4",()=>{
  for(let n=1;n<=8;n++){const e=criarReliquia(n,"copa",93);const xs=e.jogadores.map(p=>p.x);assert.equal(new Set(xs).size,n);assert.ok(xs.every(x=>x>0&&x<1));if(n<=4)assert.deepEqual(xs,Array.from({length:n},(_,i)=>.2+i*.2));assert.equal(xs[0],posicaoInicialReliquia(0,n));}
});
test("HP não fica negativo e o dano aliado anterior continua na coop",()=>{
  let e=criarReliquia(2,"coop",4);e.jogadores.forEach(p=>p.x=.2);e.jogadores[1].hp=1;e=passoReliquia(e,[{x:0,ataque:true,esquiva:false,artefato:false}]);assert.equal(e.jogadores[1].hp,0);assert.equal(e.jogadores[1].vivo,false);assert.equal(e.jogadores[1].respawn,119);assert.equal(vidaReliquia(-8),0);
});
test("eixo inválido não atravessa a arena nem corrompe a posição",()=>{
  const e=criarReliquia(2,"versus",93);const a=passoReliquia(e,[{x:NaN,ataque:false,esquiva:false,artefato:false}]);assert.equal(a.jogadores[0].x,e.jogadores[0].x);
  const b=passoReliquia(e,[{x:999,ataque:false,esquiva:false,artefato:false}]);assert.equal(b.jogadores[0].x,e.jogadores[0].x+.006);
});
test("HUD reserva espaço para oito nomes no retrato e todas as posições visuais",()=>{
  for(const [w,h] of [[280,500],[360,800],[800,360],[1024,640]])for(let n=1;n<=8;n++){const l=layoutReliquia(w,h,n);assert.ok(l.linhas*l.colunas>=n);assert.ok(l.cartaAltura*l.linhas<l.topo);assert.ok(l.x(0)>0&&l.x(1)<w);assert.ok(l.chao>l.topo&&l.chao<h);assert.ok(l.chao-l.amplitude-l.avatar>l.topo);}
});
test("aviso do duelo mostra desafio e tempo restante, sem alterar o relógio",()=>{
  const e=criarReliquia(2,"copa",4);e.desafio="colina";e.duelo=601;assert.match(avisoReliquia(e),/Rei da colina · 11 s/);assert.equal(e.duelo,601);
});
