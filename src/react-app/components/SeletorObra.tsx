import { Link } from "react-router";
import { useObra } from "@/react-app/hooks/useObra";

const classeAtalho = "text-xs font-semibold text-blue-700 underline underline-offset-2";

export default function SeletorObra({ fecharMenu }: { fecharMenu: () => void }) {
  const { obras, idObra, obra, carregando, falhaAoCarregar, trocarObra, recarregar } = useObra();

  if (carregando) {
    return <p role="status" className="text-xs text-slate-500">Carregando suas obras…</p>;
  }

  if (falhaAoCarregar) {
    return (
      <div className="space-y-1">
        <p role="alert" className="text-xs text-slate-700">Não deu para carregar suas obras.</p>
        <button type="button" onClick={() => void recarregar()} className={classeAtalho}>Tentar novamente</button>
      </div>
    );
  }

  if (!obras.length) {
    return (
      <div className="space-y-1">
        <p className="text-xs text-slate-500">Nenhuma obra vinculada.</p>
        <Link to="/sac" onClick={fecharMenu} className={classeAtalho}>Abrir Ajuda</Link>
      </div>
    );
  }

  if (obras.length === 1) {
    return <p className="truncate text-xs font-semibold text-blue-600">{obra?.nmObra ?? obras[0].nmObra}</p>;
  }

  return (
    <select aria-label="Obra" value={idObra ?? ""} onChange={e => trocarObra(Number(e.target.value))}
      className="mt-0.5 w-full max-w-[12rem] truncate rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-600">
      {obras.map(o => <option key={o.id} value={o.id}>{o.nmObra}</option>)}
    </select>
  );
}
