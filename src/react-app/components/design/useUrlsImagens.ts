import { useEffect, useRef, useState } from "react";

/** Carrega as imagens pelo id e devolve URLs (blob:) que vivem enquanto o componente existir. */
export function useUrlsImagens(ids: number[], carregar: (id: number) => Promise<Blob>): Record<number, string> {
  const [urls, setUrls] = useState<Record<number, string>>({});
  const pedidos = useRef(new Set<number>());
  const criadas = useRef<string[]>([]);
  useEffect(() => {
    for (const id of ids) {
      if (pedidos.current.has(id)) continue;
      pedidos.current.add(id);
      carregar(id).then(b => {
        const u = URL.createObjectURL(b);
        criadas.current.push(u);
        setUrls(m => ({ ...m, [id]: u }));
      }).catch(() => undefined);
    }
  }, [ids, carregar]);
  useEffect(() => () => { criadas.current.forEach(u => URL.revokeObjectURL(u)); }, []);
  return urls;
}

