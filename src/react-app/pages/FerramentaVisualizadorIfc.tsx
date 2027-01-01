import { useMemo, useRef, useState } from "react";
import { Boxes, FolderOpen, Search } from "lucide-react";

import { tamanhoLegivel } from "@/react-app/utils/explorador";
import { contarTipos, lerIfc, type Modelo, type No } from "@/react-app/utils/ifc";

const TAMANHO_MAXIMO = 150 * 1024 * 1024;

function Ramo({ modelo, id, escolhido, escolher, nivel }: { modelo: Modelo; id: number; escolhido: number | null; escolher: (id: number) => void; nivel: number }) {
  const n = modelo.nos.get(id);
  if (!n) return null;
  const rotulo = (
    <button type="button" onClick={() => escolher(id)} className={`truncate text-left ${id === escolhido ? "font-bold text-blue-700" : "text-slate-700"}`}>
      <span className="text-xs text-slate-400">{n.tipoLegivel}</span> {n.nome || "(sem nome)"}
    </button>
  );
  if (!n.filhos.length) return <li className="pl-4">{rotulo}</li>;
  return (
    <li>
      <details open={nivel < 3}>
        <summary className="cursor-pointer">{rotulo} <span className="text-xs text-slate-400">({n.filhos.length})</span></summary>
        <ul className="ml-3 border-l border-slate-100 pl-2">
          {n.filhos.map(f => <Ramo key={f} modelo={modelo} id={f} escolhido={escolhido} escolher={escolher} nivel={nivel + 1} />)}
        </ul>
      </details>
    </li>
  );
}

/** Visualizador IFC (SPEC-40 E080, parte 1): árvore do modelo e propriedades dos elementos, no próprio aparelho. */
export default function FerramentaVisualizadorIfc() {
  const [nome, setNome] = useState("");
  const [modelo, setModelo] = useState<Modelo | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [lendo, setLendo] = useState(false);
  const [escolhido, setEscolhido] = useState<number | null>(null);
  const [busca, setBusca] = useState("");
  const entrada = useRef<HTMLInputElement>(null);
  const vez = useRef(0);

  const abrir = async (f: File) => {
    const n = ++vez.current;
    setNome(f.name); setErro(null); setModelo(null); setEscolhido(null); setBusca("");
    if (!/\.ifc$/i.test(f.name)) { setErro(/\.ifczip$/i.test(f.name) ? "IFC compactado ainda não abre aqui. Descompacte e abra o .ifc." : "Escolha um arquivo .ifc."); return; }
    if (f.size > TAMANHO_MAXIMO) { setErro(`O arquivo tem ${tamanhoLegivel(f.size)}, e o visualizador abre até ${tamanhoLegivel(TAMANHO_MAXIMO)}.`); return; }
    setLendo(true);
    try { const m = lerIfc(await f.text()); if (n === vez.current) setModelo(m); }
    catch (e) { if (n === vez.current) setErro(e instanceof Error ? e.message : "Não deu para abrir o IFC."); }
    finally { if (n === vez.current) setLendo(false); }
  };

  const contagem = useMemo(() => (modelo ? contarTipos(modelo) : []), [modelo]);
  const achados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    if (!modelo || t.length < 2) return [];
    return [...modelo.nos.values()].filter(n => `${n.tipoLegivel} ${n.nome}`.toLowerCase().includes(t)).slice(0, 200);
  }, [modelo, busca]);
  const atual: No | undefined = escolhido !== null ? modelo?.nos.get(escolhido) : undefined;
  const grupos = escolhido !== null ? modelo?.propriedades.get(escolhido) ?? [] : [];

  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><Boxes className="h-5 w-5 text-blue-600" />Visualizador IFC</h1>
        <input ref={entrada} type="file" accept=".ifc" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void abrir(f); }} />
        <button type="button" onClick={() => entrada.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700">
          <FolderOpen className="h-4 w-4" />Abrir IFC
        </button>
      </div>
      <p className="text-xs text-slate-500">O modelo abre aqui mesmo, sem sair do aparelho. Aparecem a árvore do projeto e as propriedades de cada elemento; a vista 3D ainda não.</p>
      {nome && <p className="truncate text-sm font-bold text-slate-700">{nome}{modelo?.esquema ? ` · ${modelo.esquema}` : ""}</p>}
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {lendo && <p role="status" className="text-sm text-slate-500">Lendo o modelo… arquivos grandes podem levar alguns segundos.</p>}
      {modelo && (
        <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-1">
              <Search className="h-4 w-4 text-slate-400" aria-hidden />
              <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar elemento por nome ou tipo" className="w-full bg-transparent text-sm outline-none" />
            </label>
            {achados.length > 0 ? (
              <ul className="mt-2 max-h-[60vh] space-y-1 overflow-y-auto">
                {achados.map(n => (
                  <li key={n.id}><button type="button" onClick={() => setEscolhido(n.id)} className="truncate text-left text-slate-700"><span className="text-xs text-slate-400">{n.tipoLegivel}</span> {n.nome || "(sem nome)"}</button></li>
                ))}
              </ul>
            ) : (
              <ul className="mt-2 max-h-[60vh] space-y-1 overflow-y-auto">
                {modelo.raiz !== null && <Ramo modelo={modelo} id={modelo.raiz} escolhido={escolhido} escolher={setEscolhido} nivel={0} />}
                {modelo.soltos.length > 0 && (
                  <li>
                    <details>
                      <summary className="cursor-pointer text-slate-500">Sem pavimento ({modelo.soltos.length})</summary>
                      <ul className="ml-3 pl-2">{modelo.soltos.map(id => <Ramo key={id} modelo={modelo} id={id} escolhido={escolhido} escolher={setEscolhido} nivel={3} />)}</ul>
                    </details>
                  </li>
                )}
              </ul>
            )}
            {busca.trim().length >= 2 && !achados.length && <p className="mt-2 text-xs text-slate-500">Nada com esse nome.</p>}
          </section>
          <div className="flex flex-col gap-3">
            <section className="rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
              {!atual && <p className="text-slate-500">Escolha um elemento na árvore para ver as propriedades.</p>}
              {atual && (
                <>
                  <h2 className="font-bold text-slate-800">{atual.nome || "(sem nome)"}</h2>
                  <p className="text-xs text-slate-500">{atual.tipoLegivel} · {atual.tipo}</p>
                  {!grupos.length && <p className="mt-2 text-slate-500">O modelo não traz propriedades para este elemento.</p>}
                  {grupos.map((g, i) => (
                    <div key={`${g.nome}-${i}`} className="mt-3">
                      <h3 className="text-xs font-bold text-slate-600">{g.nome}</h3>
                      <table className="mt-1 w-full text-xs">
                        <tbody>{g.propriedades.map((p, j) => <tr key={j} className="border-t border-slate-100"><td className="py-0.5 pr-2 text-slate-500">{p.nome}</td><td className="py-0.5 text-slate-800">{p.valor}</td></tr>)}</tbody>
                      </table>
                    </div>
                  ))}
                </>
              )}
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
              <h2 className="text-sm font-bold text-slate-700">Elementos por tipo</h2>
              {contagem.length ? (
                <ul className="mt-1 grid grid-cols-2 gap-x-3 text-xs text-slate-600">{contagem.map(([t, n]) => <li key={t} className="flex justify-between"><span>{t}</span><span className="font-bold">{n}</span></li>)}</ul>
              ) : <p className="mt-1 text-xs text-slate-500">O modelo não traz elementos conhecidos.</p>}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
