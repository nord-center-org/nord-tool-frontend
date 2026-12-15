// The pinned web core backs memory cards with directories, not full VM states.
export const PS2_CARTOES = ["/home/web_user/.local/share/Play Data Files/vfs/mc0", "/home/web_user/.local/share/Play Data Files/vfs/mc1"] as const;
const MAX_ARQUIVOS = 512;
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_NIVEIS = 8;
export type FsCartaoPs2 = {
  mkdir: (pasta: string) => void;
  mkdirTree: (pasta: string) => void;
  readdir: (pasta: string) => string[];
  stat: (arquivo: string) => { mode: number; size: number };
  isDir: (modo: number) => boolean;
  isFile: (modo: number) => boolean;
  readFile: (arquivo: string) => Uint8Array;
  writeFile: (arquivo: string, bytes: Uint8Array) => void;
};
type ArquivoCartao = { cartao: 0 | 1; partes: string[]; bytes: Uint8Array };
export type CopiaCartaoPs2 = { versao: 1; arquivos: ArquivoCartao[] };

function nomeSeguro(s: unknown): s is string {
  return typeof s === "string" && s.length > 0 && s.length <= 128 && s !== "." && s !== ".."
    && !s.includes("/") && !s.includes("\\") && !s.includes("\0");
}
function verificarLimite(total: number, qtd: number) {
  if (total > MAX_BYTES || qtd > MAX_ARQUIVOS) throw Error("Os cartões excedem o limite deste slot.");
}

// A VM pode usar os cartões enquanto roda. Copia duas vezes e rejeita diferenças:
// não grava uma foto parcial enquanto o jogo está justamente salvando.
export function capturarCartoesPs2(fs: FsCartaoPs2): CopiaCartaoPs2 {
  const copiar = () => {
    const arquivos: ArquivoCartao[] = [];
    let total = 0;
    const andar = (cartao: 0 | 1, partes: string[]) => {
      const dir = [PS2_CARTOES[cartao], ...partes].join("/");
      if (partes.length >= MAX_NIVEIS) throw Error("O cartão possui pastas profundas demais.");
      for (const nome of fs.readdir(dir).filter(x=>x!=="."&&x!=="..").sort()) {
        if (!nomeSeguro(nome)) throw Error("Nome de arquivo inválido no cartão.");
        const path = dir + "/" + nome;
        const stat = fs.stat(path);
        if (fs.isDir(stat.mode)) andar(cartao, [...partes,nome]);
        else if (fs.isFile(stat.mode)) {
          verificarLimite(total + stat.size, arquivos.length + 1);
          const bytes = fs.readFile(path).slice();
          total += bytes.byteLength;
          verificarLimite(total, arquivos.length + 1);
          arquivos.push({cartao,partes:[...partes,nome],bytes});
        }
      }
    };
    andar(0, []); andar(1, []);
    return arquivos;
  };
  const primeira = copiar(), segunda = copiar();
  if (!primeira.length) throw Error("Salve primeiro no menu do próprio jogo. Os cartões ainda estão vazios.");
  if (primeira.length !== segunda.length || primeira.some((v,i) =>
    v.cartao !== segunda[i].cartao || v.partes.join("/") !== segunda[i].partes.join("/")
    || v.bytes.length !== segunda[i].bytes.length || v.bytes.some((n,j)=>n!==segunda[i].bytes[j]))) {
    throw Error("O jogo está escrevendo no cartão. Espere o ícone de salvar sumir e tente outra vez.");
  }
  return {versao:1,arquivos:primeira};
}

export function validarCopiaCartaoPs2(dados: unknown): CopiaCartaoPs2 {
  if (!dados || typeof dados!=="object") throw Error("Cópia de cartão incompatível.");
  const {versao,arquivos} = dados as Partial<CopiaCartaoPs2>;
  if (versao!==1 || !Array.isArray(arquivos) || !arquivos.length) throw Error("Cópia de cartão incompatível.");
  const chaves = new Set<string>();
  let total = 0;
  for (const arq of arquivos) {
    if (!arq || (arq.cartao!==0&&arq.cartao!==1) || !Array.isArray(arq.partes) || !arq.partes.length
      || arq.partes.length>MAX_NIVEIS || !arq.partes.every(nomeSeguro) || !(arq.bytes instanceof Uint8Array)) {
      throw Error("Arquivo inválido na cópia do cartão.");
    }
    const id = arq.cartao + ":" + arq.partes.join("/");
    if (chaves.has(id)) throw Error("A cópia contém arquivos duplicados.");
    chaves.add(id);
    total += arq.bytes.byteLength;
    verificarLimite(total,chaves.size);
  }
  // Um arquivo não pode ser também ancestral de outro arquivo.
  for (const id of chaves) {
    for (let c = id.lastIndexOf("/"); c >= 0; c = id.lastIndexOf("/", c-1)) {
      if (chaves.has(id.slice(0,c))) throw Error("A cópia contém caminho incompatível.");
    }
  }
  return {versao:1,arquivos};
}

/** Restaurar apenas em uma VM nova antes do primeiro boot. Não apaga nem substitui arquivos. */
export function restaurarCartoesPs2(fs: FsCartaoPs2, dados: unknown) {
  const {arquivos} = validarCopiaCartaoPs2(dados);
  for (const raiz of PS2_CARTOES) {
    if (fs.readdir(raiz).some(n => n !== "." && n !== "..")) throw Error("Os cartões da sessão não estão vazios. Reinicie antes de carregar.");
  }
  for (const {cartao,partes,bytes} of arquivos) {
    const pasta = [PS2_CARTOES[cartao], ...partes.slice(0,-1)].join("/");
    fs.mkdirTree(pasta);
    fs.writeFile(pasta + "/" + partes[partes.length-1], bytes);
  }
}
