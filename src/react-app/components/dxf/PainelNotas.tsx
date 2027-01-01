import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpenCheck, Camera, FileDown, Loader2, Trash2 } from "lucide-react";

import { MAX_NOTAS, tamanhoDaFoto, type Foto, type Nota } from "@/react-app/utils/notasPlanta";

export const COR_NOTA = "#7c3aed";

/** Foto do aparelho reduzida e em JPEG, do jeito que vai para o PDF. */
async function fotoDoArquivo(f: File): Promise<Foto> {
  const b = await createImageBitmap(f);
  const { w, h } = tamanhoDaFoto(b.width, b.height);
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("sem canvas");
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); ctx.drawImage(b, 0, 0, w, h); b.close();
  const blob = await new Promise<Blob>((ok, falha) => c.toBlob(x => (x ? ok(x) : falha(new Error("jpeg"))), "image/jpeg", 0.82));
  return { bytes: new Uint8Array(await blob.arrayBuffer()), w, h };
}

function Miniatura({ foto }: { foto: Foto }) {
  const url = useMemo(() => URL.createObjectURL(new Blob([foto.bytes as Uint8Array<ArrayBuffer>], { type: "image/jpeg" })), [foto]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return <img src={url} alt="Foto da nota" className="mt-1 max-h-24 rounded-lg border border-slate-200" />;
}

interface Props {
  notas: Nota[];
  aoMudar: (notas: Nota[]) => void;
  aoBaixarPdf: () => void;
  baixando: boolean;
  aoAvisar: (texto: string) => void;
  /** Só quando há obra escolhida e permissão de escrita no diário de obra. */
  diario?: { obra: string; enviando: string | null; aviso: string | null; aoEnviar: () => void };
}

/** As notas da planta (SPEC-40 E079): texto, medida e foto de cada ponto marcado, e o PDF com tudo. */
export default function PainelNotas({ notas, aoMudar, aoBaixarPdf, baixando, aoAvisar, diario }: Props) {
  const [confirmar, setConfirmar] = useState(false);
  const entradaFoto = useRef<HTMLInputElement>(null);
  const alvo = useRef<number | null>(null);
  const mudar = (n: number, parte: Partial<Nota>) => aoMudar(notas.map(x => (x.n === n ? { ...x, ...parte } : x)));
  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <h2 className="text-sm font-bold text-slate-700">Notas ({notas.length}{notas.length >= MAX_NOTAS ? ", no limite" : ""})</h2>
      <input ref={entradaFoto} type="file" accept="image/*" capture="environment" className="hidden" onChange={async e => {
        const f = e.target.files?.[0], n = alvo.current; e.target.value = "";
        if (!f || n === null) return;
        try { mudar(n, { foto: await fotoDoArquivo(f) }); } catch { aoAvisar("Não consegui abrir essa foto."); }
      }} />
      {notas.length === 0 && <p className="mt-1 text-xs text-slate-500">Use Nota para marcar um ponto, ou Guardar medida depois de medir.</p>}
      <ul className="mt-2 max-h-[45vh] space-y-3 overflow-y-auto">
        {notas.map(x => (
          <li key={x.n} className="text-xs">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ background: COR_NOTA }}>{x.n}</span>
              {x.medida && <span className="truncate font-bold text-slate-700">{x.medida}</span>}
              <button type="button" className="ml-auto text-slate-400 hover:text-blue-600" aria-label={`Foto da nota ${x.n}`} onClick={() => { alvo.current = x.n; entradaFoto.current?.click(); }}><Camera className="h-3.5 w-3.5" /></button>
              <button type="button" className="text-slate-400 hover:text-red-600" aria-label={`Apagar a nota ${x.n}`} onClick={() => aoMudar(notas.filter(y => y.n !== x.n))}><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            <textarea defaultValue={x.texto} rows={2} maxLength={1000} placeholder="Comentário" onBlur={e => mudar(x.n, { texto: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1" />
            {x.foto && (
              <div className="flex items-end gap-2">
                <Miniatura foto={x.foto} />
                <button type="button" className="text-slate-400 hover:text-red-600" onClick={() => mudar(x.n, { foto: undefined })}>Tirar foto</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <button type="button" className={`${botao} mt-2`} disabled={baixando} onClick={aoBaixarPdf}>
        {baixando ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}Baixar PDF da planta com as notas
      </button>
      <p className="mt-1 text-xs text-slate-400">O PDF leva a vista que está na tela. As notas ficam só nesta tela até você baixar ou enviar.</p>
      {diario && notas.length > 0 && (
        <div className="mt-3 border-t border-slate-100 pt-2 text-xs">
          {diario.enviando ? <p role="status" className="flex items-center gap-2 text-slate-600"><Loader2 className="h-4 w-4 animate-spin" />{diario.enviando}</p>
            : confirmar ? (
              <div className="flex flex-col gap-2">
                <p className="text-slate-700">Vão {1 + notas.filter(x => x.foto).length} imagens para o diário de hoje de {diario.obra}: a vista da planta e as fotos das notas, com as notas na legenda. Quem vê o diário dessa obra vai ver essas fotos.</p>
                <div className="flex gap-2">
                  <button type="button" className={`${botao} border-violet-600 bg-violet-600 text-white`} onClick={() => { setConfirmar(false); diario.aoEnviar(); }}>Enviar agora</button>
                  <button type="button" className={botao} onClick={() => setConfirmar(false)}>Cancelar</button>
                </div>
              </div>
            ) : <button type="button" className={botao} onClick={() => setConfirmar(true)}><BookOpenCheck className="h-4 w-4" />Enviar ao diário de obra de hoje</button>}
          {diario.aviso && <p role="status" className="mt-1 text-emerald-700">{diario.aviso}</p>}
        </div>
      )}
    </section>
  );
}
