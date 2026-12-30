import {apiFetch} from "./apiClient";
export type ConviteHubWilddraw={id:string;anfitriao:string;expiraEm:string};
export type CaixaAvisosWilddraw={habilitado:boolean;codigoReceber:string|null;expiraEm:string|null;avisos:ConviteHubWilddraw[]};
const base="/games/salas/avisos-wilddraw";
const dados=(method:string,body:unknown):RequestInit=>({method,cache:"no-store",body:JSON.stringify(body)});
export const avisosWilddrawService={
 consultar:(signal?:AbortSignal)=>apiFetch<CaixaAvisosWilddraw>(base,{signal,cache:"no-store"}),
 preferencia:(habilitado:boolean)=>apiFetch<CaixaAvisosWilddraw>(base,dados("PUT",{habilitado})),
 enviar:(sala:string,destino:string)=>apiFetch<{enviado:boolean}>(`/games/salas/${encodeURIComponent(sala)}/avisos-wilddraw`,dados("POST",{destino})),
 aceitar:(id:string)=>apiFetch<{codigo:string;convite:string|null}>(base+"/"+encodeURIComponent(id)+"/aceitar",dados("POST",{})),
 dispensar:(id:string)=>apiFetch<CaixaAvisosWilddraw>(base+"/"+encodeURIComponent(id),{method:"DELETE",cache:"no-store"}),
};
