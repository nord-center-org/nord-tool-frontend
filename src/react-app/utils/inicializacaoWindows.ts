/** Inicialização (SPEC-40 E031): confere a lista do Exe e diz em palavras simples o que cada item é. */

export interface ItemInicio { id: string; nome: string; origem: string; comando: string; ligado: boolean; podeMudar: boolean; admin: boolean; atrasoMin: number }

/** Parte 3: os atrasos que a tela oferece, em minutos (o Exe aceita de 1 a 30). */
export const ATRASOS = [2, 5, 10, 15, 30];

const txt = (v: unknown) => (typeof v === "string" ? v : "");

export function lerItensInicio(v: unknown): ItemInicio[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap(i => {
    const x = (i && typeof i === "object" ? i : {}) as Record<string, unknown>;
    if (!/^(run|pasta|maquina-run|maquina-run32|maquina-pasta)\|[^\\/]+$/.test(txt(x.id)) || !txt(x.nome)) return [];
    return [{ id: txt(x.id), nome: txt(x.nome), origem: txt(x.origem), comando: txt(x.comando), ligado: x.ligado !== false, podeMudar: x.pode_mudar === true, admin: x.admin === true,
      atrasoMin: typeof x.atraso_min === "number" && Number.isInteger(x.atraso_min) && x.atraso_min > 0 && x.atraso_min <= 30 ? x.atraso_min : 0 }];
  });
}

/** O arquivo do programa no comando da chave Run: "\"C:\\X\\chat.exe\" --min" vira "chat.exe". */
export function programaDoComando(comando: string): string {
  const c = comando.trim();
  const exe = c.startsWith('"') ? c.slice(1, c.indexOf('"', 1) > 0 ? c.indexOf('"', 1) : undefined) : (c.match(/^.*?\.(exe|cmd|bat|lnk)\b/i)?.[0] ?? c.split(/\s+/)[0] ?? "");
  return exe.split(/[\\/]/).pop() ?? "";
}

/** O que os itens mais comuns fazem, em uma frase. A chave é o nome do programa (ou do item) em minúsculas, sem .exe. */
const CONHECIDOS: [RegExp, string][] = [
  [/onedrive/, "Sincroniza seus arquivos com o OneDrive. Desligar para a sincronização até você abrir o OneDrive."],
  [/teams/, "Abre o Microsoft Teams para avisar de chamadas e mensagens."],
  [/discord/, "Abre o Discord para avisar de mensagens."],
  [/steam/, "Abre a Steam para atualizar os jogos e mostrar amigos online."],
  [/spotify/, "Deixa o Spotify pronto para tocar. Não faz falta para abrir o Spotify depois."],
  [/epicgameslauncher|epic games/, "Abre a Epic Games para atualizar os jogos."],
  [/securityhealth/, "O ícone de segurança do Windows. É melhor deixar ligado."],
  [/rtkaud|realtek/, "O painel de áudio da placa de som. Pode ser preciso para o fone ou o microfone funcionarem direito."],
  [/igfx|intel.*graphics/, "O painel da placa de vídeo da Intel."],
  [/nvidia|nvbackend|nvcplui/, "O painel da placa de vídeo NVIDIA."],
  [/amdsoftware|radeon|cncmd/, "O painel da placa de vídeo AMD."],
  [/googledrive|googledrivefs/, "Sincroniza seus arquivos com o Google Drive."],
  [/dropbox/, "Sincroniza seus arquivos com o Dropbox."],
  [/zoom/, "Abre o Zoom para avisar de reuniões."],
  [/whatsapp/, "Abre o WhatsApp para avisar de mensagens."],
  [/msedge|edge/, "Deixa o Edge pronto para abrir mais rápido."],
  [/chrome/, "Deixa o Chrome pronto para abrir mais rápido e mostrar avisos."],
  [/adobe|acrobat|ccxprocess/, "Serviços da Adobe que conferem licença e atualizações."],
  [/nordtool/, "O próprio NordTool, que abre junto com o Windows."],
];

export function descreverInicio(item: ItemInicio): string {
  const chave = `${programaDoComando(item.comando)} ${item.nome}`.toLowerCase().replace(/\.exe\b/g, "");
  const achado = CONHECIDOS.find(([r]) => r.test(chave));
  return achado ? achado[1] : "Um programa que abre sozinho quando você entra no Windows.";
}

/** Como o item abre agora, em palavras. */
export function situacaoInicio(i: ItemInicio): string {
  if (i.ligado) return "Abre na entrada";
  return i.atrasoMin > 0 ? `Abre ${i.atrasoMin} min depois da entrada` : "Desligado";
}
