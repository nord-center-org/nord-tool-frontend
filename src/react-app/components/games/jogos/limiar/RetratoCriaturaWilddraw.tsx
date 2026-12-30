import {useEffect,useRef,useState} from "react";
import type {FichaBestiario} from "./bestiarioJardim";
import type {BiomaBestiario} from "./catalogosBestiario";

export default function RetratoCriaturaWilddraw({bioma,ficha}:{bioma:BiomaBestiario;ficha:FichaBestiario}){
  const quadro=useRef<HTMLSpanElement>(null);
  const [imagem,definirImagem]=useState<string>();
  useEffect(()=>{
    const el=quadro.current;
    if(!el)return;
    const controle=new AbortController();
    const carregar=()=>{
      void import("./miniaturaCriaturaWilddraw")
        .then(m=>m.miniaturaCriatura(bioma,ficha,controle.signal))
        .then(src=>{if(src&&!controle.signal.aborted)definirImagem(src);})
        .catch(()=>{/* o emblema do tipo continua disponível sem WebGL */});
    };
    if(typeof IntersectionObserver==="undefined"){
      carregar();return ()=>controle.abort();
    }
    const observador=new IntersectionObserver(([evento])=>{
      if(!evento?.isIntersecting)return;
      observador.disconnect();carregar();
    },{rootMargin:"120px"});
    observador.observe(el);
    return ()=>{observador.disconnect();controle.abort();};
  },[bioma,ficha]);
  return <span className="wd-cat-retrato" ref={quadro} aria-hidden="true">
    {imagem&&<img src={imagem} alt="" decoding="async" width={192} height={144}/>}
  </span>;
}
