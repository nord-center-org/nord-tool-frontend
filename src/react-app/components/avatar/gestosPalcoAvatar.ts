/** Impede que o navegador role a página sem bloquear o controle 3D. */
export function protegerRodaAvatar(el:HTMLElement){
  const cancelarRoda=(ev:WheelEvent)=>{if(ev.cancelable)ev.preventDefault();};
  const conterRoda=(ev:WheelEvent)=>ev.stopPropagation();
  el.addEventListener("wheel",cancelarRoda,{capture:true,passive:false});
  el.addEventListener("wheel",conterRoda,{passive:true});
  // A rodinha apertada usa rolagem automática nativa, não um evento wheel.
  const cancelarRolagemAutomatica=(ev:MouseEvent)=>{
    if(ev.button===1&&ev.cancelable)ev.preventDefault();
  };
  const eventosBotaoDoMeio=["pointerdown","mousedown","auxclick"] as const;
  for(const tipo of eventosBotaoDoMeio)
    el.addEventListener(tipo,cancelarRolagemAutomatica,{capture:true,passive:false});
  return ()=>{
    el.removeEventListener("wheel",cancelarRoda,{capture:true});
    el.removeEventListener("wheel",conterRoda);
    for(const tipo of eventosBotaoDoMeio)
      el.removeEventListener(tipo,cancelarRolagemAutomatica,{capture:true});
  };
}
