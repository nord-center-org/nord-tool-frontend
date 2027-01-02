//! Desinstalador, parte 1 (SPEC-40 E030): lista os programas das listas de desinstalação do Windows, com tamanho,
//! data e pasta, e abre o desinstalador do próprio programa para os que a pessoa escolher, um por vez, na ordem.
//! O comando nunca vem da tela: o Exe lê de novo o registro pelo id e só roda o que o Windows tem gravado.
//! A busca de resíduos revisável fica para a parte 2.

use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::hardware::Fonte;
use crate::ponte;

const MODULO: &str = "desinstalador";
const LISTAS: [&str; 3] = [
    r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall",
    r"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall",
    r"HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall",
];
static RODANDO: Mutex<bool> = Mutex::new(false);

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Instalado {
    /// "<lista>|<subchave>", conferido de novo antes de abrir o desinstalador.
    id: String,
    nome: String,
    versao: String,
    fabricante: String,
    /// Tamanho que o instalador declarou, em KB (0 se não declarou).
    tamanho_kb: u64,
    /// AAAAMMDD, como o Windows grava (vazio se não tem).
    instalado_em: String,
    pasta: String,
    /// Só da conta da pessoa (não pede administrador para tirar a entrada).
    da_conta: bool,
    /// Tem desinstalador e o programa não proíbe a remoção.
    pode: bool,
}

fn chave_do(id: &str) -> Option<(usize, String)> {
    let (lista, sub) = id.split_once('|')?;
    let i = lista.parse::<usize>().ok().filter(|&i| i < LISTAS.len())?;
    let valida = !sub.is_empty() && sub.len() <= 260 && !sub.contains('\\') && !sub.contains('/') && sub != "." && sub != "..";
    valida.then(|| (i, format!(r"{}\{sub}", LISTAS[i])))
}

fn ler(f: &dyn Fonte, i: usize, sub: &str) -> Option<Instalado> {
    let chave = format!(r"{}\{sub}", LISTAS[i]);
    let nome = f.texto(&chave, "DisplayName").map(|n| n.trim().to_string()).filter(|n| !n.is_empty())?;
    let atualizacao = f.texto(&chave, "ParentKeyName").is_some() || f.texto(&chave, "ReleaseType").is_some_and(|t| t.contains("Update") || t == "Hotfix");
    if atualizacao || f.numero(&chave, "SystemComponent") == Some(1) {
        return None;
    }
    let comando = f.texto(&chave, "UninstallString").filter(|c| !c.trim().is_empty());
    Some(Instalado {
        id: format!("{i}|{sub}"),
        nome,
        versao: f.texto(&chave, "DisplayVersion").unwrap_or_default().trim().into(),
        fabricante: f.texto(&chave, "Publisher").unwrap_or_default().trim().into(),
        tamanho_kb: f.numero(&chave, "EstimatedSize").unwrap_or(0),
        instalado_em: f.texto(&chave, "InstallDate").filter(|d| d.len() == 8 && d.chars().all(|c| c.is_ascii_digit())).unwrap_or_default(),
        pasta: f.texto(&chave, "InstallLocation").unwrap_or_default().trim().trim_matches('"').into(),
        da_conta: i == 2,
        pode: comando.is_some() && f.numero(&chave, "NoRemove") != Some(1),
    })
}

pub fn listar(f: &dyn Fonte) -> Vec<Instalado> {
    let mut v: Vec<Instalado> = Vec::new();
    for i in 0..LISTAS.len() {
        for sub in f.subchaves(LISTAS[i]) {
            if let Some(p) = ler(f, i, &sub) {
                if !v.iter().any(|x| x.nome == p.nome && x.versao == p.versao) {
                    v.push(p);
                }
            }
        }
    }
    v.sort_by(|a, b| a.nome.to_lowercase().cmp(&b.nome.to_lowercase()));
    v
}

/// Separa o programa dos argumentos do comando gravado pelo instalador. O MsiExec com /I (que abre o "alterar")
/// vira /X, a remoção, como faz o próprio Windows.
pub fn separar(comando: &str) -> Option<(String, String)> {
    let c = comando.trim();
    let (exe, resto) = if let Some(s) = c.strip_prefix('"') {
        let fim = s.find('"')?;
        (s[..fim].to_string(), s[fim + 1..].trim().to_string())
    } else {
        let minus = c.to_lowercase();
        match minus.find(".exe") {
            Some(p) => (c[..p + 4].to_string(), c[p + 4..].trim().to_string()),
            None => (c.split_whitespace().next()?.to_string(), c.split_once(char::is_whitespace).map_or(String::new(), |(_, r)| r.trim().to_string())),
        }
    };
    if exe.is_empty() {
        return None;
    }
    let nome = exe.rsplit(['\\', '/']).next().unwrap_or(&exe).to_lowercase();
    let args = if nome == "msiexec.exe" || nome == "msiexec" {
        let a = resto.replacen("/I{", "/X{", 1).replacen("/i{", "/X{", 1);
        if a.to_uppercase().contains("/X{") { a } else { return None }
    } else {
        resto
    };
    Some((exe, args))
}

/// Lista os programas instalados (permissão `sistema.ler`).
#[tauri::command]
pub async fn desinstalador_listar(app: AppHandle) -> Result<Vec<Instalado>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    return tauri::async_runtime::spawn_blocking(|| listar(&crate::hardware::sistema::Windows)).await.map_err(|e| e.to_string());
    #[cfg(not(windows))]
    Err("a lista de programas só existe no Windows".into())
}

/// Abre o desinstalador do próprio programa (permissão `admin`, porque quase todos pedem a confirmação do Windows)
/// e espera ele fechar. Um por vez; registra na ponte.
#[tauri::command]
pub async fn desinstalador_abrir(app: AppHandle, id: String) -> Result<bool, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "admin")?;
    let (i, chave) = chave_do(&id).ok_or("programa inválido")?;
    {
        let mut r = RODANDO.lock().unwrap_or_else(|e| e.into_inner());
        if *r {
            return Err("já tem um desinstalador aberto; termine ele antes".into());
        }
        *r = true;
    }
    #[cfg(windows)]
    let feito = tauri::async_runtime::spawn_blocking(move || {
        let f = crate::hardware::sistema::Windows;
        let sub = chave.rsplit('\\').next().unwrap_or_default().to_string();
        let p = ler(&f, i, &sub).filter(|p| p.pode).ok_or("esse programa não tem desinstalador ou já saiu")?;
        let comando = f.texto(&chave, "UninstallString").unwrap_or_default();
        let (exe, args) = separar(&comando).ok_or("o comando de desinstalação gravado não é um programa conhecido")?;
        sistema::abrir_e_esperar(&exe, &args)?;
        // Saiu da lista do Windows: a desinstalação terminou.
        Ok::<_, String>((p.nome, f.texto(&chave, "DisplayName").is_none()))
    })
    .await
    .map_err(|e| e.to_string())
    .and_then(|r| r);
    #[cfg(not(windows))]
    let feito: Result<(String, bool), String> = {
        let _ = (i, chave);
        Err("o desinstalador só funciona no Windows".into())
    };
    *RODANDO.lock().unwrap_or_else(|e| e.into_inner()) = false;
    let (nome, saiu) = feito?;
    let resumo = if saiu { format!("Desinstalou {nome} pelo desinstalador do próprio programa") } else { format!("Abriu o desinstalador de {nome}, que ainda está na lista") };
    ponte::registrar(&pasta, MODULO, "admin", resumo, None)?;
    Ok(saiu)
}

#[cfg(windows)]
mod sistema {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt};
    use windows_sys::Win32::{
        Foundation::{CloseHandle, GetLastError, ERROR_CANCELLED},
        System::Threading::{WaitForSingleObject, INFINITE},
        UI::{
            Shell::{ShellExecuteExW, SEE_MASK_NOCLOSEPROCESS, SHELLEXECUTEINFOW},
            WindowsAndMessaging::SW_SHOWNORMAL,
        },
    };

    fn largo(s: &str) -> Vec<u16> {
        OsStr::new(s).encode_wide().chain(Some(0)).collect()
    }

    /// Abre o desinstalador com a janela dele (a pessoa vê e responde) e espera fechar.
    pub fn abrir_e_esperar(exe: &str, args: &str) -> Result<(), String> {
        let (verbo, arquivo, parametros) = (largo("open"), largo(exe), largo(args));
        // SAFETY: estrutura zerada é válida; as cadeias vivem até o fim da chamada.
        let mut info: SHELLEXECUTEINFOW = unsafe { std::mem::zeroed() };
        info.cbSize = std::mem::size_of::<SHELLEXECUTEINFOW>() as u32;
        info.fMask = SEE_MASK_NOCLOSEPROCESS;
        info.lpVerb = verbo.as_ptr();
        info.lpFile = arquivo.as_ptr();
        info.lpParameters = if args.is_empty() { std::ptr::null() } else { parametros.as_ptr() };
        info.nShow = SW_SHOWNORMAL;
        // SAFETY: `info` aponta para dados válidos durante a chamada.
        unsafe {
            if ShellExecuteExW(&mut info) == 0 {
                return Err(if GetLastError() == ERROR_CANCELLED { "você cancelou na confirmação do Windows".into() } else { "o Windows não abriu o desinstalador".into() });
            }
            if !info.hProcess.is_null() {
                WaitForSingleObject(info.hProcess, INFINITE);
                CloseHandle(info.hProcess);
            }
        }
        Ok(())
    }
}

#[cfg(test)]
mod testes {
    use super::*;
    use std::collections::HashMap;

    #[derive(Default)]
    struct Falsa { textos: HashMap<(String, String), String>, numeros: HashMap<(String, String), u64>, subs: HashMap<String, Vec<String>> }
    impl Falsa {
        fn s(mut self, c: &str, v: &[&str]) -> Self { self.subs.insert(c.into(), v.iter().map(|x| x.to_string()).collect()); self }
        fn t(mut self, c: &str, n: &str, v: &str) -> Self { self.textos.insert((c.into(), n.into()), v.into()); self }
        fn n(mut self, c: &str, n: &str, v: u64) -> Self { self.numeros.insert((c.into(), n.into()), v); self }
    }
    impl Fonte for Falsa {
        fn texto(&self, c: &str, n: &str) -> Option<String> { self.textos.get(&(c.into(), n.into())).cloned() }
        fn numero(&self, c: &str, n: &str) -> Option<u64> { self.numeros.get(&(c.into(), n.into())).copied() }
        fn subchaves(&self, c: &str) -> Vec<String> { self.subs.get(c).cloned().unwrap_or_default() }
        fn nucleos(&self) -> (u32, u32) { (0, 0) }
        fn memoria(&self) -> (u64, u64) { (0, 0) }
    }

    #[test]
    fn lista_com_tamanho_data_e_quem_pode_sair() {
        let [a, _, c] = LISTAS;
        let (ka, kb, kc, kd) = (format!(r"{a}\A"), format!(r"{a}\Trava"), format!(r"{c}\C"), format!(r"{a}\Att"));
        let f = Falsa::default()
            .s(a, &["A", "Trava", "Att"]).s(c, &["C"])
            .t(&ka, "DisplayName", "Zeta").t(&ka, "UninstallString", r#""C:\Z\unins000.exe""#).n(&ka, "EstimatedSize", 2048).t(&ka, "InstallDate", "20261201")
            .t(&kb, "DisplayName", "Alfa").t(&kb, "UninstallString", "x.exe").n(&kb, "NoRemove", 1)
            .t(&kc, "DisplayName", "Beta").t(&kc, "InstallDate", "ontem")
            .t(&kd, "DisplayName", "Patch").t(&kd, "ParentKeyName", "A");
        let v = listar(&f);
        assert_eq!(v.iter().map(|p| p.nome.as_str()).collect::<Vec<_>>(), ["Alfa", "Beta", "Zeta"]);
        assert!(!v[0].pode && !v[1].pode && v[2].pode);
        assert_eq!((v[2].tamanho_kb, v[2].instalado_em.as_str(), v[2].id.as_str()), (2048, "20261201", "0|A"));
        assert!(v[1].da_conta && v[1].instalado_em.is_empty());
    }

    #[test]
    fn id_so_aponta_para_as_tres_listas() {
        assert_eq!(chave_do("1|Prog").unwrap().0, 1);
        assert!(chave_do("3|Prog").is_none());
        assert!(chave_do("0|..").is_none());
        assert!(chave_do(r"0|a\b").is_none());
        assert!(chave_do("0|").is_none());
        assert!(chave_do("x").is_none());
    }

    #[test]
    fn separa_o_comando_gravado() {
        assert_eq!(separar(r#""C:\P F\unins000.exe" /SILENT"#).unwrap(), (r"C:\P F\unins000.exe".into(), "/SILENT".into()));
        assert_eq!(separar(r"C:\Prog\uninst.exe /x").unwrap(), (r"C:\Prog\uninst.exe".into(), "/x".into()));
        assert_eq!(separar("MsiExec.exe /I{AAAA-BBBB}").unwrap(), ("MsiExec.exe".into(), "/X{AAAA-BBBB}".into()));
        assert_eq!(separar("MsiExec.exe /X{AAAA}").unwrap().1, "/X{AAAA}");
        assert!(separar("msiexec.exe /qn /p patch.msp").is_none());
        assert!(separar(r#""sem fim"#).is_none());
        assert!(separar("  ").is_none());
    }

    #[test]
    fn desinstalador_tem_as_permissoes_da_e030() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo desinstalador no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E030", vec!["sistema.ler".to_string(), "arq.lixeira".to_string(), "admin".to_string()]));
    }
}
