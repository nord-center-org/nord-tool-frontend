//! Inicialização, parte 1 (SPEC-40 E031): lista o que abre junto com o Windows, com o comando de cada item, e liga
//! ou desliga os itens da conta da pessoa do mesmo jeito que o Gerenciador de Tarefas (o valor em StartupApproved).
//! O comando e o atalho ficam onde estão, então religar volta tudo como era. Os itens de todos os usuários pedem
//! administrador e ficam para a parte 2; atrasar em vez de desligar vem na parte 3.

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::hardware::Fonte;
use crate::ponte;

const MODULO: &str = "inicializacao";
const RUN: &str = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Run";
const APROVADO: &str = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved";

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Item {
    /// "run|<nome>" ou "pasta|<arquivo>" (só da conta) ou "maquina|<nome>" (só leitura).
    id: String,
    nome: String,
    origem: String,
    /// O comando da chave Run, ou o nome do atalho na pasta Inicializar.
    comando: String,
    ligado: bool,
    /// Da conta da pessoa: dá para ligar e desligar sem administrador.
    pode_mudar: bool,
}

fn ligado(f: &dyn Fonte, aprovado: &str, nome: &str) -> bool {
    f.binario(aprovado, nome).and_then(|b| b.first().copied()).map_or(true, |b| b % 2 == 0)
}

pub fn listar(f: &dyn Fonte, pasta_conta: &[String], pasta_todos: &[String]) -> Vec<Item> {
    let mut v = Vec::new();
    let maquina = [(RUN.to_string(), format!(r"{APROVADO}\Run")), (RUN.replace("SOFTWARE\\", r"SOFTWARE\WOW6432Node\"), format!(r"{APROVADO}\Run32"))];
    let conta_run = format!(r"HKCU\{RUN}");
    for nome in f.valores(&conta_run).into_iter().filter(|n| !n.is_empty()) {
        let comando = f.texto(&conta_run, &nome).unwrap_or_default();
        v.push(Item { id: format!("run|{nome}"), ligado: ligado(f, &format!(r"HKCU\{APROVADO}\Run"), &nome), origem: "sua conta".into(), comando, nome, pode_mudar: true });
    }
    for arquivo in pasta_conta.iter().filter(|n| !n.eq_ignore_ascii_case("desktop.ini")) {
        let nome = arquivo.rsplit_once('.').map_or(arquivo.as_str(), |(a, _)| a).to_string();
        v.push(Item { id: format!("pasta|{arquivo}"), ligado: ligado(f, &format!(r"HKCU\{APROVADO}\StartupFolder"), arquivo), origem: "pasta Inicializar da sua conta".into(), comando: arquivo.clone(), nome, pode_mudar: true });
    }
    for (chave, aprovado) in &maquina {
        for nome in f.valores(chave).into_iter().filter(|n| !n.is_empty()) {
            let comando = f.texto(chave, &nome).unwrap_or_default();
            v.push(Item { id: format!("maquina|{nome}"), ligado: ligado(f, aprovado, &nome), origem: "todos os usuários".into(), comando, nome, pode_mudar: false });
        }
    }
    for arquivo in pasta_todos.iter().filter(|n| !n.eq_ignore_ascii_case("desktop.ini")) {
        let nome = arquivo.rsplit_once('.').map_or(arquivo.as_str(), |(a, _)| a).to_string();
        v.push(Item { id: format!("maquina|{arquivo}"), ligado: ligado(f, &format!(r"{APROVADO}\StartupFolder"), arquivo), origem: "pasta Inicializar de todos".into(), comando: arquivo.clone(), nome, pode_mudar: false });
    }
    v
}

/// O valor que o Gerenciador de Tarefas grava: 02 ligado; 03 desligado, com a hora (FILETIME) em que desligou.
pub fn valor_aprovado(ligar: bool, agora_filetime: u64) -> [u8; 12] {
    let mut b = [0u8; 12];
    b[0] = if ligar { 2 } else { 3 };
    if !ligar {
        b[4..].copy_from_slice(&agora_filetime.to_le_bytes());
    }
    b
}

/// A chave StartupApproved e o nome do valor de um item da conta, conferindo que ele existe agora.
fn alvo(f: &dyn Fonte, id: &str, pasta_conta: &[String]) -> Result<(String, String), String> {
    let (tipo, nome) = id.split_once('|').ok_or("item inválido")?;
    if nome.is_empty() || nome.len() > 260 || nome.contains('\\') || nome.contains('/') {
        return Err("item inválido".into());
    }
    match tipo {
        "run" if f.valores(&format!(r"HKCU\{RUN}")).iter().any(|n| n == nome) => Ok((format!(r"{APROVADO}\Run"), nome.into())),
        "pasta" if pasta_conta.iter().any(|n| n == nome) => Ok((format!(r"{APROVADO}\StartupFolder"), nome.into())),
        "maquina" => Err("esse item é de todos os usuários e pede administrador".into()),
        _ => Err("esse item não está mais na inicialização".into()),
    }
}

#[cfg(windows)]
fn pasta_inicializar(var: &str, resto: &str) -> Vec<String> {
    let Ok(base) = std::env::var(var) else { return Vec::new() };
    std::fs::read_dir(std::path::Path::new(&base).join(resto)).map(|d| d.flatten().map(|e| e.file_name().to_string_lossy().into_owned()).collect()).unwrap_or_default()
}

#[cfg(windows)]
fn pastas() -> (Vec<String>, Vec<String>) {
    (pasta_inicializar("APPDATA", r"Microsoft\Windows\Start Menu\Programs\Startup"), pasta_inicializar("PROGRAMDATA", r"Microsoft\Windows\Start Menu\Programs\StartUp"))
}

/// Lista a inicialização (permissão `sistema.ler`).
#[tauri::command]
pub fn inicializacao_listar(app: AppHandle) -> Result<Vec<Item>, String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.ler")?;
    #[cfg(windows)]
    {
        let (conta, todos) = pastas();
        Ok(listar(&crate::hardware::sistema::Windows, &conta, &todos))
    }
    #[cfg(not(windows))]
    Err("a inicialização só existe no Windows".into())
}

/// Liga ou desliga um item da conta (permissão `sistema.alterar`), como o Gerenciador de Tarefas, e registra.
#[tauri::command]
pub fn inicializacao_definir(app: AppHandle, id: String, ligar: bool) -> Result<(), String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.alterar")?;
    #[cfg(windows)]
    {
        let (conta, _) = pastas();
        let (chave, nome) = alvo(&crate::hardware::sistema::Windows, &id, &conta)?;
        let agora = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_err(|e| e.to_string())?;
        let filetime = (agora.as_secs() + 11_644_473_600) * 10_000_000 + u64::from(agora.subsec_nanos() / 100);
        sistema::gravar(&chave, &nome, &valor_aprovado(ligar, filetime))?;
        let acao = if ligar { "Religou" } else { "Desligou" };
        ponte::registrar(&pasta, MODULO, "sistema.alterar", format!("{acao} {nome} na inicialização do Windows"), None)?;
        Ok(())
    }
    #[cfg(not(windows))]
    {
        let _ = (id, ligar);
        Err("a inicialização só existe no Windows".into())
    }
}

#[cfg(windows)]
mod sistema {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt};
    use windows_sys::Win32::System::Registry::{RegSetKeyValueW, HKEY_CURRENT_USER, REG_BINARY};

    /// Grava o valor binário na chave da conta (cria a chave se o Windows ainda não tiver).
    pub fn gravar(chave: &str, nome: &str, dados: &[u8; 12]) -> Result<(), String> {
        let c: Vec<u16> = OsStr::new(chave).encode_wide().chain(Some(0)).collect();
        let n: Vec<u16> = OsStr::new(nome).encode_wide().chain(Some(0)).collect();
        // SAFETY: cadeias terminadas em zero e dados de 12 bytes que vivem até o fim da chamada.
        let r = unsafe { RegSetKeyValueW(HKEY_CURRENT_USER, c.as_ptr(), n.as_ptr(), REG_BINARY, dados.as_ptr().cast(), dados.len() as u32) };
        if r == 0 { Ok(()) } else { Err("o Windows não deixou mudar esse item".into()) }
    }
}

#[cfg(test)]
mod testes {
    use super::*;
    use std::collections::HashMap;

    #[derive(Default)]
    struct Falsa { textos: HashMap<(String, String), String>, vals: HashMap<String, Vec<String>>, bins: HashMap<(String, String), Vec<u8>> }
    impl Fonte for Falsa {
        fn texto(&self, c: &str, n: &str) -> Option<String> { self.textos.get(&(c.into(), n.into())).cloned() }
        fn numero(&self, _: &str, _: &str) -> Option<u64> { None }
        fn subchaves(&self, _: &str) -> Vec<String> { Vec::new() }
        fn valores(&self, c: &str) -> Vec<String> { self.vals.get(c).cloned().unwrap_or_default() }
        fn binario(&self, c: &str, n: &str) -> Option<Vec<u8>> { self.bins.get(&(c.into(), n.into())).cloned() }
        fn nucleos(&self) -> (u32, u32) { (0, 0) }
        fn memoria(&self) -> (u64, u64) { (0, 0) }
    }

    fn falsa() -> Falsa {
        let mut f = Falsa::default();
        let conta = format!(r"HKCU\{RUN}");
        f.vals.insert(conta.clone(), vec!["Chat".into(), "Nuvem".into()]);
        f.textos.insert((conta, "Chat".into()), r#""C:\Chat\chat.exe" --min"#.into());
        f.vals.insert(RUN.into(), vec!["Driver".into()]);
        f.bins.insert((format!(r"HKCU\{APROVADO}\Run"), "Nuvem".into()), vec![3, 0, 0, 0]);
        f
    }

    #[test]
    fn lista_a_conta_primeiro_e_a_maquina_so_para_ler() {
        let v = listar(&falsa(), &["Notas.lnk".into(), "desktop.ini".into()], &["Geral.lnk".into()]);
        let r: Vec<_> = v.iter().map(|i| (i.id.as_str(), i.ligado, i.pode_mudar)).collect();
        assert_eq!(r, [("run|Chat", true, true), ("run|Nuvem", false, true), ("pasta|Notas.lnk", true, true), ("maquina|Driver", true, false), ("maquina|Geral.lnk", true, false)]);
        assert_eq!(v[0].comando, r#""C:\Chat\chat.exe" --min"#);
        assert_eq!(v[2].nome, "Notas");
    }

    #[test]
    fn so_muda_o_que_existe_na_conta() {
        let f = falsa();
        let pasta = ["Notas.lnk".to_string()];
        assert_eq!(alvo(&f, "run|Chat", &pasta).unwrap(), (format!(r"{APROVADO}\Run"), "Chat".into()));
        assert_eq!(alvo(&f, "pasta|Notas.lnk", &pasta).unwrap().0, format!(r"{APROVADO}\StartupFolder"));
        assert!(alvo(&f, "maquina|Driver", &pasta).unwrap_err().contains("administrador"));
        assert!(alvo(&f, "run|Sumiu", &pasta).is_err());
        assert!(alvo(&f, r"run|a\b", &pasta).is_err());
        assert!(alvo(&f, "outro|Chat", &pasta).is_err());
    }

    #[test]
    fn valor_igual_ao_do_gerenciador_de_tarefas() {
        assert_eq!(valor_aprovado(true, 99), [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
        let d = valor_aprovado(false, 0x0102030405060708);
        assert_eq!((d[0], &d[4..]), (3, &[8u8, 7, 6, 5, 4, 3, 2, 1][..]));
    }

    #[test]
    fn inicializacao_tem_as_permissoes_da_e031() {
        let m = ponte::CATALOGO.modulos.get(MODULO).expect("módulo inicializacao no ponte.json");
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E031", vec!["sistema.ler".to_string(), "sistema.alterar".to_string()]));
    }
}
