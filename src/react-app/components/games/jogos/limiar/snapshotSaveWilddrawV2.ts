import {lerCampanhaWilddraw,listarCapitulosWilddraw,type CapituloWilddraw} from "./campanhaWilddraw.ts";
import {lerDiarioWilddraw} from "./narrativaWilddraw.ts";
import {lerDescobertasWilddraw} from "./descobertasWilddraw.ts";
import {lerSinergiasWilddraw} from "./sinergiasDescobertasWilddraw.ts";
import {lerSegredosWilddraw} from "./registroSegredosWilddraw.ts";
import {lerBiotipoWilddraw} from "./perfilAvatarWilddraw.ts";
import {validarCameraWilddraw} from "./preferenciaCameraWilddraw.ts";
import {normalizarPreferenciasSomWilddraw,chaveSomWilddraw} from "./preferenciasSomWilddraw.ts";
import {normalizarHudWilddraw,chaveHudWilddraw} from "./preferenciasHudWilddraw.ts";
import {normalizarFeedbackWilddraw} from "./feedbackWilddraw.ts";
import {chaveFeedbackWilddraw} from "./preferenciasFeedbackWilddraw.ts";
import {normalizarDesempenhoWilddraw} from "./desempenhoWilddraw.ts";
import {chaveDesempenhoWilddraw} from "./preferenciasDesempenhoWilddraw.ts";
import {lerTutorialWilddraw} from "./estadoTutorialWilddraw.ts";
import {registroAutosaveValido,type RepositorioAutosaveWilddraw} from "../../comum/autosaveWilddraw.ts";

const capitulo=(c:CapituloWilddraw)=>({raiz:c.raiz,capitulo:c.capitulo,bioma:c.bioma,qualidadeCampoV2:c.qualidadeCampoV2===true,
 objetivosBiomaV1:c.objetivosBiomaV1===true,ondasTaticasV1:c.ondasTaticasV1===true,arcoNarrativoV1:c.arcoNarrativoV1===true});
type Leitura=Pick<Storage,"getItem">;
type Avisos={progresso:boolean;conquistas:boolean;contratos:boolean};
function avisos(x:unknown):Avisos{
 const p=x&&typeof x==="object"&&"habilitados" in x?x.habilitados as Partial<Avisos>|null:null;
 return {progresso:p?.progresso===true,conquistas:p?.conquistas===true,contratos:p?.contratos===true};
}

/** Captura portátil, somente leitura, para campanha offline. Não é fonte oficial de
 * saldo, XP, inventário, ranking ou recompensas; não aplicar automaticamente o motor
 * remoto aos ledgers locais enquanto Q108 não tiver reconciliador autoritativo.
 * Nenhuma sessão, token, chave de conta alheia ou configuração global faz parte do snapshot. */
export async function capturarSnapshotSaveWilddrawV2(conta:number,storage:Leitura,repo:Pick<RepositorioAutosaveWilddraw,"ler">){
 if(!Number.isSafeInteger(conta)||conta<1)throw Error("Conta do save inválida.");
 const dono=String(conta);
 let falhou=false;
 const loja={getItem(k:string){try{return storage.getItem(k);}catch{falhou=true;throw Error("Leitura indisponível.");}},setItem(){falhou=true;throw Error("Captura não grava.");}};
 const json=(k:string)=>{const v=loja.getItem(k);return v===null?null:JSON.parse(v);};
 // Guarda sintaxe antes de leitores tolerantes para não enviar um registro vazio por corrupção.
 const chaveCampanha="@NordGames:wilddraw:campanha-v1:"+dono,brutoCampanha=loja.getItem(chaveCampanha),registroCampanha=brutoCampanha===null?null:JSON.parse(brutoCampanha);
 const atual=lerCampanhaWilddraw(loja,dono);
 if(brutoCampanha!==null&&!atual)throw Error("Capítulo salvo ilegível; mantido sem substituição.");
 const lista=atual?listarCapitulosWilddraw(loja,dono,atual):[];
 if(atual&&(!lista.length||lista.at(-1)?.capitulo!==atual.capitulo||lista.length>10000))throw Error("Histórico de capítulos não cabe neste save.");
 if(registroCampanha?.historico!==undefined){
  const vistos=new Set<number>(),porCapitulo=new Map(lista.map(c=>[c.capitulo,JSON.stringify(capitulo(c))]));
  if(!Array.isArray(registroCampanha.historico))throw Error("Histórico ilegível; mantido.");
  for(const c of registroCampanha.historico){
   if(!c||!Number.isSafeInteger(c.capitulo)||vistos.has(c.capitulo)||
    ["qualidadeCampoV2","objetivosBiomaV1","ondasTaticasV1","arcoNarrativoV1"].some(k=>c[k]!==undefined&&c[k]!==true)||
    porCapitulo.get(c.capitulo)!==JSON.stringify(capitulo(c)))throw Error("Histórico divergente; mantido.");
   vistos.add(c.capitulo);
  }
 }
 const campanhaLocal=atual?{...capitulo(atual),historico:lista.map(capitulo)}:null;
 if(atual)json("@NordGames:wilddraw:diario-v1:"+dono+":"+atual.raiz);
 const diario=atual?lerDiarioWilddraw(loja,conta,atual.raiz):null;
 const vistos=lerDescobertasWilddraw(conta,loja);
 const preferencias={biotipo:lerBiotipoWilddraw(conta,loja),
  camera:validarCameraWilddraw(json("nord:wilddraw:camera:v1:"+dono)),
  som:normalizarPreferenciasSomWilddraw(json(chaveSomWilddraw(conta))),
  avisos:avisos(json("nord:wilddraw:avisos-diario:v1:"+dono)),
  hud:normalizarHudWilddraw(json(chaveHudWilddraw(conta))),
  feedback:normalizarFeedbackWilddraw(json(chaveFeedbackWilddraw(conta))),
  desempenho:normalizarDesempenhoWilddraw(json(chaveDesempenhoWilddraw(conta))),
  tutorial:lerTutorialWilddraw(conta,loja)};
 const descobertas={...vistos,sinergias:lerSinergiasWilddraw(conta,loja),
  segredos:lerSegredosWilddraw(conta,loja).map(({bioma,tipo,capitulo})=>({bioma,tipo,capitulo}))};
 const registro=await repo.ler(conta);
 if(registro!==null&&registro!==undefined&&!registroAutosaveValido(registro,conta))throw Error("Checkpoint ilegível; preservado sem substituição.");
 const ativo=registroAutosaveValido(registro,conta)&&!registro.encerrado?registro.ativo:null;
 let checkpointLocal=null;
 if(ativo){
  const c=ativo.contexto;
  if(!atual||c.raiz!==atual.raiz||!lista.some(x=>x.capitulo===c.capitulo&&x.bioma===c.bioma))throw Error("O checkpoint pertence a outro capítulo. Nenhum save foi alterado.");
  checkpointLocal={contrato:"wilddraw-campanha-checkpoint-v2" as const,versaoMotor:"motor-v3-native-v1" as const,
   raiz:c.raiz,capitulo:c.capitulo,bioma:c.bioma,config:c.config,dados:ativo.dados};
 }
 if(falhou)throw Error("Não foi possível ler todos os dados da conta. Nenhum save foi alterado.");
 const snapshot={preferencias,campanhaLocal,descobertas,diario:diario?{...diario,origem:diario.origem??null}:null,checkpointLocal};
 if(new TextEncoder().encode(JSON.stringify(snapshot)).length>1_000_000)throw Error("Save excede o limite de transporte; dados locais preservados.");
 return snapshot;
}
export type SnapshotSaveWilddrawV2=Awaited<ReturnType<typeof capturarSnapshotSaveWilddrawV2>>;
