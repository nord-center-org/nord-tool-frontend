# Estúdio 3D · base aprovada no Blender

A tela de avatar abre o Estúdio 3D, inclusive pelo endereço antigo /conta/avatar/estudio-3d. O editor clássico fica em /conta/avatar/classico. A base contém 13.380 vértices e 26.756 triângulos do manequim aprovado, com neutralização localizada de relevos íntimos para a opção sem roupa. O rig usa pesos do Blender, sem baixar serviços ou substituir o modelo original. A pose neste porte só levanta e abaixa os braços. Não há caminhada capturada.

O salvamento 3D permanece no navegador, separado pelo ID de conta, na chave já existente nord-avatar-estudio-blender-v2:<id>. Não usa a API de gravação do avatar clássico nem sincroniza entre dispositivos.

## Reprodução
1. `npm ci --ignore-scripts --no-audit --no-fund`
2. `node --test src/react-app/components/avatar/baseAvatarBlender.test.ts src/react-app/components/avatar/gestosPalcoAvatar.test.ts src/react-app/utils/avatar.test.ts`
3. Defina `VITE_API_BASE_URL=/api/v1/nord-tool`. Execute `npx vite --config qa/vite.estudio-rig.qa.mjs`.
4. Abra `http://127.0.0.1:5188/conta/avatar`; contas fictícias `avatar1@example.test` e `avatar2@example.test` com senha de teste qualquer (mínimo exigido pelo formulário). O servidor de QA não encaminha chamadas à API real.
5. Na primeira conta, altere Altura, selecione Casual, levante os braços, reenquadre, salve e recarregue. Altura e roupa persistem. Na segunda conta, o padrão (50, sem roupa) ainda aparece. Abra o clássico e confira os contadores em `/qa/__estado`: não deve haver escrita no clássico ao salvar o 3D.


## Refino da mesma base
O delta de remodelagem dos braços, do deltoide ao antebraço, é gravado como chave de forma no mesmo arquivo Blender. A mão e o punho estão fora do recorte da escultura. A malha e os pesos originais continuam sendo a fonte; na web entram só os deltas quantizados em micrômetros, antes dos ajustes de medidas. Para reproduzir, rode o Blender em modo de linha de comando, abra a base aprovada com rig e use qa/refinar-bracos-avatar.py, passando após o separador -- os caminhos absolutos de deltaBracosBase.ts e do arquivo .blend de revisão. A entrada deve ser a base original, sem a chave de revisão.

No close frontal e de 3/4, verifique a córnea por trás das pálpebras, em vez de um adesivo na pele. Teste “Braços levantados” de frente/perfil, proteja a mão e o tronco e confira a barra da camisa sobre a calça. Variar tom, altura e expressão não deve soltar olhos ou vestuário.

Na pose de braços levantados, a compensação volumétrica é aplicada apenas no braço: usa o mesmo esqueleto, com transição gradual para o método original junto ao ombro, punho e tronco.
