import { useEffect, useState } from "react";
import { ImageOff, Loader2 } from "lucide-react";

import { pendenciaCanteiroService as servico } from "@/react-app/services/PendenciaCanteiroService";

/** Foto de um registro da pendência (carregada com o token, como blob). */
export default function FotoPendencia({ idRegistro, rotulo, className = "", carregar = servico.foto }: {
  idRegistro: number; rotulo: string; className?: string; /** De onde vem a foto (padrão: pendências do canteiro). */ carregar?: (id: number) => Promise<Blob>;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [falhou, setFalhou] = useState(false);
  useEffect(() => {
    let vivo = true;
    let criada: string | null = null;
    setUrl(null);
    setFalhou(false);
    carregar(idRegistro)
      .then(blob => { if (!vivo) return; criada = URL.createObjectURL(blob); setUrl(criada); })
      .catch(() => { if (vivo) setFalhou(true); });
    return () => { vivo = false; if (criada) URL.revokeObjectURL(criada); };
  }, [idRegistro, carregar]);
  return (
    <figure className={`relative overflow-hidden rounded-xl bg-slate-100 ${className}`}>
      {url ? <img src={url} alt={rotulo} className="h-full w-full object-cover" />
        : <div className="flex h-full w-full items-center justify-center text-slate-400">{falhou ? <ImageOff className="h-5 w-5" aria-label="Foto indisponível" /> : <Loader2 className="h-5 w-5 animate-spin" aria-label="Carregando foto" />}</div>}
      <figcaption className="absolute left-1.5 top-1.5 rounded-md bg-slate-900/70 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">{rotulo}</figcaption>
    </figure>
  );
}
