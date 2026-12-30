import test from "node:test";
import assert from "node:assert/strict";
import { criarCampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import { subBiomaVisualWilddraw } from "./subBiomasVisuaisWilddraw.ts";

test("vinte famílias sorteiam três silhuetas próprias e híbrido raro sem mudar o campo",()=>{
  for(const familia of ["jardim","geada","eclipse","brejo-sinos","costa-afundada","mina-ambar","desfiladeiro-sal","forja-submersa","picos-vidro","deserto-cinza","falesias-cobre","biblioteca-viva","campo-esporos","bosque-invertido","bastilha-trovao","recife-madreperola","salao-espelhos","pomar-celeste","vale-ossadas","cratera-rubra"] as const){
    const motivos=new Set<string>();let hibridos=0,semLocal=0;
    for(let i=0;i<180;i++){
      const s=i*173+17,campo=criarCampoPartidaWilddraw(s,false,familia);
      const antes=[campo.tipo,campo.semente,campo.obstaculos,campo.perfil];
      const sub=subBiomaVisualWilddraw(campo,familia)!;
      assert.equal(sub.familia,familia);assert.deepEqual(sub,subBiomaVisualWilddraw(campo,familia));
      assert.deepEqual([campo.tipo,campo.semente,campo.obstaculos,campo.perfil],antes);
      motivos.add(sub.motivo);if(sub.hibrido)hibridos++;if(!sub.locais.length)semLocal++;
      for(const l of sub.locais){
        assert.ok(l.x+l.rx<0||l.x-l.rx>28);
        for(const dx of [-l.rx,0,l.rx])for(const dy of [-l.ry,0,l.ry]){
          assert.equal(campo.solo(l.x+dx,l.y+dy,.2),undefined);
          assert.ok(campo.aberto||Math.abs(campo.secao(l.x+dx,l.y+dy).banda)>campo.margem+.34);
        }
      }
    }
    assert.equal(motivos.size,4);assert.ok(hibridos>=5&&hibridos<=25);
    assert.equal(semLocal,0);
  }
});
test("outras famílias e IDs mantêm comportamento anterior; sentinela seca",()=>{
  for(const bioma of ["desconhecido","sem-bioma"])assert.equal(subBiomaVisualWilddraw(criarCampoPartidaWilddraw(12,false,bioma),bioma),undefined);
  const c=criarCampoPartidaWilddraw(82,true,"jardim");
  assert.ok(c.aberto);assert.ok(subBiomaVisualWilddraw(c,"jardim")?.locais.length);
});
