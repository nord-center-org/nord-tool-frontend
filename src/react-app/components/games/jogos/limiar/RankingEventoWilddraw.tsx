import { Trophy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { wilddrawEventosService, type RankingWilddraw } from "@/react-app/services/wilddrawEventosService";

const ROTULO_RARIDADE:Record<string,string>={lendaria:"Lendária",epica:"Épica",rara:"Rara",incomum:"Incomum",comum:"Comum"};
const rotulo=(raridade:string)=>ROTULO_RARIDADE[raridade]??raridade;

export default function RankingEventoWilddraw({edicao,nome,fechar}:{edicao:string;nome:string;fechar:()=>void}){
  const dialogo=useRef<HTMLDialogElement>(null);
  const [busca,setBusca]=useState(0);
  const [estado,setEstado]=useState<{dados:RankingWilddraw|null;erro:boolean}>({dados:null,erro:false});
  useEffect(()=>{
    const ctrl=new AbortController();
    void wilddrawEventosService.ranking(edicao,ctrl.signal).then(dados=>{
      if(!ctrl.signal.aborted)setEstado({dados,erro:!dados});
    }).catch(()=>{if(!ctrl.signal.aborted)setEstado({dados:null,erro:true});});
    return ()=>ctrl.abort();
  },[edicao,busca]);
  useEffect(()=>{ dialogo.current?.showModal(); },[]);
  const {dados,erro}=estado;
  return <dialog ref={dialogo} className="aq-ranking" aria-labelledby="aq-ranking-titulo" onCancel={fechar}>
    <header>
      <div><small><Trophy size={16} aria-hidden/> Ranking do evento</small><h2 id="aq-ranking-titulo">{nome}</h2></div>
      <button type="button" className="aq-ranking-fechar" onClick={fechar} aria-label="Fechar ranking"><X aria-hidden/></button>
    </header>
    {erro?<div role="status"><p>Não foi possível consultar o ranking agora.</p><button type="button" onClick={()=>{setEstado({dados:null,erro:false});setBusca(n=>n+1);}}>Tentar novamente</button></div>:
      !dados?<p role="status">Consultando o ranking…</p>:<>
      <p>Uma tentativa por dia. Só a melhor pontuação de cada jogador entra no ranking.</p>
      {dados.jaJogou&&<p>Você já usou sua tentativa de hoje.</p>}
      {dados.ranking.length>0?<ol className="aq-podium" aria-label="Classificação">{dados.ranking.map(r=><li key={r.posicao}>
        <span>{r.posicao}º</span><strong>{r.nome}</strong><span>{r.pontuacao.toLocaleString("pt-BR")} pts</span></li>)}</ol>:<p>Nenhuma pontuação registrada nesta edição.</p>}
      <h3>Prêmios ao fim do evento</h3>
      <ol className="aq-podium">{dados.premios.map(r=><li key={r.posicao}><span>{r.posicao}º</span><strong>{r.nome}</strong><span>{rotulo(r.raridade)}</span></li>)}</ol>
      {dados.meusPremios.length>0&&<><h3>Seus prêmios</h3><ul>{dados.meusPremios.map((r,i)=><li key={r.id+i}>{r.nome} · {rotulo(r.raridade)}</li>)}</ul></>}
    </>}
  </dialog>;
}
