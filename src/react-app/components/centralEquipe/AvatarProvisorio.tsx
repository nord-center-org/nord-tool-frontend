import { useId } from "react";
import type { IntegranteCentral } from "@/react-app/services/CentralEquipeService";
import type { Estado } from "@/react-app/utils/centralEquipe/cenas";

type Retrato = { pele: string; sombra: string; cabelo: string; roupa: string; capacete: string; longo?: boolean; oculos?: boolean; barba?: boolean };

const retratos: ReadonlyMap<string, Retrato> = new Map([
  ["rodolfo", { pele: "#ebb280", sombra: "#aa644b", cabelo: "#38303c", roupa: "#233a55", capacete: "#eeb248", barba: true }],
  ["livia-guedes", { pele: "#e7a47d", sombra: "#a75b49", cabelo: "#6a3628", roupa: "#7452a2", capacete: "#edf4ff", longo: true }],
  ["helena-cifra", { pele: "#d6936b", sombra: "#96503c", cabelo: "#292142", roupa: "#a52c7a", capacete: "#f4cc54", oculos: true, longo: true }],
  ["bento-vilar", { pele: "#edb184", sombra: "#ac6451", cabelo: "#543325", roupa: "#326ba8", capacete: "#e9f2ff", barba: true }],
  ["tomas-nogueira", { pele: "#a76746", sombra: "#693b31", cabelo: "#292c33", roupa: "#354859", capacete: "#f4c84e", oculos: true }],
  ["clara-sampaio", { pele: "#efbd9d", sombra: "#ad6e58", cabelo: "#4e2f24", roupa: "#247b79", capacete: "#e7f5ed", longo: true }],
]);
const padrao: Retrato = { pele: "#ce9977", sombra: "#8c594b", cabelo: "#393540", roupa: "#42647f", capacete: "#f0c747" };

/** Ilustração vetorial local, não é o arquivo oficial de nenhum integrante. */
export default function AvatarProvisorio({ integrante, estado, animar, concluiu, espelhar = false }: {
  integrante: IntegranteCentral; estado: Estado; animar: boolean; concluiu?: boolean; espelhar?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const p = retratos.get(integrante.slug) ?? padrao;
  const pose = concluiu ? "CONCLUIDO" : estado === "TRABALHANDO" ? "TRABALHANDO" : "ANALISANDO";
  const focal = (parte: string) => `url(#${id}-${parte})`;

  return (
    <span aria-hidden="true" className="ce-avatar" data-pose={pose} data-anima={animar}>
      <svg className="ce-boneco" viewBox="0 0 104 104" focusable="false"
        style={espelhar ? { transform: "scaleX(-1)" } : undefined}>
        <defs>
          <linearGradient id={`${id}-pele`} x1="20%" y1="12%" x2="90%" y2="100%">
            <stop stopColor={p.pele} /><stop offset="1" stopColor={p.sombra} />
          </linearGradient>
          <linearGradient id={`${id}-colete`} x1="28%" y1="0%" x2="83%" y2="100%">
            <stop stopColor="#ffbb48" /><stop offset=".48" stopColor="#ff8731" /><stop offset="1" stopColor="#c64a22" />
          </linearGradient>
          <linearGradient id={`${id}-casco`} x1="31%" y1="0%" x2="76%" y2="100%">
            <stop stopColor="#fffbe9" /><stop offset=".44" stopColor={p.capacete} /><stop offset="1" stopColor="#a5783e" />
          </linearGradient>
        </defs>
        <ellipse cx="52" cy="94" rx="38" ry="8" fill="#192332" opacity=".24" />
        <path d="M27 67Q52 61 77 67L80 87Q77 95 53 96Q29 95 24 89Z" fill="#26384a" />
        <path d="M37 82L46 84L44 96L33 96ZM58 84L68 82L73 94L62 96Z" fill="#364557" />
        <path d="M29 96Q35 91 45 95L45 100L28 100ZM61 95Q70 91 77 95L79 99L60 100Z" fill="#243042" />
        <path d="M24 76Q30 58 45 55H61Q79 59 83 75L76 88Q54 97 28 87Z" fill={p.roupa} stroke="#253246" strokeWidth="1.4" />
        <path d="M34 62L45 56L51 67L59 57L71 63L75 88Q53 95 30 87Z" fill={focal("colete")} stroke="#743018" strokeWidth="1.15" />
        <path d="M42 62L34 85M63 62L70 85M33 80Q52 87 72 80" fill="none" stroke="#e9fc78" strokeWidth="3.9" />
        <path d="M42 62L34 85M63 62L70 85M33 80Q52 87 72 80" fill="none" stroke="#fffad4" strokeWidth="1.4" />
        <path d="M52 68V89" stroke="#603629" strokeWidth="1.25" opacity=".65" />
        <path d="M43 55V61Q52 70 61 60V54Z" fill={focal("pele")} />
        <g className="ce-boneco-cabeca">
          {p.longo && <path d="M31 29Q30 38 29 49L26 62Q30 69 43 64L44 42L64 40L69 63Q79 60 78 52L73 27Z" fill={p.cabelo} />}
          <ellipse cx="31" cy="43" rx="6" ry="7" fill={p.sombra} />
          <ellipse cx="73" cy="43" rx="6" ry="7" fill={p.sombra} />
          <path d="M32 27Q47 16 70 26L72 44Q71 58 58 63Q51 67 39 59Q29 52 30 38Z" fill={focal("pele")} stroke={p.sombra} strokeWidth="1.1" />
          <path d="M30 39L33 30Q42 35 47 27Q58 31 67 29L71 39L73 28Q58 16 36 22L29 32Z" fill={p.cabelo} />
          <path d="M40 38Q43 36 46 37M59 37Q62 35 65 37" stroke={p.cabelo} strokeWidth="1.65" fill="none" strokeLinecap="round" />
          <ellipse cx="44" cy="43" rx="2.3" ry="3.1" fill="#262136" />
          <ellipse cx="62" cy="42.5" rx="2.3" ry="3.1" fill="#262136" />
          <circle cx="44.7" cy="42" r=".8" fill="white" /><circle cx="62.7" cy="41.6" r=".8" fill="white" />
          <path d="M53 43L52 49L55 49" stroke={p.sombra} strokeWidth="1.3" strokeLinecap="round" fill="none" />
          {p.barba && <path d="M36 51Q45 57 51 53Q60 56 68 50Q65 61 56 64Q42 65 36 51Z" fill={p.cabelo} opacity=".72" />}
          <path d="M48 54Q54 57 58 53" stroke={p.barba ? "#f5c3ac" : "#733942"} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          {p.oculos && <path d="M36 40H48L49 45Q48 49 42 49Q36 48 36 40ZM56 40H68Q68 48 62 48Q56 48 56 40ZM49 42H56" stroke="#252c42" strokeWidth="1.6" fill="none" />}
          <path d="M27 25Q28 11 40 9Q45 4 55 6Q70 6 74 23L71 30Q48 34 28 30Z" fill={focal("casco")} stroke="#80542d" strokeWidth="1.2" />
          <path d="M42 11Q48 7 56 9L61 23L47 24Z" fill="#fff6cb" opacity=".65" />
          <path d="M23 26Q41 24 57 24Q73 23 80 27L80 30Q53 37 26 32Z" fill={p.capacete} stroke="#80542d" strokeWidth="1.25" />
          <path d="M27 27Q49 25 63 25" stroke="#fff8cb" strokeWidth="1.7" strokeLinecap="round" />
        </g>
        <g className="ce-boneco-teclado">
          <path d="M34 86L61 82L74 89L45 94Z" fill="#d8e4e9" stroke="#344a55" strokeWidth="1.05" />
          <path d="M43 86L62 84M47 89L65 86M50 91L68 88" stroke="#6d8290" strokeWidth="1.15" strokeDasharray="2 1" />
        </g>
        <g className="ce-boneco-braco ce-boneco-braco-a">
          <path d="M26 69Q18 77 30 85L41 89L45 84L35 77L35 71Z" fill={p.roupa} stroke="#26384b" strokeWidth="1.3" />
          <path d="M39 83Q46 81 49 87Q47 91 42 90L39 89Z" fill={focal("pele")} />
        </g>
        <g className="ce-boneco-braco ce-boneco-braco-b">
          <path d="M75 69Q87 74 77 83L65 88L61 83L70 77L69 70Z" fill={p.roupa} stroke="#26384b" strokeWidth="1.3" />
          <path d="M66 83Q59 81 57 86Q58 91 64 90L68 87Z" fill={focal("pele")} />
        </g>
        <g className="ce-boneco-concluido">
          <path d="M75 69L80 58L78 54L82 48L88 50L91 56L85 63L83 75L76 78Z" fill={p.roupa} stroke="#26384b" strokeWidth="1.3" />
          <path d="M78 54L77 49L81 44L88 45L91 50L89 55L83 58Z" fill={focal("pele")} />
          <path d="M82 46L83 51M86 46L87 51" stroke={p.sombra} strokeWidth="1.05" strokeLinecap="round" />
          <path d="M89 23L92 30L101 31L94 36L96 44L89 39L82 44L84 36L78 31L86 30Z" fill="#fce565" stroke="#af732b" />
        </g>
        <g className="ce-boneco-analise">
          <path d="M75 70L78 75L72 82L61 73L56 63L60 59L67 69Z" fill={p.roupa} stroke="#26384b" strokeWidth="1.3" />
          <path d="M55 64L53 61Q55 56 60 55L65 58L61 64Z" fill={focal("pele")} />
        </g>
      </svg>
    </span>
  );
}
