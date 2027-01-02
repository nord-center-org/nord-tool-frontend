//! Macros, parte 1 (SPEC-40 E062): grava cliques e teclas de atalho e repete depois. A gravação só começa quando
//! a pessoa aperta Gravar e para no Ctrl+Alt+M ou no botão Parar (e sozinha em 10 minutos). Letras e números
//! soltos nunca são gravados, para nenhuma senha ou texto digitado ir parar no arquivo: só entram teclas com Ctrl,
//! Alt ou Win e as teclas especiais (Enter, Tab, Esc, setas, F1 a F24…). Texto pronto entra à mão, como passo
//! Digitar. Cliques nas janelas do próprio NordTool e eventos que outro programa simulou ficam de fora. Repetir
//! para no canto de cima à esquerda ou se a pessoa mexer no mouse. Passa pela ponte (módulo `macros`, `entrada`,
//! `atalho` e `arq.escrever`), e gravar, salvar e repetir entram no registro.

use std::path::Path;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::ponte;

const MODULO: &str = "macros";
const ARQUIVO: &str = "macros.json";
pub const MAX_MACROS: usize = 50;
pub const MAX_PASSOS: usize = 2000;
pub const MAX_ESPERA_MS: u64 = 60_000;
pub const MAX_TEXTO: usize = 2000;
const MAX_GRAVACAO_S: u64 = 600;

static GRAVANDO: AtomicBool = AtomicBool::new(false);
static GRAVADOS: Mutex<Vec<Passo>> = Mutex::new(Vec::new());
static REPETINDO: AtomicBool = AtomicBool::new(false);
static GERACAO: AtomicU64 = AtomicU64::new(0);

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum Botao {
    Esquerdo,
    Direito,
    Meio,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(tag = "tipo", rename_all = "lowercase")]
pub enum Passo {
    Clique { x: i32, y: i32, botao: Botao, espera_ms: u64 },
    Tecla { vk: u16, ctrl: bool, alt: bool, shift: bool, win: bool, espera_ms: u64 },
    Texto { texto: String, espera_ms: u64 },
}

impl Passo {
    fn espera(&self) -> u64 {
        match self {
            Passo::Clique { espera_ms, .. } | Passo::Tecla { espera_ms, .. } | Passo::Texto { espera_ms, .. } => *espera_ms,
        }
    }
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Macro {
    nome: String,
    passos: Vec<Passo>,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Estado {
    gravando: bool,
    gravados: usize,
    repetindo: bool,
}

/// Teclas especiais que entram na gravação mesmo sem Ctrl, Alt ou Win (nenhuma escreve letra ou número).
pub fn especial(vk: u16) -> bool {
    matches!(vk, 0x08 | 0x09 | 0x0D | 0x1B | 0x21..=0x28 | 0x2D | 0x2E | 0x70..=0x87)
}

fn modificador(vk: u16) -> bool {
    matches!(vk, 0x10 | 0x11 | 0x12 | 0x5B | 0x5C | 0xA0..=0xA5)
}

/// O que a gravação guarda de uma tecla apertada: só atalho (com Ctrl, Alt ou Win) ou tecla especial.
pub fn grava_tecla(vk: u16, ctrl: bool, alt: bool, win: bool) -> bool {
    !modificador(vk) && (ctrl || alt || win || especial(vk))
}

/// Ctrl+Alt+M para a gravação e não entra nela.
pub fn e_parar(vk: u16, ctrl: bool, alt: bool) -> bool {
    vk == 0x4D && ctrl && alt
}

pub fn validar(lista: &[Macro]) -> Result<(), String> {
    if lista.len() > MAX_MACROS {
        return Err(format!("são até {MAX_MACROS} macros"));
    }
    for m in lista {
        if m.nome.trim().is_empty() || m.nome.chars().count() > 60 {
            return Err("cada macro precisa de um nome de até 60 letras".into());
        }
        if lista.iter().filter(|o| o.nome == m.nome).count() > 1 {
            return Err(format!("{} aparece duas vezes", m.nome));
        }
        if m.passos.is_empty() || m.passos.len() > MAX_PASSOS {
            return Err(format!("cada macro tem de 1 a {MAX_PASSOS} passos"));
        }
        for p in &m.passos {
            if p.espera() > MAX_ESPERA_MS {
                return Err("cada espera vai até 60 segundos".into());
            }
            match p {
                Passo::Tecla { vk, ctrl, alt, win, .. } if !grava_tecla(*vk, *ctrl, *alt, *win) => {
                    return Err("tecla solta de letra ou número não entra; use um passo Digitar".into())
                }
                Passo::Texto { texto, .. } if texto.is_empty() || texto.chars().count() > MAX_TEXTO => {
                    return Err(format!("o texto vai de 1 a {MAX_TEXTO} letras"))
                }
                _ => {}
            }
        }
    }
    Ok(())
}

fn pasta(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

fn ler(p: &Path) -> Vec<Macro> {
    std::fs::read_to_string(p.join(ARQUIVO)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

fn gravar_arquivo(p: &Path, lista: &[Macro]) -> Result<(), String> {
    validar(lista)?;
    std::fs::create_dir_all(p).map_err(|e| e.to_string())?;
    std::fs::write(p.join(ARQUIVO), serde_json::to_string_pretty(lista).map_err(|e| e.to_string())?).map_err(|e| e.to_string())
}

fn estado() -> Estado {
    let gravados = GRAVADOS.lock().map(|g| g.len()).unwrap_or(0);
    Estado { gravando: GRAVANDO.load(Ordering::SeqCst), gravados, repetindo: REPETINDO.load(Ordering::SeqCst) }
}

/// As macros salvas (permissão `entrada`).
#[tauri::command]
pub fn macros_listar(app: AppHandle) -> Result<Vec<Macro>, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "entrada")?;
    Ok(ler(&p))
}

#[tauri::command]
pub fn macros_estado(app: AppHandle) -> Result<Estado, String> {
    ponte::exigir(&ponte::CATALOGO, &pasta(&app)?, MODULO, "entrada")?;
    Ok(estado())
}

/// Começa a gravar (permissões `entrada` e `atalho`, pelo Ctrl+Alt+M que para).
#[tauri::command]
pub fn macros_gravar(app: AppHandle) -> Result<Estado, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "entrada")?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "atalho")?;
    if REPETINDO.load(Ordering::SeqCst) {
        return Err("pare a macro que está repetindo antes de gravar".into());
    }
    if GRAVANDO.swap(true, Ordering::SeqCst) {
        return Ok(estado());
    }
    GRAVADOS.lock().map_err(|_| "estado travado")?.clear();
    sistema::gravar(MAX_GRAVACAO_S);
    ponte::registrar(&p, MODULO, "entrada", "Começou a gravar uma macro".into(), None)?;
    Ok(estado())
}

/// Para de gravar e, com um nome, salva a gravação como macro nova ou no lugar da de mesmo nome (`arq.escrever`).
#[tauri::command]
pub fn macros_parar_gravacao(app: AppHandle, nome: Option<String>) -> Result<Estado, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "entrada")?;
    sistema::parar_gravacao();
    GRAVANDO.store(false, Ordering::SeqCst);
    let passos = std::mem::take(&mut *GRAVADOS.lock().map_err(|_| "estado travado")?);
    if let Some(nome) = nome.map(|n| n.trim().to_string()).filter(|n| !n.is_empty()) {
        ponte::exigir(&ponte::CATALOGO, &p, MODULO, "arq.escrever")?;
        if passos.is_empty() {
            return Err("a gravação não pegou nenhum clique ou atalho".into());
        }
        let mut lista: Vec<Macro> = ler(&p).into_iter().filter(|m| m.nome != nome).collect();
        let n = passos.len();
        lista.push(Macro { nome: nome.clone(), passos });
        gravar_arquivo(&p, &lista)?;
        ponte::registrar(&p, MODULO, "arq.escrever", format!("Salvou a macro {nome} com {n} passos"), None)?;
    }
    Ok(estado())
}

/// Grava a lista inteira, depois de editar ou tirar macros (permissão `arq.escrever`).
#[tauri::command]
pub fn macros_salvar(app: AppHandle, lista: Vec<Macro>) -> Result<Vec<Macro>, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "arq.escrever")?;
    gravar_arquivo(&p, &lista)?;
    ponte::registrar(&p, MODULO, "arq.escrever", format!("Salvou {} macros", lista.len()), None)?;
    Ok(lista)
}

/// Repete uma macro salva `vezes` vezes (1 a 1000), na velocidade escolhida (0,25 a 4), permissão `entrada`.
#[tauri::command]
pub fn macros_repetir(app: AppHandle, nome: String, vezes: u32, velocidade: f64) -> Result<Estado, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "entrada")?;
    if GRAVANDO.load(Ordering::SeqCst) {
        return Err("pare a gravação antes de repetir".into());
    }
    if !(1..=1000).contains(&vezes) || !(0.25..=4.0).contains(&velocidade) {
        return Err("repita de 1 a 1000 vezes, na velocidade de 0,25x a 4x".into());
    }
    let m = ler(&p).into_iter().find(|m| m.nome == nome).ok_or("essa macro não está salva")?;
    validar(std::slice::from_ref(&m))?;
    let minha = GERACAO.fetch_add(1, Ordering::SeqCst) + 1;
    REPETINDO.store(true, Ordering::SeqCst);
    std::thread::spawn(move || {
        sistema::repetir(&m.passos, vezes, velocidade, || GERACAO.load(Ordering::SeqCst) == minha);
        if GERACAO.load(Ordering::SeqCst) == minha {
            REPETINDO.store(false, Ordering::SeqCst);
        }
    });
    ponte::registrar(&p, MODULO, "entrada", format!("Repetiu a macro {nome} {vezes} vezes"), None)?;
    Ok(estado())
}

#[tauri::command]
pub fn macros_parar(app: AppHandle) -> Result<Estado, String> {
    ponte::exigir(&ponte::CATALOGO, &pasta(&app)?, MODULO, "entrada")?;
    GERACAO.fetch_add(1, Ordering::SeqCst);
    REPETINDO.store(false, Ordering::SeqCst);
    Ok(estado())
}

/// Guarda um passo gravado com a espera desde o anterior, sem passar do limite.
fn anotar(mut p: Passo, desde_ms: u64) {
    let e = desde_ms.min(MAX_ESPERA_MS);
    match &mut p {
        Passo::Clique { espera_ms, .. } | Passo::Tecla { espera_ms, .. } | Passo::Texto { espera_ms, .. } => *espera_ms = e,
    }
    if let Ok(mut g) = GRAVADOS.lock() {
        if g.len() < MAX_PASSOS {
            g.push(p);
        }
    }
}

#[cfg(windows)]
mod sistema;

#[cfg(not(windows))]
mod sistema {
    use super::Passo;
    pub fn gravar(_: u64) {}
    pub fn parar_gravacao() {}
    pub fn repetir(_: &[Passo], _: u32, _: f64, _: impl Fn() -> bool) {}
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn so_grava_atalhos_e_teclas_especiais() {
        assert!(!grava_tecla(0x41, false, false, false), "letra solta não entra");
        assert!(!grava_tecla(0x31, false, false, false), "número solto não entra");
        assert!(grava_tecla(0x43, true, false, false), "Ctrl+C entra");
        assert!(grava_tecla(0x0D, false, false, false) && grava_tecla(0x70, false, false, false), "Enter e F1 entram");
        assert!(!grava_tecla(0x11, true, false, false), "o próprio Ctrl não vira passo");
        assert!(e_parar(0x4D, true, true) && !e_parar(0x4D, true, false));
    }

    #[test]
    fn valida_as_macros() {
        let ok = Macro { nome: "Relatório".into(), passos: vec![Passo::Clique { x: 10, y: 20, botao: Botao::Esquerdo, espera_ms: 100 }] };
        assert!(validar(std::slice::from_ref(&ok)).is_ok());
        assert!(validar(&[ok.clone(), ok.clone()]).is_err());
        let letra = Macro { passos: vec![Passo::Tecla { vk: 0x41, ctrl: false, alt: false, shift: true, win: false, espera_ms: 0 }], ..ok.clone() };
        assert!(validar(&[letra]).unwrap_err().contains("Digitar"));
        let longa = Macro { passos: vec![Passo::Texto { texto: "oi".into(), espera_ms: MAX_ESPERA_MS + 1 }], ..ok };
        assert!(validar(&[longa]).is_err());
    }

    #[test]
    fn macros_tem_as_permissoes_da_e062() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo macros no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E062", vec!["entrada".to_string(), "atalho".to_string(), "arq.escrever".to_string()]));
    }
}
