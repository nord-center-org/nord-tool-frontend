export type JogoRecente = {
  chave: string;
  tipo: "nord" | "snes" | "ps2";
  nome: string;
};

type Armazenamento = Pick<Storage, "getItem" | "setItem">;
export const LIMITE_JOGOS_RECENTES = 5;
const CONTA = /^[1-9][0-9]{0,15}$/;
const NATIVO = /^nativo-[a-z0-9-]{1,48}$/;
const IMPORTADO = /^(catalogo|local)-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;

function chaveDaConta(dono: string) {
  return CONTA.test(dono) ? "nord-games-recentes-v1:" + dono : null;
}

function validar(jogo: unknown): JogoRecente | null {
  if (!jogo || typeof jogo !== "object") return null;
  const { chave, tipo, nome } = jogo as Partial<JogoRecente>;
  if (typeof chave !== "string" || typeof nome !== "string" || !nome.trim()) return null;
  if (tipo !== "nord" && tipo !== "snes" && tipo !== "ps2") return null;
  if (!(tipo === "nord" ? NATIVO : IMPORTADO).test(chave)) return null;
  return { chave, tipo, nome: nome.trim().slice(0, 120) };
}

export function lerJogosRecentes(armazenamento: Armazenamento | undefined, dono: string): JogoRecente[] {
  const chave = chaveDaConta(dono);
  if (!chave) return [];
  try {
    const lista: unknown = JSON.parse(armazenamento?.getItem(chave) ?? "null");
    if (!Array.isArray(lista)) return [];
    const vistos = new Set<string>();
    const jogos: JogoRecente[] = [];
    for (const item of lista) {
      const jogo = validar(item);
      if (!jogo || vistos.has(jogo.chave)) continue;
      jogos.push(jogo);
      vistos.add(jogo.chave);
      if (jogos.length === LIMITE_JOGOS_RECENTES) break;
    }
    return jogos;
  } catch { return []; }
}

export function registrarJogoRecente(armazenamento: Armazenamento | undefined, dono: string, jogo: JogoRecente): JogoRecente[] {
  const chave = chaveDaConta(dono);
  if (!chave) return [];
  const atuais = lerJogosRecentes(armazenamento, dono);
  const valido = validar(jogo);
  if (!valido) return atuais;
  const atualizados = [valido, ...atuais.filter(atual => atual.chave !== valido.chave)].slice(0, LIMITE_JOGOS_RECENTES);
  try { armazenamento?.setItem(chave, JSON.stringify(atualizados)); } catch { /* armazenamento indisponível */ }
  return atualizados;
}

/**
 * SPEC-37: o nome guardado num recente nativo pode ser um nome antigo do catálogo. Na hora de mostrar, vale o nome
 * atual do jogo, achado pelo ID da chave (`nativo-<id>`); a chave guardada não muda. Importados mantêm o próprio nome.
 */
export function comNomesAtuais(jogos: JogoRecente[], nomeAtual: (id: string) => string | undefined): JogoRecente[] {
  return jogos.map(jogo => {
    if (jogo.tipo !== "nord") return jogo;
    const nome = nomeAtual(jogo.chave.slice("nativo-".length));
    return nome && nome !== jogo.nome ? { ...jogo, nome } : jogo;
  });
}
