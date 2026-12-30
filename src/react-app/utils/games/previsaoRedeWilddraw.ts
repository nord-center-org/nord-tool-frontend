import type {EntradaControle} from "./sala.ts";
type XY={x:number;y:number};
export type EntradaVisualWilddraw={entrada:EntradaControle;latencia:number|null;conectado:boolean};
const MAX_DESLOCAMENTO=.48,MAX_IDADE_MS=400,VELOCIDADE_VISUAL=5.34;
const distancia=(a:XY,b:XY)=>Math.hypot(a.x-b.x,a.y-b.y);
const vetor=(e:EntradaControle):XY=>{
 if(!e.x)return {x:0,y:0};
 const cardinal={cima:[0,-1],baixo:[0,1],esquerda:[-1,0],direita:[1,0]}[e.x];
 const x=Number.isFinite(e.eixoX)?Math.max(-1,Math.min(1,e.eixoX!)):cardinal[0];
 const y=Number.isFinite(e.eixoY)?Math.max(-1,Math.min(1,e.eixoY!)):cardinal[1];
 const n=Math.max(1,Math.hypot(x,y));
 return {x:x/n,y:y/n};
};
function caminhoLivre(de:XY,para:XY,livre:(x:number,y:number)=>boolean):boolean{
 const n=Math.max(1,Math.ceil(distancia(de,para)/.08));
 for(let i=1;i<=n;i++){const t=i/n;if(!livre(de.x+(para.x-de.x)*t,de.y+(para.y-de.y)*t))return false;}return true;
}
/** Só apresentação do próprio avatar. Não muda estado recebido, física, impactos, moedas, tempo ou entradas. */
export function criarPrevisaoRedeWilddraw(){
 let epoca="",passo=-1,atualizado=-Infinity,visual:XY|undefined,ultimo:XY|undefined,agoraAnterior=-Infinity;
 return (q:{partida:string;andar:number;passo:number;autoridade:XY;agora:number;dt:number;ativo:boolean;leitura:EntradaVisualWilddraw|undefined;livre:(x:number,y:number)=>boolean})=>{
  const a=q.autoridade,chave=q.partida+":"+q.andar;
  if(chave!==epoca||q.passo<passo||q.agora<agoraAnterior||!ultimo||distancia(a,ultimo)>1.2){visual={...a};passo=-1;epoca=chave;}
  if(q.passo!==passo){passo=q.passo;atualizado=q.agora;ultimo={...a};}
  agoraAnterior=q.agora;
  const idade=q.agora-atualizado,leitura=q.leitura;
  if(!q.ativo||!leitura?.conectado||idade>MAX_IDADE_MS||idade<0){
   visual={...a};return {...visual,andando:false,movX:0,movY:0,deslocamento:0};
  }
  const v=vetor(leitura.entrada),n=Math.hypot(v.x,v.y);
  const rtt=leitura.latencia===null?40:Math.max(0,Math.min(240,leitura.latencia));
  const tempo=Math.min(.12,(rtt/2+idade)/1000),d=Math.min(MAX_DESLOCAMENTO,VELOCIDADE_VISUAL*tempo);
  const alvo={x:a.x+v.x*d,y:a.y+v.y*d};
  const seguro=caminhoLivre(a,alvo,q.livre)?alvo:a;
  const f=1-Math.exp(-Math.max(0,Math.min(.1,q.dt))*28);
  const ant=visual??a;let p={x:ant.x+(seguro.x-ant.x)*f,y:ant.y+(seguro.y-ant.y)*f};
  const dist=distancia(p,a);
  if(dist>MAX_DESLOCAMENTO)p={x:a.x+(p.x-a.x)/dist*MAX_DESLOCAMENTO,y:a.y+(p.y-a.y)/dist*MAX_DESLOCAMENTO};
  if(!caminhoLivre(a,p,q.livre))p={...a};
  visual=p;
  return {...p,andando:n>.01&&distancia(seguro,a)>.001,movX:n>.01?v.x/n:0,movY:n>.01?v.y/n:0,deslocamento:distancia(p,a)};
 };
}
/** Uma amostra corresponde exatamente ao nonce devolvido pelo servidor; nunca usa relógio remoto. */
export function criarMedidorLatenciaWilddraw(){
 let seq=0,pendente:{n:number;at:number}|undefined,amostras:number[]=[],ultima=-Infinity;
 return {
  solicitar:(agora:number)=>{seq=(seq+1)%2147483647;pendente={n:seq,at:agora};return seq;},
  receber:(n:unknown,agora:number)=>{if(!pendente||n!==pendente.n)return false;const t=agora-pendente.at;pendente=undefined;if(!Number.isFinite(t)||t<0||t>10000)return false;amostras=[...amostras.slice(-4),Math.round(t)];ultima=agora;return true;},
  valor:(agora:number)=>{if(agora-ultima>15000||!amostras.length)return null;const s=[...amostras].sort((a,b)=>a-b);return s[Math.floor(s.length/2)];},
  limpar:()=>{pendente=undefined;amostras=[];ultima=-Infinity;},
 };
}
