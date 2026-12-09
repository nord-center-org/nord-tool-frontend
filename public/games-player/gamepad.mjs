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

export function codigosPressionados(pad, mapa) {
  const teclas = new Set();
  for (const [nome, codigo] of Object.entries(mapa)) {
    if (!codigo) continue;
    const botao = pad.buttons[botoes[nome]];
    const eixo = eixos[nome];
    const ativo = botao ? botao.pressed || botao.value >= 0.55 : eixo && (pad.axes[eixo[0]] ?? 0) * eixo[1] >= 0.55;
    if (ativo) teclas.add(codigo);
  }
  return teclas;
}

export function instalarGamepads({painel, mapa, emitir, ativo, aoReconhecer, chave = "NordGames:controle"}) {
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

  let escolhido = "";
  try { escolhido = localStorage.getItem(chave) ?? ""; } catch {}
  let dispositivo = "";
  let listaAtual = null;
  let reconhecido;
  let pressionadas = new Set();
  let aguardarNeutro = false;
  let frame = 0;
  let emFoco = true;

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
      try { pads = Array.from(navigator.getGamepads()).filter(pad => pad?.connected && pad.buttons.length); }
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
      pad ? (pad.id || "Controle") + (pad.mapping === "standard" ? " conectado." : " conectado. Layout genérico: algumas teclas podem variar.") + (alternativa ? " Usando outro controle enquanto o escolhido está indisponível." : "") :
      escolhido ? "O controle selecionado não está conectado." : "Nenhum controle reconhecido. Pressione um botão no controle.";
    if (estado.textContent !== status) estado.textContent = status;
    if (reconhecido !== Boolean(pad)) {
      reconhecido = Boolean(pad);
      aoReconhecer?.(reconhecido);
    }
    const id = pad ? idDoPad(pad) : "";
    if (id !== dispositivo) {
      soltar();
      dispositivo = id;
    }
    if (!pad || document.hidden || !emFoco || !ativo()) {
      soltar();
      return;
    }
    const novas = codigosPressionados(pad, mapa);
    if (aguardarNeutro) {
      if (!novas.size) aguardarNeutro = false;
      return;
    }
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
