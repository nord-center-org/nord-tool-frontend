//! Saúde do PC em uma tela (SPEC-40 E034): espaço dos discos, programas que abrem com o Windows, atualizações e
//! Defender, lidos do registro e das pastas de inicialização, sem programa de fora e sem mudar nada (`sistema.ler`).
//! O que é "Tudo certo" ou "Atenção" a tela decide (utils/saude.ts), para a regra ficar num lugar só e testada.

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::hardware::Fonte;
use crate::inventario::Disco;
use crate::ponte;

pub const MODULO: &str = "saude";

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Inicio { pub nome: String, pub origem: String, pub ligado: bool }

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Atualizacoes { pub reinicio_pendente: bool, pub pausadas_ate: String }

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Defender { pub versao: String, pub definicoes_em: Option<u64>, pub tempo_real: Option<bool> }

#[derive(Serialize, Clone, Debug, PartialEq, Default)]
pub struct Saude { pub discos: Vec<Disco>, pub inicio: Vec<Inicio>, pub atualizacoes: Atualizacoes, pub defender: Defender }

const RUN: &str = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Run";
const APROVADO: &str = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved";
const WU: &str = r"SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update";
const CBS: &str = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing";
const PAUSA: &str = r"SOFTWARE\Microsoft\WindowsUpdate\UX\Settings";
const DEFENDER: &str = r"SOFTWARE\Microsoft\Windows Defender";

/// Desligado no Gerenciador de Tarefas: o primeiro byte do valor em StartupApproved é ímpar (02 e 06 = ligado).
fn ligado(f: &dyn Fonte, aprovado: &str, nome: &str) -> bool {
    f.binario(aprovado, nome).and_then(|b| b.first().copied()).map_or(true, |b| b % 2 == 0)
}

/// Os programas das chaves Run (máquina, 32 bits e conta da pessoa) e das pastas de inicialização.
pub fn inicio(f: &dyn Fonte, pastas: &[(String, Vec<String>)]) -> Vec<Inicio> {
    let chaves = [
        (RUN.to_string(), format!(r"{APROVADO}\Run"), "todos os usuários"),
        (RUN.replace("SOFTWARE\\", r"SOFTWARE\WOW6432Node\"), format!(r"{APROVADO}\Run32"), "todos os usuários"),
        (format!(r"HKCU\{RUN}"), format!(r"HKCU\{APROVADO}\Run"), "sua conta"),
    ];
    let mut lista = Vec::new();
    for (chave, aprovado, origem) in &chaves {
        for nome in f.valores(chave).into_iter().filter(|n| !n.is_empty()) {
            lista.push(Inicio { ligado: ligado(f, aprovado, &nome), nome, origem: (*origem).into() });
        }
    }
    for (aprovado, nomes) in pastas {
        for nome in nomes.iter().filter(|n| !n.eq_ignore_ascii_case("desktop.ini")) {
            let mostrado = nome.rsplit_once('.').map_or(nome.as_str(), |(a, _)| a).to_string();
            lista.push(Inicio { ligado: ligado(f, aprovado, nome), nome: mostrado, origem: "pasta Inicializar".into() });
        }
    }
    lista
}

pub fn atualizacoes(f: &dyn Fonte) -> Atualizacoes {
    let pendente = f.subchaves(WU).iter().any(|s| s == "RebootRequired") || f.subchaves(CBS).iter().any(|s| s == "RebootPending");
    Atualizacoes { reinicio_pendente: pendente, pausadas_ate: f.texto(PAUSA, "PauseUpdatesExpiryTime").unwrap_or_default() }
}

/// FILETIME (intervalos de 100 ns desde 1601) para segundos desde 1970.
fn filetime(b: &[u8]) -> Option<u64> {
    let ft = u64::from_le_bytes(b.get(..8)?.try_into().ok()?);
    (ft / 10_000_000).checked_sub(11_644_473_600)
}

pub fn defender(f: &dyn Fonte) -> Defender {
    let assin = format!(r"{DEFENDER}\Signature Updates");
    Defender {
        versao: f.texto(&assin, "AVSignatureVersion").unwrap_or_default(),
        definicoes_em: f.binario(&assin, "SignaturesLastUpdated").as_deref().and_then(filetime),
        // Sem o valor, a proteção segue o padrão do Windows (ligada); só dá para dizer algo se o Defender existe.
        tempo_real: f.subchaves(DEFENDER).iter().any(|s| s == "Real-Time Protection").then(|| f.numero(&format!(r"{DEFENDER}\Real-Time Protection"), "DisableRealtimeMonitoring") != Some(1)),
    }
}

/// Os nomes nas pastas Inicializar (da pessoa e de todos), com a chave StartupApproved de cada uma.
#[cfg(windows)]
fn pastas_de_inicio() -> Vec<(String, Vec<String>)> {
    let mut v = Vec::new();
    for (var, resto, aprovado) in [
        ("APPDATA", r"Microsoft\Windows\Start Menu\Programs\Startup", format!(r"HKCU\{APROVADO}\StartupFolder")),
        ("PROGRAMDATA", r"Microsoft\Windows\Start Menu\Programs\StartUp", format!(r"{APROVADO}\StartupFolder")),
    ] {
        let Ok(base) = std::env::var(var) else { continue };
        let nomes = std::fs::read_dir(std::path::Path::new(&base).join(resto))
            .map(|d| d.flatten().map(|e| e.file_name().to_string_lossy().into_owned()).collect())
            .unwrap_or_default();
        v.push((aprovado, nomes));
    }
    v
}

/// Lê a saúde do PC (permissão `sistema.ler`). Só lê: nada é mudado.
#[tauri::command]
pub fn saude_ler(app: AppHandle) -> Result<Saude, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    let lido = {
        let f = crate::hardware::sistema::Windows;
        Ok(Saude { discos: crate::inventario::discos(), inicio: inicio(&f, &pastas_de_inicio()), atualizacoes: atualizacoes(&f), defender: defender(&f) })
    };
    #[cfg(not(windows))]
    let lido = Err("a saúde do PC só funciona no Windows".into());
    lido
}

#[cfg(test)]
mod testes {
    use super::*;
    use std::collections::HashMap;

    #[derive(Default)]
    struct Falsa { textos: HashMap<(String, String), String>, numeros: HashMap<(String, String), u64>, bins: HashMap<(String, String), Vec<u8>>, subs: HashMap<String, Vec<String>>, vals: HashMap<String, Vec<String>> }
    fn par(c: &str, n: &str) -> (String, String) { (c.into(), n.into()) }
    impl Fonte for Falsa {
        fn texto(&self, c: &str, n: &str) -> Option<String> { self.textos.get(&par(c, n)).cloned() }
        fn numero(&self, c: &str, n: &str) -> Option<u64> { self.numeros.get(&par(c, n)).copied() }
        fn subchaves(&self, c: &str) -> Vec<String> { self.subs.get(c).cloned().unwrap_or_default() }
        fn valores(&self, c: &str) -> Vec<String> { self.vals.get(c).cloned().unwrap_or_default() }
        fn binario(&self, c: &str, n: &str) -> Option<Vec<u8>> { self.bins.get(&par(c, n)).cloned() }
        fn nucleos(&self) -> (u32, u32) { (0, 0) }
        fn memoria(&self) -> (u64, u64) { (0, 0) }
    }

    #[test]
    fn inicio_junta_chaves_e_pastas_com_o_que_esta_desligado() {
        let mut f = Falsa::default();
        f.vals.insert(RUN.into(), vec!["Sincronizador".into()]);
        f.vals.insert(format!(r"HKCU\{RUN}"), vec!["Chat Fictício".into(), "Player Teste".into()]);
        f.bins.insert(par(&format!(r"HKCU\{APROVADO}\Run"), "Player Teste"), vec![3, 0, 0, 0]);
        f.bins.insert(par(&format!(r"HKCU\{APROVADO}\Run"), "Chat Fictício"), vec![2, 0, 0, 0]);
        let pastas = vec![(format!(r"HKCU\{APROVADO}\StartupFolder"), vec!["Notas.lnk".into(), "desktop.ini".into()])];
        let v: Vec<_> = inicio(&f, &pastas).into_iter().map(|i| (i.nome, i.origem, i.ligado)).collect();
        assert_eq!(v, [
            ("Sincronizador".into(), "todos os usuários".into(), true),
            ("Chat Fictício".into(), "sua conta".into(), true),
            ("Player Teste".into(), "sua conta".into(), false),
            ("Notas".into(), "pasta Inicializar".into(), true),
        ]);
    }

    #[test]
    fn atualizacoes_e_defender_pelo_registro() {
        let mut f = Falsa::default();
        assert_eq!(atualizacoes(&f), Atualizacoes::default());
        assert_eq!(defender(&f), Defender::default(), "sem Defender, nada é afirmado");
        f.subs.insert(WU.into(), vec!["RebootRequired".into()]);
        f.textos.insert(par(PAUSA, "PauseUpdatesExpiryTime"), "2027-01-15T10:00:00Z".into());
        f.subs.insert(DEFENDER.into(), vec!["Real-Time Protection".into(), "Signature Updates".into()]);
        f.textos.insert(par(&format!(r"{DEFENDER}\Signature Updates"), "AVSignatureVersion"), "1.2.3".into());
        // 01/01/2027 00:00 UTC em FILETIME.
        let ft: u64 = (1_798_761_600 + 11_644_473_600) * 10_000_000;
        f.bins.insert(par(&format!(r"{DEFENDER}\Signature Updates"), "SignaturesLastUpdated"), ft.to_le_bytes().to_vec());
        assert_eq!(atualizacoes(&f), Atualizacoes { reinicio_pendente: true, pausadas_ate: "2027-01-15T10:00:00Z".into() });
        assert_eq!(defender(&f), Defender { versao: "1.2.3".into(), definicoes_em: Some(1_798_761_600), tempo_real: Some(true) });
        f.numeros.insert(par(&format!(r"{DEFENDER}\Real-Time Protection"), "DisableRealtimeMonitoring"), 1);
        assert_eq!(defender(&f).tempo_real, Some(false));
    }

    #[test]
    fn saude_so_tem_a_permissao_de_ler_o_sistema() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo saude no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E034", vec!["sistema.ler".to_string()]));
    }
}
