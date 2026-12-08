import "./ps2Player.css";
import { bibliotecaLocal } from "./bibliotecaLocal";
import { DiscoPs2, validarDiscoPs2 } from "./discoPs2";

type VmPs2 = {
  FS: { mkdir: (pasta: string) => void };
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

function falha(mensagem: string, reiniciar = false): void {
  aviso.textContent = mensagem;
  aviso.hidden = false;
  if (reiniciar) {
    if (ajustes.open) ajustes.close();
    mostrarSessao(false);
    soltarGamepad();
    falhaDoNucleo = true;
    jogoAberto = false;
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
  const codigo = new URL("Play.js", base).href;
  const modulo: { default: InstanciarPs2 } = await import(/* @vite-ignore */ codigo);
  const instancia = await modulo.default({
    locateFile: (arquivo) => new URL(arquivo, base).href,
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
  } catch {
    falha("Não foi possível iniciar a emulação. Tente outro disco ou navegador.", true);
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

for (const [rotulo, codigo, nome] of controles) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = rotulo;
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
    if (!jogoAberto || falhaDoNucleo) return;
    ev.preventDefault();
    botao.setPointerCapture(ev.pointerId);
    if (!pressionados.size) emitir(true);
    pressionados.add(ev.pointerId);
  });
  botao.addEventListener("pointerup", soltar);
  botao.addEventListener("pointercancel", soltar);
  botao.addEventListener("lostpointercapture", soltar);
  soltarTodos.push(() => {
    if (pressionados.size) emitir(false);
    pressionados.clear();
  });
  toque.appendChild(botao);
}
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
  if (!jogoAberto || window.confirm("Voltar encerra esta sessão. O piloto não guarda os saves ao sair.")) {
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
