import { BarChart3, CalendarDays, Table2 } from "lucide-react";
import { useSearchParams } from "react-router";
import PainelEntrega from "@/react-app/components/entrega/PainelEntrega";
import DeliveriesPage from "@/react-app/pages/Deliveries";
import ApartamentosPage from "@/react-app/pages/Apartamentos";
import { useObra } from "@/react-app/hooks/useObra";

type VistaEntrega = "painel" | "agenda" | "tabela";
const VISTAS: { id: VistaEntrega; rotulo: string; icon: typeof BarChart3 }[] = [
  { id: "painel", rotulo: "Lista e dashboard", icon: BarChart3 },
  { id: "agenda", rotulo: "Agenda", icon: CalendarDays },
  { id: "tabela", rotulo: "Tabela", icon: Table2 },
];

function vistaDaUrl(valor: string | null): VistaEntrega {
  return valor === "agenda" || valor === "tabela" ? valor : "painel";
}

/** Entrega numa tela só: lista + dashboard, agenda da semana e a tabela completa, todas da obra do perfil. */
export default function EntregaPage() {
  const [params, setParams] = useSearchParams();
  const vista = vistaDaUrl(params.get("vista"));
  const { obra } = useObra();
  const trocar = (v: VistaEntrega) => {
    const p = new URLSearchParams(params);
    if (v === "painel") p.delete("vista"); else p.set("vista", v);
    setParams(p, { replace: true });
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <h2 className="text-2xl font-black text-slate-800 sm:text-3xl">Entrega</h2>
          {obra && <p className="text-sm text-slate-500">{obra.nmObra}</p>}
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1" role="tablist" aria-label="Vista da Entrega">
          {VISTAS.map(v => (
            <button key={v.id} type="button" role="tab" aria-selected={vista === v.id} onClick={() => trocar(v.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold transition ${vista === v.id ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
              <v.icon className="h-4 w-4" aria-hidden="true" />{v.rotulo}
            </button>
          ))}
        </div>
      </div>
      <div role="tabpanel">
        {vista === "painel" && <PainelEntrega />}
        {vista === "agenda" && <DeliveriesPage />}
        {vista === "tabela" && <ApartamentosPage />}
      </div>
    </div>
  );
}
