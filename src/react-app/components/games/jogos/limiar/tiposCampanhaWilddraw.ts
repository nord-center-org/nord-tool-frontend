import type {BiomaLimiar as Bioma} from "./catalogoBiomasWilddraw.ts";
export type CapituloWilddraw={raiz:number;capitulo:number;bioma:Bioma;qualidadeCampoV2?:true;objetivosBiomaV1?:true;ondasTaticasV1?:true;arcoNarrativoV1?:true};
export type ModoLimiar = "expedicao" | "surto" | "selo" | "arena" | "objetivos";
