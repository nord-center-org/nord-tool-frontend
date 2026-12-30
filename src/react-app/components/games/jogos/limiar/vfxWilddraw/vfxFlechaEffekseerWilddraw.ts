import type {Camera,WebGLRenderer} from "three";
import scriptUrl from "@nordgames/effekseer-runtime/effekseer.min.js?url";
import wasmUrl from "@nordgames/effekseer-runtime/effekseer.wasm?url";
import efeitoUrl from "./impacto-critico-flecha.efk?url";
import saqueUrl from "./saque-aurora.efk?url";
import meteorUrl from "./meteoro-impacto.efk?url";
import type {EmissaoVfxMeteoroWilddraw,EventoVfxMeteoroWilddraw} from "./filaVfxMeteoroWilddraw";
import {selecionarSaqueVfxWilddraw,type SaqueVfxWilddraw,type PontoVfxWilddraw} from "./filaVfxSaqueWilddraw";
import type {EmissaoVfxFlechaWilddraw} from "./filaVfxFlechaWilddraw";

type Handle={exists:boolean;stop:()=>void;setRotation:(x:number,y:number,z:number)=>void;setScale:(x:number,y:number,z:number)=>void;setLocation:(x:number,y:number,z:number)=>void;setAllColor:(r:number,g:number,b:number,a:number)=>void};
type Effect=object;
type Context={init:(gl:WebGLRenderingContext|WebGL2RenderingContext,s:{instanceMaxCount:number;squareMaxCount:number})=>void;setRestorationOfStatesFlag:(b:boolean)=>void;loadEffect:(url:string,scale:number,onload:()=>void,onerror:()=>void)=>Effect;releaseEffect:(e:Effect)=>void;play:(e:Effect,x:number,y:number,z:number)=>Handle;update:(frames:number)=>void;setProjectionMatrix:(a:number[])=>void;setCameraMatrix:(a:number[])=>void;draw:()=>void};
type Runtime={initRuntime:(url:string,ok:()=>void,erro:()=>void)=>void;createContext:()=>Context;releaseContext:(c:Context)=>void};
const globalRuntime=()=> (window as Window&{effekseer?:Runtime}).effekseer;
let carregamento:Promise<Runtime>|undefined;
/** Runtime oficial local. Uma inicialização WASM por página, um contexto por cena.
 * Nenhum CDN, nenhuma dependência da rede externa. */
function carregar():Promise<Runtime>{
 if(carregamento)return carregamento;
 // A CSP do aplicativo pode proibir WASM. Testar um módulo vazio antes de carregar
 // Emscripten evita um abort assíncrono; os efeitos nativos continuam ativos.
 carregamento=Promise.resolve().then(()=>WebAssembly.compile(new Uint8Array([0,97,115,109,1,0,0,0]))).then(()=>new Promise<Runtime>((resolve,reject)=>{
  const preparar=()=>{const r=globalRuntime();if(!r){reject(Error("Runtime indisponível."));return;}r.initRuntime(wasmUrl,()=>resolve(r),()=>reject(Error("WASM indisponível.")));};
  if(globalRuntime()){preparar();return;}
  const s=document.createElement("script");s.src=scriptUrl;s.async=true;s.onload=preparar;s.onerror=()=>reject(Error("Effekseer indisponível."));document.head.append(s);
 }));
 return carregamento;
}
export function criarVfxFlechaEffekseerWilddraw(gl:WebGLRenderer){
 let estado:"inativo"|"carregando"|"pronto"|"falha"|"destruido"="inativo",r:Runtime|undefined,c:Context|undefined,e:Effect|undefined,efeitoSaque:Effect|undefined,saquePronto=false,efeitoMeteoro:Effect|undefined,meteoroPronto=false;
 const ativos=new Map<string,Handle>(),saques=new Map<number,Handle>(),meteoros=new Map<EventoVfxMeteoroWilddraw,Handle>();let emitidos=0,saquesEmitidos=0,meteorosEmitidos=0;
 const parar=()=>{for(const h of ativos.values()){try{h.stop();}catch{/* contexto ja perdido */}}ativos.clear();for(const h of saques.values()){try{h.stop();}catch{/* contexto ja perdido */}}saques.clear();for(const h of meteoros.values()){try{h.stop();}catch{/* contexto ja perdido */}}meteoros.clear();};
 function liberar(){parar();const contexto=c,efeito=e,loot=efeitoSaque,meteor=efeitoMeteoro;c=undefined;e=undefined;efeitoSaque=undefined;saquePronto=false;efeitoMeteoro=undefined;meteoroPronto=false;if(contexto){try{if(efeito)contexto.releaseEffect(efeito);}catch{/* contexto ja perdido */}try{if(loot)contexto.releaseEffect(loot);}catch{/* contexto ja perdido */}try{if(meteor)contexto.releaseEffect(meteor);}catch{/* contexto ja perdido */}try{r?.releaseContext(contexto);}catch{/* contexto ja perdido */}}}
 function falhar(){liberar();if(estado!=="destruido")estado="falha";}
 function preparar(nivel:number){
  if(nivel<=0||estado!=="inativo")return;
  estado="carregando";
  void carregar().then(runtime=>{
   if(estado!=="carregando")return;
   if(gl.getContext().isContextLost()){falhar();return;}
   r=runtime;c=r.createContext();c.init(gl.getContext(),{instanceMaxCount:128,squareMaxCount:256});c.setRestorationOfStatesFlag(false);
   e=c.loadEffect(efeitoUrl,1,()=>queueMicrotask(()=>{if(estado==="carregando"&&c&&e)estado="pronto";}),()=>queueMicrotask(falhar));
   efeitoSaque=c.loadEffect(saqueUrl,1,()=>queueMicrotask(()=>{if(c&&efeitoSaque&&estado!=="destruido"&&estado!=="falha")saquePronto=true;}),()=>queueMicrotask(()=>{saquePronto=false;}));
   efeitoMeteoro=c.loadEffect(meteorUrl,1,()=>queueMicrotask(()=>{if(c&&efeitoMeteoro&&estado!=="destruido"&&estado!=="falha")meteoroPronto=true;}),()=>queueMicrotask(()=>{meteoroPronto=false;}));
   gl.resetState();
  }).catch(falhar);
 }
 function iniciar(v:EmissaoVfxFlechaWilddraw,z:number,limite:number){
  if(estado!=="pronto"||!c||!e||ativos.size>=limite||meteoros.size>0&&ativos.size>=2||ativos.has(v.chave))return false;
  try{
   const h=c.play(e,v.x,-v.y,z+.34);if(!h?.exists)return false;
   const escala=1.14+.66*v.forca;h.setScale(escala,escala,escala);
   // O efeito autoral usa Y vertical; no tabuleiro de Wilddraw, Z é vertical.
   h.setRotation(Math.PI/2,0,-Math.atan2(v.dy,v.dx));ativos.set(v.chave,h);emitidos++;return true;
  }catch{falhar();return false;}
 }
 function atualizar(nivel:number,delta:number){
  if(nivel<=0){parar();return;}
  if(estado!=="pronto"||!c)return;
  try{c.update(Math.max(0,Math.min(3,delta*60)));for(const [k,h] of ativos)if(!h.exists)ativos.delete(k);for(const [k,h] of saques)if(!h.exists)saques.delete(k);for(const [k,h] of meteoros)if(!h.exists)meteoros.delete(k);}
  catch{falhar();}
 }
 function sincronizarSaque(itens:readonly SaqueVfxWilddraw[],jogadores:readonly PontoVfxWilddraw[],nivel:number){
  const selecionados=selecionarSaqueVfxWilddraw(itens,jogadores,new Set(saques.keys()),saquePronto&&estado==="pronto"?Math.max(0,nivel-meteoros.size):0);
  const ids=new Set(selecionados.map(s=>s.id));try{
   for(const [id,h] of saques)if(!ids.has(id)){h.stop();saques.delete(id);}
   if(!c||!efeitoSaque||!saquePronto)return;
   for(const s of selecionados){
    let h=saques.get(s.id);
    if(!h?.exists){h=c.play(efeitoSaque,s.x,-s.y,s.z);if(!h?.exists)continue;h.setRotation(Math.PI/2,0,0);h.setScale(1.12,1.12,1.12);const rgb=Number.parseInt(s.cor.slice(1),16);h.setAllColor((rgb>>16)&255,(rgb>>8)&255,rgb&255,255);saques.set(s.id,h);saquesEmitidos++;}
    else h.setLocation(s.x,-s.y,s.z);
   }
  }catch{falhar();}
 }
 function iniciarMeteoro(v:EmissaoVfxMeteoroWilddraw,z:number,nivel:number){
  if(estado!=="pronto"||!c||!efeitoMeteoro||!meteoroPronto||nivel<=0||meteoros.size||ativos.size>(nivel===2?1:0)||saques.size>(nivel===2?1:0))return false;
  try{
   const h=c.play(efeitoMeteoro,v.x,-v.y,z+.08);if(!h?.exists)return false;
   h.setRotation(Math.PI/2,0,0);const escala=Math.max(.65,Math.min(1.65,v.r*.57));h.setScale(escala,escala,escala);meteoros.set(v.evento,h);meteorosEmitidos++;return true;
  }catch{falhar();return false;}
 }
 function render(cam:Camera){if(estado!=="pronto"||!c||(!ativos.size&&!saques.size&&!meteoros.size))return;
  try{c.setProjectionMatrix(cam.projectionMatrix.elements);c.setCameraMatrix(cam.matrixWorldInverse.elements);c.draw();}
  catch{falhar();}finally{gl.resetState();}
 }
 return {preparar,iniciar,atualizar,render,sincronizarSaque,iniciarMeteoro,temMeteoro:(ev:EventoVfxMeteoroWilddraw)=>meteoroPronto&&estado==="pronto"&&meteoros.has(ev),get meteorosAtivos(){return meteoros.size;},get meteorosEmitidos(){return meteorosEmitidos;},get meteoroPronto(){return meteoroPronto;},temSaque:(id:number)=>saquePronto&&estado==="pronto"&&saques.has(id),get saquesAtivos(){return saques.size;},get saquesEmitidos(){return saquesEmitidos;},limpar:parar,tem:(chave:string)=>estado==="pronto"&&ativos.has(chave),get estado(){return estado;},get ativos(){return ativos.size;},get emitidos(){return emitidos;},destruir(){if(estado==="destruido")return;estado="destruido";liberar();}};
}
