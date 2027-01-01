import { useEffect, useMemo, useRef, useState, type PointerEvent as EventoPonteiro } from "react";
import { BookmarkPlus, Download, FolderOpen, GitCompare, Maximize, MessageSquarePlus, Minus, PenTool, Plus, RectangleHorizontal, Ruler, Slash, Trash2, Undo2, X } from "lucide-react";

import PainelNotas, { COR_NOTA } from "@/react-app/components/dxf/PainelNotas";
import { enviarNotasAoDiario } from "@/react-app/components/dxf/enviarAoDiario";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useObra } from "@/react-app/hooks/useObra";
import { podeAcessar } from "@/react-app/utils/sessao";
import { tamanhoLegivel } from "@/react-app/utils/explorador";
import { MAX_NOTAS, montarPdfPlanta, proximoNumero, type Nota } from "@/react-app/utils/notasPlanta";
import { baixarArquivo, nomeDeArquivo } from "@/react-app/utils/baixarArquivo";
import { comparar } from "@/react-app/utils/dxfComparar";
import { croquiEmDxf, pontosDoTraco, rotulo, totais, type Traco } from "@/react-app/utils/croqui";
import { area, corAci, distancia, encostar, lerDxf, limites, pontas, pontosDoArco, type Desenho, type Entidade, type Ponto } from "@/react-app/utils/dxf";

const TAMANHO_MAXIMO = 60 * 1024 * 1024;
type Modo = "ver" | "distancia" | "area" | "croqui-linha" | "croqui-ret" | "nota";
const COR_CROQUI = "#ea580c";
interface Vista { x: number; y: number; w: number; h: number }
type Grupo = "iguais" | "sairam" | "entraram";
const GRUPOS: { grupo: Grupo; rotulo: string; cor: string }[] = [
  { grupo: "iguais", rotulo: "Sem mudança", cor: "#94a3b8" },
  { grupo: "sairam", rotulo: "Saiu na revisão", cor: "#dc2626" },
  { grupo: "entraram", rotulo: "Entrou na revisão", cor: "#16a34a" },
];

const numero = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 3 });

function Forma({ e, cor }: { e: Entidade; cor: string }) {
  const traco = { stroke: cor, fill: "none", vectorEffect: "non-scaling-stroke" as const, strokeWidth: 1 };
  if (e.tipo === "linha") {
    const d = e.pontos.map(p => `${p.x},${p.y}`).join(" ");
    return e.fechada ? <polygon points={d} {...traco} /> : <polyline points={d} {...traco} />;
  }
  if (e.tipo === "circulo") return <circle cx={e.centro.x} cy={e.centro.y} r={e.raio} {...traco} />;
  if (e.tipo === "arco") return <polyline points={pontosDoArco(e.centro, e.raio, e.inicio, e.fim).map(p => `${p.x},${p.y}`).join(" ")} {...traco} />;
  return (
    <text transform={`translate(${e.ponto.x} ${e.ponto.y}) scale(1 -1)`} fontSize={e.altura} fill={cor}>
      {e.texto.split("\n").map((l, i) => <tspan key={i} x={0} dy={i ? e.altura * 1.25 : 0}>{l}</tspan>)}
    </text>
  );
}

/** Visualizador DXF (SPEC-40 E077): camadas, zoom e medição de distância e área, no próprio aparelho. Só mostra. */
export default function FerramentaVisualizadorDxf() {
  const [nome, setNome] = useState("");
  const [desenho, setDesenho] = useState<Desenho | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ocultas, setOcultas] = useState<Set<string>>(new Set());
  const [vista, setVista] = useState<Vista | null>(null);
  const [modo, setModo] = useState<Modo>("ver");
  const [medida, setMedida] = useState<Ponto[]>([]);
  const svg = useRef<SVGSVGElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const entradaRevisao = useRef<HTMLInputElement>(null);
  const [revisao, setRevisao] = useState<{ nome: string; desenho: Desenho } | null>(null);
  const [gruposOcultos, setGruposOcultos] = useState<Set<Grupo>>(new Set());
  const [croqui, setCroqui] = useState<Traco[]>([]);
  const [notas, setNotas] = useState<Nota[]>([]);
  const [baixandoPdf, setBaixandoPdf] = useState(false);
  const [enviando, setEnviando] = useState<string | null>(null);
  const [avisoDiario, setAvisoDiario] = useState<string | null>(null);
  const { usuario } = useAuth();
  const { obra } = useObra();
  const podeDiario = !!obra && podeAcessar(usuario?.permissoes, "DIARIO_OBRA", "ESCRITA");
  const arrasto = useRef<{ x: number; y: number; vista: Vista } | null>(null);

  const diferenca = useMemo(() => desenho && revisao ? comparar(desenho.entidades, revisao.desenho.entidades) : null, [desenho, revisao]);
  const camadas = useMemo(() => {
    const v = [...(desenho?.camadas ?? [])];
    for (const c of revisao?.desenho.camadas ?? []) if (!v.some(x => x.nome === c.nome)) v.push(c);
    return v;
  }, [desenho, revisao]);
  const cores = useMemo(() => new Map(camadas.map(c => [c.nome, corAci(c.cor)])), [camadas]);
  /** Cada item com a cor que vai na tela: a da camada, ou a do grupo quando há comparação. */
  const visiveis = useMemo(() => {
    const todos: { e: Entidade; cor: string }[] = diferenca
      ? GRUPOS.filter(g => !gruposOcultos.has(g.grupo)).flatMap(g => diferenca[g.grupo].map(e => ({ e, cor: g.cor })))
      : (desenho?.entidades ?? []).map(e => ({ e, cor: cores.get(e.camada) ?? "#1e293b" }));
    return todos.filter(x => !ocultas.has(x.e.camada));
  }, [desenho, diferenca, gruposOcultos, ocultas, cores]);
  const todasAsPontas = useMemo(() => visiveis.flatMap(x => pontas(x.e)), [visiveis]);

  const enquadrar = (ents: Entidade[] | undefined = [...(desenho?.entidades ?? []), ...(revisao?.desenho.entidades ?? [])]) => {
    const l = ents && limites(ents);
    if (!l) { setVista(null); return; }
    const w = Math.max(l.max.x - l.min.x, 1e-6), h = Math.max(l.max.y - l.min.y, 1e-6), m = Math.max(w, h) * 0.05;
    setVista({ x: l.min.x - m, y: l.min.y - m, w: w + 2 * m, h: h + 2 * m });
  };

  const abrir = async (f: File) => {
    setNome(f.name); setErro(null); setDesenho(null); setMedida([]); setOcultas(new Set()); setRevisao(null); setCroqui([]); setNotas([]);
    if (!/\.dxf$/i.test(f.name)) { setErro(/\.dwg$/i.test(f.name) ? "DWG ainda não abre aqui. Exporte como DXF no AutoCAD ou no ZWCad e abra de novo." : "Escolha um arquivo .dxf."); return; }
    if (f.size > TAMANHO_MAXIMO) { setErro(`O arquivo tem ${tamanhoLegivel(f.size)}, e o visualizador abre até ${tamanhoLegivel(TAMANHO_MAXIMO)}.`); return; }
    try { const d = lerDxf(await f.text()); setDesenho(d); enquadrar(d.entidades); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não deu para abrir o DXF."); }
  };

  /** A segunda revisão, para comparar com a planta aberta. A planta aberta segue como está se esta falhar. */
  const abrirRevisao = async (f: File) => {
    setErro(null); setMedida([]);
    if (!/\.dxf$/i.test(f.name) || f.size > TAMANHO_MAXIMO) { setErro("Para comparar, escolha outra revisão em .dxf de até 60 MB."); return; }
    try { const d = lerDxf(await f.text()); setRevisao({ nome: f.name, desenho: d }); setGruposOcultos(new Set()); enquadrar([...(desenho?.entidades ?? []), ...d.entidades]); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não deu para abrir a revisão."); }
  };

  const zoom = (fator: number, centro?: Ponto) => setVista(v => {
    if (!v) return v;
    const c = centro ?? { x: v.x + v.w / 2, y: v.y + v.h / 2 };
    return { x: c.x - (c.x - v.x) * fator, y: c.y - (c.y - v.y) * fator, w: v.w * fator, h: v.h * fator };
  });

  /** Tela → desenho: o <svg> vira o eixo Y, então a conta desfaz isso. */
  const noDesenho = (cx: number, cy: number): Ponto | null => {
    const r = svg.current?.getBoundingClientRect();
    if (!r || !vista) return null;
    const escala = Math.max(vista.w / r.width, vista.h / r.height);
    const ox = vista.x + (vista.w - r.width * escala) / 2, oy = vista.y + (vista.h - r.height * escala) / 2;
    return { x: ox + (cx - r.left) * escala, y: oy + (r.bottom - cy) * escala };
  };

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const roda = (ev: WheelEvent) => { ev.preventDefault(); zoom(ev.deltaY > 0 ? 1.2 : 1 / 1.2, noDesenho(ev.clientX, ev.clientY) ?? undefined); };
    el.addEventListener("wheel", roda, { passive: false });
    return () => el.removeEventListener("wheel", roda);
  });

  const apertar = (ev: EventoPonteiro<SVGSVGElement>) => {
    if (!vista) return;
    if (modo === "ver") { arrasto.current = { x: ev.clientX, y: ev.clientY, vista }; ev.currentTarget.setPointerCapture(ev.pointerId); return; }
    const p = noDesenho(ev.clientX, ev.clientY), r = svg.current?.getBoundingClientRect();
    if (!p || !r) return;
    const q = encostar(p, [...todasAsPontas, ...croqui.flatMap(pontosDoTraco)], (12 * vista.w) / r.width);
    if (modo === "nota") {
      if (notas.length >= MAX_NOTAS) { setErro(`A planta já tem ${MAX_NOTAS} notas, o limite desta tela.`); return; }
      setNotas(n => [...n, { n: proximoNumero(n), ponto: q, texto: "" }]);
      return;
    }
    if (modo === "croqui-linha" || modo === "croqui-ret") {
      if (!medida.length) { setMedida([q]); return; }
      setCroqui(c => [...c, { tipo: modo === "croqui-linha" ? "linha" : "retangulo", a: medida[0], b: q }]);
      setMedida([]);
      return;
    }
    setMedida(m => [...m, q]);
  };

  const baixarCroqui = () => {
    const l = limites([...(desenho?.entidades ?? [])]);
    const altura = l ? Math.max(l.max.x - l.min.x, l.max.y - l.min.y) / 100 : 1;
    const base = nomeDeArquivo(nome.replace(/\.dxf$/i, ""), "planta");
    baixarArquivo(new File([croquiEmDxf(croqui, desenho?.unidade ?? "", altura || 1)], `${base}-croqui.dxf`, { type: "application/dxf" }));
  };
  /** A vista que está na tela num canvas de 2400 px de largura, com fundo branco. */
  const vistaEmCanvas = async (): Promise<HTMLCanvasElement> => {
    const original = svg.current, r = original?.getBoundingClientRect();
    if (!original || !r?.width) throw new Error("sem vista");
    const w = 2400, h = Math.round((2400 * r.height) / r.width);
    const copia = original.cloneNode(true) as SVGSVGElement;
    copia.setAttribute("xmlns", "http://www.w3.org/2000/svg"); copia.setAttribute("width", String(w)); copia.setAttribute("height", String(h));
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copia)], { type: "image/svg+xml" }));
    try {
      const img = new Image();
      await new Promise<void>((ok, falha) => { img.onload = () => ok(); img.onerror = () => falha(new Error("imagem")); img.src = url; });
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("canvas");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
      return c;
    } finally { URL.revokeObjectURL(url); }
  };
  const emBlob = (c: HTMLCanvasElement, tipo: string) => new Promise<Blob>((ok, falha) => c.toBlob(b => (b ? ok(b) : falha(new Error(tipo))), tipo, 0.85));
  const titulo = nome.replace(/\.dxf$/i, "");

  /** A vista vira PNG e vai para o PDF com as notas. */
  const baixarPdf = async () => {
    setBaixandoPdf(true); setErro(null);
    try {
      const c = await vistaEmCanvas();
      const png = await emBlob(c, "image/png");
      const bytes = await montarPdfPlanta(titulo, { png: new Uint8Array(await png.arrayBuffer()), w: c.width, h: c.height }, notas, new Date());
      baixarArquivo(new File([bytes as Uint8Array<ArrayBuffer>], `${nomeDeArquivo(titulo, "planta")}-notas.pdf`, { type: "application/pdf" }));
    } catch { setErro("Não consegui montar o PDF desta vista. Tente com menos zoom ou com menos camadas ligadas."); }
    finally { setBaixandoPdf(false); }
  };

  /** A vista e as fotos das notas vão como fotos do diário de obra de hoje da obra escolhida. */
  const enviarAoDiario = async () => {
    setErro(null); setAvisoDiario(null); setEnviando("Preparando a vista…");
    try {
      const jpeg = await emBlob(await vistaEmCanvas(), "image/jpeg");
      const r = await enviarNotasAoDiario(titulo, jpeg, notas, (f, t) => setEnviando(`Enviando ${f} de ${t}…`));
      setAvisoDiario(`${r.enviadas} ${r.enviadas === 1 ? "imagem foi" : "imagens foram"} para o diário de hoje de ${obra?.nmObra ?? "a obra"}`
        + `${r.deFora ? `; ${r.deFora} ficaram de fora porque o dia chegou a 40 fotos` : ""}${r.falhas ? `; ${r.falhas} falharam, tente de novo` : ""}.`);
    } catch (e) { setErro(e instanceof Error && e.message.startsWith("O diário") ? e.message : "Não consegui enviar ao diário de obra. Veja a conexão e tente de novo."); }
    finally { setEnviando(null); }
  };
  const guardarMedida = () => {
    if (!resultado || !medida.length || notas.length >= MAX_NOTAS) return;
    setNotas(n => [...n, { n: proximoNumero(n), ponto: medida[medida.length - 1], texto: "", medida: resultado }]);
    setMedida([]);
  };
  const mover = (ev: EventoPonteiro<SVGSVGElement>) => {
    const a = arrasto.current, r = svg.current?.getBoundingClientRect();
    if (!a || !r) return;
    const escala = Math.max(a.vista.w / r.width, a.vista.h / r.height);
    setVista({ ...a.vista, x: a.vista.x - (ev.clientX - a.x) * escala, y: a.vista.y + (ev.clientY - a.y) * escala });
  };

  const trocarModo = (m: Modo) => { setModo(modo === m ? "ver" : m); setMedida([]); };
  const u = desenho?.unidade ? ` ${desenho.unidade}` : " unidades";
  const resultado = modo === "distancia" && medida.length > 1 ? `Distância: ${numero(distancia(medida))}${u}`
    : modo === "area" && medida.length > 2 ? `Área: ${numero(area(medida))}${u}² · perímetro ${numero(distancia([...medida, medida[0]]))}${u}` : "";
  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><PenTool className="h-5 w-5 text-blue-600" />Visualizador DXF</h1>
        <input ref={entrada} type="file" accept=".dxf" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void abrir(f); }} />
        <input ref={entradaRevisao} type="file" accept=".dxf" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void abrirRevisao(f); }} />
        {desenho && (revisao
          ? <button type="button" onClick={() => { setRevisao(null); setMedida([]); }} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"><X className="h-4 w-4" />Parar de comparar</button>
          : <button type="button" onClick={() => entradaRevisao.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"><GitCompare className="h-4 w-4" />Comparar com outra revisão</button>)}
        <button type="button" onClick={() => entrada.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700">
          <FolderOpen className="h-4 w-4" />Abrir DXF
        </button>
      </div>
      <p className="text-xs text-slate-500">A planta abre aqui mesmo, sem sair do aparelho. Dá para ver, medir, rascunhar e anotar: nada é alterado no arquivo.</p>
      {nome && <p className="truncate text-sm font-bold text-slate-700">{revisao ? `${nome} → ${revisao.nome}` : nome}</p>}
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {desenho && (
        <div className="grid gap-3 lg:grid-cols-[1fr_14rem]">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <button type="button" className={botao} onClick={() => zoom(1 / 1.5)} aria-label="Aproximar"><Plus className="h-4 w-4" /></button>
              <button type="button" className={botao} onClick={() => zoom(1.5)} aria-label="Afastar"><Minus className="h-4 w-4" /></button>
              <button type="button" className={botao} onClick={() => enquadrar()}><Maximize className="h-4 w-4" />Ver tudo</button>
              <button type="button" className={`${botao} ${modo === "distancia" ? "bg-blue-600 text-white" : ""}`} onClick={() => trocarModo("distancia")} aria-pressed={modo === "distancia"}><Ruler className="h-4 w-4" />Distância</button>
              <button type="button" className={`${botao} ${modo === "area" ? "bg-blue-600 text-white" : ""}`} onClick={() => trocarModo("area")} aria-pressed={modo === "area"}><PenTool className="h-4 w-4" />Área</button>
              <button type="button" className={`${botao} ${modo === "croqui-linha" ? "bg-orange-600 text-white" : ""}`} onClick={() => trocarModo("croqui-linha")} aria-pressed={modo === "croqui-linha"}><Slash className="h-4 w-4" />Croqui: linha</button>
              <button type="button" className={`${botao} ${modo === "croqui-ret" ? "bg-orange-600 text-white" : ""}`} onClick={() => trocarModo("croqui-ret")} aria-pressed={modo === "croqui-ret"}><RectangleHorizontal className="h-4 w-4" />Croqui: retângulo</button>
              <button type="button" className={`${botao} ${modo === "nota" ? "bg-violet-600 text-white" : ""}`} onClick={() => trocarModo("nota")} aria-pressed={modo === "nota"}><MessageSquarePlus className="h-4 w-4" />Nota</button>
              {resultado && <button type="button" className={botao} onClick={guardarMedida}><BookmarkPlus className="h-4 w-4" />Guardar medida</button>}
              {medida.length > 0 && <button type="button" className={botao} onClick={() => setMedida(m => m.slice(0, -1))}><Undo2 className="h-4 w-4" />Desfazer ponto</button>}
            </div>
            <p role="status" className="min-h-5 text-sm font-bold text-slate-700">
              {resultado || (modo === "ver" ? "Arraste para mover e use a roda para o zoom."
                : modo === "nota" ? "Clique no ponto da planta para pôr uma nota; o texto e a foto vão no painel ao lado."
                : modo.startsWith("croqui") ? (medida.length ? "Clique no segundo ponto." : "Clique no primeiro ponto do traço; o clique encosta na ponta mais próxima.")
                  : "Clique nos pontos; o clique encosta na ponta mais próxima.")}
            </p>
            {vista && (
              <svg ref={svg} viewBox={`${vista.x} ${-vista.y - vista.h} ${vista.w} ${vista.h}`} onPointerDown={apertar} onPointerMove={mover} onPointerUp={() => { arrasto.current = null; }}
                className={`h-[65vh] w-full touch-none rounded-2xl border border-slate-200 bg-white shadow-sm ${modo === "ver" ? "cursor-grab" : "cursor-crosshair"}`}>
                <g transform="scale(1 -1)">
                  {visiveis.map((x, i) => <Forma key={i} e={x.e} cor={x.cor} />)}
                  {croqui.map((t, i) => {
                    const pts = pontosDoTraco(t), meio = { x: (t.a.x + t.b.x) / 2, y: (t.a.y + t.b.y) / 2 }, fonte = vista.w / 70;
                    return (
                      <g key={`croqui-${i}`}>
                        <polygon points={pts.map(p => `${p.x},${p.y}`).join(" ")} fill="none" stroke={COR_CROQUI} strokeWidth={2} vectorEffect="non-scaling-stroke" />
                        <text transform={`translate(${meio.x} ${meio.y}) scale(1 -1)`} fontSize={fonte} fill={COR_CROQUI} textAnchor="middle">{rotulo(t, desenho.unidade)}</text>
                      </g>
                    );
                  })}
                  {notas.map(x => (
                    <g key={`nota-${x.n}`} transform={`translate(${x.ponto.x} ${x.ponto.y}) scale(1 -1)`}>
                      <circle r={vista.w / 90} fill={COR_NOTA} stroke="#ffffff" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
                      <text fontSize={vista.w / 110} fill="#ffffff" textAnchor="middle" dominantBaseline="central" fontWeight="bold">{x.n}</text>
                    </g>
                  ))}
                  {medida.length > 0 && (
                    <polyline points={(modo === "area" && medida.length > 2 ? [...medida, medida[0]] : medida).map(p => `${p.x},${p.y}`).join(" ")}
                      fill={modo === "area" ? "rgba(37,99,235,0.15)" : "none"} stroke="#2563eb" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                  )}
                </g>
              </svg>
            )}
            {!vista && <p className="text-sm text-slate-500">O desenho não tem nada que esta parte do visualizador mostre.</p>}
            {desenho.ignoradas + (revisao?.desenho.ignoradas ?? 0) > 0 && <p className="text-xs text-amber-700">{desenho.ignoradas + (revisao?.desenho.ignoradas ?? 0)} itens (blocos, cotas ou hachuras) ainda não aparecem aqui.</p>}
          </div>
          <div className="flex flex-col gap-3">
          {diferenca && (
            <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <h2 className="text-sm font-bold text-slate-700">Comparação</h2>
              <p role="status" className="mt-1 text-xs text-slate-500">
                {diferenca.sairam.length || diferenca.entraram.length ? `${diferenca.sairam.length} saíram e ${diferenca.entraram.length} entraram.` : "As duas revisões são iguais no que esta tela mostra."}
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {GRUPOS.map(g => (
                  <li key={g.grupo}>
                    <label className="flex items-center gap-2 text-slate-600">
                      <input type="checkbox" checked={!gruposOcultos.has(g.grupo)} onChange={() => setGruposOcultos(o => { const n = new Set(o); if (n.has(g.grupo)) n.delete(g.grupo); else n.add(g.grupo); return n; })} />
                      <span className="h-3 w-3 rounded-sm" style={{ background: g.cor }} aria-hidden />
                      {g.rotulo} ({diferenca[g.grupo].length})
                    </label>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {(notas.length > 0 || modo === "nota") && <PainelNotas notas={notas} aoMudar={setNotas} aoBaixarPdf={() => void baixarPdf()} baixando={baixandoPdf} aoAvisar={setErro}
            diario={podeDiario && obra ? { obra: obra.nmObra, enviando, aviso: avisoDiario, aoEnviar: () => void enviarAoDiario() } : undefined} />}
          {croqui.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <h2 className="text-sm font-bold text-slate-700">Croqui ({croqui.length})</h2>
              <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-xs text-slate-600">
                {croqui.map((t, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="truncate">{t.tipo === "linha" ? "Linha" : "Retângulo"}: {rotulo(t, desenho.unidade)}</span>
                    <button type="button" className="ml-auto text-slate-400 hover:text-red-600" onClick={() => setCroqui(c => c.filter((_, j) => j !== i))} aria-label={`Apagar o traço ${i + 1}`}><Trash2 className="h-3.5 w-3.5" /></button>
                  </li>
                ))}
              </ul>
              {(() => { const t = totais(croqui), u = desenho.unidade ? ` ${desenho.unidade}` : ""; return (
                <p className="mt-2 text-xs font-bold text-slate-700">Linhas: {numero(t.comprimento)}{u} · Áreas: {numero(t.area)}{u}²</p>
              ); })()}
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className={botao} onClick={baixarCroqui}><Download className="h-4 w-4" />Baixar croqui (DXF)</button>
                <button type="button" className={botao} onClick={() => setCroqui([])}><Trash2 className="h-4 w-4" />Apagar croqui</button>
              </div>
              <p className="mt-1 text-xs text-slate-400">O croqui fica só nesta tela até ser baixado. A planta original não muda.</p>
            </section>
          )}
          <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <h2 className="text-sm font-bold text-slate-700">Camadas ({camadas.length})</h2>
            <ul className="mt-2 max-h-[60vh] space-y-1 overflow-y-auto text-sm">
              {camadas.map(c => (
                <li key={c.nome}>
                  <label className="flex items-center gap-2 text-slate-600">
                    <input type="checkbox" checked={!ocultas.has(c.nome)} onChange={() => setOcultas(o => { const n = new Set(o); if (n.has(c.nome)) n.delete(c.nome); else n.add(c.nome); return n; })} />
                    <span className="h-3 w-3 rounded-sm" style={{ background: corAci(c.cor) }} aria-hidden />
                    <span className="truncate">{c.nome}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
          </div>
        </div>
      )}
    </div>
  );
}
