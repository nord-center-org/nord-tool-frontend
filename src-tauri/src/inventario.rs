//! Inventário do computador (SPEC-40 E055): o painel de hardware da E051 mais a versão do Windows, os discos e os
//! programas instalados, lidos do próprio Windows e sem gravar nada (permissão `sistema.ler`). A exportação em HTML
//! e CSV é feita pela tela, com o download do próprio app: nada é enviado.

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::hardware::{self, Fonte, Hardware};
use crate::ponte;

pub const MODULO: &str = "inventario";

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Sistema { pub nome: String, pub versao: String, pub build: String }

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Disco { pub letra: String, pub nome: String, pub formato: String, pub total: u64, pub livre: u64, pub removivel: bool }

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Programa { pub nome: String, pub versao: String, pub fabricante: String }

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Inventario { pub hardware: Hardware, pub sistema: Sistema, pub discos: Vec<Disco>, pub programas: Vec<Programa> }

const VERSAO: &str = r"SOFTWARE\Microsoft\Windows NT\CurrentVersion";
/// As listas de desinstalação do Windows: 64 bits, 32 bits e a da conta da pessoa.
const LISTAS: [&str; 3] = [
    r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall",
    r"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall",
    r"HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall",
];

/// A versão do Windows. O registro do Windows 11 ainda diz "Windows 10" no nome; o número do build desempata.
pub fn sistema(f: &dyn Fonte) -> Sistema {
    let build = f.texto(VERSAO, "CurrentBuild").unwrap_or_default();
    let mut nome = f.texto(VERSAO, "ProductName").unwrap_or_default();
    if build.parse::<u32>().is_ok_and(|b| b >= 22000) {
        nome = nome.replacen("Windows 10", "Windows 11", 1);
    }
    let revisao = f.numero(VERSAO, "UBR").map(|u| format!(".{u}")).unwrap_or_default();
    Sistema { nome, versao: f.texto(VERSAO, "DisplayVersion").unwrap_or_default(), build: if build.is_empty() { build } else { format!("{build}{revisao}") } }
}

/// Os programas das listas de desinstalação, sem componentes do sistema nem atualizações, em ordem de nome.
pub fn programas(f: &dyn Fonte) -> Vec<Programa> {
    let mut lista: Vec<Programa> = Vec::new();
    for raiz in LISTAS {
        for sub in f.subchaves(raiz) {
            let chave = format!(r"{raiz}\{sub}");
            let Some(nome) = f.texto(&chave, "DisplayName").map(|n| n.trim().to_string()).filter(|n| !n.is_empty()) else { continue };
            let atualizacao = f.texto(&chave, "ParentKeyName").is_some() || f.texto(&chave, "ReleaseType").is_some_and(|t| t.contains("Update") || t == "Hotfix");
            if atualizacao || f.numero(&chave, "SystemComponent") == Some(1) {
                continue;
            }
            let p = Programa { nome, versao: f.texto(&chave, "DisplayVersion").unwrap_or_default().trim().into(), fabricante: f.texto(&chave, "Publisher").unwrap_or_default().trim().into() };
            if !lista.iter().any(|x| x.nome == p.nome && x.versao == p.versao) {
                lista.push(p);
            }
        }
    }
    lista.sort_by(|a, b| a.nome.to_lowercase().cmp(&b.nome.to_lowercase()).then_with(|| a.versao.cmp(&b.versao)));
    lista
}

#[cfg(windows)]
pub fn discos() -> Vec<Disco> {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt, ptr::null_mut};
    use windows_sys::Win32::Storage::FileSystem::*;
    // Tipos de unidade do GetDriveTypeW (a constante do windows-sys mora em outra feature).
    const DRIVE_REMOVABLE: u32 = 2;
    const DRIVE_FIXED: u32 = 3;
    // SAFETY: sem ponteiros; devolve a máscara das letras em uso.
    let mascara = unsafe { GetLogicalDrives() };
    let mut lista = Vec::new();
    for i in 0..26u32 {
        if mascara & (1 << i) == 0 {
            continue;
        }
        let letra = format!("{}:", char::from(b'A' + i as u8));
        let raiz: Vec<u16> = OsStr::new(&format!(r"{letra}\")).encode_wide().chain(Some(0)).collect();
        // SAFETY: caminho terminado em zero que vive até o fim da chamada.
        let tipo = unsafe { GetDriveTypeW(raiz.as_ptr()) };
        // Só discos do próprio computador; rede e leitor de CD vazio ficam de fora.
        if tipo != DRIVE_FIXED && tipo != DRIVE_REMOVABLE {
            continue;
        }
        let (mut nome, mut formato) = ([0u16; 261], [0u16; 261]);
        // SAFETY: os dois buffers têm o tamanho informado; os outros ponteiros opcionais vão nulos.
        let ok = unsafe { GetVolumeInformationW(raiz.as_ptr(), nome.as_mut_ptr(), 261, null_mut(), null_mut(), null_mut(), formato.as_mut_ptr(), 261) } != 0;
        let (mut livre, mut total) = (0u64, 0u64);
        // SAFETY: saídas simples; o terceiro valor (livre total) não é pedido.
        let tem = unsafe { GetDiskFreeSpaceExW(raiz.as_ptr(), &mut livre, &mut total, null_mut()) } != 0;
        if !ok || !tem {
            continue;
        }
        let texto = |b: &[u16]| String::from_utf16_lossy(&b[..b.iter().position(|&u| u == 0).unwrap_or(b.len())]);
        lista.push(Disco { letra, nome: texto(&nome), formato: texto(&formato), total, livre, removivel: tipo == DRIVE_REMOVABLE });
    }
    lista
}

/// Lê o inventário deste computador (permissão `sistema.ler`). Só lê: nada é gravado nem enviado.
#[tauri::command]
pub fn inventario_ler(app: AppHandle) -> Result<Inventario, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    let lido = {
        let f = hardware::sistema::Windows;
        Ok(Inventario { hardware: hardware::montar(&f), sistema: sistema(&f), discos: discos(), programas: programas(&f) })
    };
    #[cfg(not(windows))]
    let lido = Err("o inventário só funciona no Windows".into());
    lido
}

#[cfg(test)]
mod testes {
    use super::*;
    use std::collections::HashMap;

    #[derive(Default)]
    struct Falsa { textos: HashMap<(String, String), String>, numeros: HashMap<(String, String), u64>, subs: HashMap<String, Vec<String>> }
    impl Falsa {
        fn t(mut self, c: &str, n: &str, v: &str) -> Self { self.textos.insert((c.into(), n.into()), v.into()); self }
        fn n(mut self, c: &str, n: &str, v: u64) -> Self { self.numeros.insert((c.into(), n.into()), v); self }
        fn s(mut self, c: &str, v: &[&str]) -> Self { self.subs.insert(c.into(), v.iter().map(|x| x.to_string()).collect()); self }
    }
    impl Fonte for Falsa {
        fn texto(&self, c: &str, n: &str) -> Option<String> { self.textos.get(&(c.into(), n.into())).cloned() }
        fn numero(&self, c: &str, n: &str) -> Option<u64> { self.numeros.get(&(c.into(), n.into())).copied() }
        fn subchaves(&self, c: &str) -> Vec<String> { self.subs.get(c).cloned().unwrap_or_default() }
        fn nucleos(&self) -> (u32, u32) { (0, 0) }
        fn memoria(&self) -> (u64, u64) { (0, 0) }
    }

    #[test]
    fn windows_11_pelo_build_mesmo_com_o_nome_antigo() {
        let f = Falsa::default().t(VERSAO, "ProductName", "Windows 10 Pro").t(VERSAO, "CurrentBuild", "26100").n(VERSAO, "UBR", 2605).t(VERSAO, "DisplayVersion", "24H2");
        assert_eq!(sistema(&f), Sistema { nome: "Windows 11 Pro".into(), versao: "24H2".into(), build: "26100.2605".into() });
        let antigo = Falsa::default().t(VERSAO, "ProductName", "Windows 10 Home").t(VERSAO, "CurrentBuild", "19045");
        assert_eq!(sistema(&antigo).nome, "Windows 10 Home");
    }

    #[test]
    fn programas_sem_componentes_nem_atualizacoes_e_sem_repetir() {
        let [a, b, c] = LISTAS;
        let f = Falsa::default()
            .s(a, &["ProgA", "Atualiz", "Comp", "SemNome"]).s(b, &["ProgA32", "ProgB"]).s(c, &["ProgC"])
            .t(&format!(r"{a}\ProgA"), "DisplayName", "Programa Alfa").t(&format!(r"{a}\ProgA"), "DisplayVersion", "2.0").t(&format!(r"{a}\ProgA"), "Publisher", "Editora Um")
            .t(&format!(r"{a}\Atualiz"), "DisplayName", "Atualização do Alfa").t(&format!(r"{a}\Atualiz"), "ParentKeyName", "ProgA")
            .t(&format!(r"{a}\Comp"), "DisplayName", "Componente").n(&format!(r"{a}\Comp"), "SystemComponent", 1)
            .t(&format!(r"{b}\ProgA32"), "DisplayName", "Programa Alfa").t(&format!(r"{b}\ProgA32"), "DisplayVersion", "2.0")
            .t(&format!(r"{b}\ProgB"), "DisplayName", "beta ferramenta").t(&format!(r"{b}\ProgB"), "ReleaseType", "Security Update")
            .t(&format!(r"{c}\ProgC"), "DisplayName", " Caderno ");
        let nomes: Vec<_> = programas(&f).into_iter().map(|p| (p.nome, p.versao, p.fabricante)).collect();
        assert_eq!(nomes, [("Caderno".into(), String::new(), String::new()), ("Programa Alfa".into(), "2.0".into(), "Editora Um".into())]);
    }

    #[test]
    fn inventario_so_tem_a_permissao_de_ler_o_sistema() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo inventario no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E055", vec!["sistema.ler".to_string()]));
    }
}
