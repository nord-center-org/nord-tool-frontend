//! Dock própria (SPEC-40 E045): no Exe, a dock (parte 1) e até 4 grupos de ícones com nome (parte 2), cada um numa
//! janelinha na área de trabalho com os programas fixados, que abrem com um clique pela paleta (E050). São camadas
//! próprias, como os widgets da E047 (por baixo das outras, sem borda, fora da barra de tarefas): nada da barra nem do
//! menu Iniciar do Windows é alterado (princípio 2). Os programas e os nomes ficam na tela, no aparelho. Pôr e tirar
//! passa pela ponte (módulo `dock`, permissão `janelas`) e entra no registro.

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
pub const MAX_GRUPOS: u8 = 4;
const GRUPO: (f64, f64) = (260.0, 200.0);

static POSICAO: Mutex<Option<(u8, i32, i32)>> = Mutex::new(None);
static GUARDANDO: AtomicBool = AtomicBool::new(false);

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Default)]
pub struct Lugar {
    ligado: bool,
    x: Option<i32>,
    y: Option<i32>,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Default)]
pub struct Config {
    ligado: bool,
    x: Option<i32>,
    y: Option<i32>,
    /// Os grupos 1 a 4 (parte 2); o arquivo da parte 1 não tem esta lista.
    #[serde(default)]
    grupos: Vec<Lugar>,
}

impl Config {
    /// Onde está cada janelinha: 0 é a dock, 1 a 4 os grupos.
    fn lugar(&self, n: u8) -> Lugar {
        if n == 0 {
            Lugar { ligado: self.ligado, x: self.x, y: self.y }
        } else {
            self.grupos.get(n as usize - 1).copied().unwrap_or_default()
        }
    }
    fn trocar(&mut self, n: u8, l: Lugar) {
        if n == 0 {
            (self.ligado, self.x, self.y) = (l.ligado, l.x, l.y);
        } else {
            while self.grupos.len() < n as usize {
                self.grupos.push(Lugar::default());
            }
            self.grupos[n as usize - 1] = l;
        }
    }
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Estado {
    ligado: bool,
    aberta: bool,
    /// Se cada grupo, de 1 a 4, está na área de trabalho.
    grupos: Vec<bool>,
}

/// O rótulo da janelinha: a dock ou `grupo-N`.
pub fn rotulo(n: u8) -> String {
    if n == 0 { JANELA.to_string() } else { format!("grupo-{n}") }
}

/// De que janelinha é um rótulo: 0 para a dock, 1 a 4 para os grupos.
pub fn de_quem(rotulo: &str) -> Option<u8> {
    if rotulo == JANELA {
        return Some(0);
    }
    rotulo.strip_prefix("grupo-").and_then(|n| n.parse::<u8>().ok()).filter(|n| (1..=MAX_GRUPOS).contains(n))
}

/// Sem lugar guardado, a dock fica centrada embaixo, acima da barra de tarefas.
pub fn embaixo(principal: Tela, escala: f64) -> (i32, i32) {
    let (x, y, w, h) = principal;
    (x + (w as i32 - (LARGURA * escala) as i32) / 2, y + h as i32 - ((ALTURA + 72.0) * escala) as i32)
}

/// Sem lugar guardado, os grupos ficam em coluna à esquerda, um embaixo do outro.
pub fn coluna(n: u8) -> impl Fn(Tela, f64) -> (i32, i32) {
    move |(x, y, _, _): Tela, escala: f64| (x + (24.0 * escala) as i32, y + ((24.0 + (n as f64 - 1.0) * (GRUPO.1 + 16.0)) * escala) as i32)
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

fn abrir(app: &AppHandle, n: u8, l: Lugar) -> Result<(), String> {
    if n == 0 {
        return abrir_janelinha(app, JANELA, "dock-mesa", (LARGURA, ALTURA), (l.x, l.y), embaixo);
    }
    // Cada grupo tem o seu lugar padrão; a função de posição precisa ser um `fn`, então cada número tem a sua.
    let padrao: fn(Tela, f64) -> (i32, i32) = match n {
        1 => |t, e| coluna(1)(t, e),
        2 => |t, e| coluna(2)(t, e),
        3 => |t, e| coluna(3)(t, e),
        _ => |t, e| coluna(4)(t, e),
    };
    abrir_janelinha(app, &rotulo(n), &format!("dock-mesa?grupo={n}"), GRUPO, (l.x, l.y), padrao)
}

fn fechar(app: &AppHandle, n: u8) {
    if let Some(j) = app.get_webview_window(&rotulo(n)) {
        let _ = j.destroy();
    }
}

pub fn registrar(app: &AppHandle) {
    let Ok(p) = pasta(app) else { return };
    let c = ler(&p);
    if ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas").is_err() {
        return;
    }
    for n in 0..=MAX_GRUPOS {
        let l = c.lugar(n);
        if l.ligado {
            let _ = abrir(app, n, l);
        }
    }
}

/// Uma janelinha foi arrastada: guarda o lugar um pouco depois de a pessoa parar.
pub fn moveu(app: &AppHandle, rotulo: &str, x: i32, y: i32) {
    let Some(n) = de_quem(rotulo) else { return };
    if let Ok(mut pos) = POSICAO.lock() {
        *pos = Some((n, x, y));
    }
    if GUARDANDO.swap(true, Ordering::SeqCst) {
        return;
    }
    let app = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_millis(700));
        GUARDANDO.store(false, Ordering::SeqCst);
        let (Ok(p), Some((n, x, y))) = (pasta(&app), POSICAO.lock().ok().and_then(|pos| *pos)) else { return };
        let mut c = ler(&p);
        let l = c.lugar(n);
        if l.ligado {
            c.trocar(n, Lugar { x: Some(x), y: Some(y), ..l });
            let _ = gravar(&p, &c);
        }
    });
}

/// Alt+F4 numa janelinha: desliga como pela tela.
pub fn fechou(app: &AppHandle, rotulo: &str) {
    let Some(n) = de_quem(rotulo) else { return };
    if let Ok(p) = pasta(app) {
        let mut c = ler(&p);
        c.trocar(n, Lugar { ligado: false, ..c.lugar(n) });
        let _ = gravar(&p, &c);
        let _ = ponte::registrar(&p, MODULO, "janelas", format!("Fechou {} da área de trabalho", nome(n)), None);
    }
    fechar(app, n);
}

fn nome(n: u8) -> String {
    if n == 0 { "a dock".into() } else { format!("o grupo {n}") }
}

fn estado(app: &AppHandle, c: &Config) -> Estado {
    Estado { ligado: c.ligado, aberta: app.get_webview_window(JANELA).is_some(), grupos: (1..=MAX_GRUPOS).map(|n| c.lugar(n).ligado).collect() }
}

/// Se a dock e os grupos estão ligados (permissão `janelas`).
#[tauri::command]
pub fn dock_ler(app: AppHandle) -> Result<Estado, String> {
    let p = pasta(&app)?;
    if let Err(e) = ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas") {
        for n in 0..=MAX_GRUPOS {
            fechar(&app, n);
        }
        return Err(e);
    }
    Ok(estado(&app, &ler(&p)))
}

/// Põe ou tira a dock (grupo 0, o padrão) ou um grupo de 1 a 4 da área de trabalho (permissão `janelas`), e registra.
#[tauri::command]
pub fn dock_mostrar(app: AppHandle, ligar: bool, grupo: Option<u8>) -> Result<Estado, String> {
    let n = grupo.unwrap_or(0);
    if n > MAX_GRUPOS {
        return Err(format!("são até {MAX_GRUPOS} grupos"));
    }
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "janelas")?;
    let mut c = ler(&p);
    let l = Lugar { ligado: ligar, ..c.lugar(n) };
    c.trocar(n, l);
    gravar(&p, &c)?;
    if ligar {
        abrir(&app, n, l)?;
    } else {
        fechar(&app, n);
    }
    let como = if ligar { "Pôs" } else { "Tirou" };
    ponte::registrar(&p, MODULO, "janelas", format!("{como} {} na área de trabalho", nome(n)), None)?;
    Ok(estado(&app, &c))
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
    fn grupos_em_coluna_e_rotulos() {
        assert_eq!(coluna(1)((0, 0, 1920, 1080), 1.0), (24, 24));
        assert_eq!(coluna(2)((0, 0, 1920, 1080), 1.0), (24, 240));
        assert_eq!((rotulo(0), rotulo(3)), ("dock-mesa".to_string(), "grupo-3".to_string()));
        assert_eq!((de_quem("dock-mesa"), de_quem("grupo-4"), de_quem("grupo-5"), de_quem("principal")), (Some(0), Some(4), None, None));
    }

    #[test]
    fn config_da_parte_1_continua_valendo() {
        let mut c: Config = serde_json::from_str(r#"{"ligado":true,"x":10,"y":20}"#).unwrap();
        assert_eq!(c.lugar(0), Lugar { ligado: true, x: Some(10), y: Some(20) });
        assert!(!c.lugar(3).ligado);
        c.trocar(3, Lugar { ligado: true, x: None, y: None });
        assert_eq!((c.grupos.len(), c.lugar(3).ligado, c.lugar(1).ligado), (3, true, false));
    }

    #[test]
    fn dock_tem_a_permissao_da_e045() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo dock no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E045", vec!["janelas".to_string()]));
    }
}
