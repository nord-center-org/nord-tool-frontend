import type {AtributosEquipamento,EquipamentoVisualWilddraw} from "./tiposEquipamentoWilddraw.ts";
import type {VisualAprimoramentosWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
export type BonusEquipamentoWilddraw={vida:number;arma:number;passo:number;critico:number;esquiva:number;reducao:number;resistencia:number;familiar:number};
export type ContextoEquipamentoWilddraw={modo:string;ranqueado:boolean;evento:boolean;combateV3:boolean;defesaTipadaV1?:boolean;equilibrioLivreV1?:boolean};
export type SnapshotEquipamentoWilddraw={v:1;vaga:number;bonus:BonusEquipamentoWilddraw;bonusPrincipal?:BonusEquipamentoWilddraw;bonusReserva?:BonusEquipamentoWilddraw;aparencia:EquipamentoVisualWilddraw;aprimoramentos?:VisualAprimoramentosWilddraw};
const CAPS={vida:40,arma:.35,passo:.18,critico:.12,esquiva:.12,reducao:.25,resistencia:.18,familiar:.30} as const;
/** In fresh casual campaigns the catalog and earned progression bound the real totals. Only simulation/probability ceilings remain. */
const LIMITES_TECNICOS={vida:Infinity,arma:Infinity,passo:1,critico:.95,esquiva:.40,reducao:.95,resistencia:.95,familiar:Infinity} as const;
export const limites=(livre=false)=>livre?LIMITES_TECNICOS:CAPS;
export const zero:BonusEquipamentoWilddraw={vida:0,arma:0,passo:0,critico:0,esquiva:0,reducao:0,resistencia:0,familiar:0};
export const limitar=(n:unknown,max:number)=>typeof n==="number"&&Number.isFinite(n)?Math.max(0,Math.min(max,n)):0;
export function bonusDosAtributosWilddraw(a:AtributosEquipamento,livre=false):BonusEquipamentoWilddraw{const cap=limites(livre);
  return {
    vida:limitar(a.vida,cap.vida),arma:limitar((a.dano??0)/100,cap.arma),
    passo:limitar((a.velocidade??0)/100,cap.passo),critico:limitar((a.critico??0)/100,cap.critico),
    esquiva:limitar((a.esquiva??0)/100,cap.esquiva),reducao:limitar((a.defesa??0)/100,cap.reducao),
    resistencia:limitar((a.resistencia??0)/100,cap.resistencia),familiar:limitar((a.familiar??0)/100,cap.familiar),
  };
}
