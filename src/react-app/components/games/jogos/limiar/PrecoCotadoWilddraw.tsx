import {Coins,Gem,Tag,ShieldCheck} from "lucide-react";
import {formatarSaldoWilddraw} from "./saldoWilddraw";
import type {CotacaoWilddraw} from "./cotacoesWilddraw";
import "./PrecoCotadoWilddraw.css";
export const nomeTierCotacaoWilddraw=(tier:number)=>["Desconhecido","Conhecido","Aliado","Honrado"][tier]??"Desconhecido";
export const nomeEspecialCotacaoWilddraw=(especial?:string)=>especial?.startsWith("diaria:")?"Oferta especial do dia":especial?"Oferta da edição oficial":"";
export {mesmaCotacaoWilddraw} from "./cotacoesWilddraw";
export function PrecoCotadoWilddraw({cotacao,compacto=false,base,moeda="moedas"}:{cotacao?:CotacaoWilddraw;compacto?:boolean;base?:number;moeda?:"moedas"|"diamantes"}){
 if(!cotacao){const Icon=moeda==="diamantes"?Gem:Coins;return <div className={"wd-preco-cotado"+(compacto?" compacto":"")} data-moeda={moeda}><div className="wd-preco-valores"><Icon aria-hidden/><b>{base===undefined?"–":formatarSaldoWilddraw(base)}</b>{!compacto&&<span>{moeda}</span>}</div>{!compacto&&<small>Preço-base. Entre na conta para cotar a compra.</small>}</div>;}
 const Icon=cotacao.moeda==="diamantes"?Gem:Coins,economia=cotacao.base-cotacao.final;
 return <div className={"wd-preco-cotado"+(compacto?" compacto":"")} data-moeda={cotacao.moeda} aria-label={"Preço final "+cotacao.final+" "+cotacao.moeda}>
  <div className="wd-preco-valores"><Icon aria-hidden/>{economia>0&&<del title="Preço-base">{formatarSaldoWilddraw(cotacao.base)}</del>}<b>{formatarSaldoWilddraw(cotacao.final)}</b>{!compacto&&<span>{cotacao.moeda}</span>}{economia>0&&<small className="wd-preco-desconto" title="Percentual nominal; preço inteiro arredondado">Até −{cotacao.percentual}%</small>}</div>
  {!compacto&&<><small>Preço-base: {formatarSaldoWilddraw(cotacao.base)} {cotacao.moeda}{economia>0?" · Economiza "+formatarSaldoWilddraw(economia):cotacao.percentual>0?" · Sem redução em unidades inteiras":""}</small><div className="wd-preco-causas"><span><ShieldCheck aria-hidden/>Reputação: {nomeTierCotacaoWilddraw(cotacao.tier)}</span>{cotacao.especial&&<span><Tag aria-hidden/>{nomeEspecialCotacaoWilddraw(cotacao.especial)}</span>}</div><small>Válida em {cotacao.dia} · horário de Brasília.</small></>}
 </div>;
}
export default PrecoCotadoWilddraw;