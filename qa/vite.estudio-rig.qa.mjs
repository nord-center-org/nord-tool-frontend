import { defineConfig } from "vite";
import base from "../vite.config";
const prefix="/api/v1/nord-tool";
const registro={leituras:0,escritas:0};
export default defineConfig(async env=>{
  const cfg=await base(env);
  return {...cfg, server:{port:5188,host:"127.0.0.1",strictPort:true},plugins:[...cfg.plugins,{name:"qa-avatar-api-sintetica",configureServer(server){
    server.middlewares.use(async(req,res,next)=>{
      const p=new URL(req.url??"/","http://127.0.0.1").pathname;
      if(p!=="/qa/__estado"&&!p.startsWith("/api/"))return next();
      const json=(value,status=200)=>{res.statusCode=status;res.setHeader("content-type","application/json");res.end(JSON.stringify(value));};
      const segunda=String(req.headers.authorization).includes("-2");
      const usuario=(n)=>({id:9800+n,nome:"Conta Teste "+n,email:"avatar"+n+"@example.test",perfil:"USUARIO",permissoes:[]});
      if(p==="/qa/__estado")return json(registro);
      if(p===prefix+"/auth/login"&&req.method==="POST"){
        let texto="";for await(const b of req)texto+=b;
        const n=JSON.parse(texto).email.includes("avatar2")?2:1;
        const futuro=new Date(Date.now()+3_600_000).toISOString();
        return json({token:"avatar-sintetico-"+n,expiraEm:futuro,inatividadeMinutos:60,sessaoExpiraEm:futuro,usuario:usuario(n)});
      }
      if(p===prefix+"/auth/me")return json(usuario(segunda?2:1));
      if(p===prefix+"/avatares/meu"&&req.method==="PUT"){registro.escritas++;return json({message:"Não permitido no QA"},404);}
      if(req.method!=="GET")return json({message:"Somente leitura; sem proxy"},405);
      if(p===prefix+"/avatares/meu"){
        registro.leituras++;
        const u=usuario(segunda?2:1);
        return json({idUsuario:u.id,nmNome:u.nome,nmCargo:"QA",dsConfig:JSON.stringify({personagem:"pessoa",cabelo:"curto",pele:"clara"}),dhAlteracao:null,flProprio:true});
      }
      if(p===prefix+"/sac/novidades")return json({chamados:[],abertos:null}); return json(p===prefix+"/avatares/porta-voz"?null:[]);
    });
  }}]};
});
