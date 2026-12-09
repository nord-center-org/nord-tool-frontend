export type JogoLocal = {
  id: string;
  tipo: "snes" | "ps2";
  nome: string;
  titulo?: string;
  bytes: number;
  capa?: Blob;
  idConta?: string;
};

type BibliotecaLocal = {
  shaDosBytes(bytes: ArrayBuffer): Promise<string>;
  listar(dono: string): Promise<JogoLocal[]>;
  importar(dono: string, arquivo: File, progresso?: (pct: number) => void): Promise<JogoLocal>;
  importarIsoEmBlocos(dono: string, meta: { id: string; nome: string; bytes: number }, receber: (escrever: (bloco: Blob, inicio: number) => Promise<void>) => Promise<void>): Promise<JogoLocal>;
  abrirDaBiblioteca(id: string, tipo: JogoLocal["tipo"]): Promise<File>;
  trocarCapa(dono: string, id: string, imagem: File): Promise<Blob>;
  vincularConta(dono: string, id: string, idConta: string): Promise<void>;
  renomear(dono: string, id: string, nome: string): Promise<JogoLocal>;
  trocarIso(dono: string, id: string, arquivo: File, progresso?: (pct: number) => void): Promise<JogoLocal>;
  remover(dono: string, id: string): Promise<void>;
};

export function bibliotecaLocal(): Promise<BibliotecaLocal> {
  // URL absoluta: o Vite nao deve reescrever este modulo estatico para ?import.
  const caminho = new URL("/games-player/biblioteca.mjs", window.location.origin).href;
  return import(/* @vite-ignore */ caminho);
}
