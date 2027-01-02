import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, PackageMinus, RefreshCw, Search, Trash2 } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { dataLegivel, filaDeRemocao, filtrar, lerInstalados, lerResiduos, type Instalado, type Ordem, type Residuo } from "@/react-app/utils/desinstalador";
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
  const [restos, setRestos] = useState<Residuo[]>([]);
  const [restosMarcados, setRestosMarcados] = useState<Set<string>>(new Set());
  const [confirmarRestos, setConfirmarRestos] = useState(false);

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
    const achados: Residuo[] = [];
    for (const p of fila) {
      setVez(p.nome);
      try {
        const saiu = await exe("desinstalador_abrir", { id: p.id });
        linhas.push(saiu === true ? `${p.nome}: desinstalado.` : `${p.nome}: o desinstalador fechou, mas o programa ainda está na lista.`);
        if (saiu === true) {
          const r = lerResiduos(await exe("desinstalador_residuos", { nome: p.nome, fabricante: p.fabricante, pasta: p.pasta }).catch(() => []), p.nome);
          achados.push(...r.filter(x => !achados.some(a => a.caminho === x.caminho)));
        }
      } catch (e) {
        linhas.push(`${p.nome}: ${mensagem(e)}`);
        if (/cancelou/.test(mensagem(e))) break;
      }
      setRelato([...linhas]);
    }
    setVez(null);
    setRelato(linhas);
    setRestos(achados);
    setRestosMarcados(new Set(achados.filter(r => r.daConta).map(r => r.caminho)));
    setMarcados(new Set());
    ler();
  };

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><PackageMinus className="h-5 w-5 text-blue-600" />Desinstalador</h1>
      <p className="text-sm text-slate-600">Marque os programas que quer tirar. O NordTool abre o desinstalador de cada um, um por vez, e você responde as perguntas dele. Depois, ele procura as pastas que sobraram de cada um, para você revisar.</p>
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
      {restos.length > 0 && (
        <section className={`${cartao} flex flex-col gap-2`}>
          <h2 className="text-sm font-bold text-slate-800">Pastas que sobraram</h2>
          <p className="text-xs text-slate-500">Achadas pelo nome dos programas que saíram. Confira antes: desmarque o que quiser guardar, como configurações que vai usar de novo. As de Arquivos de Programas e ProgramData pedem administrador e ficam para depois.</p>
          <ul className="flex flex-col gap-1">
            {restos.map(r => (
              <li key={r.caminho}>
                <label className={`flex items-center gap-2 text-xs ${r.daConta ? "text-slate-700" : "text-slate-400"}`}>
                  <input type="checkbox" disabled={!r.daConta} checked={restosMarcados.has(r.caminho)} onChange={e => setRestosMarcados(m => {
                    const n = new Set(m);
                    if (e.target.checked) n.add(r.caminho); else n.delete(r.caminho);
                    return n;
                  })} />
                  <span className="min-w-0 flex-1 truncate" title={r.caminho}>{r.caminho}</span>
                  <span>{tamanhoLegivel(r.bytes)}</span>
                  <span className="w-28 text-right">{r.daConta ? r.programa : "pede administrador"}</span>
                </label>
              </li>
            ))}
          </ul>
          {!confirmarRestos ? (
            <button type="button" className={`${botao} self-start border-red-200 text-red-700`} disabled={restosMarcados.size === 0} onClick={() => setConfirmarRestos(true)}>
              <Trash2 className="h-3.5 w-3.5" />Mandar {restosMarcados.size} para a Lixeira
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
              Mandar {restosMarcados.size} pastas para a Lixeira? Dá para voltar pela Lixeira do Windows.
              <button type="button" className={`${botao} border-red-200 text-red-700`} onClick={() => {
                setConfirmarRestos(false);
                exe("desinstalador_limpar", { caminhos: [...restosMarcados] }).then(v => {
                  const falhas = Array.isArray(v) ? v.filter((f): f is string => typeof f === "string") : [];
                  setRelato(l => [...l, `${restosMarcados.size - falhas.length} pastas que sobraram foram para a Lixeira.`, ...falhas]);
                  setRestos([]);
                  setRestosMarcados(new Set());
                }, e => setErro(mensagem(e)));
              }}>Mandar para a Lixeira</button>
              <button type="button" className={botao} onClick={() => setConfirmarRestos(false)}>Cancelar</button>
            </div>
          )}
        </section>
      )}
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
