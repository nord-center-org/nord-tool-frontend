import { podeGravarSave } from "./liberacaoJogos.ts";

export const QUANTIDADE_SLOTS=5;
const BANCO="nord-games-slots";
const TABELA="partidas";

export type ChaveSlots={conta:number;jogo:string};
export type SaveSlot={slot:number;salvoEm:string;config:string;dados:unknown};
interface Registro extends SaveSlot { id:string }

// O cabeçalho da moldura, o do motor e a configuração persistida evoluem
// separadamente. Uma versão futura em qualquer um deles impede sobrescrita.
const FORMATO_ATUAL=1;
export function slotDeVersaoMaisNova(salvo:SaveSlot|null|undefined):boolean {
  if(!salvo)return false;
  let config:unknown;
  try { config=JSON.parse(salvo.config); } catch { /* configuração antiga/inválida */ }
  const dados=salvo.dados as {versao?:unknown;estado?:{versao?:unknown}}|null;
  const formatos=[Array.isArray(config)?config[0]:undefined,dados?.versao,dados?.estado?.versao];
  return formatos.some(formato=>!podeGravarSave({formato},FORMATO_ATUAL));
}
export const AVISO_SLOT_MAIS_NOVO="Save de uma versão mais nova. Atualize o jogo para usar este slot; ele foi preservado.";


export function chaveSlot({conta,jogo}:ChaveSlots,slot:number) {
  if(!Number.isSafeInteger(conta)||conta<=0||!jogo.trim()||jogo.length>300||!Number.isInteger(slot)||slot<1||slot>QUANTIDADE_SLOTS) {
    throw new Error("Slot inválido.");
  }
  return JSON.stringify([conta,jogo,slot]);
}

async function banco():Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    try {
      const pedido=indexedDB.open(BANCO,1);
      pedido.onupgradeneeded=()=>{pedido.result.createObjectStore(TABELA,{keyPath:"id"});};
      let bloqueado=false;
      pedido.onblocked=()=>{bloqueado=true;reject(new Error("Feche outras abas do Nord Games e tente novamente."));};
      pedido.onsuccess=()=>{if(bloqueado)pedido.result.close();else resolve(pedido.result);};
      pedido.onerror=()=>reject(pedido.error??new Error("Não foi possível acessar os saves locais."));
    } catch(e) { reject(e); }
  });
}

async function transacao<T>(modo:IDBTransactionMode, rodar:(store:IDBObjectStore)=>IDBRequest<T>[]):Promise<T[]> {
  const db=await banco();
  try {
    return await new Promise((resolve,reject)=>{
      const tr=db.transaction(TABELA,modo);
      tr.onabort=()=>reject(tr.error??new Error("Não foi possível concluir a operação."));
      try {
        const pedidos=rodar(tr.objectStore(TABELA));
        tr.oncomplete=()=>resolve(pedidos.map(p=>p.result));
      } catch(e) { tr.abort();reject(e); }
    });
  } finally {db.close();}
}

export async function listarSlots(chave:ChaveSlots):Promise<(SaveSlot|null)[]> {
  const ids=Array.from({length:QUANTIDADE_SLOTS},(_,i)=>chaveSlot(chave,i+1));
  const registros=await transacao<Registro|undefined>("readonly",s=>ids.map(id=>s.get(id)));
  return registros.map((r,i)=>r?.id===ids[i]&&r.slot===i+1&&typeof r.config==="string"&&Number.isFinite(Date.parse(r.salvoEm)) ? r : null);
}

export async function gravarSlot(chave:ChaveSlots, salvo:SaveSlot, anterior:SaveSlot|null):Promise<void> {
  const id=chaveSlot(chave,salvo.slot);
  const registro:Registro={...salvo,id};
  if(!anterior){await transacao("readwrite",s=>[s.add(registro)]);return;}
  const db=await banco();
  try {
    await new Promise<void>((resolve,reject)=>{
      const tr=db.transaction(TABELA,"readwrite"), loja=tr.objectStore(TABELA);
      const ler=loja.get(id);
      let erro:Error|undefined;
      tr.oncomplete=()=>resolve();
      tr.onabort=()=>reject(erro??tr.error??new Error("Outra aba alterou este slot. Atualize a lista e tente novamente."));
      ler.onsuccess=()=>{
        const atual=ler.result as Registro|undefined;
        if(slotDeVersaoMaisNova(atual)){erro=new Error(AVISO_SLOT_MAIS_NOVO);tr.abort();return;}
        if(atual?.salvoEm!==anterior.salvoEm){tr.abort();return;}
        loja.put(registro);
      };
    });
  } finally {db.close();}
}
