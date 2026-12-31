import { MedidorLatencia, type Leitura } from "./latencia.ts";
const objeto=(v:unknown):Record<string,unknown>=>v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:{};
const seqValida=(s:unknown):s is number=>typeof s==="number"&&Number.isSafeInteger(s)&&s>0;
/** O eco segue o canal que já identifica a vaga no servidor, sem permitir escolher a vaga pelo cliente. */
export function ecoLatenciaDoCelular(d:unknown){const o=objeto(d);return o.k==="latencia"&&seqValida(o.seq)?{t:"entrada",d:{latEco:o.seq}}:null;}
export function ehEcoLatencia(d:unknown){return Object.hasOwn(objeto(d),"latEco");}
export class DiagnosticoSala {
 private medidor=new MedidorLatencia();private vagas=new Map<number,number>();
 atualizarVagas(vagas:readonly {vaga:number;idUsuario:number}[]){
  const novas=new Map(vagas.filter(v=>Number.isSafeInteger(v.vaga)&&v.vaga>0&&v.vaga<8&&Number.isSafeInteger(v.idUsuario)&&v.idUsuario>0).map(v=>[v.vaga,v.idUsuario]));
  for(const [v,id] of this.vagas)if(novas.get(v)!==id)this.medidor.esquecer(v);this.vagas=novas;
 }
 tick(vagas:readonly {vaga:number;idUsuario:number}[],agora:number,enviar:(vaga:number,d:{k:"latencia";seq:number})=>void):Leitura[]{
  this.atualizarVagas(vagas);
  for(const v of this.vagas.keys()){const p=this.medidor.criar(v,agora);enviar(v,{k:"latencia",seq:p.seq});}
  return this.leituras(agora);
 }
 receber(vaga:number,d:unknown,agora:number){const o=objeto(d);if(!this.vagas.has(vaga)||!seqValida(o.latEco))return null;return this.medidor.receber(o.latEco,agora,vaga);}
 leituras(agora:number){return [...this.vagas.keys()].sort((a,b)=>a-b).map(v=>this.medidor.leitura(v,agora)).filter((l):l is Leitura=>l!==null);}
}
