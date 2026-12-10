const CAMINHO = "/work/nordtool-state.zip";
const VERSAO = "play-1f272327-nord-v1";
const LIMITE = 80 * 1024 * 1024;

export type VmEstadosPs2 = {
  FS: {
    readFile: (arquivo: string) => Uint8Array;
    writeFile: (arquivo: string, dados: Uint8Array) => void;
    unlink: (arquivo: string) => void;
  };
  nordStartState: (salvar: boolean) => boolean;
  nordPollState: () => number;
  nordResumeState: () => void;
};

type SlotEstadoPs2 = {versao: typeof VERSAO; checksum: string; arquivo: Uint8Array};
const aguardar = () => new Promise<void>(resolve => setTimeout(resolve, 45));

export function suportaEstadosPs2(vm: object): vm is VmEstadosPs2 {
  const x = vm as Partial<VmEstadosPs2>;
  return typeof x.nordStartState === "function" && typeof x.nordPollState === "function" &&
    typeof x.nordResumeState === "function" && typeof x.FS?.unlink === "function";
}

async function checksum(arquivo: Uint8Array) {
  const input = arquivo.buffer instanceof ArrayBuffer
    ? new Uint8Array(arquivo.buffer,arquivo.byteOffset,arquivo.byteLength)
    : new Uint8Array(arquivo);
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", input)), n => n.toString(16).padStart(2,"0")).join("");
}
function eZip(arquivo: unknown): arquivo is Uint8Array {
  return arquivo instanceof Uint8Array && arquivo.byteLength >= 22 && arquivo.byteLength <= LIMITE &&
    arquivo[0] === 0x50 && arquivo[1] === 0x4b && arquivo[2] === 3 && arquivo[3] === 4;
}

export function prepararEstadosPs2(vm: VmEstadosPs2) {
  let ocupado = false, bloqueado = false;
  function limpar() {
    try { vm.FS.unlink(CAMINHO); } catch { /* Arquivo temporário ainda não existe. */ }
  }
  async function rodar(salvar: boolean) {
    if (bloqueado || !vm.nordStartState(salvar)) {
      throw Error("O núcleo não aceitou a operação de save. Reabra o jogo e tente novamente.");
    }
    const prazo = performance.now() + 30000;
    while (performance.now() < prazo) {
      const retorno = vm.nordPollState();
      if (retorno === 1) return;
      if (retorno !== 0) throw Error(salvar ? "O núcleo não conseguiu capturar o estado." : "O núcleo recusou o estado.");
      await aguardar();
    }
    // Não remova o arquivo: o worker ainda pode estar escrevendo ou lendo.
    bloqueado = true;
    throw Error("O núcleo não terminou a operação. Reabra o jogo antes de tentar outro save.");
  }
  async function capturarZip() {
    limpar();
    await rodar(true);
    const arquivo = vm.FS.readFile(CAMINHO);
    if (!eZip(arquivo)) throw Error("O estado do PS2 está vazio ou acima do limite do slot.");
    return arquivo;
  }
  async function tarefa<T>(executar: () => Promise<T>) {
    if (ocupado || bloqueado) throw Error("Outra operação de save está em andamento ou o jogo precisa ser reaberto.");
    ocupado = true;
    try { return await executar(); }
    finally { if (!bloqueado) limpar(); ocupado = false; }
  }
  return {
    get ocupado() { return ocupado; },
    get disponivel() { return !bloqueado; },
    capturar: () => tarefa(async (): Promise<SlotEstadoPs2> => {
      const arquivo = await capturarZip();
      return {versao:VERSAO, checksum:await checksum(arquivo), arquivo};
    }),
    restaurar: (entrada: unknown) => tarefa(async () => {
      const estado = entrada as Partial<SlotEstadoPs2> | null;
      if (estado?.versao !== VERSAO || !eZip(estado.arquivo) || estado.checksum !== await checksum(estado.arquivo)) {
        throw Error("Save incompatível ou corrompido. A partida atual não foi alterada.");
      }
      // O deserializador nativo pode falhar depois de tocar a VM. Faça um
      // checkpoint efêmero antes e não o grave em slot nem em outro jogo.
      const anterior = await capturarZip();
      const aplicar = async (dados: Uint8Array) => {
        limpar();
        vm.FS.writeFile(CAMINHO, dados);
        await rodar(false);
        vm.nordResumeState();
      };
      try { await aplicar(estado.arquivo); }
      catch {
        if (!bloqueado) {
          try { await aplicar(anterior); }
          catch { bloqueado = true; }
        }
        throw Error(bloqueado
          ? "Não consegui recuperar a partida atual. Reabra o jogo; os slots anteriores foram mantidos."
          : "Não foi possível carregar este estado. A partida anterior foi recuperada.");
      }
    }),
  };
}
