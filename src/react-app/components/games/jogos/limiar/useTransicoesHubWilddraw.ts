import { useLayoutEffect, useRef, type RefObject } from "react";
import { entradaPainelWilddraw, lerFundoWilddraw, transicaoFundoWilddraw, type TemaAnteriorWilddraw } from "./transicoesWilddraw";

type Navegacao={aba:string;painel:string;secao:string;capitulo:number;bioma:string;abrindo:boolean};
const ABAS=["loja","equipamento","campanha","eventos","mostruario"];
const SECOES=["cenarios","bestiario","poderes","fusoes","diario"];

/** Somente efeitos visuais. Não usa key, não desmonta componentes, não agenda navegação
 * nem muda posições de scroll; a caixa e os controles continuam interativos. */
export function useTransicoesHubWilddraw(raiz:RefObject<HTMLElement|null>,atual:Navegacao){
  const anterior=useRef<(Navegacao&{fundo:TemaAnteriorWilddraw})|null>(null);
  const {aba,painel,secao,capitulo,bioma,abrindo}=atual;
  useLayoutEffect(()=>{
    const host=raiz.current;if(!host)return;
    const antes=anterior.current;
    anterior.current={aba,painel,secao,capitulo,bioma,abrindo,fundo:lerFundoWilddraw(host)};
    if(!antes||abrindo||antes.abrindo)return;
    const limpezas:Array<()=>void>=[];
    const mudouAba=antes.aba!==aba, mudouPainel=aba==="campanha"&&antes.painel!==painel;
    const mudouSecao=aba==="mostruario"&&antes.secao!==secao;
    if(mudouAba||mudouPainel||mudouSecao){
      const painelAtual=host.querySelector(".aq-content > section:last-of-type");
      const direcao=mudouAba?ABAS.indexOf(aba)-ABAS.indexOf(antes.aba):mudouSecao?SECOES.indexOf(secao)-SECOES.indexOf(antes.secao):painel==="mapa"?-1:1;
      if(painelAtual)limpezas.push(entradaPainelWilddraw(painelAtual,direcao));
    }else if(aba==="campanha"&&painel==="mapa"&&antes.capitulo!==capitulo){
      const direcao=capitulo-antes.capitulo;
      const titulo=host.querySelector(".aq-world-label");
      const numero=host.querySelector(".aq-chapter-index strong");
      if(titulo)limpezas.push(entradaPainelWilddraw(titulo,direcao));
      if(numero)limpezas.push(entradaPainelWilddraw(numero,direcao));
    }
    if(antes.bioma!==bioma)limpezas.push(transicaoFundoWilddraw(host,antes.fundo));
    return ()=>limpezas.forEach(f=>f());
  },[raiz,aba,painel,secao,capitulo,bioma,abrindo]);
}
