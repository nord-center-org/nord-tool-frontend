import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as KE, type PointerEvent as PE } from "react";
import {
  ArrowLeft, ChevronsDownUp, ChevronsUpDown, Download, FileDown, ListPlus, Loader2, Maximize, Minus, Plus, Redo2, Trash2, Undo2,
} from "lucide-react";

import ModalBase from "@/react-app/components/casamento/ModalBase";
import { ApiError } from "@/react-app/services/apiClient";
import { mapaMentalService, type MapaSalvo } from "@/react-app/services/MapaMentalService";
import { baixarArquivo } from "@/react-app/utils/baixarArquivo";
import { hojeSaoPaulo } from "@/react-app/utils/caixinha";
import {
  acharNo, adicionarFilho, adicionarIrmao, alternarRecolhido, atrasado, caminhoLigacao, contarStatus, CORES_NO, deTopicos, desenhar,
  editarNo, ICONES_NO, LAYOUTS, lerMapa, moverNo, paiDe, recolherTudo, removerNo, STATUS, vizinho, type Caixa, type Layout, type Mapa, type No,
} from "@/react-app/utils/mapaMental";

interface Props {
  salvo: MapaSalvo;
  /** Fluxo de atividades: mostra responsável, prazo e status em cada nó. */
  fluxo: boolean;
  podeEditar: boolean;
  onVoltar: () => void;
}

type Estado = "salvo" | "salvando" | "pendente" | "conflito" | "erro";
const FONTE = "Inter, system-ui, -apple-system, Segoe UI, sans-serif";
const botao = "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40";
const icone = "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40";
const linkSeguro = (s?: string) => (s && /^https?:\/\/\S+$/i.test(s.trim()) ? s.trim() : null);
const dataBr = (iso: string) => iso.split("-").reverse().join("/");

/**
 * Editor de mapas mentais (FUNC-11): nó central e ramos em SVG, com os layouts de `utils/mapaMental`.
 * Teclado como nos editores de mapa: Tab cria filho, Enter cria irmão, F2 (ou começar a digitar) edita, Delete apaga,
 * Espaço recolhe, setas navegam, Ctrl+Z/Ctrl+Y desfazem. Arrastar um nó sobre outro muda o ramo; arrastar o fundo
 * move a tela; Ctrl+rodinha (ou pinça) dá zoom. Salva sozinho, sem sobrescrever a alteração de outra pessoa.
 */
export default function EditorMapaMental({ salvo, fluxo, podeEditar, onVoltar }: Props) {
  const [mapa, setMapa] = useState<Mapa>(() => lerMapa(salvo.txConteudo, salvo.nmTitulo));
  const [titulo, setTitulo] = useState(salvo.nmTitulo);
  const [selecionado, setSelecionado] = useState("raiz");
  const [editando, setEditando] = useState<{ id: string; texto: string } | null>(null);
  const [vista, setVista] = useState({ x: 0, y: 0, k: 1 });
  const [estado, setEstado] = useState<Estado>("salvo");
  const [arrasto, setArrasto] = useState<{ id: string; dx: number; dy: number; alvo: string | null } | null>(null);
  const [topicos, setTopicos] = useState<string | null>(null);
  const [exportando, setExportando] = useState(false);
  const hoje = hojeSaoPaulo();

  const area = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const versao = useRef(salvo.nrVersao);
  const passado = useRef<Mapa[]>([]);
  const futuro = useRef<Mapa[]>([]);
  const sujo = useRef(false);
  const ultimo = useRef({ mapa, titulo });
  ultimo.current = { mapa, titulo };

  const desenho = useMemo(() => desenhar(mapa), [mapa]);
  const porId = useMemo(() => new Map(desenho.caixas.map(c => [c.id, c])), [desenho]);
  const noSel = acharNo(mapa.raiz, selecionado) ?? mapa.raiz;
  // Desfazer, recarregar ou apagar podem sumir com o nó selecionado: volta para o central.
  useEffect(() => { if (noSel.id !== selecionado) setSelecionado(noSel.id); }, [noSel.id, selecionado]);

  // ---------- histórico e salvamento ----------
  const mudar = useCallback((novo: Mapa) => {
    if (!podeEditar) return;
    setMapa(atual => {
      if (novo === atual) return atual;
      passado.current = [...passado.current.slice(-99), atual];
      futuro.current = [];
      sujo.current = true;
      return novo;
    });
  }, [podeEditar]);

  const salvar = useCallback(async () => {
    if (!sujo.current || !podeEditar) return;
    sujo.current = false;
    setEstado("salvando");
    try {
      const r = await mapaMentalService.salvar(salvo.id, versao.current, { nmTitulo: ultimo.current.titulo.trim() || "Mapa", txConteudo: JSON.stringify(ultimo.current.mapa) });
      versao.current = r.nrVersao;
      setEstado(sujo.current ? "pendente" : "salvo");
    } catch (e) {
      sujo.current = true;
      setEstado(e instanceof ApiError && e.status === 409 ? "conflito" : "erro");
    }
  }, [podeEditar, salvo.id]);

  useEffect(() => {
    if (!sujo.current || estado === "conflito") return;
    setEstado(s => (s === "salvando" ? s : "pendente"));
    const t = window.setTimeout(() => void salvar(), 1200);
    return () => window.clearTimeout(t);
  }, [mapa, titulo, salvar, estado]);

  // Fechar a tela com algo pendente: tenta salvar por último.
  useEffect(() => () => { if (sujo.current) void salvar(); }, [salvar]);

  const recarregar = async () => {
    try {
      const m = await mapaMentalService.abrir(salvo.id);
      versao.current = m.nrVersao;
      sujo.current = false;
      passado.current = [];
      futuro.current = [];
      setMapa(lerMapa(m.txConteudo, m.nmTitulo));
      setTitulo(m.nmTitulo);
      setEstado("salvo");
    } catch { setEstado("erro"); }
  };

  const desfazer = () => {
    const anterior = passado.current.pop();
    if (!anterior) return;
    futuro.current.push(mapa);
    sujo.current = true;
    setMapa(anterior);
  };
  const refazer = () => {
    const proximo = futuro.current.pop();
    if (!proximo) return;
    passado.current.push(mapa);
    sujo.current = true;
    setMapa(proximo);
  };

  // ---------- vista ----------
  const ajustar = useCallback(() => {
    const el = area.current;
    if (!el) return;
    const pad = 40;
    const k = Math.min(1.4, Math.max(0.2, Math.min((el.clientWidth - pad * 2) / Math.max(1, desenho.largura), (el.clientHeight - pad * 2) / Math.max(1, desenho.altura))));
    setVista({ k, x: (el.clientWidth - desenho.largura * k) / 2 - desenho.minX * k, y: (el.clientHeight - desenho.altura * k) / 2 - desenho.minY * k });
  }, [desenho]);
  const ajustouUmaVez = useRef(false);
  useEffect(() => { if (!ajustouUmaVez.current) { ajustouUmaVez.current = true; ajustar(); } }, [ajustar]);

  const zoomEm = (fator: number, cx?: number, cy?: number) => {
    const el = area.current;
    const px = cx ?? (el ? el.clientWidth / 2 : 0);
    const py = cy ?? (el ? el.clientHeight / 2 : 0);
    setVista(v => {
      const k = Math.min(3, Math.max(0.15, v.k * fator));
      return { k, x: px - ((px - v.x) * k) / v.k, y: py - ((py - v.y) * k) / v.k };
    });
  };

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const roda = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) zoomEm(Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top);
      else setVista(v => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
    };
    el.addEventListener("wheel", roda, { passive: false });
    return () => el.removeEventListener("wheel", roda);
  }, []);

  /** Leva a caixa para dentro da tela se ela saiu. */
  const mostrar = useCallback((id: string) => {
    const c = porId.get(id);
    const el = area.current;
    if (!c || !el) return;
    setVista(v => {
      const x1 = c.x * v.k + v.x, y1 = c.y * v.k + v.y, x2 = (c.x + c.w) * v.k + v.x, y2 = (c.y + c.h) * v.k + v.y;
      let { x, y } = v;
      if (x1 < 20) x += 20 - x1; else if (x2 > el.clientWidth - 20) x -= x2 - (el.clientWidth - 20);
      if (y1 < 20) y += 20 - y1; else if (y2 > el.clientHeight - 20) y -= y2 - (el.clientHeight - 20);
      return x === v.x && y === v.y ? v : { ...v, x, y };
    });
  }, [porId]);
  useEffect(() => { mostrar(selecionado); }, [selecionado, mostrar]);

  // ---------- edição ----------
  const comecarEdicao = (id: string, texto?: string) => {
    if (!podeEditar) return;
    const no = acharNo(mapa.raiz, id);
    if (no) setEditando({ id, texto: texto ?? no.texto });
  };
  const terminarEdicao = (confirmar: boolean) => {
    if (editando && confirmar) {
      const texto = editando.texto.trim() || "Tópico";
      const no = acharNo(mapa.raiz, editando.id);
      if (no && no.texto !== texto) mudar(editarNo(mapa, editando.id, { texto }));
      if (editando.id === "raiz" && titulo === mapa.raiz.texto) setTitulo(texto.slice(0, 120));
    }
    setEditando(null);
    area.current?.focus();
  };

  const novoFilho = () => { const r = adicionarFilho(mapa, selecionado); mudar(r.mapa); setSelecionado(r.id); setEditando({ id: r.id, texto: "Novo tópico" }); };
  const novoIrmao = () => { const r = adicionarIrmao(mapa, selecionado); mudar(r.mapa); setSelecionado(r.id); setEditando({ id: r.id, texto: "Novo tópico" }); };
  const apagar = () => {
    if (selecionado === "raiz") return;
    const r = removerNo(mapa, selecionado);
    mudar(r.mapa);
    setSelecionado(r.selecionar);
  };
  const campos = (c: Partial<Omit<No, "id" | "filhos">>) => mudar(editarNo(mapa, selecionado, c));

  const aoTeclar = (e: KE<HTMLDivElement>) => {
    if (editando || (e.target as HTMLElement) !== area.current) return;
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) refazer(); else desfazer(); return; }
    if (ctrl && e.key.toLowerCase() === "y") { e.preventDefault(); refazer(); return; }
    const seta = { ArrowLeft: "esquerda", ArrowRight: "direita", ArrowUp: "cima", ArrowDown: "baixo" } as const;
    if (e.key in seta) {
      e.preventDefault();
      const v = vizinho(desenho, selecionado, seta[e.key as keyof typeof seta]);
      if (v) setSelecionado(v);
      return;
    }
    if (!podeEditar) return;
    if (e.key === "Tab") { e.preventDefault(); novoFilho(); }
    else if (e.key === "Enter") { e.preventDefault(); novoIrmao(); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); apagar(); }
    else if (e.key === "F2") { e.preventDefault(); comecarEdicao(selecionado); }
    else if (e.key === " ") { e.preventDefault(); mudar(alternarRecolhido(mapa, selecionado)); }
    else if (e.key.length === 1 && !ctrl && !e.altKey) { e.preventDefault(); comecarEdicao(selecionado, e.key); }
  };

  // ---------- ponteiro: selecionar, arrastar nó, mover a tela e pinça ----------
  const toque = useRef<{ modo: "no" | "tela"; id?: string; x0: number; y0: number; vx: number; vy: number; moveu: boolean } | null>(null);
  const dedos = useRef(new Map<number, { x: number; y: number }>());
  const pinca = useRef<{ d: number; k: number } | null>(null);

  const noNoPonto = (clientX: number, clientY: number, ignorar?: string): string | null => {
    const el = area.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const mx = (clientX - r.left - vista.x) / vista.k, my = (clientY - r.top - vista.y) / vista.k;
    const ramo = ignorar ? acharNo(mapa.raiz, ignorar) : null;
    const dentro = (n: No | null, id: string): boolean => !!n && (n.id === id || n.filhos.some(f => dentro(f, id)));
    const c = desenho.caixas.find(b => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h && !dentro(ramo, b.id));
    return c?.id ?? null;
  };

  const aoApertar = (e: PE<HTMLDivElement>) => {
    if (editando) return;
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.current.size === 2) {
      const [a, b] = [...dedos.current.values()];
      pinca.current = { d: Math.hypot(a.x - b.x, a.y - b.y), k: vista.k };
      toque.current = null;
      setArrasto(null);
      return;
    }
    const alvo = (e.target as Element).closest("[data-no]")?.getAttribute("data-no") ?? null;
    area.current?.focus();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    if (alvo) {
      setSelecionado(alvo);
      toque.current = { modo: "no", id: alvo, x0: e.clientX, y0: e.clientY, vx: vista.x, vy: vista.y, moveu: false };
    } else {
      toque.current = { modo: "tela", x0: e.clientX, y0: e.clientY, vx: vista.x, vy: vista.y, moveu: false };
    }
  };

  const aoMover = (e: PE<HTMLDivElement>) => {
    if (dedos.current.has(e.pointerId)) dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinca.current && dedos.current.size === 2) {
      const [a, b] = [...dedos.current.values()];
      const r = area.current!.getBoundingClientRect();
      const fator = (pinca.current.k * Math.hypot(a.x - b.x, a.y - b.y)) / pinca.current.d / vista.k;
      zoomEm(fator, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      return;
    }
    const t = toque.current;
    if (!t) return;
    const dx = e.clientX - t.x0, dy = e.clientY - t.y0;
    if (!t.moveu && Math.hypot(dx, dy) < 6) return;
    t.moveu = true;
    if (t.modo === "tela") setVista(v => ({ ...v, x: t.vx + dx, y: t.vy + dy }));
    else if (podeEditar && t.id && t.id !== "raiz") setArrasto({ id: t.id, dx: dx / vista.k, dy: dy / vista.k, alvo: noNoPonto(e.clientX, e.clientY, t.id) });
  };

  const aoSoltar = (e: PE<HTMLDivElement>) => {
    dedos.current.delete(e.pointerId);
    if (dedos.current.size < 2) pinca.current = null;
    const t = toque.current;
    toque.current = null;
    if (arrasto) {
      if (arrasto.alvo) mudar(moverNo(mapa, arrasto.id, arrasto.alvo));
      setArrasto(null);
      return;
    }
    if (t?.modo === "no" && !t.moveu && t.id && e.detail >= 2) comecarEdicao(t.id);
  };

  // ---------- exportar ----------
  const imagemDoMapa = async (): Promise<{ blob: Blob; w: number; h: number }> => {
    const original = svg.current!;
    const pad = 32;
    const w = Math.ceil(desenho.largura + pad * 2), h = Math.ceil(desenho.altura + pad * 2);
    const copia = original.cloneNode(true) as SVGSVGElement;
    copia.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copia.setAttribute("width", String(w));
    copia.setAttribute("height", String(h));
    copia.setAttribute("viewBox", `0 0 ${w} ${h}`);
    copia.querySelector("[data-camada]")?.setAttribute("transform", `translate(${pad - desenho.minX},${pad - desenho.minY})`);
    copia.querySelectorAll("[data-so-tela]").forEach(n => n.remove());
    const fundo = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    fundo.setAttribute("width", "100%"); fundo.setAttribute("height", "100%"); fundo.setAttribute("fill", "#ffffff");
    copia.insertBefore(fundo, copia.firstChild);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copia)], { type: "image/svg+xml" }));
    try {
      const img = new Image();
      await new Promise<void>((ok, falha) => { img.onload = () => ok(); img.onerror = () => falha(new Error("imagem")); img.src = url; });
      const escala = Math.min(2, 8000 / Math.max(w, h));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * escala); canvas.height = Math.round(h * escala);
      const ctx = canvas.getContext("2d")!;
      ctx.scale(escala, escala);
      ctx.drawImage(img, 0, 0);
      const blob = await new Promise<Blob>((ok, falha) => canvas.toBlob(b => (b ? ok(b) : falha(new Error("png"))), "image/png"));
      return { blob, w, h };
    } finally { URL.revokeObjectURL(url); }
  };
  const nomeArquivo = (titulo.trim() || "mapa").replace(/[\\/:*?"<>|]+/g, " ").slice(0, 80);

  const exportarPng = async () => {
    setExportando(true);
    try { const { blob } = await imagemDoMapa(); baixarArquivo(new File([blob], `${nomeArquivo}.png`, { type: "image/png" })); } finally { setExportando(false); }
  };
  const exportarPdf = async () => {
    setExportando(true);
    try {
      const [{ blob, w, h }, { PDFDocument }] = await Promise.all([imagemDoMapa(), import("pdf-lib")]);
      const pdf = await PDFDocument.create();
      const png = await pdf.embedPng(await blob.arrayBuffer());
      // A4 deitada ou em pé conforme o desenho, com a imagem inteira na página.
      const [pw, ph] = w >= h ? [842, 595] : [595, 842];
      const k = Math.min((pw - 48) / w, (ph - 48) / h, 1.5);
      const pagina = pdf.addPage([pw, ph]);
      pagina.drawImage(png, { x: (pw - w * k) / 2, y: (ph - h * k) / 2, width: w * k, height: h * k });
      pdf.setTitle(titulo);
      const bytes = await pdf.save();
      baixarArquivo(new File([bytes as BlobPart], `${nomeArquivo}.pdf`, { type: "application/pdf" }));
    } finally { setExportando(false); }
  };

  const colarTopicos = () => {
    const nos = deTopicos(topicos ?? "");
    if (nos.length) mudar({ ...mapa, raiz: inserirFilhos(mapa.raiz, selecionado, nos) });
    setTopicos(null);
  };

  // ---------- desenho ----------
  const caixaDe = (id: string) => porId.get(id);
  const resumo = fluxo ? contarStatus(mapa.raiz) : null;
  const editandoCaixa = editando ? caixaDe(editando.id) : undefined;

  const renderNo = (c: Caixa) => {
    const n = acharNo(mapa.raiz, c.id);
    if (!n) return null;
    const sel = c.id === selecionado;
    const cheio = c.nivel <= 1;
    const fundo = cheio ? (c.nivel === 0 ? n.cor ?? "#0f172a" : c.cor) : "#ffffff";
    const tinta = cheio ? "#ffffff" : "#0f172a";
    const deslocado = arrasto?.id && (c.id === arrasto.id || estaDentro(mapa.raiz, arrasto.id, c.id));
    const st = n.status ? STATUS.find(s => s.valor === n.status) : null;
    const tarde = fluxo && atrasado(n, hoje);
    return (
      <g key={c.id} data-no={c.id} transform={`translate(${c.x + (deslocado ? arrasto!.dx : 0)},${c.y + (deslocado ? arrasto!.dy : 0)})`} style={{ cursor: podeEditar ? "grab" : "pointer" }} opacity={deslocado ? 0.7 : 1}>
        {sel && <rect data-so-tela x={-4} y={-4} width={c.w + 8} height={c.h + 8} rx={12} fill="none" stroke="#f59e0b" strokeWidth={2.5} />}
        {arrasto?.alvo === c.id && <rect data-so-tela x={-6} y={-6} width={c.w + 12} height={c.h + 12} rx={14} fill="none" stroke="#16a34a" strokeWidth={3} strokeDasharray="6 4" />}
        <rect width={c.w} height={c.h} rx={c.nivel === 0 ? 14 : 9} fill={fundo} stroke={cheio ? fundo : c.cor} strokeWidth={cheio ? 0 : 2} />
        {c.linhas.map((l, i) => (
          <text key={i} x={c.w / 2 + (n.icone ? 8 : 0)} y={(c.nivel === 0 ? 11 : 7) + 14 + i * 18} textAnchor="middle" fontFamily={FONTE} fontSize={c.nivel === 0 ? 15 : 13} fontWeight={c.nivel <= 1 ? 700 : 500} fill={tinta}>
            {i === 0 && n.icone ? `${n.icone} ` : ""}{l}
          </text>
        ))}
        {(n.nota || linkSeguro(n.link)) && <text x={c.w - 8} y={14} textAnchor="end" fontSize={11} fontFamily={FONTE}>{n.nota ? "📝" : ""}{linkSeguro(n.link) ? "🔗" : ""}</text>}
        {fluxo && (n.responsavel || n.prazo || st) && (
          <g data-atrasado={tarde ? "" : undefined}>
            {tarde && <rect x={6} y={c.h - 19} width={c.w - 12} height={15} rx={4} fill="#b91c1c" />}
            <text x={c.w / 2} y={c.h - 7.5} textAnchor="middle" fontFamily={FONTE} fontSize={10} fill={tarde ? "#ffffff" : cheio ? "#ffffffdd" : "#475569"} fontWeight={tarde ? 700 : 500}>
              {tarde ? "Atrasado · " : ""}{[st?.rotulo, n.responsavel, n.prazo ? dataBr(n.prazo) : null].filter(Boolean).join(" · ")}
            </text>
          </g>
        )}
        {fluxo && st && <circle cx={10} cy={10} r={4} fill={st.cor} stroke="#ffffff" strokeWidth={1} />}
        {n.filhos.length > 0 && (
          <g data-so-tela transform={`translate(${c.lado === -1 && c.nivel > 0 ? -10 : c.w + 10},${c.h / 2})`}>
            {n.recolhido ? (
              <><circle r={10} fill={c.cor} /><text y={4} textAnchor="middle" fontSize={10} fontWeight={700} fill="#fff" fontFamily={FONTE}>{n.filhos.length}</text></>
            ) : sel ? <circle r={5} fill="#ffffff" stroke={c.cor} strokeWidth={2} /> : null}
          </g>
        )}
      </g>
    );
  };

  const statusTexto: Record<Estado, string> = { salvo: "Salvo", salvando: "Salvando…", pendente: "Alterado", conflito: "Mudou em outro lugar", erro: "Não salvou" };

  return (
    <div className="flex h-[calc(100dvh-7rem)] min-h-[420px] flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="Ferramentas do mapa">
        <button type="button" onClick={() => { void salvar(); onVoltar(); }} className={botao}><ArrowLeft className="h-4 w-4" />Voltar</button>
        <input aria-label="Nome do mapa" value={titulo} onChange={e => { setTitulo(e.target.value.slice(0, 120)); sujo.current = podeEditar; }} disabled={!podeEditar}
          className="h-9 min-w-[10rem] flex-1 basis-40 rounded-lg border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500/20 sm:max-w-xs" />
        <select aria-label="Layout" value={mapa.layout} onChange={e => mudar({ ...mapa, layout: e.target.value as Layout })} disabled={!podeEditar} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm">
          {LAYOUTS.map(l => <option key={l.valor} value={l.valor}>{l.rotulo}</option>)}
        </select>
        {podeEditar && (
          <>
            <button type="button" onClick={novoFilho} className={botao} title="Novo filho (Tab)"><Plus className="h-4 w-4" />Filho</button>
            <button type="button" onClick={novoIrmao} className={botao} title="Novo irmão (Enter)"><Plus className="h-4 w-4" />Irmão</button>
            <button type="button" onClick={apagar} disabled={selecionado === "raiz"} className={icone} aria-label="Apagar tópico" title="Apagar (Delete)"><Trash2 className="h-4 w-4" /></button>
            <button type="button" onClick={() => setTopicos("")} className={icone} aria-label="Colar tópicos" title="Colar uma lista com recuo como ramos"><ListPlus className="h-4 w-4" /></button>
            <button type="button" onClick={desfazer} className={icone} aria-label="Desfazer" title="Desfazer (Ctrl+Z)"><Undo2 className="h-4 w-4" /></button>
            <button type="button" onClick={refazer} className={icone} aria-label="Refazer" title="Refazer (Ctrl+Y)"><Redo2 className="h-4 w-4" /></button>
          </>
        )}
        <button type="button" onClick={() => mudar(recolherTudo(mapa, true))} className={icone} aria-label="Recolher tudo" title="Recolher tudo" disabled={!podeEditar}><ChevronsDownUp className="h-4 w-4" /></button>
        <button type="button" onClick={() => mudar(recolherTudo(mapa, false))} className={icone} aria-label="Expandir tudo" title="Expandir tudo" disabled={!podeEditar}><ChevronsUpDown className="h-4 w-4" /></button>
        <span className="mx-1 hidden h-6 w-px bg-slate-200 sm:block" />
        <button type="button" onClick={() => zoomEm(1 / 1.2)} className={icone} aria-label="Diminuir zoom"><Minus className="h-4 w-4" /></button>
        <span className="w-12 text-center text-xs font-semibold tabular-nums text-slate-600" aria-label="Zoom">{Math.round(vista.k * 100)}%</span>
        <button type="button" onClick={() => zoomEm(1.2)} className={icone} aria-label="Aumentar zoom"><Plus className="h-4 w-4" /></button>
        <button type="button" onClick={ajustar} className={icone} aria-label="Ajustar à tela" title="Ajustar à tela"><Maximize className="h-4 w-4" /></button>
        <button type="button" onClick={() => void exportarPng()} disabled={exportando} className={botao} title="Baixar PNG"><Download className="h-4 w-4" />PNG</button>
        <button type="button" onClick={() => void exportarPdf()} disabled={exportando} className={botao} title="Baixar PDF"><FileDown className="h-4 w-4" />PDF</button>
        <span role="status" className={`ml-auto inline-flex items-center gap-1 text-xs font-semibold ${estado === "conflito" || estado === "erro" ? "text-red-600" : "text-slate-500"}`}>
          {estado === "salvando" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}{podeEditar ? statusTexto[estado] : "Só leitura"}
        </span>
      </div>

      {estado === "conflito" && (
        <div role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Este mapa foi alterado em outro lugar. <button type="button" onClick={() => void recarregar()} className="font-bold underline">Recarregar a versão mais nova</button> (o que você mudou aqui depois disso se perde).
        </div>
      )}
      {resumo && (
        <div className="flex flex-wrap gap-2 text-xs font-semibold" data-resumo-fluxo>
          {STATUS.map(s => <span key={s.valor} className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 shadow-sm"><span className="h-2 w-2 rounded-full" style={{ background: s.cor }} />{s.rotulo}: {resumo[s.valor]}</span>)}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
        <div ref={area} tabIndex={0} onKeyDown={aoTeclar} onPointerDown={aoApertar} onPointerMove={aoMover} onPointerUp={aoSoltar} onPointerCancel={aoSoltar}
          aria-label="Mapa mental" role="application" className="relative min-h-[300px] flex-1 touch-none select-none overflow-hidden rounded-2xl border border-slate-200 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
          style={{ backgroundColor: "#f8fafc" }}>
          <svg ref={svg} width="100%" height="100%" className="block">
            <g data-camada transform={`translate(${vista.x},${vista.y}) scale(${vista.k})`}>
              {desenho.ligacoes.map(l => {
                const a = caixaDe(l.de), b = caixaDe(l.para);
                return a && b ? <path key={`${l.de}-${l.para}`} d={caminhoLigacao(a, b, mapa.layout)} fill="none" stroke={l.cor} strokeWidth={a.nivel === 0 ? 3 : 2} strokeLinecap="round" /> : null;
              })}
              {desenho.caixas.map(renderNo)}
            </g>
          </svg>
          {editando && editandoCaixa && (
            <textarea autoFocus aria-label="Texto do tópico" value={editando.texto} onChange={e => setEditando({ ...editando, texto: e.target.value })}
              onFocus={e => { const t = e.currentTarget; t.setSelectionRange(t.value.length, t.value.length); if (editando.texto === "Novo tópico") t.select(); }}
              onBlur={() => terminarEdicao(true)}
              onKeyDown={e => {
                e.stopPropagation();
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); terminarEdicao(true); }
                else if (e.key === "Escape") { e.preventDefault(); terminarEdicao(false); }
                else if (e.key === "Tab") { e.preventDefault(); terminarEdicao(true); }
              }}
              className="absolute z-10 resize-none rounded-lg border-2 border-amber-400 bg-white p-1.5 text-center text-sm font-semibold text-slate-900 shadow-lg outline-none"
              style={{ left: editandoCaixa.x * vista.k + vista.x - 4, top: editandoCaixa.y * vista.k + vista.y - 4, width: Math.max(160, editandoCaixa.w * vista.k + 8), height: Math.max(40, editandoCaixa.h * vista.k + 8) }} />
          )}
          <p className="pointer-events-none absolute bottom-2 left-3 hidden text-[11px] text-slate-400 md:block">Tab filho · Enter irmão · F2 editar · Delete apagar · Espaço recolher · setas navegam · arraste para mudar de ramo · Ctrl+rodinha zoom</p>
        </div>

        <aside aria-label="Tópico selecionado" className="max-h-[40dvh] shrink-0 space-y-3 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 text-sm lg:max-h-none lg:w-72">
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">{selecionado === "raiz" ? "Nó central" : "Tópico"}</p>
          <label className="block"><span className="text-xs font-semibold text-slate-600">Texto</span>
            <textarea aria-label="Texto" value={noSel.texto} disabled={!podeEditar} onChange={e => campos({ texto: e.target.value })} rows={2} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
          </label>
          <div>
            <span className="text-xs font-semibold text-slate-600">Cor</span>
            <div className="mt-1 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Cor do tópico">
              <button type="button" role="radio" aria-checked={!noSel.cor} disabled={!podeEditar} onClick={() => campos({ cor: undefined })} aria-label="Cor automática"
                className={`h-6 w-6 rounded-full border-2 bg-[conic-gradient(#2563eb,#16a34a,#ea580c,#7c3aed,#2563eb)] ${!noSel.cor ? "border-slate-900" : "border-white"}`} />
              {CORES_NO.map(c => (
                <button key={c} type="button" role="radio" aria-checked={noSel.cor === c} disabled={!podeEditar} onClick={() => campos({ cor: c })} aria-label={`Cor ${c}`}
                  className={`h-6 w-6 rounded-full border-2 ${noSel.cor === c ? "border-slate-900" : "border-white"}`} style={{ background: c }} />
              ))}
            </div>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-600">Ícone</span>
            <div className="mt-1 flex flex-wrap gap-1" role="radiogroup" aria-label="Ícone do tópico">
              <button type="button" role="radio" aria-checked={!noSel.icone} disabled={!podeEditar} onClick={() => campos({ icone: undefined })} className={`h-7 rounded-md px-1.5 text-xs ${!noSel.icone ? "bg-slate-900 text-white" : "bg-slate-100"}`}>Nenhum</button>
              {ICONES_NO.map(i => (
                <button key={i} type="button" role="radio" aria-checked={noSel.icone === i} disabled={!podeEditar} onClick={() => campos({ icone: i })} aria-label={`Ícone ${i}`}
                  className={`h-7 w-7 rounded-md text-sm ${noSel.icone === i ? "bg-amber-100 ring-2 ring-amber-400" : "bg-slate-50 hover:bg-slate-100"}`}>{i}</button>
              ))}
            </div>
          </div>
          {fluxo && (
            <div className="space-y-2 rounded-xl bg-slate-50 p-2">
              <label className="block"><span className="text-xs font-semibold text-slate-600">Responsável</span>
                <input aria-label="Responsável" value={noSel.responsavel ?? ""} maxLength={80} disabled={!podeEditar} onChange={e => campos({ responsavel: e.target.value || undefined })} className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" />
              </label>
              <label className="block"><span className="text-xs font-semibold text-slate-600">Prazo</span>
                <input aria-label="Prazo" type="date" value={noSel.prazo ?? ""} disabled={!podeEditar} onChange={e => campos({ prazo: e.target.value || undefined })} className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" />
                <span className="mt-1 block text-[11px] text-slate-500">Com prazo, a etapa entra no Cronograma semanal de quem criou o fluxo.</span>
              </label>
              <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Status">
                {STATUS.map(s => (
                  <button key={s.valor} type="button" role="radio" aria-checked={noSel.status === s.valor} disabled={!podeEditar} onClick={() => campos({ status: noSel.status === s.valor ? undefined : s.valor })}
                    className={`rounded-full px-2 py-1 text-[11px] font-bold ${noSel.status === s.valor ? "text-white" : "bg-white text-slate-600"}`} style={noSel.status === s.valor ? { background: s.cor } : undefined}>{s.rotulo}</button>
                ))}
              </div>
            </div>
          )}
          <label className="block"><span className="text-xs font-semibold text-slate-600">Nota</span>
            <textarea aria-label="Nota" value={noSel.nota ?? ""} maxLength={4000} disabled={!podeEditar} onChange={e => campos({ nota: e.target.value || undefined })} rows={3} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm" />
          </label>
          <label className="block"><span className="text-xs font-semibold text-slate-600">Link</span>
            <input aria-label="Link" type="url" value={noSel.link ?? ""} placeholder="https://" maxLength={500} disabled={!podeEditar} onChange={e => campos({ link: e.target.value || undefined })} className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" />
          </label>
          {linkSeguro(noSel.link) && <a href={linkSeguro(noSel.link)!} target="_blank" rel="noopener noreferrer" className="block truncate text-xs font-bold text-blue-700 underline">Abrir link</a>}
          {paiDe(mapa.raiz, selecionado) && podeEditar && noSel.filhos.length > 0 && (
            <button type="button" onClick={() => mudar(alternarRecolhido(mapa, selecionado))} className={`${botao} w-full`}>{noSel.recolhido ? "Expandir ramo" : "Recolher ramo"}</button>
          )}
        </aside>
      </div>

      {topicos !== null && (
        <ModalBase titulo="Colar tópicos" onFechar={() => setTopicos(null)} largura="max-w-lg">
          <p className="mb-2 text-xs text-slate-500">Uma linha por tópico; o recuo (2 espaços ou tab) cria os subtópicos. Entram dentro de "{noSel.texto}".</p>
          <textarea aria-label="Tópicos" value={topicos} onChange={e => setTopicos(e.target.value)} rows={10} autoFocus className="w-full rounded-lg border border-slate-200 p-2 font-mono text-xs"
            placeholder={"Estrutura\n  Formas\n  Armação\nAcabamento\n  Pintura"} />
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => setTopicos(null)} className={botao}>Cancelar</button>
            <button type="button" onClick={colarTopicos} className="inline-flex h-9 items-center rounded-lg bg-blue-600 px-3 text-sm font-bold text-white hover:bg-blue-700">Adicionar</button>
          </div>
        </ModalBase>
      )}
    </div>
  );
}

function estaDentro(raiz: No, idRamo: string, id: string): boolean {
  const ramo = acharNo(raiz, idRamo);
  const andar = (n: No): boolean => n.id === id || n.filhos.some(andar);
  return !!ramo && andar(ramo);
}

function inserirFilhos(raiz: No, id: string, nos: No[]): No {
  if (raiz.id === id) return { ...raiz, recolhido: false, filhos: [...raiz.filhos, ...nos] };
  return { ...raiz, filhos: raiz.filhos.map(f => inserirFilhos(f, id, nos)) };
}
