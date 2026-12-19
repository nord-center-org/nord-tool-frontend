import { MARCA_APP_ANDROID } from "./appAndroid.ts";

/** Ponte do app Android 16.0+: abre a tela que faz o celular virar gamepad Bluetooth do computador. */
export interface PonteControleBluetooth {
  abrirControleBluetooth(): void;
}

/** "app": abre a tela; "atualizar": app Android antigo, sem a tela; "fora": navegador (só existe no app). */
export type SituacaoControleBluetooth = "app" | "atualizar" | "fora";

export function situacaoControleBluetooth(janela: unknown = typeof window === "undefined" ? undefined : window): SituacaoControleBluetooth {
  const j = janela as { NordAndroid?: Partial<PonteControleBluetooth>; navigator?: { userAgent?: string } } | undefined;
  if (typeof j?.NordAndroid?.abrirControleBluetooth === "function") return "app";
  return j?.navigator?.userAgent?.includes(MARCA_APP_ANDROID) ? "atualizar" : "fora";
}

export function abrirControleBluetooth(janela: unknown = typeof window === "undefined" ? undefined : window): boolean {
  const p = (janela as { NordAndroid?: Partial<PonteControleBluetooth> } | undefined)?.NordAndroid;
  if (typeof p?.abrirControleBluetooth !== "function") return false;
  p.abrirControleBluetooth();
  return true;
}
