import { X } from "lucide-react";

import { useAuth } from "@/react-app/hooks/useAuth";
import { invocadorExe } from "@/react-app/utils/appExe";
import { dataEm, horaEm, lerLugares, LUGARES } from "@/react-app/utils/widgets";
import { Monitores, useAgora } from "./FerramentaWidgets";

/** A janelinha dos widgets na área de trabalho (SPEC-40 E047, parte 3): a própria janela é a alça para arrastar. */
export default function WidgetsMesa() {
  const { usuario } = useAuth();
  const agora = useAgora();
  const lugares = typeof localStorage !== "undefined" ? lerLugares(localStorage, usuario?.id ?? 0).slice(0, 2) : [];
  const exe = invocadorExe();
  return (
    <div data-tauri-drag-region className="flex h-screen cursor-move select-none flex-col gap-2 overflow-hidden bg-white p-3 text-slate-800">
      <div data-tauri-drag-region className="flex items-start gap-2">
        <div data-tauri-drag-region className="mr-auto">
          <p data-tauri-drag-region className="text-3xl font-bold leading-none">{horaEm(undefined, agora)}</p>
          <p data-tauri-drag-region className="text-[11px] capitalize text-slate-500">{dataEm(undefined, agora)}</p>
        </div>
        {exe && <button type="button" aria-label="Tirar da área de trabalho" className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700" onClick={() => void exe("mesa_mostrar", { ligar: false })}><X className="h-4 w-4" /></button>}
      </div>
      {lugares.length > 0 && (
        <ul data-tauri-drag-region className="flex gap-3 text-[11px] text-slate-600">
          {lugares.map(f => <li key={f} data-tauri-drag-region><b className="text-slate-800">{horaEm(f, agora)}</b> {LUGARES.find(l => l.fuso === f)?.nome}</li>)}
        </ul>
      )}
      <Monitores compacto />
    </div>
  );
}
