import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, PackageMinus, RefreshCw, Search } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { dataLegivel, filaDeRemocao, filtrar, lerInstalados, type Instalado, type Ordem } from "@/react-app/utils/desinstalador";
import { tamanhoLegivel } from "@/react-app/utils/explorador";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Desinstalador, parte 1 (SPEC-40 E030): abre o desinstalador de cada programa escolhido, um por vez. */
export default function FerramentaDesinstalador() {
  const exe = invocadorExe();
  const [lista, setLista] = useState<Instalado[]>([]);
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("nome");
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [lendo, setLendo] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [vez, setVez] = useState<string | null>(null);
  const [relato, setRelato] = useState<string[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const ler = useCallback(() => {
    if (!exe) return;
    setLendo(true);
    exe("desinstalador_listar").then(v => setLista(lerInstalados(v)), e => setErro(mensagem(e))).finally(() => setLendo(false));
  }, [exe]);
  useEffect(() => { ler(); }, [ler]);

  const vistos = useMemo(() => filtrar(lista, busca, ordem), [lista, busca, ordem]);
  const fila = filaDeRemocao(vistos, marcados);

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><PackageMinus className="h-5 w-5 text-blue-600" />Desinstalador</h1>
        <p className={`${cartao} text-sm text-slate-600`}>O desinstalador mexe nos programas do computador, por isso só funciona no NordTool para Windows.</p>
      </div>
    );
  }

  const rodar = async () => {
    setConfirmar(false);
    setErro(null);
    const linhas: string[] = [];
    for (const p of fila) {
      setVez(p.nome);
      try {
        const saiu = await exe("desinstalador_abrir", { id: p.id });
        linhas.push(saiu === true ? `${p.nome}: desinstalado.` : `${p.nome}: o desinstalador fechou, mas o programa ainda está na lista.`);
      } catch (e) {
        linhas.push(`${p.nome}: ${mensagem(e)}`);
        if (/cancelou/.test(mensagem(e))) break;
      }
      setRelato([...linhas]);
    }
    setVez(null);
    setRelato(linhas);
    setMarcados(new Set());
    ler();
  };

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><PackageMinus className="h-5 w-5 text-blue-600" />Desinstalador</h1>
      <p className="text-sm text-slate-600">Marque os programas que quer tirar. O NordTool abre o desinstalador de cada um, um por vez, e você responde as perguntas dele. A busca de restos que ficam depois vem numa próxima versão.</p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1 rounded-xl border border-slate-200 px-2 py-1">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input className="w-48 text-sm outline-none" placeholder="Buscar programa ou fabricante" value={busca} onChange={e => setBusca(e.target.value)} />
        </label>
        <select className="rounded-xl border border-slate-200 px-2 py-1 text-sm" value={ordem} onChange={e => setOrdem(e.target.value as Ordem)}>
          <option value="nome">Por nome</option>
          <option value="tamanho">Maiores primeiro</option>
          <option value="data">Instalados por último</option>
        </select>
        <button type="button" className={botao} disabled={lendo || vez !== null} onClick={ler}>{lendo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}Ler de novo</button>
        <button type="button" className={`${botao} border-red-200 text-red-700`} disabled={fila.length === 0 || vez !== null} onClick={() => setConfirmar(true)}>
          <PackageMinus className="h-3.5 w-3.5" />Desinstalar {fila.length}
        </button>
      </div>
      {confirmar && (
        <div className={`${cartao} flex flex-col gap-2 border-red-200 text-sm text-slate-700`}>
          <p>Abrir o desinstalador destes {fila.length} programas, um por vez? Cada um pode pedir a confirmação do Windows. Se você cancelar uma, a fila para.</p>
          <p className="text-xs text-slate-500">{fila.map(p => p.nome).join(", ")}</p>
          <div className="flex gap-2">
            <button type="button" className={`${botao} border-red-200 text-red-700`} onClick={() => { void rodar(); }}>Desinstalar</button>
            <button type="button" className={botao} onClick={() => setConfirmar(false)}>Cancelar</button>
          </div>
        </div>
      )}
      {vez && <p className="flex items-center gap-2 text-sm text-blue-700"><Loader2 className="h-4 w-4 animate-spin" />Esperando o desinstalador de {vez} fechar.</p>}
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      {relato.length > 0 && <ul className={`${cartao} list-disc pl-8 text-xs text-slate-600`}>{relato.map(l => <li key={l}>{l}</li>)}</ul>}
      <ul className={`${cartao} flex max-h-[60vh] flex-col gap-1 overflow-auto`}>
        {vistos.map(p => (
          <li key={p.id}>
            <label className={`flex items-center gap-2 text-xs ${p.pode ? "text-slate-700" : "text-slate-400"}`}>
              <input type="checkbox" disabled={!p.pode || vez !== null} checked={marcados.has(p.id)} onChange={e => setMarcados(m => {
                const n = new Set(m);
                if (e.target.checked) n.add(p.id); else n.delete(p.id);
                return n;
              })} />
              <span className="min-w-0 flex-1 truncate" title={p.pasta || p.nome}>{p.nome}{p.versao ? ` ${p.versao}` : ""}{p.fabricante ? ` · ${p.fabricante}` : ""}</span>
              <span>{p.tamanhoKb > 0 ? tamanhoLegivel(p.tamanhoKb * 1024) : ""}</span>
              <span className="w-20 text-right">{p.pode ? dataLegivel(p.instaladoEm) : "sem desinstalador"}</span>
            </label>
          </li>
        ))}
        {vistos.length === 0 && !lendo && <li className="text-xs text-slate-400">Nenhum programa com esse nome.</li>}
      </ul>
    </div>
  );
}
