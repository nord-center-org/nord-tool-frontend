/**
 * Navegação da planilha do bloco de notas (FUNC-08): zoom pela roda com Ctrl e pela pinça, rolagem por arrasto 1 para 1
 * com inércia só no gesto rápido e a ajuda das fórmulas (sintaxe, descrição e exemplo, como no Google Sheets).
 */

export const ZOOM_MIN = 0.1;
export const ZOOM_MAX = 4;
export const PASSO_ZOOM = 0.1;
/** Giro da roda (em pixels de deltaY) que vale um passo de zoom; o touchpad manda giros pequenos, que se somam. */
export const GIRO_POR_PASSO = 50;

const arredondar = (z: number) => Math.round(z * 10) / 10;
export const limitarZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, arredondar(z)));

/**
 * Ctrl + roda: soma o giro e devolve quantos passos de zoom dar (+ aproxima, - afasta) e o que sobrou do giro.
 * deltaY negativo (roda para cima) aproxima, como no Google Sheets.
 */
export function passosDaRoda(acumulado: number, deltaY: number): { passos: number; resto: number } {
  const total = acumulado - deltaY;
  const passos = Math.trunc(total / GIRO_POR_PASSO);
  return { passos, resto: total - passos * GIRO_POR_PASSO };
}

/** Pinça: o zoom acompanha a abertura dos dedos a partir do zoom de quando a pinça começou. */
export function zoomDaPinca(zoomInicial: number, distanciaInicial: number, distanciaAtual: number): number {
  if (distanciaInicial <= 0 || distanciaAtual <= 0) return limitarZoom(zoomInicial);
  return limitarZoom(zoomInicial * (distanciaAtual / distanciaInicial));
}

/**
 * Arrasto 1 para 1: a planilha anda a mesma distância do dedo. Arrastar o dedo para a direita puxa o conteúdo junto
 * (mostra o que está à esquerda), então a rolagem diminui.
 */
export function rolagemDoArrasto(inicio: { x: number; y: number }, rolagemInicial: { esquerda: number; topo: number }, atual: { x: number; y: number }) {
  return {
    esquerda: Math.max(0, rolagemInicial.esquerda - (atual.x - inicio.x)),
    topo: Math.max(0, rolagemInicial.topo - (atual.y - inicio.y)),
  };
}

export interface Amostra { x: number; y: number; t: number }
/** Gesto rápido: acima disso (px/ms) a planilha continua andando depois de soltar. */
export const VELOCIDADE_INERCIA = 0.5;
export const ATRITO = 0.95; // por quadro de ~16 ms
export const VELOCIDADE_PARADA = 0.02;

/** Velocidade do dedo nos últimos 100 ms (px/ms). Gesto lento ou parado antes de soltar não tem inércia. */
export function velocidadeAoSoltar(amostras: Amostra[], agora: number): { vx: number; vy: number } {
  const recentes = amostras.filter(a => agora - a.t <= 100);
  if (recentes.length < 2) return { vx: 0, vy: 0 };
  const a = recentes[0], b = recentes[recentes.length - 1];
  const dt = b.t - a.t;
  if (dt <= 0) return { vx: 0, vy: 0 };
  const vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
  return Math.hypot(vx, vy) >= VELOCIDADE_INERCIA ? { vx, vy } : { vx: 0, vy: 0 };
}

/** Um quadro da inércia: anda com a velocidade e perde um pouco dela; null quando parou. */
export function quadroInercia(v: { vx: number; vy: number }, dt: number): { dx: number; dy: number; vx: number; vy: number } | null {
  const fator = Math.pow(ATRITO, dt / 16);
  const vx = v.vx * fator, vy = v.vy * fator;
  if (Math.hypot(vx, vy) < VELOCIDADE_PARADA) return null;
  return { dx: vx * dt, dy: vy * dt, vx, vy };
}

// ---------- ajuda das fórmulas ----------

export interface Parametro { name: string; detail: string; example: string; require: "m" | "o"; repeat: "y" | "n" }
export interface FuncaoAjuda { n: string; d: string; a?: string; p: Parametro[] }

/** SOMA(valor1; [valor2; …]) */
export function sintaxe(f: FuncaoAjuda): string {
  const partes = f.p.map(p => {
    let nome = p.name;
    if (p.repeat === "y") nome += "; …";
    return p.require === "o" ? `[${nome}]` : nome;
  });
  return `${f.n}(${partes.join("; ")})`;
}

/** =SOMA(A2:A100; 2) — com ";" entre os argumentos e vírgula decimal, como se escreve aqui. */
export function exemplo(f: FuncaoAjuda): string {
  const args = f.p.map(p => String(p.example ?? "").replace(/^(-?\d+)\.(\d+)$/, "$1,$2"));
  return `=${f.n}(${args.join("; ")})`;
}

/**
 * Nome da função em que o cursor está, olhando o texto até o cursor: em "=SE(A1>0;SOMA(B1" é SOMA; em
 * "=SOMA(A1);MÉDIA(" é MÉDIA; fora de parênteses ou sem "=" no começo, null. Texto entre aspas não conta.
 */
export function funcaoNoCursor(texto: string): string | null {
  if (!texto.startsWith("=")) return null;
  const pilha: (string | null)[] = [];
  let aspas = false;
  let nome = "";
  for (const ch of texto.slice(1)) {
    if (ch === '"') { aspas = !aspas; nome = ""; continue; }
    if (aspas) continue;
    if (/[\p{L}\d_.]/u.test(ch)) { nome += ch; continue; }
    if (ch === "(") pilha.push(nome ? nome.toUpperCase() : null);
    else if (ch === ")") pilha.pop();
    nome = "";
  }
  for (let i = pilha.length - 1; i >= 0; i--) if (pilha[i]) return pilha[i];
  // ainda escrevendo o nome ("=SOM"): sugere pelo começo
  return nome && /^\p{L}/u.test(nome) && !/^[A-Z]{1,3}\d+$/i.test(nome) && pilha.length === 0 ? nome.toUpperCase() : null;
}

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();

/** Busca pelo nome (o começo vem primeiro) e pela descrição, sem diferenciar acento nem maiúscula. */
export function buscarFuncoes<T extends FuncaoAjuda>(lista: T[], termo: string, limite = 60): T[] {
  const t = semAcento(termo.trim().replace(/^=/, ""));
  if (!t) return [...lista].sort((a, b) => a.n.localeCompare(b.n, "pt-BR")).slice(0, limite);
  const exato: T[] = [], comeco: T[] = [], nome: T[] = [], descricao: T[] = [];
  for (const f of lista) {
    const n = semAcento(f.n);
    if (n === t) exato.push(f);
    else if (n.startsWith(t)) comeco.push(f);
    else if (n.includes(t)) nome.push(f);
    else if (semAcento(f.d ?? "").includes(t)) descricao.push(f);
  }
  const ordem = (a: T, b: T) => a.n.length - b.n.length || a.n.localeCompare(b.n, "pt-BR");
  return [...exato, ...comeco.sort(ordem), ...nome.sort(ordem), ...descricao].slice(0, limite);
}

/** Planilha nova cresce com o uso: perto do fim (últimas 5 linhas), ganha mais 100. */
export const LINHAS_A_MAIS = 100;
export const precisaMaisLinhas = (ultimaSelecionada: number, total: number) => total > 0 && ultimaSelecionada >= total - 5;
