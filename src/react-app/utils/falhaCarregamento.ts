/**
 * Diz se o erro veio de um pedaço da tela que não chegou (rede caiu ou saiu uma versão nova e o arquivo antigo
 * sumiu). Nesse caso tentar de novo na mesma página repete o erro, porque o carregamento fica guardado; só
 * recarregar a página resolve.
 */
export function ehFalhaDeCarregamento(erro: unknown): boolean {
  if (!erro || typeof erro !== "object") return false;
  const { name, message } = erro as { name?: unknown; message?: unknown };
  if (name === "ChunkLoadError") return true;
  const texto = typeof message === "string" ? message : "";
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i.test(texto);
}
