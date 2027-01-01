import { useEffect, useRef, useState } from "react";
import { ChevronRight, Download, File, Folder, HardDrive, Loader2, Play, Square } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import { tamanhoLegivel, type RaizExplorador } from "@/react-app/utils/explorador";
import { fatiaDe, lerAnalise, lerRaizesAnalisador, mapa, trilhaAte, type Analise, type BlocoAnalise } from "@/react-app/utils/analisador";

const CORES = ["bg-blue-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-violet-500", "bg-cyan-500", "bg-lime-500", "bg-orange-500"];
const LARGURA = 1000;
const ALTURA = 560;

/** Analisador de disco (SPEC-40 E024): mapa por tamanho e maiores arquivos. Só lê; não apaga nem move nada. */
export default function FerramentaAnalisador() {
  const exe = invocadorExe();
  const [raizes, setRaizes] = useState<RaizExplorador[] | null>(null);
  const [alvo, setAlvo] = useState("");
  const [analise, setAnalise] = useState<Analise | null>(null);
  const [aberta, setAberta] = useState("");
  // Só uma análise por vez no Exe: a tela espera a anterior responder (mesmo a que parou) antes de liberar outra.
  const [rodando, setRodando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  // Cada pedido tem um número: resposta de um pedido antigo (outra pasta) nunca aparece na tela.
  const pedido = useRef(0);

  useEffect(() => {
    if (!exe) return;
    exe("analisador_raizes")
      .then(v => { const r = lerRaizesAnalisador(v); setRaizes(r); setAlvo(a => a || r[0]?.caminho || ""); })
      .catch(e => { setRaizes([]); setErro(typeof e === "string" ? e : "Não deu para ler as pastas."); });
  }, [exe]);

  const analisar = async () => {
    if (!exe || !alvo || rodando) return;
    const n = ++pedido.current;
    setRodando(true);
    setErro(null);
    setAnalise(null);
    try {
      const a = lerAnalise(await exe("analisador_analisar", { caminho: alvo, pedido: n }));
      if (n !== pedido.current) return;
      if (!a) throw "A resposta do analisador veio num formato estranho.";
      setAnalise(a);
      setAberta(a.raiz.caminho);
    } catch (e) {
      if (n === pedido.current) setErro(typeof e === "string" ? e : "Não deu para analisar a pasta.");
    } finally {
      setRodando(false);
    }
  };

  const parar = () => { void exe?.("analisador_parar", { pedido: pedido.current }); };
  // Trocar de pasta para a análise em curso; a resposta dela chega, mas não aparece (o número do pedido mudou).
  const trocarAlvo = (c: string) => { if (rodando) parar(); pedido.current++; setAnalise(null); setErro(null); setAlvo(c); };

  if (!exe) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="flex items-center gap-3 text-xl font-bold text-slate-800"><HardDrive className="h-6 w-6 text-blue-600" />Analisador de disco</h1>
          <p className="text-sm text-slate-600">O analisador mede as pastas do computador, por isso só funciona no NordTool para Windows.</p>
          <a href={ENDERECO_EXE} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">
            <Download className="h-4 w-4" />Baixar o Exe para Windows
          </a>
        </section>
      </div>
    );
  }

  const trilha = analise ? trilhaAte(analise.raiz, aberta) : [];
  const atual: BlocoAnalise | null = trilha[trilha.length - 1] ?? analise?.raiz ?? null;
  const blocos = atual ? mapa(atual.filhos, 0, 0, LARGURA, ALTURA) : [];

  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><HardDrive className="h-5 w-5 text-blue-600" />Analisador de disco</h1>
        <label className="sr-only" htmlFor="analisador-pasta">Pasta para analisar</label>
        <select id="analisador-pasta" value={alvo} disabled={rodando} onChange={e => trocarAlvo(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm">
          {(raizes ?? []).map(r => <option key={r.caminho} value={r.caminho}>{r.nome}</option>)}
        </select>
        {rodando
          ? <button type="button" onClick={parar} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"><Square className="h-4 w-4" />Parar</button>
          : <button type="button" disabled={!alvo} onClick={() => void analisar()} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40"><Play className="h-4 w-4" />Analisar</button>}
      </div>
      <p className="text-xs text-slate-500">Só lê as pastas: não apaga, não move e não abre nada.</p>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {rodando && <p role="status" className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Medindo… pode levar alguns minutos numa pasta grande.</p>}
      {raizes && raizes.length === 0 && !erro && <p className="text-sm text-slate-500">Nenhuma das pastas da pessoa existe neste computador.</p>}
      {analise && atual && (
        <>
          <p role="status" className="text-xs text-slate-600">
            {tamanhoLegivel(analise.raiz.tamanho)} em {new Intl.NumberFormat("pt-BR").format(analise.itens)} itens
            {analise.semAcesso > 0 && ` · ${analise.semAcesso} sem acesso`}
            {analise.cortada && " · parou antes do fim (limite de itens, de tempo ou de pastas muito fundas, ou Parar), então os tamanhos são o mínimo"}
          </p>
          <nav aria-label="Pasta aberta no mapa" className="flex flex-wrap items-center gap-1 text-xs">
            {trilha.map((b, i) => (
              <span key={b.caminho} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-3 w-3 text-slate-400" />}
                <button type="button" onClick={() => setAberta(b.caminho)} className="rounded px-1 font-bold text-blue-700 hover:bg-blue-50">{b.nome}</button>
              </span>
            ))}
          </nav>
          <div className="grid gap-3 lg:grid-cols-[1fr_20rem]">
            <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} role="img" aria-label={`Mapa por tamanho de ${atual.nome}`} className="w-full rounded-2xl border border-slate-200 bg-slate-50">
              {blocos.map((r, i) => {
                const entra = r.bloco.pasta && r.bloco.filhos.length > 0;
                return (
                  <g key={r.bloco.caminho || `outros-${i}`} onClick={entra ? () => setAberta(r.bloco.caminho) : undefined} className={entra ? "cursor-pointer" : undefined}>
                    <title>{`${r.bloco.nome}: ${tamanhoLegivel(r.bloco.tamanho)} (${fatiaDe(r.bloco.tamanho, atual.tamanho)})${entra ? " · clique para abrir" : ""}`}</title>
                    <foreignObject x={r.x} y={r.y} width={r.largura} height={r.altura}>
                      <div className={`h-full w-full overflow-hidden border border-white p-1 text-[11px] leading-tight text-white ${r.bloco.caminho ? CORES[i % CORES.length] : "bg-slate-400"}`}>
                        {r.largura > 60 && r.altura > 24 && <><p className="truncate font-bold">{r.bloco.nome}</p><p className="truncate">{tamanhoLegivel(r.bloco.tamanho)}</p></>}
                      </div>
                    </foreignObject>
                  </g>
                );
              })}
            </svg>
            <section aria-label="Maiores arquivos" className="rounded-2xl border border-slate-200 bg-white p-3">
              <h2 className="mb-2 text-sm font-bold text-slate-700">Maiores arquivos</h2>
              <ol className="space-y-1 text-xs">
                {analise.maiores.map(m => (
                  <li key={m.caminho} title={m.caminho} className="flex items-center gap-2">
                    <File className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="min-w-0 flex-1 truncate text-slate-700">{m.nome}</span>
                    <span className="shrink-0 font-mono text-slate-500">{tamanhoLegivel(m.tamanho)}</span>
                  </li>
                ))}
                {analise.maiores.length === 0 && <li className="text-slate-500">Nenhum arquivo nesta pasta.</li>}
              </ol>
            </section>
          </div>
          {blocos.length === 0 && <p className="flex items-center gap-2 text-sm text-slate-500"><Folder className="h-4 w-4" />Pasta vazia.</p>}
        </>
      )}
    </div>
  );
}
