import { useId } from 'react';

type Faixa = 'planta' | 'manual' | 'codigo' | 'dados' | 'agenda' | 'radio';

const WALNUT = '#b5865d';
const OFFICE = '#263c40';
const GLASS = '#78bdbc';

const bancadas = [
  { x: 468, y: 370, area: 'manual', acento: '#c3a7d8' },
  { x: 828, y: 362, area: 'codigo', largura: 148 },
  { x: 300, y: 434, area: 'planta', acento: '#d6cf81' },
  { x: 912, y: 442, area: 'dados', acento: '#92cbb8' },
  { x: 996, y: 522, area: 'agenda', acento: '#a3afdb' },
  { x: 588, y: 570, area: 'radio', largura: 170, acento: '#e2b877' },
] satisfies { x: number; y: number; area: Faixa; largura?: number; acento?: string }[];

/** Frente das bancadas sobre os sprites, para que os integrantes fiquem atrás da mesa. */
export function BancadasFrente() {
  return <svg className="ce-bancadas-frente" width="1200" height="800" viewBox="0 0 1200 800" aria-hidden="true" focusable="false">
    {bancadas.map(({x, y, largura = 125, area}) => {
      const metade = largura / 2;
      return <g key={area} transform={`translate(${x} ${y})`}>
        <path d={`M${-metade} 0 L10 28 ${metade} 5v10L10 39 ${-metade} 10Z`} fill="#825c40" />
        <path d={`M${-metade} 0 L-8 9 ${metade} 5 10 28Z`} fill={WALNUT} />
        <path d={`M${-metade} 0 L10 28 ${metade} 5`} fill="none" stroke="#d0a67b" strokeWidth="2" />
      </g>;
    })}
  </svg>;
}

function Mesa({ x, y, area, largura = 125, acento = GLASS }: {
  x: number;
  y: number;
  area: Faixa;
  largura?: number;
  acento?: string;
}) {
  const metade = largura / 2;
  const duplo = area === 'radio' || area === 'codigo';
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="22" rx={metade + 22} ry="24" fill="#392d24" opacity=".13" />
      <path d={`M${-metade + 12} 6v29m${largura - 24} -10v22 M10 21v23`} stroke={OFFICE} strokeWidth="7" strokeLinecap="round" />
      <path d={`M${-metade} 0 L10 28 ${metade} 5v10L10 39 ${-metade} 10Z`} fill="#825c40" />
      {area === 'radio' && <>
        <path d="M28 22 78 1 116 17 63 41v12l53-24V17M63 41 28 29Z" fill="#825c40" />
        <path d="M28 22 78 1 116 17 63 41Z" fill={WALNUT} stroke="#d1a77a" />
        <path d="M67 49v20m44-43v21" stroke={OFFICE} strokeWidth="6" />
      </>}
      <path d={`M${-metade} 0 -8 -24 ${metade} 5 10 28Z`} fill={WALNUT} stroke="#d0a67b" strokeWidth="2" />
      <g transform="translate(-28 -5)">
        <path d="M19-11v12l-9 4h26l-8-4v-12Z" fill={OFFICE} />
        <rect y="-30" width="47" height="24" rx="3" fill={OFFICE} stroke="#587476" />
        <rect x="4" y="-26" width="39" height="16" rx="1" fill="#142831" />
        <path d="M9-22h17m-17 4h26m-26 4h12" stroke={acento} strokeWidth="1.6" strokeLinecap="round" />
      </g>
      {duplo && <g transform="translate(18 0)">
        <path d="M16-11v11l-7 4h22l-7-4v-11Z" fill={OFFICE} />
        <rect y="-31" width="41" height="23" rx="3" fill={OFFICE} stroke="#587476" />
        <path d="M6-25h15m-15 5h26m-26 5h13" stroke={acento} strokeWidth="1.6" strokeLinecap="round" />
      </g>}
      {area === 'planta' && <g>
        <path d="M13 13 28 7l21 7-16 6Z" fill="#ebdfc9" />
        <path d="M26 4l17 6m-23-2 20 6" stroke="#f8eddb" strokeWidth="5" strokeLinecap="round" />
        <rect x="-46" y="-1" width="10" height="7" rx="2" fill="#f0ba54" />
      </g>}
      {area === 'manual' && <g>
        <path d="M21 5l16-5 16 7-15 6Z" fill="#8a73a7" stroke="#f5e3d0" strokeWidth="2" />
        <circle cx="-42" cy="1" r="5" fill="#f0ddd2" />
        <circle cx="-42" cy="0" r="3" fill="#895c42" />
      </g>}
      {(area === 'dados' || area === 'agenda') && <g transform="translate(31 7)">
        <path d="M-7 0 10-6 26 0 9 7Z" fill="#dce5d5" />
        <path d="M1 0l10-3m-5 5 10-3m-6 5 11-3" stroke={OFFICE} />
      </g>}
      {area === 'codigo' && <g transform="translate(50 9)">
        <path d="M-10-5h20v9h-20Z" fill={OFFICE} />
        <path d="M-6-1h2m2 0h2" stroke="#8cd795" strokeWidth="2" />
      </g>}
      {area === 'radio' && <g transform="translate(75 21)">
        <rect x="-6" width="12" height="14" rx="2" fill={OFFICE} />
        <path d="M3 0v-10m-6 13h5" stroke={OFFICE} strokeWidth="2" strokeLinecap="round" />
        <path d="M-2 6h4m-4 3h4" stroke="#bccabd" />
      </g>}
    </g>
  );
}

function Vaso({ x, y, escala = 1 }: { x: number; y: number; escala?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <ellipse cx="3" cy="8" rx="17" ry="7" fill="#2c291f" opacity=".18" />
      <path d="M-13-5-9 10Q0 15 9 10L13-5Z" fill="#aa7058" />
      <ellipse cy="-5" rx="13" ry="5" fill="#d4a081" />
      <path d="M0-4Q-7-21-22-24q0 14 22 20ZM0-4Q4-26 21-32q-1 17-21 28ZM0-5Q-13-29-2-39 7-28 0-5Z" fill="#467866" stroke="#325b51" />
      <path d="M0-5 8-22m-8 17-10-12m10 12-2-22" stroke="#9bbb8b" strokeLinecap="round" />
    </g>
  );
}

function Etiqueta({ x, y, largura, children }: { x: number; y: number; largura: number; children: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={largura} height="28" rx="5" fill="#172e35" stroke="#4f6d6b" />
      <circle cx="12" cy="14" r="2" fill="#e6b66f" />
      <text x="22" y="18.5" fill="#f4e8d5" fontSize="12" fontWeight="700">{children}</text>
    </g>
  );
}

export function EscritorioFundo({ className }: { className?: string }) {
  const id = useId();
  const piso = `${id}-piso`;
  const parede = `${id}-parede`;
  const vidro = `${id}-vidro`;
  const areaPiso = `${id}-area`;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className ?? 'block h-full w-full'}
      viewBox="0 0 1200 800"
      xmlns="http://www.w3.org/2000/svg"
      fontFamily="system-ui, sans-serif"
    >
      <defs>
        <linearGradient id={piso} x1="0" x2=".8" y1="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#e5c49b" /><stop offset="1" stopColor="#ba8d64" />
        </linearGradient>
        <linearGradient id={parede} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#354f53" /><stop offset="1" stopColor="#58716e" />
        </linearGradient>
        <linearGradient id={vidro} x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#d2e9d6" /><stop offset=".55" stopColor="#98c4b4" /><stop offset="1" stopColor="#72a1a1" />
        </linearGradient>
        <clipPath id={areaPiso}><path d="M76 384 595 138 1165 459 645 741Z" /></clipPath>
      </defs>
      <path d="m50 421 556-260 573 330-530 289Z" fill="#183e43" opacity=".17" />
      <path d="M76 384 645 741v29L76 410Z" fill="#283f42" />
      <path d="M645 741 1165 459v28L645 770Z" fill="#203436" />
      <path d="M76 384 595 138 1165 459 645 741Z" fill={`url(#${piso})`} />
      <g clipPath={`url(#${areaPiso})`} stroke="#765338" opacity=".18" strokeWidth="1.4">
        {Array.from({ length: 30 }, (_, i) => (
          <path key={i} d={`M${-309 + i * 42} ${475 + i * 2} l660 -327 M${-194 + i * 35} ${437 + i * 21} l19 12`} />
        ))}
        <path d="M157 268 392 193l240 210-226 115Z" fill="#fff7d9" opacity=".76" stroke="none" />
        <path d="M205 320 467 489m-206-198 258 174m-191-205 231 169" stroke="#785c41" strokeWidth="5" />
      </g>
      {/* Duas paredes de fundo, com nervuras do contêiner e a frente inteiramente cortada. */}
      <path d="M76 384V251L595 6v132Z" fill={`url(#${parede})`} stroke={OFFICE} strokeWidth="5" />
      <path d="M595 6 1165 327v132L595 138Z" fill={`url(#${parede})`} stroke={OFFICE} strokeWidth="5" />
      <path d="M76 250 595 6 1165 326" fill="none" stroke="#78948b" strokeWidth="7" strokeLinejoin="round" />
      <g stroke="#26474c" opacity=".42" strokeWidth="2.6">
        {Array.from({ length: 28 }, (_, i) => (
          <path key={i} d={`M${88 + i * 18} ${247 - i * 8.43}v127 M${615 + i * 19.5} ${20 + i * 11}v127`} />
        ))}
      </g>
      <path d="M120 268 395 138v78L120 346Z" fill={`url(#${vidro})`} stroke="#29464a" strokeWidth="9" />
      <path d="M125 308 391 183m-207 56v76m70-108v76m73-110v76" fill="none" stroke="#4f7372" strokeWidth="4" />
      <path d="m135 268 57-27-57 85zm92-42 30-14-42 75-29 14z" fill="#f6f6dd" opacity=".48" />
      <path d="M418 142 529 89v64l-111 54Z" fill="#e4dfcb" stroke="#2b4649" strokeWidth="5" />
      <path d="M434 147v37l77-37v-38Zm7 20 50-24m-50 17 41-19" fill="none" stroke="#678e83" strokeWidth="2" />
      <path d="M701 94 902 208v89L701 182Z" fill="#294247" stroke="#2b3a36" strokeWidth="5" />
      <path d="M708 103 894 209v77L708 180Z" fill="#ded7bd" />
      <g transform="matrix(1 .565 0 1 721 109)">
        <text y="14" fontSize="13" fontWeight="750" fill={OFFICE}>KANBAN</text>
        <path d="M0 20h160M48 25v40m55-40v40" stroke="#9b9f90" strokeWidth="2" />
        <path d="M7 30h28v12H7Zm0 17h20v11H7Z" fill="#d1a459" />
        <path d="M57 30h33v14H57Zm0 18h20v11H57Z" fill="#8abbaf" />
        <path d="M112 32h33v13h-33Z" fill="#a1bc79" />
      </g>
      <path d="m991 267 132 76v43l-132-76Z" fill={`url(#${vidro})`} stroke="#29464a" strokeWidth="6" />
      <path d="m1035 294 0 42m44-17v43" stroke="#4f7372" strokeWidth="4" />
      <path d="M77 384 645 741l89-48m123-66 308-168" fill="none" stroke="#526864" strokeWidth="6" strokeLinejoin="round" />
      <path d="m731 698 127-69v26l-127 71Z" fill="#a9a690" stroke="#6a776e" strokeWidth="2" />

      <Vaso x={156} y={389} escala={1.15} />
      <Vaso x={395} y={278} escala={0.96} />
      <Vaso x={772} y={277} escala={1.2} />
      <Vaso x={1091} y={436} />
      <Vaso x={253} y={486} escala={0.85} />
      <Vaso x={912} y={563} escala={1.05} />

      {/* Mesa oval, quatro banquetas e miolo livre para circulação. */}
      <g transform="translate(605 271)">
        <ellipse cy="22" rx="107" ry="45" fill="#44382f" opacity=".19" />
        {[[-73, -30], [57, -43], [-64, 42], [76, 43]].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M-11 0v13m22-13v13" stroke={OFFICE} strokeWidth="4" />
            <ellipse rx="17" ry="8" fill="#677b6d" />
          </g>
        ))}
        <path d="M-53 9v21m105-21v21" stroke={OFFICE} strokeWidth="7" />
        <ellipse cy="6" rx="87" ry="31" fill="#795743" />
        <ellipse cy="-1" rx="87" ry="30" fill={WALNUT} stroke="#cda777" strokeWidth="2" />
        <path d="m-32-4 20-7 26 8-20 8z" fill="#e7d2ae" />
        <path d="m-24-4 13-4 16 5-12 5z" fill="none" stroke="#688b79" />
        <Vaso x={32} y={-4} escala={0.45} />
      </g>

      {/* Âncoras dos integrantes: Lívia 25/51; Helena 39/43; Bento 69/42;
          Tomás 76/52; Clara 83/62; Rodolfo 49/68. Origens das bancadas ficam 26 px abaixo. */}
      {bancadas.map(({ area, ...mesa }) => <g key={area}>
        {area === 'dados' && <path d="m929 457 37 15-13 5-38-16z" fill={WALNUT} stroke="#d0a67b" strokeWidth="2" />}
        <Mesa area={area} {...mesa} />
      </g>)}

      <g className="hidden sm:block">
        <Etiqueta x={137} y={226} largura={172}>Estúdio &amp; Arquitetura</Etiqueta>
        <Etiqueta x={525} y={185} largura={142}>Mesa de reunião</Etiqueta>
        <Etiqueta x={934} y={353} largura={182}>Engenharia &amp; Execução</Etiqueta>
        <Etiqueta x={516} y={668} largura={152}>Posto de Comando</Etiqueta>
      </g>
    </svg>
  );
}

export default EscritorioFundo;
