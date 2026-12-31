import { test } from "node:test";
import assert from "node:assert/strict";
import { SRGBColorSpace, RepeatWrapping } from "three";
import { texturaAsfalto } from "./kartNatalTema.ts";

test("o asfalto conserva as cores sRGB no Canvas sem dupla decodificacao", () => {
  const anterior = Object.getOwnPropertyDescriptor(globalThis, "document");
  let pixels: Uint8ClampedArray = new Uint8ClampedArray(0);
  Object.defineProperty(globalThis, "document", { configurable:true, value: {
    createElement: () => ({ width:0, height:0, getContext: () => ({
      createImageData: (w:number,h:number) => ({ data:new Uint8ClampedArray(w*h*4) }),
      putImageData: (img:{data:Uint8ClampedArray}) => { pixels=img.data; },
    }) }),
  } });
  try {
    for (const cor of ["#2f3238","#16161d","#0f1421"]) {
      const t = texturaAsfalto(cor, 93);
      assert.equal(t.colorSpace,SRGBColorSpace);
      assert.equal(t.wrapS,RepeatWrapping); assert.equal(t.wrapT,RepeatWrapping);
      assert.equal(pixels.length,256*256*4);
      const media=[0,0,0];
      for (let i=0;i<pixels.length;i+=4) {
        for (let k=0;k<3;k++) media[k]+=pixels[i+k]/(256*256);
        assert.equal(pixels[i+3],255);
      }
      for (let k=0;k<3;k++) {
        const alvo=Number.parseInt(cor.slice(1+2*k,3+2*k),16);
        assert.ok(Math.abs(media[k]-alvo)<alvo*0.18+1, cor+" canal "+k+": "+media[k]);
      }
      t.dispose();
    }
  } finally {
    if (anterior) Object.defineProperty(globalThis,"document",anterior);
    else Reflect.deleteProperty(globalThis,"document");
  }
});
