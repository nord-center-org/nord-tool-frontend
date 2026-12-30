import {decodificarEstadoNativo} from "./estadoSlotNativo.ts";
import {listarSlots,type SaveSlot} from "../../../utils/games/slotsPartida.ts";

export type RotaAutosaveWilddraw={raiz:number;capitulo:number;bioma:string};
export type ContextoAutosaveWilddraw=RotaAutosaveWilddraw&{conta:number;config:string};
type Snapshot={contexto:ContextoAutosaveWilddraw;salvoEm:string;dados:unknown;hash:number};
export type RegistroAutosaveWilddraw={v:1;conta:number;revisao:number;ativo:Snapshot|null;backup:Snapshot|null;encerrado:boolean};
export type RepositorioAutosaveWilddraw={
  ler(conta:number):Promise<unknown>;
  trocar(conta:number,esperada:number,registro:RegistroAutosaveWilddraw):Promise<boolean>;
};
const BANCO="nord-games-wilddraw-autosave",TABELA="contas";
const int=(v:unknown,min:number,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const hash=(texto:string)=>{let h=0x811c9dc5;for(let i=0;i<texto.length;i++)h=Math.imul(h^texto.charCodeAt(i),0x01000193);return h>>>0;};
const mesmo=(a:ContextoAutosaveWilddraw,b:ContextoAutosaveWilddraw)=>a.conta===b.conta&&a.config===b.config&&a.raiz===b.raiz&&a.capitulo===b.capitulo&&a.bioma===b.bioma;
export function contextoAutosaveWilddraw(c:unknown):c is ContextoAutosaveWilddraw{
  if(!obj(c)||!int(c.conta,1)||!int(c.raiz,0,0xffffffff)||!int(c.capitulo,1)||typeof c.bioma!=="string"||!/^[a-z-]{2,50}$/.test(c.bioma)||typeof c.config!=="string"||c.config.length>10000)return false;
  try{
    const cfg=JSON.parse(c.config);if(!Array.isArray(cfg)||cfg.length!==3||cfg[0]!==1||cfg[2]!==1||typeof cfg[1]!=="string")return false;
    const interno=JSON.parse(cfg[1]),regras=interno?.[0],vagas=interno?.[1];
    return Array.isArray(interno)&&interno.length===2&&Array.isArray(regras)&&regras.length===2&&regras[0]==="expedicao"&&regras[1]===c.bioma&&Array.isArray(vagas)&&vagas.length===1&&vagas[0]?.[0]===null&&!vagas[0]?.[1]&&vagas[0]?.[2]===null&&!vagas[0]?.[4];
  }catch{return false;}
}
/** A configuração antiga exclui capítulo/semente. A leitura do estado evita restaurar outro capítulo ou evento. */
export function dadosAutosaveWilddraw(c:ContextoAutosaveWilddraw,dados:unknown,legado=false):boolean{
  if(!contextoAutosaveWilddraw(c)||!obj(dados)||dados.versao!==1||dados.rodada!==1||!Array.isArray(dados.vitorias)||dados.vitorias.length!==1||dados.vitorias[0]!==0||!(dados.pontos===null||Array.isArray(dados.pontos)&&dados.pontos.length===1&&int(dados.pontos[0],0,1e9)))return false;
  const d=dados.estado;
  if(!obj(d)||d.id!=="limiar"||d.versao!==1||typeof d.corpo!=="string"||d.corpo.length>750000||hash(d.corpo)!==d.checksum||d.config!==JSON.parse(c.config)[1])return false;
  try{
    const lido=decodificarEstadoNativo(d.corpo);
    if(!obj(lido)||!obj(lido.estado))return false;
    const e=lido.estado;
    if(e.modo!=="expedicao"||e.combateV3!==true||e.capituloReplay||e.tituloEvento||e.cercoInfinito||e.sentinela||e.sementeTerreno!==c.raiz||!int(e.andar,c.capitulo)||!["preparo","batalha","ofertas"].includes(String(e.fase))||typeof e.bioma!=="string"||!Array.isArray(e.jogadores)||e.jogadores.length!==1||e.jogadores[0]?.bot)return false;
    if(e.andar===c.capitulo&&e.bioma!==c.bioma)return false;
    // Em migração antiga, capítulo avançado é ambíguo e nunca é adivinhado.
    if(legado&&e.andar!==c.capitulo)return false;
    return true;
  }catch{return false;}
}
function snapshot(c:ContextoAutosaveWilddraw,dados:unknown,agora:string):Snapshot{
  return {contexto:{...c},salvoEm:agora,dados,hash:hash(JSON.stringify(dados))};
}
function validoSnapshot(v:unknown,conta:number):v is Snapshot{
  try{return obj(v)&&contextoAutosaveWilddraw(v.contexto)&&v.contexto.conta===conta&&typeof v.salvoEm==="string"&&Number.isFinite(Date.parse(v.salvoEm))&&hash(JSON.stringify(v.dados))===v.hash&&dadosAutosaveWilddraw(v.contexto,v.dados);}
  catch{return false;}
}
export function registroAutosaveValido(v:unknown,conta:number):v is RegistroAutosaveWilddraw{
  return obj(v)&&v.v===1&&v.conta===conta&&int(v.revisao,1)&&typeof v.encerrado==="boolean"&&(v.backup===null||validoSnapshot(v.backup,conta))&&(v.encerrado?v.ativo===null:validoSnapshot(v.ativo,conta));
}
export type InicioAutosaveWilddraw=
  |{ok:true;status:"novo"|"retomado"|"migrar";revisao:number;dados?:unknown;salvoEm?:string;aviso?:string}
  |{ok:false;motivo:string};
export async function abrirAutosaveWilddraw(c:ContextoAutosaveWilddraw,repo:RepositorioAutosaveWilddraw,legados:()=>Promise<(SaveSlot|null)[]>):Promise<InicioAutosaveWilddraw>{
  if(!contextoAutosaveWilddraw(c))return {ok:false,motivo:"Salvamento automático disponível apenas na campanha individual, sem evento ou ranking."};
  try{
    const l=await repo.ler(c.conta);
    if(l!==null&&l!==undefined){
      if(!registroAutosaveValido(l,c.conta))return {ok:false,motivo:"O save automático está ilegível. O backup foi preservado; nenhuma substituição será feita."};
      if(l.encerrado)return {ok:true,status:"novo",revisao:l.revisao};
      if(!l.ativo||!mesmo(l.ativo.contexto,c))return {ok:false,motivo:"Existe outro capítulo/configuração salvo nesta conta. Ele foi preservado; volte ao capítulo correspondente para continuar."};
      return {ok:true,status:"retomado",revisao:l.revisao,dados:l.ativo.dados,salvoEm:l.ativo.salvoEm};
    }
    const slots=(await legados()).filter((s):s is SaveSlot=>!!s);
    const compativeis=slots.filter(s=>s.config===c.config&&dadosAutosaveWilddraw(c,s.dados,true));
    if(compativeis.length>1)return {ok:false,motivo:"Mais de um slot antigo combina com este capítulo. Todos foram preservados; não escolhi um automaticamente."};
    if(compativeis.length===1)return {ok:true,status:"migrar",revisao:0,dados:compativeis[0].dados,salvoEm:compativeis[0].salvoEm,aviso:"O único slot compatível pode ser retomado; o original será preservado."};
    return {ok:true,status:"novo",revisao:0,aviso:slots.length?"Os slots antigos não são compatíveis com este capítulo e ficaram intocados.":undefined};
  }catch{return {ok:false,motivo:"Não foi possível ler os saves locais. Nenhum save foi substituído."};}
}
export type ResultadoAutosaveWilddraw={ok:true;revisao:number;salvoEm:string;status:"salvo"|"igual"|"encerrado"}|{ok:false;motivo:string;conflito?:boolean};
export async function gravarAutosaveWilddraw(c:ContextoAutosaveWilddraw,esperada:number,dados:unknown,encerrar:boolean,repo:RepositorioAutosaveWilddraw,agora=new Date().toISOString(),assumir=false):Promise<ResultadoAutosaveWilddraw>{
  if(!contextoAutosaveWilddraw(c)||!int(esperada,0)||(!encerrar&&!dadosAutosaveWilddraw(c,dados)))return {ok:false,motivo:"Estado de campanha inválido. O último save permanece seguro."};
  try{
    const atual=await repo.ler(c.conta);
    if(atual!==undefined&&atual!==null&&!registroAutosaveValido(atual,c.conta))return {ok:false,motivo:"Save inválido; backup mantido sem sobrescrever."};
    const r=registroAutosaveValido(atual,c.conta)?atual:null;
    if((r?.revisao??0)!==esperada||r?.ativo&&!mesmo(r.ativo.contexto,c))return {ok:false,conflito:true,motivo:"Outra aba ou capítulo mantém o save desta conta. Parei de gravar para não sobrescrever."};
    if(encerrar&&r?.encerrado)return {ok:true,revisao:esperada,salvoEm:r.backup?.salvoEm??agora,status:"encerrado"};
    if(!assumir&&!encerrar&&r?.ativo&&r.ativo.hash===hash(JSON.stringify(dados))&&JSON.stringify(r.ativo.dados)===JSON.stringify(dados))return {ok:true,revisao:esperada,salvoEm:r.ativo.salvoEm,status:"igual"};
    const novo:RegistroAutosaveWilddraw={v:1,conta:c.conta,revisao:esperada+1,ativo:encerrar?null:snapshot(c,dados,agora),backup:r?.ativo??r?.backup??null,encerrado:encerrar};
    if(!await repo.trocar(c.conta,esperada,novo))return {ok:false,conflito:true,motivo:"Outra aba alterou este save. Nenhuma substituição foi feita."};
    return {ok:true,revisao:novo.revisao,salvoEm:agora,status:encerrar?"encerrado":"salvo"};
  }catch{return {ok:false,motivo:"Falha ao gravar o save. O último registro válido ficou preservado."};}
}
/** Retomar/abrir uma partida assume a revisão imediatamente; qualquer escritor anterior perde o direito de gravar. */
export const assumirAutosaveWilddraw=(c:ContextoAutosaveWilddraw,esperada:number,dados:unknown,repo:RepositorioAutosaveWilddraw)=>gravarAutosaveWilddraw(c,esperada,dados,false,repo,new Date().toISOString(),true);
async function abrirBanco():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(BANCO,1);let bloqueado=false;
    req.onupgradeneeded=()=>req.result.createObjectStore(TABELA,{keyPath:"conta"});
    req.onblocked=()=>{bloqueado=true;reject(Error("Banco bloqueado"));};
    req.onerror=()=>reject(req.error??Error("Armazenamento indisponível"));
    req.onsuccess=()=>{if(bloqueado)req.result.close();else resolve(req.result);};
  });
}
export const repositorioAutosaveWilddraw:RepositorioAutosaveWilddraw={
  async ler(conta){
    const db=await abrirBanco();
    try{return await new Promise((resolve,reject)=>{
      const tr=db.transaction(TABELA,"readonly"),req=tr.objectStore(TABELA).get(conta);
      tr.onabort=()=>reject(tr.error??Error("Leitura interrompida"));tr.oncomplete=()=>resolve(req.result??null);
    });}finally{db.close();}
  },
  async trocar(conta,esperada,registro){
    const db=await abrirBanco();
    try{return await new Promise<boolean>((resolve,reject)=>{
      const tr=db.transaction(TABELA,"readwrite"),loja=tr.objectStore(TABELA),req=loja.get(conta);let confere=false;
      tr.onabort=()=>reject(tr.error??Error("Gravação interrompida"));
      tr.oncomplete=()=>resolve(confere);
      req.onsuccess=()=>{
        const r=req.result;
        if(r!==undefined&&!registroAutosaveValido(r,conta))return;
        if((r?.revisao??0)!==esperada)return;
        confere=true;loja.put(registro);
      };
    });}finally{db.close();}
  },
};
export const listarLegadosAutosaveWilddraw=(conta:number)=>listarSlots({conta,jogo:"limiar"});
/** Fila por sessão: checkpoints sobrepostos são serializados; depois da finalização, nunca ressuscita o checkpoint. */
export function criarSessaoAutosaveWilddraw(c:ContextoAutosaveWilddraw,revisao:number,repo:RepositorioAutosaveWilddraw=repositorioAutosaveWilddraw){
  let ultima=revisao,fechada=false,parada=false,fila=Promise.resolve<ResultadoAutosaveWilddraw>({ok:true,revisao,salvoEm:"",status:"igual"});
  return {
    salvar(dados:unknown,encerrar=false){
      if(fechada&&!encerrar)return Promise.resolve<ResultadoAutosaveWilddraw>({ok:false,motivo:"Campanha já encerrada."});
      if(encerrar)fechada=true;
      fila=fila.then(async()=>{
        if(parada)return {ok:false,motivo:"Autosave pausado por conflito.",conflito:true};
        const r=await gravarAutosaveWilddraw(c,ultima,dados,encerrar,repo);
        if(r.ok)ultima=r.revisao;else if(r.conflito)parada=true;
        return r;
      });
      return fila;
    },
    encerrada:()=>fechada,
    revisao:()=>ultima,
    parar:()=>{parada=true;},
  };
}
