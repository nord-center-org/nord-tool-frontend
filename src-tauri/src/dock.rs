//! Dock própria, parte 1 (SPEC-40 E045): no Exe, uma janelinha na área de trabalho com até 8 programas fixados, que
//! abrem com um clique pela paleta (E050). É uma camada própria, como os widgets da E047 (mesma janelinha: por baixo
//! das outras, sem borda, fora da barra de tarefas): nada da barra nem do menu Iniciar do Windows é alterado
//! (princípio 2). Os programas fixados ficam na tela, no aparelho. Ligar e desligar passa pela ponte (módulo `dock`,
//! permissão `janelas`) e entra no registro.

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::mesa::{abrir_janelinha, Tela};
use crate::ponte;

pub const JANELA: &str = "dock-mesa";
const MODULO: &str = "dock";
const ARQUIVO: &str = "dock.json";
const LARGURA: f64 = 520.0;
const ALTURA: f64 = 84.0;

static POSICAO: Mutex<Option<(i32, i32)>> = Mutex::new(None);
static GUARDANDO: AtomicBool = AtomicBool::new(false);

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Default)]
pub struct Config {
    ligado: bool,
    x: Option<i32>,
    y: Option<i32>,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Estado {
    ligado: bool,
    aberta: bool,
}

/// Sem lugar guardado, a dock fica centrada embaixo, acima da barra de tarefas.
pub fn embaixo(principal: Tela, escala: f64) -> (i32, i32) {
    let (x, y, w, h) = principal;
    (x + (w as i32 - (LARGURA * escala) as i32) / 2, y + h as i32 - ((ALTURA + 72.0) * escala) as i32)
}

fn pasta(app: &AppHandle) -> Result<PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

fn ler(p: &Path) -> Config {
    std::fs::read_to_string(p.join(ARQUIVO)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

fn gravar(p: &Path, c: &Config) -> Result<(), String> {
    std::fs::create_dir_all(p).map_err(|e| e.to_string())?;
    std::fs::write(p.join(ARQUIVO), serde_json::to_string_pretty(c).map_err(|e| e.to_string())?).map_err(|e| e.to_string())
}

fn abrir(app: &AppHandle, c: &Config) -> Result<(), String> {
    abrir_janelinha(app, JANELA, "dock-mesa", (LARGURA, ALTURA), (c.x, c.y), embaixo)
}

fn fechar(app: &AppHandle) {
    if let Some(j) = app.get_webview_window(JANELA) {
        let _ = j.destroy();
    }
}

pub fn registrar(app: &AppHandle) {
    let Ok(p) = pasta(app) else { return };
    let c = ler(&p);
    if c.ligado && ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas").is_ok() {
        let _ = abrir(app, &c);
    }
}

/// A dock foi arrastada: guarda o lugar um pouco depois de a pessoa parar.
pub fn moveu(app: &AppHandle, x: i32, y: i32) {
    if let Ok(mut pos) = POSICAO.lock() {
        *pos = Some((x, y));
    }
    if GUARDANDO.swap(true, Ordering::SeqCst) {
        return;
    }
    let app = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_millis(700));
        GUARDANDO.store(false, Ordering::SeqCst);
        let (Ok(p), Some((x, y))) = (pasta(&app), POSICAO.lock().ok().and_then(|pos| *pos)) else { return };
        let mut c = ler(&p);
        if c.ligado {
            c.x = Some(x);
            c.y = Some(y);
            let _ = gravar(&p, &c);
        }
    });
}

/// Alt+F4 na dock: desliga como pela tela.
pub fn fechou(app: &AppHandle) {
    if let Ok(p) = pasta(app) {
        let _ = gravar(&p, &Config { ligado: false, ..ler(&p) });
        let _ = ponte::registrar(&p, MODULO, "janelas", "Fechou a dock da área de trabalho".into(), None);
    }
    fechar(app);
}

/// Se a dock está ligada e aberta (permissão `janelas`).
#[tauri::command]
pub fn dock_ler(app: AppHandle) -> Result<Estado, String> {
    let p = pasta(&app)?;
    if let Err(e) = ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas") {
        fechar(&app);
        return Err(e);
    }
    Ok(Estado { ligado: ler(&p).ligado, aberta: app.get_webview_window(JANELA).is_some() })
}

/// Põe ou tira a dock da área de trabalho (permissão `janelas`), e registra.
#[tauri::command]
pub fn dock_mostrar(app: AppHandle, ligar: bool) -> Result<Estado, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas")?;
    let c = Config { ligado: ligar, ..ler(&p) };
    gravar(&p, &c)?;
    if ligar {
        abrir(&app, &c)?;
    } else {
        fechar(&app);
    }
    let como = if ligar { "Pôs" } else { "Tirou" };
    ponte::registrar(&p, MODULO, "janelas", format!("{como} a dock na área de trabalho"), None)?;
    Ok(Estado { ligado: ligar, aberta: app.get_webview_window(JANELA).is_some() })
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn sem_lugar_fica_centrada_embaixo() {
        assert_eq!(embaixo((0, 0, 1920, 1080), 1.0), (700, 924));
        assert_eq!(embaixo((1920, 0, 1280, 1024), 1.0), (2300, 868));
    }

    #[test]
    fn dock_tem_a_permissao_da_e045() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo dock no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E045", vec!["janelas".to_string()]));
    }
}
