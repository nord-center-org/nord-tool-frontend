import {useId} from "react";
const IDs=["ficha-mensal","ficha-sazonal","cosmetico-insignia-mensal","cosmetico-lacre-sazonal"] as const;
export type IdArteFichaEventoWilddraw=typeof IDs[number];
export const temArteFichaEventoWilddraw=(id:unknown):id is IdArteFichaEventoWilddraw=>IDs.includes(id as IdArteFichaEventoWilddraw);
const TITULOS:Record<IdArteFichaEventoWilddraw,string>={
 "ficha-mensal":"Ficha de vigília",
 "ficha-sazonal":"Ficha de festival",
 "cosmetico-insignia-mensal":"Insígnia da Vigília",
 "cosmetico-lacre-sazonal":"Lacre do Festival",
};
/** Medalhões de evento não são moeda comum nem diamante. Marcas de edição
 * acompanham somente calendários válidos, sem inventar evento ou recompensa. */
export default function ArteFichasEventoWilddraw({id,size=64,edicao}:{id:string;size?:number;edicao?:string}){
 const u=useId().replace(/[^a-zA-Z0-9_-]/g,""),g=(n:string)=>u+n,url=(n:string)=>"url(#"+g(n)+")";
 if(!temArteFichaEventoWilddraw(id))return null;
 const mes=/^mensal-\d{4}-(0[1-9]|1[0-2])$/.exec(edicao??"")?.[1];
 const festa=/^festival-(junino|aboboras|lanternas)-\d{4}$/.exec(edicao??"")?.[1];
 const mensal=id==="ficha-mensal"||id==="cosmetico-insignia-mensal";
 const nome=TITULOS[id]+(id==="ficha-mensal"&&mes?" · mês "+mes:(id==="ficha-sazonal"||id==="cosmetico-lacre-sazonal")&&festa?" · "+(festa==="junino"?"Fogueiras":festa==="aboboras"?"Abóboras":"Lanternas"):"");
 return <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={nome} focusable="false">
 <defs>
  <linearGradient id={g("metal")} x1=".12" y1=".05" x2=".9" y2=".94"><stop stopColor={mensal?"#ecf1e9":"#ffe1a0"}/><stop offset=".46" stopColor={mensal?"#a8bdca":"#c49750"}/><stop offset="1" stopColor={mensal?"#60788e":"#795731"}/></linearGradient>
  <radialGradient id={g("fundo")} cx=".34" cy=".23" r=".80"><stop stopColor={mensal?"#466a86":"#986f40"}/><stop offset=".77" stopColor={mensal?"#263f59":"#684b32"}/><stop offset="1" stopColor={mensal?"#182b3e":"#48362b"}/></radialGradient>
  <linearGradient id={g("gema")} x1=".12" y1=".08" x2=".86" y2=".92"><stop stopColor={mensal?"#e0f3ed":"#ffe0a1"}/><stop offset=".4" stopColor={mensal?"#97cfe2":"#e5a65d"}/><stop offset="1" stopColor={mensal?"#477aab":"#b46240"}/></linearGradient>
 </defs>
 {id==="ficha-mensal"&&<g strokeLinejoin="round">
  <path d="M32 3 50 8 60 24 59 43 45 58 26 61 9 51 3 32 10 13Z" fill="#3c5266" stroke="#1b2a3c" strokeWidth="2.3" transform="translate(0 1.8)"/>
  <path d="M32 3 50 8 60 24 59 43 45 58 26 61 9 51 3 32 10 13Z" fill={url("metal")} stroke="#7e99ad" strokeWidth="1.5"/>
  <circle cx="32" cy="32" r="24" fill={url("fundo")} stroke="#d7dfda" strokeWidth="1.5"/>
  <circle cx="32" cy="32" r="21" fill="none" stroke="#8ea7bc" strokeDasharray="2 3.8" strokeWidth="1.4"/>
  <path d="M20 22 43 22 45 26 42 29 42 43 44 46 21 46 18 42 21 39 21 28 17 26Z" fill="#d4cfb6" stroke="#9aa9ae" strokeWidth="1.3"/>
  <path d="M23 29H38M25 34H38M25 39H35" stroke="#748997" strokeWidth="1.6" strokeLinecap="round"/>
  <path d="M33 10 36 18 44 20 36 23 33 31 30 23 22 20 30 18Z" fill={url("gema")} stroke="#d8e9df" strokeWidth="1.1"/>
  {mes?<g><path d="M23 47H41L39 54H25Z" fill="#a9bcc4" stroke="#698292" strokeWidth=".8"/><text x="32" y="52" textAnchor="middle" fontFamily="Georgia,serif" fontWeight="bold" fontSize="7" fill="#2c465c">{mes}</text></g>:<path d="M27 50 32 47 37 50 32 53Z" fill="#a8c4d1"/>}
  <path d="M6 30 11 29M53 29 58 30M30 6 30 10" stroke="#f0f0e1" strokeWidth="1.3"/>
 </g>}
 {id==="ficha-sazonal"&&<g strokeLinejoin="round">
  <path d="M18 4 46 4 60 18 60 46 46 60 18 60 4 46 4 18Z" fill="#654b33" stroke="#352d26" strokeWidth="2" transform="translate(0 1.7)"/>
  <path d="M18 4 46 4 60 18 60 46 46 60 18 60 4 46 4 18Z" fill={url("metal")} stroke="#ae8a54" strokeWidth="1.6"/>
  <path d="M21 10H43L54 21V43L43 54H21L10 43V21Z" fill={url("fundo")} stroke="#e4c78c" strokeWidth="1.5"/>
  <path d="M16 18 19 15 22 18 19 21Z M42 18 45 15 48 18 45 21Z M16 46 19 43 22 46 19 49Z M42 46 45 43 48 46 45 49Z" fill="#d4bc81"/>
  {festa==="junino"?<g><path d="M32 14Q37 27 43 31 48 42 32 49 17 43 20 34 24 31 23 24 28 27 32 14Z" fill={url("gema")} stroke="#563c2f" strokeWidth="1.5"/><path d="M32 27Q43 38 32 43 24 40 32 27Z" fill="#ffe1a0"/><path d="M20 51 44 48M44 51 20 48" stroke="#b28a50" strokeWidth="2.2" strokeLinecap="round"/></g>:festa==="aboboras"?<g><path d="M29 24 34 19 36 24" fill="none" stroke="#b8c090" strokeWidth="3"/><ellipse cx="32" cy="36" rx="16" ry="13" fill={url("gema")} stroke="#bf914b" strokeWidth="1.3"/><path d="M24 25Q19 36 24 47M40 25Q45 36 40 47" fill="none" stroke="#b2673e" strokeWidth="1.4"/><path d="M20 33 25 29 29 34Z M35 34 39 29 44 33Z M24 39 30 40 32 45 35 40 40 39 37 46 27 46Z" fill="#63472e"/></g>:<g><path d="M28 18Q32 11 36 18V22H28Z" fill="none" stroke="#e4c68e" strokeWidth="2.3"/><path d="M22 22 42 22 46 28 43 47 21 47 18 28Z" fill="#795435" stroke="#d9b679" strokeWidth="2"/><path d="M25 28 39 28 38 43 26 43Z" fill={url("gema")} stroke="#c6a16b" strokeWidth="1.3"/><path d="M32 30 36 39 32 43 28 39Z" fill="#ffe2aa"/><path d="M18 26H46M20 47H44M21 51H43" stroke="#e6c387" strokeWidth="2.1" strokeLinecap="round"/></g>}
  <path d="M8 17 8 45M18 57H45" stroke="#d8b57a" strokeWidth="1.2" fill="none"/>
 </g>}
 {id==="cosmetico-insignia-mensal"&&<g strokeLinejoin="round">
  <path d="M21 6 31 18 41 6 51 14 44 31 32 43 20 31 13 14Z" fill="#536d8d" stroke="#2c435e" strokeWidth="1.8"/>
  <path d="M19 10 29 22 32 18 35 22 45 10" fill="none" stroke="#a8c4ca" strokeWidth="2.7"/>
  <path d="M32 13 39 23 51 20 48 32 58 39 46 45 43 57 32 51 21 57 18 45 6 39 16 32 13 20 25 23Z" fill={url("metal")} stroke="#71889e" strokeWidth="1.8"/>
  <circle cx="32" cy="37" r="15" fill={url("fundo")} stroke="#c4d3d6" strokeWidth="2"/>
  <path d="M32 24 35.5 33.5 45 37 35.5 40.5 32 50 28.5 40.5 19 37 28.5 33.5Z" fill={url("gema")} stroke="#dcedec" strokeWidth="1.1"/>
  <path d="M32 24V37L19 37 28.5 40.5 32 50V37H45" fill="none" stroke="#729cbe" strokeWidth="1.2"/>
 </g>}
 {id==="cosmetico-lacre-sazonal"&&<g strokeLinejoin="round">
  <path d="M23 4Q32 -1 41 4L39 13 25 13Z" fill={url("metal")} stroke="#87673b" strokeWidth="1.5"/><path d="M28 13Q25 19 23 25M36 13Q39 19 41 25" fill="none" stroke="#b87e4d" strokeWidth="3.2"/>
  <path d="M24 18H40L47 27 45 48 38 56 26 56 19 48 17 27Z" fill={url("metal")} stroke="#8f6036" strokeWidth="2"/>
  <path d="M23 27H41L39 47H25Z" fill="#904b38" stroke="#deb47a" strokeWidth="2"/>
  {festa==="junino"?<g><path d="M32 28Q37 34 37 39 37 44 32 45 26 44 27 39 28 36 29 34 30 36 31 35Z" fill="#ffc267" stroke="#f7dbaa" strokeWidth="1.1"/><path d="M29 44 36 46M36 44 28 46" stroke="#5e3c2d" strokeWidth="1.2"/></g>:festa==="aboboras"?<g><ellipse cx="32" cy="39" rx="7" ry="6" fill="#eaa353" stroke="#ffd199" strokeWidth="1.1"/><path d="M31 33 33 30M29 36 30 38 27 38ZM35 36 37 38 34 38ZM29 41 32 42 35 41" fill="#673f33" stroke="#673f33" strokeWidth="1"/></g>:<path d="M32 27 38 39 32 47 26 39Z" fill={url("gema")} stroke="#f4d49c" strokeWidth="1.2"/>}
  <path d="M19 24H45M19 48H45M25 53H39" fill="none" stroke="#e5c184" strokeWidth="2.5" strokeLinecap="round"/>
  <path d="M29 56 26 61 32 59 38 61 35 56" fill="#b66f4a" stroke="#805037" strokeWidth="1"/>
 </g>}
 </svg>;
}
