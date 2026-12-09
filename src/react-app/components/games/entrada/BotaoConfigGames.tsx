import { Settings } from "lucide-react";

export default function BotaoConfigGames({ onClick }: { onClick: () => void }) {
  return <button type="button" onClick={onClick} aria-label="Configurações do emulador" title="Configurações do emulador"
    className="inline-grid h-11 w-11 place-items-center rounded-xl bg-slate-950/90 text-white ring-1 ring-white/25 hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
    <Settings className="h-5 w-5" aria-hidden="true" />
  </button>;
}
