import { useEffect } from "react";
import { useNavigate } from "react-router";

import { EXPLORADOR_ESCRITA_DISPONIVEL, lerPedido } from "@/react-app/utils/explorador";
import { invocadorExe } from "@/react-app/utils/appExe";

const EVENTO_EXE = "nordtool:compactado";

/**
 * "Abrir com o NordTool" no menu de contexto do Windows (SPEC-40 E020): o Exe guarda o arquivo pedido e avisa; aqui
 * a tela pega o pedido (ao abrir e a cada aviso) e abre o explorador na pasta dele, com o arquivo selecionado.
 */
export default function AberturaCompactado() {
  const navegar = useNavigate();
  useEffect(() => {
    if (!EXPLORADOR_ESCRITA_DISPONIVEL) return;
    const exe = invocadorExe();
    if (!exe) return;
    const pegar = () => {
      exe("compactados_pendente").then(v => {
        const p = lerPedido(v);
        if (p) navegar(`/ferramentas/explorador?arquivo=${encodeURIComponent(p.caminho)}&pedido=${p.id}`);
      }).catch(() => undefined);
    };
    pegar();
    window.addEventListener(EVENTO_EXE, pegar);
    return () => window.removeEventListener(EVENTO_EXE, pegar);
  }, [navegar]);
  return null;
}
