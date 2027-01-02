import { useSyncExternalStore } from "react";
import { assinarEntrada, entradaAtual } from "@/react-app/utils/games/entradaAtiva";
export function useEntradaAtiva(){return useSyncExternalStore(assinarEntrada,entradaAtual,()=>null);}
