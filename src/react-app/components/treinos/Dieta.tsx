import { useCallback, useEffect, useMemo, useState } from "react";
import { BookmarkPlus, Calculator, ChevronLeft, ChevronRight, Loader2, Plus, Save, Trash2, Utensils, X } from "lucide-react";

import { treinoSaudeService, type Prato } from "@/react-app/services/TreinoSaudeService";
import { lerValor } from "@/react-app/utils/caixinha";
import {
  ALIMENTOS, ATIVIDADES, acharAlimento, atividadePorDias, falta, gastoTotal, itemDaTabela, metasCalculadas, metasEfetivas, numero, objetivo,
  reescalar, somarDias, somarItens, taxaBasal, type Atividade, type ItemDieta, type Macros, type PerfilDieta, type Sexo,
} from "@/react-app/utils/saude";

const campo = "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20";
const rotulo = "text-xs font-semibold text-slate-500";
const mensagem = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);
const dataBr = (iso: string) => iso.split("-").reverse().join("/");
const txt = (n: number | null | undefined) => (n == null ? "" : String(n).replace(".", ","));
const num = (s: string): number | null => { const t = s.trim(); if (!t) return null; const v = lerValor(t); return v ?? (t === "0" ? 0 : null); };

const MACROS: { chave: keyof Macros; nome: string; un: string; cor: string }[] = [
  { chave: "kcal", nome: "Calorias", un: "kcal", cor: "bg-orange-500" },
  { chave: "proteina", nome: "Proteína", un: "g", cor: "bg-blue-600" },
  { chave: "carboidrato", nome: "Carboidrato", un: "g", cor: "bg-amber-500" },
  { chave: "gordura", nome: "Gordura", un: "g", cor: "bg-rose-500" },
];

interface Props { hoje: string; onAviso: (m: string) => void }

/** Treinos v2 (FUNC-15): calculadora, metas de macros, pratos do dia, receitas e o painel consumido × meta. */
export default function Dieta({ hoje, onAviso }: Props) {
  const [perfil, setPerfil] = useState<PerfilDieta | null | undefined>(undefined);
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [dia, setDia] = useState(hoje);
  const [pratos, setPratos] = useState<Prato[] | null>(null);
  const [receitas, setReceitas] = useState<Prato[]>([]);
  const [novo, setNovo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const [p, r] = await Promise.all([treinoSaudeService.perfil(), treinoSaudeService.receitas()]);
        setPerfil(p ?? null);
        setEditandoPerfil(!p);
        setReceitas(r);
      } catch (e) { setErro(mensagem(e, "Não foi possível carregar a dieta.")); setPerfil(null); }
    })();
  }, []);

  const carregarPratos = useCallback(async () => {
    setPratos(null);
    try { setPratos(await treinoSaudeService.pratos(dia, dia)); } catch (e) { setErro(mensagem(e, "Não foi possível carregar os pratos.")); setPratos([]); }
  }, [dia]);
  useEffect(() => { void carregarPratos(); }, [carregarPratos]);

  const consumido = useMemo(() => somarItens((pratos ?? []).flatMap(p => p.itens)), [pratos]);
  const metas = perfil ? metasEfetivas(perfil) : null;

  const excluirPrato = async (p: Prato) => {
    if (!window.confirm(`Apagar o prato "${p.nmPrato}"?`)) return;
    try { await treinoSaudeService.excluirPrato(p.id); await carregarPratos(); } catch (e) { setErro(mensagem(e, "Não foi possível apagar.")); }
  };
  const usarReceita = async (r: Prato) => {
    try {
      await treinoSaudeService.criarPrato({ dtPrato: dia, nmPrato: r.nmPrato, itens: r.itens });
      onAviso(`${r.nmPrato} lançado em ${dataBr(dia)}.`);
      await carregarPratos();
    } catch (e) { setErro(mensagem(e, "Não foi possível lançar a receita.")); }
  };
  const excluirReceita = async (r: Prato) => {
    if (!window.confirm(`Apagar a receita "${r.nmPrato}"?`)) return;
    try { await treinoSaudeService.excluirReceita(r.id); setReceitas(rs => rs.filter(x => x.id !== r.id)); } catch (e) { setErro(mensagem(e, "Não foi possível apagar.")); }
  };

  if (perfil === undefined) return <div className="flex justify-center p-10"><Loader2 className="h-8 w-8 animate-spin text-blue-500" aria-label="Carregando" /></div>;

  return (
    <div className="space-y-4">
      {erro && <div role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro} <button type="button" onClick={() => setErro(null)} className="ml-2 font-bold underline">Fechar</button></div>}

      {editandoPerfil || !perfil ? (
        <Calculadora inicial={perfil} onCancelar={perfil ? () => setEditandoPerfil(false) : undefined}
          onSalvo={p => { setPerfil(p); setEditandoPerfil(false); onAviso("Metas da dieta salvas."); }} />
      ) : (
        <section aria-label="Painel do dia" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setDia(somarDias(dia, -1))} aria-label="Dia anterior" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><ChevronLeft className="h-4 w-4" /></button>
              <input type="date" value={dia} max={hoje} onChange={e => e.target.value && setDia(e.target.value)} aria-label="Dia" className="rounded-lg border border-slate-200 px-2 py-1 text-sm" />
              <button type="button" disabled={dia >= hoje} onClick={() => setDia(somarDias(dia, 1))} aria-label="Próximo dia" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
            </div>
            <button type="button" onClick={() => setEditandoPerfil(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"><Calculator className="h-4 w-4" /> Calculadora e metas</button>
          </div>
          {metas && <PainelMacros meta={metas} consumido={consumido} />}
        </section>
      )}

      {perfil && !editandoPerfil && (
        <>
          <section aria-label="Pratos do dia" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-800">Pratos de {dia === hoje ? "hoje" : dataBr(dia)}</h3>
              {!novo && <button type="button" onClick={() => setNovo(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"><Plus className="h-4 w-4" /> Novo prato</button>}
            </div>
            {novo && <EditorPrato dia={dia} onFechar={() => setNovo(false)} onSalvo={(r, aviso) => { setNovo(false); if (r) setReceitas(rs => [...rs, r].sort((a, b) => a.nmPrato.localeCompare(b.nmPrato))); onAviso(aviso); void carregarPratos(); }} />}
            {!pratos ? <Loader2 className="mx-auto my-4 h-6 w-6 animate-spin text-blue-500" aria-label="Carregando" /> : pratos.length === 0 ? (
              !novo && <p className="mt-2 text-sm text-slate-400">Nenhum prato lançado neste dia.</p>
            ) : (
              <ul className="mt-2 divide-y divide-slate-100" data-lista-pratos>
                {pratos.map(p => { const t = somarItens(p.itens); return (
                  <li key={p.id} className="flex items-start justify-between gap-3 py-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-700">{p.nmPrato} <span className="font-normal text-slate-400">· {t.kcal} kcal</span></p>
                      <p className="text-xs text-slate-500">P {numero(t.proteina)} g · C {numero(t.carboidrato)} g · G {numero(t.gordura)} g</p>
                      <p className="truncate text-xs text-slate-400">{p.itens.map(i => `${i.nmAlimento} (${numero(i.nrQuantidadeG, 0)} g)`).join(", ")}</p>
                    </div>
                    <button type="button" onClick={() => void excluirPrato(p)} aria-label={`Apagar ${p.nmPrato}`} className="rounded-lg p-1.5 text-slate-300 hover:bg-red-50 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ); })}
              </ul>
            )}
          </section>

          <section aria-label="Receitas" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800">Receitas</h3>
            {receitas.length === 0 ? <p className="mt-1 text-sm text-slate-400">Ao montar um prato, marque "Salvar também como receita" para reutilizar depois.</p> : (
              <ul className="mt-2 flex flex-wrap gap-2">
                {receitas.map(r => (
                  <li key={r.id} className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-1 pl-3 pr-1 text-sm">
                    <span className="font-semibold text-slate-700">{r.nmPrato}</span><span className="text-xs text-slate-400">{somarItens(r.itens).kcal} kcal</span>
                    <button type="button" onClick={() => void usarReceita(r)} title={`Lançar em ${dataBr(dia)}`} aria-label={`Lançar ${r.nmPrato}`} className="ml-1 rounded-lg px-2 py-1 text-xs font-bold text-blue-700 hover:bg-blue-50">Lançar</button>
                    <button type="button" onClick={() => void excluirReceita(r)} aria-label={`Apagar a receita ${r.nmPrato}`} className="rounded-lg p-1 text-slate-300 hover:bg-red-50 hover:text-red-500"><X className="h-3.5 w-3.5" /></button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
      <p className="text-xs text-slate-400">Calorias e macros são estimativas de referência (fórmula de Mifflin-St Jeor e tabela aproximada por 100 g). Para um plano alimentar, procure um nutricionista.</p>
    </div>
  );
}

function PainelMacros({ meta, consumido }: { meta: Macros; consumido: Macros }) {
  const resta = falta(meta, consumido);
  return (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Consumido × meta" data-painel-macros>
      {MACROS.map(m => {
        const pct = meta[m.chave] > 0 ? Math.min(100, (consumido[m.chave] / meta[m.chave]) * 100) : 0;
        const r = resta[m.chave];
        return (
          <li key={m.chave} className="rounded-xl bg-slate-50 p-3" data-macro={m.chave}>
            <p className="text-xs font-semibold text-slate-500">{m.nome}</p>
            <p className="mt-0.5 text-lg font-black text-slate-800">{numero(consumido[m.chave], m.chave === "kcal" ? 0 : 1)} <span className="text-xs font-semibold text-slate-400">/ {numero(meta[m.chave], 0)} {m.un}</span></p>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label={`${m.nome}: ${Math.round(pct)}% da meta`}>
              <div className={`h-full rounded-full ${m.cor}`} style={{ width: `${pct}%` }} />
            </div>
            <p className={`mt-1 text-xs font-semibold ${r < 0 ? "text-red-600" : "text-slate-500"}`} data-falta>{r >= 0 ? `Faltam ${numero(r, m.chave === "kcal" ? 0 : 1)} ${m.un}` : `Passou ${numero(-r, m.chave === "kcal" ? 0 : 1)} ${m.un}`}</p>
          </li>
        );
      })}
    </ul>
  );
}

function Calculadora({ inicial, onSalvo, onCancelar }: { inicial: PerfilDieta | null; onSalvo: (p: PerfilDieta) => void; onCancelar?: () => void }) {
  const [peso, setPeso] = useState(txt(inicial?.nrPesoKg));
  const [altura, setAltura] = useState(txt(inicial?.nrAlturaCm));
  const [idade, setIdade] = useState(txt(inicial?.nrIdade));
  const [sexo, setSexo] = useState<Sexo>(inicial?.cdSexo ?? "M");
  const [meta, setMeta] = useState(txt(inicial?.nrPesoMetaKg));
  const [dias, setDias] = useState(String(inicial?.nrDiasTreino ?? 3));
  const [atividade, setAtividade] = useState<Atividade>(inicial?.cdAtividade ?? "moderado");
  const [manual, setManual] = useState({ kcal: txt(inicial?.nrMetaKcal), proteina: txt(inicial?.nrMetaProteinaG), carboidrato: txt(inicial?.nrMetaCarboidratoG), gordura: txt(inicial?.nrMetaGorduraG) });
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const perfil: PerfilDieta | null = useMemo(() => {
    const p = num(peso), a = num(altura), i = num(idade), d = Number(dias);
    if (p == null || a == null || i == null || p < 20 || p > 400 || a < 100 || a > 250 || i < 14 || i > 100) return null;
    const inteiro = (s: string) => { const v = num(s); return v == null ? null : Math.round(v); };
    return {
      nrPesoKg: p, nrAlturaCm: Math.round(a), nrIdade: Math.round(i), cdSexo: sexo, nrPesoMetaKg: num(meta), nrDiasTreino: Number.isFinite(d) ? d : 0,
      cdAtividade: atividade, nrMetaKcal: inteiro(manual.kcal), nrMetaProteinaG: inteiro(manual.proteina), nrMetaCarboidratoG: inteiro(manual.carboidrato), nrMetaGorduraG: inteiro(manual.gordura),
    };
  }, [peso, altura, idade, sexo, meta, dias, atividade, manual]);
  const calc = perfil ? metasCalculadas(perfil) : null;
  const obj = perfil ? objetivo(perfil) : null;

  const salvar = async () => {
    if (!perfil) return setErro("Preencha peso (20–400 kg), altura (100–250 cm) e idade (14–100).");
    setSalvando(true); setErro(null);
    try { onSalvo(await treinoSaudeService.salvarPerfil(perfil)); } catch (e) { setErro(mensagem(e, "Não foi possível salvar.")); } finally { setSalvando(false); }
  };

  return (
    <section aria-label="Calculadora" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" data-calculadora>
      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Calculator className="h-4 w-4 text-blue-600" /> Calculadora</h3>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="space-y-1"><span className={rotulo}>Peso atual (kg)</span><input id="dieta-peso" inputMode="decimal" value={peso} onChange={e => setPeso(e.target.value)} className={campo} /></label>
        <label className="space-y-1"><span className={rotulo}>Altura (cm)</span><input id="dieta-altura" inputMode="numeric" value={altura} onChange={e => setAltura(e.target.value)} className={campo} /></label>
        <label className="space-y-1"><span className={rotulo}>Idade</span><input id="dieta-idade" inputMode="numeric" value={idade} onChange={e => setIdade(e.target.value)} className={campo} /></label>
        <label className="space-y-1"><span className={rotulo}>Sexo</span>
          <select value={sexo} onChange={e => setSexo(e.target.value as Sexo)} className={campo}><option value="M">Masculino</option><option value="F">Feminino</option></select></label>
        <label className="space-y-1"><span className={rotulo}>Peso desejado (kg)</span><input id="dieta-meta" inputMode="decimal" value={meta} onChange={e => setMeta(e.target.value)} className={campo} /></label>
        <label className="space-y-1"><span className={rotulo}>Treinos por semana</span>
          <select value={dias} onChange={e => { setDias(e.target.value); setAtividade(atividadePorDias(Number(e.target.value))); }} className={campo}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map(d => <option key={d} value={d}>{d}</option>)}
          </select></label>
        <label className="col-span-2 space-y-1"><span className={rotulo}>Nível de atividade</span>
          <select value={atividade} onChange={e => setAtividade(e.target.value as Atividade)} className={campo}>
            {ATIVIDADES.map(a => <option key={a.id} value={a.id}>{a.nome} ({a.detalhe})</option>)}
          </select></label>
      </div>

      {perfil && calc && (
        <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm" data-resultado>
          <p className="text-slate-600">Taxa basal <b>{Math.round(taxaBasal(perfil))} kcal</b> · Gasto do dia <b>{Math.round(gastoTotal(perfil))} kcal</b> · Objetivo: <b>{obj === "perder" ? "perder peso" : obj === "ganhar" ? "ganhar peso" : "manter o peso"}</b></p>
          <p className="mt-2 text-xs font-semibold text-slate-500">Metas por dia (deixe em branco para usar a calculada):</p>
          <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MACROS.map(m => (
              <label key={m.chave} className="space-y-1"><span className={rotulo}>{m.nome} ({m.un})</span>
                <input inputMode="numeric" data-meta={m.chave} value={manual[m.chave]} placeholder={`${calc[m.chave]} (calculada)`} onChange={e => setManual(v => ({ ...v, [m.chave]: e.target.value }))} className={campo} /></label>
            ))}
          </div>
        </div>
      )}
      {erro && <p role="alert" className="mt-2 text-sm text-red-600">{erro}</p>}
      <div className="mt-3 flex justify-end gap-2">
        {onCancelar && <button type="button" onClick={onCancelar} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100">Cancelar</button>}
        <button type="button" disabled={salvando} onClick={() => void salvar()} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
          {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Salvar metas</button>
      </div>
    </section>
  );
}

interface LinhaItem { chave: number; nome: string; g: string; kcal: string; p: string; c: string; gord: string }
const linhaVazia = (chave: number): LinhaItem => ({ chave, nome: "", g: "", kcal: "", p: "", c: "", gord: "" });

function EditorPrato({ dia, onSalvo, onFechar }: { dia: string; onSalvo: (receita: Prato | null, aviso: string) => void; onFechar: () => void }) {
  const [nome, setNome] = useState("");
  const [linhas, setLinhas] = useState<LinhaItem[]>([linhaVazia(0)]);
  const [prox, setProx] = useState(1);
  const [comoReceita, setComoReceita] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const deLinha = (l: LinhaItem): ItemDieta | null => {
    const g = num(l.g), k = num(l.kcal);
    if (!l.nome.trim() || g == null || k == null) return null;
    return { nmAlimento: l.nome.trim(), nrQuantidadeG: g, nrKcal: k, nrProteinaG: num(l.p), nrCarboidratoG: num(l.c), nrGorduraG: num(l.gord) };
  };
  const paraLinha = (chave: number, i: ItemDieta): LinhaItem => ({ chave, nome: i.nmAlimento, g: txt(i.nrQuantidadeG), kcal: txt(i.nrKcal), p: txt(i.nrProteinaG), c: txt(i.nrCarboidratoG), gord: txt(i.nrGorduraG) });

  /** Alimento da tabela + quantidade: preenche os macros; mudar só a quantidade reescala o que já estava. */
  const alterar = (chave: number, m: Partial<LinhaItem>) => setLinhas(ls => ls.map(l => {
    if (l.chave !== chave) return l;
    const novo = { ...l, ...m };
    const base = acharAlimento(novo.nome);
    const g = num(novo.g);
    if (base && g != null && ("nome" in m || "g" in m)) return paraLinha(chave, itemDaTabela(base, g));
    if ("g" in m && g != null) { const antes = deLinha(l); if (antes) return paraLinha(chave, reescalar(antes, g)); }
    return novo;
  }));

  const itens = linhas.map(deLinha);
  const validos = itens.filter((i): i is ItemDieta => i != null);
  const total = somarItens(validos);

  const salvar = async () => {
    if (!nome.trim()) return setErro("Dê um nome ao prato (ex.: Almoço).");
    const ruim = linhas.findIndex((l, i) => (l.nome.trim() || l.g.trim() || l.kcal.trim()) && !itens[i]);
    if (ruim >= 0) return setErro(`Alimento ${ruim + 1}: informe nome, quantidade (g) e calorias.`);
    if (!validos.length) return setErro("Inclua pelo menos um alimento.");
    setSalvando(true); setErro(null);
    try {
      await treinoSaudeService.criarPrato({ dtPrato: dia, nmPrato: nome.trim(), itens: validos });
      const receita = comoReceita ? await treinoSaudeService.criarReceita({ nmPrato: nome.trim(), itens: validos }) : null;
      onSalvo(receita, `${nome.trim()} lançado${receita ? " e salvo nas receitas" : ""}.`);
    } catch (e) { setErro(mensagem(e, "Não foi possível salvar o prato.")); } finally { setSalvando(false); }
  };

  return (
    <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/40 p-3" data-editor-prato>
      <div className="flex items-center gap-2">
        <Utensils className="h-4 w-4 text-blue-600" />
        <input id="prato-nome" value={nome} onChange={e => setNome(e.target.value)} maxLength={80} placeholder="Nome do prato (ex.: Almoço)" aria-label="Nome do prato" className={campo} />
      </div>
      <datalist id="alimentos-tabela">{ALIMENTOS.map(a => <option key={a.nome} value={a.nome} />)}</datalist>
      <div className="mt-2 hidden grid-cols-[1fr_4.5rem_4.5rem_4rem_4rem_4rem_2rem] gap-1 text-[11px] font-semibold text-slate-500 sm:grid">
        <span>Alimento</span><span>Qtd (g)</span><span>kcal</span><span>Prot (g)</span><span>Carb (g)</span><span>Gord (g)</span><span />
      </div>
      <ul className="space-y-2 sm:space-y-1">
        {linhas.map((l, i) => (
          <li key={l.chave} className="grid grid-cols-3 gap-1 sm:grid-cols-[1fr_4.5rem_4.5rem_4rem_4rem_4rem_2rem]" data-item-prato>
            <input list="alimentos-tabela" value={l.nome} onChange={e => alterar(l.chave, { nome: e.target.value })} placeholder="Alimento" aria-label={`Alimento ${i + 1}`} className={`${campo} col-span-3 sm:col-span-1`} />
            <input inputMode="decimal" value={l.g} onChange={e => alterar(l.chave, { g: e.target.value })} placeholder="g" aria-label={`Quantidade ${i + 1} (g)`} className={campo} />
            <input inputMode="decimal" value={l.kcal} onChange={e => alterar(l.chave, { kcal: e.target.value })} placeholder="kcal" aria-label={`Calorias ${i + 1}`} className={campo} />
            <input inputMode="decimal" value={l.p} onChange={e => alterar(l.chave, { p: e.target.value })} placeholder="P" aria-label={`Proteína ${i + 1} (g)`} className={campo} />
            <input inputMode="decimal" value={l.c} onChange={e => alterar(l.chave, { c: e.target.value })} placeholder="C" aria-label={`Carboidrato ${i + 1} (g)`} className={campo} />
            <input inputMode="decimal" value={l.gord} onChange={e => alterar(l.chave, { gord: e.target.value })} placeholder="G" aria-label={`Gordura ${i + 1} (g)`} className={campo} />
            <button type="button" onClick={() => setLinhas(ls => (ls.length > 1 ? ls.filter(x => x.chave !== l.chave) : [linhaVazia(prox)]))} aria-label={`Tirar alimento ${i + 1}`} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => { setLinhas(ls => [...ls, linhaVazia(prox)]); setProx(p => p + 1); }} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-blue-700"><Plus className="h-3.5 w-3.5" /> Alimento</button>
      <p className="mt-2 text-sm font-semibold text-slate-700" data-total-prato>Total: {total.kcal} kcal · P {numero(total.proteina)} g · C {numero(total.carboidrato)} g · G {numero(total.gordura)} g</p>
      <p className="text-[11px] text-slate-400">Escolha um alimento da lista e digite a quantidade: os macros se preenchem (valores aproximados por 100 g). Para outros, digite os valores do rótulo.</p>
      {erro && <p role="alert" className="mt-1 text-sm text-red-600">{erro}</p>}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600"><input type="checkbox" checked={comoReceita} onChange={e => setComoReceita(e.target.checked)} /><BookmarkPlus className="h-4 w-4" /> Salvar também como receita</label>
        <div className="flex gap-2">
          <button type="button" onClick={onFechar} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100">Cancelar</button>
          <button type="button" disabled={salvando} onClick={() => void salvar()} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
            {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Lançar no dia</button>
        </div>
      </div>
    </div>
  );
}
