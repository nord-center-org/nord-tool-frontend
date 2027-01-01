import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, Download, Loader2, RefreshCw, ShieldCheck } from "lucide-react";

import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import { invocadorExe } from "@/react-app/utils/appExe";
import { agrupar, filtrarOrdenar, lerLeitura, memoria, porcento, usoCpu, type Leitura, type Ordem } from "@/react-app/utils/processos";

const INTERVALO = 3000;

/** Gerenciador de processos, parte 1 (SPEC-40 E035): o que está aberto, em palavras simples. Só olha, nada é encerrado. */
export default function FerramentaProcessos() {
  const exe = invocadorExe();
  const [leitura, setLeitura] = useState<{ dados: Leitura; em: number } | null>(null);
  const [cpu, setCpu] = useState<Map<number, number>>(new Map());
  const [erro, setErro] = useState<string | null>(null);
  const [lendo, setLendo] = useState(false);
  const [sozinho, setSozinho] = useState(true);
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("memoria");
  const [doWindows, setDoWindows] = useState(false);
  const anterior = useRef<{ dados: Leitura; em: number } | null>(null);
  const vez = useRef(0);

  const ler = useCallback(() => {
    if (!exe) return;
    const n = ++vez.current;
    setLendo(true);
    exe("processos_ler")
      .then(v => {
        if (n !== vez.current) return;
        const dados = lerLeitura(v);
        if (!dados) { setErro("A resposta do Exe veio num formato estranho."); return; }
        const agora = { dados, em: performance.now() };
        const antes = anterior.current;
        setCpu(antes ? usoCpu(antes.dados.processos, dados.processos, agora.em - antes.em, dados.processadores) : new Map());
        anterior.current = agora; setLeitura(agora); setErro(null);
      })
      .catch(e => { if (n === vez.current) setErro(typeof e === "string" ? e : "Não deu para ler os processos."); })
      .finally(() => { if (n === vez.current) setLendo(false); });
  }, [exe]);

  useEffect(() => { ler(); const leituras = vez; return () => { leituras.current++; }; }, [ler]);
  useEffect(() => {
    if (!sozinho || !exe) return;
    const t = window.setInterval(() => { if (document.visibilityState === "visible") ler(); }, INTERVALO);
    return () => window.clearInterval(t);
  }, [sozinho, exe, ler]);

  const grupos = useMemo(() => agrupar(leitura?.dados.processos ?? [], cpu), [leitura, cpu]);
  const vistos = useMemo(() => filtrarOrdenar(grupos, busca, ordem, doWindows), [grupos, busca, ordem, doWindows]);
  const programas = grupos.filter(g => g.origem === "programa");

  if (!exe) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="flex items-center gap-3 text-xl font-bold text-slate-800"><Activity className="h-6 w-6 text-blue-600" />Processos</h1>
          <p className="text-sm text-slate-600">A tela pergunta ao Windows o que está aberto no computador, por isso só funciona no NordTool para Windows.</p>
          <a href={ENDERECO_EXE} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">
            <Download className="h-4 w-4" />Baixar o Exe para Windows
          </a>
        </section>
      </div>
    );
  }

  const campo = "rounded-lg border border-slate-200 px-2 py-1 text-xs";
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><Activity className="h-5 w-5 text-blue-600" />Processos</h1>
        <label className="flex items-center gap-1 text-xs text-slate-700"><input type="checkbox" checked={sozinho} onChange={e => setSozinho(e.target.checked)} />Atualizar a cada 3 s</label>
        <button type="button" onClick={ler} disabled={lendo} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40">
          {lendo ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}Ler de novo
        </button>
      </div>
      <p className="text-xs text-slate-500">O que está aberto no computador, com uma frase do que é. A tela só olha: nada é encerrado nem mudado.</p>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {leitura && (
        <>
          <div className="grid gap-2 sm:grid-cols-3">
            {[["Programas abertos", String(programas.length)], ["Memória dos programas", memoria(programas.reduce((s, g) => s + g.memoria, 0))], ["Processos no total", String(leitura.dados.processos.length)]].map(([r, v]) => (
              <div key={r} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm"><p className="text-xs text-slate-500">{r}</p><p className="text-lg font-bold text-slate-800">{v}</p></div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input value={busca} onChange={e => setBusca(e.target.value.slice(0, 80))} placeholder="Buscar programa" aria-label="Buscar programa" className={campo} />
            <label className="flex items-center gap-1 text-slate-700">Ordem
              <select value={ordem} onChange={e => setOrdem(e.target.value as Ordem)} className={campo}><option value="memoria">Mais memória</option><option value="cpu">Mais processador</option><option value="nome">Nome</option></select>
            </label>
            <label className="flex items-center gap-1 text-slate-700"><input type="checkbox" checked={doWindows} onChange={e => setDoWindows(e.target.checked)} />Mostrar os do Windows</label>
            {leitura.dados.cortada && <span className="text-amber-700">A lista passou de 4096 processos e foi cortada.</span>}
          </div>
          <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
            {vistos.map(g => (
              <li key={g.chave} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm" title={g.caminho || undefined}>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-bold text-slate-800">
                    <span className="truncate">{g.nome}</span>
                    {g.quantos > 1 && <span className="rounded-full bg-slate-100 px-2 text-xs font-normal text-slate-600">{g.quantos} processos</span>}
                    {g.origem === "windows" && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 text-xs font-normal text-emerald-700"><ShieldCheck className="h-3 w-3" aria-hidden />do Windows, não mexa</span>}
                  </p>
                  <p className="truncate text-xs text-slate-500">{g.frase}</p>
                </div>
                <span className="w-20 text-right font-mono text-xs text-slate-700">{memoria(g.memoria)}</span>
                <span className="w-16 text-right font-mono text-xs text-slate-700" aria-label="Processador">{porcento(g.cpu)}</span>
              </li>
            ))}
            {!vistos.length && <li className="px-3 py-4 text-center text-xs text-slate-400">Nada com esse nome.</li>}
          </ul>
          <p className="text-xs text-slate-400">O processador aparece depois da segunda leitura e soma todos os núcleos (100% é o computador inteiro). Encerrar programas por aqui vem numa próxima entrega.</p>
        </>
      )}
    </div>
  );
}
