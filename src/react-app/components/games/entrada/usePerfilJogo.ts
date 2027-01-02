import { useCallback, useContext, useEffect, useRef, useSyncExternalStore } from "react";
import { AuthContext } from "@/react-app/hooks/useAuth";
import { assinarPerfilJogo, chaveMedidas, lerPerfilJogo, mudarPerfilJogo, type AlteracaoPerfil, type PerfilJogo } from "./perfilJogo";
import { BARRAMENTOS } from "../audio/mixagem";
import { som } from "../audio/sintetizador";

export function usePerfilJogo() {
  const conta = useContext(AuthContext)?.usuario?.id;
  const chave = chaveMedidas(conta), atual = useRef(chave);
  atual.current = chave;
  const assinar = useCallback((f: () => void) => assinarPerfilJogo(conta, f), [conta]);
  const ler = useCallback(() => lerPerfilJogo(conta), [conta]);
  const perfil = useSyncExternalStore(assinar, ler, ler);
  const mudar = useCallback((parte: AlteracaoPerfil) => {
    if (atual.current === chave) mudarPerfilJogo(conta, parte);
  }, [conta, chave]);
  return { perfil, mudar };
}
export function useAplicarAudioJogo(perfil: PerfilJogo) {
  const { medidas, volumes } = perfil;
  useEffect(() => { som.definirMudo(medidas.mudo); }, [medidas.mudo]);
  useEffect(() => { som.definirVolume(medidas.volume / 100); }, [medidas.volume]);
  useEffect(() => { for (const b of BARRAMENTOS) som.definirVolumeBarramento(b, volumes[b]); }, [volumes]);
}
