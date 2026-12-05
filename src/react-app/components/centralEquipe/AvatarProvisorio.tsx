import { HardHat } from "lucide-react";
import { iniciais, type Estado } from "@/react-app/utils/centralEquipe/cenas";
import type { IntegranteCentral } from "@/react-app/services/CentralEquipeService";
import type { CSSProperties } from "react";

export default function AvatarProvisorio({ integrante, estado, animar, classe = "", concluiu }: {
  integrante: IntegranteCentral; estado: Estado; animar: boolean; classe?: string; concluiu?: boolean;
}) {
  const cor = /^#[\da-f]{6}$/i.test(integrante.cor) ? integrante.cor : "#334155";
  return (
    <span aria-hidden="true" className={`ce-avatar ${classe}`} data-estado={estado} data-anima={animar}
      style={{ "--ce-cor": cor } as CSSProperties}>
      <span className="ce-avatar-corpo">
        <HardHat className="ce-capacete" />
        <b>{iniciais(integrante)}</b>
      </span>
      <span className="ce-avatar-sinal">{estado === "ANALISANDO" ? "…" : concluiu ? "✓" : estado === "INTERAGINDO" ? "✦" : "•••"}</span>
    </span>
  );
}
