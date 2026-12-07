export type JogoLocal = {
  id: string;
  tipo: "snes" | "ps2";
  nome: string;
  bytes: number;
  capa?: Blob;
  idConta?: string;
};

type BibliotecaLocal = {
  listar(dono: string): Promise<JogoLocal[]>;
  importar(dono: string, arquivo: File, progresso?: (pct: number) => void): Promise<JogoLocal>;
  abrirDaBiblioteca(id: string, tipo: JogoLocal["tipo"]): Promise<File>;
  trocarCapa(dono: string, id: string, imagem: File): Promise<Blob>;
  vincularConta(dono: string, id: string, idConta: string): Promise<void>;
  remover(dono: string, id: string): Promise<void>;
};

export function bibliotecaLocal(): Promise<BibliotecaLocal> {
  const caminho = "/games-player/biblioteca.mjs";
  return import(/* @vite-ignore */ caminho);
}
