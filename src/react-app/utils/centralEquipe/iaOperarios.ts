/**
 * Operários do canteiro com decisão própria (IA de utilidade, toda local, sem serviço externo).
 *
 * Cada operário tem função, personalidade e necessidades (energia, sede, vontade de conversar). Quando termina o
 * que estava fazendo, dá nota a cada ação possível olhando para si e para o estado da obra (blocos na frente de
 * serviço, argamassa, ferragem, formas) e escolhe a melhor, com um pouco de acaso do próprio jeito de ser.
 * Anda sempre pelo caminho seguro (grafo de trechos) e só sai dele no ponto de trabalho.
 */
export type Funcao = "pedreiro" | "servente" | "armador" | "carpinteiro" | "encarregado";
export type Carga = "blocos" | "aco" | "forma";
export type NomeAcao = "buscarBlocos" | "entregarBlocos" | "assentar" | "betoneira" | "armarFerro" | "montarForma"
  | "ferramenta" | "beberAgua" | "descansar" | "conversar" | "buscarAco" | "entregarAco" | "buscarForma" | "entregarForma"
  | "amarrarCarga" | "vibrarConcreto" | "organizarEstoque" | "inspecionar";
export interface Ponto { x: number; z: number; y?: number; modo?: "elevador" }
export interface Operario {
  id: number; nome: string; funcao: Funcao;
  x: number; z: number; y: number; rumo: number; noElevador: boolean; passos: number;
  rota: Ponto[]; acao: NomeAcao; fase: "indo" | "fazendo"; resta: number;
  energia: number; sede: number; social: number; carregando: boolean; carga: Carga | null;
  traco: { capricho: number; papo: number; ritmo: number };
  pensamento: string; andando: boolean;
}
export interface Canteiro {
  operarios: Operario[]; blocosNaFrente: number; argamassa: number; ferragem: number; formas: number;
  /** Barras de aço e chapas de forma já levadas para a frente de serviço. */
  aco: number; madeira: number;
  /** A bomba está lançando concreto (as máquinas avisam). */
  concretando: boolean;
  /** Traços de argamassa batidos (as máquinas tiram o palete de cimento vazio). */
  sacosUsados: number;
  /** Blocos já assentados na alvenaria do 3º pavimento (a parede sobe com eles). */
  assentados: number;
  relogio: number; semente: number;
}

/** Acesso ao prédio em estrutura: torre de escada e cremalheira (elevador de obra) no lado oeste. */
export const PE_DIREITO = 2.9, ALTO = 2 * PE_DIREITO;
export const ACESSO = { escadaX: 2.2, escadaZ: -15.4, elevadorX: 2.2, elevadorZ: -12.3 };
const ENTRADA_LAJE: Ponto = { x: 3.9, z: -14.0, y: ALTO };
/** Pontos de subida do pé da torre até a laje: lances da escada em zigue-zague, ou a cremalheira. */
export function subida(modo: "escada" | "elevador"): Ponto[] {
  if (modo === "elevador") {
    const { elevadorX: x, elevadorZ: z } = ACESSO;
    return [{ x, z: z + 1.2, y: 0 }, { x, z, y: 0 }, { x, z, y: ALTO, modo: "elevador" }, { x: 3.9, z, y: ALTO }, ENTRADA_LAJE];
  }
  const { escadaX: x, escadaZ: z } = ACESSO, pts: Ponto[] = [{ x, z: z + 1.6, y: 0 }];
  for (let k = 0; k < 2; k++) {
    pts.push({ x: x - .45, z: z + 1.2, y: k * PE_DIREITO }, { x: x - .45, z: z - 1.2, y: k * PE_DIREITO + PE_DIREITO / 2 },
      { x: x + .45, z: z - 1.2, y: k * PE_DIREITO + PE_DIREITO / 2 }, { x: x + .45, z: z + 1.2, y: (k + 1) * PE_DIREITO });
  }
  pts.push(ENTRADA_LAJE);
  return pts;
}

// Caminho seguro: nós e trechos (metros, no chão da cena). Contorna a sala (x ±5,7, z −6,4 a 4,7).
export const NOS: Record<string, Ponto> = {
  saida: { x: 1.75, z: 6.4 }, cruz: { x: 1.75, z: 8.2 }, estoque: { x: -4, z: 8.2 }, oeste: { x: -8.5, z: 8.2 },
  vivencia: { x: -8.5, z: -1 }, almox: { x: 4.9, z: 8.2 }, leste: { x: 9.8, z: 8.2 }, cava: { x: 9.8, z: -1 },
  fundo: { x: 9.8, z: -8.5 }, frente: { x: 7.5, z: -10.6 }, torre: { x: 2.2, z: -10.6 },
  // Fundos do canteiro: ferramentaria, pátio de estoque, aço, formas e a área de descarga da grua.
  oesteFundo: { x: -8.5, z: -17.5 }, ferramentaria: { x: -3.2, z: -17.5 }, estoque2: { x: -3.2, z: -24.4 },
  patioAco: { x: 7.5, z: -24.4 }, patioFormas: { x: 20, z: -24.4 }, descarga: { x: 20, z: -14.2 }, grua: { x: 13.8, z: -10.6 },
};
const TRECHOS: [string, string][] = [
  ["saida", "cruz"], ["cruz", "estoque"], ["estoque", "oeste"], ["oeste", "vivencia"], ["cruz", "almox"],
  ["almox", "leste"], ["leste", "cava"], ["cava", "fundo"], ["fundo", "frente"], ["frente", "torre"],
  ["vivencia", "oesteFundo"], ["oesteFundo", "ferramentaria"], ["ferramentaria", "estoque2"], ["estoque2", "patioAco"],
  ["patioAco", "patioFormas"], ["patioFormas", "descarga"], ["descarga", "grua"], ["grua", "frente"],
];
/** Pontos de trabalho, fora do caminho: [nó do caminho de onde se sai, ponto]. */
export const POSTOS: Record<string, [string, Ponto]> = {
  baiaBlocos: ["estoque", { x: -1.8, z: 9.6 }], baiaAreia: ["estoque", { x: -6.2, z: 9.6 }],
  almoxarifado: ["almox", { x: 4.9, z: 9.1 }], bebedouro: ["vivencia", { x: -11.0, z: .2 }],
  banco: ["vivencia", { x: -9.7, z: -1.9 }],
  // No 3º pavimento (laje a 5,8 m): alvenaria subindo e a pilha de blocos que chega pela cremalheira.
  frenteA: ["torre", { x: 5.2, z: -15.2, y: ALTO }], frenteB: ["torre", { x: 10.4, z: -15.2, y: ALTO }],
  pilha: ["torre", { x: 7.5, z: -14.4, y: ALTO }],
  bebedouroAlto: ["torre", { x: 4.6, z: -16.6, y: ALTO }],
  ferragem: ["cava", { x: 12.4, z: -2.8 }], forma: ["cava", { x: 12.4, z: 1.6 }], betoneira: ["cava", { x: 12.4, z: -6.6 }],
  ferramentariaPorta: ["ferramentaria", { x: -6.5, z: -18.8 }], estoquePaletes: ["estoque2", { x: -6.4, z: -25 }],
  acoEstoque: ["patioAco", { x: 7.5, z: -25.7 }], formasEstoque: ["patioFormas", { x: 22.5, z: -27.4 }],
  amarracao: ["descarga", { x: 19.8, z: -12.7 }], concretagem: ["cava", { x: 14.5, z: 3.8 }],
};

/** Trechos do caminho seguro desenhados no canteiro (o mesmo traçado do grafo acima). */
export const CAMINHOS: readonly (readonly (readonly [number, number])[])[] = [
  [[1.75, 6.4], [1.75, 8.2], [9.8, 8.2], [9.8, -8.5], [7.5, -10.6], [2.2, -10.6]],
  [[1.75, 8.2], [-8.5, 8.2], [-8.5, -1]],
  [[-8.5, -1], [-8.5, -17.5], [-3.2, -17.5], [-3.2, -24.4], [20, -24.4], [20, -14.2], [13.8, -10.6], [7.5, -10.6]],
];

// ---------------------------------------------------------------------------------------------- terreno andável
// Grade de 0,5 m sobre o canteiro: obstáculos bloqueiam; o caminho seguro é mais barato. Cada operário pesa o chão
// conforme o capricho: o cuidadoso fica no caminho seguro, o apressado corta pelo terreno.
const GX0 = -15.6, GZ0 = -30.6, CEL = .5, NX = 124, NZ = 91, FOLGA = .3;
/** Obstáculos [x0, x1, z0, z1] (metros). A área das máquinas (x > 24) é proibida para pedestre. */
export const OBSTACULOS: readonly (readonly [number, number, number, number])[] = [
  [-5.75, 5.75, -6.45, 4.75], // sala da engenharia
  [3.4, 12.6, -20.6, -13.4], [3.4, 12.6, -13.4, -11.7], [1.2, 3.2, -17.2, -13.6], [.9, 1.5, -12.6, -12], // prédio, andaime, escada, mastro
  [14.3, 16.7, -18.2, -15.8], // base da grua
  [8.4, 11.6, -23, -20.6], [-1.75, -1.25, -9.85, -9.35], [-14.9, -13.5, 3.9, 5.3], // caçamba do tubo de entulho, quadro elétrico
  [12.7, 22.8, -5.3, 3.3], [12.7, 13.9, -7.8, -7], [15.6, 17.4, 5.7, 7.3], // cava, betoneira, monte
  [-7.4, -.6, 9.8, 12.2], [3.4, 9.6, 9.25, 11.8], [-12, -9, 10.7, 12.3], [-9.4, -7.2, 11.4, 14], [-12.6, -11.4, 6.4, 7.6],
  [-14.45, -11.95, -4.05, 2.05], [-11.7, -10.3, -10.5, -9.5], [-13, -12, -16.3, -11.7],
  [-10.6, -4.4, -21.9, -19.3], [-14.5, -13.5, -19.9, -17.7], [-15, -13.8, -22, -21], [-12.5, -10.6, -23.7, -22.4],
  [-14.7, -5.8, -29.1, -25.1], [-4.9, -.7, -29, -27.8], [1.7, 13.3, -29.3, -26], [14.9, 16.1, -29.5, -27.7], [18.3, 19.1, -31, -25.6],
  [21.3, 28.9, -29.2, -28],
  [17.7, 24.7, -12, -10.9], [15.8, 17.2, -11, -9.9], [15, 24, -9.2, -7.4], // paletes da descarga, cimento e pista do bobcat
  [24, 47, -31, 15], // máquinas
];
const bloqueado = new Uint8Array(NX * NZ), noCaminho = new Uint8Array(NX * NZ);
const celX = (i: number) => GX0 + (i + .5) * CEL, celZ = (j: number) => GZ0 + (j + .5) * CEL;
const indice = (x: number, z: number) => {
  const i = Math.floor((x - GX0) / CEL), j = Math.floor((z - GZ0) / CEL);
  return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i;
};
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const x = celX(i), z = celZ(j), k = j * NX + i;
  if (OBSTACULOS.some(([x0, x1, z0, z1]) => x > x0 - FOLGA && x < x1 + FOLGA && z > z0 - FOLGA && z < z1 + FOLGA)) bloqueado[k] = 1;
  for (const linha of CAMINHOS) for (let n = 1; n < linha.length; n++) {
    const [ax, az] = linha[n - 1], [bx, bz] = linha[n], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    if (Math.hypot(x - ax - t * dx, z - az - t * dz) < .75) noCaminho[k] = 1;
  }
}
const livre = (k: number) => k >= 0 && !bloqueado[k];
/** Célula livre mais perto (o posto pode ficar colado num obstáculo). */
function celulaLivre(x: number, z: number) {
  const k0 = indice(x, z);
  if (livre(k0)) return k0;
  let melhor = -1, d = Infinity;
  for (let r = 1; r < 8 && melhor < 0; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    const k = indice(x + di * CEL, z + dj * CEL), dd = Math.hypot(di, dj);
    if (livre(k) && dd < d) { d = dd; melhor = k; }
  }
  return melhor;
}
/** Peso do chão fora do caminho seguro para esse operário (1 = indiferente). */
export const pesoChao = (op: Pick<Operario, "traco" | "funcao">) => 1 + Math.max(.1, 2.4 * op.traco.capricho - 1.1) + (op.funcao === "encarregado" ? 1 : 0);
const custoCel = (k: number, peso: number) => (noCaminho[k] ? 1 : peso);
function custoReta(ax: number, az: number, bx: number, bz: number, peso: number) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(d / .2));
  let c = 0;
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n, k = indice(ax + (bx - ax) * t, az + (bz - az) * t);
    if (!livre(k)) return Infinity;
    c += custoCel(k, peso) * d / n;
  }
  return c;
}
/** Rota a pé de um ponto a outro pelo terreno (A* na grade, depois endireitada onde não fica mais cara). */
export function rotaLivre(de: Ponto, para: Ponto, peso: number): Ponto[] {
  const a = celulaLivre(de.x, de.z), b = celulaLivre(para.x, para.z);
  if (a < 0 || b < 0) return [para];
  const g = new Float32Array(NX * NZ).fill(Infinity), veio = new Int32Array(NX * NZ).fill(-1), fechado = new Uint8Array(NX * NZ);
  const fila: [number, number][] = [];
  const empurrar = (k: number, f: number) => {
    fila.push([f, k]); let i = fila.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (fila[p][0] <= fila[i][0]) break; [fila[p], fila[i]] = [fila[i], fila[p]]; i = p; }
  };
  const tirar = () => {
    const topo = fila[0], ult = fila.pop()!;
    if (fila.length) {
      fila[0] = ult; let i = 0;
      for (;;) { const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < fila.length && fila[l][0] < fila[m][0]) m = l; if (r < fila.length && fila[r][0] < fila[m][0]) m = r;
        if (m === i) break; [fila[m], fila[i]] = [fila[i], fila[m]]; i = m; }
    }
    return topo;
  };
  const bx = b % NX, bz = Math.floor(b / NX);
  g[a] = 0; empurrar(a, 0);
  while (fila.length) {
    const [, k] = tirar();
    if (fechado[k]) continue;
    fechado[k] = 1;
    if (k === b) break;
    const i = k % NX, j = Math.floor(k / NX);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= NX || nj >= NZ) continue;
      const n = nj * NX + ni;
      if (bloqueado[n] || fechado[n] || (di && dj && (bloqueado[j * NX + ni] || bloqueado[nj * NX + i]))) continue;
      const c = g[k] + (di && dj ? Math.SQRT2 : 1) * CEL * custoCel(n, peso);
      if (c < g[n]) { g[n] = c; veio[n] = k; empurrar(n, c + Math.hypot(ni - bx, nj - bz) * CEL); }
    }
  }
  if (!fechado[b]) return [para];
  const celulas = [b];
  while (celulas[0] !== a) celulas.unshift(veio[celulas[0]]);
  const pts = celulas.map(k => ({ x: celX(k % NX), z: celZ(Math.floor(k / NX)), custo: g[k] }));
  // Começa do ponto real quando ele está numa célula livre (a reta sai dele, não do centro da célula).
  if (indice(de.x, de.z) === a) { pts[0].x = de.x; pts[0].z = de.z; }
  // Endireita: pula pontos enquanto a reta não custar mais que o trecho da grade.
  const saida: Ponto[] = [];
  let i = 0;
  while (i < pts.length - 1) {
    let j = pts.length - 1;
    while (j > i + 1 && custoReta(pts[i].x, pts[i].z, pts[j].x, pts[j].z, peso) > (pts[j].custo - pts[i].custo) * 1.03) j--;
    saida.push({ x: pts[j].x, z: pts[j].z, y: 0 }); i = j;
  }
  saida.push({ x: para.x, z: para.z, y: 0 });
  return saida;
}

function aleatorio(c: Canteiro) {
  // mulberry32: determinístico para os testes, variado na cena.
  let t = (c.semente += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function vizinhos(no: string) {
  return TRECHOS.flatMap(([a, b]) => (a === no ? [b] : b === no ? [a] : []));
}
const dist = (a: Ponto, b: Ponto) => Math.hypot(a.x - b.x, a.z - b.z);
/** Nó do caminho mais perto de um ponto. */
export function noMaisPerto(p: Ponto) {
  return Object.keys(NOS).reduce((m, k) => (dist(NOS[k], p) < dist(NOS[m], p) ? k : m));
}
/** Menor caminho no grafo do caminho seguro (Dijkstra; o grafo é pequeno). */
export function rotaSegura(de: string, para: string): string[] {
  const custo = new Map<string, number>([[de, 0]]), veio = new Map<string, string>(), aberto = new Set([de]);
  while (aberto.size) {
    const atual = [...aberto].reduce((m, k) => (custo.get(k)! < custo.get(m)! ? k : m));
    aberto.delete(atual);
    if (atual === para) break;
    for (const v of vizinhos(atual)) {
      const c = custo.get(atual)! + dist(NOS[atual], NOS[v]);
      if (c < (custo.get(v) ?? Infinity)) { custo.set(v, c); veio.set(v, atual); aberto.add(v); }
    }
  }
  const caminho = [para];
  while (caminho[0] !== de) { const a = veio.get(caminho[0]); if (!a) return [de, para]; caminho.unshift(a); }
  return caminho;
}

interface DefAcao {
  posto: (op: Operario, c: Canteiro) => string;
  duracao: number;
  nota: (op: Operario, c: Canteiro) => number;
  concluir: (op: Operario, c: Canteiro) => void;
  pensa: string;
}
const trabalho = (op: Operario, urgencia: number) => (.35 + .4 * op.traco.capricho) * urgencia * (.4 + .6 * op.energia);
export const ACOES: Record<NomeAcao, DefAcao> = {
  buscarAco: {
    posto: () => "acoEstoque", duracao: 4, pensa: "Acabou a barra, vou no pátio de aço",
    nota: (op, c) => (op.funcao === "armador" && !op.carga ? trabalho(op, c.aco < 2 ? 1.3 : .1) : 0),
    concluir: op => { op.carga = "aco"; op.carregando = true; },
  },
  entregarAco: {
    posto: () => "ferragem", duracao: 2, pensa: "Levando as barras para a armação",
    nota: op => (op.carga === "aco" ? 9 : 0),
    concluir: (op, c) => { op.carga = null; op.carregando = false; c.aco += 4; },
  },
  buscarForma: {
    posto: () => "formasEstoque", duracao: 4, pensa: "Vou buscar chapa de forma nos fundos",
    nota: (op, c) => (op.funcao === "carpinteiro" && !op.carga ? trabalho(op, c.madeira < 2 ? 1.3 : .1) : 0),
    concluir: op => { op.carga = "forma"; op.carregando = true; },
  },
  entregarForma: {
    posto: () => "forma", duracao: 2, pensa: "Levando a chapa para o baldrame",
    nota: op => (op.carga === "forma" ? 9 : 0),
    concluir: (op, c) => { op.carga = null; op.carregando = false; c.madeira += 4; },
  },
  amarrarCarga: {
    posto: () => "amarracao", duracao: 8, pensa: "Amarrando o palete no gancho da grua",
    nota: op => (op.funcao === "servente" && !op.carga ? trabalho(op, .55) : 0),
    concluir: () => { /* palete sobe com a grua */ },
  },
  vibrarConcreto: {
    posto: () => "concretagem", duracao: 10, pensa: "A bomba tá lançando, vou vibrar o concreto",
    nota: (op, c) => (c.concretando && !op.carga && (op.funcao === "pedreiro" || op.funcao === "servente") ? trabalho(op, 1.5) : 0),
    concluir: () => { /* concreto adensado */ },
  },
  organizarEstoque: {
    posto: () => "estoquePaletes", duracao: 7, pensa: "Vou arrumar os paletes lá do fundo",
    nota: op => (op.funcao === "servente" && !op.carga ? trabalho(op, .35) : 0),
    concluir: () => { /* estoque em ordem */ },
  },
  inspecionar: {
    posto: (_, c) => ["acoEstoque", "estoquePaletes", "amarracao", "concretagem", "ferragem", "forma", "betoneira", "baiaBlocos", "ferramentariaPorta"][Math.floor(aleatorio(c) * 9)],
    duracao: 6, pensa: "Passando para conferir o serviço",
    nota: op => (op.funcao === "encarregado" ? trabalho(op, 1) : 0),
    concluir: () => { /* tudo conferido */ },
  },
  buscarBlocos: {
    posto: () => "baiaBlocos", duracao: 3, pensa: "Faltando bloco lá na frente, vou buscar",
    nota: (op, c) => (op.funcao === "servente" && !op.carga ? trabalho(op, 1.2 - c.blocosNaFrente / 14) : 0),
    concluir: op => { op.carregando = true; op.carga = "blocos"; },
  },
  entregarBlocos: {
    posto: () => "pilha", duracao: 2, pensa: "Levando os blocos para o pedreiro",
    nota: op => (op.carga === "blocos" ? 9 : 0),
    concluir: (op, c) => { op.carregando = false; op.carga = null; c.blocosNaFrente += 6; },
  },
  assentar: {
    posto: op => (op.id % 2 ? "frenteA" : "frenteB"), duracao: 9, pensa: "Subindo a alvenaria",
    nota: (op, c) => (op.funcao === "pedreiro" && c.blocosNaFrente >= 3 && c.argamassa >= 1 ? trabalho(op, 1.1) : 0),
    concluir: (_, c) => { c.blocosNaFrente -= 3; c.argamassa -= 1; c.assentados += 3; },
  },
  betoneira: {
    posto: () => "betoneira", duracao: 6, pensa: "Argamassa acabando, vou bater na betoneira",
    nota: (op, c) => (op.funcao === "servente" || op.funcao === "pedreiro" ? trabalho(op, c.argamassa < 2 ? 1.25 : .15) : 0),
    concluir: (_, c) => { c.argamassa += 3; c.sacosUsados += 1; },
  },
  armarFerro: {
    posto: () => "ferragem", duracao: 10, pensa: "Amarrando os estribos do arranque",
    nota: (op, c) => (op.funcao === "armador" && !op.carga && c.aco >= 1 ? trabalho(op, 1 - Math.min(.7, c.ferragem / 30)) : 0),
    concluir: (_, c) => { c.ferragem += 1; c.aco -= 1; },
  },
  montarForma: {
    posto: () => "forma", duracao: 10, pensa: "Pregando a forma do baldrame",
    nota: (op, c) => (op.funcao === "carpinteiro" && !op.carga && c.madeira >= 1 ? trabalho(op, 1 - Math.min(.7, c.formas / 30)) : 0),
    concluir: (_, c) => { c.formas += 1; c.madeira -= 1; },
  },
  ferramenta: {
    posto: op => (op.id % 2 ? "almoxarifado" : "ferramentariaPorta"), duracao: 3, pensa: "Vou pegar uma ferramenta",
    nota: op => .08 + .1 * (1 - op.traco.capricho),
    concluir: () => { /* volta com a ferramenta */ },
  },
  beberAgua: {
    posto: op => (op.y > .1 ? "bebedouroAlto" : "bebedouro"), duracao: 3, pensa: "Que sede, vou no bebedouro",
    nota: op => 2.8 * op.sede ** 2,
    concluir: op => { op.sede = 0; },
  },
  descansar: {
    posto: () => "banco", duracao: 8, pensa: "Preciso de um respiro",
    nota: op => 1.3 * (1 - op.energia) ** 2,
    concluir: op => { op.energia = 1; },
  },
  conversar: {
    posto: () => "banco", duracao: 5, pensa: "Vou trocar uma ideia com o pessoal",
    nota: op => .9 * op.social ** 2 * op.traco.papo,
    concluir: op => { op.social = 0; },
  },
};

/** Escolhe a próxima ação: maior nota, com um pouco de acaso do jeito de cada um. */
export function decidir(op: Operario, c: Canteiro): NomeAcao {
  let melhor: NomeAcao = "ferramenta", nota = -Infinity;
  for (const nome of Object.keys(ACOES) as NomeAcao[]) {
    const n = ACOES[nome].nota(op, c) + aleatorio(c) * .12;
    if (n > nota) { nota = n; melhor = nome; }
  }
  return melhor;
}

function comecar(op: Operario, c: Canteiro, acao: NomeAcao) {
  const [no, ponto] = POSTOS[ACOES[acao].posto(op, c)];
  op.acao = acao; op.fase = "indo"; op.pensamento = ACOES[acao].pensa;
  const destinoAlto = (ponto.y ?? 0) > .1, estaAlto = op.y > .1;
  // Com carga vai de cremalheira; sem carga, quase sempre de escada (um ou outro pega o elevador).
  const modo = op.carga === "blocos" || aleatorio(c) < .25 ? "elevador" : "escada";
  void no;
  const peso = pesoChao(op);
  if (estaAlto && destinoAlto) { op.rota = [ENTRADA_LAJE, ponto]; return; }
  const pe = subida(modo)[0];
  if (estaAlto) {
    const desce = subida(modo).reverse().map((p, i, l) => (l[i - 1]?.modo === "elevador" ? { ...p, modo: "elevador" as const } : { ...p, modo: undefined }));
    op.rota = [...desce, ...rotaLivre(pe, ponto, peso)];
    return;
  }
  op.rota = destinoAlto ? [...rotaLivre(op, pe, peso), ...subida(modo).slice(1), ponto] : rotaLivre(op, ponto, peso);
}

/** Ao chegar, vira para o serviço: na laje, para a alvenaria da fachada; no chão, para o obstáculo mais perto (baia, forma, contêiner). */
function rumoDoServico(op: Operario) {
  if (op.acao === "conversar" || op.acao === "descansar") return op.rumo;
  if (op.y > .1) return 0;
  let melhor = op.rumo, d = 2.5;
  for (const [x0, x1, z0, z1] of OBSTACULOS) {
    if (x1 - x0 > 20) continue; // área das máquinas
    const px = Math.max(x0, Math.min(x1, op.x)), pz = Math.max(z0, Math.min(z1, op.z)), dd = Math.hypot(px - op.x, pz - op.z);
    if (dd > .05 && dd < d) { d = dd; melhor = Math.atan2(px - op.x, pz - op.z); }
  }
  return melhor;
}

const VELOCIDADE = 1.35;
/** Avança a obra dt segundos: necessidades, decisões e passos de cada operário. */
export function avancarCanteiro(c: Canteiro, dt: number) {
  c.relogio += dt;
  for (const op of c.operarios) {
    op.energia = Math.max(0, op.energia - dt * .0045 * op.traco.ritmo);
    op.sede = Math.min(1, op.sede + dt * .005);
    op.social = Math.min(1, op.social + dt * .004 * op.traco.papo);
    op.andando = false;
    if (op.fase === "indo") {
      const ritmo = (.85 + .3 * op.traco.ritmo) * (op.carregando ? .8 : 1);
      let tempo = dt;
      op.noElevador = false;
      while (tempo > 0 && op.rota.length) {
        const alvo = op.rota[0], ay = alvo.y ?? op.y, elevador = alvo.modo === "elevador";
        const dx = alvo.x - op.x, dz = alvo.z - op.z, dy = ay - op.y, d = Math.hypot(dx, dz, dy);
        // Na escada sobe mais devagar; na cremalheira quem anda é a cabine.
        const vel = elevador ? .9 : VELOCIDADE * ritmo * (Math.abs(dy) > .05 ? .55 : 1);
        const passo = vel * tempo;
        op.noElevador = elevador;
        if (!elevador && Math.hypot(dx, dz) > .01) op.rumo = Math.atan2(dx, dz);
        if (d <= passo) { op.x = alvo.x; op.z = alvo.z; op.y = ay; op.rota.shift(); tempo -= d / vel; if (!elevador) op.passos += d; continue; }
        op.x += dx / d * passo; op.z += dz / d * passo; op.y += dy / d * passo; tempo = 0;
        if (!elevador) { op.andando = true; op.passos += passo; }
      }
      if (!op.rota.length) { op.fase = "fazendo"; op.resta = ACOES[op.acao].duracao * (1.2 - .4 * op.traco.ritmo); op.rumo = rumoDoServico(op); }
      continue;
    }
    op.resta -= dt;
    if (op.resta > 0) continue;
    ACOES[op.acao].concluir(op, c);
    comecar(op, c, decidir(op, c));
  }
}

const EQUIPE: [string, Funcao][] = [
  ["Zé", "pedreiro"], ["Raimundo", "pedreiro"], ["Toninho", "servente"], ["Cícero", "servente"],
  ["Jairo", "armador"], ["Edson", "carpinteiro"], ["Seu Valdir", "encarregado"], ["Marquinhos", "servente"],
  ["Damião", "armador"], ["Luan", "carpinteiro"],
];
/** Turma inicial, cada um com seu jeito (semente fixa: o mesmo canteiro a cada visita, mas vivo). */
export function criarCanteiro(semente = 7): Canteiro {
  const c: Canteiro = { operarios: [], blocosNaFrente: 6, argamassa: 2, ferragem: 0, formas: 0, aco: 3, madeira: 3, concretando: false, sacosUsados: 0, assentados: 0, relogio: 0, semente };
  const inicio = Object.values(POSTOS).map(p => p[1]).filter(p => !p.y);
  EQUIPE.forEach(([nome, funcao], id) => {
    const p = inicio[(id * 3) % inicio.length];
    const op: Operario = {
      id, nome, funcao, x: p.x, z: p.z, y: p.y ?? 0, rumo: 0, noElevador: false, passos: 0, rota: [], acao: "ferramenta", fase: "fazendo", resta: aleatorio(c) * 3,
      energia: .6 + .4 * aleatorio(c), sede: .3 * aleatorio(c), social: .3 * aleatorio(c), carregando: false, carga: null,
      traco: { capricho: .5 + .5 * aleatorio(c), papo: .3 + .7 * aleatorio(c), ritmo: .6 + .6 * aleatorio(c) },
      pensamento: "", andando: false,
    };
    c.operarios.push(op);
  });
  return c;
}
