import type { Dificuldade, Entrada, Jogador } from "./bombas.ts";
import { identidadeValida, vagaRedeValida, type VagaComIdentidade } from "./presenca.ts";
interface VagaPiloto extends VagaComIdentidade { bot:Dificuldade|null; reserva?:boolean }
/** Muda a estratégia de entrada, não a entidade nem sua identidade de rede. */
export function aplicarBotTemporarioBombas(jogadores:Jogador[],vagas:readonly VagaPiloto[],entradas:readonly Entrada[],ausente?: (indice:number)=>boolean){
  if(!ausente)return;
  jogadores.forEach((j,i)=>{
    const v=vagas[i];
    if(!v||v.bot!==null||v.reserva||!vagaRedeValida(v.controle)||!identidadeValida(v.idRemoto))return;
    const proximo=ausente(i)?"facil":null;
    if(j.bot===proximo)return;
    j.bot=proximo;
    if(proximo===null){j.aAnterior=entradas[i]?.a??false;j.bAnterior=entradas[i]?.b??false;}
  });
}
