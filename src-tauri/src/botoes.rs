//! Botões do mouse por programa, parte 1 (SPEC-40 E065): os botões laterais e o do meio podem virar um atalho de
//! teclado (ou não fazer nada) em cada programa, ou em todos. Um gancho de mouse do Windows fica ligado só enquanto
//! a pessoa deixa a função ligada e há regras; ele olha só esses três botões, nunca o movimento nem o teclado. A
//! lista fica em `botoes-mouse.json`. Passa pela ponte (módulo `botoes`, `entrada` para mandar o atalho e
//! `processos` para saber qual programa está na frente), e salvar entra no registro.

use std::path::Path;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::ponte;

const MODULO: &str = "botoes";
const ARQUIVO: &str = "botoes-mouse.json";
pub const MAX_REGRAS: usize = 40;

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum Botao {
    Lateral1,
    Lateral2,
    Meio,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(tag = "tipo", rename_all = "lowercase")]
pub enum Acao {
    Atalho { vk: u16, ctrl: bool, alt: bool, shift: bool, win: bool },
    Nada,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Regra {
    /// O arquivo do programa, como `EXCEL.EXE`; vazio vale para todos.
    programa: String,
    botao: Botao,
    acao: Acao,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Default)]
pub struct Config {
    ligado: bool,
    regras: Vec<Regra>,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Estado {
    #[serde(flatten)]
    config: Config,
    rodando: bool,
    programas: Vec<String>,
}

/// Teclas que um atalho pode mandar: letras, números, F1 a F24 e as especiais de navegação e edição.
pub fn tecla_ok(vk: u16) -> bool {
    matches!(vk, 0x08 | 0x09 | 0x0D | 0x1B | 0x20..=0x28 | 0x2D | 0x2E | 0x30..=0x39 | 0x41..=0x5A | 0x70..=0x87 | 0xA6..=0xB7)
}

pub fn validar(c: &Config) -> Result<(), String> {
    if c.regras.len() > MAX_REGRAS {
        return Err(format!("são até {MAX_REGRAS} regras"));
    }
    for (i, r) in c.regras.iter().enumerate() {
        let p = &r.programa;
        if p.chars().count() > 80 || p.contains(['\\', '/', ':']) || (!p.is_empty() && !p.to_ascii_lowercase().ends_with(".exe")) {
            return Err("o programa é o nome do arquivo .exe, como EXCEL.EXE, ou vazio para todos".into());
        }
        if c.regras[..i].iter().any(|o| o.botao == r.botao && o.programa.eq_ignore_ascii_case(p)) {
            return Err("o mesmo botão aparece duas vezes para o mesmo programa".into());
        }
        if let Acao::Atalho { vk, .. } = r.acao {
            if !tecla_ok(vk) {
                return Err("essa tecla não pode ir num atalho do mouse".into());
            }
        }
    }
    Ok(())
}

/// A regra que vale: a do programa da frente ganha da regra de todos.
pub fn regra<'a>(regras: &'a [Regra], programa: &str, botao: Botao) -> Option<&'a Regra> {
    let deste = regras.iter().find(|r| r.botao == botao && !r.programa.is_empty() && r.programa.eq_ignore_ascii_case(programa));
    deste.or_else(|| regras.iter().find(|r| r.botao == botao && r.programa.is_empty()))
}

fn pasta(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

fn ler(p: &Path) -> Config {
    std::fs::read_to_string(p.join(ARQUIVO)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

fn permitido(p: &Path) -> bool {
    ponte::exigir(&ponte::CATALOGO, p, MODULO, "entrada").is_ok() && ponte::exigir(&ponte::CATALOGO, p, MODULO, "processos").is_ok()
}

/// Liga ou desliga o gancho conforme a configuração e as permissões.
fn aplicar(p: &Path, c: &Config) {
    if c.ligado && !c.regras.is_empty() && permitido(p) { sistema::ligar(c.regras.clone(), p.to_path_buf()) } else { sistema::desligar() }
}

/// No setup: liga o gancho se a pessoa deixou a função ligada.
pub fn registrar(app: &AppHandle) {
    if let Ok(p) = pasta(app) {
        aplicar(&p, &ler(&p));
    }
}

fn estado(p: &Path) -> Estado {
    let mut programas: Vec<String> = crate::zonas::sistema::janelas().into_iter().filter_map(|j| j.caminho.rsplit('\\').next().map(str::to_string)).filter(|n| !n.is_empty()).collect();
    programas.sort_by_key(|n| n.to_ascii_lowercase());
    programas.dedup_by(|a, b| a.eq_ignore_ascii_case(b));
    Estado { config: ler(p), rodando: sistema::rodando(), programas }
}

/// A configuração, se o gancho está ligado e os programas com janela aberta (permissões `entrada` e `processos`).
/// Com uma das permissões desligada, o gancho é solto aqui.
#[tauri::command]
pub fn botoes_ler(app: AppHandle) -> Result<Estado, String> {
    let p = pasta(&app)?;
    if !permitido(&p) {
        sistema::desligar();
    }
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "entrada")?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "processos")?;
    Ok(estado(&p))
}

/// Grava as regras e liga ou desliga o gancho (permissões `entrada` e `processos`).
#[tauri::command]
pub fn botoes_salvar(app: AppHandle, config: Config) -> Result<Estado, String> {
    let p = pasta(&app)?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "entrada")?;
    ponte::exigir(&ponte::CATALOGO, &p, MODULO, "processos")?;
    validar(&config)?;
    std::fs::create_dir_all(&p).map_err(|e| e.to_string())?;
    std::fs::write(p.join(ARQUIVO), serde_json::to_string_pretty(&config).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
    aplicar(&p, &config);
    let como = if config.ligado { "ligados" } else { "desligados" };
    ponte::registrar(&p, MODULO, "entrada", format!("Salvou {} regras dos botões do mouse, {como}", config.regras.len()), None)?;
    Ok(estado(&p))
}

#[cfg(windows)]
mod sistema;

#[cfg(not(windows))]
mod sistema {
    use super::Regra;
    pub fn ligar(_: Vec<Regra>, _: std::path::PathBuf) {}
    pub fn desligar() {}
    pub fn rodando() -> bool { false }
}

#[cfg(test)]
mod testes {
    use super::*;

    fn r(programa: &str, botao: Botao) -> Regra {
        Regra { programa: programa.into(), botao, acao: Acao::Atalho { vk: 0x43, ctrl: true, alt: false, shift: false, win: false } }
    }

    #[test]
    fn regra_do_programa_ganha_da_de_todos() {
        let l = vec![r("", Botao::Lateral1), r("EXCEL.EXE", Botao::Lateral1), r("", Botao::Meio)];
        assert_eq!(regra(&l, "excel.exe", Botao::Lateral1).unwrap().programa, "EXCEL.EXE");
        assert_eq!(regra(&l, "chrome.exe", Botao::Lateral1).unwrap().programa, "");
        assert!(regra(&l, "chrome.exe", Botao::Lateral2).is_none());
    }

    #[test]
    fn valida_as_regras() {
        assert!(validar(&Config { ligado: true, regras: vec![r("EXCEL.EXE", Botao::Meio), r("", Botao::Meio)] }).is_ok());
        assert!(validar(&Config { ligado: true, regras: vec![r("C:\\x\\a.exe", Botao::Meio)] }).is_err());
        assert!(validar(&Config { ligado: true, regras: vec![r("excel", Botao::Meio)] }).is_err());
        assert!(validar(&Config { ligado: true, regras: vec![r("a.exe", Botao::Meio), r("A.EXE", Botao::Meio)] }).is_err());
        let mut x = r("", Botao::Meio);
        x.acao = Acao::Atalho { vk: 0x11, ctrl: false, alt: false, shift: false, win: false };
        assert!(validar(&Config { ligado: true, regras: vec![x] }).is_err());
        assert!(tecla_ok(0x41) && tecla_ok(0x74) && !tecla_ok(0x5B));
    }

    #[test]
    fn botoes_tem_as_permissoes_da_e065() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo botoes no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E065", vec!["entrada".to_string(), "processos".to_string()]));
    }
}
