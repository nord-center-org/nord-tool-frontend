import {useCallback,useEffect,useRef,useState} from "react";
import {FavoritosConta,lerFavoritosConta} from "../utils/games/favoritosConta";
import {armazenamentoJogos} from "../utils/games/preferenciasJogos";
import {lerSessao} from "../utils/sessao";
import {gamesService} from "../services/GamesService";

function contaAtiva(dono:string){
  try{return !!dono&&String(lerSessao(sessionStorage)?.usuario?.id??"")===dono;}catch{return false;}
}
export function useFavoritosGames(dono:string){
  const [vis,setVis]=useState(()=>({dono,ids:new Set(lerFavoritosConta(armazenamentoJogos(),dono).ids)}));
  const atual=useRef<FavoritosConta|null>(null);
  const favoritos=vis.dono===dono?vis.ids:new Set(lerFavoritosConta(armazenamentoJogos(),dono).ids);
  useEffect(()=>{
    const c=new FavoritosConta(dono,armazenamentoJogos(),{
      ativo:()=>contaAtiva(dono),
      buscar:signal=>gamesService.favoritos(signal),
      salvar:(ids,signal)=>gamesService.salvarFavoritos(ids,signal),
      publicar:ids=>setVis({dono,ids}),
    });
    atual.current=c;
    const sincronizar=()=>{void c.sincronizar();};
    sincronizar(); window.addEventListener("online",sincronizar);
    return()=>{c.fechar();window.removeEventListener("online",sincronizar);if(atual.current===c)atual.current=null;};
  },[dono]);
  const alternarFavorito=useCallback((id:string)=>{if(atual.current?.dono===dono)atual.current.alternar(id);},[dono]);
  return {favoritos,alternarFavorito};
}
