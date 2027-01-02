/**
 * Adaptador dos players. Aceita um fieldset de ajustes, mapa nome-padrão → KeyboardEvent.code,
 * função de emissão (code, pressionado), predicado para aceitar entrada e aviso de conexão.
 * O pessoal pode escolher um controle detectado ou usar o primeiro automaticamente.
 * O módulo não emite eventos globais; os players decidem para onde mandar os comandos.
 */
const botoes = Object.freeze({
  south: 0, east: 1, west: 2, north: 3, l1: 4, r1: 5, l2: 6, r2: 7,
  select: 8, start: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15,
});
const eixos = Object.freeze({
  lxLeft: [0, -1], lxRight: [0, 1], lxUp: [1, -1], lxDown: [1, 1],
  rxLeft: [2, -1], rxRight: [2, 1], rxUp: [3, -1], rxDown: [3, 1],
});

export const idDoPad = pad => JSON.stringify([pad.id, pad.index]);

// The OS can give a returning controller a new index. Preserve an explicit
// choice when it can be matched unambiguously; otherwise keep play available.
export function selecionarGamepad(pads, escolha) {
  if (escolha) {
    const exato = pads.find(pad => idDoPad(pad) === escolha);
    if (exato) return { pad: exato, alternativa: false };
    let nome;
    try {
      const entrada = JSON.parse(escolha);
      if (Array.isArray(entrada) && typeof entrada[0] === "string") nome = entrada[0];
    } catch {}
    if (nome) {
      const iguais = pads.filter(pad => pad.id === nome);
      if (iguais.length === 1) return { pad: iguais[0], alternativa: false };
    }
  }
  return { pad: pads.find(pad => pad.mapping === "standard") ?? pads[0], alternativa: Boolean(escolha && pads.length) };
}

const padrao = Object.freeze({ lx: 0, ly: 1, rx: 2, ry: 3, l2: 6, r2: 7, inverterLy: false, inverterRy: false, zona: 0.25 });
// Layouts diferentes podem chegar com o mesmo id após reconexão/Steam Input.
// Sem mapeamento padrão, não presumir eixos da câmera nem botões dos gatilhos.
export const perfilPadrao = pad => ({ ...padrao, ...(pad.mapping === "" ? {rx:-1,ry:-1,l2:-1,r2:-1} : {}) });
const idLayout = pad => JSON.stringify([pad.id,pad.mapping ?? "standard",pad.axes.length,pad.buttons.length]);
const chaveCalibracao = "@NordGames:calibracao:";
const perfis = new Map();
globalThis.addEventListener?.("storage", ev => {
  if (ev.key === null || ev.key?.startsWith(chaveCalibracao)) perfis.clear();
});
export const eixosDoPad = (pad, p = perfilGamepad(pad)) => {
  const ler = i => Math.max(-1, Math.min(1, Number.isFinite(pad.axes[i]) ? pad.axes[i] : 0));
  return [ler(p.lx), ler(p.ly) * (p.inverterLy ? -1 : 1), ler(p.rx), ler(p.ry) * (p.inverterRy ? -1 : 1)];
};
export function perfilGamepad(pad) {
  const id = idLayout(pad), base = perfilPadrao(pad);
  if (!perfis.has(id)) {
    let cfg;
    try {
      const novo = localStorage.getItem(chaveCalibracao + "layout:" + id);
      // Perfil antigo não tinha identificação do layout. Só importar escolhas
      // do layout padrão; manter o registro antigo intacto para diagnóstico.
      cfg = JSON.parse(novo ?? (pad.mapping !== "" ? localStorage.getItem(chaveCalibracao + pad.id) : null) ?? "null");
    } catch {}
    const indice = (k, limite) => Number.isInteger(cfg?.[k]) && cfg[k] >= -1 && cfg[k] < limite ? cfg[k] : base[k];
    perfis.set(id, {lx:indice("lx",pad.axes.length),ly:indice("ly",pad.axes.length),rx:indice("rx",pad.axes.length),ry:indice("ry",pad.axes.length),
      l2:indice("l2",pad.buttons.length),r2:indice("r2",pad.buttons.length),
      inverterLy:cfg?.inverterLy === true,inverterRy:cfg?.inverterRy === true,
      zona:Number.isFinite(cfg?.zona) ? Math.max(0.1,Math.min(0.85,cfg.zona)) : base.zona});
  }
  return perfis.get(id);
}

export function codigosPressionados(pad, mapa, perfil = perfilGamepad(pad)) {
  const teclas = new Set();
  const valores = eixosDoPad(pad, perfil);
  const conversao = { left:"lxLeft",right:"lxRight",up:"lxUp",down:"lxDown" };
  const ativoEixo = nome => {
    const eixo = eixos[nome];
    return eixo && valores[eixo[0]] * eixo[1] >= perfil.zona;
  };
  for (const [nome, codigo] of Object.entries(mapa)) {
    if (!codigo) continue;
    const indice = nome === "l2" || nome === "r2" ? (perfil[nome] ?? perfilPadrao(pad)[nome]) : botoes[nome];
    const gatilhoDedicado = pad.mapping === "" && nome !== "l2" && nome !== "r2" &&
      ["l2","r2"].some(k => mapa[k] && perfil[k] >= 0 && perfil[k] === indice);
    const botao = gatilhoDedicado ? undefined : pad.buttons[indice];
    const analogico = conversao[nome];
    const ativo = botao?.pressed || botao?.value >= 0.55 || ativoEixo(nome)
      || (analogico && !mapa[analogico] && ativoEixo(analogico));
    if (ativo) teclas.add(codigo);
  }
  return teclas;
}

const formasGamepad = [
  "south", "east", "west", "north", "l1", "r1", "l2", "r2", "select", "start",
  "l3", "r3", "up", "down", "left", "right", "home",
];
const rotulos = ["A / ×","B / ○","X / □","Y / △","LB / L1","RB / R1","LT / L2","RT / R2","Select","Start","L3","R3","↑","↓","←","→","Home"];
function criarVisual(painel) {
  const el = (tag, classe, txt) => {
    const n = document.createElement(tag); n.className = classe;
    if (txt) n.textContent = txt;
    return n;
  };
  const raiz = el("section","gp-live");
  raiz.hidden = true;
  raiz.setAttribute("aria-label","Teste ao vivo do gamepad");
  raiz.append(el("h4","gp-title","Teste ao vivo"), el("p","gp-help","Mova os analógicos e aperte os botões; o painel mostra o sinal do controle mesmo durante a pausa."));
  const corpo = el("div","gp-controller");
  const sticks = el("div","gp-sticks");
  const agulhas = ["Analógico esquerdo","Analógico direito"].map((nome,i) => {
    const figure = el("div","gp-stick");
    figure.dataset.stick = i ? "direito" : "esquerdo";
    const selo = el("strong","gp-stick-title",nome);
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 80 80"); svg.setAttribute("aria-hidden","true");
    svg.innerHTML = '<circle class="gp-track" cx="40" cy="40" r="34"/><path class="gp-cross" d="M8 40h64M40 8v64"/><circle class="gp-dot" cx="40" cy="40" r="9"/>';
    const ponto = svg.querySelector(".gp-dot"); ponto.setAttribute("data-analogico",String(i));
    const coords = el("span","gp-coords");
    figure.append(selo,svg,coords); sticks.append(figure);
    return {figure,ponto,coords};
  });
  const teclas = el("div","gp-keys");
  teclas.setAttribute("aria-label","Botões e gatilhos");
  const calib = el("details","gp-config");
  calib.append(el("summary","gp-summary","Calibrar eixos e zona morta"));
  const opcoes = el("div","gp-options");
  const eixosBrutos = el("div","gp-raw");
  eixosBrutos.setAttribute("aria-label","Leitura de todos os eixos");
  const selects = ["lx","ly","rx","ry"].map((k,i) => {
    const label = el("label","gp-option",["Esquerdo X","Esquerdo Y","Direito X","Direito Y"][i] + " ");
    const select = el("select","gp-select");
    select.addEventListener("change",() => salvar(k,Number(select.value)));
    label.append(select); opcoes.append(label);
    return {k,select};
  });
  const gatilhos = ["l2","r2"].map((k,i) => {
    const label = el("label","gp-option",i ? "Gatilho R2 / RT " : "Gatilho L2 / LT ");
    const select = el("select","gp-select");
    select.addEventListener("change",() => salvar(k,Number(select.value)));
    label.append(select); opcoes.append(label);
    return {k,select};
  });
  const inversoes = ["inverterLy","inverterRy"].map((k,i) => {
    const label = el("label","gp-option",i === 0 ? " Inverter vertical esquerdo" : " Inverter vertical direito");
    const input = el("input","gp-checkbox"); input.type="checkbox";
    input.addEventListener("change",() => salvar(k,input.checked));
    label.prepend(input); opcoes.append(label);
    return {k,input};
  });
  const label = el("label","gp-option","Zona morta ");
  const range = el("input","gp-range"); range.type="range"; range.min="0.1";range.max="0.85";range.step="0.05";
  const pct = el("output","gp-coords");
  range.addEventListener("input",() => salvar("zona",Number(range.value)));
  label.append(range,pct); opcoes.append(label);
  const reset = el("button","gp-reset","Restaurar calibração padrão");
  reset.type="button"; reset.addEventListener("click",() => salvar());
  calib.append(el("p","gp-help","Mova uma alavanca para identificar o eixo correspondente antes de escolher o mapeamento."), eixosBrutos, opcoes, reset);
  corpo.append(sticks, teclas);
  raiz.append(corpo,calib);
  painel.append(raiz);
  let atual, formato, cfg, itens = [], brutos = [];
  function salvar(k,v) {
    if (!atual) return;
    const novo = k ? {...perfilGamepad(atual), [k]:v} : perfilPadrao(atual);
    if ((k === "l2" || k === "r2") && v >= 0) {
      const outro = k === "l2" ? "r2" : "l2";
      if (novo[outro] === v) novo[outro] = -1;
    }
    const layout = idLayout(atual);
    perfis.set(layout,novo);
    try { localStorage.setItem(chaveCalibracao + "layout:" + layout,JSON.stringify(novo)); } catch {}
    atualizar(atual);
  }
  function atualizar(pad) {
    atual = pad;
    raiz.hidden = !pad;
    if (!pad) return;
    const plano = pad.mapping === "standard";
    const id = JSON.stringify([idDoPad(pad),plano,pad.axes.length,pad.buttons.length]);
    const perfil = perfilGamepad(pad);
    if (formato !== id) {
      formato = id;
      cfg = undefined;
      corpo.classList.toggle("gp-controller-standard", plano);
      itens = Array.from(pad.buttons, (_,i) => {
        const item = el("span","gp-key",plano ? rotulos[i] ?? "B" + (i + 1) : "B" + (i + 1));
        if (plano && formasGamepad[i]) item.dataset.posicao = formasGamepad[i];
        return item;
      });
      teclas.replaceChildren(...itens);
      const n = Math.min(32,pad.axes.length);
      brutos = Array.from({length:n},() => el("span","gp-key gp-coords"));
      eixosBrutos.replaceChildren(...brutos);
      selects.forEach(({select}) => select.replaceChildren(...Array.from({length:n},(_,i) => new Option("Eixo " + (i+1),String(i))),new Option("Indisponível","-1")));
      gatilhos.forEach(({select}) => select.replaceChildren(...Array.from(pad.buttons,(_,i) => new Option(plano ? rotulos[i] ?? "B"+(i+1) : "B"+(i+1),String(i))),new Option("Indisponível","-1")));
    }
    if (cfg !== perfil) {
      cfg = perfil;
      for (const {k,select} of selects) select.value = String(cfg[k] < pad.axes.length ? cfg[k] : -1);
      for (const {k,select} of gatilhos) select.value = String(cfg[k] < pad.buttons.length ? cfg[k] : -1);
      for (const {k,input} of inversoes) input.checked = cfg[k];
      range.value = String(cfg.zona); pct.value = Math.round(cfg.zona * 100) + "%";
    }
    if (calib.open) brutos.forEach((chip,i) => {
      const valor = Number.isFinite(pad.axes[i]) ? pad.axes[i] : 0;
      chip.dataset.pressionado = String(Math.abs(valor) >= perfil.zona);
      const texto = "E" + (i + 1) + " " + valor.toFixed(2);
      if (chip.textContent !== texto) chip.textContent = texto;
    });
    const valores=eixosDoPad(pad,perfil);
    const temEixo = i => i >= 0 && i < pad.axes.length;
    agulhas.forEach(({figure,ponto,coords},i) => {
      const ligado = i ? temEixo(cfg.rx) && temEixo(cfg.ry) : temEixo(cfg.lx) && temEixo(cfg.ly);
      figure.hidden = !ligado;
      const [x,y] = valores.slice(i*2,i*2+2);
      ponto.setAttribute("cx",String(40+24*x)); ponto.setAttribute("cy",String(40+24*y));
      figure.classList.toggle("gp-moving",Math.hypot(x,y)>=cfg.zona);
      coords.textContent = "X " + x.toFixed(2) + " · Y " + y.toFixed(2);
    });
    itens.forEach((chip,i) => {
      const botao=pad.buttons[i]; const val=Number.isFinite(botao.value) ? botao.value : Number(botao.pressed);
      const pressionado = String(Boolean(botao.pressed || val>=0.55));
      if (chip.dataset.pressionado !== pressionado) chip.dataset.pressionado = pressionado;
      const gatilho = i === cfg.l2 ? "L2" : i === cfg.r2 ? "R2" : "";
      const texto = (plano ? rotulos[i] ?? "B" + (i + 1) : "B" + (i + 1)) + (gatilho ? " · " + gatilho + " " + Math.round(val*100) + "%" : "");
      if (chip.textContent !== texto) chip.textContent = texto;
    });
  }
  return atualizar;
}

export function instalarGamepads({painel, mapa, emitir, ativo, aoReconhecer, aoAtividade, aoAbrirMenu, chave = "NordGames:controle"}) {
  painel.classList.add("gp-field");
  const legenda = document.createElement("legend");
  legenda.textContent = "Controle físico";
  const rotulo = document.createElement("label");
  rotulo.textContent = "Controle ";
  const seletor = document.createElement("select");
  const detectar = document.createElement("button");
  detectar.type = "button";
  detectar.textContent = "Detectar controle";
  const estado = document.createElement("p");
  estado.setAttribute("role", "status");
  const instrucao = document.createElement("p");
  instrucao.textContent = "Conecte por Bluetooth ou USB e pressione um botão no controle. Alguns navegadores só o mostram depois desse primeiro toque.";
  rotulo.append(seletor);
  painel.replaceChildren(legenda, rotulo, detectar, estado, instrucao);
  const mostrar = criarVisual(painel);

  let escolhido = "";
  try { escolhido = localStorage.getItem(chave) ?? localStorage.getItem("@NordGames:controle") ?? ""; } catch {}
  let dispositivo = "";
  let listaAtual = null;
  let reconhecido;
  let pressionadas = new Set();
  let aguardarNeutro = false;
  let frame = 0;
  let emFoco = true;
  let menuAntes=new Set(),emMenu=false,homeAntes=false;
  function navegarMenu(pad,dialogo){
    const comandos=codigosPressionados(pad,{up:"up",down:"down",left:"left",right:"right",south:"a",east:"b"});
    if(!emMenu){menuAntes=comandos;emMenu=true;return;}
    const antes=menuAntes;const borda=k=>comandos.has(k)&&!antes.has(k);
    menuAntes=comandos;
    const lista=Array.from(dialogo.querySelectorAll("button:not([disabled]),a[href],input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary")).filter(el=>el.getClientRects().length&&!el.closest("[hidden],[inert],[aria-hidden=true]")&&getComputedStyle(el).visibility==="visible");
    const atual=document.activeElement,i=lista.indexOf(atual);
    if(borda("b")){if(typeof dialogo.requestClose==="function")dialogo.requestClose();else if(dialogo.dispatchEvent(new Event("cancel",{cancelable:true})))dialogo.close();return;}
    if(borda("a")){if(i<0)lista[0]?.focus();else if(atual.matches("button,a,summary,input[type=checkbox],input[type=radio]"))atual.click();return;}
    const passo=borda("up")||borda("left")?-1:borda("down")||borda("right")?1:0;
    if(!passo)return;
    if(borda("left")||borda("right")){
      if(atual instanceof HTMLInputElement&&atual.type==="range"){try{passo>0?atual.stepUp():atual.stepDown();atual.dispatchEvent(new Event("input",{bubbles:true}));atual.dispatchEvent(new Event("change",{bubbles:true}));}catch{}return;}
      if(atual instanceof HTMLSelectElement){let n=atual.selectedIndex+passo;while(n>=0&&n<atual.options.length&&atual.options[n].disabled)n+=passo;if(n>=0&&n<atual.options.length){atual.selectedIndex=n;atual.dispatchEvent(new Event("change",{bubbles:true}));}return;}
    }
    const alvo=lista[i<0?0:(i+passo+lista.length)%lista.length];alvo?.focus({preventScroll:true});alvo?.scrollIntoView({block:"nearest"});
  }

  function soltar() {
    for (const codigo of pressionadas) emitir(codigo, false);
    pressionadas.clear();
    aguardarNeutro = true;
  }

  function atualizar() {
    const suporta = typeof navigator.getGamepads === "function";
    let pads = [];
    let bloqueado = false;
    if (suporta) {
      try { pads = Array.from(navigator.getGamepads()).filter(pad => pad?.connected && (pad.buttons.length || pad.axes.length)); }
      catch { bloqueado = true; }
    }
    const opcoes = pads.map(pad => [idDoPad(pad), pad.id || "Controle " + (pad.index + 1), pad.mapping]);
    const lista = JSON.stringify(opcoes);
    if (lista !== listaAtual) {
      listaAtual = lista;
      seletor.replaceChildren(new Option("Detectar automaticamente", ""));
      for (const [index, nome] of opcoes) seletor.append(new Option(nome, index));
      if (escolhido && !opcoes.some(([index]) => index === escolhido)) {
        seletor.append(new Option("Controle selecionado indisponível", escolhido));
      }
      seletor.value = escolhido;
    }
    seletor.disabled = detectar.disabled = !suporta || bloqueado;
    const { pad, alternativa } = selecionarGamepad(pads, escolhido);
    const status = !suporta ? "Este navegador não expõe a API de controles." :
      bloqueado ? "O acesso aos controles foi bloqueado neste navegador." :
      pad ? (pad.id || "Controle") + (pad.mapping === "standard" ? " conectado." : " conectado. Layout genérico: calibre eixos direitos e gatilhos se necessário.") + (alternativa ? " Usando outro controle enquanto o escolhido está indisponível." : "") :
      escolhido ? "O controle selecionado não está conectado." : "Nenhum controle reconhecido. Pressione um botão no controle.";
    if (estado.textContent !== status) estado.textContent = status;
    if (reconhecido !== Boolean(pad)) {
      reconhecido = Boolean(pad);
      aoReconhecer?.(reconhecido);
    }
    if (!document.hidden && painel.checkVisibility?.() !== false) mostrar(pad);
    const id = pad ? JSON.stringify([idDoPad(pad),idLayout(pad)]) : "";
    if (id !== dispositivo) {
      soltar();
      emMenu=false; homeAntes=false;
      dispositivo = id;
    }
    if(!pad||document.hidden||!emFoco){soltar();emMenu=false;homeAntes=false;return;}
    const dialogo=painel.closest("dialog");
    const home=pad.mapping==="standard"&&Boolean(pad.buttons[16]?.pressed);
    if(home&&!homeAntes&&!dialogo?.open&&ativo()){soltar();aoAbrirMenu?.();}
    homeAntes=home;
    if(dialogo?.open){soltar();navegarMenu(pad,dialogo);return;}
    emMenu=false;menuAntes.clear();
    if(!ativo()){soltar();return;}
    const novas = codigosPressionados(pad, mapa);
    if (aguardarNeutro) {
      if (!novas.size) aguardarNeutro = false;
      return;
    }
    if([...novas].some(codigo=>!pressionadas.has(codigo)))aoAtividade?.();
    for (const codigo of pressionadas) if (!novas.has(codigo)) emitir(codigo, false);
    for (const codigo of novas) if (!pressionadas.has(codigo)) emitir(codigo, true);
    pressionadas = novas;
  }
  function ciclo() {
    atualizar();
    frame = requestAnimationFrame(ciclo);
  }
  function selecionar() {
    soltar();
    escolhido = seletor.value;
    try { localStorage.setItem(chave, escolhido); } catch {}
    atualizar();
  }
  function perderFoco() { emFoco = false; soltar(); }
  function retomarFoco() { emFoco = true; atualizar(); }
  function mudarVisibilidade() { if (document.hidden) soltar(); else atualizar(); }
  seletor.addEventListener("change", selecionar);
  detectar.addEventListener("click", atualizar);
  window.addEventListener("gamepadconnected", atualizar);
  window.addEventListener("gamepaddisconnected", atualizar);
  window.addEventListener("blur", perderFoco);
  window.addEventListener("focus", retomarFoco);
  document.addEventListener("visibilitychange", mudarVisibilidade);
  ciclo();
  return {
    soltar,
    destruir() {
      cancelAnimationFrame(frame);
      soltar();
      seletor.removeEventListener("change", selecionar);
      detectar.removeEventListener("click", atualizar);
      window.removeEventListener("gamepadconnected", atualizar);
      window.removeEventListener("gamepaddisconnected", atualizar);
      window.removeEventListener("blur", perderFoco);
      window.removeEventListener("focus", retomarFoco);
      document.removeEventListener("visibilitychange", mudarVisibilidade);
    },
  };
}
