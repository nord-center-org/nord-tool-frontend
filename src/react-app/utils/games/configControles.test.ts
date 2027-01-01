import { lerAnalogico } from "./configControles.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONFIG_PADRAO, TECLAS_PADRAO, lerPad, lerPadCorrida, mapaDeTeclas, nomeDaTecla, trocarTecla, validarConfig } from "./configControles.ts";

test("config inválida volta ao padrão; valores fora do lugar são ignorados", () => {
  assert.deepEqual(validarConfig(null), CONFIG_PADRAO);
  const c = validarConfig({ naTela: "talvez", estilo: "setas", canhoto: true, tamanho: "xg", vibrar: false, zonaMorta: 9, teclas: { cima: ["KeyI", "<script>", 3], a: [] } });
  assert.equal(c.naTela, "auto");
  assert.equal(c.estilo, "setas");
  assert.equal(c.canhoto, true);
  assert.equal(c.tamanho, "m");
  assert.equal(c.vibrar, false);
  assert.equal(c.zonaMorta, 0.8);
  assert.deepEqual(c.teclas.cima, ["KeyI"]);
  assert.deepEqual(c.teclas.a, TECLAS_PADRAO.a, "lista vazia mantém o padrão");
});

test("trocar tecla: vira a principal e sai da outra ação; nenhuma ação fica sem tecla", () => {
  let c = trocarTecla(CONFIG_PADRAO, "a", "KeyW");
  assert.equal(c.teclas.a[0], "KeyW");
  assert.ok(!c.teclas.cima.includes("KeyW"));
  assert.equal(mapaDeTeclas(c).get("KeyW"), "a");
  c = trocarTecla(c, "pausa", "ArrowUp");
  c = trocarTecla(c, "pausa", "KeyS");
  assert.ok(c.teclas.cima.length >= 1 && c.teclas.baixo.length >= 1);
  assert.equal(trocarTecla(c, "a", "não é tecla"), c);
  assert.equal(nomeDaTecla("KeyQ"), "Q");
  assert.equal(nomeDaTecla("ArrowLeft"), "←");
  assert.equal(nomeDaTecla("Digit7"), "7");
});

test("gamepad: cruz e analógico viram direção; A/X e B/Y; troca A/B; zona morta", () => {
  const pad = (aperta: number[], axes: number[] = [0, 0]) => ({ buttons: Array.from({ length: 17 }, (_v, i) => ({ pressed: aperta.includes(i) })), axes });
  const cfg = { gamepadTrocarAB: false, zonaMorta: 0.45 };
  assert.equal(lerPad(pad([12]), cfg).direcao, "cima");
  assert.equal(lerPad(pad([15]), cfg).direcao, "direita");
  assert.equal(lerPad(pad([], [-0.9, 0.1]), cfg).direcao, "esquerda");
  assert.equal(lerPad(pad([], [0.2, 0.3]), cfg).direcao, null, "dentro da zona morta");
  assert.equal(lerPad(pad([], [0.1, 0.8]), cfg).direcao, "baixo");
  assert.deepEqual([lerPad(pad([0]), cfg).a, lerPad(pad([2]), cfg).a, lerPad(pad([1]), cfg).b, lerPad(pad([3]), cfg).b], [true, true, true, true]);
  const trocado = lerPad(pad([0]), { ...cfg, gamepadTrocarAB: true });
  assert.deepEqual([trocado.a, trocado.b], [false, true]);
  assert.equal(lerPad(pad([9]), cfg).pausa, true);
});

test("analógico reconhece os oito setores e respeita o centro", () => {
  assert.deepEqual(lerAnalogico(0.7, -0.7), { eixoX: 1, eixoY: -1 });
  assert.deepEqual(lerAnalogico(-0.7, 0.7), { eixoX: -1, eixoY: 1 });
  assert.deepEqual(lerAnalogico(1, 0.2), { eixoX: 1, eixoY: 0 });
  assert.deepEqual(lerAnalogico(0.05, -0.03), { eixoX: 0, eixoY: 0 });
  assert.deepEqual(lerAnalogico(NaN, 1), { eixoX: 0, eixoY: 0 });
});

test("curva do gamepad preserva magnitude e eixo cardinal, sem usar analogico direito",()=>{
 const p={buttons:Array.from({length:17},()=>({pressed:false})),axes:[.6,0,.99,-.99]};const l=lerPad(p,{gamepadTrocarAB:false,zonaMorta:.2,curvaGamepad:"linear"}),s=lerPad(p,{gamepadTrocarAB:false,zonaMorta:.2,curvaGamepad:"suave"}),f=lerPad(p,{gamepadTrocarAB:false,zonaMorta:.2,curvaGamepad:"forte"});
 assert.ok(Math.abs(l.eixoX!-.5)<1e-10);assert.equal(l.eixoY,0);assert.ok(s.eixoX!<l.eixoX!&&f.eixoX!>l.eixoX!);assert.equal(l.direcao,"direita");assert.equal(validarConfig({curvaGamepad:"suave"}).curvaGamepad,"suave");assert.equal(validarConfig({curvaGamepad:"x"}).curvaGamepad,"linear");
});
test("borda exata da zona morta, nao finitos e D-pad oposto ficam neutros",()=>{const cfg={gamepadTrocarAB:false,zonaMorta:.25};const p=(axes:number[],pressed:number[]=[])=>({axes,buttons:Array.from({length:17},(_,i)=>({pressed:pressed.includes(i)}))});for(const v of [.2499,.25,Infinity,NaN]){assert.equal(lerPad(p([v,0]),cfg).direcao,null);}const logo=lerPad(p([.2501,0]),cfg);assert.equal(logo.direcao,"direita");assert.ok(logo.eixoX!>0&&logo.eixoX!<.001);assert.equal(lerPad(p([.8,0],[14,15]),cfg).direcao,null);assert.equal(lerPad(p([0,0],[12,15]),cfg).direcao,"cima");});

const padCorrida = (lt=0,rt=0,axes=[0,0,0,0],mapping="standard",aperta:number[]=[]) => ({
  mapping,axes,buttons:Array.from({length:17},(_,i)=>({pressed:aperta.includes(i),value:i===6?lt:i===7?rt:0}))
});
const cfgCorrida={gamepadTrocarAB:false,zonaMorta:.18};

test("corrida: gatilhos padrão calibrados e proporcionais, freio prioritário",()=>{
 for (const [lt,rt,y] of [[0,0,0],[.08,.07,0],[0,.54,-.5],[.54,1,.5],[1,1,1],[0,1,-1],[NaN,Infinity,0],[1.4,-1,1]]) {
   const q=lerPadCorrida(padCorrida(lt,rt),cfgCorrida);assert.equal(q.eixoY,y);assert.equal(q.eixoX,0);
 }
});
test("corrida: intensidade do stick esquerdo com gatilho independente, direito ignorado",()=>{
 const q=lerPadCorrida(padCorrida(0,.54,[.59,0,1,-1]),cfgCorrida);
 assert.deepEqual([q.eixoX,q.eixoY],[.5,-.5]);
 const neutro=lerPadCorrida(padCorrida(0,0,[.03,0,1,-1]),cfgCorrida);
 assert.deepEqual([neutro.direcao,neutro.eixoX,neutro.eixoY],[null,0,0]);
 assert.equal(lerPadCorrida(padCorrida(0,0,[0,-.59,1,1]),cfgCorrida).eixoY,-.5);
});
test("corrida: controle genérico não adivinha gatilho; D-pad e A/B continuam compatíveis",()=>{
 const q=lerPadCorrida(padCorrida(1,1,[.59,0,1,1],"",[12,15,0]),cfgCorrida);
 assert.deepEqual([q.eixoX,q.eixoY,q.a,q.b],[1,-1,true,false]);
 assert.equal(lerPadCorrida(padCorrida(0,1,[0,0,1,1],""),cfgCorrida).direcao,null);
 assert.equal(lerPadCorrida(padCorrida(0,0,[0,0,1,1],"standard",[0]),{...cfgCorrida,gamepadTrocarAB:true}).b,true);
 assert.equal(lerPad(padCorrida(0,1),cfgCorrida).direcao,null,"fora de corrida não muda controle");
});


test("corrida preserva a curva configurada e o gatilho não altera o eixo de direção",()=>{
 const p=padCorrida(0,.54,[.59,0,.9,.9]);
 const suave=lerPadCorrida(p,{...cfgCorrida,curvaGamepad:"suave"}),forte=lerPadCorrida(p,{...cfgCorrida,curvaGamepad:"forte"});
 assert.ok(suave.eixoX!<.5&&forte.eixoX!>.5);assert.equal(suave.eixoY,-.5);assert.equal(forte.eixoY,-.5);
});
