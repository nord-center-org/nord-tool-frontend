import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, ShieldCheck, SlidersHorizontal, Undo2 } from "lucide-react";

import { agruparAjustes, lerAjustes, pendentesDoModoSeguro, type AjusteWindows } from "@/react-app/utils/ajustesWindows";
import { invocadorExe } from "@/react-app/utils/appExe";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Ajustes do Windows (SPEC-40 E033): os da conta, do modo Seguro, e os de todos os usuários, do modo Avançado, cada um com desfazer. */
export default function FerramentaAjustesWindows() {
  const exe = invocadorExe();
  const [lista, setLista] = useState<AjusteWindows[]>([]);
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [feito, setFeito] = useState<string | null>(null);
  const [avancados, setAvancados] = useState<AjusteWindows[]>([]);
  const [marcadosAv, setMarcadosAv] = useState<Set<string>>(new Set());

  const ler = useCallback(() => {
    if (!exe) return;
    exe("ajustes_listar").then(v => { setLista(lerAjustes(v)); setMarcados(new Set()); }, e => setErro(mensagem(e)));
    exe("ajustes_avancados_listar").then(v => { setAvancados(lerAjustes(v)); setMarcadosAv(new Set()); }, () => setAvancados([]));
  }, [exe]);
  useEffect(() => { ler(); }, [ler]);

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><SlidersHorizontal className="h-5 w-5 text-blue-600" />Ajustes do Windows</h1>
        <p className={`${cartao} text-sm text-slate-600`}>Os ajustes mudam configurações do Windows, por isso só funcionam no NordTool para Windows.</p>
      </div>
    );
  }

  const rodar = (comando: "ajustes_aplicar" | "ajustes_desfazer", ids: string[], frase: string) => {
    if (ids.length === 0) return;
    setOcupado(true);
    setErro(null);
    exe(comando, { ids }).then(() => { setFeito(frase); ler(); }, e => setErro(mensagem(e))).finally(() => setOcupado(false));
  };
  const seguros = pendentesDoModoSeguro(lista);
  const avancado = (ids: string[], desfazer: boolean, frase: string) => {
    if (ids.length === 0) return;
    setOcupado(true);
    setErro(null);
    exe("ajustes_avancados", { ids, desfazer }).then(() => { setFeito(frase); ler(); }, e => setErro(mensagem(e))).finally(() => setOcupado(false));
  };

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><SlidersHorizontal className="h-5 w-5 text-blue-600" />Ajustes do Windows</h1>
      <p className="text-sm text-slate-600">Todos estes ajustes são só da sua conta, não pedem administrador e têm desfazer: o NordTool guarda como estava antes. Alguns valem depois de reabrir o Explorador ou de sair e entrar no Windows.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${botao} border-blue-200 text-blue-700`} disabled={ocupado || seguros.length === 0}
          onClick={() => rodar("ajustes_aplicar", seguros, `${seguros.length} ajustes do modo Seguro aplicados.`)}>
          <ShieldCheck className="h-3.5 w-3.5" />Aplicar o modo Seguro ({seguros.length})
        </button>
        <button type="button" className={botao} disabled={ocupado || marcados.size === 0} onClick={() => rodar("ajustes_aplicar", [...marcados], `${marcados.size} ajustes aplicados.`)}>Aplicar os marcados ({marcados.size})</button>
        <button type="button" className={botao} disabled={ocupado} onClick={ler}>{ocupado ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}Ler de novo</button>
      </div>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      {feito && <p className="text-sm text-slate-700">{feito}</p>}
      {agruparAjustes(lista).map(([grupo, itens]) => (
        <section key={grupo} className={cartao}>
          <h2 className="mb-2 text-sm font-bold text-slate-800">{grupo}</h2>
          <ul className="flex flex-col gap-2">
            {itens.map(a => (
              <li key={a.id} className="flex flex-wrap items-center gap-2">
                <label className="flex min-w-0 flex-1 items-start gap-2 text-xs">
                  <input type="checkbox" className="mt-0.5" disabled={a.ativo || ocupado} checked={a.ativo || marcados.has(a.id)} onChange={e => setMarcados(m => {
                    const n = new Set(m);
                    if (e.target.checked) n.add(a.id); else n.delete(a.id);
                    return n;
                  })} />
                  <span>
                    <span className={`font-bold ${a.ativo ? "text-emerald-700" : "text-slate-800"}`}>{a.nome}{a.ativo ? " · aplicado" : ""}</span>
                    <span className="block text-slate-500">{a.explicacao}</span>
                  </span>
                </label>
                {a.podeDesfazer && (
                  <button type="button" className={botao} disabled={ocupado} onClick={() => rodar("ajustes_desfazer", [a.id], `${a.nome}: voltou a ser como era.`)}>
                    <Undo2 className="h-3.5 w-3.5" />Desfazer
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {avancados.length > 0 && (
        <section className={`${cartao} border-amber-200`}>
          <h2 className="text-sm font-bold text-slate-800">Modo Avançado: todos os usuários</h2>
          <p className="mb-2 text-xs text-slate-600">Estes mudam políticas do Windows para todos os usuários do PC. Cada vez pede a confirmação de administrador, e o NordTool cria antes um ponto de restauração do Windows e guarda como estava para o desfazer. Alguns valem depois de reiniciar.</p>
          <ul className="flex flex-col gap-2">
            {avancados.map(a => (
              <li key={a.id} className="flex flex-wrap items-center gap-2">
                <label className="flex min-w-0 flex-1 items-start gap-2 text-xs">
                  <input type="checkbox" className="mt-0.5" disabled={a.ativo || ocupado} checked={a.ativo || marcadosAv.has(a.id)} onChange={e => setMarcadosAv(m => {
                    const n = new Set(m);
                    if (e.target.checked) n.add(a.id); else n.delete(a.id);
                    return n;
                  })} />
                  <span>
                    <span className={`font-bold ${a.ativo ? "text-emerald-700" : "text-slate-800"}`}>{a.nome}{a.ativo ? " · aplicado" : ""}</span>
                    <span className="block text-slate-500">{a.explicacao}</span>
                  </span>
                </label>
                {a.podeDesfazer && (
                  <button type="button" className={botao} disabled={ocupado} onClick={() => avancado([a.id], true, `${a.nome}: voltou a ser como era.`)}>
                    <Undo2 className="h-3.5 w-3.5" />Desfazer
                  </button>
                )}
              </li>
            ))}
          </ul>
          <button type="button" className={`${botao} mt-2 border-amber-200 text-amber-800`} disabled={ocupado || marcadosAv.size === 0}
            onClick={() => avancado([...marcadosAv], false, `${marcadosAv.size} ajustes do modo Avançado aplicados, com ponto de restauração antes.`)}>
            <ShieldCheck className="h-3.5 w-3.5" />Aplicar os marcados com administrador ({marcadosAv.size})
          </button>
        </section>
      )}
    </div>
  );
}
