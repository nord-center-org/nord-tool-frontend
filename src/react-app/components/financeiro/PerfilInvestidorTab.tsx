import { useEffect, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";

import type { FinanceiroPerfilInvestidor, FinanceiroPerguntaPerfil } from "@/shared/types";
import { financeiroService } from "@/react-app/services/FinanceiroService";
import { faltando, respostasValidas, rotuloPerfil } from "@/react-app/utils/financeiroPerfil";

const mensagem = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);

/** SPEC-39 E10: questionário de perfil de investidor e o resultado com o porquê. Só análise, nada é aplicado. */
export default function PerfilInvestidorTab() {
  const [perguntas, setPerguntas] = useState<FinanceiroPerguntaPerfil[]>([]);
  const [perfil, setPerfil] = useState<FinanceiroPerfilInvestidor | null>(null);
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [refazendo, setRefazendo] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    Promise.all([financeiroService.questionarioPerfil(), financeiroService.perfilInvestidor()])
      .then(([q, p]) => {
        if (!vivo) return;
        setPerguntas(q);
        setPerfil(p ?? null);
        setRespostas(respostasValidas(q, p?.respostas ?? {}));
      })
      .catch(e => { if (vivo) setErro(mensagem(e, "Não foi possível abrir o questionário.")); })
      .finally(() => { if (vivo) setCarregando(false); });
    return () => { vivo = false; };
  }, []);

  const pendentes = faltando(perguntas, respostas);

  const enviar = async () => {
    setSalvando(true);
    setErro(null);
    try {
      const p = await financeiroService.responderPerfil(respostas);
      setPerfil(p ?? null);
      setRefazendo(false);
    } catch (e) {
      setErro(mensagem(e, "Não foi possível calcular o perfil."));
    } finally {
      setSalvando(false);
    }
  };

  if (carregando) return <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Carregando…</p>;

  const mostrarResultado = perfil && !refazendo;

  return (
    <div className="space-y-4">
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {mostrarResultado ? (
        <section aria-label="Seu perfil de investidor" className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Seu perfil</p>
          <h2 className="mt-1 text-2xl font-black text-slate-800">{rotuloPerfil[perfil.cdPerfil]}</h2>
          <p className="mt-2 text-sm text-slate-600">{perfil.dsExplicacao}</p>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-400">Combina com você</p>
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {perfil.classes.map(c => <li key={c} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{c}</li>)}
          </ul>
          <p className="mt-3 text-sm text-slate-600">
            {perfil.cdLiquidez === "DIARIA" ? "Prefere poder resgatar a qualquer dia." : "Pode esperar o vencimento."}
            {perfil.inDividendos ? " Gosta de rendimentos mensais." : ""}
          </p>
          {perfil.dhResposta && <p className="mt-2 text-xs text-slate-400">Respondido em {perfil.dhResposta}</p>}
          <button type="button" onClick={() => setRefazendo(true)}
            className="mt-4 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-50">Refazer questionário</button>
        </section>
      ) : (
        <section aria-label="Questionário de perfil" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-black text-slate-800">Preferências de investimento</h2>
          <p className="mt-1 text-sm text-slate-500">Responda {perguntas.length} perguntas rápidas para o NordTool entender o seu perfil.</p>
          <ol className="mt-4 space-y-4">
            {perguntas.map((p, i) => (
              <li key={p.cdPergunta}>
                <fieldset>
                  <legend className="text-sm font-bold text-slate-700">{i + 1}. {p.dsPergunta}</legend>
                  <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                    {p.opcoes.map(o => (
                      <label key={o.cdOpcao} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${respostas[p.cdPergunta] === o.cdOpcao ? "border-blue-500 bg-blue-50 text-blue-800" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                        <input type="radio" name={p.cdPergunta} value={o.cdOpcao} checked={respostas[p.cdPergunta] === o.cdOpcao}
                          onChange={() => setRespostas(r => ({ ...r, [p.cdPergunta]: o.cdOpcao }))} className="accent-blue-600" />
                        {o.dsOpcao}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => void enviar()} disabled={salvando || pendentes.length > 0}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
              {salvando && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Ver meu perfil
            </button>
            {pendentes.length > 0 && <span className="text-xs text-slate-500">Falta{pendentes.length > 1 ? "m" : ""} {pendentes.length} resposta{pendentes.length > 1 ? "s" : ""}.</span>}
            {perfil && <button type="button" onClick={() => setRefazendo(false)} className="text-sm font-semibold text-slate-500 hover:text-slate-700">Cancelar</button>}
          </div>
        </section>
      )}
      <p className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden />
        {perfil?.dsAviso ?? "Análise educativa feita com os seus dados. Não é recomendação de investimento, e o NordTool não aplica nem resgata dinheiro."}
      </p>
    </div>
  );
}
