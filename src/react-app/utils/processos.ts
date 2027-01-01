/**
 * Gerenciador de processos, parte 1 (SPEC-40 E035): confere o que o Exe devolve (src-tauri/src/processos.rs),
 * calcula o uso do processador entre duas leituras, junta os processos do mesmo programa e diz em palavras simples
 * o que cada um é. Só lê: nada é encerrado.
 */
export interface Processo { pid: number; pai: number; nome: string; caminho: string; memoria: number; tempoCpuMs: number; sessao: number | null }
export interface Leitura { processos: Processo[]; processadores: number; cortada: boolean }
export type Origem = "windows" | "programa";
export interface Grupo { chave: string; nome: string; frase: string; origem: Origem; quantos: number; memoria: number; cpu: number | null; caminho: string; pids: number[] }
export type Ordem = "memoria" | "cpu" | "nome";

const inteiro = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const texto = (v: unknown, n = 300) => (typeof v === "string" ? v.trim().slice(0, n) : "");

/** Confere a resposta do Exe; resposta sem lista devolve null. */
export function lerLeitura(v: unknown): Leitura | null {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  if (!Array.isArray(x.processos)) return null;
  const processos = x.processos.flatMap(item => {
    if (!item || typeof item !== "object" || typeof (item as { pid?: unknown }).pid !== "number") return [];
    const p = item as Record<string, unknown>;
    const nome = texto(p.nome, 120);
    if (!nome && inteiro(p.pid) !== 0) return [];
    return [{ pid: inteiro(p.pid), pai: inteiro(p.pai), nome: nome || "Ocioso", caminho: texto(p.caminho), memoria: inteiro(p.memoria), tempoCpuMs: inteiro(p.tempo_cpu_ms), sessao: typeof p.sessao === "number" ? inteiro(p.sessao) : null }];
  });
  return { processos, processadores: Math.max(1, inteiro(x.processadores)), cortada: x.cortada === true };
}

/** Uso do processador de cada pid entre duas leituras, em % do computador inteiro (0 a 100). */
export function usoCpu(antes: Processo[], agora: Processo[], intervaloMs: number, processadores: number): Map<number, number> {
  const uso = new Map<number, number>();
  if (intervaloMs <= 0) return uso;
  const anterior = new Map(antes.map(p => [p.pid, p]));
  for (const p of agora) {
    const a = anterior.get(p.pid);
    if (!a || a.nome !== p.nome || p.tempoCpuMs < a.tempoCpuMs) continue;
    uso.set(p.pid, Math.min(100, ((p.tempoCpuMs - a.tempoCpuMs) / (intervaloMs * Math.max(1, processadores))) * 100));
  }
  return uso;
}

/** Frases simples dos programas mais comuns. O nome vai sempre em minúsculas. */
const FRASES: Record<string, string> = {
  "system": "O próprio Windows, o núcleo do sistema.", "ocioso": "O tempo em que o processador fica parado.", "registry": "O registro do Windows, onde ficam as configurações.",
  "smss.exe": "Abre a sessão do Windows ao ligar.", "csrss.exe": "Parte essencial do Windows que cuida das janelas de texto.", "wininit.exe": "Inicia os serviços do Windows ao ligar.",
  "winlogon.exe": "Cuida da entrada e da saída da sua conta.", "services.exe": "Controla os serviços do Windows.", "lsass.exe": "Confere senhas e a segurança da conta.",
  "svchost.exe": "Roda vários serviços do Windows ao mesmo tempo.", "dwm.exe": "Desenha as janelas e os efeitos da tela.", "explorer.exe": "O Explorador de Arquivos, a barra de tarefas e a área de trabalho.",
  "fontdrvhost.exe": "Cuida das fontes de letra.", "sihost.exe": "Parte da área de trabalho do Windows.", "ctfmon.exe": "Cuida do teclado e da digitação.",
  "runtimebroker.exe": "Controla o que os apps da Loja podem acessar.", "conhost.exe": "A janela por trás dos programas de linha de comando.",
  "dllhost.exe": "Ajudante do Windows para outros programas.", "spoolsv.exe": "A fila de impressão.", "searchindexer.exe": "Monta o índice da busca do Windows.",
  "searchhost.exe": "A busca do menu Iniciar.", "startmenuexperiencehost.exe": "O menu Iniciar.", "shellexperiencehost.exe": "Partes da barra de tarefas e das notificações.",
  "textinputhost.exe": "O teclado de toque e os emojis.", "audiodg.exe": "O som do Windows.", "wmiprvse.exe": "Responde perguntas de programas sobre o computador.",
  "msmpeng.exe": "O antivírus do Windows (Defender).", "securityhealthservice.exe": "O painel de segurança do Windows.", "taskmgr.exe": "O Gerenciador de Tarefas.",
  "msedge.exe": "O navegador Edge. Cada aba ou extensão pode virar um processo.", "chrome.exe": "O navegador Chrome. Cada aba ou extensão pode virar um processo.",
  "firefox.exe": "O navegador Firefox.", "code.exe": "O VS Code, editor de código.", "acad.exe": "O AutoCAD.", "zwcad.exe": "O ZWCAD.", "sketchup.exe": "O SketchUp.",
  "excel.exe": "O Excel.", "winword.exe": "O Word.", "powerpnt.exe": "O PowerPoint.", "outlook.exe": "O Outlook.", "ms-teams.exe": "O Teams.", "teams.exe": "O Teams.",
  "onedrive.exe": "O OneDrive, que sincroniza arquivos com a nuvem.", "whatsapp.exe": "O WhatsApp.", "spotify.exe": "O Spotify.", "discord.exe": "O Discord.",
  "steam.exe": "A Steam.", "obs64.exe": "O OBS, para gravar e transmitir.", "powershell.exe": "O PowerShell, linha de comando.", "cmd.exe": "O Prompt de Comando.",
  "windowsterminal.exe": "O Terminal do Windows.", "node.exe": "Node.js, que roda programas em JavaScript.", "python.exe": "Python, que roda scripts.",
  "java.exe": "Java, que roda programas feitos nessa linguagem.", "javaw.exe": "Java, que roda programas feitos nessa linguagem.", "nordtool.exe": "O NordTool para Windows.",
};
const DO_WINDOWS = new Set(["system", "ocioso", "registry", "smss.exe", "csrss.exe", "wininit.exe", "winlogon.exe", "services.exe", "lsass.exe", "svchost.exe", "dwm.exe", "fontdrvhost.exe", "memory compression"]);

/** É do Windows quando roda na sessão dos serviços, está na lista acima ou mora na pasta do Windows. */
export function origem(p: Pick<Processo, "nome" | "caminho" | "sessao">): Origem {
  const nome = p.nome.toLowerCase();
  if (DO_WINDOWS.has(nome) || p.sessao === 0) return "windows";
  return /^[a-z]:\\windows\\/i.test(p.caminho) ? "windows" : "programa";
}

export function frase(nome: string, o: Origem): string {
  return FRASES[nome.toLowerCase()] ?? (o === "windows" ? "Parte do Windows." : "Um programa aberto neste computador.");
}

/** Junta os processos do mesmo programa; a memória e o processador somam. */
export function agrupar(processos: Processo[], cpu: Map<number, number>): Grupo[] {
  const mapa = new Map<string, Grupo>();
  for (const p of processos) {
    const o = origem(p), chave = `${p.nome.toLowerCase()}|${o}`;
    const c = cpu.get(p.pid);
    const g = mapa.get(chave);
    if (g) {
      g.quantos++; g.memoria += p.memoria; g.pids.push(p.pid);
      if (c !== undefined) g.cpu = (g.cpu ?? 0) + c;
      if (!g.caminho && p.caminho) g.caminho = p.caminho;
    } else mapa.set(chave, { chave, nome: p.nome, frase: frase(p.nome, o), origem: o, quantos: 1, memoria: p.memoria, cpu: c ?? null, caminho: p.caminho, pids: [p.pid] });
  }
  for (const g of mapa.values()) if (g.cpu !== null) g.cpu = Math.min(100, g.cpu);
  return [...mapa.values()];
}

export function filtrarOrdenar(grupos: Grupo[], busca: string, ordem: Ordem, mostrarWindows: boolean): Grupo[] {
  const b = busca.trim().toLowerCase();
  return grupos
    .filter(g => (mostrarWindows || g.origem === "programa") && (!b || g.nome.toLowerCase().includes(b) || g.frase.toLowerCase().includes(b) || g.caminho.toLowerCase().includes(b)))
    .sort((a, c) => ordem === "nome" ? a.nome.localeCompare(c.nome, "pt-BR") : ordem === "cpu" ? (c.cpu ?? -1) - (a.cpu ?? -1) || c.memoria - a.memoria : c.memoria - a.memoria);
}

export function memoria(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(0, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(0)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(1).replace(".", ",")} GB`;
}
export const porcento = (v: number | null) => (v === null ? "…" : `${v < 0.1 && v > 0 ? "<0,1" : v.toFixed(1).replace(".", ",")}%`);
