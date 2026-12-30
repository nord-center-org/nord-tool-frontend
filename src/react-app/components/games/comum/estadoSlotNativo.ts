import { rng, sementeDoRng } from "../../../utils/games/rngEstado.ts";

export interface AdaptadorSlotNativo {
  id: string;
  config: string;
  salvar(): unknown;
  carregar(dados: unknown): boolean;
}

const LIMITE = 750_000;
const MAX_NOS = 30_000;
const BLOQUEADAS = new Set(["constructor", "prototype", "__proto__"]);
function invalido(): never { throw new Error("Estado do jogo inválido ou indisponível."); }

// Grafo em vez de JSON.stringify diretamente: no Four Colors, por exemplo, a carta
// comprada precisa continuar sendo o mesmo objeto que a carta na mão.
export function codificarEstadoNativo(valor: unknown): string {
  const vistos = new Map<object, number>();
  const nos: unknown[] = [];
  const ir = (v: unknown, nivel: number): unknown => {
    if (nivel > 64) return invalido();
    if (v === null || typeof v === "boolean" || typeof v === "string") return v;
    if (typeof v === "number") return Number.isFinite(v) ? (Object.is(v, -0) ? ["n", "-0"] : v) : ["n", String(v)];
    if (v === undefined) return ["u"];
    if (typeof v !== "object" && typeof v !== "function") return invalido();
    const id = vistos.get(v);
    if (id !== undefined) return ["r", id];
    if (nos.length >= MAX_NOS) return invalido();
    const i = nos.length;
    vistos.set(v, i); nos.push(null);
    if (typeof v === "function") {
      const semente = sementeDoRng(v as () => number);
      if (semente === undefined) return invalido();
      nos[i] = ["g", semente];
    } else if (Array.isArray(v)) nos[i] = ["a", Array.from(v, item => ir(item, nivel + 1))];
    else if (v instanceof Map) nos[i] = ["m", [...v].map(([k, x]) => [ir(k, nivel + 1), ir(x, nivel + 1)])];
    else if (v instanceof Set) nos[i] = ["s", [...v].map(item => ir(item, nivel + 1))];
    else {
      const p = Object.getPrototypeOf(v);
      if (p !== Object.prototype && p !== null) return invalido();
      nos[i] = ["o", Object.entries(v).map(([k, x]) => {
        if (BLOQUEADAS.has(k)) return invalido();
        return [k, ir(x, nivel + 1)];
      })];
    }
    return ["r", i];
  };
  const raiz = ir(valor, 0);
  const json = JSON.stringify([raiz, nos]);
  return json.length <= LIMITE ? json : invalido();
}

export function decodificarEstadoNativo(texto: string): unknown {
  if (texto.length > LIMITE) return invalido();
  const lido: unknown = JSON.parse(texto);
  if (!Array.isArray(lido) || lido.length !== 2 || !Array.isArray(lido[1]) || lido[1].length > MAX_NOS) return invalido();
  const nos: unknown[] = lido[1];
  const cache = new Map<number, unknown>();
  const ir = (v: unknown, nivel: number): unknown => {
    if (nivel > 64) return invalido();
    if (v === null || typeof v === "boolean" || typeof v === "string" || (typeof v === "number" && Number.isFinite(v))) return v;
    if (!Array.isArray(v)) return invalido();
    if (v[0] === "u" && v.length === 1) return undefined;
    if (v[0] === "n" && v.length === 2) {
      if (v[1] === "Infinity") return Infinity;
      if (v[1] === "-Infinity") return -Infinity;
      if (v[1] === "NaN") return NaN;
      if (v[1] === "-0") return -0;
      return invalido();
    }
    const id: unknown = v[1];
    if (v[0] !== "r" || v.length !== 2 || typeof id !== "number" || !Number.isInteger(id) || id < 0 || id >= nos.length) return invalido();
    if (cache.has(id)) return cache.get(id);
    const no: unknown = nos[id];
    if (!Array.isArray(no) || no.length !== 2) return invalido();
    const [tag, valor] = no;
    if (tag === "g" && Number.isSafeInteger(valor) && valor >= 0 && valor <= 0xffffffff) {
      const funcao = rng(valor);
      cache.set(id, funcao);
      return funcao;
    }
    if (!Array.isArray(valor)) return invalido();
    if (tag === "a") {
      const r: unknown[] = []; cache.set(id, r);
      for (const x of valor) r.push(ir(x, nivel + 1));
      return r;
    }
    if (tag === "s") {
      const r = new Set<unknown>(); cache.set(id, r);
      for (const x of valor) r.add(ir(x, nivel + 1));
      return r;
    }
    if (tag === "m") {
      const r = new Map<unknown, unknown>(); cache.set(id, r);
      for (const x of valor) {
        if (!Array.isArray(x) || x.length !== 2) return invalido();
        r.set(ir(x[0], nivel + 1), ir(x[1], nivel + 1));
      }
      return r;
    }
    if (tag === "o") {
      const r: Record<string, unknown> = {}; cache.set(id, r);
      for (const x of valor) {
        if (!Array.isArray(x) || x.length !== 2 || typeof x[0] !== "string" || BLOQUEADAS.has(x[0]) || Object.prototype.hasOwnProperty.call(r, x[0])) return invalido();
        r[x[0]] = ir(x[1], nivel + 1);
      }
      return r;
    }
    return invalido();
  };
  return ir(lido[0], 0);
}

// Detecta truncamento/edição acidental; não é proteção criptográfica.
function checksum(texto: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

export function criarSlotNativo<T extends { estado: object | null }>(
  id: string, regras: readonly unknown[],
  vagas: ReadonlyArray<{ bot: string | null; reserva?: boolean; controle?: number; gamepad?: number; privada?: boolean }>,
  ler: () => T, aplicar: (estado: T) => void, dinamico=false,
): AdaptadorSlotNativo {
  const configAtual=()=>JSON.stringify([regras, vagas.map(v => [v.bot, !!v.reserva, v.controle ?? null, v.gamepad ?? null, !!v.privada])]);
  const inicial=configAtual(),config=()=>dinamico?configAtual():inicial;
  return {
    id, get config(){return config();},
    salvar() {
      const atual = ler();
      if (!atual.estado) return invalido();
      const corpo = codificarEstadoNativo(atual);
      return { versao: 1, id, config:config(), corpo, checksum: checksum(corpo) };
    },
    carregar(dados) {
      if (!dados || typeof dados !== "object") return false;
      const d = dados as Record<string, unknown>;
      if (d.versao !== 1 || d.id !== id || d.config !== config() || typeof d.corpo !== "string" || d.corpo.length > LIMITE || checksum(d.corpo) !== d.checksum) return false;
      const anterior = ler();
      let novo: T;
      try {
        const lido = decodificarEstadoNativo(d.corpo);
        if (!lido || typeof lido !== "object" || !("estado" in lido) || !lido.estado || typeof lido.estado !== "object") return false;
        if (Object.keys(anterior).some(k => !Object.prototype.hasOwnProperty.call(lido, k))) return false;
        novo = lido as T;
      } catch { return false; }
      try { aplicar(novo); return true; }
      catch { aplicar(anterior); return false; }
    },
  };
}
