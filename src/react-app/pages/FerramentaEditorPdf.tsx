import { useArquivoSoltoNoEditor } from "@/react-app/hooks/useArquivoSoltoNoEditor";
import { ROTAS_EDICAO } from "@/react-app/utils/soltarNoEditor";
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowDown, ArrowUp, Download, FilePenLine, FileUp, RotateCw, Trash2 } from "lucide-react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import type { PDFDocument } from "pdf-lib";
import workerUrl from "pdfjs-dist/build/pdf.worker.mjs?url";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { baixarArquivo, nomeDeArquivo } from "@/react-app/utils/baixarArquivo";
import { anguloPdf, caixaAssinatura, exportarPdfEditado, lerPdfEditor, LIMITE_ASSINATURA, LIMITE_PDF, moverPaginaPdf } from "@/react-app/utils/editorPdf";
import type { AssinaturaPdf, ImagemAssinatura, PaginaPdf } from "@/react-app/utils/editorPdf";
import { aplicarTextosPdf, listarTextosPdf } from "@/react-app/utils/editarTextoPdf";
import { aplicarImagensPdf, listarImagensPdf } from "@/react-app/utils/editarImagensPdf";

const botao = "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40";
const primaria = "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-40";
type Fonte = { origem: PDFDocument; editado: PDFDocument; bytes: Uint8Array<ArrayBuffer>; visual: PDFDocumentProxy; nome: string };
type AlteracaoImagem = { bytes: Uint8Array; tipo: "png" | "jpg" } | { remover: true };
type Alteracoes = Record<number, { textos: Record<string, string>; imagens: Record<string, AlteracaoImagem> }>;
type CaixaPdf = { x: number; y: number; largura: number; altura: number };
type AlvoPdf = { id: string; nome: string; caixa: CaixaPdf };
type CaixaTela = { left: number; top: number; width: number; height: number };
type SelecaoPdf = { id: string; tipo: "texto" | "imagem" };
const semAlteracoes: Alteracoes[number] = { textos: {}, imagens: {} };
async function abrirPrevia(bytes: Uint8Array<ArrayBuffer>) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const tarefa = pdfjs.getDocument({ data: bytes.slice(), isEvalSupported: false, enableXfa: false });
  return tarefa.promise.catch(async causa => { await tarefa.destroy().catch(() => {}); throw causa; });
}


function Pagina({ documento, pagina, inserir, alvos, selecionar, selecao }: {
  documento: PDFDocumentProxy; pagina: PaginaPdf; inserir?: (x: number, y: number) => void;
  alvos: { textos: {id: string; texto: string}[]; imagens: AlvoPdf[] };
  selecionar: (alvo: SelecaoPdf) => void; selecao: SelecaoPdf | null;
}) {
  const [caixas, setCaixas] = useState<(SelecaoPdf & {nome:string; pos: CaixaTela})[]>([]);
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
      if (cancelado) return;
      setEstado("pronta");
      const posicao = (box: CaixaPdf) => {
        const a = base.convertToViewportPoint(box.x, box.y);
        const b = base.convertToViewportPoint(box.x + box.largura, box.y + box.altura);
        return {left: 100 * Math.min(a[0], b[0]) / base.width, top: 100 * Math.min(a[1], b[1]) / base.height,
          width: 100 * Math.abs(a[0] - b[0]) / base.width, height: 100 * Math.abs(a[1] - b[1]) / base.height};
      };
      const fotos = alvos.imagens.map(a => ({id:a.id, tipo:"imagem" as const, nome:a.nome, pos:posicao(a.caixa)}));
      setCaixas(fotos);
      const conteudo = await pg.getTextContent().catch(() => null);
      if (!conteudo || cancelado) return;
      const textos = conteudo.items.flatMap(item => "str" in item ? [item] : []);
      const botoes = alvos.textos.flatMap(a => {
        const encontrados = textos.filter(t => t.str === a.texto && t.transform[0] > 0 && t.transform[3] > 0 && !t.transform[1] && !t.transform[2]);
        if (encontrados.length !== 1 || alvos.textos.filter(t => t.texto === a.texto).length !== 1) return [];
        const t = encontrados[0];
        return [{id:a.id,tipo:"texto" as const,nome:a.texto,pos:posicao({x:t.transform[4],y:t.transform[5] - t.height * .15,largura:t.width,altura:t.height})}];
      });
      setCaixas([...fotos, ...botoes]);
    }).catch(() => { if (!cancelado) setEstado("erro"); });
    return () => { cancelado = true; tarefa?.cancel(); };
  }, [documento, indice, giro, alvos]);

  return (
    <div className="w-full">
      <div className="relative overflow-hidden rounded-lg bg-white shadow" style={{ aspectRatio: aspecto }}>
        <canvas ref={canvas} aria-label={`Prévia da página original ${indice + 1}`} className={`block h-full w-full ${estado === "pronta" ? "" : "invisible"}`} />
        {estado === "pronta" && pagina.assinaturas.map((a, i) => {
          const c = caixaAssinatura(a.x, a.y, a.largura, a.imagem.proporcao, aspecto);
          return <img key={i} src={a.imagem.url} alt="" draggable={false} className="pointer-events-none absolute" style={{ left: `${100 * c.x}%`, top: `${100 * c.y}%`, width: `${100 * c.w}%`, height: `${100 * c.h}%` }} />;
        })}
        {estado !== "pronta" && <p role="status" className="absolute inset-0 grid place-items-center px-4 text-center text-sm text-slate-600">{estado === "erro" ? "Não foi possível mostrar esta página." : "Preparando a prévia…"}</p>}
        {!inserir && estado === "pronta" && caixas.map(c => <button type="button" key={c.tipo + c.id}
          aria-label={(c.tipo === "texto" ? "Editar texto: " : "Editar imagem: ") + c.nome}
          title={c.nome}
          onClick={() => selecionar({id:c.id,tipo:c.tipo})}
          style={{ left: c.pos.left+"%", top: c.pos.top+"%", width: c.pos.width+"%", height: c.pos.height+"%" }}
          className={"absolute min-h-2 min-w-2 rounded-sm hover:bg-blue-500/10 focus-visible:outline-blue-600 " + (selecao?.tipo === c.tipo && selecao.id === c.id ? "outline outline-2 outline-blue-600 bg-blue-500/10" : "outline outline-1 outline-blue-500/45")}
        />)}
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
  const [zoom, setZoom] = useState(1);
  const visor = useRef<HTMLDivElement>(null);
  const folha = useRef<HTMLDivElement>(null);
  const temPdf = Boolean(fonte);
  useEffect(() => {
    const area = visor.current;
    if (!temPdf || !area) return;
    const rodinha = (e: WheelEvent) => {
      const pagina = folha.current;
      if (!pagina || !(e.target instanceof Node) || !pagina.contains(e.target) || !e.ctrlKey || e.shiftKey || !e.deltaY || !e.cancelable) return;
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? area.clientHeight : 1);
      const proximo = Math.max(.5, Math.min(4, zoom * Math.exp(-Math.max(-200, Math.min(200, delta)) * .002)));
      if (proximo === zoom) return;
      const antes = pagina.getBoundingClientRect();
      if (!antes.width || !antes.height) return;
      const x = (e.clientX - antes.left) / antes.width;
      const y = (e.clientY - antes.top) / antes.height;
      // Mantém o ponto sob o cursor enquanto apenas a folha muda de tamanho.
      flushSync(() => setZoom(proximo));
      const depois = pagina.getBoundingClientRect();
      area.scrollLeft += depois.left + x * depois.width - e.clientX;
      area.scrollTop += depois.top + y * depois.height - e.clientY;
    };
    area.addEventListener("wheel", rodinha, { passive: false });
    return () => area.removeEventListener("wheel", rodinha);
  }, [temPdf, zoom]);
  const [alteracoes, setAlteracoes] = useState<Alteracoes>({});
  const [selecao, setSelecao] = useState<SelecaoPdf | null>(null);
  const [textoNovo, setTextoNovo] = useState("");
  const imagemOriginalInput = useRef<HTMLInputElement>(null);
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
      const visual = await abrirPrevia(bytes);
      if (!montado.current) { void visual.destroy().catch(() => {}); return; }
      setFonte({ origem, editado: origem, bytes, visual, nome: arquivo.name });
      setAlteracoes({}); setSelecao(null);
      setPaginas(origem.getPages().map((_, i) => ({ indice: i, giro: 0, assinaturas: [] })));
      setIndice(0); setImagem(null); setZoom(1);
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
      const copia = await exportarPdfEditado(fonte.editado, paginas);
      if (montado.current) baixarArquivo(new File([new Uint8Array(copia)], `${nomeDeArquivo(fonte.nome.replace(/\.pdf$/i, ""), "documento")}-editado.pdf`, { type: "application/pdf" }));
    } catch { if (montado.current) setErro("Não consegui gerar a cópia. O arquivo original não foi alterado."); }
    finally { if (montado.current) setOcupado(false); }
  }

  useArquivoSoltoNoEditor(ROTAS_EDICAO.pdf, arquivo => { if (!ocupado) void abrir(arquivo); });

  const alvos = useMemo(() => {
    if (!fonte) return { textos: [], imagens: [] };
    const patch = alteracoes[indice]?.textos ?? {};
    return {
      textos: listarTextosPdf(fonte.origem, indice).map(a => ({ ...a, texto: patch[a.id] ?? a.texto })),
      imagens: listarImagensPdf(fonte.origem, indice),
    };
  }, [fonte, indice, alteracoes]);
  const selecionado = selecao?.tipo === "texto" ? alvos.textos.find(x => x.id === selecao.id) : undefined;
  const imagemSelecionada = selecao?.tipo === "imagem" ? alvos.imagens.find(x => x.id === selecao.id) : undefined;
  const selecionar = (alvo: SelecaoPdf) => {
    setImagem(null);
    setSelecao(alvo);
    setTextoNovo(alvo.tipo === "texto" ? alvos.textos.find(t => t.id === alvo.id)?.texto ?? "" : "");
  };
  async function aplicarConteudo(proximas: Alteracoes) {
    if (!fonte || ocupado) return;
    setOcupado(true); setErro("");
    try {
      const editado = await lerPdfEditor(fonte.bytes);
      for (const [idx, patch] of Object.entries(proximas)) {
        aplicarTextosPdf(editado, Number(idx), patch.textos);
        await aplicarImagensPdf(editado, Number(idx), patch.imagens);
      }
      const visual = await abrirPrevia(new Uint8Array(await editado.save()));
      if (!montado.current) { void visual.destroy().catch(() => {}); return; }
      setAlteracoes(proximas);
      setFonte({ ...fonte, editado, visual });
    } catch (e) {
      if (montado.current) setErro(e instanceof Error ? e.message : "Não foi possível aplicar a alteração neste PDF.");
    } finally { if (montado.current) setOcupado(false); }
  }
  async function substituirImagem(arquivo: File) {
    if (!imagemSelecionada || ocupado) return;
    if (arquivo.size > 8 * 1024 * 1024) { setErro("Escolha uma imagem de até 8 MB."); return; }
    try {
      const bytes = new Uint8Array(await arquivo.arrayBuffer());
      const tipo = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 ? "png"
        : bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff ? "jpg" : null;
      if (!tipo) { setErro("Escolha uma imagem PNG ou JPG."); return; }
      const patch = alteracoes[indice] ?? semAlteracoes;
      await aplicarConteudo({ ...alteracoes, [indice]: { ...patch, imagens: { ...patch.imagens, [imagemSelecionada.id]: {bytes, tipo} } } });
    } catch { setErro("Não consegui ler esta imagem."); }
  }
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
      <CabecalhoPagina icone={FilePenLine} titulo="Editor de PDF" subtitulo="Edite texto e imagens compatíveis no próprio PDF, sem enviar o arquivo ao servidor." acoes={
        <>
          <button type="button" className={botao} disabled={ocupado} onClick={() => pdfInput.current?.click()}><FileUp className="h-4 w-4" /> Abrir PDF</button>
          {fonte && <button type="button" className={primaria} disabled={ocupado} onClick={() => void baixar()}><Download className="h-4 w-4" /> Baixar cópia</button>}
        </>
      } />
      <input ref={pdfInput} type="file" accept=".pdf,application/pdf" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void abrir(f); }} />
      <input ref={imagemInput} type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void carregarImagem(f); }} />
      <input ref={imagemOriginalInput} type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void substituirImagem(f); }} />
      {erro && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{erro}</p>}
      {ocupado && <p role="status" className="mb-3 text-sm text-slate-600">Processando no seu aparelho…</p>}
      {!fonte || !atual ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">Abra um PDF do aparelho para começar. Seu arquivo original fica intacto.</div> : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(15rem,19rem)_minmax(0,1fr)]">
          <aside className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <p className="break-all text-sm font-semibold text-slate-800">{fonte.nome}</p>
            <label className="block text-sm text-slate-700">Página
              <select className="mt-1 block w-full rounded-lg border border-slate-300 p-2" value={indice} disabled={ocupado} onChange={e => {setIndice(Number(e.target.value));setSelecao(null);}}>
                {paginas.map((p, i) => <option key={p.indice} value={p.indice}>{i + 1} de {paginas.length} (original {p.indice + 1})</option>)}
              </select>
            </label>
            <div role="group" aria-label="Organizar páginas" className="flex flex-wrap gap-1">
              <button type="button" className={botao} aria-label="Mover página para cima" title="Mover para cima" disabled={ocupado || posicao <= 0} onClick={() => setPaginas(ps => moverPaginaPdf(ps, indice, -1))}><ArrowUp className="h-4 w-4" /></button>
              <button type="button" className={botao} aria-label="Mover página para baixo" title="Mover para baixo" disabled={ocupado || posicao >= paginas.length - 1} onClick={() => setPaginas(ps => moverPaginaPdf(ps, indice, 1))}><ArrowDown className="h-4 w-4" /></button>
              <button type="button" className={botao} aria-label="Girar página 90 graus" title="Girar 90 graus" disabled={ocupado || atual.assinaturas.length > 0} onClick={() => modificar(p => ({ ...p, giro: anguloPdf(p.giro + 90) }))}><RotateCw className="h-4 w-4" /></button>
              <button type="button" className={botao} aria-label="Remover página da cópia" title="Remover da cópia" disabled={ocupado || paginas.length <= 1} onClick={() => {
                const proximas = paginas.filter(p => p.indice !== indice);
                setPaginas(proximas); setIndice(proximas[Math.min(posicao, proximas.length - 1)].indice); setSelecao(null);
              }}><Trash2 className="h-4 w-4" /></button>
            </div>
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <h3 className="font-bold text-slate-800">Editar conteúdo</h3>
              <p className="text-xs text-slate-600">Clique nos contornos da página ou selecione um elemento abaixo.</p>
              {alvos.textos.length === 0 && alvos.imagens.length === 0 && <p className="text-sm text-slate-600">Nenhum elemento compatível nesta página. Texto escaneado e alguns tipos de fonte ou objeto ainda não podem ser editados.</p>}
              {!!alvos.textos.length && <label className="block text-sm">Texto existente
                <select className="mt-1 w-full rounded border p-2" value={selecionado?.id ?? ""} onChange={e => e.target.value ? selecionar({tipo:"texto",id:e.target.value}) : setSelecao(null)} disabled={ocupado}>
                  <option value="">Escolher um trecho</option>
                  {alvos.textos.map((t, i) => <option key={t.id} value={t.id}>{i + 1}. {t.texto.slice(0, 80)}</option>)}
                </select>
              </label>}
              {selecionado && <form className="space-y-2" onSubmit={e => {
                e.preventDefault();
                const patch = alteracoes[indice] ?? semAlteracoes;
                void aplicarConteudo({ ...alteracoes, [indice]: { ...patch, textos: { ...patch.textos, [selecionado.id]: textoNovo } } });
              }}>
                <label className="block text-sm">Novo texto<input maxLength={2000} className="mt-1 w-full rounded border p-2" value={textoNovo} onChange={e => setTextoNovo(e.target.value)} disabled={ocupado} /></label>
                <button className={primaria} type="submit" disabled={ocupado || selecionado.texto === textoNovo}>Aplicar texto</button>
              </form>}
              {!!alvos.imagens.length && <label className="block text-sm">Imagem existente
                <select className="mt-1 w-full rounded border p-2" value={imagemSelecionada?.id ?? ""} onChange={e => e.target.value ? selecionar({tipo:"imagem",id:e.target.value}) : setSelecao(null)} disabled={ocupado}>
                  <option value="">Escolher uma imagem</option>
                  {alvos.imagens.map((img, i) => <option key={img.id} value={img.id}>Imagem {i + 1} · {img.largura} × {img.altura}</option>)}
                </select>
              </label>}
              {imagemSelecionada && <div className="flex flex-wrap gap-1">
                <button type="button" className={primaria} disabled={ocupado} onClick={() => imagemOriginalInput.current?.click()}>Substituir imagem</button>
                <button type="button" className={botao} disabled={ocupado || (alteracoes[indice]?.imagens[imagemSelecionada.id] && "remover" in alteracoes[indice].imagens[imagemSelecionada.id])} onClick={() => {
                  const patch = alteracoes[indice] ?? semAlteracoes;
                  void aplicarConteudo({ ...alteracoes, [indice]: { ...patch, imagens: { ...patch.imagens, [imagemSelecionada.id]: {remover: true} } } });
                }}>Remover da cópia</button>
              </div>}
              {!!alteracoes[indice] && <button type="button" className={botao} disabled={ocupado} onClick={() => {
                const novas = {...alteracoes};
                delete novas[indice];
                setSelecao(null);
                void aplicarConteudo(novas);
              }}>Restaurar conteúdo desta página</button>}
            </div>
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <h3 className="font-bold text-slate-800">Assinaturas</h3>
              <button type="button" className={botao} disabled={ocupado} onClick={() => imagemInput.current?.click()}>{imagem ? "Trocar imagem da assinatura" : "Carregar assinatura (PNG ou JPG)"}</button>
              {imagem && <button type="button" className={botao} onClick={() => setImagem(null)} disabled={ocupado}>Sair do modo assinatura</button>}
              {imagem && <label className="block text-sm text-slate-700">Largura da próxima assinatura: {Math.round(largura * 100)}%
                <input className="block w-full" type="range" min="0.08" max="0.7" step="0.01" value={largura} onChange={e => setLargura(Number(e.target.value))} />
              </label>}
              {imagem && <p className="text-xs text-slate-600">Clique ou toque na prévia onde quer colocar a assinatura. Pelo teclado, foque a prévia e pressione Enter para inserir no centro.</p>}
              {atual.assinaturas.length > 0 && <button type="button" className={botao} disabled={ocupado} onClick={() => modificar(p => ({ ...p, assinaturas: p.assinaturas.slice(0, -1) }))}>Remover última assinatura</button>}
              <p className="text-xs text-slate-500">Gire antes de inserir uma assinatura. A assinatura é uma imagem, não uma assinatura digital com certificado. A cópia não preserva anotações, links, campos de formulário nem assinaturas por certificado.</p>
            </div>
          </aside>
          <section aria-label="Prévia editável" className="min-w-0 rounded-xl bg-slate-200 p-2 sm:p-3">
            <div role="group" aria-label="Zoom do PDF" className="mb-2 flex flex-wrap items-center justify-center gap-2">
              <button type="button" className={botao} aria-label="Diminuir zoom do PDF" disabled={zoom <= .5} onClick={() => setZoom(z => Math.max(.5, z / 1.2))}>−</button>
              <button type="button" className={botao} title="Redefinir zoom" aria-label="Redefinir zoom do PDF" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
              <button type="button" className={botao} aria-label="Aumentar zoom do PDF" disabled={zoom >= 4} onClick={() => setZoom(z => Math.min(4, z * 1.2))}>+</button>
              <span className="text-xs text-slate-600">Segure Ctrl e use a rodinha sobre a folha.</span>
            </div>
            <div ref={visor} tabIndex={0} aria-label="Área rolável da folha" className="max-h-[74vh] min-h-48 overflow-auto p-2 focus-visible:outline-blue-600" style={{overflowAnchor:"none"}}>
              <div ref={folha} className="mx-auto" style={{width:"min("+(100*zoom)+"%, "+(42*zoom)+"rem)"}}>
            <Pagina key={`${fonte.nome}-${atual.indice}-${atual.giro}`} documento={fonte.visual} pagina={atual} alvos={alvos} selecionar={selecionar} selecao={selecao} inserir={imagem && !ocupado ? inserir : undefined} />
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
