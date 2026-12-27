import { MARCA_APP_ANDROID } from "./appAndroid.ts";

/** Ponte do app Android 16.0+: abre a tela que faz o celular virar gamepad Bluetooth do computador. */
export interface PonteControleBluetooth {
  abrirControleBluetooth(): void;
  /** App 0.0.0.0+ (versionCode 19): o PC vê o controle com este nome. */
  abrirControleBluetoothComNome?(nome: string): void;
}

/** Nome com que o PC vê o controle: "Nicolas Gustavo Gamepad"; sem nome, "Controle NordTool". */
export function nomeDoControle(nomeUsuario?: string | null): string {
  const nome = (nomeUsuario ?? "").replace(/\s+/g, " ").trim().slice(0, 42).trim();
  return nome ? `${nome} Gamepad` : "Controle NordTool";
}

/** "app": abre a tela; "atualizar": app Android antigo, sem a tela; "fora": navegador (só existe no app). */
export type SituacaoControleBluetooth = "app" | "atualizar" | "fora";

export function situacaoControleBluetooth(janela: unknown = typeof window === "undefined" ? undefined : window): SituacaoControleBluetooth {
  const j = janela as { NordAndroid?: Partial<PonteControleBluetooth>; navigator?: { userAgent?: string } } | undefined;
  if (typeof j?.NordAndroid?.abrirControleBluetooth === "function") return "app";
  return j?.navigator?.userAgent?.includes(MARCA_APP_ANDROID) ? "atualizar" : "fora";
}

export function abrirControleBluetooth(nomeUsuario?: string | null, janela: unknown = typeof window === "undefined" ? undefined : window): boolean {
  const p = (janela as { NordAndroid?: Partial<PonteControleBluetooth> } | undefined)?.NordAndroid;
  if (typeof p?.abrirControleBluetoothComNome === "function") p.abrirControleBluetoothComNome(nomeDoControle(nomeUsuario));
  else if (typeof p?.abrirControleBluetooth === "function") p.abrirControleBluetooth();
  else return false;
  return true;
}
