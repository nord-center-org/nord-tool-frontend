import { useId } from "react";

/** Arte vetorial original, desenhada para as capas sem foto. */
export default function ArteConsole({ tipo }: { tipo: "snes" | "ps2" }) {
  const id = useId();
  const snes = tipo === "snes";
  return <svg aria-hidden="true" viewBox="0 0 240 190" fill="none" className="pointer-events-none absolute left-0 right-0 top-[17%] h-[56%] w-full">
    <defs>
      <radialGradient id={id+"halo"}><stop stopColor={snes ? "#e9a9ff" : "#5ef4ff"} stopOpacity=".42"/><stop offset="1" stopColor={snes ? "#ab5bff" : "#3869ff"} stopOpacity="0"/></radialGradient>
      <linearGradient id={id+"topo"} x1="30" y1="35" x2="198" y2="140" gradientUnits="userSpaceOnUse"><stop stopColor={snes ? "#fbf7ff" : "#587696"}/><stop offset="1" stopColor={snes ? "#aba7c8" : "#131c32"}/></linearGradient>
    </defs>
    <ellipse cx="120" cy="91" rx="114" ry="86" fill={"url(#"+id+"halo)"}/>
    <path d="M23 71H9m197 12h23M30 43l-9-5m181 1 14-8M21 122l-12 4m201 10 18 7" stroke={snes ? "#f4ceff" : "#87ecff"} strokeOpacity=".55" strokeWidth="2" strokeLinecap="round"/>
    <path d="M25 146 119 109l99 35-96 29-97-27Z" fill="#050512" fillOpacity=".58"/>
    {snes ? <>
      <path d="M44 92 99 63l104 22v23l-58 33-101-28V92Z" fill="#7b789c" stroke="#444163" strokeWidth="2"/>
      <path d="m44 92 55-29 104 22-58 31-101-24Z" fill={"url(#"+id+"topo)"} stroke="#eeebff" strokeWidth="2"/>
      <path d="m80 85 27-14 52 11-26 15-53-12Z" fill="#57506d"/>
      <path d="m98 75 11-18 45 10-12 18-44-10Z" fill="#ddd8f0" stroke="#9c97b4" strokeWidth="2"/>
      <path d="m109 65 30 7-3 5-29-7 2-5Z" fill="#ad67de"/>
      <path d="m62 91 13 3-6 5-14-4 7-4Zm96 9 14-8 10 2-14 8-10-2Z" fill="#8551b7"/>
      <path d="M50 108 146 134l51-28" stroke="#b9b5d1" strokeWidth="2"/>
      <circle cx="175" cy="114" r="2" fill="#e6a4ff"/>
    </> : <>
      <path d="m56 82 42-25 100 22v45l-45 25-97-25V82Z" fill="#131929" stroke="#6283a5" strokeWidth="2"/>
      <path d="m56 82 42-25 100 22-44 25-98-22Z" fill={"url(#"+id+"topo)"} stroke="#7798b2" strokeWidth="2"/>
      <path d="m154 104 44-25v45l-45 25 1-45Z" fill="#283651"/>
      <path d="m60 91 90 21m-90-14 90 21m-90-14 90 21m-90-14 90 21" stroke="#69798e" strokeOpacity=".55" strokeWidth="2"/>
      <path d="m111 79 28 6-11 6-26-6" stroke="#73dfff" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="185" cy="118" r="3" fill="#6af6ff"/><circle cx="176" cy="123" r="2" fill="#91ffb7"/>
    </>}
    <path d="M125 122c1 11-17 9-20 22" stroke={snes ? "#e3d8ff" : "#567aab"} strokeWidth="2"/>
    <g transform="rotate(-5 122 150)">
      <path d="M89 137c-9 0-15 4-16 11-2 9 6 15 13 14 6 0 10-6 17-6h25c6 0 10 6 17 6 9 1 15-6 14-14-1-7-6-11-15-11H89Z" fill={snes ? "#dcd5ee" : "#242f48"} stroke={snes ? "#a09aba" : "#7496ba"} strokeWidth="2"/>
      <path d="M91 145v9m-5-5h10" stroke={snes ? "#534d6a" : "#a7c3ec"} strokeWidth="3" strokeLinecap="round"/>
      <circle cx="140" cy="146" r="2.6" fill={snes ? "#9f5dde" : "#83d0ff"}/><circle cx="146" cy="151" r="2.6" fill={snes ? "#7440ac" : "#a189fc"}/>
      <path d="M109 149h4m4 0h4" stroke={snes ? "#8e83aa" : "#8092bf"} strokeWidth="2" strokeLinecap="round"/>
    </g>
  </svg>;
}

