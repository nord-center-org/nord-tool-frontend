const {chromium}=require(process.env.QA_PW??"playwright-core");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{inflateRawSync,zstdDecompressSync}=require("node:zlib");
const http=require("node:http");
const worktree=path.resolve(__dirname,"../..");
const fixture=process.env.PS2_FIXTURE;
const runtime=process.env.PS2_RUNTIME??path.join(worktree,"public/games-player/ps2/runtime");
if (!fixture) throw Error("Gere a ISO via gerar-diagnostico-ps2.py --estado e defina PS2_FIXTURE.");
const CSP="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self'; worker-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
const mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.wasm':'application/wasm','.png':'image/png'};
async function servidor(w,runtime){
// Reutiliza o bundler instalado pelo projeto; Vite 8 não depende de esbuild.
const {build}=await import("vite");
const resultado=await build({root:w,configFile:false,logLevel:"silent",
 build:{write:false,lib:{entry:path.join(w,"src/react-app/games-player/ps2Player.ts"),formats:["es"],fileName:"ps2Player",cssFileName:"ps2Player"},
 rolldownOptions:{external:[/^\/games-player\//]}}});
const saidas=Array.isArray(resultado)?resultado:[resultado];
const out=new Map(saidas.flatMap(r=>r.output.map(a=>[a.fileName,Buffer.from(a.type==="asset"?a.source:a.code)])));
const index=fs.readFileSync(path.join(w,"games-player/ps2/index.html"),"utf8")
 .replace('src="/src/react-app/games-player/ps2Player.ts"','src="/ps2Player.js"')
 .replace('</head>','<link rel="stylesheet" href="/ps2Player.css"></head>');
const app=http.createServer((req,res)=>{
 let uri;
 try{uri=new URL(req.url,"http://localhost").pathname;}catch{res.writeHead(400);res.end();return;}
 if(uri==="/qa-ps2-state"){res.setHeader("Content-Type","text/html");res.end("<!doctype html><title>QA</title>");return;}
 if(uri.startsWith("/games-player/ps2/")){
  res.setHeader("Cross-Origin-Opener-Policy","same-origin");
  res.setHeader("Cross-Origin-Embedder-Policy","require-corp");
  res.setHeader("Cross-Origin-Resource-Policy","same-origin");
  res.setHeader("Content-Security-Policy",CSP);
 }
 if(uri==="/games-player/ps2/index.html"){res.setHeader("Content-Type","text/html");res.end(index);return;}
 const nome=uri.substring(1);
 if(out.has(nome)){res.setHeader("Content-Type",mime[path.extname(nome)]);res.end(out.get(nome));return;}
 let file;
 if(/^\/games-player\/ps2\/runtime\/Play\.(js|wasm)$/.test(uri)) file=path.join(runtime,path.basename(nome));
 else if(/^(games-player|icones)\/[\w./-]+$/.test(nome)&&!nome.includes(".."))file=path.join(w,"public",nome);
 if(!file||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.setHeader("Content-Type",mime[path.extname(file)]??"application/octet-stream");
 fs.createReadStream(file).pipe(res);
});
await new Promise((ok,falha)=>{app.once("error",falha);app.listen(0,"localhost",ok);});
return app;
}
function contador(bytes) {
 const z=Buffer.from(bytes);let fim=z.length-22;
 while(fim>=0&&z.readUInt32LE(fim)!==0x06054b50)fim--;
 assert.ok(fim>=0,"ZIP da VM sem diretório central");
 let i=z.readUInt32LE(fim+16);
 for(let n=0;n<z.readUInt16LE(fim+10);n++){
  assert.equal(z.readUInt32LE(i),0x02014b50);
  const len=z.readUInt16LE(i+28),extra=z.readUInt16LE(i+30),coment=z.readUInt16LE(i+32);
  if(z.toString("utf8",i+46,i+46+len)==="ram"){
   const o=z.readUInt32LE(i+42),method=z.readUInt16LE(i+10),comp=z.readUInt32LE(i+20);
   assert.equal(z.readUInt32LE(o),0x04034b50);
   const pos=o+30+z.readUInt16LE(o+26)+z.readUInt16LE(o+28);
   const data=z.subarray(pos,pos+comp),ram=method===8?inflateRawSync(data):method===93||method===20?zstdDecompressSync(data):data;
   assert.ok(ram.length>0x100254);
   return ram.readUInt32LE(0x100250);
  }
  i+=46+len+extra+coment;
 }
 throw Error("O estado nativo não inclui a memória RAM");
}
(async()=>{
 const servidorTeste=await servidor(worktree,runtime), base="http://localhost:"+servidorTeste.address().port;
 let browser;
 try {
  const executavel=process.env.QA_CHROMIUM;
  browser=await chromium.launch({...(executavel?{executablePath:executavel}:{channel:"msedge"}),headless:true,
   args:["--enable-webgl","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  const p=await browser.newPage({viewport:{width:1000,height:760}});
  const erros=[];
  p.on("pageerror",e=>erros.push(e.message));p.on("console",m=>{if(process.env.QA_LOG==='1')console.log(m.text());});
  await p.addInitScript(()=>addEventListener("securitypolicyviolation", e=>{(window.nordTestCsp??=[]).push(e.blockedURI);}));
  await p.goto(base+"/qa-ps2-state");
  const info=await p.evaluate(async iso=>{
   const dono="70122";
   sessionStorage.setItem("@NordTool:sessao",JSON.stringify({token:"local-fixture",usuario:{id:Number(dono)},expiraEm:new Date(Date.now()+3600000).toISOString()}));
   const lib=await import("/games-player/biblioteca.mjs");
   const file=new File([Uint8Array.from(iso)],"diagnostico-instantaneo.iso");
   const jogo=await lib.importar(dono,file), bloco=65536;
   const amostras=[0,Math.floor(file.size/2),Math.max(0,file.size-bloco)].map(p=>file.slice(p,p+bloco));
   const bytes=await new Blob([String(file.size),...amostras]).arrayBuffer();
   const marca=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),n=>n.toString(16).padStart(2,"0")).join("");
   return {id:jogo.id,escopo:"ps2:"+dono+":"+jogo.id+":"+marca+":estado-v1"};
  },Array.from(fs.readFileSync(fixture)));
  await p.goto(base+"/games-player/ps2/index.html?jogo="+encodeURIComponent(info.id));
  await p.locator("#player.jogando").waitFor({timeout:45000}).catch(async e=>{console.error(await p.locator("body").innerText(),erros);throw e;});

  await p.locator("#abrir-ajustes").click();
  await p.getByRole("tab",{name:"Saves",exact:true}).click();
  assert.equal(await p.locator("[data-rom-slots] [data-slot-action=save]").first().innerText(),"Salvar estado");
  const capturar=async idx=>{
   await p.locator("[data-rom-slots] [data-slot-action=save]").nth(idx-1).click({timeout:10000});
   await p.locator("[data-rom-slots]").getByText("Slot "+idx+" guardado neste navegador.").waitFor({timeout:43000})
    .catch(async e=>{console.error(await p.locator("[data-rom-slots]").innerText(),erros);throw e;});
   return p.evaluate(async ({escopo,n})=>{
    const {lerSlot}=await import("/games-player/rom-slots.mjs"), x=await lerSlot(escopo,n);
    let s="";for(let p=0;p<x.arquivo.length;p+=32768)s+=String.fromCharCode(...x.arquivo.subarray(p,p+32768));
    return btoa(s);
   },{escopo:info.escopo,n:idx}).then(x=>Buffer.from(x,"base64"));
  };
  const antes=contador(await capturar(1));
  await p.waitForTimeout(5000);
  const depois=contador(await capturar(2));
  await p.locator("[data-rom-slots] [data-slot-action=load]").first().click({timeout:10000});
  await p.locator("[data-rom-slots]").getByText("Slot 1 carregado sem reiniciar.").waitFor({timeout:43000})
   .catch(async e=>{console.error(await p.locator("[data-rom-slots]").innerText(),erros);throw e;});
  const voltou=contador(await capturar(3)), data=JSON.stringify({antes,depois,voltou});
  const csp=await p.evaluate(()=>window.nordTestCsp??[]);
  await p.reload();
  await p.locator("#player.jogando").waitFor({timeout:45000});
  await p.locator("#abrir-ajustes").click();
  await p.getByRole("tab",{name:"Saves",exact:true}).click();
  await p.locator("[data-rom-slots] [data-slot-action=load]").nth(1).click({timeout:10000});
  await p.locator("[data-rom-slots]").getByText("Slot 2 carregado sem reiniciar.").waitFor({timeout:43000});
  const depoisDeReabrir=contador(await capturar(4));
  assert.ok(depoisDeReabrir>=depois,"Slot sobreviveu ao refresh e restaurou o ponto anterior.");
  const quinto=contador(await capturar(5));
  assert.ok(quinto>=depoisDeReabrir,"Quinto slot contém estado que avançou.");
  const slots=await p.evaluate(async escopo=>{
    const {listarSlots,lerSlot}=await import("/games-player/rom-slots.mjs");
    const lista=await listarSlots(escopo);
    let sextoRecusado=false;
    try { await lerSlot(escopo,6); } catch { sextoRecusado=true; }
    return {preenchidos:lista.filter(Boolean).length, total:lista.length,sextoRecusado,
      outro:(await listarSlots(escopo+":outra-conta-sintetica")).every(x=>x===null)};
  },info.escopo);
  assert.deepEqual(slots,{preenchidos:5,total:5,sextoRecusado:true,outro:true});
  csp.push(...await p.evaluate(()=>window.nordTestCsp??[]));
  assert.ok(depois>antes+15,"O contador do jogo avançou entre snapshots: "+data);
  assert.ok(voltou>=antes&&voltou<depois-10,"RAM do jogo realmente retrocedeu: "+data);
  assert.deepEqual(csp.filter(x=>x==="eval"||x==="wasm-eval"),[]);
  assert.deepEqual(erros,[]);
  console.log("PASS PS2: 5 slots isolados, retrocesso real do contador no EE sem reiniciar, CSP sem eval JS.",data, {depoisDeReabrir,quinto,slots});
 }finally{await browser?.close(); servidorTeste.closeAllConnections(); servidorTeste.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
