import { mkdir, readFile, writeFile, appendFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";

// SPEC-41 E025: o mesmo Chromium/SwiftShader captura base e candidata no mesmo runner.
// Sem login, sem chamadas à API, sem fontes externas e sem snapshots dependentes de SO.
const PRESETS=["amanhecer","meioDia","entardecer","noite","nublado"];
const TELAS=[{nome:"desktop",width:800,height:600},{nome:"mobile",width:390,height:844}];
const hash=b=>createHash("sha256").update(b).digest("hex");
const data=b=>`data:image/png;base64,${b.toString("base64")}`;
const bytes=s=>Buffer.from(s.split(",")[1],"base64");

async function capturar(browser,root,destino){
  const cwd=process.cwd();let server;
  try{
    process.chdir(root);process.env.VITE_API_BASE_URL="http://127.0.0.1:1/api/v1/nord-tool";
    const {createServer}=await import(pathToFileURL(join(root,"node_modules/vite/dist/node/index.js")));
    server=await createServer({root,cacheDir:join(destino,"vite-cache"),server:{host:"127.0.0.1",port:5379,strictPort:true,hmr:false},plugins:[{name:"nord-prints-probe",configureServer(s){s.middlewares.use("/__nord_prints",(_req,res)=>{res.setHeader("Content-Type","text/html");res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style><div id="arena"></div>');});}}]});await server.listen();
    for(const tela of TELAS){
      const ctx=await browser.newContext({viewport:{width:tela.width,height:tela.height},deviceScaleFactor:1,isMobile:tela.nome==="mobile",hasTouch:tela.nome==="mobile"});
      try{
        const page=await ctx.newPage(),erros=[];page.on("pageerror",e=>erros.push(e.message));await page.route("**/*",r=>{const url=new URL(r.request().url());return url.origin==="http://127.0.0.1:5379"&&!url.pathname.startsWith("/api/")?r.continue():r.abort();});
        await page.goto("http://127.0.0.1:5379/__nord_prints");
        for(const preset of PRESETS){
          const resultado=await page.evaluate(async({preset,w,h})=>{
            const caminho="/src/react-app/components/games/render/cenaTesteNordRender.ts";
            const {criarCenaTesteNordRender}=await import(caminho),s=criarCenaTesteNordRender({dinamica:false,escalaMaxima:1},preset);
            if(!s)throw Error("WebGL indisponivel");document.querySelector("#arena").append(s.nord.tela);
            try{
              if(!s.quadro(w,h,16.6667)||!s.quadro(w,h,16.6667))throw Error("Cena nao desenhada");
              const gl=s.nord.renderer.getContext(),pw=gl.drawingBufferWidth,ph=gl.drawingBufferHeight;
              if(pw!==w||ph!==h)throw Error(`Resolucao inesperada: ${pw}x${ph}`);
              const raw=new Uint8Array(pw*ph*4);gl.readPixels(0,0,pw,ph,gl.RGBA,gl.UNSIGNED_BYTE,raw);
              const canvas=document.createElement("canvas");canvas.width=pw;canvas.height=ph;const c=canvas.getContext("2d"),im=c.createImageData(pw,ph);let min=255,max=0;
              for(let y=0;y<ph;y++){const linha=raw.subarray((ph-y-1)*pw*4,(ph-y)*pw*4);im.data.set(linha,y*pw*4);for(let x=0;x<linha.length;x+=4){const cor=(linha[x]+linha[x+1]+linha[x+2])/3;min=Math.min(min,cor);max=Math.max(max,cor);}}
              if(max-min<12)throw Error("Quadro vazio ou uniforme");c.putImageData(im,0,0);return {png:canvas.toDataURL("image/png"),min,max,tri:s.nord.renderer.info.render.triangles};
            }finally{s.destruir();}
          },{preset,w:tela.width,h:tela.height});
          if(erros.length)throw Error(erros.join("; "));const img=bytes(resultado.png);await writeFile(join(destino,`${tela.nome}-${preset}.png`),img);console.log(`${tela.nome}/${preset}: ${resultado.tri} tris, contraste ${Math.round(resultado.max-resultado.min)}, ${hash(img)}`);
        }
      }finally{await ctx.close();}
    }
  }finally{await server?.close();process.chdir(cwd);}
}

async function comparar(browser,base,atual,destino){
  const page=await browser.newPage();let falhou=false;const linhas=["| Cena | Pixels alterados (>8 RGB) | Erro médio RGB | Resultado |","|---|---:|---:|---|"];
  const aceites=JSON.parse(await readFile(new URL("./prints-games-aceites.json",import.meta.url),"utf8"));
  if(!Array.isArray(aceites)||aceites.some(a=>!TELAS.some(t=>PRESETS.some(p=>a.cena===`${t.nome}-${p}`))||!/^([a-f0-9]{64})$/.test(a.antes)||!/^([a-f0-9]{64})$/.test(a.depois)||typeof a.justificativa!=="string"||a.justificativa.trim().length<20))throw Error("Aceite visual invalido");
  try{
    for(const tela of TELAS)for(const preset of PRESETS){
      const nome=`${tela.nome}-${preset}`,a=await readFile(join(base,`${nome}.png`)),b=await readFile(join(atual,`${nome}.png`));
      const r=await page.evaluate(async({a,b})=>{
        const ler=async url=>{const img=await createImageBitmap(await(await fetch(url)).blob()),c=document.createElement("canvas");c.width=img.width;c.height=img.height;const g=c.getContext("2d");g.drawImage(img,0,0);img.close();return {c,im:g.getImageData(0,0,c.width,c.height)};};
        const x=await ler(a),y=await ler(b);if(x.c.width!==y.c.width||x.c.height!==y.c.height)throw Error("Dimensoes divergentes");const d=x.c.getContext("2d"),out=d.createImageData(x.c.width,x.c.height);let mudou=0,soma=0;
        for(let i=0;i<x.im.data.length;i+=4){const dr=Math.abs(x.im.data[i]-y.im.data[i]),dg=Math.abs(x.im.data[i+1]-y.im.data[i+1]),db=Math.abs(x.im.data[i+2]-y.im.data[i+2]),m=Math.max(dr,dg,db);if(m>8)mudou++;soma+=dr+dg+db;out.data[i]=Math.min(255,m*5);out.data[i+1]=0;out.data[i+2]=0;out.data[i+3]=255;}
        const n=x.c.width*x.c.height;d.putImageData(out,0,0);return {mudou:mudou/n,mae:soma/(n*3),diff:x.c.toDataURL("image/png")};
      },{a:data(a),b:data(b)});
      // Tolerância pequena para arredondamento raster; não esconde mudança de geometria ou iluminação.
      const mudou=r.mudou>0.005||r.mae>0.75,antes=hash(a),depois=hash(b);
      const aprovado=mudou&&aceites.some(x=>x.cena===nome&&x.antes===antes&&x.depois===depois);falhou ||= mudou&&!aprovado;
      if(mudou)console.log(`${nome}: antes=${antes} depois=${depois}`);
      await writeFile(join(destino,`${nome}-diff.png`),bytes(r.diff));linhas.push(`| ${nome} | ${(100*r.mudou).toFixed(3)}% | ${r.mae.toFixed(4)} | ${aprovado?"MUDANÇA REVISADA (HASH EXATO)":mudou?"REGRESSÃO VISUAL":"OK"} |`);
    }
  }finally{await page.close();}
  const relatorio=linhas.join("\n")+"\n";await writeFile(join(destino,"comparacao.md"),relatorio);console.log(relatorio);if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,relatorio);return falhou;
}

const [modo,...args]=process.argv.slice(2);if(!["capturar","comparar"].includes(modo)||args.length!==(modo==="capturar"?2:3)){console.error("Uso: prints-games.mjs capturar <checkout> <saida> | comparar <base> <atual> <saida>");process.exit(2);}
const caminhos=args.map(p=>resolve(p)),destino=caminhos.at(-1);await mkdir(destino,{recursive:true});
// O caminho opcional é apenas para reproduzir localmente com o Chromium pinado já instalado.
const {chromium}=await import(process.env.NORD_PLAYWRIGHT_LOCAL?pathToFileURL(resolve(process.env.NORD_PLAYWRIGHT_LOCAL)):"playwright-core");const browser=await chromium.launch({headless:true,executablePath:process.env.NORD_CHROMIUM_LOCAL||undefined,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
try{if(modo==="capturar")await capturar(browser,caminhos[0],destino);else if(await comparar(browser,caminhos[0],caminhos[1],destino))process.exitCode=1;}finally{await browser.close();}
