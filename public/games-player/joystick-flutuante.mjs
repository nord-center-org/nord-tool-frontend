// Controle web dos players isolados. Sem acesso ao núcleo, saves ou ROM.
const limite=(x,a,b)=>Math.min(b,Math.max(a,x));
export function raioFisico(mm=10,largura=innerWidth,altura=innerHeight){
  return limite(limite(Number(mm)||10,8,12)*96/25.4,12,Math.max(12,Math.min(largura,altura)*.2));
}
export function deslocarJoystick(origem,atual,raio,zona=.12){
  if(![origem.x,origem.y,atual.x,atual.y,raio,zona].every(Number.isFinite)||raio<=0)return null;
  let dx=atual.x-origem.x,dy=atual.y-origem.y;const d=Math.hypot(dx,dy);
  if(!Number.isFinite(d))return null;
  if(d>raio){dx*=raio/d;dy*=raio/d;origem={x:atual.x-dx,y:atual.y-dy};}
  const m=Math.min(1,d/raio),z=limite(zona,.1,.15),intensidade=m<=z?0:(m-z)/(1-z);
  const n=Math.hypot(dx,dy);
  return {origem,dx,dy,x:n?dx/n*intensidade:0,y:n?dy/n*intensidade:0};
}
/** Uma fonte/ponteiro por joystick: não captura os botões nem o analógico vizinho. */
export function instalarJoystickFlutuante({area,ativo,config,emitir}){
  const base=document.createElement("span"),knob=document.createElement("span"),guia=document.createElement("span");
  base.className="nord-joy-base";knob.className="nord-joy-knob";guia.className="nord-joy-guia";guia.textContent="∞";
  base.setAttribute("aria-hidden","true");guia.setAttribute("aria-hidden","true");base.append(knob);area.append(guia,base);
  let id=null,origem=null,raio=0;
  function soltar(){
    if(id===null)return;
    const dedo=id;id=null;origem=null;emitir(dedo,0,0);delete area.dataset.arrastando;
    if(area.hasPointerCapture(dedo))area.releasePointerCapture(dedo);
  }
  function aplicar(e){
    if(e.pointerId!==id||!origem)return;
    if(!ativo()){soltar();return;}
    const r=deslocarJoystick(origem,{x:e.clientX,y:e.clientY},raio,config().zona);if(!r)return;
    origem=r.origem;const caixa=area.getBoundingClientRect();
    base.style.left=(origem.x-caixa.left)+"px";base.style.top=(origem.y-caixa.top)+"px";
    base.style.width=base.style.height=(raio*2.8)+"px";
    knob.style.transform=`translate(calc(-50% + ${r.dx}px), calc(-50% + ${r.dy}px))`;
    emitir(id,r.x,r.y);
  }
  function inicio(e){
    if(id!==null||!ativo()||e.button!==0)return;
    e.preventDefault();id=e.pointerId;origem={x:e.clientX,y:e.clientY};raio=raioFisico(config().raio);
    area.dataset.arrastando="";area.setPointerCapture(id);aplicar(e);
  }
  function mover(e){if(e.pointerId===id){e.preventDefault();aplicar(e);}}
  function fim(e){if(e.pointerId===id)soltar();}
  function ocultar(){if(document.hidden)soltar();}
  const abort=new AbortController(),opts={signal:abort.signal};
  area.addEventListener("pointerdown",inicio,opts);area.addEventListener("pointermove",mover,opts);
  for(const nome of ["pointerup","pointercancel","lostpointercapture"])area.addEventListener(nome,fim,opts);
  window.addEventListener("blur",soltar,opts);window.addEventListener("resize",soltar,opts);
  document.addEventListener("visibilitychange",ocultar,opts);
  return {soltar,destruir(){soltar();abort.abort();base.remove();guia.remove();}};
}
export function preferenciaJoystick(valor={}){
  return {dinamico:valor.dinamico!==false,zona:limite(Number(valor.zona)||.12,.1,.15),raio:limite(Number(valor.raio)||10,8,12),opacidade:limite(Number(valor.opacidade)||.68,.25,1)};
}
/** Preferências por player, sem conta, dados privados ou alteração do mapeamento do núcleo. */
export function configurarJoystick({painel,area,chave,aoMudar}){
  let salvo={};try{salvo=JSON.parse(localStorage.getItem(chave)||"{}")||{};}catch{}
  let cfg=preferenciaJoystick(salvo);
  const campo=document.createElement("fieldset"),titulo=document.createElement("legend");titulo.textContent="Joystick por toque";campo.append(titulo);
  const opcoes=[["dinamico","Âncora dinâmica","checkbox"],["zona","Zona morta","range",.1,.15,.01],["raio","Raio aproximado (mm CSS)","range",8,12,1],["opacidade","Opacidade","range",.25,1,.05]];
  for(const [prop,nome,tipo,min,max,step] of opcoes){
    const label=document.createElement("label"),input=document.createElement("input");
    input.type=tipo;label.textContent=nome+" ";
    if(tipo==="checkbox")input.checked=cfg[prop];else{input.min=min;input.max=max;input.step=step;input.value=cfg[prop];}
    input.addEventListener("change",()=>{cfg=preferenciaJoystick({...cfg,[prop]:tipo==="checkbox"?input.checked:Number(input.value)});aplicar();try{localStorage.setItem(chave,JSON.stringify(cfg));}catch{}});
    label.append(input);campo.append(label);
  }
  painel?.append(campo);
  function aplicar(){area.toggleAttribute("data-joystick-dinamico",cfg.dinamico);area.style.setProperty("--nord-joy-opacity",String(cfg.opacidade));aoMudar?.();}
  aplicar();
  return ()=>cfg;
}
