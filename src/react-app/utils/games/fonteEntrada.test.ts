import assert from "node:assert/strict";
import {test} from "node:test";
import {AlternadorFonteEntrada} from "./fonteEntrada.ts";
import {lerPad} from "./configControles.ts";
const neutro={direcao:null,a:false,b:false,pausa:false} as const;
const direita={...neutro,direcao:"direita",eixoX:.6,eixoY:0} as const;
const esquerda={...neutro,direcao:"esquerda",eixoX:-.8,eixoY:0} as const;

test("conectar neutro não esconde tela, primeiro input muda fonte, idle não pisca e disconnect restaura",()=>{
 const a=new AlternadorFonteEntrada("toque"),eventos:string[]=[];const parar=a.observar(f=>eventos.push(f));
 a.pad(0,neutro);assert.equal(a.fonte,"toque");a.pad(0,direita);assert.equal(a.fonte,"gamepad");
 a.pad(0,neutro);assert.equal(a.fonte,"gamepad");
 a.desconectar(9);assert.equal(a.fonte,"gamepad");a.desconectar(0);assert.equal(a.fonte,"toque");
 assert.deepEqual(eventos,["toque","gamepad","toque"]);parar();
});
test("tocar restaura controle mesmo pad mantido; tecla/eixo novo volta a ativar sem roubar dedo",()=>{
 const a=new AlternadorFonteEntrada("toque");a.pad(0,direita);a.toque();
 a.pad(0,direita);assert.equal(a.fonte,"toque");
 a.pad(0,esquerda,true);assert.equal(a.fonte,"toque");
 a.pad(0,esquerda,false);assert.equal(a.fonte,"toque");
 a.pad(0,{...esquerda,a:true});assert.equal(a.fonte,"gamepad");
 a.teclado();assert.equal(a.fonte,"teclado");a.pad(0,{...esquerda,a:true});assert.equal(a.fonte,"teclado");
 a.pad(0,neutro);a.pad(0,direita);assert.equal(a.fonte,"gamepad");
 a.pad(null,null);assert.equal(a.fonte,"teclado");
});
test("pad diferente só vira fonte se selecionado e com entrada significativa",()=>{
 const a=new AlternadorFonteEntrada("toque");a.pad(0,direita);a.pad(2,neutro);assert.equal(a.fonte,"toque");
 a.pad(2,esquerda);assert.equal(a.fonte,"gamepad");a.desconectar(0);assert.equal(a.fonte,"gamepad");
 a.desconectar(2);assert.equal(a.fonte,"toque");
});
test("mapeamento padrão preserva intensidade analógica, cruz digital, botões e inversão manual",()=>{
 const pad=(buttons:number[],axes:number[]=[0,0])=>({buttons:Array.from({length:17},(_,i)=>({pressed:buttons.includes(i)})),axes});
 const cfg={gamepadTrocarAB:false,zonaMorta:.25};
 const parcial=lerPad(pad([], [.55,0]),cfg);
 assert.equal(parcial.direcao,"direita");assert.ok(parcial.eixoX!>.3&&parcial.eixoX!<.5);assert.equal(parcial.eixoY,0);
 const cheio=lerPad(pad([], [1,0]),cfg);assert.equal(cheio.eixoX,1);
 const diagonal=lerPad(pad([12,15]),cfg);assert.equal(diagonal.eixoX,1);assert.equal(diagonal.eixoY,-1);
 assert.equal(lerPad(pad([], [.1,.1]),cfg).direcao,null);
 assert.equal(lerPad(pad([0,9]),cfg).a,true);assert.equal(lerPad(pad([0,9]),cfg).pausa,true);
 assert.equal(lerPad(pad([0]),{...cfg,gamepadTrocarAB:true}).b,true);
});
