export interface VagaComIdentidade {controle?:number;idRemoto?:number}
export const vagaRedeValida=(vaga:unknown): vaga is number=>Number.isInteger(vaga)&&Number(vaga)>=1&&Number(vaga)<=7;
export const identidadeValida=(id:unknown): id is number=>Number.isSafeInteger(id)&&Number(id)>0;
/** Não entrega dados da pessoa que ocupava anteriormente o mesmo índice. */
export function pertenceAVaga(v:VagaComIdentidade,conectados:ReadonlyMap<number,number>){
  return vagaRedeValida(v.controle)&&identidadeValida(v.idRemoto)&&conectados.get(v.controle)===v.idRemoto;
}
export function entradaDaIdentidade(vaga:number,conectados:ReadonlyMap<number,number>,elenco:ReadonlyMap<number,number>|null,origem?:unknown){
  const id=conectados.get(vaga);
  return vagaRedeValida(vaga)&&identidadeValida(id)&&(!elenco||elenco.get(vaga)===id)&&(origem===undefined||origem===id);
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

/** A pessoa de destino vem da vaga da partida, não da lista de conectados no momento do envio. */
export function pacoteParaVaga(v:VagaComIdentidade,conectados:ReadonlyMap<number,number>,d:unknown){
  return pertenceAVaga(v,conectados)?{t:"para",vaga:v.controle!,destinoUsuario:v.idRemoto!,d}:null;
}

/** Só o titular congelado numa partida pode receber a substituição temporária. */
export function botTemporarioDaVaga(v:VagaComIdentidade,elenco:ReadonlyMap<number,number>|null,conectados:ReadonlyMap<number,number>){
  return !!elenco&&pertenceAVaga(v,elenco)&&!pertenceAVaga(v,conectados);
}
