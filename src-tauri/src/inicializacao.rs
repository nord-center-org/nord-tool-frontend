//! Inicialização, parte 1 (SPEC-40 E031): lista o que abre junto com o Windows, com o comando de cada item, e liga
//! ou desliga os itens da conta da pessoa do mesmo jeito que o Gerenciador de Tarefas (o valor em StartupApproved).
//! O comando e o atalho ficam onde estão, então religar volta tudo como era. Parte 2: os itens de todos os usuários,
//! pelo auxiliar de administrador (E008), com a confirmação do Windows a cada mudança. Parte 3: atrasar em vez de
//! desligar. O item fica desligado no Windows e o NordTool, quando é aberto pelo próprio Windows na entrada, abre o
//! item alguns minutos depois.

use std::path::Path;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::hardware::Fonte;
use crate::ponte;

const MODULO: &str = "inicializacao";
const RUN: &str = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Run";
const APROVADO: &str = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved";

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Item {
    /// "run|<nome>" ou "pasta|<arquivo>" (da conta) ou "maquina-run|<nome>", "maquina-run32|<nome>" e
    /// "maquina-pasta|<arquivo>" (de todos os usuários, pelo administrador).
    id: String,
    nome: String,
    origem: String,
    /// O comando da chave Run, ou o nome do atalho na pasta Inicializar.
    comando: String,
    ligado: bool,
    /// Dá para ligar e desligar pelo NordTool.
    pode_mudar: bool,
    /// Parte 2: de todos os usuários, muda só com a confirmação de administrador do Windows.
    admin: bool,
    /// Parte 3: minutos depois da entrada em que o NordTool abre o item (0 = não atrasado).
    atraso_min: u32,
}

/// Parte 3: os itens atrasados, guardados na pasta do NordTool.
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Atrasado {
    id: String,
    minutos: u32,
}

const ARQUIVO_ATRASADOS: &str = "inicio-atrasado.json";
pub const MAX_ATRASO_MIN: u32 = 30;

fn ler_atrasados(pasta: &Path) -> Vec<Atrasado> {
    std::fs::read_to_string(pasta.join(ARQUIVO_ATRASADOS)).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

fn gravar_atrasados(pasta: &Path, v: &[Atrasado]) -> Result<(), String> {
    std::fs::create_dir_all(pasta).map_err(|e| e.to_string())?;
    std::fs::write(pasta.join(ARQUIVO_ATRASADOS), serde_json::to_string_pretty(v).map_err(|e| e.to_string())?).map_err(|e| e.to_string())
}

/// Tira o item da lista de atrasados e, com `minutos`, põe de novo com o novo atraso.
pub fn com_atraso(mut v: Vec<Atrasado>, id: &str, minutos: Option<u32>) -> Vec<Atrasado> {
    v.retain(|a| a.id != id);
    if let Some(m) = minutos {
        v.push(Atrasado { id: id.into(), minutos: m });
    }
    v
}

/// Separa o programa dos argumentos de um comando da chave Run.
pub fn separar_comando(comando: &str) -> Option<(String, String)> {
    let c = comando.trim();
    let (exe, resto) = if let Some(s) = c.strip_prefix('"') {
        let fim = s.find('"')?;
        (s[..fim].to_string(), s[fim + 1..].trim().to_string())
    } else {
        let p = c.to_lowercase().find(".exe").map(|p| p + 4).unwrap_or_else(|| c.find(char::is_whitespace).unwrap_or(c.len()));
        (c[..p].to_string(), c[p..].trim().to_string())
    };
    (!exe.is_empty()).then_some((exe, resto))
}

fn ligado(f: &dyn Fonte, aprovado: &str, nome: &str) -> bool {
    f.binario(aprovado, nome).and_then(|b| b.first().copied()).map_or(true, |b| b % 2 == 0)
}

pub fn listar(f: &dyn Fonte, pasta_conta: &[String], pasta_todos: &[String], atrasados: &[Atrasado]) -> Vec<Item> {
    let mut v = Vec::new();
    let conta_run = format!(r"HKCU\{RUN}");
    for nome in f.valores(&conta_run).into_iter().filter(|n| !n.is_empty()) {
        let comando = f.texto(&conta_run, &nome).unwrap_or_default();
        v.push(Item { id: format!("run|{nome}"), ligado: ligado(f, &format!(r"HKCU\{APROVADO}\Run"), &nome), origem: "sua conta".into(), comando, nome, pode_mudar: true, admin: false, atraso_min: 0 });
    }
    for arquivo in pasta_conta.iter().filter(|n| !n.eq_ignore_ascii_case("desktop.ini")) {
        let nome = arquivo.rsplit_once('.').map_or(arquivo.as_str(), |(a, _)| a).to_string();
        v.push(Item { id: format!("pasta|{arquivo}"), ligado: ligado(f, &format!(r"HKCU\{APROVADO}\StartupFolder"), arquivo), origem: "pasta Inicializar da sua conta".into(), comando: arquivo.clone(), nome, pode_mudar: true, admin: false, atraso_min: 0 });
    }
    for (grupo, chave, aprovado) in maquina() {
        for nome in f.valores(&chave).into_iter().filter(|n| !n.is_empty()) {
            let comando = f.texto(&chave, &nome).unwrap_or_default();
            v.push(Item { id: format!("maquina-{grupo}|{nome}"), ligado: ligado(f, &aprovado, &nome), origem: "todos os usuários".into(), comando, nome, pode_mudar: true, admin: true, atraso_min: 0 });
        }
    }
    for arquivo in pasta_todos.iter().filter(|n| !n.eq_ignore_ascii_case("desktop.ini")) {
        let nome = arquivo.rsplit_once('.').map_or(arquivo.as_str(), |(a, _)| a).to_string();
        v.push(Item { id: format!("maquina-pasta|{arquivo}"), ligado: ligado(f, &format!(r"{APROVADO}\StartupFolder"), arquivo), origem: "pasta Inicializar de todos".into(), comando: arquivo.clone(), nome, pode_mudar: true, admin: true, atraso_min: 0 });
    }
    for i in v.iter_mut().filter(|i| i.pode_mudar && !i.admin && !i.ligado) {
        i.atraso_min = atrasados.iter().find(|a| a.id == i.id).map_or(0, |a| a.minutos);
    }
    v
}

/// As chaves Run da máquina (64 e 32 bits), com a chave StartupApproved de cada uma.
fn maquina() -> [(&'static str, String, String); 2] {
    [("run", RUN.to_string(), format!(r"{APROVADO}\Run")), ("run32", RUN.replace("SOFTWARE\\", r"SOFTWARE\WOW6432Node\"), format!(r"{APROVADO}\Run32"))]
}

fn nome_ok(nome: &str) -> bool {
    !nome.is_empty() && nome.len() <= 260 && !nome.contains('\\') && !nome.contains('/')
}

/// Parte 2: o id de um item de todos os usuários tem a forma certa (conferido também no lado elevado).
pub fn id_maquina_ok(id: &str) -> bool {
    id.split_once('|').is_some_and(|(g, n)| ["maquina-run", "maquina-run32", "maquina-pasta"].contains(&g) && nome_ok(n))
}

/// Parte 2: a chave StartupApproved (da máquina) e o nome do valor de um item de todos os usuários, conferindo que
/// ele existe agora. Usado antes de pedir o administrador e de novo no lado elevado.
pub fn alvo_maquina(f: &dyn Fonte, id: &str, pasta_todos: &[String]) -> Result<(String, String), String> {
    let (grupo, nome) = id.split_once('|').filter(|_| id_maquina_ok(id)).ok_or("item inválido")?;
    let existe = match grupo {
        "maquina-pasta" => pasta_todos.iter().any(|n| n == nome).then(|| format!(r"{APROVADO}\StartupFolder")),
        g => maquina().into_iter().find(|(x, _, _)| g == format!("maquina-{x}")).filter(|(_, chave, _)| f.valores(chave).iter().any(|n| n == nome)).map(|(_, _, a)| a),
    };
    existe.map(|a| (a, nome.to_string())).ok_or_else(|| "esse item não está mais na inicialização".into())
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
    if !nome_ok(nome) {
        return Err("item inválido".into());
    }
    match tipo {
        "run" if f.valores(&format!(r"HKCU\{RUN}")).iter().any(|n| n == nome) => Ok((format!(r"{APROVADO}\Run"), nome.into())),
        "pasta" if pasta_conta.iter().any(|n| n == nome) => Ok((format!(r"{APROVADO}\StartupFolder"), nome.into())),
        t if t.starts_with("maquina") => Err("esse item é de todos os usuários e pede administrador".into()),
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
        Ok(listar(&crate::hardware::sistema::Windows, &conta, &todos, &ler_atrasados(&pasta)))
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
        sistema::gravar(&chave, &nome, &valor_aprovado(ligar, filetime_agora()?), false)?;
        gravar_atrasados(&pasta, &com_atraso(ler_atrasados(&pasta), &id, None))?;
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

fn filetime_agora() -> Result<u64, String> {
    let agora = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_err(|e| e.to_string())?;
    Ok((agora.as_secs() + 11_644_473_600) * 10_000_000 + u64::from(agora.subsec_nanos() / 100))
}

/// Parte 2: liga ou desliga um item de todos os usuários (permissões `sistema.alterar` e `admin`): confere que ele
/// existe, pede ao Windows a confirmação de administrador e registra.
#[tauri::command]
pub async fn inicializacao_definir_todos(app: AppHandle, id: String, ligar: bool) -> Result<(), String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.alterar")?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "admin")?;
    #[cfg(windows)]
    alvo_maquina(&crate::hardware::sistema::Windows, &id, &pastas().1)?;
    let acao = crate::admin::Acao::InicioTodos { id, ligar };
    acao.validar()?;
    let pedido = acao.clone();
    tauri::async_runtime::spawn_blocking(move || crate::admin::pedir(&pedido)).await.map_err(|e| e.to_string())??;
    ponte::registrar(&pasta, MODULO, "admin", acao.resumo(), None).map(|_| ())
}

/// Parte 2, lado elevado: grava o valor do item de todos os usuários, conferindo de novo que ele existe.
#[cfg(windows)]
pub fn gravar_todos(id: &str, ligar: bool) -> Result<(), String> {
    let (chave, nome) = alvo_maquina(&crate::hardware::sistema::Windows, id, &pastas().1)?;
    sistema::gravar(&chave, &nome, &valor_aprovado(ligar, filetime_agora()?), true)
}

/// Parte 3: desliga o item no Windows e deixa o NordTool abrir ele `minutos` depois da entrada (permissão
/// `sistema.alterar`). Religar ou desligar de vez tira o atraso.
#[tauri::command]
pub fn inicializacao_atrasar(app: AppHandle, id: String, minutos: u32) -> Result<(), String> {
    let pasta = app.path().app_config_dir().map_err(|e| e.to_string())?;
    ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.alterar")?;
    if minutos == 0 || minutos > MAX_ATRASO_MIN {
        return Err(format!("o atraso vai de 1 a {MAX_ATRASO_MIN} minutos"));
    }
    #[cfg(windows)]
    {
        let (conta, _) = pastas();
        let (chave, nome) = alvo(&crate::hardware::sistema::Windows, &id, &conta)?;
        sistema::gravar(&chave, &nome, &valor_aprovado(false, filetime_agora()?), false)?;
        gravar_atrasados(&pasta, &com_atraso(ler_atrasados(&pasta), &id, Some(minutos)))?;
        ponte::registrar(&pasta, MODULO, "sistema.alterar", format!("Atrasou {nome} em {minutos} minutos na entrada do Windows"), None)?;
        Ok(())
    }
    #[cfg(not(windows))]
    {
        let _ = id;
        Err("a inicialização só existe no Windows".into())
    }
}

/// Parte 3: chamado quando o próprio Windows abriu o NordTool. Espera e abre cada item atrasado que continua
/// desligado no Windows e ainda existe, com o comando que está gravado agora. Nada disso trava a abertura.
#[cfg(windows)]
pub fn rodar_atrasados(app: &AppHandle) {
    let Ok(pasta) = app.path().app_config_dir() else { return };
    if ponte::exigir(&ponte::CATALOGO, &pasta, MODULO, "sistema.alterar").is_err() {
        return;
    }
    let mut lista = ler_atrasados(&pasta);
    if lista.is_empty() {
        return;
    }
    lista.sort_by_key(|a| a.minutos);
    std::thread::spawn(move || {
        let inicio = std::time::Instant::now();
        let f = crate::hardware::sistema::Windows;
        for a in lista.into_iter().filter(|a| a.minutos >= 1 && a.minutos <= MAX_ATRASO_MIN) {
            let falta = std::time::Duration::from_secs(u64::from(a.minutos) * 60).saturating_sub(inicio.elapsed());
            std::thread::sleep(falta);
            let (conta, _) = pastas();
            let Ok((chave, nome)) = alvo(&f, &a.id, &conta) else { continue };
            if ligado(&f, &format!(r"HKCU\{chave}"), &nome) {
                continue;
            }
            if a.id.starts_with("run|") {
                if let Some((exe, args)) = f.texto(&format!(r"HKCU\{RUN}"), &nome).as_deref().and_then(separar_comando) {
                    let _ = sistema::abrir(&exe, &args);
                }
            } else if let Ok(base) = std::env::var("APPDATA") {
                let atalho = Path::new(&base).join(r"Microsoft\Windows\Start Menu\Programs\Startup").join(&nome);
                let _ = sistema::abrir(&atalho.to_string_lossy(), "");
            }
        }
    });
}

#[cfg(windows)]
mod sistema {
    use std::{ffi::OsStr, os::windows::ffi::OsStrExt};
    use windows_sys::Win32::System::Registry::{RegSetKeyValueW, HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE, REG_BINARY};
    use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};

    fn largo(s: &str) -> Vec<u16> {
        OsStr::new(s).encode_wide().chain(Some(0)).collect()
    }

    /// Abre o programa (ou o atalho) do jeito que o Windows abriria na entrada.
    pub fn abrir(arquivo: &str, args: &str) -> Result<(), String> {
        let (verbo, a, p) = (largo("open"), largo(arquivo), largo(args));
        // SAFETY: cadeias terminadas em zero que vivem até o fim da chamada.
        let r = unsafe { ShellExecuteW(std::ptr::null_mut(), verbo.as_ptr(), a.as_ptr(), if args.is_empty() { std::ptr::null() } else { p.as_ptr() }, std::ptr::null(), SW_SHOWNORMAL) };
        if r as usize > 32 { Ok(()) } else { Err("o Windows não abriu o item".into()) }
    }

    /// Grava o valor binário na chave da conta, ou da máquina com `maquina` (só no lado elevado); cria a chave se o
    /// Windows ainda não tiver.
    pub fn gravar(chave: &str, nome: &str, dados: &[u8; 12], maquina: bool) -> Result<(), String> {
        let raiz = if maquina { HKEY_LOCAL_MACHINE } else { HKEY_CURRENT_USER };
        let c: Vec<u16> = OsStr::new(chave).encode_wide().chain(Some(0)).collect();
        let n: Vec<u16> = OsStr::new(nome).encode_wide().chain(Some(0)).collect();
        // SAFETY: cadeias terminadas em zero e dados de 12 bytes que vivem até o fim da chamada.
        let r = unsafe { RegSetKeyValueW(raiz, c.as_ptr(), n.as_ptr(), REG_BINARY, dados.as_ptr().cast(), dados.len() as u32) };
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
    fn lista_a_conta_primeiro_e_a_maquina_pelo_administrador() {
        let v = listar(&falsa(), &["Notas.lnk".into(), "desktop.ini".into()], &["Geral.lnk".into()], &[Atrasado { id: "run|Nuvem".into(), minutos: 5 }, Atrasado { id: "run|Chat".into(), minutos: 3 }]);
        let r: Vec<_> = v.iter().map(|i| (i.id.as_str(), i.ligado, i.pode_mudar)).collect();
        assert_eq!(r, [("run|Chat", true, true), ("run|Nuvem", false, true), ("pasta|Notas.lnk", true, true), ("maquina-run|Driver", true, true), ("maquina-pasta|Geral.lnk", true, true)]);
        assert_eq!(v.iter().map(|i| i.admin).collect::<Vec<_>>(), [false, false, false, true, true]);
        assert_eq!(v[0].comando, r#""C:\Chat\chat.exe" --min"#);
        assert_eq!(v[2].nome, "Notas");
        // Só conta como atrasado o que está desligado no Windows.
        assert_eq!((v[0].atraso_min, v[1].atraso_min), (0, 5));
    }

    #[test]
    fn lista_de_atrasados_e_comando() {
        let v = com_atraso(vec![Atrasado { id: "run|A".into(), minutos: 2 }], "run|B", Some(5));
        let v = com_atraso(v, "run|A", Some(10));
        assert_eq!(v, vec![Atrasado { id: "run|B".into(), minutos: 5 }, Atrasado { id: "run|A".into(), minutos: 10 }]);
        assert_eq!(com_atraso(v, "run|B", None).len(), 1);
        assert_eq!(separar_comando(r#""C:\P F\a.exe" --min"#).unwrap(), (r"C:\P F\a.exe".into(), "--min".into()));
        assert_eq!(separar_comando(r"C:\X\b.exe /s").unwrap(), (r"C:\X\b.exe".into(), "/s".into()));
        assert_eq!(separar_comando("rundll32 x.dll,Y").unwrap(), ("rundll32".into(), "x.dll,Y".into()));
        assert!(separar_comando(r#""sem fim"#).is_none());
    }

    #[test]
    fn so_muda_o_que_existe_na_conta() {
        let f = falsa();
        let pasta = ["Notas.lnk".to_string()];
        assert_eq!(alvo(&f, "run|Chat", &pasta).unwrap(), (format!(r"{APROVADO}\Run"), "Chat".into()));
        assert_eq!(alvo(&f, "pasta|Notas.lnk", &pasta).unwrap().0, format!(r"{APROVADO}\StartupFolder"));
        assert!(alvo(&f, "maquina-run|Driver", &pasta).unwrap_err().contains("administrador"));
        // Parte 2: os itens de todos os usuários.
        let todos = ["Geral.lnk".to_string()];
        assert_eq!(alvo_maquina(&f, "maquina-run|Driver", &todos).unwrap(), (format!(r"{APROVADO}\Run"), "Driver".into()));
        assert_eq!(alvo_maquina(&f, "maquina-pasta|Geral.lnk", &todos).unwrap().0, format!(r"{APROVADO}\StartupFolder"));
        assert!(alvo_maquina(&f, "maquina-run32|Driver", &todos).is_err());
        assert!(alvo_maquina(&f, "run|Chat", &todos).is_err() && alvo_maquina(&f, r"maquina-run|..\x", &todos).is_err());
        assert!(id_maquina_ok("maquina-run32|A") && !id_maquina_ok("maquina|A") && !id_maquina_ok("maquina-run|"));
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
        assert_eq!((m.etapa.as_str(), m.permissoes.clone()), ("E031", vec!["sistema.ler".to_string(), "sistema.alterar".to_string(), "admin".to_string()]));
    }
}
