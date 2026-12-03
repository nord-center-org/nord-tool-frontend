import { useEffect, useMemo, useState } from "react";
import { Info, Loader2, Ruler, Save, Trash2 } from "lucide-react";

import { treinoSaudeService, type Medida, type MedidaForm } from "@/react-app/services/TreinoSaudeService";
import { lerValor } from "@/react-app/utils/caixinha";
import { composicao, gorduraMarinha, numero, type PerfilDieta, type Sexo } from "@/react-app/utils/saude";

const campo = "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20";
const rotulo = "text-xs font-semibold text-slate-500";
const mensagem = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);
const dataBr = (iso: string) => iso.split("-").reverse().join("/");
const num = (s: string): number | null => (s.trim() ? lerValor(s) : null);

const CAMPOS: { chave: keyof MedidaForm; nome: string; un: string }[] = [
  { chave: "nrPesoKg", nome: "Peso", un: "kg" },
  { chave: "nrPescocoCm", nome: "Pescoço", un: "cm" },
  { chave: "nrCinturaCm", nome: "Cintura (umbigo)", un: "cm" },
  { chave: "nrQuadrilCm", nome: "Quadril", un: "cm" },
  { chave: "nrPeitoCm", nome: "Peito", un: "cm" },
  { chave: "nrBracoCm", nome: "Braço", un: "cm" },
  { chave: "nrCoxaCm", nome: "Coxa", un: "cm" },
];
const CHAVE_CORPO = "treinos-medidas-corpo";

interface Props { hoje: string; onAviso: (m: string) => void }

/** Treinos v2 (FUNC-15): registro periódico de peso e circunferências, gráfico e % de gordura estimado (Marinha dos EUA). */
export default function Medidas({ hoje, onAviso }: Props) {
  const [medidas, setMedidas] = useState<Medida[] | null>(null);
  const [perfil, setPerfil] = useState<PerfilDieta | null>(null);
  const [corpo, setCorpo] = useState<{ altura: string; sexo: Sexo }>(() => {
    try { const c = JSON.parse(localStorage.getItem(CHAVE_CORPO) ?? "null"); if (c?.altura) return c; } catch { /* sem armazenamento */ }
    return { altura: "", sexo: "M" };
  });
  const [data, setData] = useState(hoje);
  const [valores, setValores] = useState<Record<string, string>>({});
  const [obs, setObs] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const [m, p] = await Promise.all([treinoSaudeService.medidas(), treinoSaudeService.perfil().catch(() => null)]);
        setMedidas(m);
        setPerfil(p ?? null);
      } catch (e) { setErro(mensagem(e, "Não foi possível carregar as medidas.")); setMedidas([]); }
    })();
  }, []);

  // Altura e sexo vêm da calculadora da Dieta; sem ela, ficam neste aparelho só para a estimativa.
  const altura = perfil?.nrAlturaCm ?? num(corpo.altura);
  const sexo: Sexo = perfil?.cdSexo ?? corpo.sexo;
  const mudarCorpo = (c: { altura: string; sexo: Sexo }) => { setCorpo(c); try { localStorage.setItem(CHAVE_CORPO, JSON.stringify(c)); } catch { /* sem armazenamento */ } };

  const comGordura = useMemo(() => (medidas ?? []).map(m => {
    const bf = gorduraMarinha(sexo, altura, m.nrPescocoCm, m.nrCinturaCm, m.nrQuadrilCm);
    return { m, bf, comp: composicao(m.nrPesoKg, bf) };
  }), [medidas, sexo, altura]);
  const ultima = comGordura[0];

  const editar = (m: Medida) => {
    setData(m.dtMedida);
    setValores(Object.fromEntries(CAMPOS.map(c => [c.chave, m[c.chave] == null ? "" : String(m[c.chave]).replace(".", ",")])));
    setObs(m.txObservacao ?? "");
  };

  const salvar = async () => {
    const form = { dtMedida: data, txObservacao: obs.trim() || null } as MedidaForm;
    for (const c of CAMPOS) {
      const t = valores[c.chave] ?? "";
      const v = num(t);
      if (t.trim() && v == null) return setErro(`${c.nome}: valor inválido.`);
      (form as unknown as Record<string, number | null>)[c.chave] = v;
    }
    if (CAMPOS.every(c => form[c.chave] == null)) return setErro("Informe pelo menos uma medida.");
    setSalvando(true); setErro(null);
    try {
      const salva = await treinoSaudeService.salvarMedida(form);
      setMedidas(ms => [salva, ...(ms ?? []).filter(x => x.dtMedida !== salva.dtMedida)].sort((a, b) => b.dtMedida.localeCompare(a.dtMedida)));
      setValores({}); setObs("");
      onAviso(`Medidas de ${dataBr(salva.dtMedida)} salvas.`);
    } catch (e) { setErro(mensagem(e, "Não foi possível salvar as medidas.")); } finally { setSalvando(false); }
  };

  const excluir = async (m: Medida) => {
    if (!window.confirm(`Apagar as medidas de ${dataBr(m.dtMedida)}?`)) return;
    try { await treinoSaudeService.excluirMedida(m.id); setMedidas(ms => (ms ?? []).filter(x => x.id !== m.id)); } catch (e) { setErro(mensagem(e, "Não foi possível apagar.")); }
  };

  if (!medidas) return <div className="flex justify-center p-10"><Loader2 className="h-8 w-8 animate-spin text-blue-500" aria-label="Carregando" /></div>;

  const serie = [...comGordura].reverse();
  return (
    <div className="space-y-4">
      {erro && <div role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro} <button type="button" onClick={() => setErro(null)} className="ml-2 font-bold underline">Fechar</button></div>}

      <section aria-label="Lançar medidas" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" data-form-medidas>
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Ruler className="h-4 w-4 text-blue-600" /> Lançar medidas</h3>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="space-y-1"><span className={rotulo}>Data</span><input type="date" value={data} max={hoje} onChange={e => e.target.value && setData(e.target.value)} className={campo} /></label>
          {CAMPOS.map(c => (
            <label key={c.chave} className="space-y-1"><span className={rotulo}>{c.nome} ({c.un})</span>
              <input inputMode="decimal" data-medida={c.chave} value={valores[c.chave] ?? ""} onChange={e => setValores(v => ({ ...v, [c.chave]: e.target.value }))} className={campo} /></label>
          ))}
          <label className="col-span-2 space-y-1 sm:col-span-4"><span className={rotulo}>Observação</span><input value={obs} maxLength={300} onChange={e => setObs(e.target.value)} className={campo} /></label>
        </div>
        {!perfil && (
          <div className="mt-3 flex flex-wrap items-end gap-3 rounded-xl bg-slate-50 p-3">
            <p className="w-full text-xs text-slate-500">Para estimar a gordura, informe altura e sexo (ou preencha a Calculadora na aba Dieta).</p>
            <label className="space-y-1"><span className={rotulo}>Altura (cm)</span><input inputMode="numeric" value={corpo.altura} onChange={e => mudarCorpo({ ...corpo, altura: e.target.value })} className={`${campo} w-24`} /></label>
            <label className="space-y-1"><span className={rotulo}>Sexo</span><select value={corpo.sexo} onChange={e => mudarCorpo({ ...corpo, sexo: e.target.value as Sexo })} className={campo}><option value="M">Masculino</option><option value="F">Feminino</option></select></label>
          </div>
        )}
        <div className="mt-3 flex justify-end">
          <button type="button" disabled={salvando} onClick={() => void salvar()} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
            {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Salvar medidas</button>
        </div>
      </section>

      {ultima && (
        <section aria-label="Estimativa de gordura" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" data-estimativa>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Numero titulo="Peso" valor={ultima.m.nrPesoKg} un="kg" />
            <Numero titulo="Gordura estimada" valor={ultima.bf} un="%" />
            <Numero titulo="Massa gorda" valor={ultima.comp?.gorda ?? null} un="kg" />
            <Numero titulo="Massa magra" valor={ultima.comp?.magra ?? null} un="kg" />
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-500"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Estimativa de referência pela fórmula da Marinha dos EUA ({sexo === "M" ? "cintura e pescoço" : "cintura, quadril e pescoço"}, com a altura), não é bioimpedância nem exame.
            {ultima.bf == null && " Para calcular, lance pescoço, cintura" + (sexo === "F" ? ", quadril" : "") + " e informe a altura."}</p>
        </section>
      )}

      {serie.length >= 2 && (
        <section aria-label="Evolução" className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2" data-graficos>
          <Grafico titulo="Peso (kg)" pontos={serie.map(s => ({ x: s.m.dtMedida, y: s.m.nrPesoKg }))} cor="#2563eb" />
          <Grafico titulo="Gordura estimada (%)" pontos={serie.map(s => ({ x: s.m.dtMedida, y: s.bf }))} cor="#ea580c" />
        </section>
      )}

      <section aria-label="Histórico de medidas" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-2 text-sm font-bold text-slate-800">Histórico</h3>
        {comGordura.length === 0 ? <p className="text-sm text-slate-400">As medidas que você lançar aparecem aqui, com o gráfico de evolução.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-xs" data-tabela-medidas>
              <thead className="text-slate-500"><tr><th className="py-1.5">Data</th>{CAMPOS.map(c => <th key={c.chave} className="py-1.5">{c.nome.split(" ")[0]}</th>)}<th className="py-1.5">% gordura</th><th /></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {comGordura.map(({ m, bf }) => (
                  <tr key={m.id} className="text-slate-700">
                    <td className="py-1.5"><button type="button" onClick={() => editar(m)} className="font-semibold text-blue-700 hover:underline" title="Carregar no formulário para corrigir">{dataBr(m.dtMedida)}</button></td>
                    {CAMPOS.map(c => <td key={c.chave} className="py-1.5">{numero(m[c.chave] as number | null)}</td>)}
                    <td className="py-1.5 font-semibold">{bf == null ? "—" : `${numero(bf)}%`}</td>
                    <td className="py-1.5 text-right"><button type="button" onClick={() => void excluir(m)} aria-label={`Apagar medidas de ${dataBr(m.dtMedida)}`} className="rounded-lg p-1 text-slate-300 hover:bg-red-50 hover:text-red-500"><Trash2 className="h-4 w-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Numero({ titulo, valor, un }: { titulo: string; valor: number | null; un: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs font-semibold text-slate-500">{titulo}</p>
      <p className="text-lg font-black text-slate-800">{valor == null ? "—" : `${numero(valor)} ${un}`}</p>
    </div>
  );
}

/** Linha simples com uma série (um eixo só); passar o mouse ou tocar num ponto mostra data e valor. */
function Grafico({ titulo, pontos, cor }: { titulo: string; pontos: { x: string; y: number | null }[]; cor: string }) {
  const [foco, setFoco] = useState<number | null>(null);
  const validos = pontos.map((p, i) => ({ ...p, i })).filter((p): p is { x: string; y: number; i: number } => p.y != null);
  if (validos.length < 2) return <div><p className="text-xs font-semibold text-slate-500">{titulo}</p><p className="mt-6 text-center text-xs text-slate-400">Poucos registros para o gráfico.</p></div>;
  const W = 520, H = 170, M = { l: 38, r: 12, t: 12, b: 20 };
  const ys = validos.map(p => p.y);
  let min = Math.min(...ys), max = Math.max(...ys);
  if (max - min < 1) { min -= 0.5; max += 0.5; }
  const pad = (max - min) * 0.1; min -= pad; max += pad;
  const n = pontos.length;
  const px = (i: number) => M.l + (n === 1 ? 0 : (i / (n - 1)) * (W - M.l - M.r));
  const py = (y: number) => M.t + (1 - (y - min) / (max - min)) * (H - M.t - M.b);
  const d = validos.map((p, k) => `${k ? "L" : "M"}${px(p.i).toFixed(1)},${py(p.y).toFixed(1)}`).join(" ");
  const f = foco == null ? null : validos.find(p => p.i === foco) ?? null;
  return (
    <figure className="min-w-0">
      <figcaption className="text-xs font-semibold text-slate-500">{titulo}{f && <span className="ml-2 font-bold text-slate-800">{dataBr(f.x)}: {numero(f.y)}</span>}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full" role="img" aria-label={`${titulo}: de ${numero(validos[0].y)} em ${dataBr(validos[0].x)} a ${numero(validos[validos.length - 1].y)} em ${dataBr(validos[validos.length - 1].x)}`} onMouseLeave={() => setFoco(null)}>
        {[min + pad, (min + max) / 2, max - pad].map((v, k) => (
          <g key={k}><line x1={M.l} x2={W - M.r} y1={py(v)} y2={py(v)} stroke="#e2e8f0" strokeWidth={1} /><text x={M.l - 4} y={py(v) + 3} textAnchor="end" fontSize={9} fill="#94a3b8">{numero(v)}</text></g>
        ))}
        <text x={M.l} y={H - 4} fontSize={9} fill="#94a3b8">{dataBr(pontos[0].x).slice(0, 5)}</text>
        <text x={W - M.r} y={H - 4} fontSize={9} fill="#94a3b8" textAnchor="end">{dataBr(pontos[n - 1].x).slice(0, 5)}</text>
        <path d={d} fill="none" stroke={cor} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {validos.map(p => (
          <g key={p.i} onMouseEnter={() => setFoco(p.i)} onClick={() => setFoco(p.i)}>
            <circle cx={px(p.i)} cy={py(p.y)} r={12} fill="transparent" />
            <circle cx={px(p.i)} cy={py(p.y)} r={foco === p.i ? 5 : 4} fill={cor} stroke="#fff" strokeWidth={2} />
          </g>
        ))}
      </svg>
    </figure>
  );
}
