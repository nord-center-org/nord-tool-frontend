//! Paleta de comandos (SPEC-40 E016): Alt+Espaço traz o NordTool para a frente e abre a paleta na tela.
//!
//! O atalho é global e passa pela ponte da E007 (módulo `paleta`, permissão `atalho`): desligado nas
//! Configurações, o Alt+Espaço volta a ser do Windows no próximo início do NordTool. A paleta em si é a mesma do
//! Web e do Apk (Ctrl+K); aqui só o atalho e o aviso para a tela abrir.

use tauri::{AppHandle, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};

use crate::{bandeja, ponte};

pub const MODULO: &str = "paleta";
const EVENTO: &str = "window.dispatchEvent(new Event('nordtool:paleta'))";

pub fn atalho() -> Shortcut {
    "Alt+Space".parse().expect("atalho interno da paleta")
}

pub fn e_da_paleta(atalho_apertado: &Shortcut) -> bool {
    *atalho_apertado == atalho()
}

/// Registra o Alt+Espaço quando a permissão `atalho` da paleta está ligada; outro programa com o mesmo atalho
/// só deixa a paleta no Ctrl+K da tela.
pub fn registrar(app: &AppHandle) {
    let Ok(pasta) = app.path().app_config_dir() else { return };
    if ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "atalho").is_ok() {
        let _ = app.global_shortcut().register(atalho());
    }
}

pub fn abrir(app: &AppHandle) {
    bandeja::mostrar(app);
    if let Some(j) = app.get_webview_window(bandeja::JANELA) {
        let _ = j.eval(EVENTO);
    }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn alt_espaco_e_da_paleta_e_o_atalho_da_bandeja_nao() {
        assert!(e_da_paleta(&"Alt+Space".parse().unwrap()));
        assert!(!e_da_paleta(&"Ctrl+Alt+N".parse().unwrap()));
    }

    #[test]
    fn paleta_so_tem_as_permissoes_da_e016() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo paleta no ponte.json");
        assert_eq!(m.etapa, "E016");
        assert_eq!(m.permissoes, vec!["atalho".to_string(), "sistema.ler".to_string()]);
    }
}
