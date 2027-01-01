import type {PerfilArena} from "./perfilArena";
export default function AjustesAcessibilidade({perfil,mudar}:{perfil:PerfilArena;mudar(p:Partial<PerfilArena>):void}){
 return <section aria-label="Acessibilidade" className="space-y-3 rounded-xl bg-white/5 p-3">
 <h3 className="font-bold text-cyan-200">Acessibilidade desta partida</h3>
 {([['textoGrande','Texto grande'],['altoContraste','Alto contraste e identificação sem depender de cor'],['reduzirMovimento','Reduzir movimento'],['reduzirFlash','Reduzir flashes'],['vibracao','Vibração']] as const).map(([chave,nome])=><label key={chave} className="flex min-h-10 items-center gap-3"><input type="checkbox" checked={perfil[chave]} onChange={e=>mudar({[chave]:e.target.checked})}/>{nome}</label>)}
 <label className="block">Opacidade do controle · {perfil.opacidade}%<input aria-label="Opacidade do controle" className="block w-full accent-cyan-300" type="range" min="20" max="100" value={perfil.opacidade} onChange={e=>mudar({opacidade:Number(e.target.value)})}/></label>
 <p className="text-xs text-white/70">Salvo nesta conta, neste navegador. A preferência do sistema por movimento reduzido é respeitada. Efeitos do jogo: suporte inicial no Bombardeio.</p>
 </section>;
}

