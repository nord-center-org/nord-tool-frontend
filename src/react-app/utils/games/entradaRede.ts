import {JOGAVEIS} from "./registroJogos.ts";
import { CONTROLE_SOLTO, lerEntrada, type EntradaControle, type EntradasRemotas } from "./sala.ts";
export function permiteEntradaDireta(jogo:unknown):boolean{return typeof jogo==="string"&&jogo!=="limiar"&&Object.hasOwn(JOGAVEIS,jogo);}
const botoes=["a","b","p"] as const;
type Botao=typeof botoes[number];
type Contadores=Record<Botao,number>;
const vazio=():Contadores=>({a:0,b:0,p:0});
const objeto=(v:unknown):Record<string,unknown>=>v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:{};
const genValida=(v:unknown):v is string=>typeof v==="string"&&/^[a-f0-9]{32}$/.test(v);
export interface PacoteEntrada extends EntradaControle {geracao:string;seq:number;inicio?:true;apertos:Contadores;viradas:number;ultimaDirecao:EntradaControle["x"];ultimoEixoX?:number;ultimoEixoY?:number}
/** Estado completo e contadores monotônicos de bordas. DataChannel é não confiável; heartbeat recupera o último estado. */
export class EmissorEntradaRede {
 readonly geracao=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
 private seq=0;private apertos=vazio();private antes:EntradaControle=CONTROLE_SOLTO;private viradas=0;private ultima:EntradaControle=CONTROLE_SOLTO;
 criar(entrada:EntradaControle,inicio=false):PacoteEntrada{
  const e=lerEntrada(entrada);for(const b of botoes)if(e[b]&&!this.antes[b])this.apertos[b]++;if(e.x&&e.x!==this.antes.x){this.viradas++;this.ultima=e;}this.antes=e;
  return {...e,geracao:this.geracao,seq:++this.seq,apertos:{...this.apertos},viradas:this.viradas,ultimaDirecao:this.ultima.x,ultimoEixoX:this.ultima.eixoX,ultimoEixoY:this.ultima.eixoY,...(inicio?{inicio:true as const}:{})};
 }
}
interface Estado{geracao:string;seq:number;apertos:Contadores;viradas:number;retiradas:string[]}
export class RecebedorEntradaRede {
 private registros=new Map<number,Estado>();private retiradas=new Map<number,string[]>();
 private readonly remotas:EntradasRemotas;constructor(remotas:EntradasRemotas){this.remotas=remotas;}
 limpar(){for(let v=1;v<8;v++)this.esquecer(v);this.retiradas.clear();}
 esquecer(vaga:number){const r=this.registros.get(vaga);if(r)this.retiradas.set(vaga,[...r.retiradas,r.geracao].slice(-32));this.registros.delete(vaga);this.remotas.soltar(vaga);}
 receber(vaga:number,d:unknown,canal:"sala"|"direto",agora=performance.now()):{aceito:boolean;confirmar?:string}{
  if(!Number.isSafeInteger(vaga)||vaga<1||vaga>7)return {aceito:false};const o=objeto(d),atual=this.registros.get(vaga),e=lerEntrada(d);
  // Comando avulso do dominó é confiável pelo WS e nunca altera a leitura contínua.
  if(e.domino){if(canal!=="sala"||Object.hasOwn(o,"geracao")||Object.hasOwn(o,"seq"))return{aceito:false};this.remotas.receber(vaga,d,false,agora,true);return{aceito:true};}
  if(!Object.hasOwn(o,"geracao")&&!Object.hasOwn(o,"seq")){if(canal!=="sala"||atual)return{aceito:false};this.remotas.receber(vaga,d,false,agora,true);return{aceito:true};}
  if(!genValida(o.geracao)||typeof o.seq!=="number"||!Number.isSafeInteger(o.seq)||o.seq<1)return {aceito:false};const seq=o.seq,g=o.geracao,c=objeto(o.apertos);
  if(!botoes.every(k=>typeof c[k]==="number"&&Number.isSafeInteger(c[k])&&Number(c[k])>=0&&Number(c[k])<=seq))return{aceito:false};const apertos=c as Contadores;
  if(typeof o.viradas!=="number"||!Number.isSafeInteger(o.viradas)||o.viradas<0||o.viradas>seq)return{aceito:false};const viradas=o.viradas,ultima=lerEntrada({x:o.ultimaDirecao,eixoX:o.ultimoEixoX,eixoY:o.ultimoEixoY});if(viradas>0&&!ultima.x)return{aceito:false};
  let r=atual,confirmar:string|undefined;
  // A primeira leitura WS valida também recupera uma tela reiniciada. Inicio se repete como estado ATUAL até ACK.
  if(canal==="sala"&&(!r||o.inicio===true)){
    if(r?.geracao===g)confirmar=g;
    else{const velhas=[...(r?[...r.retiradas,r.geracao]:this.retiradas.get(vaga)??[])];if(velhas.includes(g))return{aceito:false};this.remotas.soltar(vaga);r={geracao:g,seq:0,apertos:{...apertos},viradas,retiradas:velhas.slice(-32)};this.registros.set(vaga,r);confirmar=g;}
  }
  if(!r||r.geracao!==g||seq<=r.seq||viradas<r.viradas||botoes.some(k=>apertos[k]<r!.apertos[k]))return{aceito:false,...(confirmar?{confirmar}:{})};
  const tocarDirecao=viradas>r.viradas&&!e.x&&ultima.x; r.viradas=viradas;
  const pulsos=botoes.filter(k=>apertos[k]>r!.apertos[k]);r.seq=seq;r.apertos={...apertos};this.remotas.receber(vaga,e,false,agora,true);this.remotas.registrarApertos(vaga,pulsos);if(tocarDirecao)this.remotas.registrarDirecao(vaga,tocarDirecao,ultima.eixoX,ultima.eixoY);return{aceito:true,...(confirmar?{confirmar}:{})};
 }
}
