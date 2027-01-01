import { useState } from "react";
import { ArrowDown, ArrowUp, FileStack, Images, Loader2, Scissors, Trash2, Combine, FileImage } from "lucide-react";
import workerUrl from "pdfjs-dist/legacy/build/pdf.worker.mjs?url";

import { baixarArquivo, nomeDeArquivo } from "@/react-app/utils/baixarArquivo";
import {
  LIMITE_ARQUIVOS, LIMITE_BYTES, contarPaginas, imagensEmPdf, juntarPdfs, lerIntervalos, nomeDaParte, separarPdf, umaPorPagina,
  type Imagem, type TamanhoPagina,
} from "@/react-app/utils/caixaPdf";

type Aba = "juntar" | "separar" | "imagens" | "paraImagens";
const ABAS: { id: Aba; rotulo: string; icone: typeof Combine }[] = [
  { id: "juntar", rotulo: "Juntar PDFs", icone: Combine }, { id: "separar", rotulo: "Separar páginas", icone: Scissors },
  { id: "imagens", rotulo: "Imagens em PDF", icone: Images }, { id: "paraImagens", rotulo: "PDF em imagens", icone: FileImage },
];
interface Item { id: number; arquivo: File; paginas?: number }

const bytesDe = async (f: Blob) => new Uint8Array(await f.arrayBuffer());
const pdf = (bytes: Uint8Array, nome: string) => new File([bytes as Uint8Array<ArrayBuffer>], nome, { type: "application/pdf" });

/** Foto do aparelho em JPEG na orientação certa (o celular guarda a rotação à parte), com até 3000 px. */
async function imagemDoArquivo(f: File): Promise<Imagem> {
  const b = await createImageBitmap(f, { imageOrientation: "from-image" });
  const k = Math.min(1, 3000 / Math.max(b.width, b.height));
  const c = document.createElement("canvas");
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(b, 0, 0, c.width, c.height); b.close();
  const blob = await new Promise<Blob>((ok, falha) => c.toBlob(x => (x ? ok(x) : falha(new Error("jpeg"))), "image/jpeg", 0.9));
  return { bytes: await bytesDe(blob), tipo: "jpg", w: c.width, h: c.height };
}

async function baixarZip(nome: string, arquivos: { nome: string; dados: Uint8Array | Blob }[]) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const a of arquivos) zip.file(a.nome, a.dados);
  baixarArquivo(new File([await zip.generateAsync({ type: "blob" })], nome, { type: "application/zip" }));
}

/** Caixa de PDF (SPEC-40 E067, parte 1): juntar, separar, imagens em PDF e PDF em imagens, no próprio aparelho. */
export default function FerramentaCaixaPdf() {
  const [aba, setAba] = useState<Aba>("juntar");
  const [itens, setItens] = useState<Item[]>([]);
  const [intervalos, setIntervalos] = useState("");
  const [tamanho, setTamanho] = useState<TamanhoPagina>("a4");
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const trocarAba = (a: Aba) => { setAba(a); setItens([]); setErro(null); setAviso(null); setIntervalos(""); };
  const aceita = aba === "imagens" ? "image/*" : "application/pdf,.pdf";
  const varios = aba === "juntar" || aba === "imagens";

  const escolher = async (lista: FileList | null) => {
    setErro(null); setAviso(null);
    let arquivos = [...(lista ?? [])];
    if (!arquivos.length) return;
    if (!varios) arquivos = arquivos.slice(0, 1);
    const grandes = arquivos.filter(f => f.size > LIMITE_BYTES);
    arquivos = arquivos.filter(f => f.size <= LIMITE_BYTES);
    if (grandes.length) setAviso(`${grandes.length} arquivo(s) passam de 200 MB e ficaram de fora.`);
    const novos: Item[] = [];
    for (const f of arquivos) {
      const item: Item = { id: Date.now() + Math.random(), arquivo: f };
      if (aba !== "imagens") { try { item.paginas = await contarPaginas(await bytesDe(f)); } catch (e) { setErro(`${f.name}: ${e instanceof Error ? e.message : "não abriu"}`); continue; } }
      novos.push(item);
    }
    setItens(i => (varios ? [...i, ...novos] : novos).slice(0, LIMITE_ARQUIVOS));
  };

  const mover = (i: number, d: -1 | 1) => setItens(l => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });

  const executar = async () => {
    setErro(null); setAviso(null);
    try {
      if (aba === "juntar") {
        setOcupado("Juntando…");
        baixarArquivo(pdf(await juntarPdfs(await Promise.all(itens.map(i => bytesDe(i.arquivo)))), `${nomeDeArquivo(itens[0].arquivo.name.replace(/\.pdf$/i, ""), "documento")}-junto.pdf`));
      } else if (aba === "separar") {
        const it = itens[0], total = it.paginas ?? 0;
        const grupos = intervalos.trim() ? lerIntervalos(intervalos, total) : umaPorPagina(total);
        if (!grupos) { setErro(`Escreva as páginas assim: 1-3, 5, 8- (o PDF tem ${total} páginas).`); return; }
        setOcupado("Separando…");
        const partes = await separarPdf(await bytesDe(it.arquivo), grupos);
        const nomes = grupos.map(g => nomeDaParte(nomeDeArquivo(it.arquivo.name.replace(/\.pdf$/i, ""), "documento"), g));
        if (partes.length === 1) baixarArquivo(pdf(partes[0], nomes[0]));
        else await baixarZip(`${nomeDeArquivo(it.arquivo.name.replace(/\.pdf$/i, ""), "documento")}-separado.zip`, partes.map((p, i) => ({ nome: nomes[i], dados: p })));
      } else if (aba === "imagens") {
        const imgs: Imagem[] = [];
        for (const [i, it] of itens.entries()) { setOcupado(`Preparando ${i + 1} de ${itens.length}…`); imgs.push(await imagemDoArquivo(it.arquivo)); }
        baixarArquivo(pdf(await imagensEmPdf(imgs, tamanho), "imagens.pdf"));
      } else {
        const it = itens[0];
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        const doc = await pdfjs.getDocument({ data: await bytesDe(it.arquivo) }).promise;
        const total = Math.min(doc.numPages, 200), saidas: { nome: string; dados: Blob }[] = [];
        const base = nomeDeArquivo(it.arquivo.name.replace(/\.pdf$/i, ""), "documento");
        for (let n = 1; n <= total; n++) {
          setOcupado(`Página ${n} de ${total}…`);
          const pagina = await doc.getPage(n), vista = pagina.getViewport({ scale: 150 / 72 });
          const c = document.createElement("canvas");
          c.width = Math.round(vista.width); c.height = Math.round(vista.height);
          const ctx = c.getContext("2d");
          if (!ctx) throw new Error("canvas");
          ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
          await pagina.render({ canvasContext: ctx, viewport: vista, canvas: c }).promise;
          saidas.push({ nome: `${base}-p${n}.png`, dados: await new Promise<Blob>((ok, falha) => c.toBlob(b => (b ? ok(b) : falha(new Error("png"))), "image/png")) });
        }
        if (saidas.length === 1) baixarArquivo(new File([saidas[0].dados], saidas[0].nome, { type: "image/png" }));
        else await baixarZip(`${base}-imagens.zip`, saidas);
        if (doc.numPages > total) setAviso(`O PDF tem ${doc.numPages} páginas; saíram as primeiras ${total}.`);
      }
    } catch (e) { setErro(e instanceof Error && e.message.length < 160 && !/^(canvas|png|jpeg)$/.test(e.message) ? e.message : "Não deu certo com esses arquivos. Confira se são válidos e tente de novo."); }
    finally { setOcupado(null); }
  };

  const pronto = aba === "juntar" ? itens.length >= 2 : itens.length >= 1;
  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><FileStack className="h-5 w-5 text-blue-600" />Caixa de PDF</h1>
      <p className="text-xs text-slate-500">Tudo acontece no aparelho: os arquivos não saem daqui e os originais não mudam. Para editar páginas e assinar, use o Editor de PDF.</p>
      <div className="flex flex-wrap gap-1.5">
        {ABAS.map(a => <button key={a.id} type="button" aria-pressed={aba === a.id} onClick={() => trocarAba(a.id)} className={`${botao} ${aba === a.id ? "border-blue-600 bg-blue-600 text-white" : ""}`}><a.icone className="h-4 w-4" />{a.rotulo}</button>)}
      </div>
      <label className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600 hover:bg-slate-50">
        <input type="file" accept={aceita} multiple={varios} className="sr-only" disabled={!!ocupado} onChange={e => { void escolher(e.target.files); e.target.value = ""; }} />
        <span className="font-bold text-slate-700">{aba === "imagens" ? "Escolher imagens" : varios ? "Escolher PDFs" : "Escolher um PDF"}</span>
        <span className="text-xs">{aba === "juntar" ? "Dois ou mais, na ordem que quiser" : aba === "imagens" ? "Fotos e imagens, cada uma vira uma página" : "Até 200 MB"}</span>
      </label>
      {itens.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {itens.map((it, i) => (
            <li key={it.id} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs">
              <span className="truncate font-bold text-slate-700">{i + 1}. {it.arquivo.name}</span>
              {it.paginas !== undefined && <span className="text-slate-500">{it.paginas} {it.paginas === 1 ? "página" : "páginas"}</span>}
              {varios && <>
                <button type="button" className="ml-auto text-slate-400 hover:text-blue-600 disabled:opacity-30" disabled={i === 0} aria-label={`Subir ${it.arquivo.name}`} onClick={() => mover(i, -1)}><ArrowUp className="h-4 w-4" /></button>
                <button type="button" className="text-slate-400 hover:text-blue-600 disabled:opacity-30" disabled={i === itens.length - 1} aria-label={`Descer ${it.arquivo.name}`} onClick={() => mover(i, 1)}><ArrowDown className="h-4 w-4" /></button>
              </>}
              <button type="button" className={`${varios ? "" : "ml-auto "}text-slate-400 hover:text-red-600`} aria-label={`Tirar ${it.arquivo.name}`} onClick={() => setItens(l => l.filter(x => x.id !== it.id))}><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      {aba === "separar" && itens.length > 0 && (
        <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
          Páginas (vazio separa uma por página)
          <input value={intervalos} onChange={e => setIntervalos(e.target.value.slice(0, 200))} placeholder="1-3, 5, 8-" className="rounded-lg border border-slate-200 px-2 py-1.5 font-normal" />
          <span className="font-normal text-slate-500">Cada trecho separado por vírgula vira um PDF. Mais de um sai num .zip.</span>
        </label>
      )}
      {aba === "imagens" && itens.length > 0 && (
        <div className="flex gap-1.5 text-xs">
          {(["a4", "imagem"] as const).map(t => <button key={t} type="button" aria-pressed={tamanho === t} onClick={() => setTamanho(t)} className={`${botao} ${tamanho === t ? "border-blue-600 bg-blue-600 text-white" : ""}`}>{t === "a4" ? "Página A4 com margem" : "Página do tamanho da imagem"}</button>)}
        </div>
      )}
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {aviso && <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{aviso}</p>}
      <button type="button" disabled={!pronto || !!ocupado} onClick={() => void executar()} className="inline-flex items-center gap-1.5 self-start rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700 disabled:opacity-40">
        {ocupado ? <><Loader2 className="h-4 w-4 animate-spin" />{ocupado}</> : ABAS.find(a => a.id === aba)?.rotulo}
      </button>
    </div>
  );
}
