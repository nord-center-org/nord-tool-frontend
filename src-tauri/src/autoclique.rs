//! Auto-clique, parte 1 (SPEC-40 E061): clica sozinho onde o mouse está, no intervalo escolhido, e Ctrl+Alt+K liga e
//! desliga de qualquer programa. Trava de segurança: levar o mouse ao canto de cima à esquerda da tela para na hora,
//! e o limite de cliques para sozinho. Passa pela ponte (módulo `autoclique`, permissões `entrada` e `atalho`) e cada
//! ligar e desligar entra no registro.
//! Parte 2: pontos marcados. Com uma lista de pontos, cada volta leva o mouse a cada ponto e clica ali; mexer no
//! mouse no meio (mais de 8 pixels de onde o NordTool o deixou) para na hora.

use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};

use crate::ponte;

pub const MODULO: &str = "autoclique";
pub const MIN_MS: u64 = 20;
pub const MAX_MS: u64 = 60 * 60 * 1000;
pub const MAX_CLIQUES: u64 = 1_000_000;
/// Pela tela, o primeiro clique espera 3 segundos: dá tempo de levar o mouse até onde clicar (e não clica no próprio botão).
pub const ESPERA_TELA_MS: u64 = 3000;

static RODANDO: AtomicBool = AtomicBool::new(false);
static FEITOS: AtomicU64 = AtomicU64::new(0);
static GERACAO: AtomicU64 = AtomicU64::new(0);
static ATALHO: AtomicBool = AtomicBool::new(false);
pub const MAX_PONTOS: usize = 20;
static PONTOS: Mutex<Vec<[i32; 2]>> = Mutex::new(Vec::new());
static CONFIG: Mutex<Config> = Mutex::new(Config { intervalo_ms: 100, botao: Botao::Esquerdo, duplo: false, limite: 0 });

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum Botao {
    Esquerdo,
    Direito,
    Meio,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq)]
pub struct Config {
    intervalo_ms: u64,
    botao: Botao,
    duplo: bool,
    /// 0 = sem limite (até desligar).
    limite: u64,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Estado {
    config: Config,
    rodando: bool,
    feitos: u64,
    atalho: bool,
    pontos: Vec<[i32; 2]>,
}

pub fn validar(c: &Config) -> Result<(), String> {
    if !(MIN_MS..=MAX_MS).contains(&c.intervalo_ms) {
        return Err(format!("o intervalo vai de {MIN_MS} milissegundos a 1 hora"));
    }
    if c.limite > MAX_CLIQUES {
        return Err("o limite vai até 1 milhão de cliques".into());
    }
    Ok(())
}

/// O canto de cima à esquerda (até 2 pixels) é a trava: o mouse ali para o auto-clique.
pub fn no_canto(x: i32, y: i32) -> bool {
    x <= 1 && y <= 1
}

/// Com pontos marcados: a pessoa mexeu no mouse se ele está a mais de 8 pixels de onde o NordTool o deixou.
pub fn mexeu(deixado: [i32; 2], agora: (i32, i32)) -> bool {
    (deixado[0] - agora.0).abs() > 8 || (deixado[1] - agora.1).abs() > 8
}

pub fn atalho() -> Shortcut {
    "Control+Alt+KeyK".parse().expect("atalho interno do auto-clique")
}

/// O atalho é do auto-clique só quando este módulo o registrou; se outro uso já tem a combinação, segue com ele.
pub fn e_do_autoclique(apertado: &Shortcut) -> bool {
    *apertado == atalho() && ATALHO.load(Ordering::SeqCst)
}

fn pasta(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

fn estado() -> Estado {
    let config = *CONFIG.lock().unwrap_or_else(|e| e.into_inner());
    let pontos = PONTOS.lock().map(|p| p.clone()).unwrap_or_default();
    Estado { config, rodando: RODANDO.load(Ordering::SeqCst), feitos: FEITOS.load(Ordering::SeqCst), atalho: ATALHO.load(Ordering::SeqCst), pontos }
}

fn ligar(p: &std::path::Path, origem: &str, espera_ms: u64) -> Result<(), String> {
    let c = *CONFIG.lock().map_err(|_| "estado travado")?;
    validar(&c)?;
    let pontos = PONTOS.lock().map_err(|_| "estado travado")?.clone();
    let minha = GERACAO.fetch_add(1, Ordering::SeqCst) + 1;
    FEITOS.store(0, Ordering::SeqCst);
    RODANDO.store(true, Ordering::SeqCst);
    std::thread::spawn(move || {
        for _ in 0..espera_ms / 100 {
            if GERACAO.load(Ordering::SeqCst) != minha {
                return;
            }
            std::thread::sleep(std::time::Duration::from_millis(100));
        }
        let mut deixado: Option<[i32; 2]> = None;
        let mut i = 0usize;
        while GERACAO.load(Ordering::SeqCst) == minha {
            let agora = sistema::cursor();
            if agora.is_some_and(|(x, y)| no_canto(x, y)) || deixado.zip(agora).is_some_and(|(d, a)| mexeu(d, a)) {
                break;
            }
            if let Some(&alvo) = pontos.get(i % pontos.len().max(1)) {
                sistema::levar(alvo);
                deixado = Some(alvo);
                std::thread::sleep(std::time::Duration::from_millis(15));
            }
            sistema::clicar(c.botao, c.duplo);
            i += 1;
            let n = FEITOS.fetch_add(1, Ordering::SeqCst) + 1;
            if c.limite != 0 && n >= c.limite {
                break;
            }
            std::thread::sleep(std::time::Duration::from_millis(c.intervalo_ms));
        }
        if GERACAO.load(Ordering::SeqCst) == minha {
            RODANDO.store(false, Ordering::SeqCst);
        }
    });
    let limite = if c.limite == 0 { "sem limite".to_string() } else { format!("até {} cliques", c.limite) };
    ponte::registrar(p, MODULO, "entrada", format!("Ligou o auto-clique {origem}: a cada {} ms, {limite}", c.intervalo_ms), None)?;
    Ok(())
}

fn desligar(p: &std::path::Path, origem: &str) -> Result<(), String> {
    GERACAO.fetch_add(1, Ordering::SeqCst);
    RODANDO.store(false, Ordering::SeqCst);
    ponte::registrar(p, MODULO, "entrada", format!("Desligou o auto-clique {origem} depois de {} cliques", FEITOS.load(Ordering::SeqCst)), None)?;
    Ok(())
}

/// O que o Ctrl+Alt+K faz: liga se estava parado, desliga se estava rodando. Confere as duas permissões a cada vez.
pub fn alternar(app: &AppHandle) {
    let Ok(p) = pasta(app) else { return };
    if ponte::exigir(&ponte::CATALOGO, &p, MODULO, "atalho").is_err() || ponte::exigir(&ponte::CATALOGO, &p, MODULO, "entrada").is_err() {
        return;
    }
    let _ = if RODANDO.load(Ordering::SeqCst) { desligar(&p, "pelo atalho") } else { ligar(&p, "pelo atalho", 0) };
}

/// O estado e a configuração. Com a permissão `atalho` desligada, o atalho que estava valendo é solto aqui.
#[tauri::command]
pub fn autoclique_estado(app: AppHandle) -> Result<Estado, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "entrada")?;
    if ATALHO.load(Ordering::SeqCst) && ponte::exigir(&ponte::CATALOGO, &p, MODULO, "atalho").is_err() {
        let _ = app.global_shortcut().unregister(atalho());
        ATALHO.store(false, Ordering::SeqCst);
    }
    Ok(estado())
}

/// Guarda a configuração (permissão `entrada`). Vale para o próximo ligar.
#[tauri::command]
pub fn autoclique_configurar(app: AppHandle, config: Config) -> Result<Estado, String> {
    ponte::exigir(&ponte::CATALOGO, &pasta(&app)?, MODULO, "entrada")?;
    validar(&config)?;
    *CONFIG.lock().map_err(|_| "estado travado")? = config;
    Ok(estado())
}

/// Guarda os pontos marcados, até 20 (permissão `entrada`). Lista vazia volta a clicar onde o mouse está.
#[tauri::command]
pub fn autoclique_pontos(app: AppHandle, pontos: Vec<[i32; 2]>) -> Result<Estado, String> {
    ponte::exigir(&ponte::CATALOGO, &pasta(&app)?, MODULO, "entrada")?;
    if pontos.len() > MAX_PONTOS {
        return Err(format!("são até {MAX_PONTOS} pontos"));
    }
    if RODANDO.load(Ordering::SeqCst) {
        return Err("pare o auto click antes de mudar os pontos".into());
    }
    *PONTOS.lock().map_err(|_| "estado travado")? = pontos;
    Ok(estado())
}

/// Onde o mouse está agora, para marcar um ponto (permissão `entrada`).
#[tauri::command]
pub fn autoclique_posicao(app: AppHandle) -> Result<[i32; 2], String> {
    ponte::exigir(&ponte::CATALOGO, &pasta(&app)?, MODULO, "entrada")?;
    sistema::cursor().map(|(x, y)| [x, y]).ok_or_else(|| "não consegui ler onde o mouse está".into())
}

/// Liga ou desliga pela tela (permissão `entrada`).
#[tauri::command]
pub fn autoclique_rodar(app: AppHandle, ligado: bool) -> Result<Estado, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "entrada")?;
    if ligado { ligar(&p, "pela tela", ESPERA_TELA_MS)? } else { desligar(&p, "pela tela")? }
    Ok(estado())
}

/// Liga ou solta o Ctrl+Alt+K (permissão `atalho`). Se outro programa já usa a combinação, avisa.
#[tauri::command]
pub fn autoclique_atalho(app: AppHandle, ligar: bool) -> Result<Estado, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "atalho")?;
    if ligar && !ATALHO.load(Ordering::SeqCst) {
        app.global_shortcut().register(atalho()).map_err(|_| "o Ctrl+Alt+K já está em uso por outro atalho ou programa")?;
        ATALHO.store(true, Ordering::SeqCst);
    } else if !ligar && ATALHO.load(Ordering::SeqCst) {
        let _ = app.global_shortcut().unregister(atalho());
        ATALHO.store(false, Ordering::SeqCst);
    }
    Ok(estado())
}

#[cfg(windows)]
mod sistema {
    use super::Botao;
    use windows_sys::Win32::Foundation::POINT;
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
        SendInput, INPUT, INPUT_0, INPUT_MOUSE, MOUSEEVENTF_LEFTDOWN, MOUSEEVENTF_LEFTUP, MOUSEEVENTF_MIDDLEDOWN, MOUSEEVENTF_MIDDLEUP,
        MOUSEEVENTF_RIGHTDOWN, MOUSEEVENTF_RIGHTUP, MOUSEINPUT,
    };
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetCursorPos, SetCursorPos};

    /// Leva o mouse a um ponto da tela (em pixels da área de trabalho inteira, como o GetCursorPos devolve).
    pub fn levar(p: [i32; 2]) {
        // SAFETY: só move o ponteiro do mouse.
        unsafe { SetCursorPos(p[0], p[1]) };
    }

    pub fn cursor() -> Option<(i32, i32)> {
        let mut p = POINT { x: 0, y: 0 };
        // SAFETY: só lê a posição do mouse num POINT local.
        (unsafe { GetCursorPos(&mut p) } != 0).then_some((p.x, p.y))
    }

    fn evento(flags: u32) -> INPUT {
        INPUT { r#type: INPUT_MOUSE, Anonymous: INPUT_0 { mi: MOUSEINPUT { dx: 0, dy: 0, mouseData: 0, dwFlags: flags, time: 0, dwExtraInfo: 0 } } }
    }

    /// Aperta e solta o botão onde o mouse está (duas vezes, no duplo). Sem mover o mouse.
    pub fn clicar(botao: Botao, duplo: bool) {
        let (d, u) = match botao {
            Botao::Esquerdo => (MOUSEEVENTF_LEFTDOWN, MOUSEEVENTF_LEFTUP),
            Botao::Direito => (MOUSEEVENTF_RIGHTDOWN, MOUSEEVENTF_RIGHTUP),
            Botao::Meio => (MOUSEEVENTF_MIDDLEDOWN, MOUSEEVENTF_MIDDLEUP),
        };
        let mut v = vec![evento(d), evento(u)];
        if duplo {
            v.extend([evento(d), evento(u)]);
        }
        // SAFETY: a lista vive até o fim da chamada e o tamanho é o de um INPUT.
        unsafe { SendInput(v.len() as u32, v.as_ptr(), std::mem::size_of::<INPUT>() as i32) };
    }
}

#[cfg(not(windows))]
mod sistema {
    use super::Botao;
    pub fn cursor() -> Option<(i32, i32)> { None }
    pub fn levar(_: [i32; 2]) {}
    pub fn clicar(_: Botao, _: bool) {}
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn valida_intervalo_e_limite() {
        let c = Config { intervalo_ms: 100, botao: Botao::Esquerdo, duplo: false, limite: 0 };
        assert!(validar(&c).is_ok());
        assert!(validar(&Config { intervalo_ms: 19, ..c }).is_err());
        assert!(validar(&Config { intervalo_ms: MAX_MS + 1, ..c }).is_err());
        assert!(validar(&Config { limite: MAX_CLIQUES + 1, ..c }).is_err());
        assert!(no_canto(0, 0) && no_canto(1, -3) && !no_canto(2, 0) && !no_canto(500, 1));
        assert!(!mexeu([100, 100], (108, 92)) && mexeu([100, 100], (109, 100)) && mexeu([-1920, 0], (-1900, 0)));
    }

    #[test]
    fn atalho_nao_colide_com_os_outros() {
        assert_ne!(atalho(), "Alt+Space".parse::<Shortcut>().unwrap());
        assert_ne!(atalho(), crate::topo::atalho());
    }

    #[test]
    fn autoclique_tem_as_permissoes_da_e061() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo autoclique no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E061", vec!["entrada".to_string(), "atalho".to_string()]));
    }
}
