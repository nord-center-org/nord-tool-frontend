//! Atalhos e ações, parte 1 (SPEC-40 E063): a pessoa cria atalhos globais (Ctrl, Alt, Shift ou Win com uma tecla)
//! que abrem um programa, uma pasta, um arquivo ou um site, ou digitam um texto pronto onde o cursor estiver. A
//! lista fica em `acoes.json` nas configurações do NordTool. Passa pela ponte (módulo `acoes`, permissões `atalho`,
//! `entrada` para digitar e `processos` para abrir) e cada atalho usado entra no registro.
//! Parte 2: uma ação de abrir pode ter horário e dias da semana (`acoes_agenda.rs`), com ou sem atalho.

use std::path::Path;
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};

use crate::ponte;

pub const MODULO: &str = "acoes";
const ARQUIVO: &str = "acoes.json";
pub const MAX_ACOES: usize = 30;
pub const MAX_TEXTO: usize = 2000;
/// Scripts e instaladores não abrem por atalho: um toque sem querer não deve rodar nada disso.
const BLOQUEADAS: [&str; 14] = ["bat", "cmd", "ps1", "psm1", "vbs", "vbe", "js", "jse", "wsf", "wsh", "msi", "reg", "scr", "hta"];

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(tag = "tipo", rename_all = "lowercase")]
pub enum Acao {
    Abrir { alvo: String },
    Digitar { texto: String },
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Item {
    /// Vazio quando a ação só roda pela agenda (parte 2).
    pub(crate) atalho: String,
    pub(crate) nome: String,
    pub(crate) acao: Acao,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub(crate) agenda: Option<crate::acoes_agenda::Agenda>,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Linha {
    #[serde(flatten)]
    item: Item,
    /// Falso quando o Windows ou outro atalho do NordTool já usa a combinação.
    valendo: bool,
}

/// Os atalhos que este módulo registrou, com o que cada um faz.
static VALENDO: Mutex<Vec<(Shortcut, Item)>> = Mutex::new(Vec::new());

pub fn e_site(alvo: &str) -> bool {
    let a = alvo.to_ascii_lowercase();
    (a.starts_with("https://") || a.starts_with("http://")) && alvo.len() > 8 && !alvo.chars().any(char::is_whitespace)
}

/// Confere a lista inteira antes de gravar: atalhos válidos e sem repetir, nome, e o que cada um faz.
pub fn validar(lista: &[Item], existe: impl Fn(&Path) -> bool) -> Result<(), String> {
    if lista.len() > MAX_ACOES {
        return Err(format!("são até {MAX_ACOES} atalhos"));
    }
    let internos: Vec<Shortcut> = ["Alt+Space", "Super+Control+KeyT", "Control+Alt+KeyK"].iter().filter_map(|t| t.parse().ok()).collect();
    let mut vistos: Vec<Shortcut> = Vec::new();
    for i in lista {
        if let Some(a) = &i.agenda {
            crate::acoes_agenda::validar(a, &i.acao)?;
        }
        if i.atalho.is_empty() {
            if i.agenda.is_none() {
                return Err(format!("{} precisa de um atalho ou de um horário", i.nome));
            }
            if i.nome.trim().is_empty() || i.nome.chars().count() > 60 {
                return Err("cada atalho precisa de um nome de até 60 letras".into());
            }
            validar_acao(&i.acao, &existe)?;
            continue;
        }
        let s = crate::bandeja::validar_atalho(&i.atalho)?;
        if internos.contains(&s) {
            return Err(format!("{} já é um atalho do NordTool", i.atalho));
        }
        if vistos.contains(&s) {
            return Err(format!("{} aparece duas vezes", i.atalho));
        }
        vistos.push(s);
        if i.nome.trim().is_empty() || i.nome.chars().count() > 60 {
            return Err("cada atalho precisa de um nome de até 60 letras".into());
        }
        validar_acao(&i.acao, &existe)?;
    }
    Ok(())
}

fn validar_acao(acao: &Acao, existe: &impl Fn(&Path) -> bool) -> Result<(), String> {
    match acao {
        Acao::Digitar { texto } if texto.is_empty() || texto.chars().count() > MAX_TEXTO => return Err(format!("o texto vai de 1 a {MAX_TEXTO} letras")),
        Acao::Abrir { alvo } if !e_site(alvo) => {
            let p = Path::new(alvo);
            let ext = p.extension().and_then(|e| e.to_str()).map(str::to_ascii_lowercase).unwrap_or_default();
            if BLOQUEADAS.contains(&ext.as_str()) {
                return Err(format!("scripts e instaladores (.{ext}) não abrem por atalho"));
            }
            if !p.is_absolute() || !existe(p) {
                return Err(format!("não achei {alvo}"));
            }
        }
        _ => {}
    }
    Ok(())
}

fn pasta(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

pub(crate) fn ler(pasta: &Path) -> Vec<Item> {
    std::fs::read_to_string(pasta.join(ARQUIVO)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

/// Solta os atalhos antigos e registra os da lista; o que não pegar fica marcado como não valendo.
fn aplicar(app: &AppHandle, lista: &[Item]) -> Vec<Linha> {
    let Ok(mut v) = VALENDO.lock() else { return Vec::new() };
    for (s, _) in v.drain(..) {
        let _ = app.global_shortcut().unregister(s);
    }
    let ligado = pasta(app).is_ok_and(|p| ponte::exigir(&ponte::CATALOGO, &p, MODULO, "atalho").is_ok());
    lista.iter().map(|i| {
        let s = (!i.atalho.is_empty()).then(|| crate::bandeja::validar_atalho(&i.atalho).ok()).flatten();
        let valendo = ligado && s.is_some_and(|s| app.global_shortcut().register(s).is_ok());
        if valendo { v.push((s.expect("conferido acima"), i.clone())) }
        Linha { item: i.clone(), valendo }
    }).collect()
}

/// No setup: registra os atalhos salvos, se a permissão `atalho` estiver ligada.
pub fn registrar(app: &AppHandle) {
    if let Ok(p) = pasta(app) {
        aplicar(app, &ler(&p));
        crate::acoes_agenda::ligar(p);
    }
}

pub fn e_de_acao(apertado: &Shortcut) -> bool {
    VALENDO.lock().is_ok_and(|v| v.iter().any(|(s, _)| s == apertado))
}

pub(crate) fn rodar(p: &Path, i: &Item, origem: &str) -> Result<(), String> {
    ponte::exigir(&ponte::CATALOGO, p, MODULO, "atalho")?;
    match &i.acao {
        Acao::Abrir { alvo } => {
            ponte::exigir(&ponte::CATALOGO, p, MODULO, "processos")?;
            validar(std::slice::from_ref(i), Path::exists)?;
            sistema::abrir(alvo)?;
        }
        Acao::Digitar { texto } => {
            ponte::exigir(&ponte::CATALOGO, p, MODULO, "entrada")?;
            sistema::digitar(texto);
        }
    }
    let quem = if i.atalho.is_empty() { i.nome.clone() } else { format!("o atalho {} ({})", i.atalho, i.nome) };
    ponte::registrar(p, MODULO, "atalho", format!("Usou {quem} {origem}"), None)?;
    Ok(())
}

/// O que um atalho da lista faz quando é apertado.
pub fn rodar_atalho(app: &AppHandle, apertado: &Shortcut) {
    let item = VALENDO.lock().ok().and_then(|v| v.iter().find(|(s, _)| s == apertado).map(|(_, i)| i.clone()));
    if let (Some(i), Ok(p)) = (item, pasta(app)) {
        // Digitar espera as teclas do atalho serem soltas, por isso fica fora da linha do atalho.
        std::thread::spawn(move || { let _ = rodar(&p, &i, "pelo teclado"); });
    }
}

/// A lista salva e se cada atalho está valendo (permissão `atalho`).
#[tauri::command]
pub fn acoes_listar(app: AppHandle) -> Result<Vec<Linha>, String> {
    let p = pasta(&app)?;
    // Com a permissão desligada nas Configurações, solta os atalhos aqui, para não prender as teclas de outros programas.
    if let Err(e) = ponte::exigir(&ponte::CATALOGO, &p, MODULO, "atalho") {
        aplicar(&app, &[]);
        return Err(e);
    }
    let v = VALENDO.lock().map_err(|_| "estado travado")?.iter().map(|(_, i)| i.atalho.clone()).collect::<Vec<_>>();
    Ok(ler(&p).into_iter().map(|item| Linha { valendo: v.contains(&item.atalho), item }).collect())
}

/// Grava a lista inteira e registra os atalhos de novo (permissão `atalho`).
#[tauri::command]
pub fn acoes_salvar(app: AppHandle, lista: Vec<Item>) -> Result<Vec<Linha>, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "atalho")?;
    validar(&lista, Path::exists)?;
    std::fs::create_dir_all(&p).map_err(|e| e.to_string())?;
    std::fs::write(p.join(ARQUIVO), serde_json::to_string_pretty(&lista).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
    ponte::registrar(&p, MODULO, "atalho", format!("Salvou {} atalhos de ações", lista.len()), None)?;
    Ok(aplicar(&app, &lista))
}

/// Testa um atalho da lista pela tela, sem apertar as teclas; o erro volta para a tela.
#[tauri::command]
pub fn acoes_testar(app: AppHandle, item: Item) -> Result<(), String> {
    rodar(&pasta(&app)?, &item, "pela tela")
}

#[cfg(windows)]
mod sistema {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt};
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
        GetAsyncKeyState, SendInput, INPUT, INPUT_0, INPUT_KEYBOARD, KEYBDINPUT, KEYEVENTF_KEYUP, KEYEVENTF_UNICODE, VK_CONTROL, VK_LWIN, VK_MENU,
        VK_RWIN, VK_SHIFT,
    };
    use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};

    pub fn abrir(alvo: &str) -> Result<(), String> {
        let largo = |s: &str| OsStr::new(s).encode_wide().chain(Some(0)).collect::<Vec<u16>>();
        let (verbo, alvo) = (largo("open"), largo(alvo));
        // SAFETY: vetores terminados em zero que vivem até o fim da chamada; sem parâmetros extras.
        let r = unsafe { ShellExecuteW(std::ptr::null_mut(), verbo.as_ptr(), alvo.as_ptr(), std::ptr::null(), std::ptr::null(), SW_SHOWNORMAL) };
        if (r as isize) <= 32 { Err("o Windows não abriu".into()) } else { Ok(()) }
    }

    fn tecla(u: u16, solta: bool) -> INPUT {
        let flags = KEYEVENTF_UNICODE | if solta { KEYEVENTF_KEYUP } else { 0 };
        INPUT { r#type: INPUT_KEYBOARD, Anonymous: INPUT_0 { ki: KEYBDINPUT { wVk: 0, wScan: u, dwFlags: flags, time: 0, dwExtraInfo: 0 } } }
    }

    /// Espera (até 2 segundos) Ctrl, Alt, Shift e Win serem soltos, para o texto não virar atalho, e digita.
    pub fn digitar(texto: &str) {
        for _ in 0..40 {
            // SAFETY: só lê o estado das teclas.
            let presa = [VK_CONTROL, VK_MENU, VK_SHIFT, VK_LWIN, VK_RWIN].iter().any(|&k| unsafe { GetAsyncKeyState(k as i32) } < 0);
            if !presa {
                break;
            }
            std::thread::sleep(std::time::Duration::from_millis(50));
        }
        let v: Vec<INPUT> = texto.replace("\r\n", "\n").replace('\n', "\r").encode_utf16().flat_map(|u| [tecla(u, false), tecla(u, true)]).collect();
        // SAFETY: a lista vive até o fim da chamada e o tamanho é o de um INPUT.
        unsafe { SendInput(v.len() as u32, v.as_ptr(), std::mem::size_of::<INPUT>() as i32) };
    }
}

#[cfg(not(windows))]
mod sistema {
    pub fn abrir(_: &str) -> Result<(), String> { Err("abrir por atalho só funciona no Windows".into()) }
    pub fn digitar(_: &str) {}
}

#[cfg(test)]
mod testes {
    use super::*;

    fn item(atalho: &str, acao: Acao) -> Item {
        Item { atalho: atalho.into(), nome: "Teste".into(), acao, agenda: None }
    }

    #[test]
    fn valida_atalhos_e_acoes() {
        let site = Acao::Abrir { alvo: "https://nordtool.com.br".into() };
        let sim = |_: &Path| true;
        assert!(validar(&[item("Control+Alt+KeyB", site.clone())], sim).is_ok());
        assert!(validar(&[item("KeyB", site.clone())], sim).unwrap_err().contains("Ctrl"));
        assert!(validar(&[item("Control+Alt+KeyK", site.clone())], sim).unwrap_err().contains("do NordTool"));
        assert!(validar(&[item("Control+Alt+KeyB", site.clone()), item("Control+Alt+KeyB", site.clone())], sim).unwrap_err().contains("duas"));
        assert!(validar(&[item("Control+Alt+KeyB", Acao::Digitar { texto: String::new() })], sim).is_err());
        let script = Acao::Abrir { alvo: if cfg!(windows) { r"C:\x\limpar.BAT".into() } else { "/x/limpar.BAT".into() } };
        assert!(validar(&[item("Control+Alt+KeyB", script)], sim).unwrap_err().contains(".bat"));
        assert!(validar(&[item("Control+Alt+KeyB", Acao::Abrir { alvo: "relativo.exe".into() })], sim).is_err());
        assert!(!e_site("https://") && !e_site("https://a b") && e_site("http://192.168.0.1"));
    }

    #[test]
    fn acoes_tem_as_permissoes_da_e063() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo acoes no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E063", vec!["atalho".to_string(), "entrada".to_string(), "processos".to_string()]));
    }
}
