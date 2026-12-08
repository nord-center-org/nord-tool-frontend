import { useState } from "react";
import AvatarProvisorio from "./AvatarProvisorio";
import type { IntegranteCentral } from "@/react-app/services/CentralEquipeService";
import { nomeArquivoDoAvatar, poseDoAvatar, type Estado, type PoseAvatar } from "@/react-app/utils/centralEquipe/cenas";

type Disponibilidade = Readonly<{ poster: boolean; estados: readonly PoseAvatar[] }>;

// Artes da Lívia fornecidas para a Central. Apenas o estado visível é baixado.
const poses: readonly PoseAvatar[] = ["TRABALHANDO", "ANALISANDO", "CONCLUIDO"];
const arquivosAprovados: ReadonlyMap<string, Disponibilidade> = new Map([
  "rodolfo", "livia-guedes", "helena-cifra", "bento-vilar", "tomas-nogueira", "clara-sampaio",
].map(slug => [slug, { poster: true, estados: poses }]));

export default function TeamCharacterSprite({ integrante, estado, animar, concluiu, espelhar = false }: {
  integrante: IntegranteCentral; estado: Estado; animar: boolean; concluiu?: boolean; espelhar?: boolean;
}) {
  const [falhas, setFalhas] = useState<ReadonlySet<string>>(() => new Set());
  const pose = poseDoAvatar(estado, concluiu);
  const arquivos = arquivosAprovados.get(integrante.slug);
  const poster = arquivos?.poster ? nomeArquivoDoAvatar(integrante.slug) : null;
  const ativo = animar && arquivos?.estados.includes(pose) ? nomeArquivoDoAvatar(integrante.slug, pose) : null;
  const nome = [ativo, poster].find(arquivo => arquivo && !falhas.has(arquivo));

  if (nome) {
    return (
      <span aria-hidden="true" className="ce-avatar" data-espelhar={espelhar} data-pose={pose} data-anima={animar && nome === ativo}>
        <img key={nome} className="ce-boneco ce-boneco-oficial" src={`${import.meta.env.BASE_URL}assets/team/${nome}${integrante.slug === "clara-sampaio" ? "?revisao=clara-ruiva" : ""}`}
          width={256} height={256} decoding="async" alt=""
          onError={() => setFalhas(anteriores => new Set([...anteriores, nome]))} />
      </span>
    );
  }
  return <AvatarProvisorio integrante={integrante} estado={estado} animar={animar} concluiu={concluiu} espelhar={espelhar} />;
}
