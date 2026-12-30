import {useId} from "react";
const ids=["cosmetico-manto-aurora","cosmetico-aureola-lunar","cosmetico-selo-festival","amuleto-orvalho-cristalino","anel-estrela-cinzenta"] as const;
export const temArteDiamantesWilddraw=(id:string)=>ids.some(a=>id===a);
export default function ArteDiamantesWilddraw({id,size=64}:{id:string;size?:number}){
 const u=useId().replace(/:/g,""),g=(k:string)=>u+k,url=(k:string)=>"url(#"+g(k)+")";
 if(id==="cosmetico-manto-aurora")return <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Manto de aurora">
 <defs><linearGradient id={g("seda")} x1=".1" y1=".1" x2=".9" y2=".85"><stop stopColor="#789bc0"/><stop offset=".42" stopColor="#a4d0bb"/><stop offset=".72" stopColor="#b79aca"/><stop offset="1" stopColor="#5d749e"/></linearGradient></defs>
 <path d="M23 8Q32 12 41 8L48 17 55 58 35 52 32 58 29 52 9 58 16 17Z" fill="#34475e" stroke="#b9a87f" strokeWidth="1.7"/>
 <path d="M21 13Q12 27 14 54 27 46 24 34 24 22 30 13Z M43 13Q52 27 50 54 37 46 40 34 40 22 34 13Z" fill={url("seda")} stroke="#cfcaaf" strokeWidth="1.4" strokeLinejoin="round"/>
 <path d="M25 15Q18 32 18 50 M39 15Q46 32 46 50" fill="none" stroke="#e8e6cb" strokeWidth="1.3"/>
 <path d="M19 32 21 36 19 40 17 36Z M45 40 47 44 45 48 43 44Z M23 20 25 23 23 26 21 23Z" fill="#f2e7c5"/>
 <path d="M22 9 27 15 32 10 37 15 42 9" fill="none" stroke="#ddcba5" strokeWidth="3" strokeLinecap="round"/>
 </svg>;
 if(id==="cosmetico-aureola-lunar")return <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Diadema lunar">
 <defs><linearGradient id={g("prata")} x1=".1" y1=".1" x2=".85" y2=".9"><stop stopColor="#e0e6e3"/><stop offset=".48" stopColor="#a8b9ca"/><stop offset="1" stopColor="#687f95"/></linearGradient></defs>
 <path d="M8 29Q32 7 56 29L52 39Q32 24 12 39Z" fill="none" stroke="#7f8b98" strokeWidth="5.5"/><path d="M8 28Q32 8 56 28" fill="none" stroke="#d2dce0" strokeWidth="2.5"/>
 <path d="M34 5Q13 4 13 23 12 41 28 46 42 44 47 32 28 39 24 23 23 14 34 5Z" fill={url("prata")} stroke="#70889a" strokeWidth="1.5"/>
 <path d="M14 20Q4 19 4 31 5 40 14 40 20 37 20 32 12 36 10 30 9 25 14 20Z M51 20Q61 19 61 31 60 40 51 40 45 37 45 32 53 36 55 30 56 25 51 20Z" fill={url("prata")} stroke="#7892aa" strokeWidth="1.1"/>
 <path d="M32 17 37 25 32 33 27 25Z" fill="#b5d9ed" stroke="#7fa2be" strokeWidth="1.1"/><path d="M9 46 11 49 9 52 7 49Z M55 46 57 49 55 52 53 49Z" fill="#b7ccd7"/>
 </svg>;
 if(id==="cosmetico-selo-festival")return <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Selo dos portais">
 <defs><linearGradient id={g("metal")} x1=".14" y1=".1" x2=".9" y2=".88"><stop stopColor="#e6cf9e"/><stop offset=".52" stopColor="#ad9161"/><stop offset="1" stopColor="#6a5740"/></linearGradient></defs>
 <path d="M32 3 39 12 51 10 51 22 61 32 51 39 51 54 39 51 32 61 24 51 12 54 12 40 3 32 12 23 12 10 24 12Z" fill={url("metal")} stroke="#68543b" strokeWidth="1.6"/>
 <circle cx="32" cy="32" r="22" fill="#474b48" stroke="#e3cc97" strokeWidth="3"/>
 <circle cx="32" cy="32" r="15" fill="#537f87" stroke="#9bd0d0" strokeWidth="2.3"/>
 <path d="M32 16 43 32 32 48 21 32Z" fill="#c9e0e4" stroke="#7da9b3" strokeWidth="1.6"/><path d="M32 16V48L21 32Z" fill="#78b0c2"/><path d="M32 16 43 32H32Z" fill="#ebf4e8"/>
 <path d="M32 5 36 12 32 17 28 12Z" fill="#c4d9c9"/><path d="M59 32 52 36 47 32 52 28Z" fill="#d8bee1"/><path d="M32 59 28 52 32 47 36 52Z" fill="#a3bddd"/><path d="M5 32 12 28 17 32 12 36Z" fill="#e6d0a9"/>
 </svg>;
 if(id==="amuleto-orvalho-cristalino")return <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Amuleto de orvalho cristalino">
 <defs><linearGradient id={g("prata")} x1=".1" y1=".1" x2=".85" y2=".9"><stop stopColor="#e5e7d7"/><stop offset=".5" stopColor="#a2b5c0"/><stop offset="1" stopColor="#647584"/></linearGradient><linearGradient id={g("gota")}><stop stopColor="#d6f2e7"/><stop offset=".48" stopColor="#91c6d2"/><stop offset="1" stopColor="#537fa7"/></linearGradient></defs>
 <path d="M10 4Q18 19 32 24Q46 19 54 4" fill="none" stroke={url("prata")} strokeWidth="3.7" strokeLinecap="round" strokeDasharray="3 1.4"/>
 <ellipse cx="32" cy="22" rx="5" ry="7" fill="none" stroke="#ced9db" strokeWidth="2.5"/>
 <path d="M32 25Q24 36 17 45 18 59 32 61 46 59 47 45 40 36 32 25Z" fill={url("prata")} stroke="#687e8b" strokeWidth="1.6"/>
 <path d="M32 28 21 44 23 54 32 58 41 54 43 44Z" fill={url("gota")} stroke="#92b0c0" strokeWidth="1.2"/>
 <path d="M32 28 32 44 21 44 23 54 32 58 32 44 43 44 41 54" fill="none" stroke="#d2ede5" strokeWidth="1.6"/>
 <path d="M32 28 21 44 32 44Z" fill="#d6ede4" opacity=".8"/><path d="M32 44 43 44 41 54 32 58Z" fill="#5c93b7" opacity=".8"/>
 <path d="M19 45 25 48 23 54M45 45 39 48 41 54" stroke="#e1e2d5" strokeWidth="2.4" fill="none" strokeLinecap="round"/>
 </svg>;
 if(id==="anel-estrela-cinzenta")return <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Anel da estrela cinzenta">
 <defs><linearGradient id={g("prata")} x1=".1" y1=".08" x2=".9" y2=".9"><stop stopColor="#d1d4cf"/><stop offset=".48" stopColor="#878e98"/><stop offset="1" stopColor="#444752"/></linearGradient><linearGradient id={g("onix")}><stop stopColor="#93929e"/><stop offset=".35" stopColor="#555563"/><stop offset="1" stopColor="#2b2d38"/></linearGradient></defs>
 <ellipse cx="32" cy="40" rx="22" ry="19" fill="none" stroke="#373944" strokeWidth="9"/><ellipse cx="32" cy="38" rx="21" ry="18" fill="none" stroke={url("prata")} strokeWidth="6"/>
 <path d="M32 4 39 18 55 20 43 31 46 47 32 39 18 47 21 31 9 20 25 18Z" fill={url("prata")} stroke="#575e69" strokeWidth="1.6"/>
 <path d="M32 9 37 22 49 23 40 31 42 41 32 35 22 41 24 31 15 23 27 22Z" fill={url("onix")} stroke="#b2b5b7" strokeWidth="1.2"/>
 <path d="M32 9V35L24 31 15 23 32 26Z" fill="#888795" opacity=".7"/><path d="M32 26 49 23 40 31 42 41 32 35Z" fill="#272a38" opacity=".7"/>
 <path d="M32 23 36 28 32 33 28 28Z" fill="#b4bdc7"/><path d="M15 27 21 28M49 27 43 28" fill="none" stroke="#e0ded3" strokeWidth="2.5" strokeLinecap="round"/>
 </svg>;
 return null;
}
