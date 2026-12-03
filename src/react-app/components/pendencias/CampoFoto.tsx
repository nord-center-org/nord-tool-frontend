import { useEffect, useState } from "react";
import { Camera, ImagePlus, X } from "lucide-react";

import { prepararFoto } from "@/react-app/utils/imagem";

export interface FotoEscolhida { blob: Blob; nome: string }

/** Foto pela câmera do celular (ou da galeria); reduz para JPEG antes de enviar. */
export default function CampoFoto({ valor, onMudar, rotulo, onErro }: {
  valor: FotoEscolhida | null; onMudar: (f: FotoEscolhida | null) => void; rotulo: string; onErro: (m: string) => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!valor) { setUrl(null); return; }
    const u = URL.createObjectURL(valor.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [valor]);
  const escolher = async (arquivo: File | undefined) => {
    if (!arquivo) return;
    try {
      const f = await prepararFoto(arquivo);
      onMudar({ blob: f.imagem, nome: f.nome });
    } catch (e) {
      onErro(e instanceof Error && e.message ? e.message : "Não foi possível usar esta foto.");
    }
  };
  const entrada = (camera: boolean) => (
    <input type="file" accept="image/*" {...(camera ? { capture: "environment" as const } : {})} className="sr-only"
      aria-label={camera ? `${rotulo}: tirar foto` : `${rotulo}: escolher da galeria`}
      onChange={e => { void escolher(e.target.files?.[0]); e.target.value = ""; }} />
  );
  if (url) {
    return (
      <div className="relative">
        <img src={url} alt={rotulo} className="max-h-56 w-full rounded-xl object-cover" />
        <button type="button" onClick={() => onMudar(null)} aria-label="Tirar a foto" className="absolute right-2 top-2 rounded-full bg-slate-900/70 p-1.5 text-white hover:bg-slate-900">
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }
  const classe = "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 px-3 py-5 text-sm font-bold text-slate-500 hover:border-blue-300 hover:text-blue-600";
  return (
    <div className="flex gap-2">
      <label className={classe}><Camera className="h-5 w-5" /> Tirar foto{entrada(true)}</label>
      <label className={classe}><ImagePlus className="h-5 w-5" /> Galeria{entrada(false)}</label>
    </div>
  );
}
