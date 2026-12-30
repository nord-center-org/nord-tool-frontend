import type {PedidoWilddraw} from "../../components/games/jogos/limiar/eventosWilddraw.ts";
const MODOS=new Set(["expedicao","surto","selo","arena","objetivos"]);
/** Nunca converte tentativa competitiva em partida local. Treino já tem fluxo próprio. */
export function permitePartidaLocalOfflineWilddraw(p:PedidoWilddraw|undefined):p is PedidoWilddraw{
 return !!p&&MODOS.has(p.modo)&&!p.evento?.edicao&&!p.evento?.treinoEvento&&!p.treinoEvento;
}
