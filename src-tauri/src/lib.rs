//! Casca do NordTool para Windows (SPEC-40 E001). A tela é o mesmo build do Web, embutido no exe;
//! o lado nativo só expõe o cofre do Windows. As outras funções entram pela ponte segura da E007.

mod cofre;

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![cofre::cofre_ler, cofre::cofre_gravar, cofre::cofre_apagar])
        .run(tauri::generate_context!())
        .expect("não deu para abrir o NordTool");
}
