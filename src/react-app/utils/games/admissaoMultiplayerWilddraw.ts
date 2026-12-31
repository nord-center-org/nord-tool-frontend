/**
 * Contrato da futura admissão cooperativa. O servidor identifica cada ocupante por
 * vínculo opaco, único na instância da sala. Código e número da vaga não são identidade.
 * Não concede acesso, não autentica bilhetes e não modifica o motor.
 */
export const MAX_COOP_WILDDRAW=8;
export type VagaRedeWilddraw={vaga:number;vinculo:string;conectado:boolean};
export type ListaRedeWilddraw={instancia:string;revisao:number;vagas:readonly VagaRedeWilddraw[];retirados?:readonly string[]};
export type LugarCoopWilddraw=
 | {tipo:"local"|"bot"}
 | {tipo:"remoto";vaga:number;vinculo:string;conectado:boolean;retirado?:true};
export type AdmissaoCoopWilddraw={
 instancia:string;revisao:number;corte:number;
 lugares:readonly LugarCoopWilddraw[];
 pendentes:readonly VagaRedeWilddraw[];
};
export type AcaoAdmissaoWilddraw=
 | {tipo:"admitir";indice:number;vaga:number;vinculo:string}
 | {tipo:"substituir";indice:number;vaga:number;vinculo:string;anterior:string};

/** Identificadores opacos do servidor, não nomes, tokens de login ou IDs pessoais. */
const identificador=(v:unknown):v is string=>typeof v==="string"&&/^[A-Za-z0-9_-]{12,100}$/.test(v);
const inteiro=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
export function validarListaRedeWilddraw(v:unknown):v is ListaRedeWilddraw {
 if(!v||typeof v!=="object")return false;
 const l=v as Partial<ListaRedeWilddraw>;
 if(!identificador(l.instancia)||!inteiro(l.revisao,0,Number.MAX_SAFE_INTEGER)||!Array.isArray(l.vagas)||l.vagas.length>7)return false;
 const ids=new Set<string>(),numeros=new Set<number>();
 for(const j of l.vagas){if(!j||!inteiro(j.vaga,1,7)||!identificador(j.vinculo)||typeof j.conectado!=="boolean"||ids.has(j.vinculo)||numeros.has(j.vaga))return false;ids.add(j.vinculo);numeros.add(j.vaga);}
 if(l.retirados!==undefined){
   if(!Array.isArray(l.retirados)||l.retirados.length>7||new Set(l.retirados).size!==l.retirados.length)return false;
   if(l.retirados.some(id=>!identificador(id)||ids.has(id)))return false;
 }
 return true;
}
export function criarAdmissaoCoopWilddraw(instancia:string,elenco:readonly LugarCoopWilddraw[]):AdmissaoCoopWilddraw {
 if(!identificador(instancia)||!elenco.length||elenco.length>MAX_COOP_WILDDRAW)throw Error("Elenco cooperativo inválido");
 const ids=new Set<string>(),vagas=new Set<number>();
 for(const a of elenco){if(a.tipo==="remoto"){if(!identificador(a.vinculo)||!inteiro(a.vaga,1,7)||ids.has(a.vinculo)||vagas.has(a.vaga))throw Error("Vaga remota duplicada ou inválida");ids.add(a.vinculo);vagas.add(a.vaga);}}
 return {instancia,revisao:-1,corte:-1,lugares:elenco.map(v=>({...v})),pendentes:[]};
}
/** Queda e retorno só alteram controle; nenhum personagem, HP, XP ou posição é recriado. */
export function atualizarAdmissaoCoopWilddraw(e:AdmissaoCoopWilddraw,l:unknown):AdmissaoCoopWilddraw{
 if(!validarListaRedeWilddraw(l)||l.instancia!==e.instancia||l.revisao<=e.revisao)return e;
 const porVinculo=new Map(l.vagas.map(v=>[v.vinculo,v]));
 const retirados=new Set(l.retirados??[]);
 const lugares=e.lugares.map(v=>{
   if(v.tipo!=="remoto")return v;
   // Um vínculo removido explicitamente pelo servidor jamais volta por mensagem atrasada.
   const retirado=v.retirado||retirados.has(v.vinculo);
   const atual=porVinculo.get(v.vinculo);
   return {...v,conectado:!retirado&&atual?.vaga===v.vaga&&atual.conectado===true,...(retirado?{retirado:true as const}:{})};
 });
 const reconhecidos=new Set(lugares.flatMap(v=>v.tipo==="remoto"?[v.vinculo]:[]));
 // Novos jogadores permanecem isolados até uma transição AUTORITATIVA assegurada pelo motor.
 const pendentes=l.vagas.filter(v=>v.conectado&&!reconhecidos.has(v.vinculo)).map(v=>({...v})).sort((a,b)=>a.vaga-b.vaga);
 return {...e,revisao:l.revisao,lugares,pendentes};
}
/**
 * Chamado ANTES de nascer a onda ou fase seguinte, nunca no meio de uma oferta de XP.
 * Corte é geração monotônica do host/motor, não número recebido do celular.
 * Substituição exige vínculo explicitamente retirado; o motor cria jogador do zero,
 * sem herdar cartas, recompensas, ações, posição ou saldo do ocupante anterior.
 */
export function admitirPendentesCoopWilddraw(e:AdmissaoCoopWilddraw,corte:number,janelaSegura:boolean):{estado:AdmissaoCoopWilddraw;acoes:readonly AcaoAdmissaoWilddraw[]}{
 if(!janelaSegura||!inteiro(corte,0,Number.MAX_SAFE_INTEGER)||corte<=e.corte)return {estado:e,acoes:[]};
 const lugares=[...e.lugares],pendentes:VagaRedeWilddraw[]=[],acoes:AcaoAdmissaoWilddraw[]=[];
 for(const p of e.pendentes){
   // Mesmo número de sala ocupado por outra conexão não é autorização para tomar o personagem.
   if(lugares.some(v=>v.tipo==="remoto"&&v.vaga===p.vaga&&!v.retirado)){pendentes.push(p);continue;}
   let i=lugares.findIndex(v=>v.tipo==="remoto"&&v.retirado);
   const n={tipo:"remoto" as const,...p};
   if(i>=0){const anterior=lugares[i];if(anterior.tipo!=="remoto")continue;lugares[i]=n;acoes.push({tipo:"substituir",indice:i,vaga:p.vaga,vinculo:p.vinculo,anterior:anterior.vinculo});}
   else if(lugares.length<MAX_COOP_WILDDRAW){i=lugares.length;lugares.push(n);acoes.push({tipo:"admitir",indice:i,vaga:p.vaga,vinculo:p.vinculo});}
   else pendentes.push(p);
 }
 return {estado:{...e,corte,lugares,pendentes},acoes};
}
export function controleCoopWilddraw(estado:AdmissaoCoopWilddraw,indice:number):"humano"|"bot"|"bot-temporario"|"aguarda-retirada"|"ausente"{
 const v=estado.lugares[indice];
 if(!v)return "ausente";
 if(v.tipo==="local")return "humano";
 if(v.tipo==="bot")return "bot";
 if(v.tipo==="remoto"){if(v.retirado)return "aguarda-retirada";return v.conectado?"humano":"bot-temporario";}
 return "ausente";
}
/** Ingresso do mesmo vínculo em outro canal volta à vaga; outro vínculo recebe zero autoridade. */
export function indiceRemotoWilddraw(estado:AdmissaoCoopWilddraw,vaga:number,vinculo:string):number|undefined{
 const i=estado.lugares.findIndex(v=>v.tipo==="remoto"&&v.conectado&&!v.retirado&&v.vaga===vaga&&v.vinculo===vinculo);
 return i>=0?i:undefined;
}
