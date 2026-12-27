import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { contextoService } from "@/react-app/services/ContextoService";
import {
  FASES_LEGADAS, escolherObraInicial, fasesParaFiltro, lerObraAtual, salvarObraAtual,
  type FaseFiltro, type ObraContexto,
} from "@/react-app/utils/contextoObra";

interface ObraContextoValor {
  obras: ObraContexto[];
  idObra: number | null;
  obra: ObraContexto | null;
  /** Fases da obra atual para os filtros das telas. */
  fases: FaseFiltro[];
  carregando: boolean;
  falhaAoCarregar: boolean;
  trocarObra: (id: number) => void;
  recarregar: () => Promise<void>;
}

const ObraContext = createContext<ObraContextoValor>({
  obras: [], idObra: null, obra: null, fases: FASES_LEGADAS, carregando: false, falhaAoCarregar: false, trocarObra: () => undefined, recarregar: async () => undefined,
});

const armazenamento = () => (typeof window !== "undefined" ? window.localStorage : undefined);

/** Obra atual do app: vai no cabeçalho X-Obra de todas as chamadas (ver apiClient) e define as fases dos filtros. */
export function ObraProvider({ children }: { children: ReactNode }) {
  const [obras, setObras] = useState<ObraContexto[]>([]);
  const [idObra, setIdObra] = useState<number | null>(() => lerObraAtual(armazenamento()));
  const [carregando, setCarregando] = useState(true);
  const [falhaAoCarregar, setFalhaAoCarregar] = useState(false);
  const consultaAtual = useRef(0);

  const recarregar = useCallback(async () => {
    const consulta = ++consultaAtual.current;
    setCarregando(true);
    setFalhaAoCarregar(false);
    try {
      const lista = await contextoService.minhasObras();
      if (consulta !== consultaAtual.current) return;
      setObras(lista);
      const escolhida = escolherObraInicial(lista, lerObraAtual(armazenamento()));
      salvarObraAtual(armazenamento(), escolhida);
      setIdObra(escolhida);
    } catch {
      if (consulta !== consultaAtual.current) return;
      setObras([]);
      setFalhaAoCarregar(true);
    } finally {
      if (consulta === consultaAtual.current) setCarregando(false);
    }
  }, []);

  useEffect(() => { void recarregar(); }, [recarregar]);

  const trocarObra = useCallback((id: number) => {
    salvarObraAtual(armazenamento(), id);
    setIdObra(id);
  }, []);

  const valor = useMemo<ObraContextoValor>(() => ({
    obras, idObra, obra: obras.find(o => o.id === idObra) ?? null, fases: fasesParaFiltro(obras, idObra), carregando, falhaAoCarregar, trocarObra, recarregar,
  }), [obras, idObra, carregando, falhaAoCarregar, trocarObra, recarregar]);

  return <ObraContext.Provider value={valor}>{children}</ObraContext.Provider>;
}

export function useObra(): ObraContextoValor {
  return useContext(ObraContext);
}
