//! Widgets, parte 3 (SPEC-40 E047): no Exe, os widgets viram uma janelinha fixa na área de trabalho. Ela fica por
//! baixo das outras janelas (nunca por cima de um jogo ou de um programa em tela cheia), não aparece na barra de
//! tarefas, não tem borda nem pega o foco ao abrir, e volta para o lugar em que a pessoa a deixou. Ligar e desligar
//! passa pela ponte (módulo `mesa`, permissão `janelas`) e entra no registro. A janelinha só tem a capacidade `mesa`:
//! arrastar, fechar a si mesma e as leituras que os widgets já usam.

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, PhysicalPosition, WebviewUrl, WebviewWindowBuilder};

use crate::ponte;

pub const JANELA: &str = "widgets-mesa";
const MODULO: &str = "mesa";
const ARQUIVO: &str = "widgets-mesa.json";
const LARGURA: f64 = 300.0;
const ALTURA: f64 = 230.0;

static POSICAO: Mutex<Option<(i32, i32)>> = Mutex::new(None);
static GUARDANDO: AtomicBool = AtomicBool::new(false);

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Default)]
pub struct Config {
    ligado: bool,
    /// Onde a janelinha ficou, em pixels da tela.
    x: Option<i32>,
    y: Option<i32>,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Estado {
    ligado: bool,
    aberta: bool,
}

/// Retângulo de um monitor: x, y, largura e altura em pixels.
pub type Tela = (i32, i32, u32, u32);

/// O canto de cima da janelinha guardado só vale se estiver dentro de algum monitor ligado agora.
pub(crate) fn dentro(x: i32, y: i32, telas: &[Tela]) -> bool {
    telas.iter().any(|&(tx, ty, w, h)| x >= tx && y >= ty && (x as i64) < tx as i64 + w as i64 - 40 && (y as i64) < ty as i64 + h as i64 - 40)
}

/// Sem lugar guardado (ou fora das telas), fica no canto de cima à direita do monitor principal.
pub fn canto(principal: Tela, escala: f64) -> (i32, i32) {
    let (x, y, w, _) = principal;
    (x + w as i32 - ((LARGURA + 24.0) * escala) as i32, y + (24.0 * escala) as i32)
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

/// Abre uma janelinha própria por baixo das outras, sem borda, sem barra de tarefas e sem tirar o foco, no lugar
/// guardado (se ainda estiver dentro de um monitor) ou no lugar padrão de cada uma. Serve aos widgets e à dock (E045).
pub(crate) fn abrir_janelinha(app: &AppHandle, rotulo: &str, rota: &str, tamanho: (f64, f64), guardado: (Option<i32>, Option<i32>), padrao: fn(Tela, f64) -> (i32, i32)) -> Result<(), String> {
    if app.get_webview_window(rotulo).is_some() {
        return Ok(());
    }
    let j = WebviewWindowBuilder::new(app, rotulo, WebviewUrl::App(rota.into()))
        .title("NordTool")
        .inner_size(tamanho.0, tamanho.1)
        .decorations(false)
        .resizable(false)
        .maximizable(false)
        .minimizable(false)
        .skip_taskbar(true)
        .always_on_bottom(true)
        .focused(false)
        .shadow(false)
        .visible(false)
        .build()
        .map_err(|_| "o Windows não abriu a janelinha".to_string())?;
    let telas: Vec<Tela> = app.available_monitors().unwrap_or_default().iter().map(|m| (m.position().x, m.position().y, m.size().width, m.size().height)).collect();
    let (x, y) = match guardado {
        (Some(x), Some(y)) if dentro(x, y, &telas) => (x, y),
        _ => app.primary_monitor().ok().flatten().map(|m| padrao((m.position().x, m.position().y, m.size().width, m.size().height), m.scale_factor())).unwrap_or((40, 40)),
    };
    let _ = j.set_position(PhysicalPosition::new(x, y));
    j.show().map_err(|e| e.to_string())
}

fn abrir(app: &AppHandle, c: &Config) -> Result<(), String> {
    abrir_janelinha(app, JANELA, "widgets-mesa", (LARGURA, ALTURA), (c.x, c.y), canto)
}

fn fechar(app: &AppHandle) {
    if let Some(j) = app.get_webview_window(JANELA) {
        let _ = j.destroy();
    }
}

/// Abre a janelinha ao iniciar, se ficou ligada e a permissão segue dada.
pub fn registrar(app: &AppHandle) {
    let Ok(p) = pasta(app) else { return };
    let c = ler(&p);
    if c.ligado && ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas").is_ok() {
        let _ = abrir(app, &c);
    }
}

/// A janelinha foi arrastada: guarda o lugar um pouco depois de a pessoa parar, para não gravar a cada pixel.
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

/// Alt+F4 ou o X da janelinha: desliga como pela tela.
pub fn fechou(app: &AppHandle) {
    if let Ok(p) = pasta(app) {
        let c = Config { ligado: false, ..ler(&p) };
        let _ = gravar(&p, &c);
        let _ = ponte::registrar(&p, MODULO, "janelas", "Fechou a janelinha dos widgets na área de trabalho".into(), None);
    }
    fechar(app);
}

/// Se a janelinha está ligada e aberta (permissão `janelas`).
#[tauri::command]
pub fn mesa_ler(app: AppHandle) -> Result<Estado, String> {
    let p = pasta(&app)?;
    if let Err(e) = ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas") {
        fechar(&app);
        return Err(e);
    }
    Ok(Estado { ligado: ler(&p).ligado, aberta: app.get_webview_window(JANELA).is_some() })
}

/// Liga ou desliga a janelinha na área de trabalho (permissão `janelas`), e registra.
#[tauri::command]
pub fn mesa_mostrar(app: AppHandle, ligar: bool) -> Result<Estado, String> {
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
    ponte::registrar(&p, MODULO, "janelas", format!("{como} a janelinha dos widgets na área de trabalho"), None)?;
    Ok(Estado { ligado: ligar, aberta: app.get_webview_window(JANELA).is_some() })
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn lugar_guardado_so_vale_dentro_de_um_monitor() {
        let telas = [(0, 0, 1920, 1080), (1920, 0, 1280, 1024)];
        assert!(dentro(100, 100, &telas));
        assert!(dentro(2000, 500, &telas));
        assert!(!dentro(-300, 100, &telas));
        assert!(!dentro(1900, 1070, &telas));
        assert!(!dentro(100, 100, &[]));
    }

    #[test]
    fn sem_lugar_fica_em_cima_a_direita() {
        assert_eq!(canto((0, 0, 1920, 1080), 1.0), (1596, 24));
        assert_eq!(canto((0, 0, 3840, 2160), 2.0), (3192, 48));
    }

    #[test]
    fn mesa_tem_a_permissao_da_e047() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo mesa no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E047", vec!["janelas".to_string()]));
    }
}
