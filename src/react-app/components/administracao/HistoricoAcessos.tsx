import { useEffect, useMemo, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { acessoService } from "@/react-app/services/AcessoService";
import { filtrarUsuarios, nomeModulo, rotuloNivelDoModulo, type Nivel } from "@/react-app/utils/acessos";
import { descreverMudanca, type LinhaAuditoria } from "@/react-app/utils/presetsAcesso";

const quando = (dh: string) => {
  const [d, h] = dh.split("T");
  const [a, m, dia] = d.split("-");
  return `${dia}/${m}/${a} ${h?.slice(0, 5) ?? ""}`;
};
const nomeDoCampo = (cd: string) => (cd === "PERFIL" ? "Perfil" : cd === "SITUACAO" ? "Situação" : nomeModulo(cd));
const rotulo = (nivel: string, modulo: string) => rotuloNivelDoModulo(modulo, nivel as Nivel);

/** Auditoria: toda mudança de acesso (pessoa ou cargo), quem fez, de qual nível para qual e quando. */
export default function HistoricoAcessos() {
  const [linhas, setLinhas] = useState<LinhaAuditoria[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  useEffect(() => {
    acessoService.auditoria().then(setLinhas).catch(e => setErro(e instanceof Error && e.message ? e.message : "Não foi possível carregar o histórico."));
  }, []);
  const visiveis = useMemo(() => {
    if (!linhas) return [];
    const comBusca = linhas.map(l => ({ ...l, nmNome: `${l.nmAlvo} ${l.nmAutor ?? ""} ${nomeDoCampo(l.cdModulo)}`, nmEmail: "" }));
    return filtrarUsuarios(comBusca, busca);
  }, [linhas, busca]);

  if (erro) return <p role="alert" className="m-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>;
  if (!linhas) return <div className="flex flex-1 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-500" aria-label="Carregando" /></div>;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-slate-100 p-3">
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar pessoa, cargo, autor ou aba" aria-label="Buscar no histórico" className="w-full text-sm outline-none" />
        </label>
      </div>
      {visiveis.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-400">{linhas.length ? "Nada com essa busca." : "Nenhuma mudança de acesso registrada ainda."}</p>
      ) : (
        <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto px-4" aria-label="Histórico de acessos">
          {visiveis.map(l => (
            <li key={l.id} data-auditoria={`${l.nmAlvo}|${l.cdModulo}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 py-2.5 text-sm">
              <span className="font-semibold text-slate-800">
                {l.tipo === "CARGO" && <span className="mr-1 rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-700">cargo</span>}
                {l.nmAlvo}
              </span>
              <span className="text-slate-600">{nomeDoCampo(l.cdModulo)}: <strong>{descreverMudanca(l, rotulo)}</strong></span>
              <span className="ml-auto text-xs text-slate-400">{l.nmAutor ?? "—"} · {quando(l.dhAlteracao)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
