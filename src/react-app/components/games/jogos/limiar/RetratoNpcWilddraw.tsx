import {useId} from "react";

export type IdRetratoNpcWilddraw="mentor"|"mercador";
export const IDENTIDADES_NPC_WILDDRAW={
 mentor:{nome:"Maelor",titulo:"Guardião das Runas"},
 mercador:{nome:"Brunna",titulo:"Mestre da Oficina"},
} as const;
/** Retratos vetoriais originais do balcão de serviços: sombreamento volumétrico,
 * silhueta clara em telas pequenas e ferramentas próprias de cada profissão.
 * Não usam WebGL, rede, animação contínua ou imagens externas. */
export default function RetratoNpcWilddraw({id,size=112}:{id:IdRetratoNpcWilddraw;size?:number}){
 const u=useId().replace(/:/g,""),a=(n:string)=>u+n,url=(n:string)=>"url(#"+a(n)+")",npc=IDENTIDADES_NPC_WILDDRAW[id];
 const mentor=id==="mentor";
 return <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={npc.nome+", "+npc.titulo} focusable="false">
 <defs>
  <radialGradient id={a("fundo")} cx=".38" cy=".30" r=".83"><stop stopColor={mentor?"#566772":"#786044"}/><stop offset=".72" stopColor={mentor?"#263944":"#48392c"}/><stop offset="1" stopColor="#181d19"/></radialGradient>
  <linearGradient id={a("ouro")} x1=".1" y1=".05" x2=".92" y2=".95"><stop stopColor="#e3c58b"/><stop offset=".45" stopColor="#a98b55"/><stop offset="1" stopColor="#604d34"/></linearGradient>
  <linearGradient id={a("pele")} x1=".18" y1=".08" x2=".9" y2=".82"><stop stopColor={mentor?"#efd0a8":"#dfad7e"}/><stop offset=".58" stopColor={mentor?"#c99973":"#bd8259"}/><stop offset="1" stopColor={mentor?"#996c53":"#895339"}/></linearGradient>
  <linearGradient id={a("roupa")} x1=".05" y1=".18" x2=".84" y2=".95"><stop stopColor={mentor?"#6f8290":"#ad754a"}/><stop offset=".5" stopColor={mentor?"#48596b":"#784b32"}/><stop offset="1" stopColor={mentor?"#263745":"#4b3226"}/></linearGradient>
  <linearGradient id={a("cabelo")} x1=".17" y1=".05" x2=".93" y2=".86"><stop stopColor={mentor?"#f0ead5":"#b96d45"}/><stop offset=".4" stopColor={mentor?"#b8bcc0":"#81482f"}/><stop offset="1" stopColor={mentor?"#6f7b84":"#4c2c21"}/></linearGradient>
  <linearGradient id={a("ferro")} x1=".1" y1=".1" x2=".9" y2=".95"><stop stopColor="#d1d5c3"/><stop offset=".42" stopColor="#8f9a99"/><stop offset="1" stopColor="#48565c"/></linearGradient>
  <clipPath id={a("recorte")}><circle cx="80" cy="80" r="74"/></clipPath>
 </defs>
 <circle cx="80" cy="80" r="78" fill="#231e18" stroke={url("ouro")} strokeWidth="2.7"/>
 <g clipPath={url("recorte")}>
 <circle cx="80" cy="80" r="74" fill={url("fundo")}/>
 {mentor?<g opacity=".28" stroke="#c0b891" fill="none">
  <circle cx="80" cy="64" r="51" strokeDasharray="3 6"/><circle cx="80" cy="64" r="44" strokeWidth=".8"/>
  <path d="M20 47 25 37 30 47M132 47 137 37 142 47M29 73V62L35 65 29 68M126 62V73L132 69M74 12 80 7 86 12" strokeWidth="1.4"/>
 </g>:<g stroke="#d7af76" opacity=".24" fill="none" strokeWidth="1.4">
  <path d="M7 40H153M7 59H153M7 78H153M23 40V59M61 40V59M100 40V59M139 40V59M43 59V78M82 59V78M119 59V78"/>
  <path d="M13 94Q40 65 54 94M107 94Q126 65 147 94"/>
 </g>}
 {mentor?<g strokeLinejoin="round">
  {/* Escápulas e capuz moldam o contorno; fundo escuro realça a barba prateada. */}
  <path d="M14 158Q12 125 35 112L57 101 103 101 126 112Q151 125 148 158Z" fill={url("roupa")} stroke="#29303a" strokeWidth="2"/>
  <path d="M30 126 49 97 58 86 104 86 123 109 136 146 110 160 49 160Z" fill="#435765" stroke="#2b3b45" strokeWidth="2"/>
  <path d="M41 83Q34 43 62 21 79 7 101 21 124 39 119 84L108 103 52 103Z" fill={url("roupa")} stroke="#263640" strokeWidth="2.4"/>
  <path d="M46 78Q42 45 64 29 82 16 100 29 116 44 114 78L104 94 55 94Z" fill="#303641"/>
  <path d="M51 55Q56 32 80 30 107 31 110 56L104 85 94 112 66 112 54 89Z" fill={url("pele")} stroke="#765342" strokeWidth="1.4"/>
  <path d="M48 43Q61 26 79 30 94 23 108 44L110 55 101 44 96 54 91 42 83 49 73 40 65 49 55 53Z" fill={url("cabelo")}/>
  <path d="M52 65 43 63 44 78 55 81M108 65 117 63 116 78 105 81" fill="#bb8769" stroke="#885d4c" strokeWidth="1.3"/>
  <path d="M55 73Q62 81 64 91L79 86 96 91Q98 80 105 72L106 94 99 111 93 128 80 136 67 128 58 110 55 92Z" fill={url("cabelo")} stroke="#697278" strokeWidth="1.2"/>
  <path d="M61 86Q71 79 80 86 90 79 99 86L90 92 80 89 69 93Z" fill="#f2e9d1" stroke="#899095"/>
  <path d="M70 94Q80 98 90 93" fill="none" stroke="#674f49" strokeWidth="1.5" strokeLinecap="round"/>
  <path d="M61 63Q67 58 73 63M87 63Q93 58 99 63" fill="none" stroke="#eef0e4" strokeWidth="4.3" strokeLinecap="round"/>
  <path d="M61 69Q67 64 73 69M87 69Q93 64 99 69" fill="#f7e9d7" stroke="#654941" strokeWidth="1.1"/>
  <ellipse cx="68" cy="68.9" rx="2.4" ry="3.4" fill="#537e84"/><ellipse cx="92" cy="68.9" rx="2.4" ry="3.4" fill="#537e84"/>
  <circle cx="68.4" cy="68" r="1.2" fill="#eaf4e7"/><circle cx="92.4" cy="68" r="1.2" fill="#eaf4e7"/>
  <path d="M80 64 77 76Q80 80 84 76" fill="#af7b61" stroke="#925f4c" strokeWidth="1.2"/>
  <path d="M60 54 68 52 76 53M84 53 94 52 101 55" stroke="#9e7965" strokeWidth=".9" fill="none" opacity=".8"/>
  {/* Armação óptica e detalhes bordados em baixa escala. */}
  <circle cx="67.5" cy="70" r="8.4" fill="#a9d9d5" fillOpacity=".1" stroke={url("ouro")} strokeWidth="1.8"/>
  <circle cx="92.5" cy="70" r="8.4" fill="#a9d9d5" fillOpacity=".1" stroke={url("ouro")} strokeWidth="1.8"/>
  <path d="M76 70Q80 66 84 70M59 68 52 67M101 68 108 67" stroke="#c8b079" strokeWidth="1.5" fill="none"/>
  <path d="M66 99 71 119M75 98 80 126M85 99 83 128M94 97 88 118" stroke="#d4d7cc" strokeWidth="1.4" fill="none" opacity=".72"/>
  <path d="M35 118 58 108 63 135M125 118 102 108 97 135" stroke={url("ouro")} strokeWidth="4" fill="none"/>
  <path d="M28 132 38 140 28 148M132 132 122 140 132 148" fill="none" stroke="#d4b584" strokeWidth="1.7"/>
  {/* Tomo segurado pelas duas mãos: capa brunida, folhas e fecho de runa. */}
  <path d="M37 131 77 140 81 158 27 151Z" fill="#50342c" stroke="#2d2926" strokeWidth="2"/>
  <path d="M40 125 78 135 80 155 30 145Z" fill="#ddcda5" stroke="#a69a7b" strokeWidth="1.4"/>
  <path d="M78 135 120 124 131 147 81 155Z" fill="#e3d6b4" stroke="#a69a7b" strokeWidth="1.4"/>
  <path d="M42 131 69 140M42 136 70 145M92 139 119 131M96 145 121 137" fill="none" stroke="#8d805c" strokeWidth="1.25"/>
  <path d="M88 138 100 128 110 139 100 151Z" fill="none" stroke="#829b99" strokeWidth="1.5"/><path d="M100 130V149M90 139H108" fill="none" stroke="#829b99" strokeWidth="1.2"/>
  <path d="M26 133Q19 142 27 149L43 150 42 143 32 138Z M129 133Q140 142 132 149L117 150 118 143 128 138Z" fill={url("pele")} stroke="#98664d" strokeWidth="1.3"/>
 </g>:<g strokeLinejoin="round">
  {/* Oficina: bandana, tranças e avental com rebites. Silhueta diferente do mentor. */}
  <path d="M14 160Q20 127 42 114L62 102 98 102 120 114Q142 127 146 160Z" fill="#6a716b" stroke="#353832" strokeWidth="2"/>
  <path d="M39 117 60 106 101 106 120 117 114 160H47Z" fill={url("roupa")} stroke="#47352a" strokeWidth="2"/>
  <path d="M45 120 54 113 64 128V160H50Z M115 120 106 113 96 128V160H110Z" fill="#b58b58" stroke="#765436" strokeWidth="1.5"/>
  <path d="M53 26Q80 12 106 24 122 37 119 68L111 96 101 106 60 106 45 95 41 57Q39 39 53 26Z" fill={url("cabelo")} stroke="#573321" strokeWidth="2"/>
  <path d="M47 60Q43 51 46 43 58 32 78 30 103 31 113 51L108 81Q104 100 94 106 80 115 64 104 52 93 50 78Z" fill={url("pele")} stroke="#915c42" strokeWidth="1.3"/>
  <path d="M47 56 43 69 53 83 57 70Z M112 56 117 68 107 83 103 70Z" fill="#b47a53" stroke="#83533b" strokeWidth="1.1"/>
  <path d="M43 50Q52 25 76 25 99 22 113 43L109 51 98 42 87 45 77 37 64 44 54 53Z" fill={url("cabelo")}/>
  <path d="M43 42Q64 25 89 29 104 28 117 41L113 50Q95 36 80 40 62 39 47 52Z" fill="#627e71" stroke="#46594d" strokeWidth="1.5"/>
  <path d="M51 44Q76 29 109 42" fill="none" stroke="#a7b39f" strokeWidth="1.5"/>
  {/* Cabelos trançados, entrelaçados em mechas sobre o avental. */}
  {[-1,1].map(l=><g key={l} transform={l===-1?"translate(160 0) scale(-1 1)":undefined}>
   <path d="M112 59Q128 77 117 98L126 128 112 141 103 126 108 102 103 78Z" fill={url("cabelo")} stroke="#5e3a29" strokeWidth="1.4"/>
   {[85,96,107,118,129].map((y,i)=><path key={y} d={"M"+(108+i%2*3)+" "+(y-6)+"Q"+(126-i%2*4)+" "+y+" 113 "+(y+6)+"Q104 "+y+" "+(108+i%2*3)+" "+(y-6)+"Z"} fill={i%2?"#96583b":"#b3724b"} stroke="#68402c" strokeWidth=".9"/>)}
   <path d="M106 132 121 131 119 138 111 142Z" fill="#897247" stroke="#d0aa78" strokeWidth="1.3"/>
  </g>)}
  <path d="M59 60Q68 56 75 61M85 61Q92 56 101 60" fill="none" stroke="#65412e" strokeWidth="3" strokeLinecap="round"/>
  <path d="M59 69Q67 63 75 69M85 69Q93 63 101 69" fill="#f4dfce" stroke="#674632" strokeWidth="1.2"/>
  <ellipse cx="68" cy="68.5" rx="3" ry="4" fill="#706e42"/><ellipse cx="92" cy="68.5" rx="3" ry="4" fill="#706e42"/>
  <circle cx="68.6" cy="67.4" r="1.3" fill="#fff3d8"/><circle cx="92.6" cy="67.4" r="1.3" fill="#fff3d8"/>
  <path d="M79 65 76 78Q81 82 85 77" fill="#b27755" stroke="#98593e" strokeWidth="1.3"/>
  <ellipse cx="64" cy="81" rx="7.3" ry="4" fill="#b96f5a" opacity=".34"/><ellipse cx="97" cy="81" rx="7.3" ry="4" fill="#b96f5a" opacity=".34"/>
  <path d="M71 89Q81 94 90 88 84 97 76 94Z" fill="#814938"/><path d="M74 90Q81 91 87 90" stroke="#e1bb96" strokeWidth="1.3"/>
  <path d="M62 105 80 119 99 105 95 123 80 130 65 123Z" fill="#769087" stroke="#475e57" strokeWidth="1.5"/>
  <rect x="58" y="130" width="44" height="25" rx="5" fill="#765238" stroke="#b28a55" strokeWidth="1.5"/>
  <path d="M60 136 80 142 100 136" fill="none" stroke="#d2ac76" strokeWidth="1.4" strokeDasharray="2 2"/>
  {[57,102].map(x=><g key={x}><circle cx={x} cy="119" r="3.9" fill={url("ouro")} stroke="#5b4c34"/><circle cx={x} cy="118" r="1.2" fill="#f0d49b"/></g>)}
  {/* Martelo e bolsa de materiais, sobrepostos às mãos. */}
  <g transform="translate(26 115) rotate(-25)">
   <path d="M-3 -23H3V31H-3Z" fill="#9b6b41" stroke="#5b3f2b" strokeWidth="1.4"/>
   <path d="M-17 -27 -10 -35 7 -35 15 -30 15 -18 -10 -17 -17 -21Z" fill={url("ferro")} stroke="#485052" strokeWidth="1.5"/>
   <path d="M-14 -26 10 -26M-10 -32 7 -32" stroke="#e0dfc8" strokeWidth="1.5"/>
   <path d="M-5 8Q7 6 7 16L2 23 -7 20 -9 13Z" fill={url("pele")} stroke="#906044" strokeWidth="1.3"/>
  </g>
  <path d="M112 124 127 126 138 145 129 158 111 155 103 144Z" fill="#9c7a4c" stroke="#6b5138" strokeWidth="1.7"/>
  <path d="M108 130 133 134M112 126 120 132 127 126" fill="none" stroke="#dbbd84" strokeWidth="2.4" strokeLinecap="round"/>
  <path d="M112 122 117 109 123 121M122 123 132 113 137 125" fill="none" stroke="#a7b1a2" strokeWidth="4"/>
  <path d="M118 137Q132 134 133 144L126 149 116 146Z" fill={url("pele")} stroke="#8e6044" strokeWidth="1.1"/>
 </g>}
 </g>
 <circle cx="80" cy="80" r="74.5" fill="none" stroke="#e0c087" strokeOpacity=".8" strokeWidth="1.3"/>
 {[-1,1].map(l=><path key={l} d={"M"+(80+l*71)+" 76 L"+(80+l*75)+" 80 "+(80+l*71)+" 84 "+(80+l*67)+" 80Z"} fill={url("ouro")}/>)}
 </svg>;
}
