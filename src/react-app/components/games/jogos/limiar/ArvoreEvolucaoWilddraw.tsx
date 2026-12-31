import {perfilClasseWilddraw} from "./classesHibridasWilddraw";
import {useEffect,useRef,useState} from "react";
import {consultarRedistribuicaoWilddraw,adquirirEvolucaoProtegidaWilddraw,EVENTO_EVOLUCAO_WILDDRAW} from "./redistribuicaoWilddraw";
import {EVENTO_REFORCOS_WILDDRAW} from "./reforcosWilddraw";
import ServicoMentorWilddraw from "./ServicoMentorWilddraw";
import {CAMINHOS_EVOLUCAO_WILDDRAW,NOS_EVOLUCAO_WILDDRAW,LIMITE_PONTOS_EVOLUCAO,motivoEvolucaoWilddraw} from "./evolucaoPermanenteWilddraw";
import {Target,Shield,Sparkles,Bird} from "lucide-react";
import "./ArvoreEvolucaoWilddraw.css";
const icones=[Target,Shield,Sparkles,Bird];
const formato=(atributo:string,n:number)=>atributo==="vida"?("+"+n):("+"+Number((100*n).toFixed(1))+"%");
export default function ArvoreEvolucaoWilddraw({conta}:{conta?:number}){
  // Releitura do armazenamento a cada transação; ponto jamais depende de contador da UI.
  const [revisao,setRevisao]=useState(0),[mensagem,setMensagem]=useState("");
  void revisao;
  const [ocupado,setOcupado]=useState(false),trava=useRef(false),dono=useRef(conta);dono.current=conta;
  const consulta=consultarRedistribuicaoWilddraw(conta),e=consulta.estado,classe=perfilClasseWilddraw(e);
  const lock=typeof globalThis.navigator?.locks?.request==="function";
  const refresh=()=>setRevisao(v=>v+1);
  useEffect(()=>{const atualizar=()=>setRevisao(v=>v+1);const eventos=["storage",EVENTO_EVOLUCAO_WILDDRAW,EVENTO_REFORCOS_WILDDRAW];for(const ev of eventos)window.addEventListener(ev,atualizar);return()=>{for(const ev of eventos)window.removeEventListener(ev,atualizar);};},[]);
  useEffect(()=>{setMensagem("");},[conta]);
  async function investir(id:string,nome:string,grau:number){
    if(!conta||!lock||!consulta.ok||trava.current)return;
    const atual=conta;trava.current=true;setOcupado(true);
    try{const r=await adquirirEvolucaoProtegidaWilddraw(atual,id,grau,consulta.epoch);refresh();if(dono.current!==atual)return;setMensagem(r==="adquirido"?nome+" alcançou grau "+grau+".":r==="ja-adquirido"?"Grau já adquirido.":r==="conflito"?"A evolução mudou em outra sessão. Confira seus pontos.":"Não foi possível investir o ponto.");}
    catch{if(dono.current===atual)setMensagem("Serviço de proteção indisponível. Confira os pontos antes de tentar de novo.");}
    finally{trava.current=false;setOcupado(false);}
  }
  return <section className="wd-arvore" aria-label="Árvore permanente">
    <header className="wd-arvore-resumo"><div><small>Caminhos do Véu</small><h2>Árvore de especializações</h2><p>Misture livremente quatro caminhos. Cada capítulo concluído rende 1 ponto (até {LIMITE_PONTOS_EVOLUCAO}).</p></div><div className="wd-arvore-pontos"><strong>{e.restantes}</strong><span>Pontos livres de {e.pontos}</span><meter min={0} max={LIMITE_PONTOS_EVOLUCAO} value={e.pontos}/></div></header>
    <aside className="wd-arvore-nota" aria-live="polite"><strong data-classe-hibrida={classe.id}>Classe atual: {classe.nome}</strong><p>{classe.caminhos.length?classe.caminhos.map(c=>`${c.nome} · ${c.pontos} pts`).join(" | "):"Invista pontos para revelar sua especialização."}</p><p>Misture caminhos e redistribua com o mentor; nenhuma arma fica bloqueada pela classe.</p></aside>
    <aside className="wd-arvore-nota">Progressão local. Bônus se somam aos equipamentos na próxima campanha; não alteram ranking nem carteira. Familiares permanentes também possuem equipamento próprio.</aside>
    <ServicoMentorWilddraw conta={conta} consulta={consulta} aoAlterar={refresh}/>
    <div className="wd-arvore-caminhos">{CAMINHOS_EVOLUCAO_WILDDRAW.map(([id,titulo,descricao],i)=>{
      const Icon=icones[i];
      return <article className={"wd-arvore-caminho wd-arvore-"+id} key={id}><header><Icon aria-hidden="true"/><div><h3>{titulo}</h3><p>{descricao}</p></div></header>
      {NOS_EVOLUCAO_WILDDRAW.filter(n=>n.caminho===id).map(n=>{
        const grau=e.graus[n.id]??0, motivo=motivoEvolucaoWilddraw(e,n.id,grau+1);
        return <div className="wd-arvore-no" key={n.id}><div><strong>{n.nome}</strong><small>{n.descricao}: {formato(n.atributo,n.porGrau)} por grau</small></div><div className="wd-arvore-graus" aria-label={"Grau "+grau+" de 3"}>{[1,2,3].map(g=><i key={g} className={g<=grau?"ativo":""}/>)}</div><button type="button" disabled={grau===3||!!motivo||ocupado||!lock||!consulta.ok} title={grau===3?"Dominado":motivo??"Investir um ponto"} onClick={()=>void investir(n.id,n.nome,grau+1)}>{grau===3?"Dominado":motivo??"Investir 1 ponto"}</button></div>;
      })}</article>;
    })}</div>
    <p className="wd-arvore-status" role="status">{mensagem}</p>
  </section>;
}
