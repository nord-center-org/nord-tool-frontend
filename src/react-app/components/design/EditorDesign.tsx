import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as PE, type ReactNode } from "react";
import {
  AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowDownToLine, ArrowUp, ArrowUpToLine, Bold, Copy, Download, FileText, Group, ImagePlus, Italic,
  LayoutTemplate, Loader2, Lock, Maximize, Minus, Plus, Redo2, Save, Shapes, Trash2, Type, Undo2, Ungroup, Unlock, X,
} from "lucide-react";

import { medirTexto, pdfDoDesign, pngDoDesign } from "@/react-app/components/design/exportarDesign";
import { useUrlsImagens } from "@/react-app/components/design/useUrlsImagens";
import { baixarArquivo } from "@/react-app/utils/baixarArquivo";
import {
  agrupar, alterar, anguloAte, caixaDe, CAMPOS, caminhoForma, desagrupar, duplicar, encaixar, expandirGrupos, FOLHAS, FONTES, FORMAS, hexParaRgb,
  imagensDoDesign, lerDesign, MAX_ELEMENTOS, mover, mudarOrdem, nomeArquivoDesign, novaImagem, novoElemento, redimensionar, rgbParaHex, svgDoDesign,
  type Alca, type Design, type Elemento, type Fonte, type Guia, type TipoForma, type ValoresCampos,
} from "@/react-app/utils/design";

export interface ModeloDesign { id: number | string; nome: string; design: Design }

export interface EditorDesignProps {
  titulo: string;
  inicial: Design;
  campos: ValoresCampos;
  carregarImagem: (id: number) => Promise<Blob>;
  /** envia uma imagem e devolve o id dela; sem isso, não há envio */
  enviarImagem?: (arquivo: File) => Promise<number>;
  /** ids das imagens já enviadas, para o painel */
  imagensEnviadas?: () => Promise<number[]>;
  modelos?: ModeloDesign[];
  rotuloSalvar?: string;
  /** Confirmação acessível opcional depois de persistir a versão exibida. */
  mensagemSalvo?: string;
  onSalvar: (d: Design) => Promise<void> | void;
  /** "Salvar como modelo" (quando quem usa pode) */
  onSalvarComoModelo?: (d: Design) => Promise<void> | void;
  onFechar: () => void;
  somenteLeitura?: boolean;
  /** botões a mais na barra (ex.: título da placa) */
  extraBarra?: ReactNode;
}

const HISTORICO = 60;
const botao = "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40";
const icone = "inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40";
const campo = "h-9 w-full rounded-lg border border-slate-200 px-2 text-sm";
const ALCAS: Alca[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
const CURSOR: Record<Alca, string> = { nw: "nwse-resize", se: "nwse-resize", ne: "nesw-resize", sw: "nesw-resize", n: "ns-resize", s: "ns-resize", e: "ew-resize", w: "ew-resize" };

type Arrasto =
  | { tipo: "mover"; x0: number; y0: number; base: Design; ids: string[] }
  | { tipo: "alca"; alca: Alca; x0: number; y0: number; base: Design; id: string }
  | { tipo: "girar"; base: Design; id: string };

/** Seletor de cor completo: amostra, hexadecimal e RGB; `vazio` permite "sem cor". */
function SeletorCor({ rotulo, valor, onMudar, vazio }: { rotulo: string; valor: string; onMudar: (v: string) => void; vazio?: boolean }) {
  const [hex, setHex] = useState(valor);
  useEffect(() => setHex(valor), [valor]);
  const rgb = hexParaRgb(valor) ?? [0, 0, 0];
  const mudarRgb = (k: number, v: number) => { const n = [...rgb] as [number, number, number]; n[k] = v; onMudar(rgbParaHex(...n)); };
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-xs font-semibold text-slate-600">{rotulo}</legend>
      <div className="flex items-center gap-1.5">
        <input type="color" value={valor || "#ffffff"} onChange={e => onMudar(e.target.value)} aria-label={`${rotulo}: amostra`} className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white p-0.5" />
        <input value={hex} onChange={e => { setHex(e.target.value); const v = e.target.value.trim(); if (/^#?[0-9a-f]{6}$/i.test(v)) onMudar(v.startsWith("#") ? v.toLowerCase() : `#${v.toLowerCase()}`); }}
          aria-label={`${rotulo}: hexadecimal`} className={`${campo} font-mono`} maxLength={7} placeholder={vazio ? "sem cor" : "#000000"} />
        {vazio && <button type="button" onClick={() => onMudar("")} className={`${botao} shrink-0 text-xs`} aria-pressed={!valor}>Sem</button>}
      </div>
      {valor && (
        <div className="grid grid-cols-3 gap-1.5">
          {(["R", "G", "B"] as const).map((l, k) => (
            <label key={l} className="flex items-center gap-1 text-[11px] font-bold text-slate-500">{l}
              <input type="number" min={0} max={255} value={rgb[k]} onChange={e => mudarRgb(k, Number(e.target.value))} aria-label={`${rotulo}: ${l}`} className="h-8 w-full rounded-md border border-slate-200 px-1 text-xs" />
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}

function Num({ rotulo, valor, onMudar, min, max, passo = 1 }: { rotulo: string; valor: number; onMudar: (v: number) => void; min?: number; max?: number; passo?: number }) {
  return (
    <label className="text-xs font-semibold text-slate-600">{rotulo}
      <input type="number" value={Math.round(valor * 10) / 10} min={min} max={max} step={passo} onChange={e => { const v = Number(e.target.value); if (Number.isFinite(v)) onMudar(v); }} className={`${campo} mt-0.5`} />
    </label>
  );
}

function MiniForma({ forma }: { forma: TipoForma }) {
  const w = forma === "seta" || forma === "linha" ? 40 : 30, h = forma === "linha" ? 4 : forma === "seta" ? 20 : 30;
  const cor: Partial<Record<TipoForma, string>> = { atencao: "#facc15", proibido: "#dc2626", obrigatorio: "#2563eb", saida: "#16a34a", linha: "#111827" };
  return <svg width={40} height={30} viewBox={`-5 -5 ${w + 10} ${Math.max(h, 30) + 10}`} aria-hidden><path d={caminhoForma(forma, w, h, 0)} fill={cor[forma] ?? "#2563eb"} transform={`translate(0 ${(30 - h) / 2})`} /></svg>;
}

/**
 * Editor livre de design (FUNC-07): folha com texto, imagens e formas soltas, arrastáveis, redimensionáveis e giráveis,
 * com camadas, grupos, travar, guias de alinhamento, campos variáveis e exportação em PNG/PDF. É um componente só,
 * usado em Placas, no Caderno e em Ferramentas.
 */
export default function EditorDesign(p: EditorDesignProps) {
  const [d, setD] = useState<Design>(() => lerDesign(p.inicial));
  const [sel, setSel] = useState<string[]>([]);
  const [passado, setPassado] = useState<Design[]>([]);
  const [futuro, setFuturo] = useState<Design[]>([]);
  const [zoom, setZoom] = useState(0.5);
  const [guias, setGuias] = useState<Guia[]>([]);
  const [painel, setPainel] = useState<"elementos" | "imagens" | "modelos">("elementos");
  const [enviadas, setEnviadas] = useState<number[] | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [alterado, setAlterado] = useState(false);
  const [baseLocal, setBaseLocal] = useState(d);
  const [confirmouLocal, setConfirmouLocal] = useState(false);
  // no celular só um painel por vez, aberto pelos botões de baixo, para a folha ter espaço
  const [painelCel, setPainelCel] = useState<"nenhum" | "adicionar" | "ajustes">("nenhum");
  const area = useRef<HTMLDivElement>(null);
  const folhaRef = useRef<HTMLDivElement>(null);
  const arrasto = useRef<Arrasto | null>(null);
  const arquivo = useRef<HTMLInputElement>(null);
  const leitura = !!p.somenteLeitura;

  const idsImagens = useMemo(() => [...new Set([...imagensDoDesign(d), ...(enviadas ?? [])])], [d, enviadas]);
  const urls = useUrlsImagens(idsImagens, p.carregarImagem);
  const svg = useMemo(() => svgDoDesign(d, { campos: p.campos, urlImagem: id => urls[id], medir: medirTexto, marcarIds: true }), [d, p.campos, urls]);
  const selecionados = d.elementos.filter(e => sel.includes(e.id));
  const um = selecionados.length === 1 ? selecionados[0] : null;
  const caixaSel = caixaDe(selecionados);

  // ---------- histórico
  const aplicar = useCallback((novo: Design, registrar = true, base?: Design) => {
    setD(atual => {
      if (registrar) { setPassado(h => [...h.slice(-HISTORICO + 1), base ?? atual]); setFuturo([]); }
      return novo;
    });
    setAlterado(true);
  }, []);
  const desfazer = () => { const ant = passado.at(-1); if (!ant) return; setFuturo(f => [d, ...f]); setPassado(h => h.slice(0, -1)); setD(ant); };
  const refazer = () => { const prox = futuro[0]; if (!prox) return; setPassado(h => [...h, d]); setFuturo(f => f.slice(1)); setD(prox); };

  // ---------- zoom para caber
  const caber = useCallback(() => {
    const a = area.current;
    if (!a) return;
    const z = Math.min((a.clientWidth - 32) / d.folha.largura, (a.clientHeight - 32) / d.folha.altura);
    setZoom(Math.max(0.1, Math.min(2, Math.floor(z * 100) / 100)));
  }, [d.folha.largura, d.folha.altura]);
  useEffect(() => { caber(); }, [caber]);
  useEffect(() => {
    const a = area.current;
    if (!a) return;
    const roda = (e: WheelEvent) => { if (!e.ctrlKey) return; e.preventDefault(); setZoom(z => Math.max(0.1, Math.min(3, z * (e.deltaY < 0 ? 1.1 : 0.9)))); };
    a.addEventListener("wheel", roda, { passive: false });
    return () => a.removeEventListener("wheel", roda);
  }, []);

  // ---------- coordenadas
  const naFolha = (e: { clientX: number; clientY: number }) => {
    const r = folhaRef.current?.getBoundingClientRect();
    return r ? { x: (e.clientX - r.left) / zoom, y: (e.clientY - r.top) / zoom } : { x: 0, y: 0 };
  };

  const iniciar = (ev: PE<HTMLDivElement>) => {
    if (leitura) return;
    const alvo = (ev.target as Element).closest("[data-id]");
    const id = alvo?.getAttribute("data-id");
    if (!id) { setSel([]); return; }
    const juntos = expandirGrupos(d, [id]);
    const ids = ev.shiftKey ? (sel.includes(id) ? sel.filter(x => !juntos.includes(x)) : [...new Set([...sel, ...juntos])]) : (sel.includes(id) ? sel : juntos);
    setSel(ids);
    setPainelCel(v => (v === "adicionar" ? "nenhum" : v));
    if (d.elementos.filter(e => ids.includes(e.id)).every(e => e.travado)) return;
    const { x, y } = naFolha(ev);
    arrasto.current = { tipo: "mover", x0: x, y0: y, base: d, ids };
    (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
  };
  const iniciarAlca = (ev: PE, alca: Alca | "girar") => {
    if (!um || um.travado) return;
    ev.stopPropagation();
    const { x, y } = naFolha(ev);
    arrasto.current = alca === "girar" ? { tipo: "girar", base: d, id: um.id } : { tipo: "alca", alca, x0: x, y0: y, base: d, id: um.id };
    folhaRef.current?.setPointerCapture(ev.pointerId);
  };
  const mexer = (ev: PE) => {
    const a = arrasto.current;
    if (!a) return;
    const { x, y } = naFolha(ev);
    if (a.tipo === "mover") {
      const movidos = a.base.elementos.filter(e => a.ids.includes(e.id));
      const cx = caixaDe(movidos);
      if (!cx) return;
      const outros = a.base.elementos.filter(e => !a.ids.includes(e.id)).map(e => caixaDe([e])!).filter(Boolean);
      const r = ev.altKey ? { dx: x - a.x0, dy: y - a.y0, guias: [] } : encaixar(cx, x - a.x0, y - a.y0, a.base.folha, outros, 6 / zoom);
      setGuias(r.guias);
      setD(mover(a.base, a.ids, r.dx, r.dy));
    } else if (a.tipo === "alca") {
      const el = a.base.elementos.find(e => e.id === a.id)!;
      const novo = redimensionar(el, a.alca, x - a.x0, y - a.y0, ev.shiftKey || el.tipo === "texto" || (el.tipo === "forma" && el.forma === "linha"));
      setD(alterar(a.base, [a.id], { x: novo.x, y: novo.y, w: novo.w, h: novo.h }));
    } else {
      const el = a.base.elementos.find(e => e.id === a.id)!;
      setD(alterar(a.base, [a.id], { rot: anguloAte(el, x, y) }));
    }
  };
  const soltar = () => {
    const a = arrasto.current;
    arrasto.current = null;
    setGuias([]);
    if (a && a.base !== d) { setPassado(h => [...h.slice(-HISTORICO + 1), a.base]); setFuturo([]); setAlterado(true); }
  };

  // ---------- ações
  const acrescentar = (e: Elemento) => {
    if (d.elementos.length >= MAX_ELEMENTOS) { setErro(`O design tem o máximo de ${MAX_ELEMENTOS} elementos.`); return; }
    aplicar({ ...d, elementos: [...d.elementos, e] });
    setSel([e.id]);
  };
  const usarImagem = async (id: number) => {
    const url = urls[id];
    const dim = url ? await new Promise<[number, number]>(ok => { const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.onerror = () => ok([300, 300]); i.src = url; }) : [300, 300];
    acrescentar(novaImagem(id, dim[0], dim[1], d.folha));
  };
  const enviar = async (lista: FileList | null) => {
    if (!lista?.length || !p.enviarImagem) return;
    setOcupado("enviar"); setErro(null);
    try {
      for (const f of [...lista]) {
        const id = await p.enviarImagem(f);
        setEnviadas(l => [id, ...(l ?? []).filter(x => x !== id)]);
        const dim = await new Promise<[number, number]>(ok => { const u = URL.createObjectURL(f); const i = new Image(); i.onload = () => { ok([i.naturalWidth, i.naturalHeight]); URL.revokeObjectURL(u); }; i.onerror = () => ok([300, 300]); i.src = u; });
        acrescentar(novaImagem(id, dim[0], dim[1], d.folha));
      }
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível enviar a imagem."); } finally { setOcupado(null); }
  };
  useEffect(() => {
    if (painel !== "imagens" || enviadas !== null || !p.imagensEnviadas) return;
    p.imagensEnviadas().then(setEnviadas).catch(() => setEnviadas([]));
  }, [painel, enviadas, p]);

  const mudar = (m: Partial<Elemento> | ((e: Elemento) => Partial<Elemento>)) => aplicar(alterar(d, sel, m));
  const excluir = () => { if (!sel.length) return; aplicar({ ...d, elementos: d.elementos.filter(e => !sel.includes(e.id) || e.travado) }); setSel([]); };
  const copiar = () => { const r = duplicar(d, sel); aplicar(r.design); setSel(r.novos); };
  const travado = selecionados.length > 0 && selecionados.every(e => e.travado);
  const agrupado = selecionados.length > 1 && selecionados.every(e => e.grupo && e.grupo === selecionados[0].grupo);

  const exportar = async (tipo: "png" | "pdf") => {
    setOcupado(tipo); setErro(null);
    try {
      const png = await pngDoDesign(d, p.campos, p.carregarImagem);
      const blob = tipo === "png" ? png : await pdfDoDesign(png, d);
      baixarArquivo(new File([blob], nomeArquivoDesign(p.titulo, tipo), { type: blob.type }));
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível exportar."); } finally { setOcupado(null); }
  };
  const salvar = async (comoModelo = false) => {
    setOcupado(comoModelo ? "modelo" : "salvar"); setErro(null);
    try {
      if (comoModelo) {
        await p.onSalvarComoModelo?.(d);
      } else {
        if (p.mensagemSalvo) setConfirmouLocal(false);
        await p.onSalvar(d);
        if (p.mensagemSalvo) {
          setBaseLocal(d);
          setConfirmouLocal(true);
        } else {
          setAlterado(false);
        }
      }
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível salvar."); } finally { setOcupado(null); }
  };
  const fechar = () => { if ((p.mensagemSalvo ? d !== baseLocal : alterado) && !leitura && !window.confirm("Sair sem salvar as mudanças?")) return; p.onFechar(); };

  // ---------- teclado
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable=true]")) return;
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) refazer(); else desfazer(); return; }
      if (ctrl && e.key.toLowerCase() === "y") { e.preventDefault(); refazer(); return; }
      if (leitura) return;
      if (e.key === "Escape") { setSel([]); return; }
      if (!sel.length) return;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); excluir(); }
      else if (ctrl && e.key.toLowerCase() === "d") { e.preventDefault(); copiar(); }
      else if (ctrl && e.key.toLowerCase() === "g") { e.preventDefault(); aplicar(e.shiftKey ? desagrupar(d, sel) : agrupar(d, sel)); }
      else if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        const passo = e.shiftKey ? 10 : 1;
        aplicar(mover(d, sel, e.key === "ArrowLeft" ? -passo : e.key === "ArrowRight" ? passo : 0, e.key === "ArrowUp" ? -passo : e.key === "ArrowDown" ? passo : 0));
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  const W = d.folha.largura, H = d.folha.altura;
  const aba = (id: typeof painel, rotulo: string, Icone: typeof Type) => (
    <button type="button" role="tab" aria-selected={painel === id} onClick={() => setPainel(id)}
      className={`flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold ${painel === id ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}><Icone className="h-3.5 w-3.5" />{rotulo}</button>
  );

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-slate-100" role="dialog" aria-modal="true" aria-label={`Editor de design: ${p.titulo}`}>
      {/* barra */}
      <header className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-white px-2 py-1.5">
        <button type="button" onClick={fechar} className={icone} aria-label="Fechar o editor"><X className="h-5 w-5" /></button>
        <h2 className="mr-2 min-w-0 max-w-[12rem] truncate text-sm font-black text-slate-800 sm:max-w-xs">{p.titulo}</h2>
        {p.extraBarra}
        <div className="flex items-center">
          <button type="button" onClick={desfazer} disabled={!passado.length} className={icone} aria-label="Desfazer" title="Desfazer (Ctrl+Z)"><Undo2 className="h-4 w-4" /></button>
          <button type="button" onClick={refazer} disabled={!futuro.length} className={icone} aria-label="Refazer" title="Refazer (Ctrl+Y)"><Redo2 className="h-4 w-4" /></button>
        </div>
        <div className="flex items-center">
          <button type="button" onClick={() => setZoom(z => Math.max(0.1, z / 1.2))} className={icone} aria-label="Diminuir o zoom"><Minus className="h-4 w-4" /></button>
          <span className="w-12 text-center text-xs font-bold tabular-nums text-slate-600" aria-label="Zoom">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom(z => Math.min(3, z * 1.2))} className={icone} aria-label="Aumentar o zoom"><Plus className="h-4 w-4" /></button>
          <button type="button" onClick={caber} className={icone} aria-label="Caber na tela" title="Caber na tela"><Maximize className="h-4 w-4" /></button>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-1">
          <button type="button" onClick={() => void exportar("png")} disabled={!!ocupado} className={botao}>{ocupado === "png" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}PNG</button>
          <button type="button" onClick={() => void exportar("pdf")} disabled={!!ocupado} className={botao}>{ocupado === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}PDF</button>
          {p.onSalvarComoModelo && !leitura && <button type="button" onClick={() => void salvar(true)} disabled={!!ocupado} className={botao}>{ocupado === "modelo" ? <Loader2 className="h-4 w-4 animate-spin" /> : <LayoutTemplate className="h-4 w-4" />}Salvar como modelo</button>}
          {!leitura && (
            <button type="button" onClick={() => void salvar()} disabled={!!ocupado} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
              {ocupado === "salvar" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{p.rotuloSalvar ?? "Salvar"}
            </button>
          )}
        </div>
      </header>
      {p.mensagemSalvo && (
        <div role="status">
          {!erro && confirmouLocal && d === baseLocal && (
            <p className="border-b border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">{p.mensagemSalvo}</p>
          )}
        </div>
      )}
      {erro && <p role="alert" className="flex items-center justify-between gap-2 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">{erro}<button type="button" onClick={() => setErro(null)} aria-label="Fechar aviso"><X className="h-4 w-4" /></button></p>}

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* painel esquerdo */}
        {!leitura && (
          <aside className={`order-2 max-h-[45vh] shrink-0 overflow-y-auto border-t border-slate-200 bg-white p-2 md:order-1 md:block md:max-h-none md:w-60 md:border-r md:border-t-0 ${painelCel === "adicionar" ? "" : "hidden"}`} aria-label="Elementos">
            <div role="tablist" className="mb-2 flex gap-1">{aba("elementos", "Elementos", Shapes)}{aba("imagens", "Imagens", ImagePlus)}{p.modelos && aba("modelos", "Modelos", LayoutTemplate)}</div>
            {painel === "elementos" && (
              <div className="space-y-3">
                <button type="button" onClick={() => acrescentar(novoElemento("texto", d.folha))} className="flex w-full items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:border-blue-300"><Type className="h-4 w-4" />Texto</button>
                {(["basica", "seguranca"] as const).map(g => (
                  <div key={g}>
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">{g === "basica" ? "Formas" : "Segurança"}</p>
                    <div className="grid grid-cols-3 gap-1">
                      {FORMAS.filter(f => f.grupo === g).map(f => (
                        <button key={f.forma} type="button" onClick={() => acrescentar(novoElemento("forma", d.folha, f.forma))} title={f.rotulo} aria-label={`Forma ${f.rotulo}`}
                          className="flex flex-col items-center rounded-lg border border-slate-100 p-1 text-[10px] text-slate-600 hover:border-blue-300"><MiniForma forma={f.forma} />{f.rotulo}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {painel === "imagens" && (
              <div className="space-y-2">
                {p.enviarImagem && (
                  <>
                    <input ref={arquivo} type="file" accept="image/png,image/jpeg" multiple className="hidden" onChange={e => { void enviar(e.target.files); e.target.value = ""; }} data-design-enviar />
                    <button type="button" onClick={() => arquivo.current?.click()} disabled={ocupado === "enviar"} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                      {ocupado === "enviar" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}Enviar logo ou imagem
                    </button>
                  </>
                )}
                {enviadas === null ? <p className="text-xs text-slate-500">Carregando…</p> : enviadas.length === 0 ? <p className="text-xs text-slate-500">Nenhuma imagem enviada ainda.</p> : (
                  <div className="grid grid-cols-3 gap-1" aria-label="Imagens já enviadas">
                    {enviadas.map(id => (
                      <button key={id} type="button" onClick={() => void usarImagem(id)} aria-label={`Usar a imagem ${id}`} className="aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-50 hover:border-blue-400">
                        {urls[id] ? <img src={urls[id]} alt="" className="h-full w-full object-contain" /> : <Loader2 className="m-auto h-4 w-4 animate-spin text-slate-400" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {painel === "modelos" && p.modelos && (
              <div className="space-y-1">
                {p.modelos.length === 0 && <p className="text-xs text-slate-500">Nenhum modelo salvo.</p>}
                {p.modelos.map(m => (
                  <button key={m.id} type="button" onClick={() => { if (d.elementos.length && !window.confirm(`Trocar o design atual pelo modelo “${m.nome}”?`)) return; aplicar(lerDesign(m.design)); setSel([]); }}
                    className="block w-full truncate rounded-lg border border-slate-200 px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:border-blue-300">{m.nome}</button>
                ))}
              </div>
            )}
          </aside>
        )}

        {/* folha */}
        <div ref={area} className="order-1 min-h-0 flex-1 overflow-auto md:order-2" onPointerDown={e => { if (e.target === e.currentTarget) setSel([]); }}>
          <div className="flex min-h-full min-w-full items-center justify-center p-4" style={{ width: W * zoom + 32, height: H * zoom + 32 }}>
            <div ref={folhaRef} className="relative shrink-0 shadow-lg" style={{ width: W * zoom, height: H * zoom, touchAction: "none" }}
              onPointerDown={iniciar} onPointerMove={mexer} onPointerUp={soltar} onPointerCancel={soltar} data-folha>
              <div className="absolute inset-0 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
              <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${W} ${H}`} aria-hidden>
                {guias.map((g, i) => g.tipo === "v"
                  ? <line key={i} x1={g.pos} x2={g.pos} y1={0} y2={H} stroke="#ec4899" strokeWidth={1 / zoom} strokeDasharray={`${4 / zoom}`} />
                  : <line key={i} y1={g.pos} y2={g.pos} x1={0} x2={W} stroke="#ec4899" strokeWidth={1 / zoom} strokeDasharray={`${4 / zoom}`} />)}
                {selecionados.length > 1 && caixaSel && <rect x={caixaSel.x} y={caixaSel.y} width={caixaSel.w} height={caixaSel.h} fill="none" stroke="#2563eb" strokeWidth={1.5 / zoom} strokeDasharray={`${5 / zoom}`} />}
                {selecionados.map(e => (
                  <rect key={e.id} x={e.x} y={e.y} width={e.w} height={e.h} transform={`rotate(${e.rot} ${e.x + e.w / 2} ${e.y + e.h / 2})`} fill="none" stroke={e.travado ? "#94a3b8" : "#2563eb"} strokeWidth={1.5 / zoom} />
                ))}
                {um && !um.travado && !leitura && (
                  <g transform={`rotate(${um.rot} ${um.x + um.w / 2} ${um.y + um.h / 2})`}>
                    <line x1={um.x + um.w / 2} x2={um.x + um.w / 2} y1={um.y} y2={um.y - 28 / zoom} stroke="#2563eb" strokeWidth={1.5 / zoom} />
                    <circle cx={um.x + um.w / 2} cy={um.y - 28 / zoom} r={8 / zoom} fill="#fff" stroke="#2563eb" strokeWidth={2 / zoom} className="pointer-events-auto cursor-grab" onPointerDown={e => iniciarAlca(e, "girar")} data-alca="girar" />
                    {ALCAS.map(a => {
                      const ax = um.x + (a.includes("w") ? 0 : a.includes("e") ? um.w : um.w / 2), ay = um.y + (a.includes("n") ? 0 : a.includes("s") ? um.h : um.h / 2);
                      const t = 12 / zoom;
                      return <rect key={a} x={ax - t / 2} y={ay - t / 2} width={t} height={t} rx={2 / zoom} fill="#fff" stroke="#2563eb" strokeWidth={1.5 / zoom} className="pointer-events-auto" style={{ cursor: CURSOR[a] }} onPointerDown={e => iniciarAlca(e, a)} data-alca={a} />;
                    })}
                  </g>
                )}
              </svg>
            </div>
          </div>
        </div>

        {/* propriedades */}
        {!leitura && (
          <aside className={`order-3 max-h-[45vh] shrink-0 space-y-3 overflow-y-auto border-t border-slate-200 bg-white p-3 md:block md:max-h-none md:w-72 md:border-l md:border-t-0 ${painelCel === "ajustes" ? "" : "hidden"}`} aria-label="Propriedades">
            {!selecionados.length ? (
              <>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Folha</p>
                <label className="block text-xs font-semibold text-slate-600">Tamanho
                  <select value={FOLHAS.findIndex(f => f.largura === W && f.altura === H)} onChange={e => { const f = FOLHAS[Number(e.target.value)]; if (f) aplicar({ ...d, folha: { ...f } }); }} className={`${campo} mt-0.5`}>
                    {FOLHAS.findIndex(f => f.largura === W && f.altura === H) < 0 && <option value={-1}>{d.folha.nome} ({W}×{H})</option>}
                    {FOLHAS.map((f, i) => <option key={f.nome} value={i}>{f.nome}</option>)}
                  </select>
                </label>
                <SeletorCor rotulo="Cor de fundo" valor={d.fundo} onMudar={v => aplicar({ ...d, fundo: v || "#ffffff" })} />
                <p className="text-xs leading-relaxed text-slate-500">Toque num elemento para mexer. Arraste para mover (as guias rosas alinham; Alt solta o ímã), puxe as alças para o tamanho e a bolinha de cima para girar. Shift seleciona vários.</p>
              </>
            ) : (
              <>
                <div className="flex flex-wrap gap-0.5" role="toolbar" aria-label="Camadas e ações">
                  <button type="button" onClick={() => aplicar(mudarOrdem(d, sel, "frente"))} className={icone} aria-label="Trazer para a frente" title="Trazer para a frente"><ArrowUpToLine className="h-4 w-4" /></button>
                  <button type="button" onClick={() => aplicar(mudarOrdem(d, sel, "subir"))} className={icone} aria-label="Subir uma camada" title="Subir uma camada"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => aplicar(mudarOrdem(d, sel, "descer"))} className={icone} aria-label="Descer uma camada" title="Descer uma camada"><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" onClick={() => aplicar(mudarOrdem(d, sel, "tras"))} className={icone} aria-label="Mandar para trás" title="Mandar para trás"><ArrowDownToLine className="h-4 w-4" /></button>
                  {selecionados.length > 1 && (agrupado
                    ? <button type="button" onClick={() => aplicar(desagrupar(d, sel))} className={icone} aria-label="Desagrupar" title="Desagrupar (Ctrl+Shift+G)"><Ungroup className="h-4 w-4" /></button>
                    : <button type="button" onClick={() => aplicar(agrupar(d, sel))} className={icone} aria-label="Agrupar" title="Agrupar (Ctrl+G)"><Group className="h-4 w-4" /></button>)}
                  <button type="button" onClick={() => mudar({ travado: !travado })} className={icone} aria-label={travado ? "Destravar" : "Travar"} aria-pressed={travado} title={travado ? "Destravar" : "Travar"}>{travado ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}</button>
                  <button type="button" onClick={copiar} className={icone} aria-label="Duplicar" title="Duplicar (Ctrl+D)"><Copy className="h-4 w-4" /></button>
                  <button type="button" onClick={excluir} className={`${icone} hover:bg-red-50 hover:text-red-600`} aria-label="Excluir" title="Excluir (Delete)"><Trash2 className="h-4 w-4" /></button>
                </div>

                {um && um.tipo === "texto" && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-600">Texto
                      <textarea value={um.texto} onChange={e => setD(alterar(d, [um.id], { texto: e.target.value.slice(0, 2000) }))} onBlur={() => setAlterado(true)} rows={3} className="mt-0.5 w-full rounded-lg border border-slate-200 p-2 text-sm" aria-label="Texto do elemento" />
                    </label>
                    <div className="flex flex-wrap gap-1">
                      {CAMPOS.map(c => <button key={c.marcador} type="button" onClick={() => mudar({ texto: `${um.texto}${um.texto ? " " : ""}${c.marcador}` } as Partial<Elemento>)} className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100" title={`Preenche sozinho: ${c.rotulo}`}>+ {c.rotulo}</button>)}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-xs font-semibold text-slate-600">Fonte
                        <select value={um.fonte} onChange={e => mudar({ fonte: e.target.value as Fonte } as Partial<Elemento>)} className={`${campo} mt-0.5`}>
                          {(Object.keys(FONTES) as Fonte[]).map(f => <option key={f} value={f}>{FONTES[f].rotulo}</option>)}
                        </select>
                      </label>
                      <Num rotulo="Tamanho" valor={um.tamanho} min={6} max={600} onMudar={v => mudar({ tamanho: Math.max(6, Math.min(600, v)) } as Partial<Elemento>)} />
                    </div>
                    <div className="flex gap-0.5">
                      <button type="button" onClick={() => mudar({ negrito: !um.negrito } as Partial<Elemento>)} aria-pressed={um.negrito} className={`${icone} ${um.negrito ? "bg-slate-200" : ""}`} aria-label="Negrito"><Bold className="h-4 w-4" /></button>
                      <button type="button" onClick={() => mudar({ italico: !um.italico } as Partial<Elemento>)} aria-pressed={um.italico} className={`${icone} ${um.italico ? "bg-slate-200" : ""}`} aria-label="Itálico"><Italic className="h-4 w-4" /></button>
                      {([["esquerda", AlignLeft], ["centro", AlignCenter], ["direita", AlignRight]] as const).map(([a, I]) => (
                        <button key={a} type="button" onClick={() => mudar({ alinhamento: a } as Partial<Elemento>)} aria-pressed={um.alinhamento === a} className={`${icone} ${um.alinhamento === a ? "bg-slate-200" : ""}`} aria-label={`Alinhar à ${a}`}><I className="h-4 w-4" /></button>
                      ))}
                    </div>
                    <SeletorCor rotulo="Cor do texto" valor={um.cor} onMudar={v => mudar({ cor: v || "#111827" } as Partial<Elemento>)} />
                    <SeletorCor rotulo="Fundo da caixa" valor={um.fundo} vazio onMudar={v => mudar({ fundo: v } as Partial<Elemento>)} />
                  </div>
                )}
                {um && um.tipo === "forma" && (
                  <div className="space-y-2">
                    <SeletorCor rotulo="Preenchimento" valor={um.preenchimento} vazio onMudar={v => mudar({ preenchimento: v } as Partial<Elemento>)} />
                    <SeletorCor rotulo="Borda" valor={um.borda} vazio onMudar={v => mudar({ borda: v, espessura: v && !um.espessura ? 4 : um.espessura } as Partial<Elemento>)} />
                    <div className="grid grid-cols-2 gap-2">
                      <Num rotulo="Espessura da borda" valor={um.espessura} min={0} max={100} onMudar={v => mudar({ espessura: Math.max(0, Math.min(100, v)) } as Partial<Elemento>)} />
                      {(um.forma === "retangulo") && <Num rotulo="Cantos" valor={um.cantos} min={0} max={500} onMudar={v => mudar({ cantos: Math.max(0, v) } as Partial<Elemento>)} />}
                    </div>
                  </div>
                )}
                {um && um.tipo === "imagem" && <Num rotulo="Cantos arredondados" valor={um.cantos} min={0} max={500} onMudar={v => mudar({ cantos: Math.max(0, v) } as Partial<Elemento>)} />}

                {um && (
                  <div className="grid grid-cols-2 gap-2">
                    <Num rotulo="X" valor={um.x} onMudar={v => mudar({ x: v })} />
                    <Num rotulo="Y" valor={um.y} onMudar={v => mudar({ y: v })} />
                    <Num rotulo="Largura" valor={um.w} min={8} onMudar={v => mudar({ w: Math.max(8, v) })} />
                    <Num rotulo="Altura" valor={um.h} min={8} onMudar={v => mudar({ h: Math.max(8, v) })} />
                    <Num rotulo="Giro (°)" valor={um.rot} min={-180} max={180} onMudar={v => mudar({ rot: Math.max(-360, Math.min(360, v)) })} />
                  </div>
                )}
                <label className="block text-xs font-semibold text-slate-600">Transparência: {Math.round((1 - (selecionados[0]?.opacidade ?? 1)) * 100)}%
                  <input type="range" min={0} max={100} value={Math.round((1 - (selecionados[0]?.opacidade ?? 1)) * 100)} onChange={e => mudar({ opacidade: 1 - Number(e.target.value) / 100 })} className="mt-1 w-full" aria-label="Transparência" />
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={selecionados.every(e => e.sombra)} onChange={e => mudar({ sombra: e.target.checked })} className="h-4 w-4" />Sombra
                </label>
              </>
            )}
          </aside>
        )}
      </div>
      {!leitura && (
        <nav className="flex shrink-0 border-t border-slate-200 bg-white md:hidden" aria-label="Painéis">
          {([["adicionar", "Adicionar", Plus], ["ajustes", sel.length ? "Ajustar seleção" : "Folha", Shapes]] as const).map(([id, rotulo, I]) => (
            <button key={id} type="button" onClick={() => setPainelCel(v => (v === id ? "nenhum" : id))} aria-pressed={painelCel === id}
              className={`flex h-12 flex-1 items-center justify-center gap-1.5 text-sm font-bold ${painelCel === id ? "bg-slate-900 text-white" : "text-slate-700"}`}><I className="h-4 w-4" />{rotulo}</button>
          ))}
        </nav>
      )}
    </div>
  );
}
