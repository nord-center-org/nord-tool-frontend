import {CUES_AUDIO_WILDDRAW,TAXA_AUDIO_WILDDRAW} from "./dadosAudioOriginalWilddraw.ts";
import {observarPreferenciasSomWilddraw,volumeEfeitosWilddraw,volumeMusicaWilddraw,type PreferenciasSomWilddraw} from "./preferenciasSomWilddraw.ts";

export type TrilhaWilddraw="hub"|"combate"|"chefe";
const BASE="/games-player/wilddraw/audio/";
const temCue=(chave:string)=>Object.hasOwn(CUES_AUDIO_WILDDRAW,chave);
export const cueArmaWilddraw=(arma?:string)=>temCue("arma:"+arma)?"arma:"+arma:"arma:arco";
export const cueTalentoWilddraw=(id?:string)=>temCue("talento:"+id)?"talento:"+id:"magia";
export const cueMobWilddraw=(bioma:string,classe?:string,variante?:number)=>temCue("mob:"+bioma+":"+classe+":"+(variante??0))?"mob:"+bioma+":"+classe+":"+(variante??0):"abate";
export const cueProjetilWilddraw=(bioma:string)=>temCue("projetil:"+bioma)?"projetil:"+bioma:"alerta";
export function cueElementoWilddraw(el?:string){return el&&["brasa","gelo","raio","veneno"].includes(el)?el:"magia";}
export const trilhaDaPartidaWilddraw=(chefe:boolean):TrilhaWilddraw=>chefe?"chefe":"combate";

type Sessao={token:symbol;conta?:number;trilha:TrilhaWilddraw;pausado:boolean;prefs?:PreferenciasSomWilddraw;fase:Map<TrilhaWilddraw,number>;limpar:()=>void};
type Tocando={token:symbol;chave:TrilhaWilddraw;src:AudioBufferSourceNode;mix:GainNode;inicio:number;offset:number;duracao:number;fase:Map<TrilhaWilddraw,number>};
const faixa=(x:number)=>Math.max(0,Math.min(1,x));
/** Um único barramento de áudio por aba, exclusivo de Wilddraw. Ativos originais
 * pré-renderizados, sem síntese em runtime e sem mudança no volume do sistema. */
export function criarAudioOriginalWilddraw(){
 let ctx:AudioContext|undefined,musica:GainNode|undefined,efeitos:GainNode|undefined,ativo:Sessao|undefined,voz:Tocando|undefined;
 let versao=0,solicitada="",oculto=false;
 const buffers=new Map<string,Promise<AudioBuffer>>(),prontos=new Map<string,AudioBuffer>();
 const fx=new Set<AudioBufferSourceNode>();
 function contexto(){
  if(ctx)return ctx;
  if(typeof window==="undefined")return;
  const Tipo=window.AudioContext??(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
  if(!Tipo)return;
  try{
   ctx=new Tipo();musica=ctx.createGain();efeitos=ctx.createGain();
   const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-10;limiter.ratio.value=3;limiter.attack.value=.008;limiter.release.value=.18;
   musica.connect(limiter);efeitos.connect(limiter);limiter.connect(ctx.destination);
   musica.gain.value=0;efeitos.gain.value=0;
   return ctx;
  }catch{return undefined;}
 }
 function carregar(nome:TrilhaWilddraw|"efeitos"){
  const c=ctx;if(!c)return Promise.reject(Error("Sem áudio."));
  const prev=buffers.get(nome);if(prev)return prev;
  const tarefa=fetch(BASE+nome+".wav",{credentials:"omit",cache:"force-cache"}).then(async r=>{
   if(!r.ok)throw Error("Áudio indisponível.");
   const dados=await r.arrayBuffer();if(!dados.byteLength||dados.byteLength>6*1024*1024)throw Error("Áudio inválido.");
   const b=await c.decodeAudioData(dados);prontos.set(nome,b);return b;
  }).catch(e=>{buffers.delete(nome);throw e;});
  buffers.set(nome,tarefa);return tarefa;
 }
 function rampa(n:GainNode|undefined,valor:number,seg=.12){
  if(!ctx||!n)return;
  const agora=ctx.currentTime;n.gain.cancelScheduledValues(agora);n.gain.setTargetAtTime(faixa(valor),agora,Math.max(.009,seg/3));
 }
 function cortarFx(){for(const s of fx){try{s.stop();}catch{/* já encerrou */}}fx.clear();}
 function retirar(seg=.35){
  const v=voz,c=ctx;voz=undefined;if(!v||!c)return;
  v.fase.set(v.chave,(v.offset+Math.max(0,c.currentTime-v.inicio))%v.duracao);
  rampa(v.mix,0,seg);try{v.src.stop(c.currentTime+seg+.025);}catch{/* já encerrou */}
  // Wall-clock cleanup also protects throttled/suspended audio contexts.
  setTimeout(()=>{try{v.src.stop();}catch{/* already stopped */}v.src.disconnect();v.mix.disconnect();},(seg+.14)*1000);
 }
 function permitido(s: Sessao){return ativo===s&&!oculto&&!s.pausado&&!!ctx&&ctx.state==="running";}
 function volumes(){
  const p=ativo?.prefs,liberado=!!ativo&&permitido(ativo);
  rampa(musica,liberado&&p?volumeMusicaWilddraw(p)*.66:0);
  const sonsVisiveis=!!ativo&&!oculto&&ctx?.state==="running";
  rampa(efeitos,sonsVisiveis&&p?volumeEfeitosWilddraw(p)*.80:0);
  if(!sonsVisiveis||!p||!volumeEfeitosWilddraw(p))cortarFx();
 }
 function atualizar(){
  const s=ativo,p=s?.prefs,c=ctx;volumes();
  if(!s||!p||!c||!permitido(s)||volumeMusicaWilddraw(p)===0){versao++;solicitada="";retirar(.22);return;}
  if(voz?.token===s.token&&voz.chave===s.trilha)return;
  const chave=s.trilha;if(solicitada===chave)return;solicitada=chave;const id=++versao;
  void carregar(chave).then(b=>{
   if(id!==versao||!permitido(s)||s.trilha!==chave||!musica||!s.prefs||volumeMusicaWilddraw(s.prefs)===0)return;
   const antiga=voz;if(antiga)retirar(.60);
   const src=c.createBufferSource(),mix=c.createGain(),inicio=c.currentTime;
   const offset=(s.fase.get(chave)??0)%b.duration;
   src.buffer=b;src.loop=true;mix.gain.value=0;src.connect(mix);mix.connect(musica);
   src.onended=()=>{src.disconnect();mix.disconnect();};
   src.start(inicio,offset);rampa(mix,1,antiga ? .6 : .32);
   voz={token:s.token,chave,src,mix,inicio,offset,duracao:b.duration,fase:s.fase};
  }).catch(()=>{/* offline ou aparelho sem suporte: silêncio, nunca bloqueia o jogo */}).finally(()=>{if(id===versao)solicitada="";});
 }
 function preaquecer(s:Sessao){
  if(!s.prefs||!ctx||ctx.state!=="running")return;
  if(volumeEfeitosWilddraw(s.prefs)>0)void carregar("efeitos").catch(()=>{});
  if(volumeMusicaWilddraw(s.prefs)>0)for(const faixa of ["hub","combate","chefe"] as const)void carregar(faixa).catch(()=>{});
 }
 function destravar(){
  const s=ativo;if(!s||oculto||!s.prefs||(!volumeEfeitosWilddraw(s.prefs)&&!volumeMusicaWilddraw(s.prefs)))return;
  const c=contexto();if(!c)return;
  void c.resume().then(()=>{if(ativo!==s)return;preaquecer(s);atualizar();}).catch(()=>{});
 }
 function tocar(chave:string){
  const s=ativo,c=ctx,p=s?.prefs,b=prontos.get("efeitos"),cue=temCue(chave)?CUES_AUDIO_WILDDRAW[chave]:undefined;
  if(!s||oculto||!c||c.state!=="running"||!p||!volumeEfeitosWilddraw(p)||!cue||!efeitos||fx.size>=5)return;
  if(s.pausado&&!["menu","contagem","inicio","vitoria","queda","alerta"].includes(chave))return;
  if(!b){void carregar("efeitos").catch(()=>{});return;}
  const a=cue[0]/TAXA_AUDIO_WILDDRAW,d=cue[1]/TAXA_AUDIO_WILDDRAW;if(a+d>b.duration+.001)return;
  try{const src=c.createBufferSource();src.buffer=b;src.connect(efeitos);fx.add(src);src.onended=()=>{fx.delete(src);src.disconnect();};src.start(c.currentTime,a,d);}catch{/* não interrompe a partida */}
 }
 function abrir(conta:number|undefined,trilha:TrilhaWilddraw){
  if(ativo){ativo.limpar();cortarFx();retirar(.20);}
  versao++;solicitada="";oculto=typeof document!=="undefined"&&document.visibilityState==="hidden";
  const s:Sessao={token:Symbol("wilddraw-audio"),conta,trilha,pausado:false,fase:new Map(),limpar:()=>{}};ativo=s;
  const parar=observarPreferenciasSomWilddraw(p=>{if(ativo!==s)return;s.prefs=p;preaquecer(s);atualizar();},conta);
  const gesto=(e:Event)=>{if(e.isTrusted)destravar();};
  const visibilidade=()=>{oculto=document.visibilityState==="hidden";if(oculto)cortarFx();atualizar();};
  if(typeof document!=="undefined"){document.addEventListener("pointerdown",gesto,{passive:true,capture:true});document.addEventListener("keydown",gesto,{capture:true});document.addEventListener("visibilitychange",visibilidade);}
  s.limpar=()=>{parar();if(typeof document!=="undefined"){document.removeEventListener("pointerdown",gesto,true);document.removeEventListener("keydown",gesto,true);document.removeEventListener("visibilitychange",visibilidade);}};
  if(ctx?.state==="running"){preaquecer(s);atualizar();}
  return {
   ambiente(novo:TrilhaWilddraw,pausado=false){if(ativo!==s||(s.trilha===novo&&s.pausado===pausado))return;s.trilha=novo;s.pausado=pausado;atualizar();},
   tocar(chave:string){if(ativo===s)tocar(chave);},
   fechar(){if(ativo!==s)return;s.limpar();ativo=undefined;versao++;solicitada="";cortarFx();retirar(.22);volumes();}
  };
 }
 return {abrir,tocar,destravar};
}
export const audioOriginalWilddraw=criarAudioOriginalWilddraw();
