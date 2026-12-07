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
let vm: VmPs2 | undefined;
let jogoAberto = false;
let falhaDoNucleo = false;
let medicao: number | undefined;
let intervalAbertura: number | undefined;

function falha(mensagem: string, reiniciar = false): void {
  aviso.textContent = mensagem;
  aviso.hidden = false;
  if (reiniciar) {
    falhaDoNucleo = true;
    estado.textContent = "O emulador parou.";
    input.disabled = true;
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
    jogoAberto = true;
    trocar.hidden = false;
    estado.textContent = "Iniciando o disco…";
    tela.focus({ preventScroll: true });
    nucleo.bootDiscImage("disco.iso");
    // Contar os quadros que o próprio núcleo produz, não o refresh do browser.
    let algumQuadro = false;
    medicao = window.setInterval(() => {
      const quadros = nucleo.getFrames();
      nucleo.clearStats();
      if (quadros > 0) {
        if (!algumQuadro) {
          estado.textContent = `Emulação iniciada: ${nome}`;
          algumQuadro = true;
          aviso.hidden = true;
        }
        fps.textContent = `${quadros} quadros/s`;
      } else if (algumQuadro) {
        fps.textContent = "Sem novos quadros";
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
const aplicarAjustes = "/games-player/ajustes.mjs";
void import(/* @vite-ignore */ aplicarAjustes).then(({ instalarAjustes }) => instalarAjustes({
  chave: "@NordGames:ps2:ajustes", tela, painel: elemento<HTMLDialogElement>("ajustes"),
  botao: elemento<HTMLButtonElement>("abrir-ajustes"), toque,
  soltar: () => soltarTodos.forEach((soltar) => soltar()),
})).catch(() => { elemento<HTMLButtonElement>("abrir-ajustes").hidden = true; });
window.addEventListener("blur", () => soltarTodos.forEach((soltar) => soltar()));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) soltarTodos.forEach((soltar) => soltar());
});

trocar.addEventListener("click", () => {
  if (!jogoAberto || window.confirm("Trocar o disco encerra esta sessão. O piloto não guarda os saves ao sair.")) {
    jogoAberto = false; // A pessoa já confirmou a troca; evite um segundo aviso nativo.
    window.location.assign("/gestao/games?aba=biblioteca");
  }
});
window.addEventListener("beforeunload", (ev) => {
  if (!jogoAberto) return;
  ev.preventDefault();
  ev.returnValue = true;
});
input.addEventListener("change", () => {
  const arquivo = input.files?.item(0);
  if (arquivo) void abrir(arquivo);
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
