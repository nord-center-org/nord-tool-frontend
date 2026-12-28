import { useEffect, useState } from "react";
import { Loader2, ShieldCheck, TrendingUp } from "lucide-react";

import type { FinanceiroProspeccao } from "@/shared/types";
import { financeiroService } from "@/react-app/services/FinanceiroService";
import { formatarMoeda } from "@/react-app/utils/casamento";
import { rotuloPerfil } from "@/react-app/utils/financeiroPerfil";
import { gravarParametros, lerParametros, numeroDigitado, parametrosValidos, type ParametrosProspeccao } from "@/react-app/utils/financeiroProspeccao";

interface Props {
  onVerPerfil: () => void;
}

const pct = (v: number | null) => (v === null ? "sem dado" : `${String(v).replace(".", ",")}%`);

/** SPEC-39 E11: o que rende mais no prazo, líquido de imposto e custódia, pelo perfil. Só análise. */
export default function ProspeccaoTab({ onVerPerfil }: Props) {
  const [params, setParams] = useState<ParametrosProspeccao>(lerParametros);
  const [textos, setTextos] = useState(() => {
    const p = lerParametros();
    return { valor: String(p.valor), anos: String(p.anos), pcCdb: String(p.pcCdb), pcLci: String(p.pcLci) };
  });
  const [dados, setDados] = useState<FinanceiroProspeccao | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    setCarregando(true);
    financeiroService.prospeccao(params.valor, params.anos, params.pcCdb, params.pcLci)
      .then(d => { if (vivo) { setDados(d ?? null); setErro(null); } })
      .catch(e => { if (vivo) setErro(e instanceof Error && e.message ? e.message : "Não foi possível montar a prospecção."); })
      .finally(() => { if (vivo) setCarregando(false); });
    return () => { vivo = false; };
  }, [params]);

  const mudar = (campo: keyof ParametrosProspeccao, texto: string) => {
    setTextos(t => ({ ...t, [campo]: texto }));
    const novo = { ...params, [campo]: numeroDigitado(texto) };
    if (parametrosValidos(novo)) {
      setParams(novo);
      gravarParametros(novo);
    }
  };

  const campo = (k: keyof ParametrosProspeccao, rotulo: string, sufixo: string) => (
    <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
      {rotulo}
      <span className="flex items-center gap-1">
        <input value={textos[k]} onChange={e => mudar(k, e.target.value)} inputMode="decimal"
          className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm font-normal" />
        <span className="text-slate-400">{sufixo}</span>
      </span>
    </label>
  );

  const valido = parametrosValidos({ valor: numeroDigitado(textos.valor), anos: numeroDigitado(textos.anos),
    pcCdb: numeroDigitado(textos.pcCdb), pcLci: numeroDigitado(textos.pcLci) });

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-black text-slate-800"><TrendingUp className="h-5 w-5 text-blue-600" aria-hidden /> Prospecção</h2>
        <p className="mt-1 text-sm text-slate-500">Quanto cada opção rende no prazo, já sem imposto e custódia, para o seu perfil.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          {campo("valor", "Valor para investir", "R$")}
          {campo("anos", "Prazo", "anos")}
          {campo("pcCdb", "CDB que você encontra", "% do CDI")}
          {campo("pcLci", "LCI ou LCA que você encontra", "% do CDI")}
        </div>
        {!valido && <p role="alert" className="mt-2 text-xs text-red-700">Use valor de R$ 100 a R$ 100 milhões, prazo de 1 a 30 anos inteiros e CDI de 50% a 150%.</p>}
        {dados && (
          <p className="mt-2 text-xs text-slate-400">
            Selic {pct(dados.pcSelic)}{dados.dtSelic ? ` (${dados.dtSelic})` : ""} · CDI {pct(dados.pcCdi)}{dados.dtCdi ? ` (${dados.dtCdi})` : ""} ·
            IPCA 12 meses {pct(dados.pcIpca12m)}{dados.dtIpca ? ` (${dados.dtIpca})` : ""}. Fontes: Banco Central e Tesouro Direto.
          </p>
        )}
      </section>

      {dados && (dados.cdPerfil ? (
        <p className="text-sm text-slate-600">
          Perfil {rotuloPerfil[dados.cdPerfil].toLowerCase()}{dados.qtForaDoPerfil > 0 ? `: ${dados.qtForaDoPerfil} ${dados.qtForaDoPerfil === 1 ? "opção ficou" : "opções ficaram"} de fora por não combinar.` : "."}
        </p>
      ) : (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Você ainda não respondeu o perfil de investidor, então aparecem todas as opções.{" "}
          <button type="button" onClick={onVerPerfil} className="font-bold underline">Responder o perfil</button>
        </p>
      ))}

      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {carregando && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Calculando…</p>}

      {dados && !carregando && (
        <ol className="space-y-2">
          {dados.opcoes.map((o, i) => (
            <li key={o.nmOpcao} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-bold text-slate-800">{o.vlFinalLiquido !== null ? `${i + 1}. ` : ""}{o.nmOpcao}
                  {o.dsTaxa && <span className="ml-2 text-xs font-semibold text-slate-400">{o.dsTaxa}</span>}</p>
                {o.vlFinalLiquido !== null && (
                  <p className="text-right">
                    <span className="text-lg font-black text-slate-800">{formatarMoeda(o.vlFinalLiquido)}</span>
                    <span className="ml-2 text-xs font-bold text-emerald-700">{pct(o.pcLiquidoAnual)} ao ano líquido</span>
                  </p>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">{o.dsConta}
                {o.vlImposto !== null && o.vlFinalBruto !== null && ` Bruto ${formatarMoeda(o.vlFinalBruto)}, IR ${formatarMoeda(o.vlImposto)}${o.vlCustodia ? `, custódia ${formatarMoeda(o.vlCustodia)}` : ""}.`}</p>
              {o.dsCuidado && <p className="mt-0.5 text-xs text-amber-700">{o.dsCuidado}</p>}
            </li>
          ))}
        </ol>
      )}

      <p className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden />
        {dados?.dsAviso ?? "Análise educativa feita com os seus dados. Não é recomendação de investimento, e o NordTool não aplica nem resgata dinheiro."}
      </p>
    </div>
  );
}
