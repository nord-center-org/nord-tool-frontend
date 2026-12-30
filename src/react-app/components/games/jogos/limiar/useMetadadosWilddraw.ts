import {useEffect,useRef,useState} from "react";
import {API_BASE} from "@/react-app/config/api";
import {lerSessao} from "@/react-app/utils/sessao";
import {repositorioAutosaveWilddraw} from "../../comum/autosaveWilddraw";
import {aplicarMetadadosPortateisWilddraw,capturarMetadadosPortateisWilddraw,metadadosIguaisWilddraw as igual,type MetadadosPortateisWilddraw as M} from "./metadadosPortateisWilddraw";
import {criarFilaMetadadosWilddraw,repositorioMetadadosWilddraw,type SituacaoMetadadosWilddraw} from "@/react-app/services/wilddrawMetadadosFila";
import {criarTransporteMetadadosWilddraw} from "@/react-app/services/wilddrawMetadadosTransporte";
import {chaveSomWilddraw} from "./preferenciasSomWilddraw";
import {chaveHudWilddraw} from "./preferenciasHudWilddraw";
import {chaveFeedbackWilddraw} from "./preferenciasFeedbackWilddraw";
import {chaveDesempenhoWilddraw} from "./preferenciasDesempenhoWilddraw";

const credencial=()=>{try{const s=lerSessao(window.sessionStorage);return s?{conta:s.usuario.id,token:s.token}:null;}catch{return null;}};
/** Nenhum lease é tomado pelo hub. Sincroniza somente a conta autenticada quando
 * a rota foi anunciada e não há tela de partida aberta. */
export function useMetadadosWilddraw(conta:number|undefined,habilitado:boolean,podeAplicar:boolean,aoRestaurar:()=>void){
 const [resultado,setResultado]=useState<{conta:number;status:SituacaoMetadadosWilddraw}|null>(null);
 const atual=useRef({conta,habilitado,podeAplicar,aoRestaurar});atual.current={conta,habilitado,podeAplicar,aoRestaurar};
 const resolverRef=useRef<((r:number,op:"local"|"remoto")=>void)|null>(null);
 useEffect(()=>{
  if(!conta||!habilitado||!podeAplicar)return;
  const idConta=conta;
  const ctrl=new AbortController();let ocupado=false,ultimo:M|null=null,ultimaConsulta=0,pendente=true;
  const ativo=()=>!ctrl.signal.aborted&&atual.current.conta===conta&&atual.current.habilitado&&atual.current.podeAplicar&&credencial()?.conta===conta&&navigator.onLine;
  const capturar=()=>capturarMetadadosPortateisWilddraw(conta,window.localStorage);
  const api=criarTransporteMetadadosWilddraw({base:API_BASE,conta,credencial,signal:ctrl.signal});
  const fila=criarFilaMetadadosWilddraw({conta,repo:repositorioMetadadosWilddraw,api,capturar,ativo,
   novoAparelho:async l=>{
    if(l.campanhaLocal&&l.campanhaLocal.capitulo>1||Object.values(l.descobertas).some(v=>v.length>0)||l.diario&&(l.diario.origem||l.diario.arcosLidos.length||l.diario.capitulosLidos.length||l.diario.capitulosPulados.length||l.diario.fechosLidos.length||l.diario.pistas.length||Object.keys(l.diario.decisoes).length))return false;
    const padrao=await capturarMetadadosPortateisWilddraw(conta,{getItem:()=>null});
    return igual(padrao.preferencias,l.preferencias)&&!await repositorioAutosaveWilddraw.ler(conta);
   },
   aplicar:async(alvo,esperado)=>{
    const nativo=await repositorioAutosaveWilddraw.ler(conta);
    const checkpoint=nativo&&typeof nativo==="object"&&"ativo" in nativo?(nativo as {ativo?:{contexto?:{raiz:number;capitulo:number;bioma:string}};encerrado?:boolean}):null;
    const contexto=checkpoint&&!checkpoint.encerrado?checkpoint.ativo?.contexto:undefined;
    if(contexto&&(!alvo.campanhaLocal||alvo.campanhaLocal.raiz!==contexto.raiz||!alvo.campanhaLocal.historico.some(c=>c.capitulo===contexto.capitulo&&c.bioma===contexto.bioma)))return false;
    if(!ativo()||!await aplicarMetadadosPortateisWilddraw(conta,window.localStorage,alvo,esperado,ativo))return false;
    if(!ativo())return false;
    // Atualiza observadores da mesma aba sem tocar cache/economia de outras contas.
    for(const key of ["nord:wilddraw:camera:v1:"+conta,chaveSomWilddraw(conta),chaveHudWilddraw(conta),chaveFeedbackWilddraw(conta),chaveDesempenhoWilddraw(conta)])window.dispatchEvent(new StorageEvent("storage",{key,newValue:window.localStorage.getItem(key),storageArea:window.localStorage}));
    atual.current.aoRestaurar();return true;
   }});
  async function executar(forcar=false,escolha?:{r:number;usar:"local"|"remoto"}){
   if(ocupado||!ativo())return;ocupado=true;
   try{
    const l=await capturar();if(!ativo())return;
    if(!forcar&&!pendente&&ultimo&&igual(ultimo,l)&&Date.now()-ultimaConsulta<60_000)return;
    ultimaConsulta=Date.now();const status=escolha?await fila.resolver(escolha.r,escolha.usar):await fila.sincronizar();
    if(!ativo())return;ultimo=await capturar();pendente=status.situacao==="pendente";setResultado({conta:idConta,status});
   }catch{if(ativo()){pendente=true;setResultado({conta:idConta,status:{situacao:"pendente"}});}}
   finally{ocupado=false;}
  }
  const verificar=()=>void executar(),rede=()=>void executar(true),oculto=()=>{if(document.visibilityState==="visible")rede();};
  resolverRef.current=(r,usar)=>void executar(true,{r,usar});
  const timer=window.setInterval(verificar,7000);window.addEventListener("online",rede);document.addEventListener("visibilitychange",oculto);
  void executar(true);
  return()=>{ctrl.abort();resolverRef.current=null;window.clearInterval(timer);window.removeEventListener("online",rede);document.removeEventListener("visibilitychange",oculto);};
 },[conta,habilitado,podeAplicar]);
 const status=habilitado&&resultado?.conta===conta?resultado?.status:null;
 return {status,resolver:(r:number,usar:"local"|"remoto")=>resolverRef.current?.(r,usar)};
}