type PerfilGamepad = { lx: number; ly: number; rx: number; ry: number; inverterLy: boolean; inverterRy: boolean; zona: number };
interface AdaptadorGamepad {
  instalarGamepads(opcoes: {
    painel: HTMLFieldSetElement;
    mapa: Record<string, string>;
    emitir: (codigo: string, pressionado: boolean) => void;
    ativo: () => boolean;
    chave: string;
  }): { destruir(): void };
  selecionarGamepad(pads: Gamepad[], escolha: string): { pad?: Gamepad };
  eixosDoPad(pad: Gamepad, perfil?: PerfilGamepad): [number, number, number, number];
  perfilGamepad(pad: Gamepad): PerfilGamepad;
}

export const CHAVE_GAMEPAD_NORD = "@NordGames:controle";
let modulo: AdaptadorGamepad | null = null;
let pendente: Promise<AdaptadorGamepad> | null = null;

export function carregarAdaptadorGamepad() {
  if (!pendente) {
    const url = new URL("/games-player/gamepad.mjs", window.location.origin).href;
    pendente = import(/* @vite-ignore */ url).then((adaptador: AdaptadorGamepad) => (modulo = adaptador))
      .catch((erro: unknown) => { pendente = null; throw erro; });
  }
  return pendente;
}

export const adaptadorCarregado = () => modulo;
if (typeof window !== "undefined") void carregarAdaptadorGamepad().catch(() => {});
