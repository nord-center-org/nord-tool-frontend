import { useCallback, useEffect, useState } from "react";
import { History, ShieldCheck, Undo2 } from "lucide-react";
import { invocadorExe } from "@/react-app/utils/appExe";
import { motivoDoErro } from "@/react-app/utils/preferenciasExe";
import { buscarPonte, nomeDaPermissao, podeDesfazer, porModulo, quandoFoi, type EntradaRegistro, type PermissaoExe } from "@/react-app/utils/ponteExe";

/** Configurações → NordTool para Windows: o que cada função do exe pode fazer e o que ela já fez (SPEC-40 E007). */
export default function PonteConfig({ aoMudar }: { aoMudar?: () => void }) {
  const [invocar] = useState(() => invocadorExe());
  const [permissoes, setPermissoes] = useState<PermissaoExe[]>([]);
  const [registro, setRegistro] = useState<EntradaRegistro[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);

  const recarregar = useCallback(async () => {
    if (!invocar) return;
    try {
      const r = await buscarPonte(invocar);
      setPermissoes(r.permissoes);
      setRegistro(r.registro);
    } catch (e) {
      setAviso(`Não deu para ler as permissões: ${motivoDoErro(e)}.`);
    }
  }, [invocar]);

  useEffect(() => { void recarregar(); }, [recarregar]);

  if (!invocar) return null;

  const agir = async (comando: string, args: Record<string, unknown>, ok: string) => {
    try {
      await invocar(comando, args);
      setAviso(ok);
      aoMudar?.();
    } catch (e) {
      setAviso(`Não deu: ${motivoDoErro(e)}.`);
    }
    await recarregar();
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 p-5 shadow-sm" aria-labelledby="config-ponte">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-5 w-5 text-slate-500" />
        <div>
          <h3 id="config-ponte" className="text-lg font-bold text-slate-800">Permissões e registro</h3>
          <p className="text-sm text-slate-500">Cada função do NordTool para Windows só usa o que está ligado aqui. Tudo o que ela muda fica no registro, e o que tem volta pode ser desfeito.</p>
        </div>
      </div>
      {porModulo(permissoes).map(g => (
        <fieldset key={g.modulo} className="space-y-2">
          <legend className="text-sm font-bold text-slate-700">{g.nome}</legend>
          {g.permissoes.map(p => (
            <label key={p.permissao} className="flex items-center gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={p.ligada}
                onChange={() => agir("ponte_definir", { modulo: p.modulo, permissao: p.permissao, ligada: !p.ligada }, `${nomeDaPermissao(p.permissao)}: ${p.ligada ? "desligada" : "ligada"}.`)}
              />
              {nomeDaPermissao(p.permissao)}
            </label>
          ))}
        </fieldset>
      ))}
      <div className="space-y-2">
        <h4 className="flex items-center gap-2 text-sm font-bold text-slate-700"><History className="h-4 w-4" /> O que o NordTool fez neste PC</h4>
        {registro.length === 0 ? (
          <p className="text-sm text-slate-500">Nada ainda. Quando uma função mudar algo no Windows, aparece aqui.</p>
        ) : (
          <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-100">
            {registro.map(e => (
              <li key={e.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                <span className={e.desfeita ? "text-slate-400 line-through" : "text-slate-700"}>
                  <span className="mr-2 tabular-nums text-slate-400">{quandoFoi(e.quando)}</span>{e.resumo}
                </span>
                {podeDesfazer(e) && (
                  <button type="button" onClick={() => agir("ponte_desfazer", { id: e.id }, `Desfeito: ${e.resumo}.`)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50">
                    <Undo2 className="h-3 w-3" /> Desfazer
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      {aviso && <p role="status" className="text-sm text-slate-600">{aviso}</p>}
    </section>
  );
}
