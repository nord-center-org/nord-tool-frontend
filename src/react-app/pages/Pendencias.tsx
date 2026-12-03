import { AlertTriangle, Building2, HardHat } from "lucide-react";
import { useSearchParams } from "react-router";

import PendenciasCanteiro from "@/react-app/components/pendencias/PendenciasCanteiro";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useObra } from "@/react-app/hooks/useObra";
import { podeAcessar } from "@/react-app/utils/sessao";

type Aba = "apartamentos" | "canteiro";
const ABAS: { id: Aba; rotulo: string; icone: typeof Building2 }[] = [
  { id: "apartamentos", rotulo: "Apartamentos", icone: Building2 },
  { id: "canteiro", rotulo: "Canteiro", icone: HardHat },
];

/** Mapeamento de pendências: subaba A (apartamentos, atividades da Escadinha) e subaba B (canteiro). */
export default function PendenciasPage() {
  const { usuario } = useAuth();
  const { obra, idObra } = useObra();
  const [params, setParams] = useSearchParams();
  const aba: Aba = params.get("aba") === "apartamentos" ? "apartamentos" : "canteiro";
  const podeEditar = podeAcessar(usuario?.permissoes, "MAPEAMENTOS", "ESCRITA");
  return (
    <div className="mx-auto">
      <CabecalhoPagina icone={AlertTriangle} titulo="Mapeamento de pendências" subtitulo={obra ? `Obra ${obra.nmObra}` : "Escolha a obra no perfil"} />
      <div role="tablist" aria-label="Subabas" className="mb-5 inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
        {ABAS.map(({ id, rotulo, icone: Icone }) => (
          <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => setParams({ aba: id }, { replace: true })}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${aba === id ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
            <Icone className="h-4 w-4" /> {rotulo}
          </button>
        ))}
      </div>
      {aba === "canteiro"
        ? <PendenciasCanteiro podeEditar={podeEditar} idObra={idObra} nomeObra={obra?.nmObra ?? null} />
        : <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">As pendências por apartamento, com as atividades da Escadinha, chegam na próxima entrega.</p>}
    </div>
  );
}
