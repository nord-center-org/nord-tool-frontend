# Estúdio 3D · base aprovada no Blender

A tela de avatar abre o Estúdio 3D, inclusive pelo endereço antigo /conta/avatar/estudio-3d. O editor clássico fica em /conta/avatar/classico. O corpo vem do MakeHuman (CC0): 13.380 vértices e 26.756 triângulos, na mesma topologia da base aprovada no Blender, que segue como referência de regiões (roupa, tons de pele, máscaras do rosto). Gênero, peso, musculatura, altura, proporções e busto são as misturas de alvos do próprio MakeHuman, então qualquer combinação mantém proporções humanas reais. A pose só levanta e abaixa os braços, com skinning por quatérnios duais nos pesos padrão do MakeHuman. Não há caminhada capturada.

O salvamento 3D permanece no navegador, separado pelo ID de conta, na chave já existente nord-avatar-estudio-blender-v2:<id>. Não usa a API de gravação do avatar clássico nem sincroniza entre dispositivos.

## Reprodução
1. `npm ci --ignore-scripts --no-audit --no-fund`
2. `node --test src/react-app/components/avatar/baseAvatarBlender.test.ts src/react-app/components/avatar/gestosPalcoAvatar.test.ts src/react-app/utils/avatar.test.ts`
3. Defina `VITE_API_BASE_URL=/api/v1/nord-tool`. Execute `npx vite --config qa/vite.estudio-rig.qa.mjs`.
4. Abra `http://127.0.0.1:5188/conta/avatar`; contas fictícias `avatar1@example.test` e `avatar2@example.test` com senha de teste qualquer (mínimo exigido pelo formulário). O servidor de QA não encaminha chamadas à API real.
5. Na primeira conta, altere Altura, abra a aba Roupa, escolha uma parte de cima e uma de baixo, levante os braços, reenquadre, salve e recarregue. Altura e peças persistem. Na segunda conta, o padrão (sem roupa) ainda aparece. Abra o clássico e confira os contadores em `/qa/__estado`: não deve haver escrita no clássico ao salvar o 3D.


## Refino da mesma base
Roupas: cada peça justa é a pele recortada pela região da peça (o braço é reconhecido pelos pesos do esqueleto), afastada pela normal, com caimento (frente do tronco cai reta do peito; pernas viram tubos) e suavização de Taubin com a barra presa. Saias e a parte de baixo dos vestidos são cones medidos pelo perfil polar do quadril e das pernas. Confira em todas as peças de cima e de baixo que nenhuma manga cobre a mão, que a blusa fica por dentro da saia e que a pele não fura o tecido.

No close frontal e de 3/4, verifique a córnea por trás das pálpebras, em vez de um adesivo na pele. Teste “Braços levantados” de frente/perfil, proteja a mão e o tronco e confira a barra da camisa sobre a calça. Variar tom, altura e expressão não deve soltar olhos ou vestuário.

Na pose de braços levantados, ombro, braço e antebraço giram cada um sobre a própria junta; tronco, mãos e pernas não se mexem.
