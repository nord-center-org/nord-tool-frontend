//! Bandeja do sistema, início com o Windows e atalho global (SPEC-40 E006).
//!
//! - Fechar a janela esconde o NordTool na bandeja; "Sair" no menu da bandeja encerra de verdade.
//! - O início com o Windows vem desligado. Ligado, o NordTool abre escondido na bandeja (`--bandeja`).
//! - O atalho global mostra e esconde a janela. Vem como Ctrl+Alt+N e pode ser trocado ou desligado
//!   (permissão `atalho`); fica em `preferencias.json` na pasta de configuração do NordTool.

use std::{fs, path::Path, sync::Mutex};

use serde::{Deserialize, Serialize};
use tauri::{
    menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, Wry,
};
use tauri_plugin_autostart::ManagerExt as _;
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};

use crate::{
    arquivos, explorador_acoes,
    ponte::{self, Desfazer},
};

pub const ARG_BANDEJA: &str = "--bandeja";
pub const ATALHO_PADRAO: &str = "Ctrl+Alt+N";
pub const JANELA: &str = "principal";
/// O módulo desta etapa na ponte (`ponte.json`).
const MODULO: &str = "exe";
const MODULO_COMPANHEIRO: &str = "companheiro";
const ARQUIVO: &str = "preferencias.json";

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Preferencias {
    /// None: atalho desligado.
    pub atalho: Option<String>,
}

impl Default for Preferencias {
    fn default() -> Self {
        Self { atalho: Some(ATALHO_PADRAO.into()) }
    }
}

/// O que está gravado; sem arquivo ou com arquivo estragado, o padrão.
pub fn ler_preferencias(pasta: &Path) -> Preferencias {
    fs::read_to_string(pasta.join(ARQUIVO))
        .ok()
        .and_then(|t| serde_json::from_str(&t).ok())
        .unwrap_or_default()
}

pub fn gravar_preferencias(pasta: &Path, p: &Preferencias) -> Result<(), String> {
    fs::create_dir_all(pasta).map_err(|e| e.to_string())?;
    let texto = serde_json::to_string_pretty(p).map_err(|e| e.to_string())?;
    fs::write(pasta.join(ARQUIVO), texto).map_err(|e| e.to_string())
}

/// Aceita só combinações com Ctrl, Alt, Shift ou Win e uma tecla; Alt+Espaço fica para a paleta (E016).
pub fn validar_atalho(texto: &str) -> Result<Shortcut, String> {
    let atalho: Shortcut = texto.parse().map_err(|_| format!("não reconheci o atalho \"{texto}\""))?;
    if atalho.mods.is_empty() {
        return Err("o atalho precisa de Ctrl, Alt, Shift ou Win junto com a tecla".into());
    }
    let alt_espaco: Shortcut = "Alt+Space".parse().map_err(|_| "atalho interno inválido".to_string())?;
    if atalho == alt_espaco {
        return Err("Alt+Espaço fica para a paleta de comandos".into());
    }
    Ok(atalho)
}

/// Estado guardado no app: o atalho registrado agora e o item da bandeja, para refletir a troca feita pela tela.
pub struct Estado {
    atalho: Mutex<Option<Shortcut>>,
    inicio: CheckMenuItem<Wry>,
}

pub fn mostrar(app: &AppHandle) {
    if let Some(j) = app.get_webview_window(JANELA) {
        let _ = j.unminimize();
        let _ = j.show();
        let _ = j.set_focus();
    }
}

/// Atalho global: esconde se a janela está na frente; senão, traz.
pub fn alternar(app: &AppHandle) {
    if let Some(j) = app.get_webview_window(JANELA) {
        let na_frente = j.is_visible().unwrap_or(false) && j.is_focused().unwrap_or(false) && !j.is_minimized().unwrap_or(false);
        if na_frente {
            let _ = j.hide();
        } else {
            mostrar(app);
        }
    }
}

fn pasta(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

fn inicio_ligado(app: &AppHandle) -> bool {
    app.autolaunch().is_enabled().unwrap_or(false)
}

fn definir_inicio(app: &AppHandle, ligado: bool) -> Result<bool, String> {
    let r = if ligado { app.autolaunch().enable() } else { app.autolaunch().disable() };
    r.map_err(|e| e.to_string())?;
    let agora = inicio_ligado(app);
    if let Some(e) = app.try_state::<Estado>() {
        let _ = e.inicio.set_checked(agora);
    }
    Ok(agora)
}

/// Troca o atalho registrado. Se o novo não registra (outro programa já usa), volta o anterior.
fn trocar_atalho(app: &AppHandle, novo: Option<Shortcut>) -> Result<(), String> {
    let estado = app.state::<Estado>();
    let mut atual = estado.atalho.lock().map_err(|_| "estado do atalho travado".to_string())?;
    let atalhos = app.global_shortcut();
    if let Some(a) = *atual {
        let _ = atalhos.unregister(a);
    }
    if let Some(n) = novo {
        if atalhos.register(n).is_err() {
            if let Some(a) = *atual {
                let _ = atalhos.register(a);
            }
            return Err("esse atalho já é usado por outro programa".into());
        }
    }
    *atual = novo;
    Ok(())
}

/// Monta a bandeja e registra o atalho salvo. Chamado no setup do app.
pub fn montar(app: &AppHandle) -> tauri::Result<()> {
    let abrir = MenuItem::with_id(app, "abrir", "Abrir o NordTool", true, None::<&str>)?;
    let inicio = CheckMenuItem::with_id(app, "inicio", "Iniciar com o Windows", true, inicio_ligado(app), None::<&str>)?;
    let sair = MenuItem::with_id(app, "sair", "Sair do NordTool", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&abrir, &inicio, &PredefinedMenuItem::separator(app)?, &sair])?;
    app.manage(Estado { atalho: Mutex::new(None), inicio });

    let mut bandeja = TrayIconBuilder::with_id("principal")
        .tooltip("NordTool")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, ev| match ev.id().as_ref() {
            "abrir" => mostrar(app),
            "inicio" => {
                // Recusado pela ponte (permissão desligada): o item volta a mostrar o estado real.
                if mudar_inicio(app, !inicio_ligado(app)).is_err() {
                    if let Some(e) = app.try_state::<Estado>() {
                        let _ = e.inicio.set_checked(inicio_ligado(app));
                    }
                }
            }
            "sair" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|bandeja, ev| {
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = ev {
                mostrar(bandeja.app_handle());
            }
        });
    if let Some(icone) = app.default_window_icon() {
        bandeja = bandeja.icon(icone.clone());
    }
    bandeja.build(app)?;

    // Atalho salvo que deixou de valer (ou que outro programa pegou) não impede o NordTool de abrir.
    if let Ok(p) = pasta(app) {
        let liberado = ponte::exigir(&ponte::CATALOGO, &p, MODULO, "atalho").is_ok();
        if let Some(a) = ler_preferencias(&p).atalho.filter(|_| liberado).and_then(|t| validar_atalho(&t).ok()) {
            let _ = trocar_atalho(app, Some(a));
        }
    }
    Ok(())
}

#[derive(Serialize)]
pub struct PreferenciasExe {
    inicio: bool,
    atalho: Option<String>,
    padrao: &'static str,
}

#[tauri::command]
pub fn exe_preferencias(app: AppHandle) -> Result<PreferenciasExe, String> {
    Ok(PreferenciasExe { inicio: inicio_ligado(&app), atalho: ler_preferencias(&pasta(&app)?).atalho, padrao: ATALHO_PADRAO })
}

#[tauri::command]
pub fn exe_inicio(app: AppHandle, ligado: bool) -> Result<bool, String> {
    mudar_inicio(&app, ligado)
}

/// Pela ponte (E007): confere a permissão `sistema.alterar` e registra com o jeito de desfazer.
fn mudar_inicio(app: &AppHandle, ligado: bool) -> Result<bool, String> {
    let p = pasta(app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "sistema.alterar")?;
    let anterior = inicio_ligado(app);
    let agora = definir_inicio(app, ligado)?;
    if agora != anterior {
        let resumo = if agora { "Ligou o início com o Windows" } else { "Desligou o início com o Windows" };
        ponte::registrar(&p, MODULO, "sistema.alterar", resumo.into(), Some(Desfazer::Inicio { anterior }))?;
    }
    Ok(agora)
}

/// Troca e grava o atalho, sem registro (usado também pelo desfazer). Grava só depois de registrar no Windows.
fn aplicar_atalho(app: &AppHandle, atalho: Option<String>) -> Result<Option<String>, String> {
    let novo = atalho.as_deref().map(validar_atalho).transpose()?;
    trocar_atalho(app, novo)?;
    let p = pasta(app)?;
    let mut prefs = ler_preferencias(&p);
    prefs.atalho = atalho;
    gravar_preferencias(&p, &prefs)?;
    Ok(prefs.atalho)
}

/// `atalho` None desliga. Pela ponte: permissão `atalho` e registro com o atalho anterior.
#[tauri::command]
pub fn exe_atalho(app: AppHandle, atalho: Option<String>) -> Result<Option<String>, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "atalho")?;
    let anterior = ler_preferencias(&p).atalho;
    let salvo = aplicar_atalho(&app, atalho)?;
    if salvo != anterior {
        let resumo = match &salvo {
            Some(a) => format!("Trocou o atalho para {a}"),
            None => "Desligou o atalho".into(),
        };
        ponte::registrar(&p, MODULO, "atalho", resumo, Some(Desfazer::Atalho { anterior }))?;
    }
    Ok(salvo)
}

#[derive(Serialize)]
pub struct PermissaoExe {
    modulo: String,
    nome: String,
    etapa: String,
    permissao: String,
    ligada: bool,
}

#[tauri::command]
pub fn ponte_permissoes(app: AppHandle) -> Result<Vec<PermissaoExe>, String> {
    let desligadas = ponte::desligadas(&pasta(&app)?);
    let mut v = Vec::new();
    for (id, m) in &ponte::CATALOGO.modulos {
        for p in &m.permissoes {
            let ligada = !desligadas.contains(&format!("{id}:{p}"));
            v.push(PermissaoExe { modulo: id.clone(), nome: m.nome.clone(), etapa: m.etapa.clone(), permissao: p.clone(), ligada });
        }
    }
    Ok(v)
}

/// Desligar o atalho pela ponte também o tira do Windows na hora; religar volta o atalho salvo.
#[tauri::command]
pub fn ponte_definir(app: AppHandle, modulo: String, permissao: String, ligada: bool) -> Result<(), String> {
    let p = pasta(&app)?;
    ponte::definir(&ponte::CATALOGO, &p, &modulo, &permissao, ligada)?;
    if modulo == MODULO && permissao == "atalho" {
        let salvo = ler_preferencias(&p).atalho.and_then(|t| validar_atalho(&t).ok());
        let _ = trocar_atalho(&app, if ligada { salvo } else { None });
    }
    if modulo == crate::topo::MODULO && permissao == "atalho" {
        crate::topo::aplicar(&app, ligada);
    }
    let resumo = format!("{} a permissão {permissao}", if ligada { "Ligou" } else { "Desligou" });
    ponte::registrar(&p, &modulo, &permissao, resumo, None).map(|_| ())
}

#[derive(Serialize)]
pub struct MotorExe {
    id: String,
    versao: String,
    /// None: conferido pelo hash; Some: o motivo de não rodar.
    problema: Option<String>,
}

/// Os motores da lista fechada e se cada um está instalado e confere com o hash (pasta `motores` dos dados do NordTool).
#[tauri::command]
pub fn ponte_motores(app: AppHandle) -> Result<Vec<MotorExe>, String> {
    let pasta = app.path().app_local_data_dir().map_err(|e| e.to_string())?.join("motores");
    Ok(ponte::CATALOGO
        .motores
        .iter()
        .map(|m| MotorExe { id: m.id.clone(), versao: m.versao.clone(), problema: ponte::conferir_motor(m, &pasta).err() })
        .collect())
}

#[tauri::command]
pub fn ponte_registro(app: AppHandle) -> Result<Vec<ponte::Entrada>, String> {
    Ok(ponte::ler_registro(&pasta(&app)?))
}

/// Desfaz uma ação do registro. A permissão da ação continua valendo: desligada, o desfazer também é recusado.
#[tauri::command]
pub fn ponte_desfazer(app: AppHandle, id: u64) -> Result<(), String> {
    let p = pasta(&app)?;
    let e = ponte::para_desfazer(&p, id)?;
    ponte::exigir(&ponte::CATALOGO, &p, &e.modulo, &e.permissao)?;
    match e.desfazer {
        Some(Desfazer::Atalho { anterior }) => aplicar_atalho(&app, anterior).map(|_| ())?,
        Some(Desfazer::Inicio { anterior }) => definir_inicio(&app, anterior).map(|_| ())?,
        Some(Desfazer::Mover { de, para, marca }) => {
            explorador_acoes::exigir_escrita_segura()?;
            explorador_acoes::desfazer_mover(&de, &para, marca.as_ref(), &arquivos::pastas_da_pessoa())?;
        },
        Some(Desfazer::Copia { caminho, marca }) => {
            explorador_acoes::exigir_escrita_segura()?;
            // Desfazer uma cópia é mandá-la para a lixeira: exige também a permissão da lixeira do mesmo módulo.
            ponte::exigir(&ponte::CATALOGO, &p, &e.modulo, "arq.lixeira")?;
            explorador_acoes::desfazer_copia(&caminho, marca.as_ref(), &arquivos::pastas_da_pessoa())?;
        },
        Some(Desfazer::Menu { anterior }) => {
            explorador_acoes::exigir_escrita_segura()?;
            crate::compactados::definir_menu(anterior)?;
        },
        None => return Err("essa ação não tem como ser desfeita".into()),
    }
    ponte::marcar_desfeita(&p, id)
}

/// Comando pedido pelo celular ou pelo site (SPEC-40 E013): traz o NordTool para a frente. Passa pela ponte da
/// E007 (módulo `companheiro`, permissão `nuvem`), que a pessoa pode desligar nas Configurações, e entra no registro.
#[tauri::command]
pub fn companheiro_mostrar(app: AppHandle) -> Result<(), String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO_COMPANHEIRO, "nuvem")?;
    mostrar(&app);
    ponte::registrar(&p, MODULO_COMPANHEIRO, "nuvem", "O celular trouxe o NordTool para a frente".into(), None).map(|_| ())
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn atalho_precisa_de_modificador_e_nao_pega_a_paleta() {
        assert!(validar_atalho("Ctrl+Alt+N").is_ok());
        assert!(validar_atalho("Shift+F9").is_ok());
        assert!(validar_atalho("N").unwrap_err().contains("Ctrl"));
        assert!(validar_atalho("Alt+Space").unwrap_err().contains("paleta"));
        assert!(validar_atalho("Ctrl+Banana").is_err());
    }

    #[test]
    fn preferencias_voltam_ao_padrao_e_gravam() {
        let pasta = std::env::temp_dir().join(format!("nordtool-prefs-{}", std::process::id()));
        let _ = fs::remove_dir_all(&pasta);
        assert_eq!(ler_preferencias(&pasta), Preferencias::default());
        gravar_preferencias(&pasta, &Preferencias { atalho: None }).unwrap();
        assert_eq!(ler_preferencias(&pasta).atalho, None);
        fs::write(pasta.join(ARQUIVO), "{ estragado").unwrap();
        assert_eq!(ler_preferencias(&pasta), Preferencias::default());
        let _ = fs::remove_dir_all(&pasta);
    }
}
