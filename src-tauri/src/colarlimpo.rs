//! Colar limpo, parte 2 (SPEC-40 E037): no Exe, Ctrl+Alt+Shift+V cola limpo em qualquer programa. O exe lê o texto
//! copiado, limpa com as mesmas regras da tela (parte 1, `utils/textoLimpo.ts`), põe o texto limpo na área de
//! transferência e manda um Ctrl+V para o programa da frente, só depois que a pessoa solta as teclas do atalho. Vem
//! desligado. Passa pela ponte (módulo `colarlimpo`, permissões `clip`, `entrada` e `atalho`). A troca dos atalhos de
//! texto enquanto se digita fica para outra parte, porque precisaria ler o que se digita.

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};

use crate::ponte;

const MODULO: &str = "colarlimpo";
const ARQUIVO: &str = "colar-limpo-atalho.json";
pub const MAX_TEXTO: usize = 200_000;
const PERMISSOES: [&str; 3] = ["clip", "entrada", "atalho"];

static LIGADO: AtomicBool = AtomicBool::new(false);

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Default)]
#[serde(rename_all = "kebab-case")]
pub enum Quebras {
    #[default]
    Manter,
    Paragrafos,
    UmaLinha,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Default)]
#[serde(rename_all = "lowercase")]
pub enum Caixa {
    #[default]
    Manter,
    Minusculas,
    Maiusculas,
    Frase,
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq)]
pub struct Opcoes {
    espacos: bool,
    quebras: Quebras,
    aspas: bool,
    caixa: Caixa,
}

impl Default for Opcoes {
    fn default() -> Self {
        Opcoes { espacos: true, quebras: Quebras::Manter, aspas: false, caixa: Caixa::Manter }
    }
}

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Default)]
pub struct Config {
    ligado: bool,
    opcoes: Opcoes,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Estado {
    #[serde(flatten)]
    config: Config,
    /// O atalho está valendo agora (ligado, com as permissões e sem outro programa usando a combinação).
    registrado: bool,
}

pub fn atalho() -> Shortcut {
    "Control+Alt+Shift+KeyV".parse().expect("atalho interno do colar limpo")
}

pub fn e_do_colar(apertado: &Shortcut) -> bool {
    *apertado == atalho() && LIGADO.load(Ordering::SeqCst)
}

fn normalizar(t: &str) -> String {
    t.replace("\r\n", "\n")
        .replace('\r', "\n")
        .chars()
        .filter(|c| !matches!(c, '\u{200b}'..='\u{200d}' | '\u{2060}' | '\u{feff}' | '\u{ad}'))
        .map(|c| if matches!(c, '\u{a0}' | '\u{2007}' | '\u{202f}' | '\t') { ' ' } else { c })
        .collect()
}

fn um_espaco(t: &str) -> String {
    let mut s = String::with_capacity(t.len());
    for c in t.chars() {
        if !(c == ' ' && s.ends_with(' ')) {
            s.push(c);
        }
    }
    s
}

/// Linhas em branco (só espaços) separam parágrafos; várias em seguida contam como uma.
fn paragrafos(t: &str) -> Vec<Vec<&str>> {
    let mut v: Vec<Vec<&str>> = vec![Vec::new()];
    for l in t.split('\n') {
        if l.trim().is_empty() {
            if v.last().is_some_and(|p| !p.is_empty()) {
                v.push(Vec::new());
            }
        } else if let Some(p) = v.last_mut() {
            p.push(l);
        }
    }
    v.retain(|p| !p.is_empty());
    v
}

fn juntar(linhas: &[&str]) -> String {
    let mut s = String::new();
    for (i, l) in linhas.iter().enumerate() {
        if i > 0 {
            // Palavra cortada com hífen no fim da linha (PDF) e que continua em minúscula volta a ser uma só.
            if s.ends_with('-') && l.chars().next().is_some_and(char::is_lowercase) {
                s.pop();
            } else {
                s.push(' ');
            }
        }
        s.push_str(l);
    }
    um_espaco(&s).trim().to_string()
}

fn frase(t: &str) -> String {
    let v: Vec<char> = t.to_lowercase().chars().collect();
    let mut s = String::with_capacity(t.len());
    for (i, &c) in v.iter().enumerate() {
        let mut j = i;
        let mut quebra = false;
        while j > 0 && v[j - 1].is_whitespace() {
            quebra |= v[j - 1] == '\n';
            j -= 1;
        }
        let comeca = i == 0 || quebra || (j < i && j > 0 && matches!(v[j - 1], '.' | '!' | '?'));
        if c.is_alphabetic() && comeca {
            s.extend(c.to_uppercase());
        } else {
            s.push(c);
        }
    }
    s
}

/// As mesmas regras do `limpar` da tela (parte 1).
pub fn limpar(texto: &str, o: &Opcoes) -> String {
    let mut t = normalizar(texto);
    if o.espacos {
        let linhas: Vec<String> = t.split('\n').map(|l| um_espaco(l).trim().to_string()).collect();
        t = linhas.join("\n");
        while t.contains("\n\n\n") {
            t = t.replace("\n\n\n", "\n\n");
        }
        t = t.trim().to_string();
    }
    match o.quebras {
        Quebras::Paragrafos => t = paragrafos(&t).iter().map(|p| juntar(p)).filter(|p| !p.is_empty()).collect::<Vec<_>>().join("\n\n"),
        Quebras::UmaLinha => t = um_espaco(&t.split('\n').map(str::trim).collect::<Vec<_>>().join(" ")).trim().to_string(),
        Quebras::Manter => {}
    }
    if o.aspas {
        t = t
            .chars()
            .map(|c| match c {
                '\u{201c}' | '\u{201d}' | '\u{201e}' | '\u{ab}' | '\u{bb}' => '"',
                '\u{2018}' | '\u{2019}' | '\u{201a}' => '\'',
                '\u{2013}' | '\u{2014}' => '-',
                outro => outro,
            })
            .collect::<String>()
            .replace('\u{2026}', "...");
    }
    match o.caixa {
        Caixa::Minusculas => t.to_lowercase(),
        Caixa::Maiusculas => t.to_uppercase(),
        Caixa::Frase => frase(&t),
        Caixa::Manter => t,
    }
}

fn pasta(app: &AppHandle) -> Result<PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

fn ler(p: &Path) -> Config {
    std::fs::read_to_string(p.join(ARQUIVO)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

fn exigir(p: &Path) -> Result<(), String> {
    PERMISSOES.iter().try_for_each(|&x| ponte::exigir(&ponte::CATALOGO, p, MODULO, x))
}

fn aplicar(app: &AppHandle, p: &Path, c: &Config) {
    let querer = c.ligado && exigir(p).is_ok();
    let antes = LIGADO.swap(false, Ordering::SeqCst);
    if antes {
        let _ = app.global_shortcut().unregister(atalho());
    }
    if querer && app.global_shortcut().register(atalho()).is_ok() {
        LIGADO.store(true, Ordering::SeqCst);
    }
}

pub fn registrar(app: &AppHandle) {
    if let Ok(p) = pasta(app) {
        aplicar(app, &p, &ler(&p));
    }
}

fn estado(p: &Path) -> Estado {
    Estado { config: ler(p), registrado: LIGADO.load(Ordering::SeqCst) }
}

/// O atalho foi apertado: limpa e cola numa linha à parte, conferindo as permissões de novo.
pub fn colar(app: &AppHandle) {
    let Ok(p) = pasta(app) else { return };
    std::thread::spawn(move || {
        if exigir(&p).is_err() {
            return;
        }
        let Some(texto) = sistema::ler_texto() else { return };
        let limpo = limpar(&texto.chars().take(MAX_TEXTO).collect::<String>(), &ler(&p).opcoes);
        if limpo.is_empty() || !sistema::gravar_texto(&limpo) {
            return;
        }
        sistema::soltar_e_colar();
    });
}

/// Como está o colar limpo por atalho (permissões `clip`, `entrada` e `atalho`).
#[tauri::command]
pub fn colarlimpo_ler(app: AppHandle) -> Result<Estado, String> {
    let p = pasta(&app)?;
    if exigir(&p).is_err() {
        aplicar(&app, &p, &Config::default());
    }
    exigir(&p)?;
    Ok(estado(&p))
}

/// Liga ou desliga o atalho e guarda as opções de limpeza, e registra.
#[tauri::command]
pub fn colarlimpo_salvar(app: AppHandle, config: Config) -> Result<Estado, String> {
    let p = pasta(&app)?;
    exigir(&p)?;
    std::fs::create_dir_all(&p).map_err(|e| e.to_string())?;
    std::fs::write(p.join(ARQUIVO), serde_json::to_string_pretty(&config).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
    aplicar(&app, &p, &config);
    if config.ligado && !LIGADO.load(Ordering::SeqCst) {
        return Err("outro programa já usa Ctrl+Alt+Shift+V; a opção ficou guardada, mas o atalho não está valendo".into());
    }
    let como = if config.ligado { "ligou" } else { "desligou" };
    ponte::registrar(&p, MODULO, "atalho", format!("{como} o colar limpo por Ctrl+Alt+Shift+V"), None)?;
    Ok(estado(&p))
}

#[cfg(windows)]
mod sistema;

#[cfg(not(windows))]
mod sistema {
    pub fn ler_texto() -> Option<String> { None }
    pub fn gravar_texto(_: &str) -> bool { false }
    pub fn soltar_e_colar() {}
}

#[cfg(test)]
mod testes {
    use super::*;

    fn com(quebras: Quebras, aspas: bool, caixa: Caixa) -> Opcoes {
        Opcoes { espacos: true, quebras, aspas, caixa }
    }

    #[test]
    fn limpa_como_a_tela() {
        assert_eq!(limpar("  Olá\u{a0}\u{a0}mundo\u{200b}  \r\n\r\n\r\n\tsegunda   linha  ", &Opcoes::default()), "Olá mundo\n\nsegunda linha");
        let pdf = "O concreto deve ser\nlançado em camadas de\nno máximo 50 cm.\n\nVibrar cada cama-\nda com cuidado.";
        assert_eq!(limpar(pdf, &com(Quebras::Paragrafos, false, Caixa::Manter)), "O concreto deve ser lançado em camadas de no máximo 50 cm.\n\nVibrar cada camada com cuidado.");
        assert_eq!(limpar("a\nb\n\nc", &com(Quebras::UmaLinha, false, Caixa::Manter)), "a b c");
        assert_eq!(limpar("“Viga” – ‘V3’…", &com(Quebras::Manter, true, Caixa::Manter)), "\"Viga\" - 'V3'...");
        assert_eq!(limpar("ÁGUA fria. nova frase!\nlinha", &com(Quebras::Manter, false, Caixa::Frase)), "Água fria. Nova frase!\nLinha");
        assert_eq!(limpar("ação", &com(Quebras::Manter, false, Caixa::Maiusculas)), "AÇÃO");
    }

    #[test]
    fn opcoes_vem_no_formato_da_tela() {
        let c: Config = serde_json::from_str(r#"{"ligado":true,"opcoes":{"espacos":false,"quebras":"uma-linha","aspas":true,"caixa":"frase"}}"#).unwrap();
        assert_eq!(c.opcoes, Opcoes { espacos: false, quebras: Quebras::UmaLinha, aspas: true, caixa: Caixa::Frase });
        assert!(!Config::default().ligado);
    }

    #[test]
    fn colarlimpo_tem_as_permissoes_da_e037() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo colarlimpo no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E037", PERMISSOES.iter().map(|s| s.to_string()).collect::<Vec<_>>()));
    }
}
