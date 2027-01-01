/** Cache e alterações pendentes de favoritos por conta. O cache global antigo não tem dono conhecido. */
type StorageFav = Pick<Storage,"getItem"|"setItem">;
type Mudanca = readonly [string, boolean];
interface CacheFavoritos { ids: string[]; pendentes: Mudanca[] }
const CONTA = /^[1-9][0-9]{0,15}$/;
const ID = /^[a-z0-9-]{1,48}$/;
const valido = (id: unknown): id is string => typeof id==="string" && ID.test(id);
const chave = (dono:string) => CONTA.test(dono) ? "@NordTool:games:favoritos:v2:"+dono : null;
const vazia = ():CacheFavoritos => ({ids:[],pendentes:[]});
function idsValidos(v:unknown):string[] { return Array.isArray(v) ? [...new Set(v.filter(valido))].slice(0,50) : []; }
export function lerFavoritosConta(armazenamento:StorageFav|undefined,dono:string):CacheFavoritos {
  const k=chave(dono); if(!k)return vazia();
  try{
    const obj:unknown=JSON.parse(armazenamento?.getItem(k)??"null");
    if(!obj||typeof obj!=="object")return vazia();
    const {ids,pendentes}=obj as Partial<CacheFavoritos>;
    const p=new Map<string,boolean>();
    if(Array.isArray(pendentes))for(const item of pendentes.slice(0,100))if(Array.isArray(item)&&valido(item[0])&&typeof item[1]==="boolean")p.set(item[0],item[1]);
    return {ids:aplicar(idsValidos(ids),p),pendentes:[...p]};
  }catch{return vazia();}
}
function guardar(armazenamento:StorageFav|undefined,dono:string,cache:CacheFavoritos){
  const k=chave(dono); if(k)try{armazenamento?.setItem(k,JSON.stringify(cache));}catch{/* memória da sessão */}
}
function aplicar(ids:string[], p:Map<string,boolean>):string[]{
  const set=new Set(ids); for(const [id,tem] of p){if(tem)set.add(id);else set.delete(id);} return [...set];
}
interface RedeFavoritos {
  ativo():boolean;
  buscar(signal:AbortSignal):Promise<unknown>;
  salvar(ids:string[],signal:AbortSignal):Promise<unknown>;
  publicar(ids:Set<string>):void;
}
/** Serializa PUTs; sobrepõe só as intenções locais à lista atual do servidor. Nunca sincroniza conta que saiu. */
export class FavoritosConta {
  private ids:string[];
  private pendentes:Map<string,boolean>;
  private controller=new AbortController();
  private emCurso?:Promise<void>;
  readonly dono:string;
  private armazenamento:StorageFav|undefined;
  private rede:RedeFavoritos;
  constructor(dono:string,armazenamento:StorageFav|undefined,rede:RedeFavoritos){
    this.dono=dono;this.armazenamento=armazenamento;this.rede=rede;
    const cache=lerFavoritosConta(armazenamento,dono);this.ids=cache.ids;this.pendentes=new Map(cache.pendentes);
  }
  private ativo(){return !!chave(this.dono)&&!this.controller.signal.aborted&&this.rede.ativo();}
  private publicar(){
    if(!this.ativo())return;
    guardar(this.armazenamento,this.dono,{ids:this.ids,pendentes:[...this.pendentes]});
    this.rede.publicar(new Set(this.ids));
  }
  alternar(id:string){
    if(!valido(id)||!this.ativo())return;
    const tem=!this.ids.includes(id);this.pendentes.set(id,tem);
    this.ids=aplicar(this.ids,new Map([[id,tem]])); this.publicar();
    void this.sincronizar();
  }
  sincronizar():Promise<void>{
    if(this.emCurso)return this.emCurso;
    if(!this.ativo())return Promise.resolve();
    this.emCurso=this.executar().finally(()=>{this.emCurso=undefined;});
    return this.emCurso;
  }
  private async executar(){
    try{
      const resposta=await this.rede.buscar(this.controller.signal);
      if(!this.ativo()||!Array.isArray(resposta))return;
      let remotos=idsValidos(resposta);
      this.ids=aplicar(remotos,this.pendentes);this.publicar();
      while(this.ativo()&&this.pendentes.size){
        const enviadas=new Map(this.pendentes), desejados=aplicar(remotos,enviadas);
        if(desejados.length>50)return; // limite backend: manter alterações no cache, não apagar favoritos alheios
        const salvo=await this.rede.salvar(desejados,this.controller.signal);
        if(!this.ativo()||!Array.isArray(salvo))return;
        remotos=idsValidos(salvo);
        for(const [id,tem] of enviadas)if(this.pendentes.get(id)===tem)this.pendentes.delete(id);
        this.ids=aplicar(remotos,this.pendentes);this.publicar();
      }
    }catch{/* alterações locais ficam pendentes até reconectar ou nova interação */}
  }
  fechar(){this.controller.abort();}
}
