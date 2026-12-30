import {arteOfflineWilddraw,arquivosBiomasOfflineWilddraw} from "./recursosOfflineWilddraw";
import {preCarregadoresBestiarioWilddraw} from "./catalogosBestiario";
let pronta=false,pendente:Promise<boolean>|undefined;
export const artePreparadaWilddraw=()=>pronta;
const ceder=()=>new Promise<void>(r=>setTimeout(r,0));
/** Prepara as originais em segundo plano; não cria modelos, WebGL ou requisições privadas. */
export function prepararArteOfflineWilddraw(){
 if(pronta)return Promise.resolve(true);
 if(pendente)return pendente;
 if(!navigator.onLine)return Promise.resolve(false);
 pendente=(async()=>{
  try{
   await Promise.all([arteOfflineWilddraw.imagem("parede-castelo-pedra-pequena.webp"),arteOfflineWilddraw.imagem("abertura-paisagem.svg")]);
   // O modo personalizado também é local, sem reserva da competição oficial.
   await import("./PainelDesafioPersonalizadoWilddraw");
   for(let i=0;i<arquivosBiomasOfflineWilddraw.length;i++){
    if(!navigator.onLine)return false;
    const a=arquivosBiomasOfflineWilddraw[i];
    await Promise.all([arteOfflineWilddraw.carregar(a+".glb"),arteOfflineWilddraw.imagem(a+".webp"),preCarregadoresBestiarioWilddraw[i]()]);
    await ceder();
   }
   pronta=true;return true;
  }catch{return false;}
  finally{pendente=undefined;}
 })();return pendente;
}