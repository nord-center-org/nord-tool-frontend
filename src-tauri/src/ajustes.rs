//! Ajustes do Windows, parte 1 (SPEC-40 E033): uma lista fechada de ajustes da conta da pessoa (HKCU), todos do modo
//! Seguro: nada de sistema, nada que peça administrador, e cada um com desfazer. Antes de mudar, o NordTool guarda o
//! valor de antes (ou que não havia valor) e o desfazer põe de volta exatamente aquilo. Parte 2: o modo Avançado,
//! com administrador e ponto de restauração, no submódulo `maquina`.

pub mod maquina;

use std::collections::BTreeMap;
use std::path::Path;

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::hardware::Fonte;
use crate::ponte;

const MODULO: &str = "ajustes";
const ARQUIVO: &str = "ajustes-anteriores.json";
const AVANCADO: &str = r"Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced";
const CONTEUDO: &str = r"Software\Microsoft\Windows\CurrentVersion\ContentDeliveryManager";

/// (id, grupo, nome, explicação, chave na conta, valor, como fica ajustado)
pub const AJUSTES: [(&str, &str, &str, &str, &str, &str, u32); 10] = [
    ("extensoes", "Explorador", "Mostrar a extensão dos arquivos", "Mostra o .pdf, .exe e afins no fim do nome, o que ajuda a não abrir um arquivo disfarçado.", AVANCADO, "HideFileExt", 0),
    ("ocultos", "Explorador", "Mostrar arquivos ocultos", "Mostra os arquivos e pastas que os programas escondem, como a AppData.", AVANCADO, "Hidden", 1),
    ("este-computador", "Explorador", "Abrir o Explorador em Este Computador", "O Explorador abre nos discos em vez do Acesso rápido.", AVANCADO, "LaunchTo", 1),
    ("sugestoes-iniciar", "Anúncios", "Tirar as sugestões do menu Iniciar", "Para de mostrar apps sugeridos pela Microsoft no Iniciar.", CONTEUDO, "SystemPaneSuggestionsEnabled", 0),
    ("dicas", "Anúncios", "Tirar as dicas e sugestões do Windows", "Para as notificações de dicas e truques.", CONTEUDO, "SubscribedContent-338389Enabled", 0),
    ("apps-sozinhos", "Anúncios", "Não instalar apps sugeridos sozinho", "Impede o Windows de instalar apps patrocinados por conta própria.", CONTEUDO, "SilentInstalledAppsEnabled", 0),
    ("tela-bloqueio", "Anúncios", "Tirar curiosidades e anúncios da tela de bloqueio", "A tela de bloqueio fica só com a imagem e o relógio.", CONTEUDO, "RotatingLockScreenOverlayEnabled", 0),
    ("bing-busca", "Busca", "Buscar só no computador", "A busca do Iniciar para de mandar o que você digita para o Bing.", r"Software\Microsoft\Windows\CurrentVersion\Search", "BingSearchEnabled", 0),
    ("publicidade", "Privacidade", "Desligar o ID de publicidade", "Os apps param de usar um número seu para escolher anúncios.", r"Software\Microsoft\Windows\CurrentVersion\AdvertisingInfo", "Enabled", 0),
    ("experiencias", "Privacidade", "Não usar diagnósticos para sugestões", "A Microsoft para de usar os dados de diagnóstico para dicas e anúncios personalizados.", r"Software\Microsoft\Windows\CurrentVersion\Privacy", "TailoredExperiencesWithDiagnosticDataEnabled", 0),
];

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Ajuste {
    id: &'static str,
    grupo: &'static str,
    nome: &'static str,
    explicacao: &'static str,
    /// Já está como o ajuste deixa.
    ativo: bool,
    /// O NordTool guardou o valor de antes e dá para desfazer.
    pode_desfazer: bool,
}

/// O valor de antes de cada ajuste feito pelo NordTool (None = o valor não existia).
pub(crate) type Anteriores = BTreeMap<String, Option<u32>>;

fn ler_anteriores(pasta: &Path) -> Anteriores {
    std::fs::read_to_string(pasta.join(ARQUIVO)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

fn gravar_anteriores(pasta: &Path, a: &Anteriores) -> Result<(), String> {
    std::fs::create_dir_all(pasta).map_err(|e| e.to_string())?;
    std::fs::write(pasta.join(ARQUIVO), serde_json::to_string_pretty(a).map_err(|e| e.to_string())?).map_err(|e| e.to_string())
}

fn achar(id: &str) -> Result<&'static (&'static str, &'static str, &'static str, &'static str, &'static str, &'static str, u32), String> {
    AJUSTES.iter().find(|a| a.0 == id).ok_or_else(|| format!("o ajuste {id} não está na lista"))
}

pub fn listar(f: &dyn Fonte, anteriores: &Anteriores) -> Vec<Ajuste> {
    AJUSTES
        .iter()
        .map(|&(id, grupo, nome, explicacao, chave, valor, alvo)| Ajuste {
            id,
            grupo,
            nome,
            explicacao,
            ativo: f.numero(&format!(r"HKCU\{chave}"), valor) == Some(u64::from(alvo)),
            pode_desfazer: anteriores.contains_key(id),
        })
        .collect()
}

/// O que gravar para cada id: (chave, valor, novo valor ou None para apagar) e como ficam os anteriores.
pub fn plano_aplicar(f: &dyn Fonte, ids: &[String], mut anteriores: Anteriores) -> Result<(Vec<(&'static str, &'static str, Option<u32>)>, Anteriores), String> {
    let mut gravar = Vec::new();
    for id in ids {
        let &(id, _, _, _, chave, valor, alvo) = achar(id)?;
        let atual = f.numero(&format!(r"HKCU\{chave}"), valor).and_then(|v| u32::try_from(v).ok());
        if atual == Some(alvo) {
            continue;
        }
        anteriores.entry(id.to_string()).or_insert(atual);
        gravar.push((chave, valor, Some(alvo)));
    }
    Ok((gravar, anteriores))
}

pub fn plano_desfazer(ids: &[String], mut anteriores: Anteriores) -> Result<(Vec<(&'static str, &'static str, Option<u32>)>, Anteriores), String> {
    let mut gravar = Vec::new();
    for id in ids {
        let &(id, _, nome, _, chave, valor, _) = achar(id)?;
        let antes = anteriores.remove(id).ok_or_else(|| format!("{nome}: não foi o NordTool que mudou, então não há o que desfazer"))?;
        gravar.push((chave, valor, antes));
    }
    Ok((gravar, anteriores))
}

/// Lista os ajustes e como estão (permissão `sistema.ler`).
#[tauri::command]
pub fn ajustes_listar(app: AppHandle) -> Result<Vec<Ajuste>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    return Ok(listar(&crate::hardware::sistema::Windows, &ler_anteriores(&pasta)));
    #[cfg(not(windows))]
    Err("os ajustes só existem no Windows".into())
}

fn executar(app: &AppHandle, ids: Vec<String>, desfazer: bool) -> Result<(), String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.alterar")?;
    if ids.is_empty() || ids.len() > AJUSTES.len() {
        return Err("escolha pelo menos um ajuste".into());
    }
    #[cfg(windows)]
    {
        let anteriores = ler_anteriores(&pasta);
        let (gravar, novos) = if desfazer { plano_desfazer(&ids, anteriores)? } else { plano_aplicar(&crate::hardware::sistema::Windows, &ids, anteriores)? };
        // Os anteriores vão primeiro para o disco: se o Windows recusar no meio, o desfazer ainda sabe o que pôr.
        if !desfazer {
            gravar_anteriores(&pasta, &novos)?;
        }
        for (chave, valor, novo) in &gravar {
            sistema::gravar(chave, valor, *novo)?;
        }
        if desfazer {
            gravar_anteriores(&pasta, &novos)?;
        }
        let nomes: Vec<&str> = ids.iter().filter_map(|i| achar(i).ok().map(|a| a.2)).collect();
        let acao = if desfazer { "Desfez" } else { "Aplicou" };
        ponte::registrar(&pasta, MODULO, "sistema.alterar", format!("{acao} ajustes do Windows: {}", nomes.join("; ")), None)?;
        Ok(())
    }
    #[cfg(not(windows))]
    {
        let _ = desfazer;
        Err("os ajustes só existem no Windows".into())
    }
}

/// Aplica os ajustes escolhidos, guardando o valor de antes (permissão `sistema.alterar`).
#[tauri::command]
pub fn ajustes_aplicar(app: AppHandle, ids: Vec<String>) -> Result<(), String> {
    executar(&app, ids, false)
}

/// Põe de volta o valor de antes dos ajustes escolhidos (permissão `sistema.alterar`).
#[tauri::command]
pub fn ajustes_desfazer(app: AppHandle, ids: Vec<String>) -> Result<(), String> {
    executar(&app, ids, true)
}

#[cfg(windows)]
mod sistema {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt};
    use windows_sys::Win32::System::Registry::{RegDeleteKeyValueW, RegSetKeyValueW, HKEY_CURRENT_USER, REG_DWORD};

    fn largo(s: &str) -> Vec<u16> {
        OsStr::new(s).encode_wide().chain(Some(0)).collect()
    }

    /// Grava o DWORD na conta, ou apaga o valor quando antes ele não existia.
    pub fn gravar(chave: &str, valor: &str, novo: Option<u32>) -> Result<(), String> {
        let (c, n) = (largo(chave), largo(valor));
        // SAFETY: cadeias terminadas em zero e um DWORD que vivem até o fim da chamada.
        let r = unsafe {
            match novo {
                Some(v) => RegSetKeyValueW(HKEY_CURRENT_USER, c.as_ptr(), n.as_ptr(), REG_DWORD, (&v as *const u32).cast(), 4),
                None => RegDeleteKeyValueW(HKEY_CURRENT_USER, c.as_ptr(), n.as_ptr()),
            }
        };
        // Apagar um valor que já não existe (2 = não achou) também está certo.
        if r == 0 || (novo.is_none() && r == 2) { Ok(()) } else { Err(format!("o Windows não deixou mudar {valor}")) }
    }
}

#[cfg(test)]
mod testes {
    use super::*;
    use std::collections::HashMap;

    #[derive(Default)]
    struct Falsa(HashMap<(String, String), u64>);
    impl Fonte for Falsa {
        fn texto(&self, _: &str, _: &str) -> Option<String> { None }
        fn numero(&self, c: &str, n: &str) -> Option<u64> { self.0.get(&(c.into(), n.into())).copied() }
        fn subchaves(&self, _: &str) -> Vec<String> { Vec::new() }
        fn nucleos(&self) -> (u32, u32) { (0, 0) }
        fn memoria(&self) -> (u64, u64) { (0, 0) }
    }

    fn falsa() -> Falsa {
        let mut f = Falsa::default();
        f.0.insert((format!(r"HKCU\{AVANCADO}"), "HideFileExt".into()), 1);
        f.0.insert((format!(r"HKCU\{AVANCADO}"), "Hidden".into()), 1);
        f
    }

    #[test]
    fn lista_fechada_sem_repetir_e_so_da_conta() {
        let mut ids: Vec<_> = AJUSTES.iter().map(|a| a.0).collect();
        ids.sort();
        ids.dedup();
        assert_eq!(ids.len(), AJUSTES.len());
        assert!(AJUSTES.iter().all(|a| a.4.starts_with("Software\\")));
        let v = listar(&falsa(), &Anteriores::new());
        assert_eq!(v.iter().filter(|a| a.ativo).map(|a| a.id).collect::<Vec<_>>(), ["ocultos"]);
    }

    #[test]
    fn aplicar_guarda_o_de_antes_e_desfazer_volta_exatamente() {
        let f = falsa();
        let ids = vec!["extensoes".to_string(), "ocultos".to_string(), "bing-busca".to_string()];
        let (gravar, ant) = plano_aplicar(&f, &ids, Anteriores::new()).unwrap();
        assert_eq!(gravar, vec![(AVANCADO, "HideFileExt", Some(0)), (r"Software\Microsoft\Windows\CurrentVersion\Search", "BingSearchEnabled", Some(0))]);
        assert_eq!(ant.get("extensoes"), Some(&Some(1)));
        assert_eq!(ant.get("bing-busca"), Some(&None));
        assert!(!ant.contains_key("ocultos"));
        // Aplicar de novo não perde o valor de antes.
        let (_, ant2) = plano_aplicar(&Falsa::default(), &["extensoes".to_string()], ant.clone()).unwrap();
        assert_eq!(ant2.get("extensoes"), Some(&Some(1)));
        let (volta, resto) = plano_desfazer(&["bing-busca".to_string(), "extensoes".to_string()], ant).unwrap();
        assert_eq!(volta, vec![(r"Software\Microsoft\Windows\CurrentVersion\Search", "BingSearchEnabled", None), (AVANCADO, "HideFileExt", Some(1))]);
        assert!(resto.is_empty());
        assert!(plano_desfazer(&["ocultos".to_string()], Anteriores::new()).unwrap_err().contains("não há o que desfazer"));
        assert!(plano_aplicar(&f, &["inventado".to_string()], Anteriores::new()).is_err());
    }

    #[test]
    fn ajustes_tem_as_permissoes_da_e033() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo ajustes no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E033", vec!["sistema.ler".to_string(), "sistema.alterar".to_string(), "admin".to_string()]));
    }
}
