// Preferências visuais do aparelho. Não tocam no cartucho, no save nem na sala.
export function lerAjustes(chave) {
  try {
    const x = JSON.parse(localStorage.getItem(chave) ?? "{}") ?? {};
    return {
      video: ["original", "amplo", "4:3", "16:9"].includes(x.video) ? x.video : "original",
      toque: typeof x.toque === "boolean" ? x.toque : true,
      volume: typeof x.volume === "number" && Number.isFinite(x.volume) ? Math.min(100, Math.max(0, x.volume)) : 100,
    };
  } catch { return { video: "original", toque: true, volume: 100 }; }
}

export function instalarAjustes({chave, tela, painel, botao, toque, soltar, volume}) {
  instalarBusca(painel);
  const cfg = lerAjustes(chave);
  const video = painel.querySelector("[data-video]");
  const controle = painel.querySelector("[data-toque]");
  const audio = painel.querySelector("[data-volume]");
  const salvar = () => {
    try { localStorage.setItem(chave, JSON.stringify(cfg)); } catch { /* funciona nesta sessão */ }
  };
  const exibir = () => {
    tela.dataset.video = cfg.video;
    toque.hidden = !cfg.toque;
    volume?.(cfg.volume / 100);
  };
  video.value = cfg.video;
  controle.checked = cfg.toque;
  if (audio) audio.value = String(cfg.volume);
  exibir();
  video.addEventListener("change", () => { cfg.video = video.value; exibir(); salvar(); });
  controle.addEventListener("change", () => { soltar(); cfg.toque = controle.checked; exibir(); salvar(); });
  audio?.addEventListener("input", () => { cfg.volume = Number(audio.value); exibir(); salvar(); });
  botao.addEventListener("click", () => {
    soltar();
    if (!painel.open) painel.showModal();
  });
  painel.addEventListener("close", () => botao.focus({ preventScroll: true }));
  return cfg;
}

function instalarBusca(painel) {
  const busca = painel.querySelector("[data-settings-search]");
  const vazio = painel.querySelector("[data-settings-empty]");
  const topo=painel.querySelector(".ajustes-topo");
  if(!busca||!vazio||!topo)return;
  if(!document.querySelector("link[data-console-ajustes]")){
    const tema=document.createElement("link");
    tema.rel="stylesheet";tema.href=new URL("./ajustes-console.css",import.meta.url).href;tema.setAttribute("data-console-ajustes","");
    document.head.append(tema);
  }
  painel.classList.add("nord-console-ajustes");
  const titulo=topo.querySelector("h2");if(titulo)titulo.textContent="Configurações do emulador";
  const abas=document.createElement("div");
  abas.setAttribute("role","tablist");abas.setAttribute("aria-label","Categorias do emulador");abas.className="nord-console-abas";
  topo.append(abas);
  const ordem=[["sistema","Sistema"],["video","Vídeo"],["audio","Áudio"],["controles","Controles"],["slots","Saves"],["rede","Rede"]];
  const categoria=grupo=>{
    if(grupo.matches("[data-rom-slots]"))return "slots";
    if(grupo.querySelector("[data-video]"))return "video";
    if(grupo.querySelector("[data-toque]"))return "controles";
    const nome=grupo.querySelector("h3")?.textContent??"";
    if(ajusteCorrespondeBusca("online",nome))return "rede";
    if(ajusteCorrespondeBusca("audio",nome))return "audio";
    if(ajusteCorrespondeBusca("saves",nome))return "slots";
    return "sistema";
  };
  let ativa="sistema";
  const grupos=()=>Array.from(painel.querySelectorAll("[data-settings-group]"));
  function filtrar(){
    let total=0;
    const procurando=!!busca.value.trim();
    for(const grupo of grupos()){
      grupo.hidden=procurando?!ajusteCorrespondeBusca(busca.value,(grupo.dataset.search??"")+" "+grupo.textContent):categoria(grupo)!==ativa;
      if(!grupo.hidden)total++;
    }
    vazio.hidden=total>0;
    for(const b of abas.querySelectorAll("button")){
      const sel=!procurando&&b.dataset.aba===ativa;
      b.setAttribute("aria-selected",String(sel));b.tabIndex=procurando||sel?0:-1;
    }
  }
  function montarAbas(){
    const gs=grupos();
    const cats=new Set(gs.map(categoria));
    if(!cats.has(ativa))ativa=ordem.find(([id])=>cats.has(id))?.[0]??"sistema";
    const links=new Map();
    for(const grupo of gs){
      const cat=categoria(grupo),n=links.get(cat)?.length??0;
      grupo.id=grupo.id||"nord-ajustes-"+cat+"-painel-"+n;
      grupo.setAttribute("role","tabpanel");grupo.setAttribute("aria-labelledby","nord-ajustes-"+cat);
      links.set(cat,[...(links.get(cat)??[]),grupo.id]);
    }
    abas.replaceChildren(...ordem.filter(([id])=>links.has(id)).map(([id,rotulo])=>{
      const b=document.createElement("button");
      b.type="button";b.id="nord-ajustes-"+id;b.dataset.aba=id;b.textContent=rotulo;
      b.setAttribute("role","tab");b.setAttribute("aria-controls",links.get(id).join(" "));
      b.addEventListener("click",()=>{ativa=id;busca.value="";filtrar();});
      return b;
    }));
    filtrar();
  }
  montarAbas();
  const adicionar=new MutationObserver(registros=>{
    if(registros.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&
      (n.matches("[data-settings-group]")||n.querySelector("[data-settings-group]")))))montarAbas();
  });
  adicionar.observe(painel,{childList:true,subtree:true});
  abas.addEventListener("keydown",e=>{
    const bs=[...abas.querySelectorAll("button")],at=bs.indexOf(document.activeElement);
    if(at<0)return;
    const proximo=e.key==="ArrowLeft"?bs[(at+bs.length-1)%bs.length]:e.key==="ArrowRight"?bs[(at+1)%bs.length]:e.key==="Home"?bs[0]:e.key==="End"?bs[bs.length-1]:null;
    if(proximo){e.preventDefault();proximo.click();proximo.focus();}
  });
  busca.addEventListener("input",filtrar);
  busca.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();filtrar();}});
  painel.addEventListener("close",()=>{busca.value="";ativa="sistema";filtrar();});
}

export function ajusteCorrespondeBusca(consulta, conteudo) {
  const normalizar = termo => termo.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR").trim();
  const texto = normalizar(conteudo);
  return normalizar(consulta).split(/\s+/).filter(Boolean).every(termo => texto.includes(termo));
}
