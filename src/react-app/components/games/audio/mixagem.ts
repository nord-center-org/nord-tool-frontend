/**
 * Mixagem do som dos jogos, etapa 21 do plano NordGames: três barramentos com volume separado (música, efeitos e
 * interface) e uma mistura por estado da partida. Tudo segue sendo som próprio, gerado pelo sintetizador: nenhum
 * arquivo e nenhuma melodia de terceiros. Os volumes ficam salvos no aparelho.
 */
export type Barramento = "musica" | "efeitos" | "interface";
export const BARRAMENTOS: readonly Barramento[] = ["musica", "efeitos", "interface"];
export type EstadoMix = "menu" | "jogando" | "pausa" | "fim" | "chefe";

/**
 * Quanto cada barramento soa em cada estado. Jogando é a referência (1), para quem não chama
 * {@code definirEstado} não ouvir diferença. Na pausa a música abaixa e os efeitos quase somem; no chefão a
 * música sobe um pouco; no fim a música recua para a vitória ou a derrota aparecer.
 */
export const MIX_POR_ESTADO: Readonly<Record<EstadoMix, Readonly<Record<Barramento, number>>>> = {
  menu: { musica: 0.6, efeitos: 0.8, interface: 1 },
  jogando: { musica: 1, efeitos: 1, interface: 1 },
  pausa: { musica: 0.3, efeitos: 0.15, interface: 1 },
  fim: { musica: 0.45, efeitos: 1, interface: 1 },
  chefe: { musica: 1.15, efeitos: 1, interface: 1 },
};

/** Estado visual real da partida; pausa de configuracao local nao pausa a sala online. */
export function estadoMixPartida(fase: "contagem"|"jogando"|"fimRodada"|"fimPartida", pausa: boolean, chefe=false):EstadoMix {
  return fase==="fimRodada"||fase==="fimPartida"?"fim":pausa?"pausa":fase==="contagem"?"menu":chefe?"chefe":"jogando";
}
/** Pausa atenua uma trilha existente, mas nunca inicia outra enquanto suspenso/mudo. */
export function deveIniciarTrilha(estado:EstadoMix,mudo:boolean,bpm:number,ativa:boolean){return !mudo&&!ativa&&Number.isFinite(bpm)&&bpm>0&&(estado==="jogando"||estado==="chefe");}
export type Volumes = Record<Barramento, number>;
export const VOLUMES_PADRAO: Readonly<Volumes> = { musica: 1, efeitos: 1, interface: 1 };

const limitar = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1);

/** Ganho final de um barramento: volume da pessoa × mistura do estado, sem passar de 1,2. Pura, para testar. */
export function ganhoDoBarramento(barramento: Barramento, estado: EstadoMix, volumes: Volumes = VOLUMES_PADRAO): number {
  return Math.min(1.2, limitar(volumes[barramento]) * (Object.hasOwn(MIX_POR_ESTADO, estado) ? MIX_POR_ESTADO[estado] : MIX_POR_ESTADO.jogando)[barramento]);
}

export interface Armazenamento { getItem(chave: string): string | null; setItem(chave: string, valor: string): void }
export const CHAVE_VOLUMES = "nordgames:volumes";
/** Volumes por conta no mesmo aparelho; sem conta, a chave antiga (antes de entrar). */
export const chaveVolumes = (conta?: number | string | null) => (conta === undefined || conta === null ? CHAVE_VOLUMES : `${CHAVE_VOLUMES}:${conta}`);

export function lerVolumes(armazenamento?: Armazenamento | null, conta?: number | string | null): Volumes {
  try {
    const bruto = armazenamento?.getItem(chaveVolumes(conta));
    const v = bruto ? (JSON.parse(bruto) as Partial<Volumes>) : {};
    return { musica: limitar(v.musica ?? 1), efeitos: limitar(v.efeitos ?? 1), interface: limitar(v.interface ?? 1) };
  } catch { return { ...VOLUMES_PADRAO }; }
}

export function salvarVolumes(armazenamento: Armazenamento | null | undefined, volumes: Volumes, conta?: number | string | null) {
  try { armazenamento?.setItem(chaveVolumes(conta), JSON.stringify({ musica: limitar(volumes.musica), efeitos: limitar(volumes.efeitos), interface: limitar(volumes.interface) })); } catch { /* sem armazenamento: vale só nesta sessão */ }
}

/**
 * Padrões originais da trilha (graus da escala, 16 tempos). O primeiro é o que a trilha já tocava. Com
 * {@code variar}, o padrão muda a cada 4 voltas, para a mesma frase não se repetir a partida inteira.
 */
export const PADROES_TRILHA: readonly (readonly number[])[] = [
  [0, 0, 2, 0, 3, 0, 2, 4, 0, 0, 2, 0, 4, 3, 2, 1],
  [0, 2, 0, 3, 0, 2, 4, 2, 0, 3, 0, 2, 1, 0, 2, 3],
  [4, 0, 3, 0, 2, 0, 1, 0, 4, 0, 3, 2, 1, 2, 0, 0],
  [0, 0, 3, 3, 2, 2, 4, 0, 0, 1, 3, 0, 2, 4, 3, 1],
];

/** Padrão da volta {@code volta} (cada volta tem 16 tempos). Sem variar, sempre o primeiro. */
export function padraoDaVolta(volta: number, variar: boolean): readonly number[] {
  return variar ? PADROES_TRILHA[Math.floor((Number.isFinite(volta) ? Math.max(0, volta) : 0) / 4) % PADROES_TRILHA.length] : PADROES_TRILHA[0];
}
