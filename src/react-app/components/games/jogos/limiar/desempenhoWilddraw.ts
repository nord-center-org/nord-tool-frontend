export type PerfilDesempenhoWilddraw="economico"|"equilibrado"|"alto";
export type NivelDesempenhoWilddraw=0|1|2;
export type PreferenciasDesempenhoWilddraw={perfil:PerfilDesempenhoWilddraw;adaptar:boolean};
export const DESEMPENHO_WILDDRAW_PADRAO:PreferenciasDesempenhoWilddraw={perfil:"equilibrado",adaptar:true};
export function normalizarDesempenhoWilddraw(v:unknown):PreferenciasDesempenhoWilddraw{
 const p=v&&typeof v==="object"?v as Partial<PreferenciasDesempenhoWilddraw>:{};
 return {perfil:p.perfil==="economico"||p.perfil==="alto"?p.perfil:"equilibrado",adaptar:p.adaptar!==false};
}
export const NIVEL_PERFIL_WILDDRAW:Record<PerfilDesempenhoWilddraw,NivelDesempenhoWilddraw>={economico:0,equilibrado:1,alto:2};
const LIMITES=[{dpr:1,pixels:650_000,vfx:2,clima:10},{dpr:1.45,pixels:1_130_000,vfx:0,clima:22},{dpr:1.7,pixels:1_600_000,vfx:0,clima:28}] as const;
export function limitesDesempenhoWilddraw(n:NivelDesempenhoWilddraw){return LIMITES[n];}
export function resolucaoDesempenhoWilddraw(n:NivelDesempenhoWilddraw,w:number,h:number,dpr:number){const l=LIMITES[n];return Math.min(l.dpr,Math.max(.1,dpr||1),Math.sqrt(l.pixels/Math.max(1,w*h)));}
/** Somente apresentação. Janelas de um segundo, duas lentas para baixar e quatro rápidas para recuperar.
 * Sem alterar passos, entradas, RNG, câmera ou HUD; nunca ultrapassa a qualidade escolhida. */
export function criarGovernadorDesempenhoWilddraw(inicial:PreferenciasDesempenhoWilddraw=DESEMPENHO_WILDDRAW_PADRAO){
 let p=normalizarDesempenhoWilddraw(inicial),nivel=NIVEL_PERFIL_WILDDRAW[p.perfil],tempo=0,custo=0,n=0,lentas=0,rapidas=0,fps=0,ms=0;
 const limpar=()=>{tempo=custo=n=lentas=rapidas=0;};
 return {get nivel(){return nivel;},get fps(){return fps;},get custoMs(){return ms;},get preferencias(){return p;},
  configurar(v:PreferenciasDesempenhoWilddraw){const a=normalizarDesempenhoWilddraw(v);if(a.perfil===p.perfil&&a.adaptar===p.adaptar)return;p=a;nivel=NIVEL_PERFIL_WILDDRAW[p.perfil];limpar();},
  interromper(){limpar();},
  amostrar(intervaloMs:number,custoMs:number){if(!p.adaptar||!Number.isFinite(intervaloMs)||intervaloMs<=0||intervaloMs>250||!Number.isFinite(custoMs)||custoMs<0){limpar();return false;}
   tempo+=intervaloMs;custo+=Math.min(150,custoMs);n++;if(tempo<1000)return false;
   const intervalo=tempo/n;ms=custo/n;fps=1000/intervalo;tempo=custo=n=0;
   const lento=intervalo>(nivel===2?27:39)||ms>(nivel===2?20:30),rapido=intervalo<22&&ms<12;
   lentas=lento?lentas+1:0;rapidas=rapido?rapidas+1:0;
   if(lentas>=2&&nivel>0){nivel=(nivel-1) as NivelDesempenhoWilddraw;limpar();return true;}
   if(rapidas>=4&&nivel<NIVEL_PERFIL_WILDDRAW[p.perfil]){nivel=(nivel+1) as NivelDesempenhoWilddraw;limpar();return true;}
   return false;
  }
 };
}
