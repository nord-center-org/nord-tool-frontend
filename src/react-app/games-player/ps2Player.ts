import "./ps2Player.css";
import { bibliotecaLocal } from "./bibliotecaLocal";
import { DiscoPs2, validarDiscoPs2 } from "./discoPs2";
import { capturarCartoesPs2, restaurarCartoesPs2, validarCopiaCartaoPs2, type FsCartaoPs2 } from "./ps2MemoryCards";

import { prepararEstadosPs2, suportaEstadosPs2 } from "./ps2InstantStates";

type VmPs2 = {
  FS: FsCartaoPs2;
  HEAPU8: Uint8Array;
  discImageDevice?: DiscoPs2;
  ccall: (nome: "initVm", retorno: "", parametros: [], valores: []) => void;
  bootDiscImage: (nome: string) => void;
  getFrames: () => number;
  clearStats: () => void;
};
type InstanciarPs2 = (opcoes: {
  locateFile: (caminho: string) => string;
  mainScriptUrlOrBlob: string;
  onAbort: (motivo: unknown) => void;
}) => Promise<VmPs2>;

function elemento<T extends HTMLElement>(id: string): T {
  const no = document.getElementById(id);
  if (!no) throw new Error("Interface do player incompleta.");
  return no as T;
}

const tela = elemento<HTMLCanvasElement>("outputCanvas");
const input = elemento<HTMLInputElement>("iso");
const trocar = elemento<HTMLButtonElement>("trocar");
const estado = elemento<HTMLParagraphElement>("estado");
const aviso = elemento<HTMLParagraphElement>("aviso");
const fps = elemento<HTMLParagraphElement>("fps");
const toque = elemento<HTMLDivElement>("toque");

const player = elemento("player"), ajustes = elemento<HTMLDialogElement>("ajustes"), telaCheia = elemento("tela-cheia");
const gear = elemento("abrir-ajustes"), erroTelaCheia = elemento("erro-tela-cheia");
const checkboxToque = ajustes.querySelector<HTMLInputElement>("[data-toque]")!;
function mostrarSessao(ativa: boolean) {
  player.classList.toggle("jogando", ativa);
  elemento(ativa ? "sessao" : "preparo-estado").append(estado);
  elemento("sair-jogo").hidden = !ativa;
  telaCheia.hidden = !ativa || !document.fullscreenEnabled || typeof player.requestFullscreen !== "function";
  if (!ativa && document.fullscreenElement === player) void document.exitFullscreen().catch(() => {});
}
document.addEventListener("fullscreenchange", () => {
  telaCheia.textContent = document.fullscreenElement === player ? "Sair da tela cheia" : "Tela cheia";
});
telaCheia.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement === player) await document.exitFullscreen();
    else await player.requestFullscreen();
    erroTelaCheia.hidden = true;
    ajustes.close();
  } catch { erroTelaCheia.hidden = false; }
});
ajustes.addEventListener("close", () => {
  if (player.classList.contains("jogando")) requestAnimationFrame(() => {
    if (!ajustes.open) tela.focus({ preventScroll: true });
  });
});
function ajustarControleInicial() {
  const chave = "@NordGames:ps2:controle-explicito";
  let explicito = false;
  try { explicito = localStorage.getItem(chave) === "true"; } catch { /* Preferência indisponível: mantém o padrão desta sessão. */ }
  if (!explicito && !matchMedia("(pointer: coarse)").matches) checkboxToque.checked = false;
  player.classList.toggle("mostrar-controle", checkboxToque.checked);
  checkboxToque.addEventListener("change", () => {
    player.classList.toggle("mostrar-controle", checkboxToque.checked);
    try { localStorage.setItem(chave, "true"); } catch { /* Preferência indisponível: mantém o padrão desta sessão. */ }
  });
}

let soltarGamepad = () => {};
let vm: VmPs2 | undefined;
let jogoAberto = false;
let falhaDoNucleo = false;
let medicao: number | undefined;
let intervalAbertura: number | undefined;
let ultimoQuadro = 0;
const LIMITE_SEM_QUADROS = 8000;
const VERSAO_NUCLEO = "ps2-81f8504e61580166";

type PainelSlotsPs2 = {
  montarSlotsEmulador: (a: {
    painel: HTMLDialogElement;
    escopo: () => string | null;
    podeSalvar: () => boolean;
    podeCarregar: () => boolean;
    capturar: () => Promise<{dados: unknown; detalhe: string}>;
    carregar: (dados: unknown, escopo: string, n: number) => Promise<string>;
    ajuda: () => string;
    acaoSalvar: () => string;
    acaoCarregar: () => string;
  }) => () => void;
  lerSlot: (escopo: string, n: number) => Promise<unknown>;
};

const idJogoPs2 = new URLSearchParams(location.search).get("jogo");
const seletorCartao = "@NordGames:ps2:carregar-slot";
let escopoCartao: string | null = null;
let estadosPs2: ReturnType<typeof prepararEstadosPs2> | undefined;
let atualizarPainelCartoes = () => {};
let donoCartao = "";
let donoSessao = () => "";
const apiBiblioteca = new URL("/games-player/biblioteca.mjs", location.origin).href;
const modSessao = import(/* @vite-ignore */ apiBiblioteca)
  .then((m: {donoDaSessao: () => string}) => { donoSessao = m.donoDaSessao; })
  .catch(() => {});
const apiSlots = new URL("/games-player/rom-slots.mjs", location.origin).href;
const modSlots: Promise<PainelSlotsPs2 | undefined> = import(/* @vite-ignore */ apiSlots).catch(() => undefined);
void modSlots.then(m => {
  if (!m) return;
  atualizarPainelCartoes = m.montarSlotsEmulador({
    painel: ajustes,
    escopo: () => donoCartao && donoCartao === donoSessao() && escopoCartao
      ? escopoCartao + (estadosPs2 ? ":estado-v1" : "") : null,
    podeSalvar: () => !!vm && jogoAberto && !falhaDoNucleo && player.classList.contains("jogando")
      && (!estadosPs2 || estadosPs2.disponivel),
    podeCarregar: () => !!idJogoPs2 && !!vm && jogoAberto && !falhaDoNucleo
      && (!estadosPs2 || estadosPs2.disponivel),
    ajuda: () => estadosPs2
      ? "Salve e carregue de onde parou, sem reiniciar o jogo. Slots locais por disco e conta; os memory cards não são substituídos ao carregar."
      : "O núcleo antigo não oferece estado instantâneo. Salve no menu do jogo para copiar o cartão; carregar uma cópia reinicia o disco.",
    acaoSalvar: () => estadosPs2 ? "Salvar estado" : "Copiar cartão",
    acaoCarregar: () => estadosPs2 ? "Carregar estado" : "Abrir com cartão",
    capturar: async () => {
      if (!vm) throw Error("Abra um jogo para gravar um save.");
      if (estadosPs2) {
        const dados = await estadosPs2.capturar();
        return {dados, detalhe:"Estado instantâneo"};
      }
      return {dados:capturarCartoesPs2(vm.FS), detalhe:"Memory cards"};
    },
    carregar: async (dados, escopo, n) => {
      if (estadosPs2) {
        try { await estadosPs2.restaurar(dados); }
        finally { ultimoQuadro = performance.now(); }
        return "Slot " + n + " carregado sem reiniciar.";
      }
      validarCopiaCartaoPs2(dados);
      if (!window.confirm("Reiniciar este disco com a cópia do cartão? O progresso fora dos slots pode ser perdido.")) {
        return "A sessão continua sem mudanças.";
      }
      sessionStorage.setItem(seletorCartao, JSON.stringify({escopo, n}));
      jogoAberto = false;
      location.reload();
      return "Reabrindo o jogo com o cartão selecionado.";
    },
  });
});


function falha(mensagem: string, reiniciar = false): void {
  aviso.textContent = mensagem;
  aviso.hidden = false;
  if (reiniciar) {
    if (ajustes.open) ajustes.close();
    mostrarSessao(false);
    soltarGamepad();
    falhaDoNucleo = true;
    jogoAberto = false;
    atualizarPainelCartoes();
    estado.textContent = "A emulação foi interrompida. O arquivo original não foi alterado.";
    input.disabled = true;
    elemento("seletor-iso").hidden = true;
    elemento("reinicio-ps2").hidden = false;
    trocar.hidden = false;
    fps.textContent = "";
    window.clearInterval(medicao);
    window.clearTimeout(intervalAbertura);
  }
}

async function carregarNucleo(): Promise<VmPs2> {
  if (vm) return vm;
  const base = new URL("./runtime/", window.location.href);
  function arquivoDoNucleo(nome: string) {
    const url = new URL(nome, base);
    // Mantém JS, WASM e worker da mesma compilação no cache do navegador.
    url.searchParams.set("v", VERSAO_NUCLEO);
    return url.href;
  }
  const codigo = arquivoDoNucleo("Play.js");
  const modulo: { default: InstanciarPs2 } = await import(/* @vite-ignore */ codigo);
  const instancia = await modulo.default({
    locateFile: arquivoDoNucleo,
    mainScriptUrlOrBlob: codigo,
    onAbort: () => falha("O núcleo encontrou um problema. Tente outro disco ou navegador.", true),
  });
  instancia.FS.mkdir("/work");
  instancia.ccall("initVm", "", [], []);
  return instancia;
}

function verificarNavegador(): boolean {
  if (!window.isSecureContext || typeof WebAssembly !== "object" || !window.crossOriginIsolated ||
    typeof SharedArrayBuffer !== "function" || typeof Worker !== "function") return false;
  // Não obter um contexto do canvas do jogo antes de o núcleo configurar os próprios atributos.
  const teste = document.createElement("canvas").getContext("webgl2");
  if (!teste) return false;
  teste.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}

async function abrir(arquivo: File): Promise<void> {
  if (jogoAberto || input.disabled) return;
  input.disabled = true;
  aviso.hidden = true;
  estado.textContent = "Conferindo o formato…";
  try {
    await validarDiscoPs2(arquivo);
  } catch (e) {
    input.disabled = false;
    input.value = "";
    estado.textContent = "Pronto para escolher um arquivo.";
    falha(e instanceof Error ? e.message : "Não foi possível abrir este arquivo.");
    return;
  }

  try {
    estado.textContent = "Carregando o núcleo PS2…";
    const nome = arquivo.name;
    vm = await carregarNucleo();
    if (falhaDoNucleo) return;
    estadosPs2 = suportaEstadosPs2(vm) ? prepararEstadosPs2(vm) : undefined;
    await modSessao;
    donoCartao = donoSessao();
    if (donoCartao && idJogoPs2 && /^[a-f0-9-]{36}$/i.test(idJogoPs2)) {
      // O mesmo item da biblioteca pode ter a ISO substituída. O fingerprint
      // de regiões do disco impede abrir o cartão da edição antiga por engano.
      const bloco = 65536;
      const amostras = [0, Math.floor(arquivo.size/2), Math.max(0,arquivo.size-bloco)]
        .map(p => arquivo.slice(p,p+bloco));
      const bytes = await new Blob([String(arquivo.size), ...amostras]).arrayBuffer();
      const hash = await crypto.subtle.digest("SHA-256", bytes);
      const marca = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2,"0")).join("");
      escopoCartao = "ps2:" + donoCartao + ":" + idJogoPs2 + ":" + marca;
    } else escopoCartao = null;
    if (escopoCartao) {
      let escolha: {escopo?: unknown; n?: unknown} | null = null;
      try {
        escolha = JSON.parse(sessionStorage.getItem(seletorCartao) ?? "null");
        sessionStorage.removeItem(seletorCartao);
      } catch { /* Navegador sem armazenamento de sessão. */ }
      if (escolha?.escopo === escopoCartao && typeof escolha.n === "number") {
        const slots = await modSlots;
        if (!slots || donoCartao !== donoSessao()) throw Error("Não foi possível abrir a cópia do cartão.");
        const dados = await slots.lerSlot(escopoCartao, escolha.n);
        if (donoCartao !== donoSessao()) throw Error("A conta mudou antes de carregar a cópia do cartão.");
        restaurarCartoesPs2(vm.FS, dados);
      }
    }
    vm.discImageDevice = new DiscoPs2(vm, arquivo, (m) => falha(m, true));
    const nucleo = vm;
    ultimoQuadro = performance.now();
    jogoAberto = true;
    trocar.hidden = false;
    estado.textContent = "Iniciando o disco…";
    tela.focus({ preventScroll: true });
    nucleo.bootDiscImage("disco.iso");
    // Contar os quadros que o próprio núcleo produz, não o refresh do browser.
    let algumQuadro = false;
    medicao = window.setInterval(() => {
      if (estadosPs2?.ocupado) {
        ultimoQuadro = performance.now();
        return;
      }
      let quadros: number;
      try { quadros = nucleo.getFrames(); nucleo.clearStats(); }
      catch { falha("O núcleo PS2 interrompeu a partida. Esta versão pode não ser compatível com o jogo.", true); return; }
      if (quadros > 0) {
        ultimoQuadro = performance.now();
        if (!algumQuadro) {
          estado.textContent = `Emulação iniciada: ${nome}`;
          algumQuadro = true;
          aviso.hidden = true;
          mostrarSessao(true);
          atualizarPainelCartoes();
          tela.focus({ preventScroll: true });
        }
        fps.textContent = `${quadros} quadros/s`;
      } else if (document.hidden) {
        ultimoQuadro = performance.now();
      } else if (algumQuadro && performance.now() - ultimoQuadro >= LIMITE_SEM_QUADROS) {
        falha("O emulador PS2 parou de gerar imagem. Esta versão pode não ser compatível com o jogo. Volte à biblioteca para sair sem alterar o disco.", true);
      } else if (algumQuadro) {
        fps.textContent = "Aguardando novos quadros…";
      }
    }, 1000);
    intervalAbertura = window.setTimeout(() => {
      if (!algumQuadro) falha("O núcleo ainda não produziu imagem. Este disco pode não ser compatível.");
    }, 18000);
  } catch (erro) {
    falha(erro instanceof Error && /cartão/i.test(erro.message)
      ? erro.message + " Volte à biblioteca e tente de novo sem a cópia."
      : "Não foi possível iniciar a emulação. Tente outro disco ou navegador.", true);
  }
}

const controles = [
  ["↑", "ArrowUp", "Cima"], ["↓", "ArrowDown", "Baixo"], ["←", "ArrowLeft", "Esquerda"], ["→", "ArrowRight", "Direita"],
  ["□", "KeyA", "Quadrado"], ["×", "KeyZ", "Cruz"], ["△", "KeyS", "Triângulo"], ["○", "KeyX", "Círculo"],
  ["Start", "Enter", "Start"], ["Select", "Backspace", "Select"],
  ["L1", "Digit1", "L1"], ["L2", "Digit2", "L2"], ["L3", "Digit3", "L3"],
  ["R1", "Digit8", "R1"], ["R2", "Digit9", "R2"], ["R3", "Digit0", "R3"],
  ["L↑", "KeyT", "Analógico esquerdo para cima"], ["L↓", "KeyG", "Analógico esquerdo para baixo"],
  ["L←", "KeyF", "Analógico esquerdo para esquerda"], ["L→", "KeyH", "Analógico esquerdo para direita"],
  ["R↑", "KeyI", "Analógico direito para cima"], ["R↓", "KeyK", "Analógico direito para baixo"],
  ["R←", "KeyJ", "Analógico direito para esquerda"], ["R→", "KeyL", "Analógico direito para direita"],
] as const;
const soltarTodos: Array<() => void> = [];
// O layout não troca o mapeamento do núcleo: cada botão continua emitindo a tecla original.
toque.classList.add("ng-ps2-shell");
const gruposToque = {
  ombrosE: "Gatilhos esquerdos", ombrosD: "Gatilhos direitos", direcional: "Direcional",
  acao: "Botões de ação", centro: "Start e Select", analogicoE: "Analógico esquerdo",
  analogicoD: "Analógico direito",
} as const;
type GrupoToque = keyof typeof gruposToque;
const areasToque = new Map<GrupoToque, HTMLDivElement>();
for (const [posicao, nome] of Object.entries(gruposToque) as [GrupoToque, string][]) {
  const area = document.createElement("div");
  area.dataset.grupo = posicao;
  area.setAttribute("role", "group");
  area.setAttribute("aria-label", nome);
  areasToque.set(posicao, area);
  toque.appendChild(area);
}
const layoutToque: Record<string, [GrupoToque, string]> = {
  ArrowUp: ["direcional", "cima"], ArrowDown: ["direcional", "baixo"], ArrowLeft: ["direcional", "esquerda"], ArrowRight: ["direcional", "direita"],
  KeyS: ["acao", "cima"], KeyZ: ["acao", "baixo"], KeyA: ["acao", "esquerda"], KeyX: ["acao", "direita"],
  Enter: ["centro", "start"], Backspace: ["centro", "select"],
  Digit1: ["ombrosE", "um"], Digit2: ["ombrosE", "dois"], Digit3: ["analogicoE", "centro"],
  Digit8: ["ombrosD", "um"], Digit9: ["ombrosD", "dois"], Digit0: ["analogicoD", "centro"],
  KeyT: ["analogicoE", "cima"], KeyG: ["analogicoE", "baixo"], KeyF: ["analogicoE", "esquerda"], KeyH: ["analogicoE", "direita"],
  KeyI: ["analogicoD", "cima"], KeyK: ["analogicoD", "baixo"], KeyJ: ["analogicoD", "esquerda"], KeyL: ["analogicoD", "direita"],
};

for (const [rotulo, codigo, nome] of controles) {
  const botao = document.createElement("button");
  botao.type = "button";
  const [grupo, posicao] = layoutToque[codigo];
  botao.dataset.posicao = posicao;
  botao.textContent = grupo.startsWith("analogico") && posicao !== "centro" ? rotulo.slice(1) : rotulo;
  botao.setAttribute("aria-label", nome);
  const pressionados = new Set<number>();
  const emitir = (pressionado: boolean) => {
    tela.dispatchEvent(new KeyboardEvent(pressionado ? "keydown" : "keyup", { code: codigo, bubbles: true, cancelable: true }));
    botao.toggleAttribute("data-pressionado", pressionado);
  };
  const soltar = (ev: PointerEvent) => {
    if (pressionados.delete(ev.pointerId) && !pressionados.size) emitir(false);
  };
  botao.addEventListener("pointerdown", (ev) => {
    if (!jogoAberto || falhaDoNucleo || (ev.pointerType === "mouse" && ev.button !== 0)) return;
    ev.preventDefault();
    botao.setPointerCapture(ev.pointerId);
    if (!pressionados.size) emitir(true);
    pressionados.add(ev.pointerId);
  });
  botao.addEventListener("pointerup", soltar);
  botao.addEventListener("pointercancel", soltar);
  botao.addEventListener("lostpointercapture", soltar);
  const tecla = (ev: KeyboardEvent) => ev.code === "Space" || ev.code === "Enter";
  const idTeclado = -1;
  botao.addEventListener("keydown", ev => {
    if (!tecla(ev)) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (!jogoAberto || falhaDoNucleo || pressionados.has(idTeclado)) return;
    if (!pressionados.size) emitir(true);
    pressionados.add(idTeclado);
  });
  const soltarTecla = () => {
    if (pressionados.delete(idTeclado) && !pressionados.size) emitir(false);
  };
  botao.addEventListener("keyup", ev => {
    if (!tecla(ev)) return;
    ev.preventDefault();
    ev.stopPropagation();
    soltarTecla();
  });
  botao.addEventListener("blur", soltarTecla);
  soltarTodos.push(() => {
    if (pressionados.size) emitir(false);
    pressionados.clear();
  });
  areasToque.get(grupo)?.appendChild(botao);
}
// Dois gestos independentes, sem encaminhar o dedo esquerdo para a câmera.
const joystickUrl = new URL("/games-player/joystick-flutuante.mjs", window.location.origin).href;
void import(/* @vite-ignore */ joystickUrl).then(({ configurarJoystick, instalarJoystickFlutuante }) => {
  const config = configurarJoystick({ painel: ajustes.querySelector("[data-gamepad]")?.parentElement, area: toque,
    chave: "@NordGames:ps2:joystick-flutuante-v1", aoMudar: () => soltarTodos.forEach(soltar => soltar()) });
  for (const [lado, teclas] of [["E", ["KeyT","KeyG","KeyF","KeyH"]], ["D", ["KeyI","KeyK","KeyJ","KeyL"]]] as const) {
    const area=document.createElement("div");area.dataset.joystickLado=lado;
    area.setAttribute("role","group");area.setAttribute("aria-label",lado==="E"?"Analógico esquerdo flutuante":"Analógico direito flutuante");toque.prepend(area);
    let antes=new Set<string>();const enviar=(code:string,pressionado:boolean)=>tela.dispatchEvent(new KeyboardEvent(pressionado?"keydown":"keyup",{code,bubbles:true,cancelable:true}));
    const joy=instalarJoystickFlutuante({area,config,ativo:()=>jogoAberto&&!falhaDoNucleo&&!ajustes.open&&player.classList.contains("mostrar-controle")&&config().dinamico&&!player.classList.contains("gamepad-conectado"),
      emitir:(_id:number,x:number,y:number)=>{
        const agora=new Set<string>();
        if(x||y){
          const setor=((Math.round(Math.atan2(y,x)/(Math.PI/4))%8)+8)%8;
          for(const t of [[teclas[3]],[teclas[1],teclas[3]],[teclas[1]],[teclas[1],teclas[2]],[teclas[2]],[teclas[0],teclas[2]],[teclas[0]],[teclas[0],teclas[3]]][setor])agora.add(t);
        }
        for(const t of antes)if(!agora.has(t))enviar(t,false);
        for(const t of agora)if(!antes.has(t))enviar(t,true);
        antes=agora;
      }});
    soltarTodos.push(()=>joy.soltar());
  }
}).catch(()=>{ /* controle fixo ainda funciona se o módulo não puder carregar */ });
player.addEventListener("pointerdown",e=>{
  if(e.pointerType==="touch"&&player.classList.contains("gamepad-conectado")){
    soltarGamepad();player.classList.remove("gamepad-conectado");
  }
},true);
const moduloGamepad = new URL("/games-player/gamepad.mjs", window.location.origin).href;
const painelGamepad = ajustes.querySelector<HTMLFieldSetElement>("[data-gamepad]");
const mapaGamepad = {
  up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight",
  west: "KeyA", south: "KeyZ", north: "KeyS", east: "KeyX",
  start: "Enter", select: "Backspace",
  l1: "Digit1", l2: "Digit2", l3: "Digit3", r1: "Digit8", r2: "Digit9", r3: "Digit0",
  lxUp: "KeyT", lxDown: "KeyG", lxLeft: "KeyF", lxRight: "KeyH",
  rxUp: "KeyI", rxDown: "KeyK", rxLeft: "KeyJ", rxRight: "KeyL",
} as const;
if (painelGamepad) void import(/* @vite-ignore */ moduloGamepad).then(({ instalarGamepads }) => {
  const gamepad = instalarGamepads({
    painel: painelGamepad,
    mapa: mapaGamepad,
    ativo: () => jogoAberto && !falhaDoNucleo && !ajustes.open,
    emitir: (codigo: string, pressionado: boolean) => {
      tela.dispatchEvent(new KeyboardEvent(pressionado ? "keydown" : "keyup", { code: codigo, bubbles: true, cancelable: true }));
    },
    aoAbrirMenu:()=>{soltarTodos.forEach(soltar=>soltar());soltarGamepad();if(!ajustes.open)ajustes.showModal();},
    aoAtividade:()=>{player.classList.add("gamepad-conectado");soltarTodos.forEach(soltar=>soltar());},
    aoReconhecer: (conectado: boolean) => {
      if (conectado && matchMedia("(pointer: coarse)").matches) soltarTodos.forEach(soltar => soltar());
      player.classList.toggle("gamepad-conectado", conectado);
    },
    chave: "@NordGames:ps2:controle-fisico",
  });
  soltarGamepad = gamepad.soltar;
}).catch(() => { painelGamepad.hidden = true; });
const aplicarAjustes = new URL("/games-player/ajustes.mjs", window.location.origin).href;
void import(/* @vite-ignore */ aplicarAjustes).then(({ instalarAjustes }) => instalarAjustes({
  chave: "@NordGames:ps2:ajustes", tela, painel: elemento<HTMLDialogElement>("ajustes"),
  botao: elemento<HTMLButtonElement>("abrir-ajustes"), toque,
  soltar: () => { soltarTodos.forEach((soltar) => soltar()); soltarGamepad(); },
})).catch(() => {
  gear.addEventListener("click", () => { soltarTodos.forEach(soltar => soltar()); soltarGamepad(); if (!ajustes.open) ajustes.showModal(); });
}).finally(ajustarControleInicial);
window.addEventListener("blur", () => soltarTodos.forEach((soltar) => soltar()));
document.addEventListener("visibilitychange", () => {
  ultimoQuadro = performance.now();
  if (document.hidden) soltarTodos.forEach((soltar) => soltar());
});

function voltarBiblioteca(): void {
  if (!jogoAberto || window.confirm("Voltar encerra a sessão. O progresso que não foi salvo em um slot pode ser perdido.")) {
    jogoAberto = false; // A pessoa já confirmou a saída; evite um segundo aviso nativo.
    window.location.assign("/gestao/games?aba=biblioteca");
  }
}
trocar.addEventListener("click", voltarBiblioteca);
elemento("sair-jogo").addEventListener("click", voltarBiblioteca);
elemento("voltar-biblioteca").addEventListener("click", voltarBiblioteca);
window.addEventListener("beforeunload", (ev) => {
  if (!jogoAberto) return;
  ev.preventDefault();
  ev.returnValue = true;
});
input.addEventListener("change", () => {
  const arquivo = input.files?.item(0);
  if (arquivo) void abrir(arquivo);
});
window.addEventListener("error", evento => {
  if (!jogoAberto || falhaDoNucleo || !evento.filename) return;
  const origem = new URL(evento.filename, location.href);
  if (origem.origin === location.origin && origem.pathname === "/games-player/ps2/runtime/Play.js") {
    falha("O núcleo PS2 encontrou um erro interno com este disco. A ISO não foi alterada.", true);
  }
});
tela.addEventListener("webglcontextlost", () => falha("O navegador perdeu o acesso aos gráficos. Tente de novo em um aparelho compatível.", true));

if (verificarNavegador()) {
  estado.textContent = "Pronto para escolher um arquivo.";
  input.disabled = false;
  const jogo = new URLSearchParams(window.location.search).get("jogo");
  if (jogo) {
    estado.textContent = "Abrindo a biblioteca…";
    input.disabled = true;
    void bibliotecaLocal().then(b => b.abrirDaBiblioteca(jogo, "ps2")).then(arquivo => {
      input.disabled = false;
      void abrir(arquivo);
    }).catch(e => {
      input.disabled = false;
      estado.textContent = "Volte à biblioteca ou escolha outro disco.";
      falha(e instanceof Error ? e.message : "Não foi possível abrir o jogo da biblioteca.");
    });
  }
} else {
  estado.textContent = "Navegador incompatível com este piloto.";
  falha("O PS2 precisa de WebGL 2, WebAssembly, workers e isolamento de origem. Tente no Chrome ou Firefox atualizado em um computador; o app Android não foi validado.");
}
