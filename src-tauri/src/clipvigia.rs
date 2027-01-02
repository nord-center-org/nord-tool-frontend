//! Histórico do clipboard, parte 2 (SPEC-40 E036): no Exe, guardar sozinho o que for copiado no Windows. O exe ouve
//! a área de transferência só quando a pessoa liga, e só texto. O que chega fica numa fila curta na memória (nunca no
//! disco) até a tela pegar. A tela cifra e descarta o que parecer senha, como na parte 1. Fica de fora o que o próprio
//! programa marca para não entrar em histórico (os gerenciadores de senha marcam), o que vem dos programas ignorados,
//! o que o NordTool mesmo copiou e tudo enquanto a pausa durar. Passa pela ponte (módulo `clipvigia`, permissão `clip`).

use std::collections::VecDeque;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::ponte;

const MODULO: &str = "clipvigia";
const ARQUIVO: &str = "clipboard-vigia.json";
pub const MAX_IGNORADOS: usize = 30;
pub const MAX_FILA: usize = 50;
pub const MAX_TEXTO: usize = 20_000;
pub const MAX_PAUSA_MIN: u64 = 240;

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Default)]
pub struct Config {
    ligado: bool,
    ignorados: Vec<String>,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Copiado {
    texto: String,
    programa: String,
    quando: u64,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Estado {
    #[serde(flatten)]
    config: Config,
    rodando: bool,
    /// Segundos que faltam da pausa; 0 sem pausa.
    pausa: u64,
}

/// O que o programa que copiou disse sobre o conteúdo, lido dos formatos da área de transferência.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct Marcas {
    /// "ExcludeClipboardContentFromMonitorProcessing" ou "Clipboard Viewer Ignore".
    pub excluir: bool,
    /// "CanIncludeInClipboardHistory" com valor 0.
    pub fora_do_historico: bool,
    /// Quem copiou foi o próprio NordTool (como no Copiar de volta).
    pub do_nordtool: bool,
}

static PAUSA_ATE: AtomicU64 = AtomicU64::new(0);
static FILA: Mutex<VecDeque<Copiado>> = Mutex::new(VecDeque::new());
static ATUAL: Mutex<Option<(Config, PathBuf)>> = Mutex::new(None);

pub fn agora() -> u64 {
    std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0)
}

pub fn validar(c: &Config) -> Result<(), String> {
    if c.ignorados.len() > MAX_IGNORADOS {
        return Err(format!("são até {MAX_IGNORADOS} programas ignorados"));
    }
    for (i, p) in c.ignorados.iter().enumerate() {
        if p.is_empty() || p.chars().count() > 80 || p.contains(['\\', '/', ':']) || !p.to_ascii_lowercase().ends_with(".exe") {
            return Err("cada programa ignorado é o nome do arquivo .exe, como KeePass.exe".into());
        }
        if c.ignorados[..i].iter().any(|o| o.eq_ignore_ascii_case(p)) {
            return Err("o mesmo programa aparece duas vezes".into());
        }
    }
    Ok(())
}

/// Decide se o que acabou de ser copiado entra na fila.
pub fn deve_guardar(c: &Config, programa: &str, marcas: Marcas, pausa_ate: u64, agora: u64) -> bool {
    c.ligado
        && agora >= pausa_ate
        && !marcas.excluir
        && !marcas.fora_do_historico
        && !marcas.do_nordtool
        && !c.ignorados.iter().any(|i| i.eq_ignore_ascii_case(programa))
}

/// Põe na fila sem repetir o último, cortando o texto e soltando o mais antigo quando passa do limite.
pub fn enfileirar(fila: &mut VecDeque<Copiado>, texto: &str, programa: &str, quando: u64) {
    let texto: String = texto.chars().take(MAX_TEXTO).collect();
    if texto.trim().is_empty() || fila.back().is_some_and(|u| u.texto == texto) {
        return;
    }
    fila.push_back(Copiado { texto, programa: programa.chars().take(80).collect(), quando });
    while fila.len() > MAX_FILA {
        fila.pop_front();
    }
}

/// Chamado pela linha que ouve o Windows a cada cópia.
pub fn chegou(texto: &str, programa: &str, marcas: Marcas) {
    let Some((c, p)) = ATUAL.lock().ok().and_then(|a| a.clone()) else { return };
    if !deve_guardar(&c, programa, marcas, PAUSA_ATE.load(Ordering::SeqCst), agora()) || !permitido(&p) {
        return;
    }
    if let Ok(mut f) = FILA.lock() {
        enfileirar(&mut f, texto, programa, agora());
    }
}

fn pasta(app: &AppHandle) -> Result<PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

fn ler(p: &Path) -> Config {
    std::fs::read_to_string(p.join(ARQUIVO)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

fn permitido(p: &Path) -> bool {
    ponte::exigir(&ponte::CATALOGO, p, MODULO, "clip").is_ok()
}

fn aplicar(p: &Path, c: &Config) {
    if c.ligado && permitido(p) {
        if let Ok(mut a) = ATUAL.lock() {
            *a = Some((c.clone(), p.to_path_buf()));
        }
        sistema::ligar();
    } else {
        sistema::desligar();
        if let Ok(mut a) = ATUAL.lock() {
            *a = None;
        }
        if let Ok(mut f) = FILA.lock() {
            f.clear();
        }
    }
}

pub fn registrar(app: &AppHandle) {
    if let Ok(p) = pasta(app) {
        aplicar(&p, &ler(&p));
    }
}

fn estado(p: &Path) -> Estado {
    Estado { config: ler(p), rodando: sistema::rodando(), pausa: PAUSA_ATE.load(Ordering::SeqCst).saturating_sub(agora()) }
}

fn conferir(app: &AppHandle) -> Result<PathBuf, String> {
    let p = pasta(app)?;
    if let Err(e) = ponte::exigir(&ponte::CATALOGO, &p, MODULO, "clip") {
        aplicar(&p, &Config::default());
        return Err(e);
    }
    Ok(p)
}

/// Como está a captura (permissão `clip`).
#[tauri::command]
pub fn clipvigia_ler(app: AppHandle) -> Result<Estado, String> {
    Ok(estado(&conferir(&app)?))
}

/// Liga ou desliga a captura e troca os programas ignorados (permissão `clip`), e registra.
#[tauri::command]
pub fn clipvigia_salvar(app: AppHandle, config: Config) -> Result<Estado, String> {
    let p = conferir(&app)?;
    validar(&config)?;
    std::fs::create_dir_all(&p).map_err(|e| e.to_string())?;
    std::fs::write(p.join(ARQUIVO), serde_json::to_string_pretty(&config).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
    aplicar(&p, &config);
    let como = if config.ligado { "ligou" } else { "desligou" };
    ponte::registrar(&p, MODULO, "clip", format!("{como} a captura do clipboard, com {} programas ignorados", config.ignorados.len()), None)?;
    Ok(estado(&p))
}

/// Pausa a captura por alguns minutos; 0 volta a capturar (permissão `clip`).
#[tauri::command]
pub fn clipvigia_pausar(app: AppHandle, minutos: u64) -> Result<Estado, String> {
    let p = conferir(&app)?;
    if minutos > MAX_PAUSA_MIN {
        return Err(format!("a pausa vai até {MAX_PAUSA_MIN} minutos"));
    }
    PAUSA_ATE.store(if minutos == 0 { 0 } else { agora() + minutos * 60 }, Ordering::SeqCst);
    Ok(estado(&p))
}

/// Entrega o que chegou desde a última vez e esvazia a fila (permissão `clip`).
#[tauri::command]
pub fn clipvigia_pendentes(app: AppHandle) -> Result<Vec<Copiado>, String> {
    conferir(&app)?;
    Ok(FILA.lock().map(|mut f| f.drain(..).collect()).unwrap_or_default())
}

#[cfg(windows)]
mod sistema;

#[cfg(not(windows))]
mod sistema {
    pub fn ligar() {}
    pub fn desligar() {}
    pub fn rodando() -> bool { false }
}

#[cfg(test)]
mod testes {
    use super::*;

    fn cfg(ignorados: &[&str]) -> Config {
        Config { ligado: true, ignorados: ignorados.iter().map(|s| s.to_string()).collect() }
    }

    #[test]
    fn so_guarda_ligado_fora_da_pausa_e_sem_marca() {
        let c = cfg(&["KeePass.exe"]);
        assert!(deve_guardar(&c, "WINWORD.EXE", Marcas::default(), 0, 100));
        assert!(!deve_guardar(&Config::default(), "WINWORD.EXE", Marcas::default(), 0, 100));
        assert!(!deve_guardar(&c, "WINWORD.EXE", Marcas::default(), 200, 100));
        assert!(!deve_guardar(&c, "keepass.EXE", Marcas::default(), 0, 100));
        for m in [Marcas { excluir: true, ..Marcas::default() }, Marcas { fora_do_historico: true, ..Marcas::default() }, Marcas { do_nordtool: true, ..Marcas::default() }] {
            assert!(!deve_guardar(&c, "WINWORD.EXE", m, 0, 100));
        }
    }

    #[test]
    fn fila_nao_repete_o_ultimo_corta_e_tem_limite() {
        let mut f = VecDeque::new();
        enfileirar(&mut f, "a", "x.exe", 1);
        enfileirar(&mut f, "a", "x.exe", 2);
        enfileirar(&mut f, "   ", "x.exe", 3);
        assert_eq!(f.len(), 1);
        enfileirar(&mut f, &"b".repeat(MAX_TEXTO + 10), "x.exe", 4);
        assert_eq!(f.back().unwrap().texto.chars().count(), MAX_TEXTO);
        for i in 0..MAX_FILA + 5 {
            enfileirar(&mut f, &i.to_string(), "x.exe", 5);
        }
        assert_eq!(f.len(), MAX_FILA);
        assert_eq!(f.front().unwrap().texto, "5");
    }

    #[test]
    fn ignorados_sao_nomes_de_exe() {
        assert!(validar(&cfg(&["KeePass.exe", "1Password.exe"])).is_ok());
        assert!(validar(&cfg(&["C:\\x\\a.exe"])).is_err());
        assert!(validar(&cfg(&["notepad"])).is_err());
        assert!(validar(&cfg(&["a.exe", "A.EXE"])).is_err());
        let muitos: Vec<String> = (0..=MAX_IGNORADOS).map(|i| format!("p{i}.exe")).collect();
        assert!(validar(&Config { ligado: true, ignorados: muitos }).is_err());
    }

    #[test]
    fn clipvigia_tem_a_permissao_da_e036() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo clipvigia no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E036", vec!["clip".to_string()]));
    }
}
