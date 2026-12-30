import { BESTIARIO_CRATERA } from "./bestiarioCratera.ts";
import { BESTIARIO_VALE } from "./bestiarioVale.ts";
import { BESTIARIO_POMAR } from "./bestiarioPomar.ts";
import { BESTIARIO_ESPELHOS } from "./bestiarioEspelhos.ts";
import { BESTIARIO_RECIFE } from "./bestiarioRecife.ts";
import { BESTIARIO_TROVAO } from "./bestiarioTrovao.ts";
import { BESTIARIO_BOSQUE } from "./bestiarioBosque.ts";
import { BESTIARIO_ESPOROS } from "./bestiarioEsporos.ts";
import { BESTIARIO_BIBLIOTECA } from "./bestiarioBiblioteca.ts";
import { BESTIARIO_JARDIM,type FichaBestiario } from "./bestiarioJardim.ts";
import { BESTIARIO_COBRE } from "./bestiarioCobre.ts";
import { BESTIARIO_CINZA } from "./bestiarioCinza.ts";
import { BESTIARIO_PICOS } from "./bestiarioPicos.ts";
import { BESTIARIO_FORJA } from "./bestiarioForja.ts";
import { BESTIARIO_SAL } from "./bestiarioSal.ts";
import { BESTIARIO_AMBAR } from "./bestiarioAmbar.ts";
import { BESTIARIO_COSTA } from "./bestiarioCosta.ts";
import { BESTIARIO_BREJO } from "./bestiarioBrejo.ts";
import { BESTIARIO_ECLIPSE } from "./bestiarioEclipse.ts";
import { BESTIARIO_GEADA } from "./bestiarioGeada.ts";
import { BIOMAS_WILDDRAW } from "./catalogoBiomasWilddraw.ts";
import type { Group } from "three";

export const FICHAS_BESTIARIO={jardim:BESTIARIO_JARDIM,geada:BESTIARIO_GEADA,eclipse:BESTIARIO_ECLIPSE,"brejo-sinos":BESTIARIO_BREJO,"costa-afundada":BESTIARIO_COSTA,"mina-ambar":BESTIARIO_AMBAR,"desfiladeiro-sal":BESTIARIO_SAL,"forja-submersa":BESTIARIO_FORJA,"picos-vidro":BESTIARIO_PICOS,"deserto-cinza":BESTIARIO_CINZA,"falesias-cobre":BESTIARIO_COBRE,"biblioteca-viva":BESTIARIO_BIBLIOTECA,"campo-esporos":BESTIARIO_ESPOROS,"bosque-invertido":BESTIARIO_BOSQUE,"bastilha-trovao":BESTIARIO_TROVAO,"recife-madreperola":BESTIARIO_RECIFE,"salao-espelhos":BESTIARIO_ESPELHOS,"pomar-celeste":BESTIARIO_POMAR,"vale-ossadas":BESTIARIO_VALE,"cratera-rubra":BESTIARIO_CRATERA} as const;
export type BiomaBestiario=keyof typeof FICHAS_BESTIARIO;
export const BIOMAS_BESTIARIO=BIOMAS_WILDDRAW.flatMap((b,i)=>b.id in FICHAS_BESTIARIO?
  [{id:b.id as BiomaBestiario,nome:b.nome,numero:i+1}]:[]);
export async function carregarModeloBestiario(bioma:BiomaBestiario,ficha:FichaBestiario):Promise<Group>{
  if(bioma==="jardim"){
    const registro=BESTIARIO_JARDIM.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioJardim.ts")).montarMobJardim(registro.id);
  }
  if(bioma==="geada"){
    const registro=BESTIARIO_GEADA.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioGeada.ts")).montarMobGeada(registro.id);
  }
  if(bioma==="eclipse"){
    const registro=BESTIARIO_ECLIPSE.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioEclipse.ts")).montarMobEclipse(registro.id);
  }
  if(bioma==="brejo-sinos"){
    const registro=BESTIARIO_BREJO.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioBrejo.ts")).montarMobBrejo(registro.id);
  }
  if(bioma==="costa-afundada"){
    const registro=BESTIARIO_COSTA.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioCosta.ts")).montarMobCosta(registro.id);
  }
  if(bioma==="mina-ambar"){
    const registro=BESTIARIO_AMBAR.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioAmbar.ts")).montarMobAmbar(registro.id);
  }
  if(bioma==="desfiladeiro-sal"){
    const registro=BESTIARIO_SAL.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioSal.ts")).montarMobSal(registro.id);
  }
  if(bioma==="forja-submersa"){
    const registro=BESTIARIO_FORJA.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioForja.ts")).montarMobForja(registro.id);
  }
  if(bioma==="picos-vidro"){
    const registro=BESTIARIO_PICOS.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioPicos.ts")).montarMobPicos(registro.id);
  }
  if(bioma==="deserto-cinza"){
    const registro=BESTIARIO_CINZA.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioCinza.ts")).montarMobCinza(registro.id);
  }
  if(bioma==="falesias-cobre"){
    const registro=BESTIARIO_COBRE.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioCobre.ts")).montarMobCobre(registro.id);
  }
  if(bioma==="biblioteca-viva"){
    const registro=BESTIARIO_BIBLIOTECA.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioBiblioteca.ts")).montarMobBiblioteca(registro.id);
  }
  if(bioma==="campo-esporos"){
    const registro=BESTIARIO_ESPOROS.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioEsporos.ts")).montarMobEsporos(registro.id);
  }
  if(bioma==="bosque-invertido"){
    const registro=BESTIARIO_BOSQUE.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioBosque.ts")).montarMobBosque(registro.id);
  }
  if(bioma==="bastilha-trovao"){
    const registro=BESTIARIO_TROVAO.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioTrovao.ts")).montarMobTrovao(registro.id);
  }
  if(bioma==="recife-madreperola"){
    const registro=BESTIARIO_RECIFE.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioRecife.ts")).montarMobRecife(registro.id);
  }
  if(bioma==="salao-espelhos"){
    const registro=BESTIARIO_ESPELHOS.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioEspelhos.ts")).montarMobEspelhos(registro.id);
  }
  if(bioma==="pomar-celeste"){
    const registro=BESTIARIO_POMAR.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioPomar.ts")).montarMobPomar(registro.id);
  }
  if(bioma==="vale-ossadas"){
    const registro=BESTIARIO_VALE.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioVale.ts")).montarMobVale(registro.id);
  }
  if(bioma==="cratera-rubra"){
    const registro=BESTIARIO_CRATERA.find(f=>f.id===ficha.id);
    if(registro)return (await import("./modeloBestiarioCratera.ts")).montarMobCratera(registro.id);
  }
  throw new Error("Modelo de criatura não encontrado no bioma.");
}

/** Carrega o código original dos 20 bestiários sem instanciar criaturas ou contextos WebGL. */
export const preCarregadoresBestiarioWilddraw=[
  ()=>import("./modeloBestiarioJardim.ts"),
  ()=>import("./modeloBestiarioGeada.ts"),
  ()=>import("./modeloBestiarioEclipse.ts"),
  ()=>import("./modeloBestiarioBrejo.ts"),
  ()=>import("./modeloBestiarioCosta.ts"),
  ()=>import("./modeloBestiarioAmbar.ts"),
  ()=>import("./modeloBestiarioSal.ts"),
  ()=>import("./modeloBestiarioForja.ts"),
  ()=>import("./modeloBestiarioPicos.ts"),
  ()=>import("./modeloBestiarioCinza.ts"),
  ()=>import("./modeloBestiarioCobre.ts"),
  ()=>import("./modeloBestiarioBiblioteca.ts"),
  ()=>import("./modeloBestiarioEsporos.ts"),
  ()=>import("./modeloBestiarioBosque.ts"),
  ()=>import("./modeloBestiarioTrovao.ts"),
  ()=>import("./modeloBestiarioRecife.ts"),
  ()=>import("./modeloBestiarioEspelhos.ts"),
  ()=>import("./modeloBestiarioPomar.ts"),
  ()=>import("./modeloBestiarioVale.ts"),
  ()=>import("./modeloBestiarioCratera.ts"),
] as const;
