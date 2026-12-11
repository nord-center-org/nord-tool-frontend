# Gravações do Estúdio em outros aparelhos

1. Aplicar a migração SQL **112** antes de publicar a API e o frontend.
2. Entrar com uma conta de teste com acesso de escrita a Repertório/Estúdio, gravar um vídeo curto na Mesa e abrir **Galeria → Gravações na nuvem**.
3. Em outro perfil do navegador, com a mesma conta, abrir a Galeria, tocar o vídeo e baixar uma cópia. Comparar com o original; confirmar que a gravação local segue disponível após recarregar.
4. Com outra conta com acesso ao Estúdio, confirmar que o vídeo não aparece nem é acessível pelo identificador direto. Verificar que o download sem sessão recebe 401.
5. Desligar a rede durante o envio, religar e tentar novamente na Galeria. O conteúdo parcial não deve aparecer; o reenvio retoma a partir da última parte aceita.
6. Para gravações antigas, entrar no aparelho onde foram feitas e usar **Vídeos neste aparelho sem cópia na nuvem → Enviar para a nuvem**. Não limpar dados do navegador para atualizar o módulo.

## Escopo
- Sincroniza os vídeos finalizados de Estúdio, montagem em alta qualidade e edições exportadas; fotos, projetos e faixas isoladas permanecem no aparelho.
- O vídeo original local é preservado. A cópia da conta é privada por padrão. Excluir da nuvem não apaga arquivos de outros aparelhos.
- Até 512 MiB por vídeo, 2 GiB e 300 vídeos por conta. Há um limite de 12 GiB no banco para o módulo, não uma promessa de espaço no plano do provedor. Partes incompletas não são listadas; reservas inativas por 48 horas são limpas ao iniciar novos envios.
- O Android usa a ponte existente quando disponível; no navegador, usa o recurso de download do próprio navegador. A reprodução continua sujeita ao formato suportado pelo aparelho.
