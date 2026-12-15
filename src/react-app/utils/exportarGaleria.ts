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
const TEMPO_ENDERECO_DOWNLOAD_MS = 10 * 60_000;

export function ponteGaleria(janela: unknown): PonteDireta | PonteEmPartes | null {
  const n = (janela as { NordAndroid?: Partial<PonteEmPartes & PonteDireta> } | null)?.NordAndroid;
  if (n && typeof n.iniciarCopiaGaleria === "function" && typeof n.gravarParteGaleria === "function"
    && typeof n.concluirCopiaGaleria === "function" && typeof n.cancelarCopiaGaleria === "function") return n as PonteDireta;
  if (n && typeof n.inicioArquivo === "function" && typeof n.parteArquivo === "function"
    && typeof n.fimArquivo === "function" && typeof n.cancelarArquivo === "function") return n as PonteEmPartes;
  return null;
}

function base64(bytes: Uint8Array): string {
  let texto = "";
  for (let i = 0; i < bytes.length; i += 8192) texto += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(texto);
}

/** FileReader também funciona nos WebViews que ainda não expõem Blob.arrayBuffer(). */
async function lerParte(blob: Blob): Promise<string> {
  if (typeof FileReader !== "function") return base64(new Uint8Array(await blob.arrayBuffer()));
  return new Promise<string>((resolve, reject) => {
    const leitor = new FileReader();
    const falhou = () => reject(new Error("O vídeo não pôde ser lido. Mantenha o original na Galeria e tente novamente."));
    leitor.onerror = falhou;
    leitor.onabort = falhou;
    leitor.onload = () => {
      const resultado = leitor.result;
      if (typeof resultado !== "string") { falhou(); return; }
      const prefixo = resultado.indexOf(";base64,");
      if (prefixo < 0) { falhou(); return; }
      resolve(resultado.slice(prefixo + ";base64,".length));
    };
    leitor.readAsDataURL(blob);
  });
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
  const direta = "iniciarCopiaGaleria" in ponte && typeof ponte.iniciarCopiaGaleria === "function"
    && typeof ponte.gravarParteGaleria === "function" && typeof ponte.concluirCopiaGaleria === "function"
    && typeof ponte.cancelarCopiaGaleria === "function" ? ponte : null;
  const legada = "inicioArquivo" in ponte ? ponte : null;
  const id = direta ? direta.iniciarCopiaGaleria(nome, tipo, blob.size) : legada?.inicioArquivo(nomeDaCopiaLegada(nome), tipo);
  if (direta && id === "PERMISSAO_ARMAZENAMENTO") {
    throw new Error("Permita o acesso ao armazenamento para salvar em Downloads e toque em Baixar de novo. Se o Android não mostrar o pedido, confira as permissões do NordTool nas configurações.");
  }
  if (!id) throw new Error("O Android não conseguiu iniciar a cópia.");
  try {
    for (let i = 0; i < blob.size; i += TAMANHO_PARTE) {
      const fim = Math.min(i + TAMANHO_PARTE, blob.size);
      const conteudo = await lerParte(blob.slice(i, fim));
      const gravou = direta ? direta.gravarParteGaleria(id, conteudo) : legada?.parteArquivo(id, conteudo);
      if (!gravou) throw new Error("O Android não conseguiu gravar a cópia. Verifique o espaço livre e tente novamente.");
      progresso(fim);
    }
    if (direta) {
      if (!direta.concluirCopiaGaleria(id)) throw new Error("O Android não conseguiu concluir a cópia. Verifique o espaço livre e tente novamente.");
      return "salva";
    }
    // A ponte do APK 14.0 ainda copia do cache em segundo plano. Ela não confirma a gravação para o site.
    legada?.fimArquivo(id);
    return "enviada";
  } catch (erro) {
    try { if (direta) direta.cancelarCopiaGaleria(id); else legada?.cancelarArquivo(id); } catch { /* não oculta o erro original */ }
    throw erro;
  }
}

export async function baixarCopiaGaleria(blob: Blob, nome: string, tipo: string, progresso: (bytes: number) => void): Promise<ResultadoCopiaGaleria> {
  if (!blob.size) throw new Error("O arquivo está vazio.");
  const ponte = ponteGaleria(window);
  if (ponte) return copiarGaleriaNoAndroid(blob, nome, tipo, ponte, progresso);
  // APKs antigos que já interceptam cliques blob: podem salvar pelo próprio clique,
  // mesmo sem a ponte por partes. Só usamos o caminho se o APK instalou a interceptação.
  const apk = navigator.userAgent.includes("NordToolAndroid");
  if (apk && !(window as Window & { __nordAndroid?: boolean }).__nordAndroid) {
    throw new Error("Esta versão do app não consegue copiar o arquivo. Não desinstale o app: a gravação está na Galeria deste aparelho.");
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.rel = "noopener";
  document.body.appendChild(a);
  try { a.click(); } finally {
    // O navegador pode assumir a URL somente depois do retorno do evento.
    // Remover o link imediatamente cancela a navegação em alguns WebViews.
    window.setTimeout(() => a.remove(), 1000);
    window.setTimeout(() => URL.revokeObjectURL(url), TEMPO_ENDERECO_DOWNLOAD_MS);
  }
  // Não há confirmação de gravação pelo navegador.
  return apk ? "enviada" : "solicitada";
}
