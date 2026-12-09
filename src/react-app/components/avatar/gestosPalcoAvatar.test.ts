import {test} from "node:test";
import assert from "node:assert/strict";
import {protegerRodaAvatar} from "./gestosPalcoAvatar.ts";

function mouse(tipo:string,button:number){
  return Object.assign(new Event(tipo,{cancelable:true,bubbles:true}),{button});
}

test("a rodinha pressionada não ativa rolagem nativa nem bloqueia o evento de órbita",()=>{
  const palco=new EventTarget(), fora=new EventTarget();
  const liberar=protegerRodaAvatar(palco as HTMLElement);
  let orbitou=false;
  palco.addEventListener("pointerdown",()=>{orbitou=true;});
  for(const tipo of ["pointerdown","mousedown","auxclick"]){
    assert.equal(palco.dispatchEvent(mouse(tipo,1)),false);
    assert.equal(palco.dispatchEvent(mouse(tipo,0)),true);
    assert.equal(palco.dispatchEvent(mouse(tipo,2)),true);
    assert.equal(fora.dispatchEvent(mouse(tipo,1)),true);
  }
  assert.equal(orbitou,true);
  assert.equal(palco.dispatchEvent(new Event("wheel",{cancelable:true})),false);
  liberar();
  assert.equal(palco.dispatchEvent(mouse("mousedown",1)),true);
  assert.equal(palco.dispatchEvent(new Event("wheel",{cancelable:true})),true);
});
