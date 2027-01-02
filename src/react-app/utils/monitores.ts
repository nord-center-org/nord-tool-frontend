/**
 * Painel de monitores, parte 1 (SPEC-40 E106): confere o que o Exe devolve (src-tauri/src/monitores.rs) e diz em
 * palavras simples como cada monitor está e o que ele aceita. Parte 2: a troca com segurança, que volta sozinha se a
 * pessoa não confirmar (`lerTroca`).
 */
export interface Modo { largura: number; altura: number; frequencia: number }
export interface Monitor {
  dispositivo: string; nome: string; placa: string; principal: boolean; x: number; y: number;
  atual: Modo; bits: number; orientacao: number; escala: number | null; modos: Modo[];
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : 0);
const texto = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 200) : "");
const modo = (v: unknown): Modo | null => {
  const m = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const r = { largura: num(m.largura), altura: num(m.altura), frequencia: num(m.frequencia) };
  return r.largura > 0 && r.altura > 0 ? r : null;
};

/** Confere a resposta do Exe; monitor sem modo atual sai, e resposta que não é lista devolve null. */
export function lerMonitores(v: unknown): Monitor[] | null {
  if (!Array.isArray(v)) return null;
  return v.flatMap(item => {
    const x = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const atual = modo(x.atual);
    if (!atual) return [];
    const modos = Array.isArray(x.modos) ? x.modos.map(modo).filter((m): m is Modo => !!m).slice(0, 400) : [];
    const escala = typeof x.escala === "number" && x.escala >= 50 && x.escala <= 500 ? Math.round(x.escala) : null;
    return [{ dispositivo: texto(x.dispositivo), nome: texto(x.nome) || "Monitor", placa: texto(x.placa), principal: x.principal === true, x: num(x.x), y: num(x.y), atual, bits: num(x.bits), orientacao: num(x.orientacao) & 3, escala, modos }];
  }).sort((a, b) => Number(b.principal) - Number(a.principal) || a.x - b.x || a.y - b.y);
}

const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);
const CONHECIDAS: Record<string, string> = { "16:9": "16:9", "8:5": "16:10", "4:3": "4:3", "5:4": "5:4", "64:27": "21:9", "43:18": "21:9", "12:5": "21:9", "32:9": "32:9", "3:2": "3:2" };
export function proporcao(largura: number, altura: number): string {
  const [w, h] = largura >= altura ? [largura, altura] : [altura, largura];
  const d = mdc(w, h);
  const chave = `${w / d}:${h / d}`;
  return CONHECIDAS[chave] ?? (Math.abs(w / h - 16 / 9) < 0.02 ? "16:9" : Math.abs(w / h - 21 / 9) < 0.05 ? "21:9" : chave);
}

export const rotuloModo = (m: Modo) => `${m.largura} × ${m.altura}${m.frequencia > 1 ? ` a ${m.frequencia} Hz` : ""}`;
export const ORIENTACOES = ["Paisagem", "Retrato", "Paisagem invertida", "Retrato invertido"];

/** A maior resolução que o monitor aceita: costuma ser a nativa do painel. */
export function maiorResolucao(m: Monitor): Modo | null {
  return m.modos.reduce<Modo | null>((r, x) => (!r || x.largura * x.altura > r.largura * r.altura ? x : r), null);
}

/** As frequências aceitas na resolução atual, da maior para a menor. */
export function frequenciasNaAtual(m: Monitor): number[] {
  return [...new Set(m.modos.filter(x => x.largura === m.atual.largura && x.altura === m.atual.altura && x.frequencia > 1).map(x => x.frequencia))].sort((a, b) => b - a);
}

/** Avisos simples: resolução abaixo da maior aceita e frequência abaixo da maior na mesma resolução. */
export function avisos(m: Monitor): string[] {
  const saida: string[] = [];
  const girado = m.orientacao % 2 === 1;
  const [w, h] = girado ? [m.atual.altura, m.atual.largura] : [m.atual.largura, m.atual.altura];
  const maior = maiorResolucao(m);
  if (maior && maior.largura * maior.altura > w * h) saida.push(`Está em ${w} × ${h}, mas o monitor aceita até ${maior.largura} × ${maior.altura}. Abaixo da resolução do próprio monitor a imagem pode ficar borrada.`);
  const freq = frequenciasNaAtual({ ...m, atual: { ...m.atual, largura: w, altura: h } });
  if (freq.length && freq[0] > m.atual.frequencia + 1) saida.push(`Está a ${m.atual.frequencia} Hz, mas aceita até ${freq[0]} Hz nesta resolução. Mais Hz deixa o movimento mais suave.`);
  return saida;
}

/** Caixas do desenho da posição dos monitores, no espaço da área de trabalho. */
export function desenho(lista: Monitor[]): { x: number; y: number; w: number; h: number }[] {
  return lista.map(m => (m.orientacao % 2 === 1 && m.atual.largura > m.atual.altura
    ? { x: m.x, y: m.y, w: m.atual.altura, h: m.atual.largura }
    : { x: m.x, y: m.y, w: m.atual.largura, h: m.atual.altura }));
}

/** Parte 2: a troca que espera a confirmação, como o Exe devolve. */
export interface Troca { dispositivo: string; antes: Modo; novo: Modo; segundos: number; monitores: number; faltaram: number }

export function lerTroca(v: unknown): Troca | null {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const antes = modo(x.antes), novo = modo(x.novo), segundos = num(x.segundos);
  return antes && novo && segundos > 0 && segundos <= 60 ? { dispositivo: texto(x.dispositivo), antes, novo, segundos, monitores: Math.max(1, num(x.monitores)), faltaram: Math.max(0, num(x.faltaram)) } : null;
}

/** A chave de um modo na lista de escolha ("1920x1080@60") e o caminho de volta. */
export const chaveModo = (m: Modo) => `${m.largura}x${m.altura}@${m.frequencia}`;
export const modoDaChave = (lista: Modo[], chave: string) => lista.find(m => chaveModo(m) === chave) ?? null;

/** Parte 3: os perfis guardados, com o modo de cada monitor. */
export interface Perfil { nome: string; itens: { dispositivo: string; monitor: string; modo: Modo }[] }

export function lerPerfis(v: unknown): Perfil[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap(p => {
    const x = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
    const itens = (Array.isArray(x.itens) ? x.itens : []).flatMap(i => {
      const y = (i && typeof i === "object" ? i : {}) as Record<string, unknown>;
      const m = modo(y.modo);
      return m ? [{ dispositivo: texto(y.dispositivo), monitor: texto(y.monitor) || "Monitor", modo: m }] : [];
    });
    return texto(x.nome) && itens.length ? [{ nome: texto(x.nome), itens }] : [];
  });
}

/** "Jogo: 1920 × 1080 a 144 Hz e 1280 × 720 a 60 Hz". */
export const resumoPerfil = (p: Perfil) => `${p.nome}: ${p.itens.map(i => rotuloModo(i.modo)).join(" e ")}`;
