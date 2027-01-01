/**
 * Saúde do PC (SPEC-40 E034): ler o que o Exe devolve (src-tauri/src/saude.rs) e dizer, por área, se está tudo certo,
 * se pede atenção ou se não há dados, com uma frase simples. A tela fica em pages/FerramentaSaudePc.tsx. Só lê.
 */
import { tamanhoLegivel } from "./explorador.ts";
import { lerInventario, type Disco } from "./inventario.ts";

export interface Inicio { nome: string; origem: string; ligado: boolean }
export interface Saude {
  discos: Disco[];
  inicio: Inicio[];
  atualizacoes: { reinicioPendente: boolean; pausadasAte: string };
  defender: { versao: string; definicoesEm: number | null; tempoReal: boolean | null };
}
export type Estado = "ok" | "atencao" | "sem";
export interface Area { titulo: string; estado: Estado; frase: string }

const objeto = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

/** Confere o que o Exe mandou; formato estranho devolve null. */
export function lerSaude(v: unknown): Saude | null {
  const o = objeto(v);
  if (!Array.isArray(o.inicio) || !Array.isArray(o.discos)) return null;
  // Os discos vêm no mesmo formato do inventário (E055); aproveita a mesma leitura.
  const discos = lerInventario({ hardware: { processador: {}, memoria: {}, placa: {}, videos: [] }, sistema: {}, discos: o.discos, programas: [] })?.discos ?? [];
  const a = objeto(o.atualizacoes), d = objeto(o.defender);
  return {
    discos,
    inicio: o.inicio.map(objeto).filter(i => typeof i.nome === "string" && i.nome).map(i => ({ nome: String(i.nome), origem: typeof i.origem === "string" ? i.origem : "", ligado: i.ligado !== false })),
    atualizacoes: { reinicioPendente: a.reinicio_pendente === true, pausadasAte: typeof a.pausadas_ate === "string" ? a.pausadas_ate : "" },
    defender: {
      versao: typeof d.versao === "string" ? d.versao : "",
      definicoesEm: typeof d.definicoes_em === "number" && d.definicoes_em > 0 ? d.definicoes_em : null,
      tempoReal: typeof d.tempo_real === "boolean" ? d.tempo_real : null,
    },
  };
}

/** Abaixo disto o disco pede atenção. */
export const LIVRE_MINIMO = 0.1;
/** Acima disto, o Windows tende a demorar para começar. */
export const INICIO_MAXIMO = 15;
/** Definições do Defender mais velhas que isto pedem atenção. */
export const DEFINICOES_DIAS = 7;

const dataCurta = (d: Date) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" }).format(d);

/** As quatro áreas, na ordem da tela, com o estado e a frase de cada uma. */
export function avaliar(s: Saude, agora: Date): Area[] {
  const fixos = s.discos.filter(d => !d.removivel && d.total > 0);
  const apertados = fixos.filter(d => d.livre / d.total < LIVRE_MINIMO);
  const disco: Area = !fixos.length
    ? { titulo: "Disco", estado: "sem", frase: "Não deu para ler os discos." }
    : apertados.length
      ? { titulo: "Disco", estado: "atencao", frase: apertados.map(d => `${d.letra} está com só ${tamanhoLegivel(d.livre)} livres. Libere espaço (o Analisador de disco mostra o que ocupa).`).join(" ") }
      : { titulo: "Disco", estado: "ok", frase: "Todos os discos têm espaço livre." };

  const ligados = s.inicio.filter(i => i.ligado).length;
  const inicio: Area = ligados > INICIO_MAXIMO
    ? { titulo: "Inicialização", estado: "atencao", frase: `${ligados} programas abrem com o Windows, e o computador pode demorar para ficar pronto. Desligue os que você não usa no Gerenciador de Tarefas.` }
    : { titulo: "Inicialização", estado: "ok", frase: `${ligados} ${ligados === 1 ? "programa abre" : "programas abrem"} com o Windows.` };

  const pausa = Date.parse(s.atualizacoes.pausadasAte);
  const atualizacoes: Area = s.atualizacoes.reinicioPendente
    ? { titulo: "Atualizações", estado: "atencao", frase: "Há atualizações esperando um reinício. Reinicie quando puder para terminar." }
    : Number.isFinite(pausa) && pausa > agora.getTime()
      ? { titulo: "Atualizações", estado: "atencao", frase: `As atualizações estão pausadas até ${dataCurta(new Date(pausa))}.` }
      : { titulo: "Atualizações", estado: "ok", frase: "Nenhum reinício pendente e nada pausado." };

  const d = s.defender;
  const dias = d.definicoesEm === null ? null : Math.floor((agora.getTime() / 1000 - d.definicoesEm) / 86400);
  const defender: Area = d.tempoReal === null && dias === null
    ? { titulo: "Defender", estado: "sem", frase: "Não deu para ler o Defender. Se você usa outro antivírus, confira nele." }
    : d.tempoReal === false
      ? { titulo: "Defender", estado: "atencao", frase: "A proteção em tempo real está desligada. Ligue em Segurança do Windows." }
      : dias !== null && dias > DEFINICOES_DIAS
        ? { titulo: "Defender", estado: "atencao", frase: `As definições de vírus têm ${dias} dias. Atualize em Segurança do Windows.` }
        : { titulo: "Defender", estado: "ok", frase: dias === null ? "A proteção em tempo real está ligada." : `Proteção ligada e definições de ${dias === 0 ? "hoje" : `${dias} ${dias === 1 ? "dia" : "dias"} atrás`}.` };

  return [disco, inicio, atualizacoes, defender];
}
