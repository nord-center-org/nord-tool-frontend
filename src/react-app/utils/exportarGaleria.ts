type PonteEmPartes = {
  inicioArquivo(nome: string, tipo: string): string;
  parteArquivo(id: string, base64: string): boolean;
  fimArquivo(id: string): void;
  cancelarArquivo(id: string): void;
};
type PonteDireta = {
  iniciarCopiaGaleria(nome: string, tipo: string, total: number): string;
  gravarParteGaleria(id: string, base64: string): boolean;
  concluirCopiaGaleria(id: string): boolean;
  cancelarCopiaGaleria(id: string): void;
};

export type ResultadoCopiaGaleria = "salva" | "enviada" | "solicitada";
const TAMANHO_PARTE = 256 * 1024;

export function ponteGaleria(janela: unknown): PonteDireta | PonteEmPartes | null {
  const n = (janela as { NordAndroid?: Partial<PonteEmPartes & PonteDireta> } | null)?.NordAndroid;
  if (n && n.iniciarCopiaGaleria && n.gravarParteGaleria && n.concluirCopiaGaleria && n.cancelarCopiaGaleria) return n as PonteDireta;
  if (n && n.inicioArquivo && n.parteArquivo && n.fimArquivo && n.cancelarArquivo) return n as PonteEmPartes;
  return null;
}

function base64(bytes: Uint8Array): string {
  let texto = "";
  for (let i = 0; i < bytes.length; i += 8192) texto += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(texto);
}

/** O APK 14 não garante um nome novo no Downloads compartilhado. */
function nomeDaCopiaLegada(nome: string): string {
  const sufixo = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, "0")).join("");
  const ponto = nome.lastIndexOf(".");
  return ponto > 0 ? `${nome.slice(0, ponto)}-copia-${sufixo}${nome.slice(ponto)}` : `${nome}-copia-${sufixo}`;
}

/** Só lê o Blob original. Não remonta o vídeo, não escreve na Galeria e não depende de interceptar um link blob:. */
export async function copiarGaleriaNoAndroid(blob: Blob, nome: string, tipo: string, ponte: PonteDireta | PonteEmPartes, progresso: (bytes: number) => void): Promise<ResultadoCopiaGaleria> {
  if (!blob.size) throw new Error("O arquivo está vazio.");
  const direta = "iniciarCopiaGaleria" in ponte;
  const id = direta ? ponte.iniciarCopiaGaleria(nome, tipo, blob.size) : ponte.inicioArquivo(nomeDaCopiaLegada(nome), tipo);
  if (direta && id === "PERMISSAO_ARMAZENAMENTO") {
    throw new Error("Permita o acesso ao armazenamento para salvar em Downloads e toque em Baixar de novo. Se o Android não mostrar o pedido, confira as permissões do NordTool nas configurações.");
  }
  if (!id) throw new Error("O Android não conseguiu iniciar a cópia.");
  try {
    for (let i = 0; i < blob.size; i += TAMANHO_PARTE) {
      const parte = new Uint8Array(await blob.slice(i, i + TAMANHO_PARTE).arrayBuffer());
      const conteudo = base64(parte);
      const gravou = direta ? ponte.gravarParteGaleria(id, conteudo) : ponte.parteArquivo(id, conteudo);
      if (!gravou) throw new Error("O Android não conseguiu gravar a cópia. Verifique o espaço livre e tente novamente.");
      progresso(i + parte.length);
    }
    if (direta) {
      if (!ponte.concluirCopiaGaleria(id)) throw new Error("O Android não conseguiu concluir a cópia. Verifique o espaço livre e tente novamente.");
      return "salva";
    }
    // A ponte do APK 14.0 ainda copia do cache em segundo plano. Ela não confirma a gravação para o site.
    ponte.fimArquivo(id);
    return "enviada";
  } catch (erro) {
    try { if (direta) ponte.cancelarCopiaGaleria(id); else ponte.cancelarArquivo(id); } catch { /* não oculta o erro original */ }
    throw erro;
  }
}

export async function baixarCopiaGaleria(blob: Blob, nome: string, tipo: string, progresso: (bytes: number) => void): Promise<ResultadoCopiaGaleria> {
  if (!blob.size) throw new Error("O arquivo está vazio.");
  const ponte = ponteGaleria(window);
  if (ponte) return copiarGaleriaNoAndroid(blob, nome, tipo, ponte, progresso);
  if (navigator.userAgent.includes("NordToolAndroid")) {
    throw new Error("Esta versão do app não consegue copiar o arquivo. Não desinstale o app: a gravação está na Galeria deste aparelho.");
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.rel = "noopener";
  document.body.appendChild(a);
  try { a.click(); } finally {
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10 * 60_000);
  }
  // Não há confirmação de gravação pelo navegador.
  return "solicitada";
}
