import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Acessos } from "@/react-app/services/AcessoService";
import { filtrarUsuarios, nivelDe, nomeModulo, padraoDe, personalizados, rascunhoUsuario, rotuloNivelDoModulo, type Nivel } from "@/react-app/utils/acessos";
import { gruposDaMatriz } from "@/react-app/utils/presetsAcesso";

const COR: Record<Nivel, string> = {
  NENHUM: "text-slate-300",
  LEITURA: "bg-slate-100 text-slate-600",
  ESCRITA: "bg-blue-50 text-blue-700",
  ADMIN: "bg-blue-600 text-white",
};

/** Matriz: abas nas linhas, pessoas nas colunas; o nível de cada uma em cada aba, com o que foge do cargo marcado. */
export default function MatrizAcessos({ dados, onAbrir }: { dados: Acessos; onAbrir: (idUsuario: number) => void }) {
  const [busca, setBusca] = useState("");
  const [idCargo, setIdCargo] = useState<string>("");
  const [soAtivos, setSoAtivos] = useState(true);
  const grupos = useMemo(() => gruposDaMatriz(dados.modulos), [dados.modulos]);
  const pessoas = useMemo(() => filtrarUsuarios(dados.usuarios, busca)
    .filter(u => (!soAtivos || u.inAtivo) && (idCargo === "" || String(u.idCargo ?? "") === idCargo))
    .map(u => {
      const padrao = padraoDe(dados.perfis.find(p => p.cdPerfil === u.cdPerfil)?.acessos, dados.cargos?.find(c => c.idCargo === u.idCargo)?.acessos);
      const acessos = rascunhoUsuario(dados.modulos, u.acessos, padrao);
      return { u, acessos, fogem: new Set(personalizados(acessos, padrao)) };
    }), [dados, busca, idCargo, soAtivos]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
        <label className="flex min-w-[12rem] flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar pessoa" aria-label="Buscar pessoa na matriz" className="w-full text-sm outline-none" />
        </label>
        <select aria-label="Filtrar cargo" value={idCargo} onChange={e => setIdCargo(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700">
          <option value="">Todos os cargos</option>
          {(dados.cargos ?? []).map(c => <option key={c.idCargo} value={String(c.idCargo)}>{c.nmCargo}</option>)}
        </select>
        <label className="inline-flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={soAtivos} onChange={e => setSoAtivos(e.target.checked)} className="h-4 w-4 accent-blue-600" />Só ativos
        </label>
      </div>
      <p className="px-4 pt-2 text-xs text-slate-500">
        Toque no nome para editar a pessoa. <span className="rounded bg-amber-100 px-1 font-bold text-amber-700">●</span> = foge do padrão do perfil e do cargo.
      </p>
      {pessoas.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-400">Ninguém com esse filtro.</p>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto p-3">
          <table className="border-separate border-spacing-0 text-xs" aria-label="Matriz de acessos">
            <thead>
              <tr>
                <th className="sticky left-0 top-0 z-20 min-w-[10rem] bg-white px-2 py-2 text-left font-bold text-slate-500">Aba</th>
                {pessoas.map(({ u }) => (
                  <th key={u.id} scope="col" className="sticky top-0 z-10 bg-white px-1 py-2 align-bottom">
                    <button type="button" onClick={() => onAbrir(u.id)} className="max-w-[7rem] truncate rounded-lg px-2 py-1 font-bold text-blue-700 hover:bg-blue-50" title={`${u.nmNome} · ${u.nmCargo ?? "sem cargo"}`}>
                      {u.nmNome.split(" ")[0]}
                    </button>
                    <span className="block max-w-[7rem] truncate px-2 font-normal text-slate-400">{u.nmCargo ?? "—"}</span>
                  </th>
                ))}
              </tr>
            </thead>
            {grupos.map(g => (
              <tbody key={g.nome}>
                <tr><th colSpan={pessoas.length + 1} className="sticky left-0 bg-slate-50 px-2 py-1.5 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">{g.nome}</th></tr>
                {g.modulos.map(m => (
                  <tr key={m} data-modulo={m}>
                    <th scope="row" className="sticky left-0 z-10 border-b border-slate-100 bg-white px-2 py-1.5 text-left font-semibold text-slate-700">{nomeModulo(m)}</th>
                    {pessoas.map(({ u, acessos, fogem }) => {
                      const n = nivelDe(acessos, m);
                      return (
                        <td key={u.id} data-celula={`${u.id}|${m}`} className="border-b border-slate-100 px-1 py-1 text-center">
                          <span className={`inline-flex min-w-[4.5rem] items-center justify-center gap-1 rounded-md px-1.5 py-0.5 font-bold ${COR[n]}`}>
                            {n === "NENHUM" ? "—" : rotuloNivelDoModulo(m, n)}
                            {fogem.has(m) && <span aria-label="personalizado" className="text-amber-500">●</span>}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      )}
    </div>
  );
}
