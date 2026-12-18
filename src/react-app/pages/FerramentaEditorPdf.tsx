import { useArquivoSoltoNoEditor } from "@/react-app/hooks/useArquivoSoltoNoEditor";
import { ROTAS_EDICAO } from "@/react-app/utils/soltarNoEditor";
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowDown, ArrowUp, Download, FilePenLine, FileUp, RotateCw, Trash2 } from "lucide-react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import type { PDFDocument } from "pdf-lib";
import workerUrl from "pdfjs-dist/legacy/build/pdf.worker.mjs?url";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { baixarArquivo, nomeDeArquivo } from "@/react-app/utils/baixarArquivo";
import { anguloPdf, girarPaginaComAssinaturas, layoutAssinatura, exportarPdfEditado, lerPdfEditor, LIMITE_ASSINATURA, LIMITE_PDF, moverPaginaPdf } from "@/react-app/utils/editorPdf";
import type { AssinaturaPdf, ImagemAssinatura, PaginaPdf } from "@/react-app/utils/editorPdf";
import { aplicarTextosPdf, listarTextosPdf } from "@/react-app/utils/editarTextoPdf";
import { aplicarImagensPdf, listarImagensPdf } from "@/react-app/utils/editarImagensPdf";

import { useAuth } from "@/react-app/hooks/useAuth";
import { ConflitoRascunhoPdf, rascunhosPdfLocais } from "@/react-app/utils/rascunhosPdf";
import type { Alteracoes, ModoPdf, ResumoRascunhoPdf } from "@/react-app/utils/rascunhosPdf";

const ZOOM_MAX_PDF = 10;
const botao = "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40";
const primaria = "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-40";
type Fonte = { origem: PDFDocument; editado: PDFDocument; bytes: Uint8Array<ArrayBuffer>; visual: PDFDocumentProxy; nome: string; rascunhoId: string };
type CaixaPdf = { x: number; y: number; largura: number; altura: number };
type AlvoPdf = { id: string; nome: string; caixa: CaixaPdf };
type CaixaTela = { left: number; top: number; width: number; height: number };
type SelecaoPdf = { id: string; tipo: "texto" | "imagem" | "assinatura" };
const semAlvos = { textos: [], imagens: [] };
const semAlteracoes: Alteracoes[number] = { textos: {}, imagens: {} };
async function abrirPrevia(bytes: Uint8Array<ArrayBuffer>) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const tarefa = pdfjs.getDocument({ data: bytes.slice(), enableXfa: false });
  return tarefa.promise.catch(async causa => { await tarefa.destroy().catch(() => {}); throw causa; });
}


function Pagina({ documento, pagina, inserir, alvos, selecionar, selecao, adiar, mostrarContornos }: {
  documento: PDFDocumentProxy; pagina: PaginaPdf; inserir?: (x: number, y: number) => void;
  alvos: { textos: {id: string; texto: string}[]; imagens: AlvoPdf[] };
  selecionar: (alvo: SelecaoPdf) => void; selecao: SelecaoPdf | null; adiar: boolean; mostrarContornos: boolean;
}) {
  const [caixas, setCaixas] = useState<(SelecaoPdf & {nome:string; pos: CaixaTela})[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const suporte = useRef<HTMLDivElement>(null);
  const [perto, setPerto] = useState(!adiar || typeof IntersectionObserver === "undefined");
  const [resolucao, setResolucao] = useState(1400);
  useEffect(() => {
    const no = suporte.current;
    if (!no || (adiar && !perto) || typeof ResizeObserver === "undefined") return;
    let timer = 0;
    const obs = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const px = Math.ceil(Math.max(no.clientWidth, no.clientHeight) * dpr / 200) * 200;
        setResolucao(Math.min(3000, Math.max(1200, px)));
      }, 120);
    });
    obs.observe(no);
    return () => { clearTimeout(timer); obs.disconnect(); };
  }, [adiar, perto]);
  useEffect(() => {
    if (!adiar || !suporte.current || typeof IntersectionObserver === "undefined") return;
    const o = new IntersectionObserver(([entrada]) => setPerto(entrada.isIntersecting), { rootMargin: "450px 0px" });
    o.observe(suporte.current);
    return () => o.disconnect();
  }, [adiar]);
  const [aspecto, setAspecto] = useState(210 / 297);
  const [estado, setEstado] = useState<"carregando" | "pronta" | "erro">("carregando");
  const { indice, giro } = pagina;
  useEffect(() => {
    if (adiar && !perto) return;
    let cancelado = false;
    let tarefa: RenderTask | undefined;
    void documento.getPage(indice + 1).then(async pg => {
      if (cancelado || !canvas.current) return;
      const rotation = anguloPdf(pg.rotate + giro);
      const base = pg.getViewport({ scale: 1, rotation });
      if (!(base.width > 0 && base.height > 0)) throw new Error("Página vazia");
      const viewport = pg.getViewport({ scale: resolucao / Math.max(base.width, base.height), rotation });
      const c = document.createElement("canvas");
      const canvasContext = c.getContext("2d");
      if (!canvasContext) throw new Error("Canvas indisponível");
      c.width = Math.ceil(viewport.width);
      c.height = Math.ceil(viewport.height);
      setAspecto(base.width / base.height);
      tarefa = pg.render({ canvas: c, canvasContext, viewport, annotationMode: 0 });
      await tarefa.promise;
      if (cancelado || !canvas.current) return;
      canvas.current.width = c.width;
      canvas.current.height = c.height;
      canvas.current.getContext("2d")?.drawImage(c, 0, 0);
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
      const normalizar = (v: string) => v.replace(/\s+/g, " ").trim();
      const textos = conteudo.items.flatMap(item => "str" in item ? [item] : []);
      const botoes = alvos.textos.flatMap(a => {
        const encontrados = textos.filter(t => normalizar(t.str) === normalizar(a.texto) && t.transform[0] > 0 && t.transform[3] > 0 && !t.transform[1] && !t.transform[2]);
        if (encontrados.length !== 1 || alvos.textos.filter(t => normalizar(t.texto) === normalizar(a.texto)).length !== 1) return [];
        const t = encontrados[0];
        return [{id:a.id,tipo:"texto" as const,nome:a.texto,pos:posicao({x:t.transform[4],y:t.transform[5] - t.height * .15,largura:t.width,altura:t.height})}];
      });
      setCaixas([...fotos, ...botoes]);
    }).catch(() => { if (!cancelado) setEstado("erro"); });
    return () => { cancelado = true; tarefa?.cancel(); };
  }, [documento, indice, giro, alvos, adiar, perto, resolucao]);

  return (
    <div ref={suporte} className="w-full">
      <div className="relative overflow-hidden rounded-lg bg-white shadow" style={{ aspectRatio: aspecto }}>
        {(!adiar || perto) && <canvas ref={canvas} aria-label={`Prévia da página original ${indice + 1}`} className={`block h-full w-full ${estado === "pronta" ? "" : "invisible"}`} />}
        {(!adiar || perto) && estado === "pronta" && pagina.assinaturas.map((a, i) => {
          const c = layoutAssinatura(a, aspecto);
          const pos = { transform: "rotate(" + (a.giro ?? 0) + "deg)", left: (100 * c.x) + "%", top: (100 * c.y) + "%", width: (100 * c.w) + "%", height: (100 * c.h) + "%" };
          return <span key={i}>
            <img src={a.imagem.url} alt="" draggable={false} className="pointer-events-none absolute z-[2]" style={pos} />
            {!inserir && <button type="button" aria-label={"Editar assinatura " + (i + 1)} onClick={() => selecionar({tipo:"assinatura", id:String(i)})} style={pos}
              className={"absolute z-[3] rounded-sm outline-offset-1 hover:outline hover:outline-2 hover:outline-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 " + (selecao?.tipo === "assinatura" && selecao.id === String(i) ? "outline outline-2 outline-blue-600" : mostrarContornos ? "outline outline-1 outline-blue-500/45" : "")} />}
          </span>;
        })}
        {estado !== "pronta" && <p role="status" className="absolute inset-0 grid place-items-center px-4 text-center text-sm text-slate-600">{estado === "erro" ? "Não foi possível mostrar esta página." : "Preparando a prévia…"}</p>}
        {(!adiar || perto) && !inserir && estado === "pronta" && caixas.map(c => <button type="button" key={c.tipo + c.id}
          aria-label={(c.tipo === "texto" ? "Editar texto: " : "Editar imagem: ") + c.nome}
          title={c.nome}
          onClick={() => selecionar({id:c.id,tipo:c.tipo})}
          style={{ left: c.pos.left+"%", top: c.pos.top+"%", width: c.pos.width+"%", height: c.pos.height+"%" }}
          className={"absolute min-h-2 min-w-2 rounded-sm hover:bg-blue-500/10 hover:outline hover:outline-2 hover:outline-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 " + (selecao?.tipo === c.tipo && selecao.id === c.id ? "outline outline-2 outline-blue-600 bg-blue-500/10" : mostrarContornos ? "outline outline-1 outline-blue-500/45" : "")}
        />)}
        {inserir && estado === "pronta" && <button type="button" aria-label="Inserir assinatura no centro da página" className="absolute inset-0 z-[4] cursor-crosshair focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600" onClick={e => {
          const r = e.currentTarget.getBoundingClientRect();
          inserir(e.detail === 0 ? 0.5 : (e.clientX - r.left) / r.width, e.detail === 0 ? 0.5 : (e.clientY - r.top) / r.height);
        }} />}
      </div>
    </div>
  );
}

export default function FerramentaEditorPdf() {
  const { usuario } = useAuth();
  return <EditorPdf key={usuario?.id ?? 0} conta={usuario?.id ?? 0} />;
}

async function reconstruirPdf(origem: PDFDocument, bytes: Uint8Array<ArrayBuffer>, alteracoes: Alteracoes) {
  if (!Object.keys(alteracoes).length) return { editado: origem, visual: await abrirPrevia(bytes) };
  const editado = await lerPdfEditor(bytes);
  for (const [idx, patch] of Object.entries(alteracoes)) {
    aplicarTextosPdf(editado, Number(idx), patch.textos);
    await aplicarImagensPdf(editado, Number(idx), patch.imagens);
  }
  return { editado, visual: await abrirPrevia(new Uint8Array(await editado.save())) };
}

function EditorPdf({ conta }: { conta: number }) {
  const [fonte, setFonte] = useState<Fonte | null>(null);
  const [paginas, setPaginas] = useState<PaginaPdf[]>([]);
  const [indice, setIndice] = useState(0);
  const [imagem, setImagem] = useState<ImagemAssinatura | null>(null);
  const [largura, setLargura] = useState(0.25);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const [zoom, setZoom] = useState(1);
  const [modo, setModo] = useState<ModoPdf>("uma");
  const rodaUltima = useRef(-Infinity);
  const voltouPelaRoda = useRef(false);
  const quadroRolagem = useRef(0);
  const saltoAte = useRef(0);
  const quadroPdf = useRef<HTMLElement>(null);
  const visor = useRef<HTMLDivElement>(null);
  const folha = useRef<HTMLDivElement>(null);
  const temPdf = Boolean(fonte);
  useEffect(() => () => cancelAnimationFrame(quadroRolagem.current), []);
  useEffect(() => {
    const area = visor.current;
    const quadro = quadroPdf.current;
    if (!temPdf || !area || !quadro) return;
    const rodinha = (e: WheelEvent) => {
      const pagina = folha.current;
      if (!pagina || !(e.target instanceof Node) || !quadro.contains(e.target) || e.shiftKey || !e.deltaY || !e.cancelable) return;
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? area.clientHeight : 1);
      if (!e.ctrlKey) {
        if (modo === "continuo") {
          if (!area.contains(e.target)) { e.preventDefault(); area.scrollTop += delta; }
          return;
        }
        const desce = e.deltaY > 0;
        const noLimite = desce ? area.scrollTop + area.clientHeight >= area.scrollHeight - 2 : area.scrollTop <= 2;
        if (!noLimite) {
          if (!area.contains(e.target)) { e.preventDefault(); area.scrollTop += delta; }
          return;
        }
        e.preventDefault();
        const agora = performance.now();
        if (agora - rodaUltima.current < 240) return;
        rodaUltima.current = agora;
        voltouPelaRoda.current = !desce;
        setIndice(id => {
          const ordem = paginas.findIndex(p => p.indice === id);
          const passo = modo === "duas" ? 2 : 1;
          const destino = ordem + (desce ? passo : -passo);
          return paginas[Math.min(paginas.length - 1, Math.max(0, destino))]?.indice ?? id;
        });
        setSelecao(null);
        return;
      }
      e.preventDefault();
      const proximo = Math.max(.5, Math.min(ZOOM_MAX_PDF, zoom * Math.exp(-Math.max(-200, Math.min(200, delta)) * .002)));
      if (proximo === zoom) return;
      const antes = pagina.getBoundingClientRect();
      if (!antes.width || !antes.height) return;
      const dentro = e.clientX >= antes.left && e.clientX <= antes.right && e.clientY >= antes.top && e.clientY <= antes.bottom;
      const pontoX = dentro ? e.clientX : antes.left + antes.width / 2;
      const pontoY = dentro ? e.clientY : antes.top + antes.height / 2;
      const x = (pontoX - antes.left) / antes.width;
      const y = (pontoY - antes.top) / antes.height;
      // Mantém o ponto sob o cursor enquanto apenas a folha muda de tamanho.
      flushSync(() => setZoom(proximo));
      const depois = pagina.getBoundingClientRect();
      area.scrollLeft += depois.left + x * depois.width - pontoX;
      area.scrollTop += depois.top + y * depois.height - pontoY;
    };
    quadro.addEventListener("wheel", rodinha, { passive: false });
    return () => quadro.removeEventListener("wheel", rodinha);
  }, [temPdf, zoom, modo, paginas]);
  const [alteracoes, setAlteracoes] = useState<Alteracoes>({});
  const [selecao, setSelecao] = useState<SelecaoPdf | null>(null);
  const [mostrarContornos, setMostrarContornos] = useState(false);
  const [textoNovo, setTextoNovo] = useState("");
  const [escalaTexto, setEscalaTexto] = useState(1);
  const imagemOriginalInput = useRef<HTMLInputElement>(null);
  const pdfInput = useRef<HTMLInputElement>(null);
  const imagemInput = useRef<HTMLInputElement>(null);
  const montado = useRef(false);
  useEffect(() => { montado.current = true; return () => { montado.current = false; }; }, []);
  useEffect(() => () => { if (fonte) void fonte.visual.loadingTask.destroy().catch(() => {}); }, [fonte]);

  const banco = useMemo(() => conta > 0 ? rascunhosPdfLocais(conta) : null, [conta]);
  const [rascunhos, setRascunhos] = useState<ResumoRascunhoPdf[]>([]);
  const [salvarEstado, setSalvarEstado] = useState<"pendente" | "salvo" | "falhou" | "conflito">("pendente");
  const versaoSalva = useRef(0);
  const filas = useRef(new Map<string, { revisao: string | null; fila: Promise<void> }>());
  const ultimoEstado = useRef<{ id: string; paginas: PaginaPdf[]; alteracoes: Alteracoes } | null>(null);
  const idAtivo = fonte?.rascunhoId;
  const nomeAtivo = fonte?.nome;
  useEffect(() => {
    if (!banco) return;
    let ativo = true;
    banco.listar().then(lista => {
      if (ativo) setRascunhos(lista);
    }).catch(() => { if (ativo) setSalvarEstado("falhou"); });
    return () => { ativo = false; };
  }, [banco]);
  useEffect(() => {
    if (!banco || !idAtivo || !nomeAtivo || !paginas.length) return;
    const trabalho = filas.current.get(idAtivo);
    if (!trabalho) return;
    // Abrir ou apenas navegar não deve gravar uma cópia das edições.
    const anterior = ultimoEstado.current;
    if (anterior?.id === idAtivo && anterior.paginas === paginas && anterior.alteracoes === alteracoes) return;
    ultimoEstado.current = { id: idAtivo, paginas, alteracoes };
    const versao = ++versaoSalva.current;
    const resumo = { id: idAtivo, nome: nomeAtivo, atualizado: Date.now() };
    setSalvarEstado("pendente");
    const gravar = async () => {
      try {
        trabalho.revisao = await banco.guardar(resumo, { paginas, indice, alteracoes, modo, zoom }, { revisaoEsperada: trabalho.revisao });
        if (!montado.current || versao !== versaoSalva.current) return;
        setSalvarEstado("salvo");
        setRascunhos(lista => [resumo, ...lista.filter(r => r.id !== resumo.id)]);
      } catch (erro) {
        if (montado.current && versao === versaoSalva.current) setSalvarEstado(erro instanceof ConflitoRascunhoPdf ? "conflito" : "falhou");
      }
    };
    // Uma edição desta aba usa a revisão confirmada pela edição anterior.
    trabalho.fila = trabalho.fila.then(gravar);
  }, [banco, idAtivo, nomeAtivo, paginas, indice, alteracoes, modo, zoom]);

  useEffect(() => {
    if (!idAtivo || salvarEstado === "salvo") return;
    const avisar = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [idAtivo, salvarEstado]);

  async function abrir(arquivo?: File, resumo?: ResumoRascunhoPdf) {
    setOcupado(true); setErro("");
    try {
      if (arquivo && arquivo.size > LIMITE_PDF) throw new Error("Escolha um PDF de até 48 MB.");
      if (resumo) await filas.current.get(resumo.id)?.fila;
      const recuperado = resumo ? await banco?.ler(resumo.id) : null;
      const original = arquivo ?? recuperado?.original;
      if (!original) throw new Error("Rascunho não encontrado.");
      const bytes = new Uint8Array(await original.arrayBuffer());
      const origem = await lerPdfEditor(bytes);
      const estado = recuperado?.estado ?? {
        alteracoes: {}, paginas: origem.getPages().map((_, i) => ({ indice: i, giro: 0, assinaturas: [] })),
        indice: 0, zoom: 1, modo: "uma" as const,
      };
      const { editado, visual } = await reconstruirPdf(origem, bytes, estado.alteracoes);
      const nome = resumo?.nome ?? arquivo?.name ?? "documento.pdf";
      const rascunhoId = resumo?.id ?? crypto.randomUUID();
      let revisao: string | null = recuperado?.revisao ?? null;
      let guardado = !!recuperado;
      const item = { id: rascunhoId, nome, atualizado: Date.now() };
      if (arquivo && banco) {
        try { revisao = await banco.guardar(item, estado, { original: arquivo }); guardado = true; }
        catch { /* O arquivo aberto continua editável, mesmo sem espaço para o rascunho. */ }
      }
      if (!montado.current) { void visual.loadingTask.destroy().catch(() => {}); return; }
      ++versaoSalva.current;
      if (guardado) filas.current.set(rascunhoId, { revisao, fila: Promise.resolve() });
      ultimoEstado.current = { id: rascunhoId, paginas: estado.paginas, alteracoes: estado.alteracoes };
      setSalvarEstado(guardado ? "salvo" : "falhou");
      if (arquivo && guardado) setRascunhos(lista => [item, ...lista.filter(r => r.id !== item.id)]);
      setFonte({ origem, editado, bytes, visual, nome, rascunhoId });
      setAlteracoes(estado.alteracoes); setSelecao(null);
      setPaginas(estado.paginas);
      setImagem(null); setZoom(estado.zoom); setModo(estado.modo);
      mostrarPagina(estado.indice, estado.modo);
    } catch (causa) {
      if (montado.current) {
        const mensagem = causa instanceof Error ? causa.message : "";
        setErro(resumo ? "Não consegui recuperar este rascunho. Ele não foi apagado." : mensagem.startsWith("Escolha um PDF") ? mensagem : "Não consegui abrir este PDF. Use um arquivo válido, sem senha.");
      }
    } finally { if (montado.current) setOcupado(false); }
  }

  async function excluirRascunho(resumo: ResumoRascunhoPdf) {
    if (!banco || !window.confirm("Excluir o rascunho local de " + resumo.nome + "? O PDF original não será alterado.")) return;
    try {
      await banco.excluir(resumo.id);
      if (montado.current) setRascunhos(lista => lista.filter(r => r.id !== resumo.id));
    } catch { if (montado.current) setErro("Não consegui excluir o rascunho."); }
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
      if (!montado.current) return;
      const nova: ImagemAssinatura = { bytes: pngBytes, tipo: "png", url: c.toDataURL("image/png"), proporcao: c.width / c.height };
      if (selecao?.tipo === "assinatura") {
        const idx = Number(selecao.id);
        setPaginas(ps => ps.map(p => p.indice === indice ? { ...p, assinaturas: p.assinaturas.map((a, i) => i === idx ? { ...a, imagem: nova } : a) } : p));
      } else setImagem(nova);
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
      textos: listarTextosPdf(fonte.origem, indice).map(a => ({ ...a, texto: patch[a.id]?.texto ?? a.texto })),
      imagens: listarImagensPdf(fonte.origem, indice),
    };
  }, [fonte, indice, alteracoes]);
  const selecionado = selecao?.tipo === "texto" ? alvos.textos.find(x => x.id === selecao.id) : undefined;
  const imagemSelecionada = selecao?.tipo === "imagem" ? alvos.imagens.find(x => x.id === selecao.id) : undefined;
  const selecionar = (alvo: SelecaoPdf) => {
    setImagem(null);
    setSelecao(alvo);
    setTextoNovo(alvo.tipo === "texto" ? alvos.textos.find(t => t.id === alvo.id)?.texto ?? "" : "");
    setEscalaTexto(alvo.tipo === "texto" ? alteracoes[indice]?.textos[alvo.id]?.escala ?? 1 : 1);
  };
  async function aplicarConteudo(proximas: Alteracoes) {
    if (!fonte || ocupado) return;
    setOcupado(true); setErro("");
    try {
      const { editado, visual } = await reconstruirPdf(fonte.origem, fonte.bytes, proximas);
      if (!montado.current) { void visual.loadingTask.destroy().catch(() => {}); return; }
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
  const assinaturaIdx = selecao?.tipo === "assinatura" ? Number(selecao.id) : -1;
  const assinaturaSelecionada = atual?.assinaturas[assinaturaIdx];
  const posicao = paginas.findIndex(p => p.indice === indice);
  const inicioPar = Math.max(0, posicao - posicao % 2);
  const visiveis = modo === "continuo" ? paginas : modo === "duas" ? paginas.slice(inicioPar, inicioPar + 2) : atual ? [atual] : [];
  useEffect(() => {
    if (modo !== "continuo" && visor.current) visor.current.scrollTop = voltouPelaRoda.current ? visor.current.scrollHeight : 0;
    voltouPelaRoda.current = false;
  }, [indice, modo]);
  function mostrarPagina(id: number, exibicao = modo) {
    voltouPelaRoda.current = false;
    setIndice(id); setSelecao(null);
    if (exibicao !== "continuo") return;
    saltoAte.current = performance.now() + 180;
    requestAnimationFrame(() => {
      const area = visor.current;
      const alvo = area?.querySelector<HTMLElement>('[data-pdf-pagina="' + id + '"]');
      if (area && alvo) area.scrollTop += alvo.getBoundingClientRect().top - area.getBoundingClientRect().top;
    });
  }
  function acompanharRolagem() {
    if (modo !== "continuo" || performance.now() < saltoAte.current || quadroRolagem.current) return;
    quadroRolagem.current = requestAnimationFrame(() => {
      quadroRolagem.current = 0;
      const area = visor.current;
      if (!area) return;
      const r = area.getBoundingClientRect();
      const referencia = r.top + r.height / 3;
      const pagina = Array.from(area.querySelectorAll<HTMLElement>("[data-pdf-pagina]")).find(el => el.getBoundingClientRect().bottom > referencia);
      const id = pagina?.dataset.pdfPagina;
      if (id !== undefined && Number(id) !== indice) { setIndice(Number(id)); setSelecao(null); }
    });
  }
  const modificar = (fn: (p: PaginaPdf) => PaginaPdf) => setPaginas(ps => ps.map(p => p.indice === indice ? fn(p) : p));
  const inserir = (x: number, y: number) => {
    if (!imagem || !atual || ocupado) return;
    const assinatura: AssinaturaPdf = { imagem, x, y, largura };
    modificar(p => ({ ...p, assinaturas: [...p.assinaturas, assinatura] }));
    setImagem(null);
    setSelecao({ tipo: "assinatura", id: String(atual.assinaturas.length) });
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
      {fonte && <p aria-live="polite" className="mb-3 text-xs text-slate-600">
        {salvarEstado === "conflito" ? "Este rascunho mudou em outra aba. Suas alterações desta aba não foram salvas. Baixe uma cópia antes de sair."
          : !banco || salvarEstado === "falhou" ? "Não foi possível salvar o rascunho neste navegador. Baixe uma cópia antes de sair."
          : salvarEstado === "pendente" ? "Salvando rascunho…" : "Rascunho salvo neste navegador."}
      </p>}
      {!!rascunhos.length && <details className="mb-3 rounded-xl border border-slate-200 bg-white p-3" open={!fonte || undefined}>
        <summary className="cursor-pointer text-sm font-semibold">Rascunhos neste aparelho ({rascunhos.length})</summary>
        <ul className="mt-2 max-h-64 space-y-1 overflow-auto">
          {rascunhos.map(r => <li key={r.id} className="flex items-center gap-2">
            <button type="button" className={botao + " min-w-0 break-all text-left"} disabled={ocupado || r.id === idAtivo}
              onClick={() => void abrir(undefined, r)}>{r.nome}{r.id === idAtivo ? " (aberto)" : ""}</button>
            {r.id !== idAtivo && <button type="button" className={botao} disabled={ocupado} aria-label={"Excluir rascunho: " + r.nome}
              onClick={() => void excluirRascunho(r)}><Trash2 className="h-4 w-4" /></button>}
          </li>)}
        </ul>
      </details>}
      {!fonte || !atual ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">Abra um PDF do aparelho para começar. Seu arquivo original fica intacto.</div> : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(15rem,19rem)_minmax(0,1fr)]">
          <aside className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <p className="break-all text-sm font-semibold text-slate-800">{fonte.nome}</p>
            <label className="block text-sm text-slate-700">Página
              <select className="mt-1 block w-full rounded-lg border border-slate-300 p-2" value={indice} disabled={ocupado} onChange={e => mostrarPagina(Number(e.target.value))}>
                {paginas.map((p, i) => <option key={p.indice} value={p.indice}>{i + 1} de {paginas.length} (original {p.indice + 1})</option>)}
              </select>
            </label>
            <p className="text-xs font-semibold text-slate-600">Organizar páginas da cópia</p>
            <div role="group" aria-label="Organizar páginas" className="flex flex-wrap gap-1">
              <button type="button" className={botao} aria-label="Mover página para cima" title="Mover para cima" disabled={ocupado || posicao <= 0} onClick={() => setPaginas(ps => moverPaginaPdf(ps, indice, -1))}><ArrowUp className="h-4 w-4" /></button>
              <button type="button" className={botao} aria-label="Mover página para baixo" title="Mover para baixo" disabled={ocupado || posicao >= paginas.length - 1} onClick={() => setPaginas(ps => moverPaginaPdf(ps, indice, 1))}><ArrowDown className="h-4 w-4" /></button>
              <button type="button" className={botao} aria-label="Girar página 90 graus" title="Girar 90 graus" disabled={ocupado} onClick={() => modificar(p => {
                const pg = fonte.origem.getPage(p.indice);
                const { width, height } = pg.getCropBox();
                const vertical = anguloPdf(pg.getRotation().angle + p.giro) % 180 === 0;
                return girarPaginaComAssinaturas(p, vertical ? width / height : height / width);
              })}><RotateCw className="h-4 w-4" /></button>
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
                void aplicarConteudo({ ...alteracoes, [indice]: { ...patch, textos: { ...patch.textos, [selecionado.id]: {texto: textoNovo, escala: escalaTexto} } } });
              }}>
                <label className="block text-sm">Novo texto<input maxLength={2000} className="mt-1 w-full rounded border p-2" value={textoNovo} onChange={e => setTextoNovo(e.target.value)} disabled={ocupado} /></label>
                {selecionado.podeRedimensionar && <label className="block text-sm">Tamanho: {Math.round(escalaTexto * 100)}% do original
                  <input className="block w-full" type="range" min=".5" max="2" step=".05" value={escalaTexto} onChange={e => setEscalaTexto(Number(e.target.value))} disabled={ocupado} />
                </label>}
                {selecionado.podeRedimensionar && <p className="text-xs text-slate-600">O restante da página não se move; confira se o texto maior cabe.</p>}
                <button className={primaria} type="submit" disabled={ocupado || (selecionado.texto === textoNovo && escalaTexto === (alteracoes[indice]?.textos[selecionado.id]?.escala ?? 1))}>Aplicar texto</button>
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
              <button type="button" className={botao} disabled={ocupado} onClick={() => {setSelecao(null); imagemInput.current?.click();}}>{imagem ? "Trocar imagem da próxima assinatura" : "Carregar assinatura (PNG ou JPG)"}</button>
              {!!atual.assinaturas.length && <label className="block text-sm">Editar assinatura colocada
                <select className="mt-1 w-full rounded border p-2" value={assinaturaSelecionada ? assinaturaIdx : ""} onChange={e => e.target.value === "" ? setSelecao(null) : selecionar({tipo:"assinatura",id:e.target.value})}>
                  <option value="">Escolher assinatura</option>
                  {atual.assinaturas.map((_, i) => <option key={i} value={i}>Assinatura {i + 1}</option>)}
                </select></label>}
              {assinaturaSelecionada && <div className="space-y-2 rounded-lg border border-blue-200 bg-blue-50 p-2">
                {([["largura", "Tamanho", .05, .85], ["x", "Horizontal", 0, 1], ["y", "Vertical", 0, 1]] as const).map(([campo, rotulo, min, max]) => <label key={campo} className="block text-sm">{rotulo}: {Math.round(assinaturaSelecionada[campo] * 100)}%
                  <input className="block w-full" type="range" min={min} max={max} step=".01" value={assinaturaSelecionada[campo]} onChange={e => {
                    const v = Number(e.target.value); modificar(p => ({...p, assinaturas:p.assinaturas.map((a, i) => i === assinaturaIdx ? {...a,[campo]:v} : a)}));
                  }} />
                </label>)}
                <button className={botao} type="button" disabled={ocupado} onClick={() =>
                  modificar(p => ({ ...p, assinaturas: p.assinaturas.map((a, i) => i === assinaturaIdx ? { ...a, giro: anguloPdf((a.giro ?? 0) + 90) } : a) }))
                }><RotateCw className="h-4 w-4" /> Girar assinatura 90°</button>
                <button className={botao} type="button" disabled={ocupado} onClick={() => imagemInput.current?.click()}>Substituir assinatura</button>
                <button className={botao} type="button" disabled={ocupado} onClick={() => {modificar(p => ({...p, assinaturas:p.assinaturas.filter((_, i) => i !== assinaturaIdx)}));setSelecao(null);}}>Remover assinatura</button>
              </div>}
              {imagem && <button type="button" className={botao} onClick={() => setImagem(null)} disabled={ocupado}>Sair do modo assinatura</button>}
              {imagem && <label className="block text-sm text-slate-700">Largura da próxima assinatura: {Math.round(largura * 100)}%
                <input className="block w-full" type="range" min="0.08" max="0.7" step="0.01" value={largura} onChange={e => setLargura(Number(e.target.value))} />
              </label>}
              {imagem && <p className="text-xs text-slate-600">Clique ou toque na prévia onde quer colocar a assinatura. Pelo teclado, foque a prévia e pressione Enter para inserir no centro.</p>}
              {atual.assinaturas.length > 0 && <button type="button" className={botao} disabled={ocupado} onClick={() => modificar(p => ({ ...p, assinaturas: p.assinaturas.slice(0, -1) }))}>Remover última assinatura</button>}
              <p className="text-xs text-slate-500">A assinatura é uma imagem, não uma assinatura digital com certificado. A cópia não preserva anotações, links, campos de formulário nem assinaturas por certificado.</p>
            </div>
          </aside>
          <section ref={quadroPdf} aria-label="Prévia editável" className="min-w-0 rounded-xl bg-slate-200 p-2 sm:p-3">
            <div role="group" aria-label="Navegação do PDF" className="mb-2 flex flex-wrap items-center justify-center gap-2">
              <button type="button" className={botao} aria-label="Página anterior" disabled={posicao <= 0} onClick={() => mostrarPagina(paginas[posicao - 1].indice)}>‹</button>
              <span className="text-sm font-semibold" aria-live="polite">{posicao + 1} / {paginas.length}</span>
              <button type="button" className={botao} aria-label="Próxima página" disabled={posicao >= paginas.length - 1} onClick={() => mostrarPagina(paginas[posicao + 1].indice)}>›</button>
              <label className="text-sm text-slate-700"> Exibição <select className="rounded-lg border bg-white p-2" value={modo} onChange={e => { const vista = e.target.value as ModoPdf; setModo(vista); mostrarPagina(indice, vista); }}>
                <option value="uma">Uma página</option><option value="continuo">PDF inteiro (contínuo)</option><option value="duas">Duas páginas</option>
              </select></label>
            </div>
            <div role="group" aria-label="Zoom do PDF" className="mb-2 flex flex-wrap items-center justify-center gap-2">
              <button type="button" className={botao} aria-label="Diminuir zoom do PDF" disabled={zoom <= .5} onClick={() => setZoom(z => Math.max(.5, z / 1.2))}>−</button>
              <button type="button" className={botao} title="Redefinir zoom" aria-label="Redefinir zoom do PDF" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
              <button type="button" className={botao} aria-label="Aumentar zoom do PDF" disabled={zoom >= ZOOM_MAX_PDF} onClick={() => setZoom(z => Math.min(ZOOM_MAX_PDF, z * 1.2))}>+</button>
              <button type="button" className={botao} aria-pressed={mostrarContornos} onClick={() => setMostrarContornos(v => !v)}>{mostrarContornos ? "Ocultar contornos" : "Mostrar contornos"}</button>
              <span className="text-xs text-slate-600">Rodinha navega no visor cinza. Segure Ctrl para dar zoom.</span>
            </div>
            <div ref={visor} tabIndex={0} aria-label="Área rolável da folha" className="max-h-[74vh] min-h-48 overflow-auto p-2 focus-visible:outline-blue-600" style={{overflowAnchor:"none"}} onScroll={acompanharRolagem}>
              <div ref={folha} className={"mx-auto grid gap-3 " + (modo === "duas" ? "grid-cols-2" : "grid-cols-1")} style={{width:"min("+(100*zoom)+"%, "+((modo === "duas" ? 84 : 42)*zoom)+"rem)"}}>
                {visiveis.map(p => <article key={p.indice} data-pdf-pagina={p.indice} className="min-w-0">
                  {modo !== "uma" && <button type="button" className="mb-1 block rounded px-2 text-xs font-semibold text-slate-700 hover:bg-white" onClick={() => mostrarPagina(p.indice)}>Página {paginas.indexOf(p) + 1}</button>}
                  <Pagina documento={fonte.visual} pagina={p} alvos={p.indice === indice ? alvos : semAlvos}
                    selecionar={selecionar} selecao={p.indice === indice ? selecao : null} adiar={modo === "continuo"} mostrarContornos={mostrarContornos}
                    inserir={p.indice === indice && imagem && !ocupado ? inserir : undefined} />
                </article>)}
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
