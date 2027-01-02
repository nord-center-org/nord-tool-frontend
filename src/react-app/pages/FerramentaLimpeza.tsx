import { useCallback, useEffect, useState } from "react";
import { BrushCleaning, Loader2, RefreshCw, Trash2 } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { tamanhoLegivel } from "@/react-app/utils/explorador";
import {
  idade, lerGrupos, lerResultadoLimpeza, marcaveisDoGrupo, podeLimpar, totalMarcado, type GrupoLimpeza, type ResultadoLimpeza,
} from "@/react-app/utils/limpezaTemporarios";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Limpeza de cache e temporários, parte 1 (SPEC-40 E029): prévia item a item e Lixeira, nada apagado de vez. */
export default function FerramentaLimpeza() {
  const exe = invocadorExe();
  const [grupos, setGrupos] = useState<GrupoLimpeza[]>([]);
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [lendo, setLendo] = useState(false);
  const [limpando, setLimpando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [feito, setFeito] = useState<ResultadoLimpeza | null>(null);

  const ler = useCallback(() => {
    if (!exe) return;
    setLendo(true);
    setErro(null);
    exe("limpeza_listar").then(v => { setGrupos(lerGrupos(v)); setMarcados(new Set()); }, e => setErro(mensagem(e))).finally(() => setLendo(false));
  }, [exe]);

  useEffect(() => { ler(); }, [ler]);

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><BrushCleaning className="h-5 w-5 text-blue-600" />Limpeza de temporários</h1>
        <p className={`${cartao} text-sm text-slate-600`}>A limpeza olha as pastas de temporários do computador, por isso só funciona no NordTool para Windows.</p>
      </div>
    );
  }

  const total = totalMarcado(grupos, marcados);
  const alternar = (caminhos: string[], ligar: boolean) => setMarcados(m => {
    const novo = new Set(m);
    for (const c of caminhos) { if (ligar) novo.add(c); else novo.delete(c); }
    return novo;
  });
  const limpar = () => {
    setConfirmar(false);
    setLimpando(true);
    setErro(null);
    exe("limpeza_limpar", { caminhos: [...marcados] })
      .then(v => { setFeito(lerResultadoLimpeza(v)); ler(); }, e => setErro(mensagem(e)))
      .finally(() => setLimpando(false));
  };

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><BrushCleaning className="h-5 w-5 text-blue-600" />Limpeza de temporários</h1>
      <p className="text-sm text-slate-600">Marque o que quer tirar. Tudo vai para a Lixeira do Windows, de onde dá para voltar. O que foi mexido nas últimas 24 horas fica de fora, porque pode estar em uso.</p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={botao} disabled={lendo || limpando} onClick={ler}>{lendo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}Ler de novo</button>
        <button type="button" className={`${botao} border-red-200 text-red-700`} disabled={total.itens === 0 || limpando} onClick={() => setConfirmar(true)}>
          {limpando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}Mandar {total.itens} para a Lixeira ({tamanhoLegivel(total.bytes)})
        </button>
      </div>
      {confirmar && (
        <div className={`${cartao} flex flex-wrap items-center gap-2 border-red-200 text-sm text-slate-700`}>
          <span>Mandar {total.itens} itens ({tamanhoLegivel(total.bytes)}) para a Lixeira? Dá para voltar pela Lixeira do Windows.</span>
          <button type="button" className={`${botao} border-red-200 text-red-700`} onClick={limpar}>Mandar para a Lixeira</button>
          <button type="button" className={botao} onClick={() => setConfirmar(false)}>Cancelar</button>
        </div>
      )}
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      {feito && (
        <div className={`${cartao} text-sm text-slate-700`}>
          <p>{feito.enviados} itens ({tamanhoLegivel(feito.bytes)}) foram para a Lixeira. A limpeza ficou no registro, em Configurações.</p>
          {feito.falhas.length > 0 && <ul className="mt-1 list-disc pl-5 text-xs text-slate-500">{feito.falhas.slice(0, 20).map(f => <li key={f}>{f}</li>)}</ul>}
        </div>
      )}
      {grupos.map(g => {
        const marcaveis = marcaveisDoGrupo(g);
        return (
          <section key={g.id} className={cartao}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-800">{g.nome} · {tamanhoLegivel(g.bytes)}</h2>
                <p className="text-xs text-slate-500">{g.explicacao}</p>
              </div>
              <button type="button" className={botao} disabled={marcaveis.length === 0} onClick={() => alternar(marcaveis, !marcaveis.every(c => marcados.has(c)))}>
                {marcaveis.length > 0 && marcaveis.every(c => marcados.has(c)) ? "Desmarcar tudo" : `Marcar os ${marcaveis.length} que podem sair`}
              </button>
            </div>
            {g.cortado && <p className="mt-1 text-xs text-amber-600">A lista parou no limite; depois de limpar, leia de novo para ver o resto.</p>}
            <ul className="mt-2 flex max-h-72 flex-col gap-1 overflow-auto">
              {g.itens.map(i => (
                <li key={i.caminho}>
                  <label className={`flex items-center gap-2 text-xs ${podeLimpar(i) ? "text-slate-700" : "text-slate-400"}`}>
                    <input type="checkbox" disabled={!podeLimpar(i)} checked={marcados.has(i.caminho)} onChange={e => alternar([i.caminho], e.target.checked)} />
                    <span className="min-w-0 flex-1 truncate" title={i.caminho}>{i.nome}{i.pasta ? ` (pasta, ${i.arquivos} arquivos)` : ""}</span>
                    <span>{tamanhoLegivel(i.bytes)}</span>
                    <span className="w-20 text-right">{podeLimpar(i) ? idade(i.horas) : "em uso"}</span>
                  </label>
                </li>
              ))}
              {g.itens.length === 0 && <li className="text-xs text-slate-400">Nada aqui.</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
