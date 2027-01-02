import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Download, Loader2, MonitorSmartphone, RefreshCw } from "lucide-react";

import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import { invocadorExe } from "@/react-app/utils/appExe";
import { ORIENTACOES, avisos, chaveModo, desenho, frequenciasNaAtual, lerMonitores, lerPerfis, lerTroca, maiorResolucao, modoDaChave, proporcao, resumoPerfil, rotuloModo, type Monitor, type Perfil, type Troca } from "@/react-app/utils/monitores";

function Mapa({ lista }: { lista: Monitor[] }) {
  const caixas = desenho(lista);
  const x0 = Math.min(...caixas.map(c => c.x)), y0 = Math.min(...caixas.map(c => c.y));
  const w = Math.max(...caixas.map(c => c.x + c.w)) - x0, h = Math.max(...caixas.map(c => c.y + c.h)) - y0;
  return (
    <svg viewBox={`${x0 - 40} ${y0 - 40} ${w + 80} ${h + 80}`} className="h-40 w-full" role="img" aria-label="Posição dos monitores">
      {caixas.map((c, i) => (
        <g key={i}>
          <rect x={c.x + 20} y={c.y + 20} width={c.w - 40} height={c.h - 40} rx={40} fill={lista[i].principal ? "#dbeafe" : "#f1f5f9"} stroke={lista[i].principal ? "#2563eb" : "#94a3b8"} strokeWidth={16} />
          <text x={c.x + c.w / 2} y={c.y + c.h / 2} textAnchor="middle" dominantBaseline="middle" fontSize={Math.min(c.w, c.h) / 3} fontWeight="bold" fill="#1e293b">{i + 1}</text>
        </g>
      ))}
    </svg>
  );
}

/** Painel de monitores (SPEC-40 E106): como cada monitor está e o que aceita, e a troca que volta sozinha sem confirmação. */
export default function FerramentaMonitores() {
  const exe = invocadorExe();
  const [lista, setLista] = useState<Monitor[] | null>(null);
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const vez = useRef(0);
  const [escolha, setEscolha] = useState<Record<string, string>>({});
  const [troca, setTroca] = useState<Troca | null>(null);
  const [falta, setFalta] = useState(0);
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [nomePerfil, setNomePerfil] = useState("");

  const ler = useCallback(() => {
    if (!exe) return;
    const n = ++vez.current;
    setLendo(true); setErro(null);
    exe("monitores_perfis").then(v => setPerfis(lerPerfis(v)), () => undefined);
    exe("monitores_ler")
      .then(v => { if (n !== vez.current) return; const l = lerMonitores(v); if (l) setLista(l); else setErro("A resposta do Exe veio num formato estranho."); })
      .catch(e => { if (n === vez.current) setErro(typeof e === "string" ? e : "Não deu para ler os monitores."); })
      .finally(() => { if (n === vez.current) setLendo(false); });
  }, [exe]);

  useEffect(() => { ler(); const leituras = vez; return () => { leituras.current++; }; }, [ler]);
  // A contagem da troca pendente: no fim, o Exe já voltou sozinho e a tela lê de novo.
  useEffect(() => {
    if (!troca) return;
    if (falta <= 0) { setTroca(null); ler(); return; }
    const t = window.setTimeout(() => setFalta(f => f - 1), 1000);
    return () => window.clearTimeout(t);
  }, [troca, falta, ler]);

  if (!exe) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="flex items-center gap-3 text-xl font-bold text-slate-800"><MonitorSmartphone className="h-6 w-6 text-blue-600" />Monitores</h1>
          <p className="text-sm text-slate-600">O painel pergunta ao Windows como cada monitor está ligado, por isso só funciona no NordTool para Windows.</p>
          <a href={ENDERECO_EXE} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">
            <Download className="h-4 w-4" />Baixar o Exe para Windows
          </a>
        </section>
      </div>
    );
  }

  const trocar = (m: Monitor) => {
    const novo = modoDaChave(m.modos, escolha[m.dispositivo] ?? "");
    if (!novo) return;
    setErro(null);
    exe("monitores_trocar", { dispositivo: m.dispositivo, modo: novo }).then(comecar, falhou);
  };
  const comecar = (v: unknown) => { const t = lerTroca(v); setTroca(t); setFalta(t?.segundos ?? 0); if (!t) ler(); };
  const falhou = (e: unknown) => setErro(typeof e === "string" ? e : "Não deu certo agora.");
  const salvarPerfil = (nome: string, apagar: boolean) => {
    setErro(null);
    exe("monitores_perfil_salvar", { nome, apagar }).then(v => { setPerfis(lerPerfis(v)); if (!apagar) setNomePerfil(""); }, falhou);
  };
  const aplicarPerfil = (nome: string) => { setErro(null); exe("monitores_perfil_aplicar", { nome }).then(comecar, falhou); };
  const decidir = (manter: boolean) => {
    exe(manter ? "monitores_confirmar" : "monitores_voltar").catch(e => setErro(typeof e === "string" ? e : "Não deu certo agora.")).finally(() => { setTroca(null); ler(); });
  };

  return (
    <div className="flex flex-col gap-3 py-4">
      {troca && (
        <div role="alertdialog" aria-label="Manter o novo modo?" className="sticky top-2 z-10 flex flex-wrap items-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900 shadow">
          <p className="mr-auto">{troca.monitores > 1 ? `Manter o modo novo dos ${troca.monitores} monitores? Volta sozinho em ${falta} s.` : `Manter ${rotuloModo(troca.novo)}? Volta sozinho para ${rotuloModo(troca.antes)} em ${falta} s.`}{troca.faltaram > 0 ? ` ${troca.faltaram} monitor do perfil não está ligado e ficou de fora.` : ""}</p>
          <button type="button" onClick={() => decidir(true)} className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white">Manter</button>
          <button type="button" onClick={() => decidir(false)} className="rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-700">Voltar agora</button>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><MonitorSmartphone className="h-5 w-5 text-blue-600" />Monitores</h1>
        <button type="button" onClick={ler} disabled={lendo} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40">
          {lendo ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}Ler de novo
        </button>
      </div>
      <p className="text-xs text-slate-500">Resolução, frequência e escala de cada monitor, e o que ele aceita. Ao trocar, o modo novo vale até você confirmar e volta sozinho em 15 segundos se você não confirmar, por exemplo se a tela ficar preta.</p>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {lista && !lista.length && <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">O Windows não contou nenhum monitor ligado.</p>}
      {lista && lista.length > 1 && <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm"><Mapa lista={lista} /></div>}
      {lista?.map((m, i) => {
        const maior = maiorResolucao(m), freq = frequenciasNaAtual(m), alertas = avisos(m);
        const resolucoes = [...new Set(m.modos.map(x => `${x.largura} × ${x.altura}`))];
        return (
          <section key={m.dispositivo || i} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
            <h2 className="flex flex-wrap items-center gap-2 font-bold text-slate-800">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs text-white">{i + 1}</span>{m.nome}
              {m.principal && <span className="rounded-full bg-blue-50 px-2 text-xs font-normal text-blue-700">principal</span>}
            </h2>
            {m.placa && <p className="text-xs text-slate-500">Ligado na {m.placa}</p>}
            <dl className="mt-2 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
              <div><dt className="inline text-slate-500">Agora: </dt><dd className="inline font-bold text-slate-800">{rotuloModo(m.atual)} ({proporcao(m.atual.largura, m.atual.altura)})</dd></div>
              <div><dt className="inline text-slate-500">Escala: </dt><dd className="inline font-bold text-slate-800">{m.escala ? `${m.escala}%` : "o Windows não contou"}</dd></div>
              <div><dt className="inline text-slate-500">Maior resolução aceita: </dt><dd className="inline text-slate-800">{maior ? `${maior.largura} × ${maior.altura}` : "o Windows não contou"}</dd></div>
              <div><dt className="inline text-slate-500">Posição: </dt><dd className="inline text-slate-800">{ORIENTACOES[m.orientacao]}{m.bits ? `, ${m.bits} bits de cor` : ""}</dd></div>
              {freq.length > 0 && <div className="sm:col-span-2"><dt className="inline text-slate-500">Frequências nesta resolução: </dt><dd className="inline text-slate-800">{freq.map(f => `${f} Hz`).join(", ")}</dd></div>}
            </dl>
            {alertas.map(a => <p key={a} className="mt-2 flex items-start gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />{a}</p>)}
            {m.modos.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <select aria-label={`Novo modo do monitor ${i + 1}`} className="rounded-xl border border-slate-200 px-2 py-1" value={escolha[m.dispositivo] ?? chaveModo(m.atual)} disabled={!!troca}
                  onChange={e => setEscolha(x => ({ ...x, [m.dispositivo]: e.target.value }))}>
                  {m.modos.map(x => <option key={chaveModo(x)} value={chaveModo(x)}>{rotuloModo(x)}</option>)}
                </select>
                <button type="button" onClick={() => trocar(m)} disabled={!!troca || (escolha[m.dispositivo] ?? chaveModo(m.atual)) === chaveModo(m.atual)}
                  className="rounded-xl border border-slate-200 px-3 py-1 font-bold text-slate-700 disabled:opacity-40">Trocar</button>
              </div>
            )}
            {resolucoes.length > 0 && (
              <details className="mt-2 text-xs text-slate-600">
                <summary className="cursor-pointer font-bold text-slate-700">Resoluções que ele aceita ({resolucoes.length})</summary>
                <p className="mt-1 leading-relaxed">{resolucoes.join(" · ")}</p>
              </details>
            )}
          </section>
        );
      })}
      {lista && lista.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
          <h2 className="font-bold text-slate-800">Perfis</h2>
          <p className="text-xs text-slate-500">Um perfil guarda o modo de cada monitor como está agora. Aplicar usa a mesma troca segura, que volta sozinha se você não confirmar.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <input aria-label="Nome do perfil" maxLength={40} placeholder="Nome, como Jogo ou Trabalho" value={nomePerfil} onChange={e => setNomePerfil(e.target.value)} className="rounded-xl border border-slate-200 px-2 py-1" />
            <button type="button" disabled={!nomePerfil.trim() || !!troca} onClick={() => salvarPerfil(nomePerfil, false)} className="rounded-xl border border-slate-200 px-3 py-1 font-bold text-slate-700 disabled:opacity-40">Salvar como está agora</button>
          </div>
          <ul className="mt-2 flex flex-col gap-1 text-xs">
            {perfis.map(pf => (
              <li key={pf.nome} className="flex flex-wrap items-center gap-2">
                <span className="mr-auto text-slate-700">{resumoPerfil(pf)}</span>
                <button type="button" disabled={!!troca} onClick={() => aplicarPerfil(pf.nome)} className="rounded-xl border border-slate-200 px-3 py-1 font-bold text-slate-700 disabled:opacity-40">Aplicar</button>
                <button type="button" disabled={!!troca} onClick={() => salvarPerfil(pf.nome, true)} className="rounded-xl px-2 py-1 text-slate-500 disabled:opacity-40">Apagar</button>
              </li>
            ))}
            {perfis.length === 0 && <li className="text-slate-400">Nenhum perfil ainda.</li>}
          </ul>
        </section>
      )}
    </div>
  );
}
