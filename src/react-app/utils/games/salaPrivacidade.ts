import {conviteSalaValido,linkDoControle,lerConviteSala,normalizarCodigo} from "./sala.ts";
export type PrivacidadeSalaNativa={suportada:boolean;privada:boolean;convite:string|null;expiraEm:string|null};
export function lerPrivacidadeSalaNativa(v:unknown):PrivacidadeSalaNativa|null{
 if(!v||typeof v!=="object")return null;
 const x=v as Record<string,unknown>;
 if(typeof x.suportada!=="boolean"||typeof x.privada!=="boolean")return null;
 if(!x.suportada&&x.privada||!x.privada&&(x.convite!==null||x.expiraEm!==null))return null;
 if(x.privada&&!(x.convite===null&&x.expiraEm===null)&&!(conviteSalaValido(x.convite)&&typeof x.expiraEm==="string"&&Number.isFinite(Date.parse(x.expiraEm))))return null;
 return {suportada:x.suportada,privada:x.privada,convite:x.convite as string|null,expiraEm:x.expiraEm as string|null};
}
/** Falha fechada: sem confirmação de visibilidade nunca exibe QR público. */
export function linkSalaConfirmada(origem:string,codigo:string,dados:PrivacidadeSalaNativa|null,agora:number):string|null{
 if(!dados)return null;
 if(!dados.privada)return linkDoControle(origem,codigo);
 if(!dados.expiraEm||!dados.convite||Date.parse(dados.expiraEm)<=agora)return null;
 return linkDoControle(origem,codigo,dados.convite);
}
type SalaBusca={codigo:string;jogo:string;anfitriaoNome?:string};
const limpo=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
export function buscarSalasNativas<T extends SalaBusca>(salas:readonly T[],catalogo:readonly {id:string;nome:string}[],busca:string,jogo?:string):T[]{
 const q=limpo(busca.slice(0,80));
 return salas.filter(s=>(!jogo||jogo===s.jogo)&&catalogo.some(j=>j.id===s.jogo)&&(!q||[s.codigo,s.anfitriaoNome??"",catalogo.find(j=>j.id===s.jogo)?.nome??""].some(v=>limpo(v).includes(q))));
}

/** O convite atravessa o login apenas como fragmento da rota local de controle.
 * Nunca serialize o segredo no parâmetro voltar, em armazenamento ou no GET. */
export function fragmentoConviteParaDestino(destino:string,hash:string):string{
 const token=lerConviteSala(hash);
 if(!token||!destino.startsWith("/gestao/games/controle?")||destino.includes("#"))return "";
 try{
  const url=new URL(destino,"https://local.invalid");
  const sala=url.searchParams.get("sala")??"";
  if(url.pathname!=="/gestao/games/controle"||[...url.searchParams].length!==1||sala.length!==4||normalizarCodigo(sala)!==sala)return "";
  return "#convite="+token;
 }catch{return "";}
}
/** Registro transitório da sala Wilddraw do host neste navegador. Só a instância
 * ClienteSala que recebeu a confirmação pode publicá-la e revogá-la. */
export class SalaAnfitriaoWilddraw {
 private dono:symbol|null=null;
 private codigo:string|null=null;
 private ouvintes=new Set<()=>void>();
 ler=()=>this.codigo;
 assinar=(fn:()=>void)=>{this.ouvintes.add(fn);return ()=>{this.ouvintes.delete(fn);};};
 confirmar(dono:symbol,codigo:string){
  if(codigo.length!==4||normalizarCodigo(codigo)!==codigo)return;
  this.dono=dono;if(this.codigo===codigo)return;this.codigo=codigo;this.ouvintes.forEach(fn=>fn());
 }
 liberar(dono:symbol){
  if(this.dono!==dono)return;this.dono=null;this.codigo=null;this.ouvintes.forEach(fn=>fn());
 }
}
export const salaAnfitriaoWilddraw=new SalaAnfitriaoWilddraw();