const CHAVE = "nordtool-snes-dispositivo-v1";
const IDENTIFICADOR = /^[0-9a-f]{32}$/;
let temporario: string | undefined;

function criar() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, "0")).join("");
}

export function cabecalhoDispositivoSnes(): Record<string, string> {
  let id: string;
  try {
    const registrado = localStorage.getItem(CHAVE);
    if (registrado && IDENTIFICADOR.test(registrado)) id = registrado;
    else {
      id = temporario ??= criar();
      localStorage.setItem(CHAVE, id);
    }
  } catch {
    // Persistência bloqueada: mantém o aparelho enquanto esta aba estiver aberta.
    id = temporario ??= criar();
  }
  return { "X-Nord-Snes-Device": id };
}
