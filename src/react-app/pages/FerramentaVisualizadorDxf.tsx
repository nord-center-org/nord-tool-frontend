import { useEffect, useMemo, useRef, useState, type PointerEvent as EventoPonteiro } from "react";
import { FolderOpen, Maximize, Minus, PenTool, Plus, Ruler, Undo2 } from "lucide-react";

import { tamanhoLegivel } from "@/react-app/utils/explorador";
import { area, corAci, distancia, encostar, lerDxf, limites, pontas, pontosDoArco, type Desenho, type Entidade, type Ponto } from "@/react-app/utils/dxf";

const TAMANHO_MAXIMO = 60 * 1024 * 1024;
type Modo = "ver" | "distancia" | "area";
interface Vista { x: number; y: number; w: number; h: number }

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
  const arrasto = useRef<{ x: number; y: number; vista: Vista } | null>(null);

  const visiveis = useMemo(() => desenho?.entidades.filter(e => !ocultas.has(e.camada)) ?? [], [desenho, ocultas]);
  const cores = useMemo(() => new Map(desenho?.camadas.map(c => [c.nome, corAci(c.cor)])), [desenho]);
  const todasAsPontas = useMemo(() => visiveis.flatMap(pontas), [visiveis]);

  const enquadrar = (d: Desenho | null = desenho) => {
    const l = d && limites(d.entidades);
    if (!l) { setVista(null); return; }
    const w = Math.max(l.max.x - l.min.x, 1e-6), h = Math.max(l.max.y - l.min.y, 1e-6), m = Math.max(w, h) * 0.05;
    setVista({ x: l.min.x - m, y: l.min.y - m, w: w + 2 * m, h: h + 2 * m });
  };

  const abrir = async (f: File) => {
    setNome(f.name); setErro(null); setDesenho(null); setMedida([]); setOcultas(new Set());
    if (!/\.dxf$/i.test(f.name)) { setErro(/\.dwg$/i.test(f.name) ? "DWG ainda não abre aqui. Exporte como DXF no AutoCAD ou no ZWCad e abra de novo." : "Escolha um arquivo .dxf."); return; }
    if (f.size > TAMANHO_MAXIMO) { setErro(`O arquivo tem ${tamanhoLegivel(f.size)}, e o visualizador abre até ${tamanhoLegivel(TAMANHO_MAXIMO)}.`); return; }
    try { const d = lerDxf(await f.text()); setDesenho(d); enquadrar(d); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não deu para abrir o DXF."); }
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
    if (p && r) setMedida(m => [...m, encostar(p, todasAsPontas, (12 * vista.w) / r.width)]);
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
        <button type="button" onClick={() => entrada.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700">
          <FolderOpen className="h-4 w-4" />Abrir DXF
        </button>
      </div>
      <p className="text-xs text-slate-500">A planta abre aqui mesmo, sem sair do aparelho. Só para ver e medir: nada é alterado no arquivo.</p>
      {nome && <p className="truncate text-sm font-bold text-slate-700">{nome}</p>}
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
              {medida.length > 0 && <button type="button" className={botao} onClick={() => setMedida(m => m.slice(0, -1))}><Undo2 className="h-4 w-4" />Desfazer ponto</button>}
            </div>
            <p role="status" className="min-h-5 text-sm font-bold text-slate-700">
              {resultado || (modo === "ver" ? "Arraste para mover e use a roda para o zoom." : "Clique nos pontos; o clique encosta na ponta mais próxima.")}
            </p>
            {vista && (
              <svg ref={svg} viewBox={`${vista.x} ${-vista.y - vista.h} ${vista.w} ${vista.h}`} onPointerDown={apertar} onPointerMove={mover} onPointerUp={() => { arrasto.current = null; }}
                className={`h-[65vh] w-full touch-none rounded-2xl border border-slate-200 bg-white shadow-sm ${modo === "ver" ? "cursor-grab" : "cursor-crosshair"}`}>
                <g transform="scale(1 -1)">
                  {visiveis.map((e, i) => <Forma key={i} e={e} cor={cores.get(e.camada) ?? "#1e293b"} />)}
                  {medida.length > 0 && (
                    <polyline points={(modo === "area" && medida.length > 2 ? [...medida, medida[0]] : medida).map(p => `${p.x},${p.y}`).join(" ")}
                      fill={modo === "area" ? "rgba(37,99,235,0.15)" : "none"} stroke="#2563eb" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                  )}
                </g>
              </svg>
            )}
            {!vista && <p className="text-sm text-slate-500">O desenho não tem nada que esta parte do visualizador mostre.</p>}
            {desenho.ignoradas > 0 && <p className="text-xs text-amber-700">{desenho.ignoradas} itens (blocos, cotas ou hachuras) ainda não aparecem aqui.</p>}
          </div>
          <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <h2 className="text-sm font-bold text-slate-700">Camadas ({desenho.camadas.length})</h2>
            <ul className="mt-2 max-h-[60vh] space-y-1 overflow-y-auto text-sm">
              {desenho.camadas.map(c => (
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
      )}
    </div>
  );
}
