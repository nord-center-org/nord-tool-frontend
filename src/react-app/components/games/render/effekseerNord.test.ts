import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { EFEITOS_NORD, type ContextoEffekseerNord, type FontesNord, type RuntimeEffekseerNord, criarEffekseerNord } from "./vfx/effekseerNord.ts";
import { criarParticulasNordRender } from "./vfx/particulasNordRender.ts";
const carregarBinario=async(nome:string)=>new TextEncoder().encode(nome).buffer;
const fontes=Object.fromEntries(EFEITOS_NORD.map(n=>[n,n])) as FontesNord;
function bancada(){
 let perd=false,draws=0,reset=0,stop=0,releases=0,releaseContext=0,load=0;const escalas:number[]=[];
 const h={exists:true,stop(){stop++;}};
 const c:ContextoEffekseerNord={init(){},setRestorationOfStatesFlag(){},loadEffect(buffer,escala,ok,erro){escalas.push(escala);assert.ok(buffer instanceof ArrayBuffer);const nome=new TextDecoder().decode(buffer);load++;if(nome==="fumaca")erro();else ok();return {nome};},releaseEffect(){releases++;},play(){return {...h};},update(){},setProjectionMatrix(){},setCameraMatrix(){},draw(){draws++;}};
 const r:RuntimeEffekseerNord={createContext:()=>c,releaseContext(){releaseContext++;}};
 const renderer={getContext:()=>({isContextLost:()=>perd}),resetState(){reset++;},getDrawingBufferSize:(v:T.Vector2)=>v.set(640,360)} as unknown as T.WebGLRenderer;
 return {renderer,r,perder(){perd=true;},get contagem(){return {draws,reset,stop,releases,releaseContext,load};},get escalas(){return [...escalas];}};
}
test("aquecimento unico e sete efeitos; indisponivel nao duplica, cotas e descarte",async()=>{
 const b=bancada();let loads=0;const v=criarEffekseerNord(b.renderer,fontes,async()=>{loads++;return b.r;},carregarBinario);
 await v.preparar(0);assert.equal(loads,0);assert.equal(v.disparar("agua",[0,0,0]),false);
 await Promise.all([v.preparar(1),v.preparar(1)]);assert.equal(loads,1);assert.equal(b.contagem.load,7);assert.equal(v.disponiveis.length,6);
 assert.equal(v.disparar("fumaca",[0,0,0]),false);assert.equal(v.disparar("agua",[NaN,0,0]),false);
 assert.ok(v.disparar("agua",[0,0,0]));assert.ok(v.disparar("faisca",[0,0,0]));assert.equal(v.disparar("explosao",[0,0,0]),false);assert.equal(v.ativos,2);
 assert.equal(v.desenhar(new T.PerspectiveCamera()),true);assert.equal(b.contagem.draws,1);
 v.mudarNivel(0);assert.equal(v.ativos,0);assert.equal(b.contagem.stop,2);v.destruir();v.destruir();assert.equal(b.contagem.releases,7);assert.equal(b.contagem.releaseContext,1);assert.equal(v.disparar("agua",[0,0,0]),false);
});
test("quando runtime falha, cold ou baixa, o evento usa so fallback e nao e repetido",async()=>{
 const b=bancada(), cena=new T.Scene();const v=criarParticulasNordRender(b.renderer,cena,fontes,async()=>{throw Error("WASM indisponivel");},3);
 assert.equal(v.disparar("explosao",[0,0,0]),"fallback");const antes=v.particulasFallback;assert.ok(antes>0);
 await v.preparar(3);assert.equal(v.estado,"falha");assert.equal(v.particulasFallback,antes);assert.equal(v.ativos,0);
 assert.equal(v.disparar("poeira",[0,0,0]),"fallback");v.passo(.016);assert.ok(cena.children.length===1);v.destruir();assert.equal(cena.children.length,0);assert.equal(v.disparar("poeira",[0,0,0]),null);
});
test("perda do contexto evita desenho, libera uma vez; destruir durante carregamento nao monta",async()=>{
 const b=bancada();const v=criarEffekseerNord(b.renderer,fontes,async()=>b.r,carregarBinario);await v.preparar(2);assert.ok(v.disparar("poeira",[0,0,0]));b.perder();assert.equal(v.desenhar(new T.Camera()),false);assert.equal(v.estado,"falha");v.destruir();assert.equal(b.contagem.releaseContext,1);
 const d=bancada();let resolve!:(r:RuntimeEffekseerNord)=>void;const carga=new Promise<RuntimeEffekseerNord>(r=>{resolve=r;});const w=criarEffekseerNord(d.renderer,fontes,()=>carga,carregarBinario);const pronto=w.preparar(3);w.destruir();resolve(d.r);await pronto;assert.equal(w.estado,"destruido");assert.equal(d.contagem.load,0);
});
test("destruir durante downloads cancela antes de montar contexto nativo",async()=>{
 const b=bancada();let signal:AbortSignal|undefined,resolve!:()=>void;const esperar=new Promise<void>(r=>{resolve=r;});
 const v=criarEffekseerNord(b.renderer,fontes,async()=>b.r,async(nome,_url,s)=>{signal=s;await esperar;return carregarBinario(nome);});
 const pronto=v.preparar(3);await new Promise(setImmediate);assert.equal(v.estado,"carregando");assert.ok(signal&&!signal.aborted);
 v.destruir();assert.ok(signal.aborted);resolve();await pronto;assert.equal(v.estado,"destruido");assert.equal(b.contagem.load,0);assert.equal(b.contagem.releaseContext,0);
});
test("desligar nativo durante download aborta geração antiga, reativação monta uma vez",async()=>{
 const b=bancada();let signal:AbortSignal|undefined,resolve!:()=>void,primeira=true;
 const pendente=new Promise<void>(r=>{resolve=r;});
 const v=criarEffekseerNord(b.renderer,fontes,async()=>b.r,async(nome,_url,s)=>{
   if(primeira){signal=s;await pendente;}return carregarBinario(nome);
 });
 const anterior=v.preparar(1);await new Promise(setImmediate);
 assert.ok(signal&&!signal.aborted);v.mudarNivel(0);assert.ok(signal.aborted);assert.equal(v.estado,"inativo");
 primeira=false;const atual=v.preparar(1);resolve();await Promise.all([anterior,atual]);
 assert.equal(v.estado,"pronto");assert.equal(b.contagem.load,7);
 v.mudarNivel(0);assert.equal(b.contagem.releaseContext,1);assert.equal(v.estado,"inativo");
 await v.preparar(1);assert.equal(b.contagem.load,14);v.destruir();assert.equal(b.contagem.releaseContext,2);
});

test("fallback personalizado, opacidade limitada e reset não duplicam efeito",async()=>{
 const b=bancada(),cena=new T.Scene(),v=criarParticulasNordRender(b.renderer,cena,fontes,async()=>b.r,1,8,carregarBinario,{nativo:false,opacidadeMax:.55});
 await v.preparar();assert.equal(b.contagem.load,0);
 assert.equal(v.disparar("faisca",[0,0,0]),"fallback");v.passo(1/60);
 const pontos=cena.children[0] as T.Points;assert.ok(pontos.geometry.drawRange.count>0);
 assert.ok(pontos.geometry.attributes.aOp.getX(0)<=.55);
 v.limpar();assert.equal(v.particulasFallback,0);assert.equal(pontos.geometry.drawRange.count,0);
 v.definirNativo(true);await v.preparar();assert.equal(v.disparar("faisca",[0,0,0]),"effekseer");
 assert.equal(v.particulasFallback,0);assert.equal(v.desenhar(new T.Camera()),true);
 v.definirNativo(false);assert.equal(v.ativos,0);assert.equal(v.desenhar(new T.Camera()),false);
 v.destruir();assert.equal(cena.children.length,0);
});

test("escala nativa normalizada sem mudar escala de outros jogos",async()=>{
 const b=bancada();const v=criarEffekseerNord(b.renderer,fontes,async()=>b.r,carregarBinario,.025);await v.preparar(1);assert.deepEqual(b.escalas,Array(7).fill(.025));v.destruir();
 const d=bancada();const w=criarEffekseerNord(d.renderer,fontes,async()=>d.r,carregarBinario,NaN);await w.preparar(1);assert.deepEqual(d.escalas,Array(7).fill(1));w.destruir();
});
