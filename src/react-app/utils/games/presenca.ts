import {vagaEspectadora,type DestinoEspectador} from "./espectador.ts";
export interface VagaComIdentidade {controle?:number;idRemoto?:number}
export const vagaRedeValida=(vaga:unknown): vaga is number=>Number.isInteger(vaga)&&Number(vaga)>=1&&Number(vaga)<=7;
export const identidadeValida=(id:unknown): id is number=>Number.isSafeInteger(id)&&Number(id)>0;
/** Não entrega dados da pessoa que ocupava anteriormente o mesmo índice. */
export function pertenceAVaga(v:VagaComIdentidade,conectados:ReadonlyMap<number,number>){
  return vagaRedeValida(v.controle)&&identidadeValida(v.idRemoto)&&conectados.get(v.controle)===v.idRemoto;
}
export function entradaDaIdentidade(vaga:number,conectados:ReadonlyMap<number,number>,elenco:ReadonlyMap<number,number>|null){
  const id=conectados.get(vaga);
  return vagaRedeValida(vaga)&&identidadeValida(id)&&(!elenco||elenco.get(vaga)===id);
}
export function mapaElenco(vagas:readonly VagaComIdentidade[]){
  const mapa=new Map<number,number>();const ambiguas=new Set<number>();
  for(const v of vagas){
    if(!vagaRedeValida(v.controle))continue;
    if(!identidadeValida(v.idRemoto)||mapa.has(v.controle)){ambiguas.add(v.controle);continue;}
    mapa.set(v.controle,v.idRemoto);
  }
  for(const v of ambiguas)mapa.delete(v);
  return mapa;
}

/** Vincula a entrega à identidade observada pelo host, fora do payload privado.
 * O servidor compara a conta da vaga (ou ordem/conexão do espectador).
 * Não envia para vaga desconhecida ou ambígua; Wilddraw usa seu contrato separado.
 */
export function enderecarMensagemSala<T extends {t:string;[chave:string]:unknown}>(m:T,conectados:ReadonlyMap<number,number>,espectadores:readonly DestinoEspectador[]):(T & {destinoUsuario?:number;destinoOrdem?:number;destinoConexao?:number})|null{
  if(m.t!=="para")return m;
  if(vagaRedeValida(m.vaga)){
    const id=conectados.get(m.vaga);
    return identidadeValida(id)?{...m,destinoUsuario:id}:null;
  }
  if(vagaEspectadora(m.vaga)){
    const candidatos=espectadores.filter(v=>v.vaga===m.vaga);
    if(candidatos.length!==1)return null;
    const [v]=candidatos;
    return Number.isSafeInteger(v.ordem)&&v.ordem>=0&&Number.isSafeInteger(v.conexao)&&v.conexao>0
      ?{...m,destinoOrdem:v.ordem,destinoConexao:v.conexao}:null;
  }
  return null;
}
