import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Gauge, Loader2, Play, Rocket, XCircle } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import { fraseVelocidade, medirVelocidade, SERVICO, type Velocidade } from "@/react-app/utils/velocidade";
import { diagnosticar, juntarHistorico, lerHistorico, lerMedidas, type Estado, type Medicao, type Medidas } from "@/react-app/utils/testeRede";

const CHAVE = "nordtool:teste-rede:historico";
const ICONE: Record<Estado, { Icone: typeof CheckCircle2; cor: string }> = {
  ok: { Icone: CheckCircle2, cor: "text-emerald-600" },
  atencao: { Icone: AlertTriangle, cor: "text-amber-600" },
  falha: { Icone: XCircle, cor: "text-red-600" },
};
const lerSalvo = (): Medicao[] => { try { return lerHistorico(JSON.parse(localStorage.getItem(CHAVE) ?? "[]")); } catch { return []; } };
const hora = (t: number) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(t);
const tempo = (v: number | null) => (v === null ? "sem resposta" : `${v} ms`);

/** Velocidade (SPEC-40 E092, parte 2): funciona no Web, no Apk e no Exe, e só roda no botão. */
function SecaoVelocidade() {
  const [v, setV] = useState<Velocidade | null>(null);
  const [medindo, setMedindo] = useState(false);
  const vivo = useRef(true);
  useEffect(() => () => { vivo.current = false; }, []);
  const medir = () => {
    setMedindo(true);
    medirVelocidade().then(r => { if (vivo.current) setV(r); }).finally(() => { if (vivo.current) setMedindo(false); });
  };
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-sm font-bold text-slate-700">Velocidade</h2>
        <button type="button" onClick={medir} disabled={medindo} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40">
          {medindo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}Medir velocidade
        </button>
      </div>
      <p className="mt-1 text-xs text-slate-500">Baixa e envia cerca de 17 MB pelo teste gratuito da Cloudflare ({SERVICO}). Nada passa pelo servidor do NordTool.</p>
      {v && <p role="status" className="mt-2 text-sm text-slate-700">{fraseVelocidade(v)}</p>}
    </section>
  );
}

/** Teste de rede (SPEC-40 E092, parte 1): ping e diagnóstico guiado no Exe, com histórico só neste aparelho. */
export default function FerramentaRede() {
  const exe = invocadorExe();
  const [medidas, setMedidas] = useState<Medidas | null>(null);
  const [historico, setHistorico] = useState<Medicao[]>(lerSalvo);
  const [testando, setTestando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  // Resposta que chega depois de sair da tela não muda nada.
  const vivo = useRef(true);
  useEffect(() => () => { vivo.current = false; }, []);

  const testar = useCallback(() => {
    if (!exe) return;
    setTestando(true);
    setErro(null);
    exe("rede_diagnosticar")
      .then(v => {
        if (!vivo.current) return;
        const m = lerMedidas(v);
        if (!m) return setErro("A resposta do Exe veio num formato estranho.");
        setMedidas(m);
        const h = juntarHistorico(lerSalvo(), { quando: Date.now(), publicoMs: m.publicoMs, estado: diagnosticar(m).estado });
        setHistorico(h);
        try { localStorage.setItem(CHAVE, JSON.stringify(h)); } catch { /* sem armazenamento: o histórico fica só nesta visita */ }
      })
      .catch(e => { if (vivo.current) setErro(typeof e === "string" ? e : "Não deu para testar a rede."); })
      .finally(() => { if (vivo.current) setTestando(false); });
  }, [exe]);

  if (!exe) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="flex items-center gap-3 text-xl font-bold text-slate-800"><Gauge className="h-6 w-6 text-blue-600" />Teste de rede</h1>
          <p className="text-sm text-slate-600">O ping e o diagnóstico medem a rede do próprio computador, por isso só funcionam no NordTool para Windows. A velocidade funciona aqui também.</p>
          <a href={ENDERECO_EXE} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700"><Download className="h-4 w-4" />Baixar o Exe para Windows</a>
        </section>
        <div className="mt-4"><SecaoVelocidade /></div>
      </div>
    );
  }

  const d = medidas && diagnosticar(medidas);
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><Gauge className="h-5 w-5 text-blue-600" />Teste de rede</h1>
        <button type="button" onClick={testar} disabled={testando} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40">
          {testando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}Testar agora
        </button>
      </div>
      <p className="text-xs text-slate-500">Mede o ping até o seu roteador, o DNS e um endereço público (1.1.1.1). Não muda nada na rede.</p>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {medidas && d && (() => {
        const { Icone, cor } = ICONE[d.estado];
        return (
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p role="status" className="flex items-start gap-2 text-sm font-bold text-slate-700"><Icone className={`h-5 w-5 shrink-0 ${cor}`} aria-hidden />{d.frase}</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-slate-600 sm:grid-cols-4">
              <dt>Roteador</dt><dd>{tempo(medidas.roteadorMs)}</dd>
              <dt>DNS</dt><dd>{tempo(medidas.dnsMs)}</dd>
              <dt>Internet</dt><dd>{tempo(medidas.publicoMs)}</dd>
              <dt>Achar um site</dt><dd>{tempo(medidas.nomeMs)}</dd>
            </dl>
          </section>
        );
      })()}
      <SecaoVelocidade />
      {historico.length > 0 && (
        <details className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
          <summary className="cursor-pointer font-bold text-slate-700">Últimos testes ({historico.length})</summary>
          <ul className="mt-2 space-y-1">
            {historico.map(h => <li key={h.quando} className="flex justify-between gap-3 text-slate-600"><span>{hora(h.quando)}</span><span className={ICONE[h.estado].cor}>{tempo(h.publicoMs)}</span></li>)}
          </ul>
          <p className="mt-2 text-xs text-slate-400">O histórico fica só neste aparelho.</p>
        </details>
      )}
    </div>
  );
}
