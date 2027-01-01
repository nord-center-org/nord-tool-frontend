/** Histórico do clipboard (SPEC-40 E036, parte 1): a lista guardada, a busca, o prazo e o filtro de segredos. */
export const MAX_ITENS_CLIPBOARD = 200;
export const MAX_TEXTO_CLIPBOARD = 20000;
export const MAX_ETIQUETAS = 5;
export const PRAZOS_DIAS = [1, 7, 30] as const;
export type PrazoDias = (typeof PRAZOS_DIAS)[number];
export const PRAZO_PADRAO: PrazoDias = 7;
const DIA = 86_400_000;

export interface ItemClipboard { id: string; texto: string; criado: number; fixo: boolean; etiquetas: string[]; vence: number }

/** Números de cartão passam na conta de Luhn. */
function luhn(digitos: string): boolean {
  let soma = 0;
  for (let i = 0; i < digitos.length; i++) {
    let d = Number(digitos[digitos.length - 1 - i]);
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    soma += d;
  }
  return soma % 10 === 0;
}

/** Diz por que um texto não deve ser guardado (senha, código, chave, cartão), ou null se pode. */
export function motivoSegredo(texto: string): string | null {
  const t = texto.trim();
  if (!t) return "vazio";
  if (/-----BEGIN [A-Z ]*(PRIVATE KEY|CERTIFICATE)-----/.test(t)) return "chave";
  if (/\b(senha|password|passwd|pwd|token|secret|api[_-]?key)\s*[:=]/i.test(t)) return "senha";
  if (/^(sk|pk|rk)-[A-Za-z0-9_-]{16,}$|^gh[pousr]_[A-Za-z0-9]{20,}$|^AKIA[0-9A-Z]{16}$|^xox[abpr]-[A-Za-z0-9-]{10,}$|^AIza[0-9A-Za-z_-]{30,}$/.test(t)) return "chave";
  if (/^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(t)) return "chave";
  if (/^\d{4,8}$/.test(t)) return "código";
  const soDigitos = t.replace(/[\s.-]/g, "");
  if (/^\d{13,19}$/.test(soDigitos) && luhn(soDigitos)) return "cartão";
  // Uma palavra só, sem espaço, que mistura letras, números e símbolos tem jeito de senha.
  if (!/\s/.test(t) && t.length >= 8 && t.length <= 128 && !/^https?:\/\//i.test(t) && !/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(t)) {
    const tipos = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(t)).length;
    if (tipos >= 3) return "senha";
    if (t.length >= 24 && tipos >= 2 && /\d/.test(t)) return "chave";
  }
  return null;
}

export function normalizarEtiquetas(entrada: string[]): string[] {
  const vistas = new Set<string>();
  for (const bruta of entrada) {
    const e = bruta.replace(/\s+/g, " ").trim().toLowerCase().slice(0, 24);
    if (e) vistas.add(e);
  }
  return [...vistas].slice(0, MAX_ETIQUETAS);
}

/** Guarda um texto no topo. Se já existe, sobe o que existia (mantendo fixo e etiquetas). */
export function guardar(lista: ItemClipboard[], texto: string, agora: number, prazo: PrazoDias, novoId: () => string): ItemClipboard[] {
  const t = texto.slice(0, MAX_TEXTO_CLIPBOARD);
  const existente = lista.find(i => i.texto === t);
  const item: ItemClipboard = existente
    ? { ...existente, criado: agora, vence: existente.fixo ? existente.vence : agora + prazo * DIA }
    : { id: novoId(), texto: t, criado: agora, fixo: false, etiquetas: [], vence: agora + prazo * DIA };
  return limitar([item, ...lista.filter(i => i !== existente)]);
}

/** Tira os vencidos (os fixos não vencem) e o que passa do limite, sempre os não fixos mais antigos primeiro. */
export function limitar(lista: ItemClipboard[], agora?: number): ItemClipboard[] {
  const vivos = agora === undefined ? lista : lista.filter(i => i.fixo || i.vence > agora);
  if (vivos.length <= MAX_ITENS_CLIPBOARD) return vivos;
  const saem = new Set(vivos.filter(i => !i.fixo).sort((a, b) => a.criado - b.criado).slice(0, vivos.length - MAX_ITENS_CLIPBOARD).map(i => i.id));
  return vivos.filter(i => !saem.has(i.id));
}

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Fixos primeiro, depois os mais novos; a busca olha o texto e as etiquetas, sem acento. */
export function filtrar(lista: ItemClipboard[], busca: string, etiqueta?: string): ItemClipboard[] {
  const termos = semAcento(busca).split(/\s+/).filter(Boolean);
  return lista
    .filter(i => !etiqueta || i.etiquetas.includes(etiqueta))
    .filter(i => { const alvo = semAcento(`${i.texto} ${i.etiquetas.join(" ")}`); return termos.every(t => alvo.includes(t)); })
    .sort((a, b) => Number(b.fixo) - Number(a.fixo) || b.criado - a.criado);
}

export function todasEtiquetas(lista: ItemClipboard[]): string[] {
  return [...new Set(lista.flatMap(i => i.etiquetas))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function quandoVence(item: ItemClipboard, agora: number): string {
  if (item.fixo) return "Fixado, não vence";
  const dias = Math.ceil((item.vence - agora) / DIA);
  return dias <= 1 ? "Vence em até 1 dia" : `Vence em ${dias} dias`;
}

/** O que a lista mostra de um texto longo. */
export function previa(texto: string, max = 280): string {
  const t = texto.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;
}

/** Confere o que veio do armazenamento, para um dado estranho não quebrar a tela. */
export function lerLista(dado: unknown): ItemClipboard[] {
  if (!Array.isArray(dado)) return [];
  return dado.filter((i): i is ItemClipboard =>
    !!i && typeof i === "object" && typeof i.id === "string" && typeof i.texto === "string" && typeof i.criado === "number"
    && typeof i.fixo === "boolean" && Array.isArray(i.etiquetas) && i.etiquetas.every((e: unknown) => typeof e === "string") && typeof i.vence === "number");
}
