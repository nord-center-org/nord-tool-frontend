import {criarLimiar,passoLimiar,aplicarCartaLimiar,escolherRotaLimiar,especialEquipadoLimiar,type ModoLimiar,type BiomaLimiar} from "../../../../utils/games/limiar.ts";
import {ENTRADA_VAZIA,type Entrada} from "../../../../utils/games/bombas.ts";
import {type IdRotaObjetivoWilddraw} from "../../../../utils/games/rotaObjetivosWilddraw.ts";
import {CERCO_WILDDRAW,SENTINELA_WILDDRAW,type RegraEventoWilddraw} from "./eventosWilddraw.ts";
import {idPecaArmaWilddraw,armaFantasiaValida,type ArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
import {aplicarSnapshotEquipamentoWilddraw,snapshotDaAparenciaWilddraw} from "./atributosPermanentesWilddraw.ts";
import {type EspecialEquipamentoIdWilddraw} from "../../../../utils/games/especialEquipamentoWilddraw.ts";
export const MODOS_TREINO_WILDDRAW={
 campanha:{nome:"Campanha",modo:"expedicao",dica:"Explore a arena, aproxime-se para armas corporais. A troca as armas, B esquiva, A+B usa o especial."},
 cerco:{nome:"Cerco infinito",modo:"surto",evento:CERCO_WILDDRAW,dica:"Vale mudar de posição, enfrentar hordas e escolher poderes entre as ondas."},
 sentinela:{nome:"Sentinela",modo:"surto",evento:SENTINELA_WILDDRAW,dica:"Defenda a torre central. B ativa a guarda; os drops são atraídos automaticamente."},
 objetivos:{nome:"Objetivos",modo:"objetivos",dica:"Complete a missão indicada e escolha o próximo caminho quando aparecer."},
 relicario:{nome:"Relicário",modo:"selo",dica:"Pratique os selos, guardiões e provas variáveis."},
 arena:{nome:"Arena PvE",modo:"arena",dica:"Enfrente os adversários da arena; treino solo, sem classificação."},
 eventoSurto:{nome:"Eventos · sobrevivência",modo:"surto",evento:{id:"ensaio-surto",nome:"Treino de ondas",limite:4},dica:"Pratique as ondas com as regras fixas dos desafios, sem consumir tentativa oficial."},
 eventoSelo:{nome:"Eventos · selos",modo:"selo",evento:{id:"ensaio-selo",nome:"Treino de selos",limite:4},dica:"Pratique a captura de ecos e o selo sem consumir tentativa oficial."}
} satisfies Record<string,{nome:string;modo:ModoLimiar;dica:string;evento?:RegraEventoWilddraw}>;
export type ModoTreinoWilddraw=keyof typeof MODOS_TREINO_WILDDRAW;
export type OpcoesTreinoWilddraw={modo:ModoTreinoWilddraw;bioma:BiomaLimiar;arma:ArmaFantasiaWilddraw;reserva:ArmaFantasiaWilddraw;especial:EspecialEquipamentoIdWilddraw};
const AMULETOS={brotar:"forjado-jardim",vigilia:"forjado-eclipse",ruptura:"forjado-picos-vidro"} as const;
export const TREINO_WILDDRAW_PADRAO:OpcoesTreinoWilddraw={modo:"campanha",bioma:"jardim",arma:"arco",reserva:"espada-curta",especial:"brotar"};
/** Apenas estado efêmero do motor: sem conta, slot, conexão, ledger, ranking, descoberta ou tentativa. */
export function criarTreinoLivreWilddraw(o:OpcoesTreinoWilddraw,semente=4317){
 const m=MODOS_TREINO_WILDDRAW[o.modo],evento="evento" in m?m.evento:undefined,casual=o.modo==="campanha";
 const estado=criarLimiar({modo:m.modo,bioma:o.bioma,semente,sementeCombate:semente,terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true,fluxoV2:true,combateV3:true,impactoFlechaV1:casual?true:undefined,especialEquipamentoV1:casual?true:undefined,defesaTipadaV1:casual?true:undefined,raridadePoderV1:casual?true:undefined,evolucaoPoderV1:casual?true:undefined,limiteAtivosV1:casual?true:undefined,elementosCombateV1:casual?true:undefined,subchefesV1:casual?true:undefined,chefesFinaisV1:casual?true:undefined,objetivosCapituloV1:casual?true:undefined,balanceamentoModoV1:true,rotaObjetivosV2:o.modo==="objetivos"?true:undefined,relicarioProvasV1:o.modo==="relicario"?true:undefined,arenaDiaV1:o.modo==="arena"?0:undefined,cercoCenariosV1:o.modo==="cerco"?true:undefined,cercoMissoesV1:o.modo==="cerco"?true:undefined,sentinelaDefesaV1:o.modo==="sentinela"?true:undefined,evento,bots:[null]});
 const j=estado.jogadores[0];
 if(casual){const contexto={modo:m.modo,ranqueado:false,evento:false,combateV3:true,defesaTipadaV1:true};const aparencia={arco:idPecaArmaWilddraw(armaFantasiaValida(o.arma)?o.arma:"arco"),armaReserva:idPecaArmaWilddraw(armaFantasiaValida(o.reserva)?o.reserva:"espada-curta"),amuleto:AMULETOS[o.especial]};aplicarSnapshotEquipamentoWilddraw(j,snapshotDaAparenciaWilddraw(0,aparencia,contexto),contexto);}
 return {estado,
  avancar(entrada:Entrada=ENTRADA_VAZIA,especial=false){passoLimiar(estado,[entrada],especial?0:undefined);return estado.eventos.slice();},
  escolher(id:string){if(!estado.ofertas[0]?.cartas.includes(id))return false;return aplicarCartaLimiar(estado,j,id);},
  rota(id:IdRotaObjetivoWilddraw){if(!estado.rotaObjetivos?.escolha?.opcoes.some(x=>x===id))return false;return escolherRotaLimiar(estado,id,0);},
  resumo(){return {passo:estado.passo,vida:Math.ceil(j.hp),teto:j.teto,arma:j.armaV1??"arco",troca:!!j.armaTrocaV1,especial:especialEquipadoLimiar(estado,j),onda:estado.onda??estado.andar,fase:estado.fase,abates:j.abates,ofertas:estado.ofertas[0]?.cartas.slice()??[],indice:j.índice,rotas:estado.rotaObjetivos?.escolha?.opcoes.slice()??[],indiceRota:estado.rotaObjetivos?.escolha?.indice??0};}
 };
}
