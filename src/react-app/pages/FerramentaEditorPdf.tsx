import { useArquivoSoltoNoEditor } from "@/react-app/hooks/useArquivoSoltoNoEditor";
import { ROTAS_EDICAO } from "@/react-app/utils/soltarNoEditor";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Download, FilePenLine, FileUp, RotateCw, Trash2 } from "lucide-react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import type { PDFDocument } from "pdf-lib";
import workerUrl from "pdfjs-dist/build/pdf.worker.mjs?url";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { baixarArquivo, nomeDeArquivo } from "@/react-app/utils/baixarArquivo";
import { anguloPdf, caixaAssinatura, exportarPdfEditado, lerPdfEditor, LIMITE_ASSINATURA, LIMITE_PDF, moverPaginaPdf } from "@/react-app/utils/editorPdf";
import type { AssinaturaPdf, ImagemAssinatura, PaginaPdf } from "@/react-app/utils/editorPdf";

const botao = "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40";
const primaria = "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-40";
type Fonte = { origem: PDFDocument; visual: PDFDocumentProxy; nome: string };

function Pagina({ documento, pagina, inserir }: { documento: PDFDocumentProxy; pagina: PaginaPdf; inserir?: (x: number, y: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [aspecto, setAspecto] = useState(210 / 297);
  const [estado, setEstado] = useState<"carregando" | "pronta" | "erro">("carregando");
  const { indice, giro } = pagina;
  useEffect(() => {
    let cancelado = false;
    let tarefa: RenderTask | undefined;
    setEstado("carregando");
    void documento.getPage(indice + 1).then(async pg => {
      if (cancelado || !canvas.current) return;
      const rotation = anguloPdf(pg.rotate + giro);
      const base = pg.getViewport({ scale: 1, rotation });
      if (!(base.width > 0 && base.height > 0)) throw new Error("Página vazia");
      const viewport = pg.getViewport({ scale: 1400 / Math.max(base.width, base.height), rotation });
      const c = canvas.current;
      const canvasContext = c.getContext("2d");
      if (!canvasContext) throw new Error("Canvas indisponível");
      c.width = Math.ceil(viewport.width);
      c.height = Math.ceil(viewport.height);
      setAspecto(base.width / base.height);
      tarefa = pg.render({ canvas: c, canvasContext, viewport, annotationMode: 0 });
      await tarefa.promise;
      if (!cancelado) setEstado("pronta");
    }).catch(() => { if (!cancelado) setEstado("erro"); });
    return () => { cancelado = true; tarefa?.cancel(); };
  }, [documento, indice, giro]);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="relative overflow-hidden rounded-lg bg-white shadow" style={{ aspectRatio: aspecto }}>
        <canvas ref={canvas} aria-label={`Prévia da página original ${indice + 1}`} className={`block h-full w-full ${estado === "pronta" ? "" : "invisible"}`} />
        {estado === "pronta" && pagina.assinaturas.map((a, i) => {
          const c = caixaAssinatura(a.x, a.y, a.largura, a.imagem.proporcao, aspecto);
          return <img key={i} src={a.imagem.url} alt="" draggable={false} className="pointer-events-none absolute" style={{ left: `${100 * c.x}%`, top: `${100 * c.y}%`, width: `${100 * c.w}%`, height: `${100 * c.h}%` }} />;
        })}
        {estado !== "pronta" && <p role="status" className="absolute inset-0 grid place-items-center px-4 text-center text-sm text-slate-600">{estado === "erro" ? "Não foi possível mostrar esta página." : "Preparando a prévia…"}</p>}
        {inserir && estado === "pronta" && <button type="button" aria-label="Inserir assinatura no centro da página" className="absolute inset-0 cursor-crosshair focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600" onClick={e => {
          const r = e.currentTarget.getBoundingClientRect();
          inserir(e.detail === 0 ? 0.5 : (e.clientX - r.left) / r.width, e.detail === 0 ? 0.5 : (e.clientY - r.top) / r.height);
        }} />}
      </div>
    </div>
  );
}

export default function FerramentaEditorPdf() {
  const [fonte, setFonte] = useState<Fonte | null>(null);
  const [paginas, setPaginas] = useState<PaginaPdf[]>([]);
  const [indice, setIndice] = useState(0);
  const [imagem, setImagem] = useState<ImagemAssinatura | null>(null);
  const [largura, setLargura] = useState(0.25);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const pdfInput = useRef<HTMLInputElement>(null);
  const imagemInput = useRef<HTMLInputElement>(null);
  const montado = useRef(false);
  useEffect(() => { montado.current = true; return () => { montado.current = false; }; }, []);
  useEffect(() => () => { if (fonte) void fonte.visual.destroy().catch(() => {}); }, [fonte]);

  async function abrir(arquivo: File) {
    setOcupado(true); setErro("");
    try {
      if (arquivo.size > LIMITE_PDF) throw new Error("Escolha um PDF de até 48 MB.");
      const bytes = new Uint8Array(await arquivo.arrayBuffer());
      const origem = await lerPdfEditor(bytes);
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      const tarefa = pdfjs.getDocument({ data: bytes.slice(), isEvalSupported: false, enableXfa: false });
      const visual = await tarefa.promise.catch(async causa => { await tarefa.destroy().catch(() => {}); throw causa; });
      if (!montado.current) { void visual.destroy().catch(() => {}); return; }
      setFonte({ origem, visual, nome: arquivo.name });
      setPaginas(origem.getPages().map((_, i) => ({ indice: i, giro: 0, assinaturas: [] })));
      setIndice(0); setImagem(null);
    } catch (causa) {
      if (montado.current) {
        const mensagem = causa instanceof Error ? causa.message : "";
        setErro(mensagem.startsWith("Escolha um PDF") ? mensagem : "Não consegui abrir este PDF. Use um arquivo válido, sem senha.");
      }
    } finally { if (montado.current) setOcupado(false); }
  }

  async function carregarImagem(arquivo: File) {
    if (arquivo.size > LIMITE_ASSINATURA) { setErro("Escolha uma assinatura de até 3 MB."); return; }
    setOcupado(true); setErro("");
    try {
      const bytes = new Uint8Array(await arquivo.arrayBuffer());
      const tipo = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 ? "png"
        : bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff ? "jpg" : null;
      if (!tipo) throw new Error("Formato");
      const leitor = new FileReader();
      const url = await new Promise<string>((resolve, reject) => {
        leitor.onload = () => resolve(String(leitor.result)); leitor.onerror = reject;
        leitor.readAsDataURL(new Blob([bytes], { type: tipo === "png" ? "image/png" : "image/jpeg" }));
      });
      // Normaliza a orientação EXIF dos JPGs e mantém transparência nos PNGs.
      const img = new Image();
      img.src = url;
      await img.decode();
      if (!img.naturalWidth || !img.naturalHeight) throw new Error("Imagem vazia");
      const escala = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(escala * img.naturalWidth));
      c.height = Math.max(1, Math.round(escala * img.naturalHeight));
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("Canvas indisponível");
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const png = await new Promise<Blob>((resolve, reject) => c.toBlob(b => b ? resolve(b) : reject(new Error("PNG inválido")), "image/png"));
      const pngBytes = new Uint8Array(await png.arrayBuffer());
      if (montado.current) setImagem({ bytes: pngBytes, tipo: "png", url: c.toDataURL("image/png"), proporcao: c.width / c.height });
    } catch { if (montado.current) setErro("Não consegui ler a assinatura. Escolha uma imagem PNG ou JPG válida."); }
    finally { if (montado.current) setOcupado(false); }
  }

  async function baixar() {
    if (!fonte) return;
    setOcupado(true); setErro("");
    try {
      const copia = await exportarPdfEditado(fonte.origem, paginas);
      if (montado.current) baixarArquivo(new File([new Uint8Array(copia)], `${nomeDeArquivo(fonte.nome.replace(/\.pdf$/i, ""), "documento")}-editado.pdf`, { type: "application/pdf" }));
    } catch { if (montado.current) setErro("Não consegui gerar a cópia. O arquivo original não foi alterado."); }
    finally { if (montado.current) setOcupado(false); }
  }

  useArquivoSoltoNoEditor(ROTAS_EDICAO.pdf, arquivo => { if (!ocupado) void abrir(arquivo); });

  const atual = paginas.find(p => p.indice === indice);
  const posicao = paginas.findIndex(p => p.indice === indice);
  const modificar = (fn: (p: PaginaPdf) => PaginaPdf) => setPaginas(ps => ps.map(p => p.indice === indice ? fn(p) : p));
  const inserir = (x: number, y: number) => {
    if (!imagem || ocupado) return;
    const assinatura: AssinaturaPdf = { imagem, x, y, largura };
    modificar(p => ({ ...p, assinaturas: [...p.assinaturas, assinatura] }));
  };
  return (
    <>
      <CabecalhoPagina icone={FilePenLine} titulo="Editor de PDF" subtitulo="Organize páginas e coloque assinaturas sem enviar o arquivo ao servidor." acoes={
        <>
          <button type="button" className={botao} disabled={ocupado} onClick={() => pdfInput.current?.click()}><FileUp className="h-4 w-4" /> Abrir PDF</button>
          {fonte && <button type="button" className={primaria} disabled={ocupado} onClick={() => void baixar()}><Download className="h-4 w-4" /> Baixar cópia</button>}
        </>
      } />
      <input ref={pdfInput} type="file" accept=".pdf,application/pdf" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void abrir(f); }} />
      <input ref={imagemInput} type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void carregarImagem(f); }} />
      {erro && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{erro}</p>}
      {ocupado && <p role="status" className="mb-3 text-sm text-slate-600">Processando no seu aparelho…</p>}
      {!fonte || !atual ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">Abra um PDF do aparelho para começar. Seu arquivo original fica intacto.</div> : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(15rem,19rem)_minmax(0,1fr)]">
          <aside className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <p className="break-all text-sm font-semibold text-slate-800">{fonte.nome}</p>
            <label className="block text-sm text-slate-700">Página
              <select className="mt-1 block w-full rounded-lg border border-slate-300 p-2" value={indice} disabled={ocupado} onChange={e => setIndice(Number(e.target.value))}>
                {paginas.map((p, i) => <option key={p.indice} value={p.indice}>{i + 1} de {paginas.length} (original {p.indice + 1})</option>)}
              </select>
            </label>
            <div role="group" aria-label="Organizar páginas" className="flex flex-wrap gap-1">
              <button type="button" className={botao} aria-label="Mover página para cima" title="Mover para cima" disabled={ocupado || posicao <= 0} onClick={() => setPaginas(ps => moverPaginaPdf(ps, indice, -1))}><ArrowUp className="h-4 w-4" /></button>
              <button type="button" className={botao} aria-label="Mover página para baixo" title="Mover para baixo" disabled={ocupado || posicao >= paginas.length - 1} onClick={() => setPaginas(ps => moverPaginaPdf(ps, indice, 1))}><ArrowDown className="h-4 w-4" /></button>
              <button type="button" className={botao} aria-label="Girar página 90 graus" title="Girar 90 graus" disabled={ocupado || atual.assinaturas.length > 0} onClick={() => modificar(p => ({ ...p, giro: anguloPdf(p.giro + 90) }))}><RotateCw className="h-4 w-4" /></button>
              <button type="button" className={botao} aria-label="Remover página da cópia" title="Remover da cópia" disabled={ocupado || paginas.length <= 1} onClick={() => {
                const proximas = paginas.filter(p => p.indice !== indice);
                setPaginas(proximas); setIndice(proximas[Math.min(posicao, proximas.length - 1)].indice);
              }}><Trash2 className="h-4 w-4" /></button>
            </div>
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <h3 className="font-bold text-slate-800">Assinaturas</h3>
              <button type="button" className={botao} disabled={ocupado} onClick={() => imagemInput.current?.click()}>{imagem ? "Trocar imagem da assinatura" : "Carregar assinatura (PNG ou JPG)"}</button>
              {imagem && <label className="block text-sm text-slate-700">Largura da próxima assinatura: {Math.round(largura * 100)}%
                <input className="block w-full" type="range" min="0.08" max="0.7" step="0.01" value={largura} onChange={e => setLargura(Number(e.target.value))} />
              </label>}
              {imagem && <p className="text-xs text-slate-600">Clique ou toque na prévia onde quer colocar a assinatura. Pelo teclado, foque a prévia e pressione Enter para inserir no centro.</p>}
              {atual.assinaturas.length > 0 && <button type="button" className={botao} disabled={ocupado} onClick={() => modificar(p => ({ ...p, assinaturas: p.assinaturas.slice(0, -1) }))}>Remover última assinatura</button>}
              <p className="text-xs text-slate-500">Gire antes de inserir uma assinatura. A assinatura é uma imagem, não uma assinatura digital com certificado. A cópia não preserva anotações, links, campos de formulário nem assinaturas por certificado.</p>
            </div>
          </aside>
          <section aria-label="Prévia editável" className="min-w-0 rounded-xl bg-slate-200 p-3 sm:p-5">
            <Pagina key={`${fonte.nome}-${atual.indice}-${atual.giro}`} documento={fonte.visual} pagina={atual} inserir={imagem && !ocupado ? inserir : undefined} />
          </section>
        </div>
      )}
    </>
  );
}
